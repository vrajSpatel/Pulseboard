const express = require('express');
const Idea = require('../models/Idea');
const { Release, Notification, Event } = require('../models/activity');
const { requireUser } = require('../auth');

const router = express.Router();

router.get('/roadmap', async (req, res) => {
  const ideas = await Idea.find({ status: 'open', column: { $ne: null } })
    .select('title category voteCount column')
    .sort('position')
    .lean();
  const roadmap = Object.fromEntries(Idea.COLUMNS.map((column) => [column, []]));
  for (const idea of ideas) roadmap[idea.column].push(idea);
  res.json(roadmap);
});

router.get('/changelog', async (req, res) => {
  const releases = await Release.find()
    .select('note shippedAt idea')
    .sort('-shippedAt')
    .populate('idea', 'title category voteCount')
    .lean();
  res.json(releases);
});

router.get('/notifications', requireUser, async (req, res) => {
  res.json(await Notification.find({ user: req.user._id }).sort('-createdAt').limit(20).lean());
});

router.post('/notifications/read', requireUser, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.sendStatus(204);
});

// Called by the BiteRun backend, not by a browser, so it uses an API key.
router.post('/events', async (req, res) => {
  if (req.get('x-api-key') !== process.env.EVENTS_API_KEY) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  const { name, featureId, userId, occurredAt } = req.body;
  if (!(await Idea.exists({ _id: String(featureId), status: 'shipped' }))) {
    return res.status(404).json({ error: 'No shipped feature with that id' });
  }
  await Event.create({ name, featureId, userId, occurredAt });
  res.sendStatus(201);
});

module.exports = router;
