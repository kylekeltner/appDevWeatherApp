// Checks the required HTTP contract through the same Express app used by Node.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { isPassword } from '../../shared/validation.js';
import { createApp } from '../src/app.js';
import { createAuthenticator } from '../src/authenticate.js';
import { hashPassword } from '../src/passwords.js';
import { getCurrentWeather } from '../src/weather.js';

const password = 'Weather!2026';
const account = { _id: 'demo', email: 'jordan@example.com', firstName: 'Jordan', lastName: 'Parker' };
let server;
let origin;
const loginUpdates = [];

before(async () => {
  const passwordHash = await hashPassword(password);
  const users = {
    async findOne({ email }) {
      return email === account.email ? { ...account, passwordHash } : null;
    },
    async updateOne(filter, update) {
      loginUpdates.push({ filter, update });
      return { matchedCount: 1 };
    },
  };

  // Exercise both ZIP and forecast mapping with deterministic provider responses.
  async function weatherProvider(url) {
    const request = new URL(url);
    if (request.hostname === 'api.zippopotam.us') {
      if (request.pathname === '/us/00000') return new Response('{}', { status: 404 });
      return Response.json({ places: [{
        'place name': 'Boston', 'state abbreviation': 'MA', latitude: '42.36', longitude: '-71.05',
      }] });
    }
    assert.equal(request.hostname, 'api.open-meteo.com');
    assert.equal(request.searchParams.get('temperature_unit'), 'fahrenheit');
    assert.equal(request.searchParams.get('wind_speed_unit'), 'mph');
    return Response.json({
      timezone_abbreviation: 'EST',
      current: { time: '2026-11-27T14:15', temperature_2m: 42.5, apparent_temperature: 36.1,
        relative_humidity_2m: 62, weather_code: 2, wind_speed_10m: 11.1, wind_direction_10m: 315 },
    });
  }

  server = createApp({
    authenticate: createAuthenticator(users),
    getCurrentWeather: (zip) => getCurrentWeather(zip, weatherProvider),
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

function signIn(body) {
  return fetch(`${origin}/api/auth`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
}

test('password criteria exclude quotes, backticks and spaces as qualifying symbols', () => {
  for (const candidate of ['Weath1"r', "Weath1'r", 'Weath1`r', 'Weath1 r', 'weathe1!', 'Weather!', 'Weat1!']) {
    assert.equal(isPassword(candidate), false, candidate);
  }
  for (const symbol of '[]\\-!#$%&()*+,./:;<=>?@^_{|}~') {
    assert.equal(isPassword(`Weath1${symbol}r`), true, symbol);
  }
  assert.equal(isPassword('Weath1!"'), true);
});

test('POST /api/auth returns 201 and updates the last login for valid credentials', async () => {
  const response = await signIn(JSON.stringify({ email: ' JORDAN@EXAMPLE.COM ', password }));
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), {
    user: { email: account.email, firstName: account.firstName, lastName: account.lastName },
  });
  assert.equal(loginUpdates.length, 1);
  assert.deepEqual(loginUpdates[0].filter, { _id: account._id });
  assert.ok(loginUpdates[0].update.$max.lastLoginAt instanceof Date);
});

test('POST /api/auth returns 401 for wrong credentials and malformed JSON', async () => {
  const updateCount = loginUpdates.length;
  const wrongPassword = await signIn(JSON.stringify({ email: account.email, password: 'Incorrect!2026' }));
  const unknownEmail = await signIn(JSON.stringify({ email: 'unknown@example.com', password }));
  const malformed = await signIn('{');
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(malformed.status, 401);
  assert.deepEqual(await wrongPassword.json(), await unknownEmail.json());
  assert.equal(loginUpdates.length, updateCount);
});

test('GET /api/curweather returns 200 and current conditions for a ZIP with a leading zero', async () => {
  const response = await fetch(`${origin}/api/curweather?zip=02108`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    zip: '02108', city: 'Boston', state: 'MA', asOfLocal: '2026-11-27T14:15', timeZone: 'EST',
    condition: 'Partly cloudy', temperatureF: 42.5, feelsLikeF: 36.1, humidityPercent: 62,
    windMph: 11.1, windDegrees: 315,
  });
});

test('GET /api/curweather returns 400 for invalid, ambiguous, or unknown ZIP codes', async () => {
  for (const query of ['', '?zip=abcde', '?zip=1234', '?zip=00000', '?zip=02108&zip=60601']) {
    const response = await fetch(`${origin}/api/curweather${query}`);
    assert.equal(response.status, 400, query);
    assert.equal(typeof (await response.json()).message, 'string');
  }
});
