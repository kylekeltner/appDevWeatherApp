// Starts the Node API after MongoDB is ready and closes both on shutdown.
import { once } from 'node:events';
import { createApp } from './app.js';
import { createAuthenticator } from './authenticate.js';
import { connectDatabase } from './database.js';
import { getCurrentWeather } from './weather.js';

const port = 3010;
let client;

try {
  const database = await connectDatabase();
  client = database.client;
  const app = createApp({ authenticate: createAuthenticator(database.users), getCurrentWeather });
  const server = app.listen(port, '127.0.0.1');
  await once(server, 'listening');
  console.log(`myWeather API listening at http://127.0.0.1:${port}`);

  function shutdown() {
    server.close(() => {
      void client.close().catch(() => { process.exitCode = 1; });
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error(`Could not start the API (${error.name}). Check MongoDB and whether port ${port} is available.`);
  await client?.close();
  process.exitCode = 1;
}
