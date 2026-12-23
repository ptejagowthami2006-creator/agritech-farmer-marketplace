const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI;
  const forceMemory = process.env.USE_MEMORY_DB === 'true';
  const allowFallback = process.env.USE_MEMORY_DB !== 'false';

  if (forceMemory) {
    return connectInMemory();
  }

  const uri = configuredUri || 'mongodb://127.0.0.1:27017/agritech';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return { conn, isMemory: false };
  } catch (error) {
    if (!allowFallback) {
      console.error(`MongoDB connection error: ${error.message}`);
      process.exit(1);
    }
    console.warn(`Local MongoDB unavailable (${error.message}). Falling back to in-memory MongoDB for demo...`);
    return connectInMemory();
  }
};

const connectInMemory = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'agritech' },
  });
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  console.log(`In-memory MongoDB started for demo: ${memUri}`);
  return { conn, isMemory: true, memoryServer };
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
