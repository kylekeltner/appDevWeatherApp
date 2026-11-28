// Keeps validation and failed sign-ins on the form until credentials are accepted.
import { useRef, useState } from 'react';
import { isEmail, isPassword, normalizeEmail, passwordRequirements } from '../../../shared/validation.js';

export default function LoginPage({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);

  function updateEmail(event) {
    setEmail(event.target.value);
    setErrors((previous) => ({ ...previous, email: '', form: '' }));
  }

  function updatePassword(event) {
    setPassword(event.target.value);
    setErrors((previous) => ({ ...previous, password: '', form: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = {};
    if (!isEmail(email)) validationErrors.email = 'Enter a valid email address.';
    if (!isPassword(password)) validationErrors.password = passwordRequirements;
    setErrors(validationErrors);

    if (validationErrors.email || !password) {
      const invalidInput = validationErrors.email ? emailInput : passwordInput;
      invalidInput.current.focus();
      return;
    }

    // Let the API reject any supplied password while keeping the format feedback visible.
    setSubmitting(true);
    try {
      await onSignIn(normalizeEmail(email), password);
    } catch (error) {
      setErrors({ ...validationErrors, form: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-layout" aria-labelledby="login-heading">
      <title>Sign in | myWeather</title>
      <section className="login-card">
        <h1 id="login-heading">Sign in</h1>
        <p className="login-description">Look up current weather by U.S. ZIP code.</p>
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="username" required
              readOnly={submitting} ref={emailInput} value={email} onChange={updateEmail}
              aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
            {errors.email && <p id="email-error" className="field-error" role="alert">{errors.email}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required
              readOnly={submitting} ref={passwordInput} value={password} onChange={updatePassword}
              aria-invalid={Boolean(errors.password)} aria-describedby="password-rules" />
            <p id="password-rules" className={errors.password ? 'field-error' : 'field-hint'}
              role={errors.password ? 'alert' : undefined}>{passwordRequirements}</p>
          </div>
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
