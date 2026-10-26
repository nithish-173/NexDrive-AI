import mongoose from 'mongoose';
import config from './environment.js';

let isConnected = false;

export const connectDatabase = async () => {
  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`[Database] MongoDB connection failed: ${error.message}. Running in Hybrid In-Memory Mode.`);
    isConnected = false;
    return null;
  }
};

export const getDbStatus = () => ({
  connected: isConnected,
  mode: isConnected ? 'MongoDB' : 'In-Memory Fallback'
});
