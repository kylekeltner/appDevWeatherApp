// The sign-in form. Wrong credentials keep the user here with an error message.
import { useState } from 'react';
import { Link } from 'react-router';
import { isEmail } from '../../../shared/validation.js';
import FormField from '../components/FormField.jsx';

export default function LoginPage({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (!isEmail(email)) newErrors.email = 'Enter a valid email address.';
    if (!password) newErrors.password = 'Enter your password.';
    setErrors(newErrors);
    if (newErrors.email || newErrors.password) return;

    // Password rules are only checked when registering. Here, any wrong
    // password gets the API's "incorrect" message.
    setSubmitting(true);
    try {
      await onSignIn(email, password);
    } catch (error) {
      setErrors({ form: error.message });
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-layout">
      <title>Sign in | WeatherBuddy</title>
      <section className="auth-card panel">
        <h1>Sign in</h1>
        <p className="auth-description">Look up current weather by U.S. ZIP code.</p>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <FormField id="email" label="Email address" type="email" autoComplete="username"
            value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
          <FormField id="password" label="Password" type="password" autoComplete="current-password"
            value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">New to WeatherBuddy? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
