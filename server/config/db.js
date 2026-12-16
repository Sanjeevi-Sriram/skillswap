// Opens a single shared connection to MongoDB using Mongoose.
//
// Two modes:
//  1. Normal   – MONGO_URI is set (local MongoDB or MongoDB Atlas). Data is saved permanently.
//  2. Demo     – USE_MEMORY_DB=true or no MONGO_URI. A temporary MongoDB runs inside the app
//                (mongodb-memory-server) and is filled with demo users at every start.
//                Used for the free online demo, where no database account is needed.
const mongoose = require('mongoose');

const startMemoryDB = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  // Small cache so it fits in a free 512 MB server.
  const mem = await MongoMemoryServer.create({ instance: { args: ['--wiredTigerCacheSizeGB', '0.1'] } });
  console.log('Demo mode: using a temporary in-memory MongoDB (data resets on restart)');
  return mem.getUri('skillswap');
};

const connectDB = async () => {
  try {
    const demo = process.env.USE_MEMORY_DB === 'true' || !process.env.MONGO_URI;
    const uri = demo ? await startMemoryDB() : process.env.MONGO_URI;
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    if (demo) await require('../utils/seed').seedDemo();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1); // no point running the API without a database
  }
};

module.exports = connectDB;
