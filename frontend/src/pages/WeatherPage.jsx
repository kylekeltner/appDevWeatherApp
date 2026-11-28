// Loads current conditions for a default ZIP and lets the user request another one.
import { useEffect, useRef, useState } from 'react';
import { isZipCode } from '../../../shared/validation.js';
import { fetchCurrentWeather } from '../api.js';
import WeatherConditions from '../components/WeatherConditions.jsx';

const defaultZip = '60601';

export default function WeatherPage() {
  const [draftZip, setDraftZip] = useState(defaultZip);
  const [request, setRequest] = useState({ zip: defaultZip });
  const [result, setResult] = useState(null);
  const [zipError, setZipError] = useState('');
  const heading = useRef(null);
  const zipInput = useRef(null);
  const current = result?.request === request ? result : null;

  useEffect(() => { heading.current.focus(); }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWeather() {
      try {
        const weather = await fetchCurrentWeather(request.zip, controller.signal);
        if (!controller.signal.aborted) setResult({ request, weather });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ request, message: error.message });
      }
    }

    void loadWeather();
    // An earlier ZIP lookup must not overwrite a later selection.
    return () => controller.abort();
  }, [request]);

  function handleSubmit(event) {
    event.preventDefault();
    const zip = draftZip.trim();
    if (!isZipCode(zip)) {
      setZipError('Enter a 5-digit U.S. ZIP code.');
      zipInput.current.focus();
      return;
    }
    setZipError('');
    setDraftZip(zip);
    setRequest({ zip });
  }

  function updateZip(event) {
    setDraftZip(event.target.value);
    setZipError('');
  }

  return (
    <main className="weather-layout" aria-labelledby="weather-heading">
      <title>Current weather | myWeather</title>
      <h1 id="weather-heading" ref={heading} tabIndex={-1}>Current weather</h1>
      <form className="zip-form form-field" onSubmit={handleSubmit} noValidate>
        <label htmlFor="zip">U.S. ZIP code</label>
        <div className="zip-controls">
          <input id="zip" name="zip" type="text" inputMode="numeric" autoComplete="postal-code" required
            ref={zipInput} value={draftZip} onChange={updateZip} aria-invalid={Boolean(zipError)}
            aria-describedby={zipError ? 'zip-error' : undefined} />
          <button className="primary-button" type="submit">Get weather</button>
        </div>
        {zipError && <p id="zip-error" className="field-error" role="alert">{zipError}</p>}
      </form>
      <div className="weather-result">
        {!current && <p className="weather-status" role="status">Loading weather for {request.zip}…</p>}
        {current?.message && <p className="form-error" role="alert">{current.message}</p>}
        {current?.weather && <WeatherConditions weather={current.weather} />}
      </div>
    </main>
  );
}
