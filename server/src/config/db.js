const mongoose = require('mongoose');
const { env } = require('./env');

/**
 * Establishes connection to MongoDB Atlas using Mongoose.
 */
const connectDB = async () => {
  if (!env.MONGO_URI || env.MONGO_URI.includes('<username>')) {
    throw new Error(
      'MONGO_URI is not configured with real credentials. Update server/.env with your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
