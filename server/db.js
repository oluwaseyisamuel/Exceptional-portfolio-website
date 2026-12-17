// ─────────────────────────────────────────────────────────────────────────────
// Database layer
// Uses PostgreSQL when DATABASE_URL is set, otherwise a local SQLite file
// (via Node's built-in node:sqlite — no native dependencies required).
// ─────────────────────────────────────────────────────────────────────────────
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USE_PG = Boolean(process.env.DATABASE_URL);

let pgPool = null;
let sqlite = null;

if (USE_PG) {
  const { default: pg } = await import('pg');
  pgPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'false' ? false : { rejectUnauthorized: false } });
} else {
  const { DatabaseSync } = await import('node:sqlite');
  const dbPath = process.env.DB_PATH || (process.env.VERCEL ? '/tmp/exceptional-ai-videos.db' : path.join(__dirname, 'data.db'));
  sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA journal_mode = WAL;');
}

function toPg(sql, params) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

const sqliteParams = (params) => params.map((value) => typeof value === 'boolean' ? Number(value) : value);

/** Run a query and return all rows. */
export async function query(sql, params = []) {
  if (USE_PG) {
    const r = await pgPool.query(toPg(sql, params), params);
    return r.rows;
  }
  return sqlite.prepare(sql).all(...sqliteParams(params));
}

/** Run a query and return the first row (or undefined). */
export async function queryOne(sql, params = []) {
  if (USE_PG) {
    const r = await pgPool.query(toPg(sql, params), params);
    return r.rows[0];
  }
  return sqlite.prepare(sql).get(...sqliteParams(params));
}

/** Insert/update/delete with RETURNING — returns the affected row. */
export async function mutate(sql, params = []) {
  if (USE_PG) {
    const r = await pgPool.query(toPg(sql, params), params);
    return r.rows[0];
  }
  return sqlite.prepare(sql).get(...sqliteParams(params));
}

export async function exec(sql) {
  if (USE_PG) await pgPool.query(sql);
  else sqlite.exec(sql);
}

// ── Schema ───────────────────────────────────────────────────────────────────
const SCHEMA_SQLITE = `
CREATE TABLE IF NOT EXISTS admin (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS slides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kicker TEXT DEFAULT '',
  headline TEXT NOT NULL,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  layout TEXT DEFAULT 'full',
  cta1_label TEXT DEFAULT '',
  cta1_link TEXT DEFAULT '',
  cta2_label TEXT DEFAULT '',
  cta2_link TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  is_published INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT 'Other Creative Projects',
  thumbnail_url TEXT DEFAULT '',
  tiktok_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_published INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  is_published INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_type TEXT DEFAULT '',
  message TEXT NOT NULL,
  is_read INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT DEFAULT ''
);
`;

const SCHEMA_PG = `
CREATE TABLE IF NOT EXISTS admin (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS slides (
  id SERIAL PRIMARY KEY,
  kicker TEXT DEFAULT '',
  headline TEXT NOT NULL,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  layout TEXT DEFAULT 'full',
  cta1_label TEXT DEFAULT '',
  cta1_link TEXT DEFAULT '',
  cta2_label TEXT DEFAULT '',
  cta2_link TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT 'Other Creative Projects',
  thumbnail_url TEXT DEFAULT '',
  tiktok_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_type TEXT DEFAULT '',
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT DEFAULT ''
);
`;

// ── Seed data (only used on first run) ───────────────────────────────────────
const DEFAULT_SETTINGS = {
  whatsapp_number: '08110463719',
  whatsapp_link: 'https://wa.me/2348110463719',
  tiktok_username: '@exceptional.ai.vi',
  tiktok_url: 'https://www.tiktok.com/@exceptional.ai.vi',
  tagline: 'Turning ideas into visual experiences.',
  about_text:
    'Creativity has always been a way for me to express ideas, explore possibilities and tell stories. Through EXCEPTIONAL AI VIDEOS, I bring together visual storytelling, video production and creative editing to transform concepts into engaging visual experiences.\n\nI enjoy exploring different creative approaches, experimenting with visual ideas and producing content that connects with people.',
  contact_email: '',
};

const DEFAULT_SLIDES = [
  {
    kicker: 'EXCEPTIONAL AI VIDEOS',
    headline: 'I TURN IDEAS INTO VISUAL EXPERIENCES.',
    description:
      "I'm the creative mind behind EXCEPTIONAL AI VIDEOS, passionate about visual storytelling, video production and bringing imaginative concepts to life.",
    image_url: '/images/portrait-1.jpg',
    layout: 'split',
    cta1_label: 'DISCOVER MY WORK',
    cta1_link: '#work',
    cta2_label: "LET'S CONNECT",
    cta2_link: '#contact',
    sort_order: 1,
  },
  {
    kicker: 'THE ART OF STORYTELLING',
    headline: 'EVERY GREAT VISUAL BEGINS WITH AN IDEA.',
    description:
      'From an initial concept to the final frame, I enjoy creating visuals that tell stories, communicate emotions and leave lasting impressions.',
    image_url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1920&auto=format&fit=crop',
    layout: 'full',
    cta1_label: 'EXPLORE MY PROJECTS',
    cta1_link: '#work',
    cta2_label: 'WORK WITH ME',
    cta2_link: '#contact',
    sort_order: 2,
  },
  {
    kicker: 'CREATIVITY IN MOTION',
    headline: 'IMAGINATION DESERVES TO BE SEEN.',
    description:
      'I create engaging videos, compelling brand content and visual experiences that help ideas find their expression.',
    image_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1920&auto=format&fit=crop',
    layout: 'full',
    cta1_label: 'VIEW MY PORTFOLIO',
    cta1_link: '#work',
    cta2_label: 'START A PROJECT',
    cta2_link: '#contact',
    sort_order: 3,
  },
];

const DEFAULT_SERVICES = [
  ['VIDEO PRODUCTION', 'Transforming concepts and creative ideas into engaging video productions.'],
  ['PROFESSIONAL VIDEO EDITING', 'Editing, transitions, colour grading, sound design and post-production.'],
  ['COMMERCIAL ADVERTISEMENTS', 'Creating compelling promotional videos for businesses, brands and products.'],
  ['BRAND VIDEOS', 'Helping businesses communicate their identity and values through visual content.'],
  ['SOCIAL MEDIA CONTENT', 'Creating engaging content for TikTok, Instagram, Facebook and YouTube.'],
  ['VISUAL STORYTELLING', 'Transforming ideas and narratives into compelling visual experiences.'],
  ['PRODUCT VIDEOS', 'Presenting products through attractive and engaging promotional visuals.'],
  ['CREATIVE DIRECTION', 'Developing concepts, visual approaches and production strategies.'],
];

export const PROJECT_CATEGORIES = [
  'Cinematic Stories',
  'Brand Advertisements',
  'Creative Experiments',
  'Social Media Content',
  'Visual Storytelling',
  'Product Videos',
  'Other Creative Projects',
];

export async function initDb() {
  await exec(USE_PG ? SCHEMA_PG : SCHEMA_SQLITE);

  // Settings
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await mutate('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING', [key, value]);
  }

  // Slides
  const slideCount = await queryOne('SELECT COUNT(*) AS c FROM slides');
  if (Number(slideCount.c) === 0) {
    for (const s of DEFAULT_SLIDES) {
      await mutate(
        'INSERT INTO slides (kicker, headline, description, image_url, layout, cta1_label, cta1_link, cta2_label, cta2_link, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)',
        [s.kicker, s.headline, s.description, s.image_url, s.layout, s.cta1_label, s.cta1_link, s.cta2_label, s.cta2_link, s.sort_order]
      );
    }
  }

  // Services
  const svcCount = await queryOne('SELECT COUNT(*) AS c FROM services');
  if (Number(svcCount.c) === 0) {
    for (let i = 0; i < DEFAULT_SERVICES.length; i++) {
      await mutate('INSERT INTO services (title, description, sort_order, is_published) VALUES (?, ?, ?, TRUE)', [
        DEFAULT_SERVICES[i][0],
        DEFAULT_SERVICES[i][1],
        i + 1,
      ]);
    }
  }

  // Admin user (from environment; defaults are for first run only — change them!)
  const adminCount = await queryOne('SELECT COUNT(*) AS c FROM admin');
  if (Number(adminCount.c) === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
    const hash = await bcrypt.hash(password, 10);
    await mutate('INSERT INTO admin (email, password_hash) VALUES (?, ?)', [email, hash]);
    if (!process.env.ADMIN_PASSWORD) {
      console.warn('\n⚠️  No ADMIN_PASSWORD set — seeded default admin: admin@example.com / ChangeMe123!');
      console.warn('   Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file and delete server/data.db to re-seed.\n');
    } else {
      console.log(`✅ Admin account seeded for ${email}`);
    }
  }

  console.log(`✅ Database ready (${USE_PG ? 'PostgreSQL' : 'SQLite'}${USE_PG ? '' : ' at ' + (process.env.DB_PATH || path.join(__dirname, 'data.db'))})`);
}

/** Normalise boolean-ish columns for JSON output. */
export function norm(row) {
  if (!row) return row;
  const out = { ...row };
  if ('is_published' in out) out.is_published = Boolean(out.is_published);
  if ('is_read' in out) out.is_read = Boolean(out.is_read);
  return out;
}
