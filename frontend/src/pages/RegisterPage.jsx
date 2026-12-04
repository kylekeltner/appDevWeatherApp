// The registration form. A new account is signed in as soon as it's created.
import { useState } from 'react';
import { Link } from 'react-router';
import { isEmail, isName, isPassword, passwordRequirements } from '../../../shared/validation.js';
import FormField from '../components/FormField.jsx';

const emptyForm = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };

function validate(form) {
  const errors = {};
  if (!isName(form.firstName)) errors.firstName = 'Enter your first name (50 characters or fewer).';
  if (!isName(form.lastName)) errors.lastName = 'Enter your last name (50 characters or fewer).';
  if (!isEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!isPassword(form.password)) errors.password = passwordRequirements;
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

export default function RegisterPage({ onRegister }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { firstName, lastName, email, password } = form;
      await onRegister({ firstName, lastName, email, password });
    } catch (error) {
      setErrors({ form: error.message });
      setSubmitting(false);
    }
  }

  // The props every input on this form shares.
  function field(id) {
    return { id, value: form[id], onChange: handleChange, error: errors[id] };
  }

  return (
    <main className="auth-layout">
      <title>Create an account | WeatherBuddy</title>
      <section className="auth-card panel">
        <h1>Create an account</h1>
        <p className="auth-description">Join WeatherBuddy to check current weather by U.S. ZIP code.</p>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="name-fields">
            <FormField {...field('firstName')} label="First name" autoComplete="given-name" />
            <FormField {...field('lastName')} label="Last name" autoComplete="family-name" />
          </div>
          <FormField {...field('email')} label="Email address" type="email" autoComplete="username" />
          <FormField {...field('password')} label="Password" type="password" autoComplete="new-password"
            hint={passwordRequirements} />
          <FormField {...field('confirmPassword')} label="Confirm password" type="password"
            autoComplete="new-password" />
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/">Sign in</Link></p>
      </section>
    </main>
  );
}
