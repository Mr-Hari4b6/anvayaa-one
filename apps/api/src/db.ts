import { MongoClient } from "mongodb";
let client: Promise<MongoClient> | undefined; // reused across serverless calls
export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  client ??= new MongoClient(uri, { maxPoolSize: 10 }).connect().catch((e) => { client = undefined; throw e; });
  return (await client).db(process.env.MONGODB_DB || "anvayaa_one");
}
