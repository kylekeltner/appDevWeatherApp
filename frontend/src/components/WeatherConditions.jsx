// Formats current conditions and the provider's local timestamp for display.
const compassPoints = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const calendarFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
});

function formatLocalTime(value, timeZone) {
  // The provider already converted the time to the ZIP code's local clock.
  const formatted = calendarFormat.format(new Date(`${value}Z`));
  return timeZone ? `${formatted} ${timeZone}` : formatted;
}

function temperature(value) {
  return `${Math.round(value)}°F`;
}

export default function WeatherConditions({ weather }) {
  const windDirection = compassPoints[Math.round(weather.windDegrees / 45) % compassPoints.length];

  return (
    <>
      <section className="conditions-card" aria-labelledby="location-heading" aria-live="polite">
        <h2 id="location-heading">{weather.city}, {weather.state}</h2>
        <p className="conditions-meta">
          ZIP {weather.zip} · <time dateTime={weather.asOfLocal}>{formatLocalTime(weather.asOfLocal, weather.timeZone)}</time>
        </p>
        <p className="conditions-temperature">{temperature(weather.temperatureF)}</p>
        <p className="conditions-summary">{weather.condition}</p>
        <dl className="conditions-details">
          <div><dt>Feels like</dt><dd>{temperature(weather.feelsLikeF)}</dd></div>
          <div><dt>Humidity</dt><dd>{Math.round(weather.humidityPercent)}%</dd></div>
          <div><dt>Wind</dt><dd>{Math.round(weather.windMph)} mph {windDirection}</dd></div>
        </dl>
      </section>
      <p className="weather-credit">Weather data from <a href="https://open-meteo.com/">Open-Meteo</a>.</p>
    </>
  );
}
