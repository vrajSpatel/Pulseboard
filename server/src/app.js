const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { loadUser } = require('./auth');

const app = express();
const clientDir = path.join(__dirname, '../../client/dist');

app.use(express.json({ limit: '20kb' }));
app.use(express.static(clientDir));
app.use('/api', cookieParser(), loadUser);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/ideas', require('./routes/ideas'));
app.use('/api/pm', require('./routes/pm'));
app.use('/api', require('./routes/public'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.get('/{*path}', (req, res) => res.sendFile(path.join(clientDir, 'index.html')));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: Object.values(err.errors)[0].message });
  }
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ error: 'Invalid id' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
