// db.ts
import mongoose from "mongoose";

const globalWithCache = global as typeof globalThis & {
  mongooseCache?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

const cache = globalWithCache.mongooseCache ??= { conn: null, promise: null };

export async function connectToDB() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGODB_URI!);
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
