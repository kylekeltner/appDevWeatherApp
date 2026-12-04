// A labeled input with an optional hint or error message underneath.
export default function FormField({ id, label, error, hint, ...inputProps }) {
  const message = error || hint;
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-message` : undefined} {...inputProps} />
      {message && (
        <p id={`${id}-message`} className={error ? 'field-error' : 'field-hint'} role={error ? 'alert' : undefined}>
          {message}
        </p>
      )}
    </div>
  );
}
