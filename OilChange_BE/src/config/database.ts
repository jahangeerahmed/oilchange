/**
 * MongoDB connection manager using Mongoose.
 * Handles connection lifecycle and logs connection events.
 */
import mongoose from 'mongoose';
import { env } from './environment';

export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(env.mongoUri);
    console.log(`[DB] Connected to MongoDB at ${env.mongoUri}`);
  } catch (error) {
    console.error('[DB] MongoDB connection failed:', error);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected');
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  console.log('[DB] MongoDB disconnected gracefully');
}
