// Resolves U.S. ZIP codes and requests current conditions in Fahrenheit and mph.
const conditionsByCode = {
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

export class WeatherError extends Error {}

async function fetchData(url, fetchImpl, notFoundMessage) {
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(6000) });
  if (response.status === 404 && notFoundMessage) throw new WeatherError(notFoundMessage);
  if (!response.ok) throw new Error(`Weather provider returned HTTP ${response.status}`);
  return response.json();
}

export async function getCurrentWeather(zip, fetchImpl = fetch) {
  const location = await fetchData(`https://api.zippopotam.us/us/${zip}`, fetchImpl,
    'No U.S. location was found for that ZIP code.');
  const place = location.places?.[0];
  const latitude = Number.parseFloat(place?.latitude);
  const longitude = Number.parseFloat(place?.longitude);
  if (!place?.['place name'] || !place?.['state abbreviation'] ||
      !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('ZIP lookup returned incomplete location data');
  }

  const fields = [
    'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
    'weather_code', 'wind_speed_10m', 'wind_direction_10m',
  ];
  const query = new URLSearchParams({
    latitude, longitude, current: fields.join(','),
    temperature_unit: 'fahrenheit', wind_speed_unit: 'mph', timezone: 'auto',
  });
  const data = await fetchData(`https://api.open-meteo.com/v1/forecast?${query}`, fetchImpl);
  const current = data.current;
  if (!current || !fields.every((field) => Number.isFinite(current[field])) ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/u.test(current.time) ||
      !Number.isFinite(Date.parse(`${current.time}Z`))) {
    throw new Error('Weather provider returned incomplete current conditions');
  }

  return {
    zip,
    city: place['place name'],
    state: place['state abbreviation'],
    asOfLocal: current.time,
    timeZone: data.timezone_abbreviation,
    condition: conditionsByCode[current.weather_code] ?? 'Unknown conditions',
    temperatureF: current.temperature_2m,
    feelsLikeF: current.apparent_temperature,
    humidityPercent: current.relative_humidity_2m,
    windMph: current.wind_speed_10m,
    windDegrees: current.wind_direction_10m,
  };
}
