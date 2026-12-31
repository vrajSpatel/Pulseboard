const express = require('express');
const Idea = require('../models/Idea');
const { Vote, Comment, Release } = require('../models/activity');
const { requireUser } = require('../auth');
const { buildIndex, findSimilar } = require('../lib/similarity');

const router = express.Router();
const SORTS = { top: { voteCount: -1, createdAt: -1 }, new: { createdAt: -1 } };

router.get('/', async (req, res) => {
  const filter = { status: { $ne: 'merged' } };
  if (req.query.category) filter.category = String(req.query.category);
  const [ideas, voted] = await Promise.all([
    Idea.find(filter).select('-followers -rice').sort(SORTS[req.query.sort] || SORTS.top).lean(),
    req.user ? Vote.distinct('idea', { user: req.user._id }) : [],
  ]);
  const votedIds = new Set(voted.map(String));
  res.json(ideas.map((idea) => ({ ...idea, voted: votedIds.has(String(idea._id)) })));
});

router.post('/', requireUser, async (req, res) => {
  const { title, description, category } = req.body;
  const author = req.user._id;
  const idea = await Idea.create({
    title,
    description,
    category,
    author,
    followers: [author],
    voteCount: 1,
  });
  await Vote.create({ idea: idea._id, user: author });
  res.status(201).json(idea);
});

router.get('/similar', async (req, res) => {
  const title = String(req.query.title || '');
  const description = String(req.query.description || '');
  const ideas = await Idea.find({ status: { $ne: 'merged' } })
    .select('title description status voteCount')
    .lean();
  const matches = findSimilar(buildIndex(ideas), { title, description });
  res.json(matches.map(({ idea, score, terms }) => ({ ...idea, score, terms })));
});

router.param('id', async (req, res, next, id) => {
  req.idea = await Idea.findById(id);
  if (!req.idea) return res.status(404).json({ error: 'Idea not found' });
  next();
});

router.get('/:id', async (req, res) => {
  const { idea, user } = req;
  await idea.populate([{ path: 'author', select: 'name' }, { path: 'mergedInto', select: 'title' }]);
  const [comments, release, voted] = await Promise.all([
    Comment.find({ idea: idea._id }).sort('createdAt').populate('user', 'name role').lean(),
    Release.findOne({ idea: idea._id }).select('note shippedAt').lean(),
    user ? Vote.exists({ idea: idea._id, user: user._id }) : null,
  ]);
  const { followers, rice, ...rest } = idea.toObject();
  res.json({
    ...rest,
    rice: user?.role === 'pm' ? rice : undefined,
    comments,
    release,
    voted: Boolean(voted),
    following: Boolean(user && followers.some((id) => id.equals(user._id))),
    followerCount: followers.length,
  });
});

function requireOpen(req, res, next) {
  if (req.idea.status !== 'open') {
    return res.status(409).json({ error: `This idea is already ${req.idea.status}` });
  }
  next();
}

async function updateVoteCount(idea) {
  const voteCount = await Vote.countDocuments({ idea: idea._id });
  await Idea.updateOne({ _id: idea._id }, { voteCount });
  return voteCount;
}

router.put('/:id/vote', requireUser, requireOpen, async (req, res) => {
  const vote = { idea: req.idea._id, user: req.user._id };
  await Vote.updateOne(vote, vote, { upsert: true });
  res.json({ voted: true, voteCount: await updateVoteCount(req.idea) });
});

router.delete('/:id/vote', requireUser, requireOpen, async (req, res) => {
  await Vote.deleteOne({ idea: req.idea._id, user: req.user._id });
  res.json({ voted: false, voteCount: await updateVoteCount(req.idea) });
});

router.put('/:id/follow', requireUser, requireOpen, async (req, res) => {
  await Idea.updateOne({ _id: req.idea._id }, { $addToSet: { followers: req.user._id } });
  res.json({ following: true });
});

router.delete('/:id/follow', requireUser, requireOpen, async (req, res) => {
  await Idea.updateOne({ _id: req.idea._id }, { $pull: { followers: req.user._id } });
  res.json({ following: false });
});

router.post('/:id/comments', requireUser, async (req, res) => {
  const comment = await Comment.create({
    idea: req.idea._id,
    user: req.user._id,
    body: req.body.body,
  });
  await comment.populate('user', 'name role');
  res.status(201).json(comment);
});

module.exports = router;
