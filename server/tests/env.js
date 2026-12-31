const host = process.env.TEST_MONGO_URL || 'mongodb://localhost:27018';
process.env.MONGO_URL = `${host}/pulseboard_test_${process.env.JEST_WORKER_ID}`;
process.env.JWT_SECRET = 'test-secret';
process.env.EVENTS_API_KEY = 'test-key';
