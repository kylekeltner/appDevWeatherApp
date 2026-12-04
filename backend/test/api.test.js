// Tests every API route using a fake users collection and fake weather services.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { isPassword } from '../../shared/validation.js';
import { createApp } from '../src/app.js';
import { hashPassword, verifyPassword } from '../src/passwords.js';
import { getCurrentWeather } from '../src/weather.js';

const password = 'Weather!2026';
const accounts = new Map(); // email -> user, standing in for MongoDB
const loginUpdates = [];

// Just the parts of a MongoDB collection that the app uses.
const users = {
  async findOne({ email }) {
    return accounts.get(email) ?? null;
  },
  async insertOne(user) {
    if (accounts.has(user.email)) throw Object.assign(new Error('duplicate key'), { code: 11000 });
    accounts.set(user.email, { _id: user.email, ...user });
  },
  async updateOne(filter, update) {
    loginUpdates.push({ filter, update });
  },
};

// Fake ZIP and weather services: ZIP 00000 is unknown, every other ZIP is Boston.
async function fakeFetch(url) {
  const request = new URL(url);
  if (request.hostname === 'api.zippopotam.us') {
    if (request.pathname === '/us/00000') return new Response('{}', { status: 404 });
    return Response.json({ places: [{
      'place name': 'Boston', 'state abbreviation': 'MA', latitude: '42.36', longitude: '-71.05',
    }] });
  }
  assert.equal(request.searchParams.get('temperature_unit'), 'fahrenheit');
  return Response.json({
    timezone_abbreviation: 'EST',
    current: { time: '2026-11-27T14:15', temperature_2m: 42.5, apparent_temperature: 36.1,
      relative_humidity_2m: 62, weather_code: 2, wind_speed_10m: 11.1, wind_direction_10m: 315 },
  });
}

let server;
let baseUrl;

before(async () => {
  accounts.set('jordan@example.com', {
    _id: 'demo', email: 'jordan@example.com', firstName: 'Jordan', lastName: 'Parker',
    passwordHash: await hashPassword(password),
  });
  const app = createApp({ users, getCurrentWeather: (zip) => getCurrentWeather(zip, fakeFetch) });
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

function post(path, body) {
  return fetch(baseUrl + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('password rules need 8+ characters, an uppercase letter, a digit, and an allowed symbol', () => {
  for (const candidate of ['Weath1"r', "Weath1'r", 'Weath1`r', 'Weath1 r', 'weathe1!', 'Weather!', 'Weat1!']) {
    assert.equal(isPassword(candidate), false, candidate);
  }
  for (const symbol of '[]\\-!#$%&()*+,./:;<=>?@^_{|}~') {
    assert.equal(isPassword(`Weath1${symbol}r`), true, symbol);
  }
});

test('POST /api/auth returns 201 and records the login for correct credentials', async () => {
  const response = await post('/api/auth', { email: ' JORDAN@EXAMPLE.COM ', password });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(),
    { user: { email: 'jordan@example.com', firstName: 'Jordan', lastName: 'Parker' } });
  assert.deepEqual(loginUpdates.at(-1).filter, { _id: 'demo' });
  assert.ok(loginUpdates.at(-1).update.$set.lastLoginAt instanceof Date);
});

test('POST /api/auth gives the same 401 message for every wrong email or password', async () => {
  const updateCount = loginUpdates.length;
  const attempts = [
    { email: 'jordan@example.com', password: 'Incorrect!2026' }, // follows the password rules
    { email: 'jordan@example.com', password: 'short' }, // does not
    { email: 'jordan@example.com', password: 12345678 },
    { email: 'unknown@example.com', password },
    '{', // unreadable JSON
  ];
  for (const attempt of attempts) {
    const response = await post('/api/auth', attempt);
    assert.equal(response.status, 401, JSON.stringify(attempt));
    assert.deepEqual(await response.json(), { message: 'Email address or password is incorrect.' });
  }
  assert.equal(loginUpdates.length, updateCount);
});

test('POST /api/users creates an account with a hashed password that can then sign in', async () => {
  const response = await post('/api/users', {
    firstName: ' Ana ', lastName: 'Lopez', email: ' Ana.Lopez@Example.com ', password: 'Sunny#Day9',
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(),
    { user: { email: 'ana.lopez@example.com', firstName: 'Ana', lastName: 'Lopez' } });

  const saved = accounts.get('ana.lopez@example.com');
  assert.equal('password' in saved, false);
  assert.ok(await verifyPassword('Sunny#Day9', saved.passwordHash));
  assert.ok(saved.createdAt instanceof Date);

  const login = await post('/api/auth', { email: 'ana.lopez@example.com', password: 'Sunny#Day9' });
  assert.equal(login.status, 201);
});

test('POST /api/users returns 409 for an email that is already registered', async () => {
  const response = await post('/api/users',
    { firstName: 'Another', lastName: 'Jordan', email: 'JORDAN@example.com', password: 'Different!2026' });
  assert.equal(response.status, 409);
  assert.match((await response.json()).message, /already exists/);
});

test('POST /api/users returns 400 for missing names, bad emails, weak passwords, and bad JSON', async () => {
  const valid = { firstName: 'Sam', lastName: 'Lee', email: 'sam@example.com', password: 'Rainy!Day7' };
  const changes = [{ firstName: '   ' }, { lastName: undefined }, { firstName: 'x'.repeat(51) },
    { email: 'not-an-email' }, { password: 'weakpass' }, { password: 12345678 }];
  for (const change of changes) {
    const response = await post('/api/users', { ...valid, ...change });
    assert.equal(response.status, 400, JSON.stringify(change));
  }
  assert.equal((await post('/api/users', '{')).status, 400);
  assert.equal(accounts.has('sam@example.com'), false);
});

test('GET /api/curweather returns 200 and current conditions for a ZIP with a leading zero', async () => {
  const response = await fetch(`${baseUrl}/api/curweather?zip=02108`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    zip: '02108', city: 'Boston', state: 'MA', asOfLocal: '2026-11-27T14:15', timeZone: 'EST',
    condition: 'Partly cloudy', temperatureF: 42.5, feelsLikeF: 36.1, humidityPercent: 62,
    windMph: 11.1, windDegrees: 315,
  });
});

test('GET /api/curweather returns 400 for invalid, repeated, or unknown ZIP codes', async () => {
  for (const query of ['', '?zip=abcde', '?zip=1234', '?zip=00000', '?zip=02108&zip=60601']) {
    const response = await fetch(`${baseUrl}/api/curweather${query}`);
    assert.equal(response.status, 400, query);
    assert.equal(typeof (await response.json()).message, 'string');
  }
});
