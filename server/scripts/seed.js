// Replaces everything in the database with demo data.
// With --if-empty it does nothing when there are already users.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Idea = require('../src/models/Idea');
const { Vote, Comment, Release, Notification, Event } = require('../src/models/activity');
const { riceScore } = require('../src/lib/rice');
const createRandom = require('./random');
const data = require('./seed-data');

const DAY = 24 * 60 * 60 * 1000;
const PASSWORD = 'biterun123';
const random = createRandom(7);
const daysAgo = (days) => new Date(Date.now() - days * DAY);
const shuffle = (list) =>
  list.map((item) => [random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);

async function createIdea(item, users, { closedDaysAgo = 0 } = {}) {
  const people = shuffle(users).map((user) => user._id);
  const voters = people.slice(0, item.votes);
  const followers = [voters[0], ...people.slice(item.votes - 5, item.votes + 4)];
  const age = 70 - closedDaysAgo;
  const createdDaysAgo = closedDaysAgo + age * (0.5 + random() * 0.45);
  const reach = new Set([...voters, ...followers].map(String)).size;

  const idea = new Idea({
    ...item,
    rice: undefined,
    author: voters[0],
    followers,
    voteCount: voters.length,
    createdAt: daysAgo(createdDaysAgo),
  });
  if (item.rice) {
    const [impact, confidence, effort] = item.rice;
    const rice = { reach, impact, confidence, effort };
    idea.rice = { ...rice, score: riceScore(rice) };
  }
  await Vote.insertMany(
    voters.map((user) => ({
      idea: idea._id,
      user,
      createdAt: daysAgo(closedDaysAgo + random() * (createdDaysAgo - closedDaysAgo)),
    }))
  );
  return { idea, audience: [...new Set([...voters, ...followers].map(String))] };
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URL);
  if (process.argv.includes('--if-empty') && (await User.exists({}))) {
    console.log('The database already has data, nothing to seed');
    return;
  }
  for (const model of [User, Idea, Vote, Comment, Release, Notification, Event]) {
    await model.deleteMany({});
    await model.init();
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const person = (name, email, role) => ({ name, email, role, passwordHash });
  const [, , ...students] = await User.insertMany([
    person('Jordan Reid', 'pm@pulseboard.dev', 'pm'),
    person('Sam Taylor', 'user@pulseboard.dev', 'user'),
    ...data.names.map((name) => person(name, `${name.toLowerCase().replace(' ', '.')}@campus.test`, 'user')),
  ]);

  const byTitle = new Map();
  const positions = { now: 0, next: 0, later: 0 };
  for (const item of data.ideas) {
    const { idea } = await createIdea(item, students);
    if (idea.column) idea.position = positions[idea.column]++;
    await idea.save();
    byTitle.set(idea.title, idea);
  }
  for (const { note, daysAgo: age, ...item } of data.shipped) {
    const { idea, audience } = await createIdea(item, students, { closedDaysAgo: age });
    idea.status = 'shipped';
    await idea.save();
    await Release.create({ idea: idea._id, note, requesters: audience, shippedAt: daysAgo(age) });
  }
  await Comment.insertMany(
    data.comments.map(([title, body], i) => ({
      idea: byTitle.get(title)._id,
      user: students[i * 5]._id,
      body,
      createdAt: daysAgo(9 - i),
    }))
  );
  console.log(`Seeded ${students.length + 2} users, ${data.ideas.length + data.shipped.length} ideas and ${await Vote.countDocuments()} votes`);
  console.log(`Log in as pm@pulseboard.dev or user@pulseboard.dev, password ${PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
