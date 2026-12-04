// The weather card. The API reports Fahrenheit, so Celsius is converted here.
const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function formatTemperature(fahrenheit, unit) {
  const value = unit === 'C' ? (fahrenheit - 32) * 5 / 9 : fahrenheit;
  return `${Math.round(value)}°${unit}`;
}

export default function WeatherConditions({ weather, unit }) {
  const windDirection = compass[Math.round(weather.windDegrees / 45) % 8];
  // asOfLocal is already the ZIP code's local time, e.g. "2026-12-03T18:15".
  const time = new Date(weather.asOfLocal).toLocaleString('en-US',
    { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  return (
    <>
      <section className="conditions-card">
        <h2>{weather.city}, {weather.state}</h2>
        <p className="conditions-meta">ZIP {weather.zip} · {time} {weather.timeZone}</p>
        <p className="conditions-temperature">{formatTemperature(weather.temperatureF, unit)}</p>
        <p className="conditions-summary">{weather.condition}</p>
        <dl className="conditions-details">
          <div><dt>Feels like</dt><dd>{formatTemperature(weather.feelsLikeF, unit)}</dd></div>
          <div><dt>Humidity</dt><dd>{Math.round(weather.humidityPercent)}%</dd></div>
          <div><dt>Wind</dt><dd>{Math.round(weather.windMph)} mph {windDirection}</dd></div>
        </dl>
      </section>
      <p className="weather-credit">Weather data from <a href="https://open-meteo.com/">Open-Meteo</a>.</p>
    </>
  );
}
