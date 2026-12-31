const express = require('express');
const Idea = require('../models/Idea');
const { Vote, Comment, Release } = require('../models/activity');
const { requirePm } = require('../auth');
const { parseRice } = require('../lib/rice');
const { getAdoption } = require('../lib/adoption');
const { getAudience, notify, sendEmails } = require('../lib/notify');
const { buildIndex, findPairs } = require('../lib/similarity');

const router = express.Router();
router.use(requirePm);

const WEEK = 7 * 24 * 60 * 60 * 1000;
const WEEKS_SHOWN = 10;

async function findOpenIdea(id, res) {
  const idea = await Idea.findById(id);
  if (idea?.status === 'open') return idea;
  res.status(idea ? 409 : 404).json({ error: idea ? 'That idea is not open' : 'Idea not found' });
  return null;
}

async function votesPerWeek() {
  const monday = new Date();
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const start = new Date(monday - (WEEKS_SHOWN - 1) * WEEK);

  const rows = await Vote.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$createdAt', unit: 'week', startOfWeek: 'monday' } },
        votes: { $sum: 1 },
      },
    },
  ]);
  const counts = new Map(rows.map((row) => [row._id.getTime(), row.votes]));
  return Array.from({ length: WEEKS_SHOWN }, (_, i) => {
    const week = new Date(start.getTime() + i * WEEK);
    return { week, votes: counts.get(week.getTime()) || 0 };
  });
}

router.get('/dashboard', async (req, res) => {
  const [topIdeas, categories, weeks, adoption, openIdeas, unscored] = await Promise.all([
    Idea.find({ status: 'open', 'rice.score': { $exists: true } })
      .sort('-rice.score')
      .limit(8)
      .select('title rice.score')
      .lean(),
    Idea.aggregate([
      { $match: { status: 'open' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    votesPerWeek(),
    getAdoption(),
    Idea.countDocuments({ status: 'open' }),
    Idea.countDocuments({ status: 'open', 'rice.score': { $exists: false } }),
  ]);
  res.json({ topIdeas, categories, weeks, adoption, openIdeas, unscored });
});

router.get('/ranking', async (req, res) => {
  const ideas = await Idea.find({ status: 'open' }).sort({ 'rice.score': -1, voteCount: -1 });
  res.json(
    await Promise.all(
      ideas.map(async (idea) => ({
        _id: idea._id,
        title: idea.title,
        voteCount: idea.voteCount,
        rice: idea.rice?.score === undefined ? null : idea.rice,
        suggestedReach: (await getAudience(idea)).length,
      }))
    )
  );
});

router.put('/ideas/:id/rice', async (req, res) => {
  const { rice, error } = parseRice(req.body);
  if (error) return res.status(400).json({ error });
  const idea = await findOpenIdea(req.params.id, res);
  if (!idea) return;
  idea.rice = rice;
  await idea.save();
  res.json(idea.rice);
});

router.get('/duplicates', async (req, res) => {
  const ideas = await Idea.find({ status: 'open' }).select('title description voteCount').lean();
  const pairs = findPairs(buildIndex(ideas)).map(({ a, b, score, terms }) => {
    const [main, duplicate] = a.voteCount >= b.voteCount ? [a, b] : [b, a];
    return { main, duplicate, score, terms };
  });
  res.json(pairs);
});

router.post('/merge', async (req, res) => {
  const { duplicateId, mainId } = req.body;
  if (duplicateId === mainId) {
    return res.status(400).json({ error: 'An idea cannot be merged into itself' });
  }
  const main = await findOpenIdea(mainId, res);
  if (!main) return;
  const duplicate = await findOpenIdea(duplicateId, res);
  if (!duplicate) return;

  // Upserts keep one vote per person when somebody voted for both ideas.
  const votes = await Vote.find({ idea: duplicate._id }).lean();
  await Vote.bulkWrite(
    votes.map(({ user, createdAt }) => ({
      updateOne: {
        filter: { idea: main._id, user },
        update: { $setOnInsert: { createdAt } },
        upsert: true,
      },
    }))
  );
  await Vote.deleteMany({ idea: duplicate._id });
  await Comment.updateMany({ idea: duplicate._id }, { idea: main._id });
  await Idea.updateOne({ _id: duplicate._id }, {
    status: 'merged',
    mergedInto: main._id,
    column: null,
    voteCount: 0,
  });
  const voteCount = await Vote.countDocuments({ idea: main._id });
  const merged = await Idea.findByIdAndUpdate(
    main._id,
    { voteCount, $addToSet: { followers: { $each: duplicate.followers } } },
    { returnDocument: 'after' }
  );
  res.json(merged);
});

router.post('/roadmap/move', async (req, res) => {
  const { ideaId, column, index = 0 } = req.body;
  if (column !== null && !Idea.COLUMNS.includes(column)) {
    return res.status(400).json({ error: 'Unknown roadmap column' });
  }
  const idea = await findOpenIdea(ideaId, res);
  if (!idea) return;

  const changedColumn = idea.column !== column;
  if (column) {
    const cards = await Idea.find({ column, status: 'open', _id: { $ne: idea._id } }).sort('position');
    cards.splice(index, 0, idea);
    await Idea.bulkWrite(
      cards.map((card, position) => ({
        updateOne: { filter: { _id: card._id }, update: { column, position } },
      }))
    );
    if (changedColumn) {
      await notify(idea.followers, idea, `"${idea.title}" moved to ${column} on the roadmap`);
    }
  } else {
    await Idea.updateOne({ _id: idea._id }, { column: null });
  }
  res.sendStatus(204);
});

router.post('/ideas/:id/ship', async (req, res) => {
  const idea = await findOpenIdea(req.params.id, res);
  if (!idea) return;
  const requesters = await getAudience(idea);
  const release = await Release.create({ idea: idea._id, note: req.body.note, requesters });
  idea.status = 'shipped';
  idea.column = null;
  await idea.save();

  await notify(requesters, idea, `"${idea.title}" has shipped`);
  sendEmails(requesters, `Shipped: ${idea.title}`, release.note).catch(console.error);
  res.status(201).json({ note: release.note, notified: requesters.length });
});

module.exports = router;
