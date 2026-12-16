import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbInstance = null;

/**
 * Resolves the SQLite database path from environment variables or defaults to backend/data/cybersafe.db.
 */
export function resolveDbPath(customPath) {
  if (customPath) {
    return customPath === ':memory:'
      ? customPath
      : path.isAbsolute(customPath)
      ? customPath
      : path.resolve(path.join(__dirname, '..'), customPath);
  }
  if (process.env.DB_PATH) {
    return process.env.DB_PATH === ':memory:'
      ? process.env.DB_PATH
      : path.isAbsolute(process.env.DB_PATH)
      ? process.env.DB_PATH
      : path.resolve(path.join(__dirname, '..'), process.env.DB_PATH);
  }
  if (process.env.DATA_DIR) {
    return path.join(process.env.DATA_DIR, 'cybersafe.db');
  }
  return path.join(__dirname, '..', 'data', 'cybersafe.db');
}

/**
 * Returns the singleton better-sqlite3 database connection, creating the directory if needed.
 */
export function getDb(customPath) {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath(customPath);
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  dbInstance = db;
  return dbInstance;
}

/**
 * Applies schema.sql to the active database connection inside a transaction.
 */
export function initSchema(db = getDb()) {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schemaSql);
  return db;
}

/**
 * Closes the active database connection (used in tests and graceful shutdown).
 */
export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
