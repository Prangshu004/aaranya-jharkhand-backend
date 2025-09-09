/**
 * Database Configuration
 * Handles MongoDB connection with proper error handling and security
 */

const mongoose = require('mongoose');
require('dotenv').config();

const getMongoUri = require('./getMongoUri');

/**
 * Connect to MongoDB database
 * @returns {Promise} Database connection promise
 */
const connectDB = async () => {
  try {
    const mongoUri = getMongoUri();

    const conn = await mongoose.connect(mongoUri, {
      // Remove deprecated options that are now defaults in Mongoose 6+
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
      // useCreateIndex: true,
      // useFindAndModify: false,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔒 MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;