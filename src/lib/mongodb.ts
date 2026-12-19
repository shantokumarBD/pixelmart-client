import { MongoClient } from "mongodb";
import { serverEnv } from "./server-env";

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClient?: MongoClient;
};

export const mongoClient: MongoClient =
  globalForMongo.__mongoClient ?? new MongoClient(serverEnv.MONGODB_URI);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__mongoClient = mongoClient;
}

export const mongoDb = mongoClient.db(serverEnv.MONGODB_DB_NAME);