import { useId } from 'react';

// Reusable polje forme sa labelom i porukom o grešci.
//   <FormInput label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} />
export default function FormInput({ label, error, hint, id, ...rest }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="field">
      {label && <label htmlFor={inputId}>{label}</label>}
      <input id={inputId} aria-invalid={!!error} aria-describedby={describedBy} {...rest} />
      {hint && !error && <small id={`${inputId}-hint`} className="muted">{hint}</small>}
      {error && <small id={`${inputId}-error`} className="field-error">{error}</small>}
    </div>
  );
}
