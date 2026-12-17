import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../../lib/api.js';
import { Field, TextInput, TextArea, ErrorBox } from './ui.jsx';

export default function SettingsManager() {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings).catch((e) => setError(e.message));
  }, []);

  const save = async () => {
    setSaving(true); setError(''); setSaved(false);
    try {
      const updated = await updateSettings(settings);
      setSettings(updated);
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally { setSaving(false); }
  };

  if (!settings) return <div className="admin-panel"><p className="admin-empty">Loading settings...</p></div>;

  const set = (key) => (v) => setSettings((s) => ({ ...s, [key]: v }));

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h3>Website settings</h3></div>
      <ErrorBox error={error} />
      {saved && <p className="admin-saved" role="status">Settings saved.</p>}

      <Field label="WhatsApp number (display)"><TextInput value={settings.whatsapp_number} onChange={set('whatsapp_number')} /></Field>
      <Field label="WhatsApp click-to-chat link"><TextInput value={settings.whatsapp_link} onChange={set('whatsapp_link')} placeholder="https://wa.me/2348110463719" /></Field>
      <Field label="TikTok username"><TextInput value={settings.tiktok_username} onChange={set('tiktok_username')} /></Field>
      <Field label="TikTok profile URL"><TextInput value={settings.tiktok_url} onChange={set('tiktok_url')} /></Field>
      <Field label="Tagline"><TextInput value={settings.tagline} onChange={set('tagline')} /></Field>
      <Field label="About text" hint="Separate paragraphs with a blank line.">
        <TextArea value={settings.about_text} onChange={set('about_text')} rows={6} />
      </Field>
      <Field label="Contact email (optional)" hint="Leave blank if you do not want to show an email address.">
        <TextInput value={settings.contact_email} onChange={set('contact_email')} type="email" />
      </Field>

      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'SAVING...' : 'SAVE SETTINGS'}</button>
      </div>
    </div>
  );
}
