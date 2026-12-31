const os = require('os');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

function useDatabase() {
  beforeAll(async () => {
    // The driver loads os with import(), which Jest blocks, so hand it over directly.
    await mongoose.connect(process.env.MONGO_URL, { runtimeAdapters: { os } });
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });
  afterEach(() =>
    Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})))
  );
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}

// Returns a logged-in supertest agent.
async function signUp(name, role = 'user') {
  const agent = request.agent(app);
  const email = `${name}@test.dev`;
  const res = await agent.post('/api/auth/register').send({ name, email, password: 'password1' });
  if (role === 'pm') await User.updateOne({ email }, { role });
  agent.userId = res.body._id;
  return agent;
}

async function postIdea(agent, title, description = 'Some details about it') {
  const res = await agent.post('/api/ideas').send({ title, description, category: 'Ordering' });
  return res.body;
}

module.exports = { app, request, useDatabase, signUp, postIdea };
