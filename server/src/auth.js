const jwt = require('jsonwebtoken');
const User = require('./models/User');

const WEEK = 7 * 24 * 60 * 60 * 1000;

function setSession(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: WEEK,
  });
}

async function loadUser(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies.session, process.env.JWT_SECRET);
    req.user = await User.findById(id).select('name email role').lean();
  } catch (err) {
    if (!(err instanceof jwt.JsonWebTokenError)) throw err;
  }
  next();
}

function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in first' });
  next();
}

function requirePm(req, res, next) {
  if (req.user?.role !== 'pm') return res.status(403).json({ error: 'Product managers only' });
  next();
}

module.exports = { setSession, loadUser, requireUser, requirePm };
