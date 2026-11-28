// Opens the MongoDB users collection and enforces unique email addresses.
import { MongoClient } from 'mongodb';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017';
  const name = process.env.MONGODB_DB ?? 'myweather';
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();
    const users = client.db(name).collection('users');
    await users.createIndex({ email: 1 }, { unique: true });
    return { client, users };
  } catch (error) {
    await client.close();
    throw error;
  }
}
