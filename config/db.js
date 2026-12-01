const mongoose = require('mongoose');

const connectDB = async () => {
  const primaryURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placement_system';
  
  try {
    console.log('Attempting connection to MongoDB server...');
    await mongoose.connect(primaryURI, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`Connected to Local/External MongoDB at: ${mongoose.connection.host}:${mongoose.connection.port}`);
  } catch (err) {
    console.log('Local MongoDB instance not detected. Launching embedded MongoMemoryServer fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`Connected to Embedded MongoDB Memory Server at: ${mongoUri}`);
    } catch (fallbackErr) {
      console.error('Failed to initialize embedded MongoDB memory server:', fallbackErr);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
