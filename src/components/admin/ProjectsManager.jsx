import { useEffect, useState } from 'react';
import { getProjects, createProject, updateProject, deleteProject, reorder } from '../../lib/api.js';
import { Field, TextInput, TextArea, Select, Check, ImageField, ErrorBox, move } from './ui.jsx';

const CATEGORIES = [
  'Cinematic Stories', 'Brand Advertisements', 'Creative Experiments',
  'Social Media Content', 'Visual Storytelling', 'Product Videos', 'Other Creative Projects',
];

const EMPTY = {
  title: '', description: '', category: 'Other Creative Projects',
  thumbnail_url: '', tiktok_url: '', sort_order: 0, is_published: true,
};

export default function ProjectsManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => getProjects().then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true); setError('');
    try {
      if (editing.id) await updateProject(editing.id, editing);
      else await createProject(editing);
      setEditing(null);
      load();
    } catch (e) {
      const errs = e.data?.errors;
      setError(errs ? Object.values(errs).join(' ') : (e.data?.error || e.message));
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    await deleteProject(id);
    load();
  };

  const shift = async (i, dir) => {
    const next = move(items, i, dir);
    setItems(next);
    await reorder('projects', next.map((p) => p.id));
  };

  if (editing) {
    return (
      <div className="admin-panel">
        <h3>{editing.id ? 'Edit project' : 'New project'}</h3>
        <ErrorBox error={error} />
        <Field label="Video title"><TextInput value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} placeholder="My video title" /></Field>
        <Field label="Short description"><TextArea value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={2} /></Field>
        <Field label="Category">
          <Select value={editing.category} onChange={(v) => setEditing({ ...editing, category: v })} options={CATEGORIES} />
        </Field>
        <ImageField label="Video thumbnail" value={editing.thumbnail_url} onChange={(v) => setEditing({ ...editing, thumbnail_url: v })} />
        <Field label="TikTok video URL" hint="The direct link to this specific TikTok video. Visitors are taken here when they click the thumbnail.">
          <TextInput value={editing.tiktok_url} onChange={(v) => setEditing({ ...editing, tiktok_url: v })} placeholder="https://www.tiktok.com/@exceptional.ai.vi/video/..." />
        </Field>
        <Check label="Published (visible on website)" checked={editing.is_published} onChange={(v) => setEditing({ ...editing, is_published: v })} />
        <div className="admin-actions">
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'SAVING...' : 'SAVE PROJECT'}</button>
          <button className="btn btn-ghost" onClick={() => setEditing(null)}>CANCEL</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <h3>Video portfolio</h3>
        <button className="btn btn-accent btn-small" onClick={() => setEditing({ ...EMPTY })}>+ NEW PROJECT</button>
      </div>
      <ErrorBox error={error} />
      {items.length === 0 && (
        <p className="admin-empty">
          No projects yet. Add your first project — upload a thumbnail and paste the direct TikTok video link.
        </p>
      )}
      <div className="admin-list">
        {items.map((p, i) => (
          <div key={p.id} className="admin-row">
            {p.thumbnail_url ? <img className="admin-thumb" src={p.thumbnail_url} alt="" /> : <div className="admin-thumb admin-thumb-empty">{p.title?.charAt(0)}</div>}
            <div className="admin-row-body">
              <p className="admin-row-title">{p.title}</p>
              <p className="admin-row-sub">{p.category} · {p.is_published ? 'Published' : 'Unpublished'}</p>
              <a className="admin-row-link" href={p.tiktok_url} target="_blank" rel="noopener noreferrer">{p.tiktok_url}</a>
            </div>
            <div className="admin-row-actions">
              <button className="btn btn-ghost btn-small" onClick={() => shift(i, -1)} aria-label="Move up">↑</button>
              <button className="btn btn-ghost btn-small" onClick={() => shift(i, 1)} aria-label="Move down">↓</button>
              <button className="btn btn-ghost btn-small" onClick={() => setEditing({ ...p })}>EDIT</button>
              <button className="btn btn-danger btn-small" onClick={() => remove(p.id)}>DELETE</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
