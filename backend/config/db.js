import mongoose from 'mongoose';

export async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI is not set — running in safe in-memory demo mode.');
    return false;
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGO_URI, { autoIndex: process.env.NODE_ENV !== 'production' });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return true;
}
