import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

// One client reused across hot reloads in development
export const mongoClient =
  globalForMongo.pixelmartMongo ??
  new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017", {
    // Every serverless copy keeps its own pool, and the free Atlas plan allows 500 connections in total
    maxPoolSize: 5,
    maxIdleTimeMS: 10000,
    serverSelectionTimeoutMS: 5000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.pixelmartMongo = mongoClient;
}

export const db = mongoClient.db(process.env.DB_NAME || "pixelmart");

// A serverless instance can resume with a closed connection; connect() reopens it and returns at once when healthy
export const ensureConnected = async () => {
  await mongoClient.connect();
};
