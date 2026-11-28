// Defines and logs the assignment's two REST endpoints.
import express from 'express';
import { isZipCode } from '../../shared/validation.js';
import { WeatherError } from './weather.js';

const invalidCredentials = 'Email address or password is incorrect.';
const weatherUnavailable = 'Current weather is temporarily unavailable. Please try again.';

export function createApp({ authenticate, getCurrentWeather }) {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const started = performance.now();
    const { method, path } = req;
    // Log the route and outcome without logging request bodies or query strings.
    res.once('close', () => {
      const status = res.writableFinished ? res.statusCode : 'aborted';
      console.log(`${method} ${path} ${status} ${Math.round(performance.now() - started)}ms`);
    });
    res.set('Cache-Control', 'no-store');
    next();
  });

  const auth = express.Router();
  auth.post('/', express.json({ limit: '16kb' }), async (req, res) => {
    const user = await authenticate(req.body);
    if (!user) return res.status(401).json({ message: invalidCredentials });
    return res.status(201).json({ user });
  });
  auth.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (!error.status || error.status >= 500) console.error('Authentication failed:', error.name);
    return res.status(401).json({ message: invalidCredentials });
  });
  app.use('/api/auth', auth);

  app.get('/api/curweather', async (req, res) => {
    if (!isZipCode(req.query.zip)) {
      return res.status(400).json({ message: 'Enter a 5-digit U.S. ZIP code.' });
    }

    try {
      return res.status(200).json(await getCurrentWeather(req.query.zip));
    } catch (error) {
      if (error instanceof WeatherError) return res.status(400).json({ message: error.message });
      console.error('Weather request failed:', error.message);
      return res.status(400).json({ message: weatherUnavailable });
    }
  });

  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
  return app;
}
