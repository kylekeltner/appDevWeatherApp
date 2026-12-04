// Connects to MongoDB, then starts the API on port 3010.
import { createApp } from './app.js';
import { connectDatabase } from './database.js';
import { getCurrentWeather } from './weather.js';

try {
  const { users } = await connectDatabase();
  createApp({ users, getCurrentWeather }).listen(3010, '127.0.0.1', () => {
    console.log('WeatherBuddy API listening at http://127.0.0.1:3010');
  });
} catch (error) {
  console.error(`Could not start the API: ${error.message}. Is MongoDB running?`);
  process.exit(1);
}
