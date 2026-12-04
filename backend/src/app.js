// The API routes: sign in, register, and current weather.
// `users` is the MongoDB users collection (tests pass in a fake one).
import express from 'express';
import {
  isEmail, isName, isPassword, isZipCode, normalizeEmail, passwordRequirements,
} from '../../shared/validation.js';
import { hashPassword, verifyPassword } from './passwords.js';

const wrongLogin = 'Email address or password is incorrect.';

// Only send back what the page needs, never the password hash.
function publicUser(user) {
  return { email: user.email, firstName: user.firstName, lastName: user.lastName };
}

export function createApp({ users, getCurrentWeather }) {
  const app = express();

  // Log every request, e.g. "POST /api/auth 401 120ms".
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`));
    next();
  });
  app.use(express.json());

  app.post('/api/auth', async (req, res) => {
    const { email, password } = req.body ?? {};
    const user = isEmail(email) ? await users.findOne({ email: normalizeEmail(email) }) : null;
    // Every wrong email or password gets the same message, whether or not it follows the password rules.
    if (!user || typeof password !== 'string' || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ message: wrongLogin });
    }
    await users.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
    res.status(201).json({ user: publicUser(user) });
  });

  app.post('/api/users', async (req, res) => {
    const { firstName, lastName, email, password } = req.body ?? {};
    if (!isName(firstName) || !isName(lastName)) {
      return res.status(400).json({ message: 'Enter a first and last name of up to 50 characters each.' });
    }
    if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (!isPassword(password)) return res.status(400).json({ message: passwordRequirements });

    // New users are signed in right away, so their first login is when they register.
    const now = new Date();
    const user = {
      email: normalizeEmail(email),
      passwordHash: await hashPassword(password),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      lastLoginAt: now,
      createdAt: now,
    };
    try {
      await users.insertOne(user);
    } catch (error) {
      if (error.code === 11000) { // MongoDB's "duplicate key" error from the unique email index
        return res.status(409).json({ message: 'An account with that email address already exists.' });
      }
      throw error;
    }
    res.status(201).json({ user: publicUser(user) });
  });

  app.get('/api/curweather', async (req, res) => {
    const zip = req.query.zip;
    if (!isZipCode(zip)) return res.status(400).json({ message: 'Enter a 5-digit U.S. ZIP code.' });
    try {
      const weather = await getCurrentWeather(zip);
      if (!weather) return res.status(400).json({ message: 'No U.S. location was found for that ZIP code.' });
      res.json(weather);
    } catch (error) {
      console.error('Weather lookup failed:', error.message);
      res.status(400).json({ message: 'Current weather is temporarily unavailable. Please try again.' });
    }
  });

  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

  // Handles unreadable JSON and unexpected errors. A failed sign-in always gets the usual sign-in message.
  app.use((error, req, res, next) => {
    if (req.path === '/api/auth') return res.status(401).json({ message: wrongLogin });
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Check the details and try again.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });

  return app;
}
