import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { me, login, logout, getOverview } from '../lib/api.js';
import SlidesManager from '../components/admin/SlidesManager.jsx';
import ProjectsManager from '../components/admin/ProjectsManager.jsx';
import ServicesManager from '../components/admin/ServicesManager.jsx';
import EnquiriesManager from '../components/admin/EnquiriesManager.jsx';
import SettingsManager from '../components/admin/SettingsManager.jsx';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'slides', label: 'Carousel Slides' },
  { id: 'projects', label: 'Portfolio' },
  { id: 'services', label: 'Services' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'settings', label: 'Settings' },
];

function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await login(email, password);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="admin-login-wrap">
      <form className="admin-login" onSubmit={submit}>
        <p className="brand-name admin-login-brand">EXCEPTIONAL <em>AI</em> VIDEOS</p>
        <h1 className="admin-login-title">Administrator</h1>
        <p className="admin-login-sub">Sign in to manage your website.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label className="admin-field">
          <span className="admin-label">Email</span>
          <input className="admin-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label className="admin-field">
          <span className="admin-label">Password</span>
          <input className="admin-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button className="btn btn-primary admin-login-btn" type="submit" disabled={busy}>
          {busy ? 'SIGNING IN...' : 'SIGN IN'}
        </button>
        <Link className="admin-login-back" to="/">← Back to website</Link>
      </form>
    </div>
  );
}

function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getOverview().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="admin-panel"><p className="form-error">{error}</p></div>;
  if (!data) return <div className="admin-panel"><p className="admin-empty">Loading...</p></div>;

  const cards = [
    { label: 'Portfolio projects', value: data.counts.projects },
    { label: 'Carousel slides', value: data.counts.slides },
    { label: 'Services', value: data.counts.services },
    { label: 'Enquiries', value: data.counts.enquiries },
    { label: 'Unread enquiries', value: data.counts.unread },
  ];

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h3>Dashboard overview</h3></div>
      <div className="admin-cards">
        {cards.map((c) => (
          <div key={c.label} className="admin-card">
            <p className="admin-card-value">{c.value}</p>
            <p className="admin-card-label">{c.label}</p>
          </div>
        ))}
      </div>
      <h4 className="admin-subhead">Recent enquiries</h4>
      {data.recent.length === 0 && <p className="admin-empty">No enquiries yet.</p>}
      <div className="admin-list">
        {data.recent.map((e) => (
          <div key={e.id} className="admin-row">
            <div className="admin-row-body">
              <p className="admin-row-title">{e.name} {!e.is_read && <span className="badge-new">NEW</span>}</p>
              <p className="admin-row-sub">{e.email} · {new Date(e.created_at).toLocaleString()}</p>
              <p className="admin-enquiry-msg">{e.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    me().then(setUser).catch(() => setUser(null)).finally(() => setChecked(true));
  }, []);

  const onLogout = async () => {
    await logout().catch(() => {});
    setUser(null);
  };

  if (!checked) return <div className="admin-login-wrap"><p className="admin-empty">Loading...</p></div>;
  if (!user) return <LoginForm onLogin={() => me().then(setUser).catch(() => setUser(null))} />;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <p className="brand-name admin-side-brand">EXCEPTIONAL <em>AI</em> VIDEOS</p>
        <p className="admin-side-sub">{user.email}</p>
        <nav className="admin-tabs" aria-label="Admin">
          {TABS.map((t) => (
            <button key={t.id} className={`admin-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link className="admin-tab" to="/">← View website</Link>
          <button className="admin-tab admin-logout" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="admin-main">
        {tab === 'overview' && <Overview />}
        {tab === 'slides' && <SlidesManager />}
        {tab === 'projects' && <ProjectsManager />}
        {tab === 'services' && <ServicesManager />}
        {tab === 'enquiries' && <EnquiriesManager />}
        {tab === 'settings' && <SettingsManager />}
      </main>
    </div>
  );
}
