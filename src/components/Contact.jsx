import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { submitEnquiry } from '../lib/api.js';

const PROJECT_TYPES = [
  'Video Production',
  'Video Editing',
  'Commercial Advertisement',
  'Brand Video',
  'Social Media Content',
  'Product Video',
  'Creative Direction',
  'Other',
];

const INITIAL = { name: '', email: '', projectType: 'Video Production', message: '' };

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.1 1.8 3.6 4 3.9v3c-1.6 0-3-.5-4-1.3v6.1c0 3.4-2.4 5.8-5.6 5.8-3.1 0-5.5-2.3-5.5-5.4 0-3.2 2.6-5.6 6-5.3v3.1c-1.6-.3-3 .8-3 2.2 0 1.3 1 2.3 2.4 2.3 1.5 0 2.6-1.1 2.6-2.8V3h3.1z" /></svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.2-.2 3.9a11.6 11.6 0 0 0 4.5 4c1.7.8 2.4.9 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3z" /></svg>
  );
}

export default function Contact({ settings }) {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [serverMessage, setServerMessage] = useState('');

  const whatsappLink = settings?.whatsapp_link || 'https://wa.me/2348110463719';
  const whatsappNumber = settings?.whatsapp_number || '08110463719';
  const tiktokUrl = settings?.tiktok_url || 'https://www.tiktok.com/@exceptional.ai.vi';
  const tiktokUser = settings?.tiktok_username || '@exceptional.ai.vi';

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.';
    if (!form.message.trim()) errs.message = 'Please describe your project.';
    return errs;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus('sending');
    setServerMessage('');
    try {
      const data = await submitEnquiry(form);
      setServerMessage(data.message || 'Thank you — your message has been received.');
      setStatus('sent');
      setForm(INITIAL);
    } catch (err) {
      const fieldErrors = err.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      setServerMessage(err.message || 'Something went wrong. Please try again or message me on WhatsApp.');
      setStatus('error');
    }
  };

  return (
    <section className="section contact" id="contact">
      <div className="container contact-grid">
        <div className="contact-info">
          <Reveal>
            <p className="eyebrow">CONTACT</p>
            <h2 className="section-title">LET'S CREATE SOMETHING.</h2>
            <p className="section-sub">Have a project, an idea or something worth bringing to life? Let's talk.</p>
          </Reveal>

          <Reveal delay={120}>
            <div className="contact-channels">
              <a className="channel" href={whatsappLink} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><WhatsAppIcon /></span>
                <span className="channel-body">
                  <span className="channel-label">WhatsApp</span>
                  <span className="channel-value">{whatsappNumber}</span>
                </span>
              </a>
              <a className="channel" href={tiktokUrl} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><TikTokIcon /></span>
                <span className="channel-body">
                  <span className="channel-label">TikTok</span>
                  <span className="channel-value">{tiktokUser}</span>
                </span>
              </a>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <a className="btn btn-primary contact-tiktok-btn" href={tiktokUrl} target="_blank" rel="noopener noreferrer">
              <TikTokIcon /> FOLLOW MY WORK ON TIKTOK
            </a>
          </Reveal>
        </div>

        <Reveal delay={150}>
          <div className="contact-form-wrap">
            {status === 'sent' ? (
              <div className="form-success" role="status">
                <span className="form-success-mark">✓</span>
                <h3>Message sent.</h3>
                <p>{serverMessage}</p>
                <button className="btn btn-ghost" onClick={() => setStatus('idle')}>
                  SEND ANOTHER MESSAGE
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={onSubmit} noValidate>
                <div className="field">
                  <label htmlFor="name">Full Name</label>
                  <input id="name" type="text" value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>
                <div className="field">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>
                <div className="field">
                  <label htmlFor="projectType">Project Type</label>
                  <select id="projectType" value={form.projectType} onChange={set('projectType')}>
                    {PROJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="message">Project Description</label>
                  <textarea id="message" rows={5} value={form.message} onChange={set('message')} placeholder="Tell me about your project..." />
                  {errors.message && <p className="field-error">{errors.message}</p>}
                </div>
                {status === 'error' && <p className="form-error" role="alert">{serverMessage}</p>}
                <button className="btn btn-primary form-submit" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
