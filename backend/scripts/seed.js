// Adds one repeatable classroom demo account to the configured MongoDB database.
import { isPassword, passwordRequirements } from '../../shared/validation.js';
import { connectDatabase } from '../src/database.js';
import { hashPassword } from '../src/passwords.js';

const email = 'jordan@example.com';
const password = process.env.DEMO_PASSWORD ?? 'Weather!2026';
let client;

try {
  if (!isPassword(password)) throw new Error(passwordRequirements);
  const database = await connectDatabase();
  client = database.client;
  const result = await database.users.updateOne({ email }, {
    $setOnInsert: {
      email,
      passwordHash: await hashPassword(password),
      firstName: 'Jordan',
      lastName: 'Parker',
      lastLoginAt: null,
      createdAt: new Date(),
    },
  }, { upsert: true });

  console.log(result.upsertedCount ? `Created the demo account ${email}.` : `Demo account ${email} already exists.`);
} catch (error) {
  const message = error.message === passwordRequirements ? error.message : `Check your MongoDB settings (${error.name}).`;
  console.error(`Could not seed the database. ${message}`);
  process.exitCode = 1;
} finally {
  await client?.close();
}
