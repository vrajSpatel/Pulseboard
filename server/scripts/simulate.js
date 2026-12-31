// Pretends to be the BiteRun app: sends feature_used events for every shipped idea
// to the Pulseboard API. The adoption rates are made up. Ideas that already have
// events are skipped, so it is safe to run again.
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { Release, Event } = require('../src/models/activity');
const createRandom = require('./random');

const DAY = 24 * 60 * 60 * 1000;
const API = `http://localhost:${process.env.PORT || 5050}/api/events`;
const RATES = [0.35, 0.8, 0.45, 0.7];
const OTHER_USERS_RATE = 0.15;
const random = createRandom(11);

async function sendEvent(featureId, userId, occurredAt) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.EVENTS_API_KEY },
    body: JSON.stringify({ name: 'feature_used', featureId, userId, occurredAt }),
  });
  if (!res.ok) throw new Error(`Event rejected: ${res.status} ${await res.text()}`);
}

async function simulate() {
  await mongoose.connect(process.env.MONGO_URL);
  const users = await User.find({ role: 'user' }).lean();
  const releases = await Release.find().sort('-shippedAt').lean();
  let sent = 0;
  for (const [i, release] of releases.entries()) {
    if (await Event.exists({ featureId: release.idea })) continue;
    const requesters = new Set(release.requesters.map(String));
    const daysLive = Math.min(20, (Date.now() - release.shippedAt) / DAY);
    for (const { _id } of users) {
      const rate = requesters.has(String(_id)) ? RATES[i % RATES.length] : OTHER_USERS_RATE;
      if (random() > rate) continue;
      const uses = 1 + Math.floor(random() * 3);
      for (let n = 0; n < uses; n++) {
        const occurredAt = new Date(release.shippedAt.getTime() + random() * daysLive * DAY);
        await sendEvent(release.idea, _id, occurredAt);
        sent += 1;
      }
    }
  }
  console.log(`Sent ${sent} feature_used events`);
}

simulate()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
