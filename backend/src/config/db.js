const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  try {
    // Disable operation buffering so Mongoose fails fast with a clear error if DB is not connected
    mongoose.set('bufferCommands', false);

    mongoose.connection.on('connected', () => {
      console.log('✅ [DiaCare DB] Connected to MongoDB Atlas successfully.');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ [DiaCare DB Error]', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ [DiaCare DB] Disconnected from MongoDB Atlas.');
    });

    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`[DiaCare DB] Host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('====================================================');
    console.error('❌ [MongoDB Atlas Connection Failure]');
    console.error(`Message: ${error.message}`);
    console.error('----------------------------------------------------');
    console.error('Troubleshooting Checklist:');
    console.error('1. IP Access List: Ensure your IP is added to MongoDB Atlas Network Access (or set to 0.0.0.0/0 for anywhere access).');
    console.error('2. Database Credentials: Verify username & password in backend/.env (MONGODB_URI).');
    console.error('3. Local MongoDB Fallback: You can also use mongodb://127.0.0.1:27017/diacare_db in .env');
    console.error('====================================================');
  }
};

module.exports = connectDB;

