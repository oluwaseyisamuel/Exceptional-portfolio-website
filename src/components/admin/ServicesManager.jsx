import { useEffect, useState } from 'react';
import { getServices, createService, updateService, deleteService, reorder } from '../../lib/api.js';
import { Field, TextInput, TextArea, Check, ErrorBox, move } from './ui.jsx';

export default function ServicesManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => getServices().then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true); setError('');
    try {
      if (editing.id) await updateService(editing.id, editing);
      else await createService(editing);
      setEditing(null);
      load();
    } catch (e) {
      setError(e.data?.error || e.message);
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await deleteService(id);
    load();
  };

  const shift = async (i, dir) => {
    const next = move(items, i, dir);
    setItems(next);
    await reorder('services', next.map((s) => s.id));
  };

  if (editing) {
    return (
      <div className="admin-panel">
        <h3>{editing.id ? 'Edit service' : 'New service'}</h3>
        <ErrorBox error={error} />
        <Field label="Service title"><TextInput value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} placeholder="VIDEO PRODUCTION" /></Field>
        <Field label="Description"><TextArea value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={2} /></Field>
        <Check label="Published (visible on website)" checked={editing.is_published} onChange={(v) => setEditing({ ...editing, is_published: v })} />
        <div className="admin-actions">
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'SAVING...' : 'SAVE SERVICE'}</button>
          <button className="btn btn-ghost" onClick={() => setEditing(null)}>CANCEL</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <h3>Services</h3>
        <button className="btn btn-accent btn-small" onClick={() => setEditing({ title: '', description: '', is_published: true })}>+ NEW SERVICE</button>
      </div>
      <ErrorBox error={error} />
      <div className="admin-list">
        {items.map((s, i) => (
          <div key={s.id} className="admin-row">
            <span className="admin-row-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="admin-row-body">
              <p className="admin-row-title">{s.title}</p>
              <p className="admin-row-sub">{s.is_published ? 'Published' : 'Unpublished'}</p>
            </div>
            <div className="admin-row-actions">
              <button className="btn btn-ghost btn-small" onClick={() => shift(i, -1)} aria-label="Move up">↑</button>
              <button className="btn btn-ghost btn-small" onClick={() => shift(i, 1)} aria-label="Move down">↓</button>
              <button className="btn btn-ghost btn-small" onClick={() => setEditing({ ...s })}>EDIT</button>
              <button className="btn btn-danger btn-small" onClick={() => remove(s.id)}>DELETE</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
