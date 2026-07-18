const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the URI in process.env.MONGODB_URI.
 * The server intentionally fails fast on a bad connection so the
 * problem is obvious in logs instead of surfacing as silent 500s later.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and configure it.');
  }

  mongoose.connection.on('connected', () => {
    console.log(`[db] connected to ${mongoose.connection.name}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error('[db] connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  await mongoose.connect(uri);
}

module.exports = connectDB;
