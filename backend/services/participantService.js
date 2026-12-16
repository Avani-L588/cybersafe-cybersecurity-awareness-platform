import { getDb } from '../database/connection.js';

/**
 * Ensures an anonymous participant record exists in SQLite before recording child rows.
 */
export function ensureParticipant(participantId, displayLabel = 'Anonymous Learner', db = getDb()) {
  const existing = db.prepare('SELECT id, display_label, created_at FROM participants WHERE id = ?').get(participantId);
  if (existing) {
    return existing;
  }

  db.prepare(`
    INSERT INTO participants (id, display_label, created_at, updated_at)
    VALUES (?, ?, datetime('now'), datetime('now'))
  `).run(participantId, displayLabel);

  return db.prepare('SELECT id, display_label, created_at FROM participants WHERE id = ?').get(participantId);
}
