import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../Icon.jsx';
import { useApp } from '../../state/AppContext.jsx';

const describedBy = (id, hint, error) => [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(' ') || undefined;

function FieldShell({ id, label, unit, hint, error, children, className = '' }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>
        {label}
        {unit && <span className="muted"> ({unit})</span>}
      </label>
      {children}
      {hint && (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-err`} className="field-error">
          <Icon name="info" size={14} /> {error}
        </span>
      )}
    </div>
  );
}

export function InputField({ id, label, unit, hint, error, value, onChange, type = 'text', numeric = false, ...rest }) {
  return (
    <FieldShell id={id} label={label} unit={unit} hint={hint} error={error}>
      <input
        id={id}
        type={type}
        inputMode={numeric ? 'decimal' : undefined}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </FieldShell>
  );
}

export function SelectField({ id, label, hint, error, value, onChange, options, disabled }) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint, error)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function TextAreaField({ id, label, hint, error, value, onChange, ...rest }) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </FieldShell>
  );
}

export function Fieldset({ legend, hint, children }) {
  return (
    <fieldset className="fieldset">
      <legend>{legend}</legend>
      {hint && <p className="muted small fieldset-hint">{hint}</p>}
      <div className="form-grid">{children}</div>
    </fieldset>
  );
}

/**
 * Logique commune des formulaires de saisie.
 *  - `validate()` renvoie { ok, errors, warnings, entry } (voir domain/validation.js) ;
 *  - une erreur bloque l'enregistrement ; un avertissement demande une confirmation explicite ;
 *  - l'enregistrement est toujours un AJOUT (repository.addEntry), jamais une modification.
 */
export function useEntryForm({ validate, collection, onSaved }) {
  const { addEntry } = useApp();
  const formRef = useRef(null);
  const [result, setResult] = useState(null);
  const [ack, setAck] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fatal, setFatal] = useState(null);

  const reset = useCallback(() => {
    setResult(null);
    setAck(false);
    setFatal(null);
  }, []);

  // Après une validation en échec, le focus va sur le premier champ à corriger.
  useEffect(() => {
    if (result && !result.ok) {
      const bad = formRef.current?.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      else formRef.current?.querySelector('.form-alert')?.focus();
    }
  }, [result]);

  const submit = async (event) => {
    event.preventDefault();
    const r = validate();
    if (!r.ok) {
      setResult(r);
      setAck(false);
      return;
    }
    if (r.warnings.length > 0 && !ack) {
      setResult(r);
      return;
    }
    setSaving(true);
    setFatal(null);
    try {
      const saved = await addEntry(collection, r.entry);
      onSaved?.(saved);
    } catch (err) {
      setFatal(err.message || 'L’enregistrement a échoué.');
    } finally {
      setSaving(false);
    }
  };

  return { formRef, result, ack, setAck, saving, fatal, submit, reset, errors: result?.errors ?? {} };
}

/** Messages globaux du formulaire : erreurs, avertissements à confirmer, échec d'écriture. */
export function FormFeedback({ form }) {
  const { result, ack, setAck, fatal } = form;
  const fieldErrorCount = result ? Object.keys(result.errors).filter((k) => k !== '_form').length : 0;
  return (
    <>
      {result && !result.ok && (
        <div className="form-alert form-alert-error" role="alert" tabIndex={-1}>
          <Icon name="info" />
          <div>
            {result.errors._form && <p>{result.errors._form}</p>}
            {fieldErrorCount > 0 && (
              <p>
                {fieldErrorCount === 1 ? 'Un champ est à corriger' : `${fieldErrorCount} champs sont à corriger`} avant d’enregistrer.
              </p>
            )}
          </div>
        </div>
      )}
      {result && result.ok && result.warnings.length > 0 && (
        <div className="form-alert form-alert-warn" role="alert" tabIndex={-1}>
          <Icon name="info" />
          <div className="stack" style={{ gap: '0.4rem' }}>
            <strong>À vérifier avant d’enregistrer</strong>
            <ul className="warn-list">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <label className="checkbox">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
              <span>J’ai vérifié : enregistrer quand même</span>
            </label>
          </div>
        </div>
      )}
      {fatal && (
        <div className="form-alert form-alert-error" role="alert">
          <Icon name="info" />
          <p>{fatal}</p>
        </div>
      )}
    </>
  );
}

export function SubmitRow({ form, label, children }) {
  return (
    <div className="row" style={{ marginTop: '0.4rem' }}>
      <button type="submit" className="btn btn-primary" disabled={form.saving}>
        {form.saving ? 'Enregistrement…' : label}
      </button>
      {children}
    </div>
  );
}
