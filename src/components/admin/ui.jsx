import { useState } from 'react';
import { uploadImage } from '../../lib/api.js';

export function Field({ label, children, hint }) {
  return (
    <label className="admin-field">
      <span className="admin-label">{label}</span>
      {children}
      {hint && <span className="admin-hint">{hint}</span>}
    </label>
  );
}

export function TextInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      className="admin-input"
      type={type}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      className="admin-input"
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

export function Select({ value, onChange, options }) {
  return (
    <select className="admin-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="admin-check">
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

/** Image URL field with upload button + preview. */
export function ImageField({ label, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint="Upload an image, or paste an image URL below.">
      <div className="admin-image-row">
        {value ? (
          <img className="admin-thumb" src={value} alt="Preview" />
        ) : (
          <div className="admin-thumb admin-thumb-empty">No image</div>
        )}
        <div className="admin-image-actions">
          <label className="btn btn-ghost btn-small">
            {uploading ? 'UPLOADING...' : 'UPLOAD IMAGE'}
            <input type="file" accept="image/*" onChange={onFile} hidden disabled={uploading} />
          </label>
          <input
            className="admin-input"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /uploads/..."
          />
        </div>
      </div>
      {error && <span className="field-error">{error}</span>}
    </Field>
  );
}

export function ErrorBox({ error }) {
  if (!error) return null;
  return <p className="form-error" role="alert">{error}</p>;
}

export function move(arr, index, dir) {
  const next = [...arr];
  const j = index + dir;
  if (j < 0 || j >= next.length) return next;
  [next[index], next[j]] = [next[j], next[index]];
  return next;
}
