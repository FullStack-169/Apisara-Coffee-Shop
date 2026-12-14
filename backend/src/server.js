import { initDatabase } from './db.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.DB_PATH || './coffee.sqlite';

const db = initDatabase(DB_PATH);
const app = createApp(db);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UNI BREW Coffee Backend API running on http://localhost:${PORT}`);
  console.log(`SQLite database active at: ${DB_PATH}`);
});
