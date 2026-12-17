import { useEffect, useState } from 'react';
import { getSlides, createSlide, updateSlide, deleteSlide, reorder } from '../../lib/api.js';
import { Field, TextInput, TextArea, Select, Check, ImageField, ErrorBox, move } from './ui.jsx';

const EMPTY = {
  kicker: '', headline: '', description: '', image_url: '', layout: 'full',
  cta1_label: '', cta1_link: '#work', cta2_label: '', cta2_link: '#contact',
  sort_order: 0, is_published: true,
};

export default function SlidesManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => getSlides().then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true); setError('');
    try {
      if (editing.id) await updateSlide(editing.id, editing);
      else await createSlide(editing);
      setEditing(null);
      load();
    } catch (e) {
      setError(e.data?.error || e.message);
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this slide?')) return;
    await deleteSlide(id);
    load();
  };

  const shift = async (i, dir) => {
    const next = move(items, i, dir);
    setItems(next);
    await reorder('slides', next.map((s) => s.id));
  };

  if (editing) {
    return (
      <div className="admin-panel">
        <h3>{editing.id ? 'Edit slide' : 'New slide'}</h3>
        <ErrorBox error={error} />
        <Field label="Small introduction (kicker)"><TextInput value={editing.kicker} onChange={(v) => setEditing({ ...editing, kicker: v })} placeholder="EXCEPTIONAL AI VIDEOS" /></Field>
        <Field label="Headline"><TextInput value={editing.headline} onChange={(v) => setEditing({ ...editing, headline: v })} placeholder="I TURN IDEAS INTO VISUAL EXPERIENCES." /></Field>
        <Field label="Description"><TextArea value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={3} /></Field>
        <ImageField label="Photograph" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} />
        <Field label="Layout">
          <Select value={editing.layout} onChange={(v) => setEditing({ ...editing, layout: v })} options={['full', 'split']} />
        </Field>
        <div className="admin-form-grid">
          <Field label="Button 1 label"><TextInput value={editing.cta1_label} onChange={(v) => setEditing({ ...editing, cta1_label: v })} placeholder="DISCOVER MY WORK" /></Field>
          <Field label="Button 1 link"><TextInput value={editing.cta1_link} onChange={(v) => setEditing({ ...editing, cta1_link: v })} placeholder="#work" /></Field>
          <Field label="Button 2 label"><TextInput value={editing.cta2_label} onChange={(v) => setEditing({ ...editing, cta2_label: v })} placeholder="LET'S CONNECT" /></Field>
          <Field label="Button 2 link"><TextInput value={editing.cta2_link} onChange={(v) => setEditing({ ...editing, cta2_link: v })} placeholder="#contact" /></Field>
        </div>
        <Check label="Published (visible on website)" checked={editing.is_published} onChange={(v) => setEditing({ ...editing, is_published: v })} />
        <div className="admin-actions">
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'SAVING...' : 'SAVE SLIDE'}</button>
          <button className="btn btn-ghost" onClick={() => setEditing(null)}>CANCEL</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <h3>Homepage carousel slides</h3>
        <button className="btn btn-accent btn-small" onClick={() => setEditing({ ...EMPTY })}>+ NEW SLIDE</button>
      </div>
      <ErrorBox error={error} />
      {items.length === 0 && <p className="admin-empty">No slides yet. Add your first slide.</p>}
      <div className="admin-list">
        {items.map((s, i) => (
          <div key={s.id} className="admin-row">
            {s.image_url && <img className="admin-thumb" src={s.image_url} alt="" />}
            <div className="admin-row-body">
              <p className="admin-row-title">{s.headline}</p>
              <p className="admin-row-sub">{s.kicker} · {s.is_published ? 'Published' : 'Unpublished'}</p>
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
