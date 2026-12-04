// Creates the demo account (Jordan Parker) if it isn't in the database yet.
import { connectDatabase } from '../src/database.js';
import { hashPassword } from '../src/passwords.js';

const email = 'jordan@example.com';

try {
  const { client, users } = await connectDatabase();
  if (await users.findOne({ email })) {
    console.log(`Demo account ${email} already exists.`);
  } else {
    await users.insertOne({
      email,
      passwordHash: await hashPassword('Weather!2026'),
      firstName: 'Jordan',
      lastName: 'Parker',
      lastLoginAt: null,
      createdAt: new Date(),
    });
    console.log(`Created the demo account ${email}.`);
  }
  await client.close();
} catch (error) {
  console.error(`Could not seed the database: ${error.message}. Is MongoDB running?`);
  process.exit(1);
}
