const mongoose = require('mongoose');
const app = require('./app');

const { PORT = 5050, MONGO_URL, JWT_SECRET, EVENTS_API_KEY } = process.env;

async function start() {
  if (!MONGO_URL || !JWT_SECRET || !EVENTS_API_KEY) {
    throw new Error('Set MONGO_URL, JWT_SECRET and EVENTS_API_KEY (see .env.example)');
  }
  await mongoose.connect(MONGO_URL);
  app.listen(PORT, () => console.log(`Pulseboard is running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
