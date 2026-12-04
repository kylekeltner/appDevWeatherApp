// Connects to MongoDB and returns the users collection.
import { MongoClient } from 'mongodb';

export async function connectDatabase() {
  const client = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017',
    { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const users = client.db(process.env.MONGODB_DB ?? 'weatherbuddy').collection('users');
  await users.createIndex({ email: 1 }, { unique: true }); // no two accounts can share an email
  return { client, users };
}
