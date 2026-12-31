const { app, request, useDatabase, signUp, postIdea } = require('./helpers');

useDatabase();

describe('accounts', () => {
  test('registering always creates a normal user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Eve', email: 'eve@test.dev', password: 'password1', role: 'pm' });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('user');
    expect(res.body.passwordHash).toBeUndefined();
  });

  test('rejects a short password, a taken email and a wrong login', async () => {
    await signUp('ana');
    const send = (path, body) => request(app).post(`/api/auth/${path}`).send(body);
    const account = { name: 'Ana', email: 'ana@test.dev' };
    expect((await send('register', { ...account, password: 'short' })).status).toBe(400);
    expect((await send('register', { ...account, password: 'password1' })).status).toBe(409);
    expect((await send('login', { ...account, password: 'password2' })).status).toBe(401);
    expect((await send('login', { email: { $gt: '' }, password: 'password1' })).status).toBe(401);
    expect((await send('login', { ...account, password: 'password1' })).status).toBe(200);
  });

  test('logging out ends the session', async () => {
    const ana = await signUp('ana');
    expect((await ana.get('/api/auth/me')).body.name).toBe('ana');
    await ana.post('/api/auth/logout');
    expect((await ana.get('/api/auth/me')).body).toBeNull();
  });
});

describe('ideas', () => {
  test('visitors can read but not post', async () => {
    const res = await request(app).post('/api/ideas').send({ title: 'Dark mode please' });
    expect(res.status).toBe(401);
    expect((await request(app).get('/api/ideas')).body).toEqual([]);
  });

  test('a missing category is a 400', async () => {
    const ana = await signUp('ana');
    const res = await ana.post('/api/ideas').send({ title: 'Dark mode', description: 'At night' });
    expect(res.status).toBe(400);
  });

  test('the author votes for and follows a new idea', async () => {
    const ana = await signUp('ana');
    const { _id } = await postIdea(ana, 'Dark mode');
    const { body } = await ana.get(`/api/ideas/${_id}`);
    expect(body).toMatchObject({ voteCount: 1, voted: true, following: true });
  });

  test('voting twice counts once and can be undone', async () => {
    const [ana, ben] = await Promise.all([signUp('ana'), signUp('ben')]);
    const { _id } = await postIdea(ana, 'Dark mode');
    await ben.put(`/api/ideas/${_id}/vote`);
    expect((await ben.put(`/api/ideas/${_id}/vote`)).body.voteCount).toBe(2);
    expect((await ben.delete(`/api/ideas/${_id}/vote`)).body.voteCount).toBe(1);
  });

  test('comments show up on the idea', async () => {
    const ana = await signUp('ana');
    const { _id } = await postIdea(ana, 'Dark mode');
    await ana.post(`/api/ideas/${_id}/comments`).send({ body: 'My eyes hurt' });
    const { body } = await request(app).get(`/api/ideas/${_id}`);
    expect(body.comments[0]).toMatchObject({ body: 'My eyes hurt', user: { name: 'ana' } });
  });

  test('suggests similar ideas for a draft', async () => {
    const ana = await signUp('ana');
    await postIdea(ana, 'Schedule an order for later', 'Pick a pickup time');
    await postIdea(ana, 'Dark mode', 'The screen is too bright');
    const { body } = await request(app).get('/api/ideas/similar').query({ title: 'Scheduled orders' });
    expect(body.map((idea) => idea.title)).toEqual(['Schedule an order for later']);
  });

  test('unknown and malformed ids', async () => {
    expect((await request(app).get('/api/ideas/64b000000000000000000000')).status).toBe(404);
    expect((await request(app).get('/api/ideas/nope')).status).toBe(400);
  });
});
