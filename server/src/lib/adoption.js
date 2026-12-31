const { Release, Event } = require('../models/activity');

const DAY = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 14;

async function getAdoption() {
  const releases = await Release.find().sort('-shippedAt').populate('idea', 'title').lean();
  return Promise.all(
    releases.map(async ({ idea, requesters, shippedAt }) => {
      const windowEnd = new Date(shippedAt.getTime() + WINDOW_DAYS * DAY);
      const adopters = await Event.distinct('userId', {
        featureId: idea._id,
        userId: { $in: requesters },
        occurredAt: { $gte: shippedAt, $lte: windowEnd },
      });
      return {
        ideaId: idea._id,
        title: idea.title,
        shippedAt,
        requesters: requesters.length,
        adopters: adopters.length,
        percent: requesters.length ? Math.round((adopters.length / requesters.length) * 100) : 0,
        windowOpen: windowEnd > new Date(),
      };
    })
  );
}

module.exports = { getAdoption, WINDOW_DAYS };
