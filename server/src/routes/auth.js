const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { setSession } = require('../auth');

const router = express.Router();
const publicUser = ({ _id, name, email, role }) => ({ _id, name, email, role });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email' });
  if (await User.exists({ email: String(email).toLowerCase() })) {
    return res.status(409).json({ error: 'That email is already registered' });
  }
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  setSession(res, user);
  res.status(201).json(publicUser(user));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  const matches = user && (await bcrypt.compare(String(req.body.password), user.passwordHash));
  if (!matches) return res.status(401).json({ error: 'Wrong email or password' });
  setSession(res, user);
  res.json(publicUser(user));
});

router.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.sendStatus(204);
});

router.get('/me', (req, res) => {
  res.json(req.user ? publicUser(req.user) : null);
});

module.exports = router;
