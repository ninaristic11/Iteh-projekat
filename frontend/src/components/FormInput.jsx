import { useId } from 'react';
import Icon from './Icon.jsx';

// Reusable polje forme sa labelom, pomoćnim tekstom i porukom o grešci.
//   <FormInput label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} />
//   <FormInput label="Pretraga" type="search" icon="search" ... />
export default function FormInput({ label, error, hint, id, icon, className = '', ...rest }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={inputId}>{label}</label>}
      <div className={icon ? 'input-with-icon' : undefined}>
        {icon && <Icon name={icon} size={18} />}
        <input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      </div>
      {hint && <small id={`${inputId}-hint`} className="field-hint">{hint}</small>}
      {error && <small id={`${inputId}-error`} className="field-error">{error}</small>}
    </div>
  );
}

// Reusable padajuća lista sa labelom.
//   <FormSelect label="Uloga" value={role} onChange={...} options={[{ value: '', label: 'Sve' }, ...]} />
export function FormSelect({ label, id, options, className = '', ...rest }) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={selectId}>{label}</label>}
      <select id={selectId} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
