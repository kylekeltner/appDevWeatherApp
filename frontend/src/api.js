// Functions for calling the WeatherBuddy API. Each one throws an Error with a message to show the user.
async function request(url, options, fallbackMessage) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(fallbackMessage); // the server could not be reached
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.message || fallbackMessage);
  return data;
}

function postJson(url, body, fallbackMessage) {
  const options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  return request(url, options, fallbackMessage);
}

export function signIn(email, password) {
  return postJson('/api/auth', { email, password }, 'Sign-in is temporarily unavailable. Please try again.');
}

export function register(details) {
  return postJson('/api/users', details, 'Registration is temporarily unavailable. Please try again.');
}

export function fetchCurrentWeather(zip) {
  return request(`/api/curweather?zip=${zip}`, {}, 'Current weather is temporarily unavailable. Please try again.');
}
