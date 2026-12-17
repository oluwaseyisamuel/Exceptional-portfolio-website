import app from '../server/app.js';
import { initDb } from '../server/db.js';

// Keep one schema/seed initialization per warm function instance.
let databaseReady;
export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    res.status(503).json({ error: 'Database is not configured. Set DATABASE_URL to a PostgreSQL connection string in Vercel project settings.' });
    return;
  }
  try {
    databaseReady ??= initDb();
    await databaseReady;
    return app(req, res);
  } catch (error) {
    databaseReady = undefined;
    console.error('Database initialization failed:', error);
    res.status(500).json({ error: 'The website database is temporarily unavailable.' });
  }
}
