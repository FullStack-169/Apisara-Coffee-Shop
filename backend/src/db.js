import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMA_PATH = path.resolve(__dirname, '../db/schema.sql');
const SEED_PATH = path.resolve(__dirname, '../db/seed.sql');

/**
 * Opens or creates a SQLite database connection with foreign keys enabled.
 * Automatically applies schema.sql and seed.sql if the database has no tables yet.
 *
 * @param {string} dbPath - File path to SQLite DB or ':memory:' for automated tests
 * @returns {DatabaseSync}
 */
export function initDatabase(dbPath = process.env.DB_PATH || './coffee.sqlite') {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(path.resolve(dbPath));
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    .get();

  if (!tableExists) {
    resetAndSeedDatabase(db);
  }

  return db;
}

/**
 * Re-creates all tables from schema.sql and loads initial data from seed.sql.
 *
 * @param {DatabaseSync} db
 */
export function resetAndSeedDatabase(db) {
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const seedSql = fs.readFileSync(SEED_PATH, 'utf8');
  db.exec(schemaSql);
  db.exec(seedSql);
}

// Allow CLI execution: `npm run seed`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const targetPath = process.env.DB_PATH || path.resolve(__dirname, '../coffee.sqlite');
  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  resetAndSeedDatabase(db);
  console.log(`Database seeded successfully at: ${targetPath}`);
  db.close();
}
