// Shows current weather for a ZIP code (Chicago first), with a °F/°C switch the browser remembers.
import { useEffect, useState } from 'react';
import { isZipCode } from '../../../shared/validation.js';
import { fetchCurrentWeather } from '../api.js';
import FormField from '../components/FormField.jsx';
import WeatherConditions from '../components/WeatherConditions.jsx';

export default function WeatherPage() {
  const [zip, setZip] = useState('60601');
  const [zipError, setZipError] = useState('');
  const [weather, setWeather] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState(localStorage.getItem('temperatureUnit') || 'F');

  async function loadWeather(zipCode) {
    setLoading(true);
    setWeather(null);
    setMessage('');
    try {
      setWeather(await fetchCurrentWeather(zipCode));
    } catch (error) {
      setMessage(error.message);
    }
    setLoading(false);
  }

  // Load the default ZIP once when the page opens.
  useEffect(() => {
    loadWeather('60601');
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    if (!isZipCode(zip.trim())) {
      setZipError('Enter a 5-digit U.S. ZIP code.');
      return;
    }
    setZipError('');
    loadWeather(zip.trim());
  }

  function changeUnit(event) {
    setUnit(event.target.value);
    localStorage.setItem('temperatureUnit', event.target.value);
  }

  return (
    <main className="weather-layout">
      <title>Current weather | WeatherBuddy</title>
      <div className="weather-controls">
        <h1>Current weather</h1>
        <form className="zip-form panel" onSubmit={handleSubmit} noValidate>
          <FormField id="zip" label="U.S. ZIP code" inputMode="numeric" autoComplete="postal-code"
            value={zip} onChange={(event) => setZip(event.target.value)} error={zipError} />
          <button className="primary-button" type="submit">Get weather</button>
        </form>
        <fieldset className="unit-toggle panel">
          <legend>Temperature unit</legend>
          <div className="unit-options">
            {['F', 'C'].map((option) => (
              <label key={option}>
                <input type="radio" name="unit" value={option} checked={unit === option} onChange={changeUnit} />
                °{option}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div>
        {loading && <p className="weather-status" role="status">Loading weather…</p>}
        {message && <p className="form-error" role="alert">{message}</p>}
        {weather && <WeatherConditions weather={weather} unit={unit} />}
      </div>
    </main>
  );
}
