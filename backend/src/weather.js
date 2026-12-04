// Finds a ZIP code's location (Zippopotam.us), then its current weather (Open-Meteo).
const conditions = {
  0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  56: 'Light freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Light freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light rain showers', 81: 'Rain showers', 82: 'Heavy rain showers',
  85: 'Snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};

// Returns the parsed JSON, or null if the service says "not found".
async function getJson(url, fetchImpl) {
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(6000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Weather service returned HTTP ${response.status}`);
  return response.json();
}

// Returns null for an unknown ZIP code. Tests pass in a fake fetch.
export async function getCurrentWeather(zip, fetchImpl = fetch) {
  const location = await getJson(`https://api.zippopotam.us/us/${zip}`, fetchImpl);
  if (!location) return null;
  const place = location.places[0];

  const query = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    timezone: 'auto',
  });
  const data = await getJson(`https://api.open-meteo.com/v1/forecast?${query}`, fetchImpl);
  const now = data.current;

  return {
    zip,
    city: place['place name'],
    state: place['state abbreviation'],
    asOfLocal: now.time,
    timeZone: data.timezone_abbreviation,
    condition: conditions[now.weather_code] ?? 'Unknown conditions',
    temperatureF: now.temperature_2m,
    feelsLikeF: now.apparent_temperature,
    humidityPercent: now.relative_humidity_2m,
    windMph: now.wind_speed_10m,
    windDegrees: now.wind_direction_10m,
  };
}
