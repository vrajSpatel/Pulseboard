const { app, request, useDatabase, signUp, postIdea } = require('./helpers');
const { Release, Vote } = require('../src/models/activity');

useDatabase();

const DAY = 24 * 60 * 60 * 1000;
let pm, ana, ben, cat;

beforeEach(async () => {
  [pm, ana, ben, cat] = await Promise.all([
    signUp('pm', 'pm'),
    signUp('ana'),
    signUp('ben'),
    signUp('cat'),
  ]);
});

test('normal users cannot use PM routes', async () => {
  expect((await ana.get('/api/pm/dashboard')).status).toBe(403);
  expect((await request(app).post('/api/pm/merge')).status).toBe(403);
});

test('ideas are ranked by RICE and unscored ideas come last', async () => {
  const small = await postIdea(ana, 'Small idea');
  const big = await postIdea(ana, 'Big idea');
  await postIdea(ana, 'Unscored idea');
  const score = (idea, reach) =>
    pm.put(`/api/pm/ideas/${idea._id}/rice`).send({ reach, impact: 2, confidence: 50, effort: 4 });
  await score(small, 10);
  expect((await score(big, 100)).body.score).toBe(25);

  const { body } = await pm.get('/api/pm/ranking');
  expect(body.map((idea) => idea.title)).toEqual(['Big idea', 'Small idea', 'Unscored idea']);
  expect(body[2]).toMatchObject({ rice: null, suggestedReach: 1 });
});

test('merging moves votes, followers and comments without double counting', async () => {
  const main = await postIdea(ana, 'Schedule an order');
  const duplicate = await postIdea(ben, 'Scheduled orders');
  await ana.put(`/api/ideas/${duplicate._id}/vote`);
  await cat.put(`/api/ideas/${duplicate._id}/vote`);
  await cat.post(`/api/ideas/${duplicate._id}/comments`).send({ body: 'Yes please' });

  const pairs = (await pm.get('/api/pm/duplicates')).body;
  expect(pairs[0]).toMatchObject({ main: { _id: duplicate._id }, duplicate: { _id: main._id } });

  const body = { duplicateId: duplicate._id, mainId: main._id };
  expect((await pm.post('/api/pm/merge').send(body)).status).toBe(200);

  const merged = (await ben.get(`/api/ideas/${main._id}`)).body;
  expect(merged).toMatchObject({ voteCount: 3, voted: true, following: true });
  expect(merged.comments).toHaveLength(1);
  expect(await Vote.countDocuments({ idea: duplicate._id })).toBe(0);
  expect((await ana.get(`/api/ideas/${duplicate._id}`)).body.mergedInto._id).toBe(main._id);
  expect((await pm.post('/api/pm/merge').send(body)).status).toBe(409);
});

test('roadmap keeps the dropped order', async () => {
  const [a, b, c] = [
    await postIdea(ana, 'Idea A'),
    await postIdea(ana, 'Idea B'),
    await postIdea(ana, 'Idea C'),
  ];
  const move = (idea, column, index) =>
    pm.post('/api/pm/roadmap/move').send({ ideaId: idea._id, column, index });
  await move(a, 'now', 0);
  await move(b, 'now', 1);
  await move(c, 'now', 1);
  const titles = async () =>
    (await request(app).get('/api/roadmap')).body.now.map((idea) => idea.title);
  expect(await titles()).toEqual(['Idea A', 'Idea C', 'Idea B']);
  await move(b, 'now', 0);
  expect(await titles()).toEqual(['Idea B', 'Idea A', 'Idea C']);
  await move(a, null);
  expect(await titles()).toEqual(['Idea B', 'Idea C']);
  expect((await move(a, 'someday')).status).toBe(400);
});

test('shipping notifies voters and followers and adds a changelog entry', async () => {
  const idea = await postIdea(ana, 'Dark mode');
  await ben.put(`/api/ideas/${idea._id}/vote`);
  await cat.put(`/api/ideas/${idea._id}/follow`);
  const ship = (note) => pm.post(`/api/pm/ideas/${idea._id}/ship`).send({ note });

  expect((await ship('')).status).toBe(400);
  expect((await ship('Dark mode is live')).body.notified).toBe(3);
  expect((await ship('Again')).status).toBe(409);

  const [notification] = (await cat.get('/api/notifications')).body;
  expect(notification).toMatchObject({ message: '"Dark mode" has shipped', read: false });
  expect((await request(app).get('/api/changelog')).body[0].note).toBe('Dark mode is live');
  expect((await cat.put(`/api/ideas/${idea._id}/vote`)).status).toBe(409);
});

test('adoption counts requesters who used the feature within 14 days', async () => {
  const idea = await postIdea(ana, 'Dark mode');
  await ben.put(`/api/ideas/${idea._id}/vote`);
  await pm.post(`/api/pm/ideas/${idea._id}/ship`).send({ note: 'Live' });
  const shippedAt = Date.now() - 30 * DAY;
  await Release.updateOne({ idea: idea._id }, { shippedAt });

  const use = (user, day) =>
    request(app)
      .post('/api/events')
      .set('x-api-key', 'test-key')
      .send({
        name: 'feature_used',
        featureId: idea._id,
        userId: user.userId,
        occurredAt: new Date(shippedAt + day * DAY),
      });
  await use(ana, 2);
  await use(ana, 3);
  await use(ben, 20);
  await use(cat, 1);

  const { adoption } = (await pm.get('/api/pm/dashboard')).body;
  expect(adoption[0]).toMatchObject({ requesters: 2, adopters: 1, percent: 50, windowOpen: false });
});

test('events need the API key and a shipped feature', async () => {
  const idea = await postIdea(ana, 'Dark mode');
  const body = { name: 'feature_used', featureId: idea._id, userId: ana.userId };
  expect((await request(app).post('/api/events').send(body)).status).toBe(401);
  const res = await request(app).post('/api/events').set('x-api-key', 'test-key').send(body);
  expect(res.status).toBe(404);
});

test('dashboard shows ten weeks of votes', async () => {
  await postIdea(ana, 'Dark mode');
  const { body } = await pm.get('/api/pm/dashboard');
  expect(body.weeks).toHaveLength(10);
  expect(body.weeks[9].votes).toBe(1);
  expect(body).toMatchObject({ openIdeas: 1, unscored: 1 });
});
