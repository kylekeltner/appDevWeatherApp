// Sends JSON credentials and retrieves current weather through the local API proxy.
async function requestJson(path, options, fallback) {
  let response;
  let data;
  try {
    response = await fetch(path, options);
    data = await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(fallback);
  }
  if (!response.ok) throw new Error(data?.message || fallback);
  return data;
}

export function signIn(email, password) {
  return requestJson('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }, 'Sign-in is temporarily unavailable. Please try again.');
}

export function fetchCurrentWeather(zip, signal) {
  const query = new URLSearchParams({ zip });
  return requestJson(`/api/curweather?${query}`, { signal },
    'Current weather is temporarily unavailable. Please try again.');
}
