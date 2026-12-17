# EXCEPTIONAL AI VIDEOS — Personal Creative Portfolio & Video Production Website

A complete, full-stack website for **EXCEPTIONAL AI VIDEOS** — a personal creative
portfolio and professional video production business. Dark, cinematic, editorial
design built around the brand palette (Rich Black `#090909`, Chocolate Brown
`#593D32`, Muted Light Red `#C87979`, Warm White `#F8F6F2`).

**Brand message:** *"Turning ideas into visual experiences."*

---

## What's included

### Public website
- **Three-slide hero carousel** — full-screen, auto-rotates every 6.5s with a
  smooth crossfade. Slide 1 uses your uploaded black-and-white portrait
  (original photo, unaltered, face clearly visible, dark negative space used
  for text). Slides 2 & 3 use cinematic production photography. Each slide has
  its own headline, description and CTA buttons. Includes prev/next arrows,
  slide indicators, swipe/touch support, keyboard navigation, pause-on-hover /
  pause-after-interaction, and `prefers-reduced-motion` support.
- **About** — "The person behind the creation" with your portraits.
- **Selected Work** — responsive portfolio grid (3 / 2 / 1 columns). Every
  project card links to **its own TikTok video URL** (opens in a new tab).
  Clean empty state until you add projects. "View more on TikTok" button.
- **Services** — the 8 services, numbered editorial layout.
- **Creative Process** — 4 stages, "From idea to final frame."
- **Contact form** — full name, email, project type, description. Validated on
  client and server, stored in the database, success message shown.
- **Floating WhatsApp button** ("CHAT WITH ME") → `https://wa.me/2348110463719`.
- **TikTok** `@exceptional.ai.vi` linked from the portfolio, contact section
  and footer, plus a "Follow my work on TikTok" button.
- Minimalist fixed navigation (HOME / ABOUT / MY WORK / SERVICES / CONTACT +
  "LET'S WORK TOGETHER"), elegant mobile hamburger menu, fully responsive.
- SEO meta + Open Graph, semantic HTML, alt text, lazy-loaded images,
  `robots.txt`, `sitemap.xml`.

### Administrator dashboard (`/admin`)
Secure login (bcrypt-hashed password, signed httpOnly session cookie).
Manage everything without editing code:
- Dashboard overview (counts + recent enquiries)
- Carousel slides — edit headlines, descriptions, CTAs, upload photographs,
  publish/unpublish, reorder
- Portfolio — add/edit/delete projects, upload thumbnails, set each project's
  **individual TikTok video URL**, publish/unpublish, reorder
- Services — add/edit/delete/reorder
- Enquiries — read, mark read, reply by email, delete
- Settings — WhatsApp number/link, TikTok profile, tagline, about text

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, vanilla CSS (brand design system) |
| Backend | Node.js, Express 4, REST API |
| Database | PostgreSQL when `DATABASE_URL` is set; otherwise a built-in local SQLite file (zero setup) |
| Auth | bcryptjs password hashing + JWT in httpOnly cookie |
| Uploads | Multer (images only, 5 MB limit) |

---

## Quick start (local)

```bash
npm install
cp .env.example .env        # then edit .env (see below)
npm run dev                 # API on :4000 + frontend on :5173
```

Open http://localhost:5173 — the website.
Open http://localhost:5173/admin — the administrator dashboard.

### Environment variables (`.env`)

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No (default 4000) | API server port |
| `JWT_SECRET` | **Yes in production** | Long random string signing admin sessions. Generate: `openssl rand -hex 32` |
| `ADMIN_EMAIL` | First run only | Administrator email (default `admin@example.com`) |
| `ADMIN_PASSWORD` | First run only | Administrator password (default `ChangeMe123!`) |
| `DATABASE_URL` | No | PostgreSQL URL. Leave empty for the built-in SQLite file |
| `CLIENT_URL` | Split deploys only | Frontend origin(s), comma-separated, allowed to call the API |
| `COOKIE_SAMESITE` / `COOKIE_SECURE` | Split deploys only | Set to `none` / `true` when the frontend is on a different domain |
| `VITE_API_URL` | Split deploys only | API base URL for the frontend (e.g. `https://your-api.onrender.com`) |

> ⚠️ **Change the default admin credentials before going live.** The admin
> account is created on first run from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
> To re-seed with new credentials, stop the server, delete `server/data.db`,
> and start again. Credentials are never exposed in frontend code.

### Production (single server)

```bash
npm run build
npm start                   # Express serves the API + built website on :4000
```

---

## Deployment

**Option A — Vercel (single project):** this repo includes a Vercel serverless
entry point in `api/[...path].js` and SPA routing in `vercel.json`. Import the
GitHub repository into Vercel and configure these environment variables before
using the site:

- `DATABASE_URL` — a managed PostgreSQL connection string (required; Vercel
  serverless instances cannot persist the local SQLite file).
- `JWT_SECRET` — a long random string (`openssl rand -hex 32`).
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` — your private admin login; choose a strong
  unique password. They are only used to seed the first admin account.

Run `npm run build`; Vercel uses `dist` for the frontend and the API function
for `/api/*`. Image uploads are stored as data URLs in PostgreSQL so they work
without a persistent filesystem. Never use the local SQLite fallback in
production.

**Option B — single Node server:** deploy to any Node host (Render, Railway,
Fly.io, or a VPS). Set `PORT`, `JWT_SECRET`, `ADMIN_EMAIL`, and
`ADMIN_PASSWORD` in the host environment, then run `npm run build` and
`npm start`. The local SQLite file works on hosts with persistent disk; for
reliable production persistence set `DATABASE_URL` to managed PostgreSQL.

---

## Adding your portfolio projects

1. Sign in at `/admin` → **Portfolio** → **+ New Project**.
2. Enter the title, description and category.
3. Upload the video thumbnail (or paste an image URL).
4. Paste the **direct TikTok video link** for that specific video
   (e.g. `https://www.tiktok.com/@exceptional.ai.vi/video/...`).
5. Save. The project appears on the website and its thumbnail, play icon and
   "Watch on TikTok" button all open that exact video in a new tab.

> No projects are pre-filled — the portfolio starts empty with a clean
> "New work is on its way" state, exactly as specified. Nothing was invented.

## Notes & what you may want to supply later

- **Contact form delivery:** enquiries are stored in the database and visible
  in the admin dashboard (with a "Reply" mailto link). Automatic email
  notifications are not configured — add SMTP later if desired.
- **Slide 2 & 3 photography:** licensed Unsplash production imagery is used as
  placeholder photography (not presented as your projects). Replace them any
  time via the admin dashboard → Carousel Slides → upload.
- **Your portraits** live in `public/images/portrait-1.jpg` (hero + about),
  `portrait-2.jpg`, `portrait-3.jpg` (about). They are your original uploaded
  photographs, unaltered.
- No testimonials, client names, awards or statistics were invented — the site
  only uses the information you provided.

---

## Project structure

```
├── index.html                  SEO meta, fonts, structured data
├── api/[...path].js            Vercel serverless API entry point
├── public/
│   ├── images/                 Your portraits
│   ├── robots.txt · sitemap.xml
├── src/
│   ├── components/             Navbar, Hero carousel, About, Work, Services,
│   │                           Process, Contact, Footer, WhatsApp button
│   ├── components/admin/       Dashboard managers (slides, projects, …)
│   ├── pages/                  Home, Admin
│   ├── lib/api.js              API client
│   └── index.css               Brand design system
├── server/
│   ├── index.js                Express API + admin routes + static serving
│   └── db.js                   SQLite/PostgreSQL layer, schema, seed data
└── .env.example                Environment variable template
```
