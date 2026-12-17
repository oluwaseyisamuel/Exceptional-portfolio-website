import 'dotenv/config';
import app from './app.js';
import { initDb } from './db.js';

const PORT = process.env.PORT || 4000;

initDb()
  .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`🚀 EXCEPTIONAL AI VIDEOS server listening on http://0.0.0.0:${PORT}`)))
  .catch((error) => {
    console.error('Failed to start:', error);
    process.exit(1);
  });
