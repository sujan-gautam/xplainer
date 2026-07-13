import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI;

/**
 * Global cache to prevent multiple connections in dev hot reload.
 */

let cached = (global as unknown as { mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } }).mongoose;

if (!cached) {
  cached = (global as unknown as { mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } }).mongoose = {
    conn: null,
    promise: null,
  };
}

async function connectDB(): Promise<typeof mongoose> {
  if (!MONGO_URI) {
    throw new Error("Please define MONGO_URI in .env");
  }
  if (cached!.conn) return cached!.conn;


  if (!cached!.promise) {
    const opts = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
    };
    cached!.promise = mongoose.connect(MONGO_URI!, opts).then((m) => m);

  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}

export default connectDB;
