// ─────────────────────────────────────────────────────────────────────────────
// EXCEPTIONAL AI VIDEOS — API server (Express)
// Public website data, contact enquiries, secure admin dashboard API,
// image uploads. Serves the built frontend in production.
// ─────────────────────────────────────────────────────────────────────────────
import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';

import { initDb, query, queryOne, mutate, norm, PROJECT_CATEGORIES } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me-in-production';
if (!process.env.JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET is not set — using a development secret. Set it in .env before deploying.');
}

const app = express();

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Uploaded images (admin-managed thumbnails / slide photos)
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// ── Helpers ──────────────────────────────────────────────────────────────────
const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isHttpsUrl = (v) => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };

function signToken(admin) {
  return jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: '8h' });
}

function requireAuth(req, res, next) {
  const token = req.cookies?.admin_token;
  if (!token) return res.status(401).json({ error: 'Not logged in.' });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}

function setAuthCookie(res, admin) {
  res.cookie('admin_token', signToken(admin), {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAMESITE || 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });
}

// ── Public API ───────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'exceptional-ai-videos-api' }));

app.get('/api/public', async (_req, res, next) => {
  try {
    const slides = (await query('SELECT * FROM slides WHERE is_published = 1 ORDER BY sort_order ASC, id ASC')).map(norm);
    const projects = (await query('SELECT * FROM projects WHERE is_published = 1 ORDER BY sort_order ASC, id ASC')).map(norm);
    const services = (await query('SELECT * FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC')).map(norm);
    const settingsRows = await query('SELECT key, value FROM settings');
    const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
    res.json({ slides, projects, services, settings, categories: PROJECT_CATEGORIES });
  } catch (e) { next(e); }
});

app.post('/api/enquiries', async (req, res, next) => {
  try {
    const name = str(req.body.name, 120);
    const email = str(req.body.email, 160);
    const projectType = str(req.body.projectType, 120);
    const message = str(req.body.message, 4000);
    const errors = {};
    if (!name) errors.name = 'Please enter your full name.';
    if (!isEmail(email)) errors.email = 'Please enter a valid email address.';
    if (!message) errors.message = 'Please describe your project.';
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    await mutate('INSERT INTO enquiries (name, email, project_type, message) VALUES (?, ?, ?, ?)', [name, email, projectType, message]);
    res.status(201).json({ ok: true, message: 'Thank you — your message has been received. I will get back to you soon.' });
  } catch (e) { next(e); }
});

// ── Auth ─────────────────────────────────────────────────────────────────────
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = str(req.body.email, 160).toLowerCase();
    const password = String(req.body.password ?? '');
    const admin = await queryOne('SELECT * FROM admin WHERE email = ?', [email]);
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    setAuthCookie(res, admin);
    res.json({ ok: true, email: admin.email });
  } catch (e) { next(e); }
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ email: req.admin.email }));

// ── Image uploads (admin only) ───────────────────────────────────────────────
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  },
});

app.post('/api/uploads', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image received.' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// ── Admin: overview ──────────────────────────────────────────────────────────
app.get('/api/admin/overview', requireAuth, async (_req, res, next) => {
  try {
    const [p, s, sv, e, unread] = await Promise.all([
      queryOne('SELECT COUNT(*) AS c FROM projects'),
      queryOne('SELECT COUNT(*) AS c FROM slides'),
      queryOne('SELECT COUNT(*) AS c FROM services'),
      queryOne('SELECT COUNT(*) AS c FROM enquiries'),
      queryOne('SELECT COUNT(*) AS c FROM enquiries WHERE is_read = 0'),
    ]);
    const recent = (await query('SELECT * FROM enquiries ORDER BY id DESC LIMIT 5')).map(norm);
    res.json({
      counts: { projects: Number(p.c), slides: Number(s.c), services: Number(sv.c), enquiries: Number(e.c), unread: Number(unread.c) },
      recent,
    });
  } catch (e) { next(e); }
});

// ── Admin: slides ────────────────────────────────────────────────────────────
app.get('/api/admin/slides', requireAuth, async (_req, res, next) => {
  try { res.json((await query('SELECT * FROM slides ORDER BY sort_order ASC, id ASC')).map(norm)); }
  catch (e) { next(e); }
});

app.post('/api/admin/slides', requireAuth, async (req, res, next) => {
  try {
    const b = req.body;
    const headline = str(b.headline, 300);
    if (!headline) return res.status(400).json({ error: 'Headline is required.' });
    const row = await mutate(
      'INSERT INTO slides (kicker, headline, description, image_url, layout, cta1_label, cta1_link, cta2_label, cta2_link, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *',
      [str(b.kicker, 120), headline, str(b.description, 600), str(b.image_url, 600), b.layout === 'split' ? 'split' : 'full',
       str(b.cta1_label, 80), str(b.cta1_link, 200), str(b.cta2_label, 80), str(b.cta2_link, 200),
       Number(b.sort_order) || 0, b.is_published === false ? 0 : 1]
    );
    res.status(201).json(norm(row));
  } catch (e) { next(e); }
});

app.put('/api/admin/slides/:id', requireAuth, async (req, res, next) => {
  try {
    const b = req.body;
    const headline = str(b.headline, 300);
    if (!headline) return res.status(400).json({ error: 'Headline is required.' });
    const row = await mutate(
      'UPDATE slides SET kicker=?, headline=?, description=?, image_url=?, layout=?, cta1_label=?, cta1_link=?, cta2_label=?, cta2_link=?, sort_order=?, is_published=? WHERE id=? RETURNING *',
      [str(b.kicker, 120), headline, str(b.description, 600), str(b.image_url, 600), b.layout === 'split' ? 'split' : 'full',
       str(b.cta1_label, 80), str(b.cta1_link, 200), str(b.cta2_label, 80), str(b.cta2_link, 200),
       Number(b.sort_order) || 0, b.is_published === false ? 0 : 1, req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Slide not found.' });
    res.json(norm(row));
  } catch (e) { next(e); }
});

app.delete('/api/admin/slides/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await mutate('DELETE FROM slides WHERE id=? RETURNING id', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Slide not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Admin: projects ──────────────────────────────────────────────────────────
app.get('/api/admin/projects', requireAuth, async (_req, res, next) => {
  try { res.json((await query('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')).map(norm)); }
  catch (e) { next(e); }
});

function validateProject(b) {
  const errors = {};
  const title = str(b.title, 200);
  const tiktokUrl = str(b.tiktok_url, 600);
  if (!title) errors.title = 'Title is required.';
  if (!tiktokUrl) errors.tiktok_url = 'A TikTok video URL is required for every project.';
  else if (!isHttpsUrl(tiktokUrl)) errors.tiktok_url = 'TikTok URL must be a valid https:// link.';
  return { errors, title, tiktokUrl };
}

app.post('/api/admin/projects', requireAuth, async (req, res, next) => {
  try {
    const { errors, title, tiktokUrl } = validateProject(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const b = req.body;
    const max = await queryOne('SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects');
    const row = await mutate(
      'INSERT INTO projects (title, description, category, thumbnail_url, tiktok_url, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *',
      [title, str(b.description, 600), PROJECT_CATEGORIES.includes(b.category) ? b.category : 'Other Creative Projects',
       str(b.thumbnail_url, 600), tiktokUrl, Number(max.m) + 1, b.is_published === false ? 0 : 1]
    );
    res.status(201).json(norm(row));
  } catch (e) { next(e); }
});

app.put('/api/admin/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const { errors, title, tiktokUrl } = validateProject(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const b = req.body;
    const row = await mutate(
      'UPDATE projects SET title=?, description=?, category=?, thumbnail_url=?, tiktok_url=?, sort_order=?, is_published=? WHERE id=? RETURNING *',
      [title, str(b.description, 600), PROJECT_CATEGORIES.includes(b.category) ? b.category : 'Other Creative Projects',
       str(b.thumbnail_url, 600), tiktokUrl, Number(b.sort_order) || 0, b.is_published === false ? 0 : 1, req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Project not found.' });
    res.json(norm(row));
  } catch (e) { next(e); }
});

app.delete('/api/admin/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await mutate('DELETE FROM projects WHERE id=? RETURNING id', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Project not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Admin: services ──────────────────────────────────────────────────────────
app.get('/api/admin/services', requireAuth, async (_req, res, next) => {
  try { res.json((await query('SELECT * FROM services ORDER BY sort_order ASC, id ASC')).map(norm)); }
  catch (e) { next(e); }
});

app.post('/api/admin/services', requireAuth, async (req, res, next) => {
  try {
    const title = str(req.body.title, 160);
    if (!title) return res.status(400).json({ error: 'Service title is required.' });
    const max = await queryOne('SELECT COALESCE(MAX(sort_order), 0) AS m FROM services');
    const row = await mutate(
      'INSERT INTO services (title, description, sort_order, is_published) VALUES (?, ?, ?, ?) RETURNING *',
      [title, str(req.body.description, 400), Number(max.m) + 1, req.body.is_published === false ? 0 : 1]
    );
    res.status(201).json(norm(row));
  } catch (e) { next(e); }
});

app.put('/api/admin/services/:id', requireAuth, async (req, res, next) => {
  try {
    const title = str(req.body.title, 160);
    if (!title) return res.status(400).json({ error: 'Service title is required.' });
    const row = await mutate(
      'UPDATE services SET title=?, description=?, sort_order=?, is_published=? WHERE id=? RETURNING *',
      [title, str(req.body.description, 400), Number(req.body.sort_order) || 0, req.body.is_published === false ? 0 : 1, req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Service not found.' });
    res.json(norm(row));
  } catch (e) { next(e); }
});

app.delete('/api/admin/services/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await mutate('DELETE FROM services WHERE id=? RETURNING id', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Service not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Admin: reorder (slides / projects / services) ────────────────────────────
app.post('/api/admin/reorder', requireAuth, async (req, res, next) => {
  try {
    const { table, ids } = req.body;
    if (!['slides', 'projects', 'services'].includes(table) || !Array.isArray(ids)) {
      return res.status(400).json({ error: 'Invalid reorder request.' });
    }
    for (let i = 0; i < ids.length; i++) {
      await mutate(`UPDATE ${table} SET sort_order=? WHERE id=?`, [i + 1, ids[i]]);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Admin: enquiries ─────────────────────────────────────────────────────────
app.get('/api/admin/enquiries', requireAuth, async (_req, res, next) => {
  try { res.json((await query('SELECT * FROM enquiries ORDER BY id DESC')).map(norm)); }
  catch (e) { next(e); }
});

app.patch('/api/admin/enquiries/:id/read', requireAuth, async (req, res, next) => {
  try {
    const row = await mutate('UPDATE enquiries SET is_read=1 WHERE id=? RETURNING *', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Enquiry not found.' });
    res.json(norm(row));
  } catch (e) { next(e); }
});

app.delete('/api/admin/enquiries/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await mutate('DELETE FROM enquiries WHERE id=? RETURNING id', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Enquiry not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── Admin: settings ──────────────────────────────────────────────────────────
const SETTINGS_KEYS = ['whatsapp_number', 'whatsapp_link', 'tiktok_username', 'tiktok_url', 'tagline', 'about_text', 'contact_email'];

app.get('/api/admin/settings', requireAuth, async (_req, res, next) => {
  try {
    const rows = await query('SELECT key, value FROM settings');
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  } catch (e) { next(e); }
});

app.put('/api/admin/settings', requireAuth, async (req, res, next) => {
  try {
    for (const key of SETTINGS_KEYS) {
      if (key in req.body) {
        await mutate('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, str(req.body[key], 4000)]);
      }
    }
    const rows = await query('SELECT key, value FROM settings');
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  } catch (e) { next(e); }
});

// ── Static frontend (production) + SPA fallback ──────────────────────────────
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

// ── Error handling ───────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Image upload failed: ' + err.message });
  if (err.message === 'Only image files are allowed.') return res.status(400).json({ error: err.message });
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

initDb()
  .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`🚀 EXCEPTIONAL AI VIDEOS server listening on http://0.0.0.0:${PORT}`)))
  .catch((e) => { console.error('Failed to start:', e); process.exit(1); });
