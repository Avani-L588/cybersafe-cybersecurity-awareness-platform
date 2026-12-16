import { getDb } from '../database/connection.js';
import { AppError } from '../middleware/errorHandler.js';
import { ensureParticipant } from './participantService.js';

/**
 * Lists fictional phishing simulator scenarios without exposing answers or verdicts.
 */
export function getPhishingScenarios({ difficulty, type } = {}, db = getDb()) {
  const conditions = [];
  const params = [];

  if (difficulty && difficulty !== 'all') {
    conditions.push('difficulty = ?');
    params.push(difficulty);
  }
  if (type && type !== 'all') {
    conditions.push('scenario_type = ?');
    params.push(type);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT id, title, scenario_type, difficulty, sender_name, sender_address,
              subject, message_body, displayed_link
       FROM phishing_scenarios
       ${whereClause}
       ORDER BY id ASC`
    )
    .all(...params);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    scenarioType: row.scenario_type,
    difficulty: row.difficulty,
    senderName: row.sender_name,
    senderAddress: row.sender_address,
    subject: row.subject,
    messageBody: row.message_body,
    displayedLink: row.displayed_link,
  }));
}

/**
 * Evaluates a user's phishing judgment, stores the attempt, updates learning progress, and returns full explanation.
 */
export function submitPhishingAnswer({ participantId, scenarioId, choice }, db = getDb()) {
  const scenario = db
    .prepare('SELECT * FROM phishing_scenarios WHERE id = ?')
    .get(scenarioId);

  if (!scenario) {
    throw new AppError('Phishing scenario not found.', 404, 'SCENARIO_NOT_FOUND');
  }

  const expectedChoice = scenario.is_phishing === 1 ? 'suspicious' : 'genuine';
  const isCorrect = choice === expectedChoice ? 1 : 0;

  const stats = db.transaction(() => {
    ensureParticipant(participantId, 'Anonymous Learner', db);

    db.prepare(
      `INSERT INTO phishing_attempts (participant_id, scenario_id, user_choice, is_correct)
       VALUES (?, ?, ?, ?)`
    ).run(participantId, scenarioId, choice, isCorrect);

    const totalScenarios = db.prepare('SELECT COUNT(*) AS total FROM phishing_scenarios').get().total;
    const distinctAttempted = db
      .prepare('SELECT COUNT(DISTINCT scenario_id) AS cnt FROM phishing_attempts WHERE participant_id = ?')
      .get(participantId).cnt;

    const correctCount = db
      .prepare(
        `SELECT COUNT(DISTINCT scenario_id) AS cnt
         FROM phishing_attempts
         WHERE participant_id = ? AND is_correct = 1`
      )
      .get(participantId).cnt;

    const totalAttempts = db
      .prepare('SELECT COUNT(*) AS cnt FROM phishing_attempts WHERE participant_id = ?')
      .get(participantId).cnt;

    const completionPercentage =
      totalScenarios > 0 ? Math.min(100, Math.round((distinctAttempted / totalScenarios) * 100)) : 0;
    const status = completionPercentage >= 80 ? 'completed' : 'in_progress';

    db.prepare(
      `INSERT INTO learning_progress (participant_id, module_key, status, completion_percentage, details_json, updated_at)
       VALUES (?, 'phishing', ?, ?, ?, datetime('now'))
       ON CONFLICT(participant_id, module_key) DO UPDATE SET
         status = CASE WHEN learning_progress.status = 'completed' THEN 'completed' ELSE excluded.status END,
         completion_percentage = MAX(learning_progress.completion_percentage, excluded.completion_percentage),
         details_json = excluded.details_json,
         updated_at = datetime('now')`
    ).run(
      participantId,
      status,
      completionPercentage,
      JSON.stringify({ distinctAttempted, correctCount, totalScenarios })
    );

    return { totalScenarios, distinctAttempted, correctCount, totalAttempts };
  })();

  return {
    scenarioId: scenario.id,
    userChoice: choice,
    expectedChoice,
    isCorrect: Boolean(isCorrect),
    isPhishing: scenario.is_phishing === 1,
    actualDestination: scenario.actual_destination,
    redFlags: JSON.parse(scenario.red_flags_json),
    highlightedPhrases: JSON.parse(scenario.highlighted_phrases_json),
    explanation: scenario.explanation,
    safeAction: scenario.safe_action,
    participantStats: stats,
  };
}

/**
 * Restores a participant's latest recorded attempt and feedback for each phishing scenario.
 */
export function getPhishingHistory(participantId, db = getDb()) {
  const rows = db
    .prepare(
      `SELECT pa.id, pa.scenario_id, pa.user_choice, pa.is_correct, pa.created_at,
              ps.is_phishing, ps.actual_destination, ps.red_flags_json,
              ps.highlighted_phrases_json, ps.explanation, ps.safe_action
       FROM phishing_attempts pa
       INNER JOIN phishing_scenarios ps ON ps.id = pa.scenario_id
       WHERE pa.participant_id = ?
         AND pa.id = (
           SELECT MAX(pa2.id)
           FROM phishing_attempts pa2
           WHERE pa2.participant_id = pa.participant_id AND pa2.scenario_id = pa.scenario_id
         )
       ORDER BY pa.scenario_id ASC`
    )
    .all(participantId);

  return rows.map((row) => ({
    scenarioId: row.scenario_id,
    userChoice: row.user_choice,
    expectedChoice: row.is_phishing === 1 ? 'suspicious' : 'genuine',
    isCorrect: Boolean(row.is_correct),
    isPhishing: row.is_phishing === 1,
    actualDestination: row.actual_destination,
    redFlags: JSON.parse(row.red_flags_json),
    highlightedPhrases: JSON.parse(row.highlighted_phrases_json),
    explanation: row.explanation,
    safeAction: row.safe_action,
    createdAt: row.created_at,
  }));
}
