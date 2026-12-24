import { MongoClient } from "mongodb";
import { serverEnv } from "./server-env";

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClient?: MongoClient;
};

export const mongoClient: MongoClient =
  globalForMongo.__mongoClient ??
  new MongoClient(serverEnv.MONGODB_URI, {
    family: 4,
    autoSelectFamily: false,
    minPoolSize: 0,
    maxPoolSize: 5,
    maxIdleTimeMS: 10000,
    retryReads: true,
    retryWrites: true,
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 20000,
  });

globalForMongo.__mongoClient = mongoClient;

export const mongoDb = mongoClient.db(serverEnv.MONGODB_DB_NAME);

export async function ensureMongoConnection(): Promise<void> {
  await mongoClient.connect();
}