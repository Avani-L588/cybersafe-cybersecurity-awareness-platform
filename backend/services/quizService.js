import { getDb } from '../database/connection.js';
import { AppError } from '../middleware/errorHandler.js';
import { ensureParticipant } from './participantService.js';

/**
 * Fetches quiz questions without exposing correct answers or explanations.
 */
export function getPublicQuestions({ category, difficulty, limit } = {}, db = getDb()) {
  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (difficulty && difficulty !== 'all') {
    conditions.push('difficulty = ?');
    params.push(difficulty);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitClause = limit ? 'LIMIT ?' : '';
  if (limit) {
    params.push(limit);
  }

  const sql = `
    SELECT id, category, difficulty, question_text, option_a, option_b, option_c, option_d
    FROM questions
    ${whereClause}
    ORDER BY id ASC
    ${limitClause}
  `;

  return db.prepare(sql).all(...params).map((row) => ({
    id: row.id,
    category: row.category,
    difficulty: row.difficulty,
    questionText: row.question_text,
    options: {
      A: row.option_a,
      B: row.option_b,
      C: row.option_c,
      D: row.option_d,
    },
  }));
}

/**
 * Scores a quiz submission on the backend and persists the attempt in SQLite.
 */
export function submitQuiz({ participantId, categoryFilter = 'all', difficultyFilter = 'all', answers }, db = getDb()) {
  const questionIds = answers.map((a) => a.questionId);
  const uniqueIds = [...new Set(questionIds)];

  if (uniqueIds.length !== answers.length) {
    throw new AppError('Duplicate question IDs in quiz submission.', 400, 'DUPLICATE_ANSWERS');
  }

  const placeholders = uniqueIds.map(() => '?').join(', ');
  const questionRows = db
    .prepare(
      `SELECT id, category, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation
       FROM questions WHERE id IN (${placeholders})`
    )
    .all(...uniqueIds);

  if (questionRows.length !== uniqueIds.length) {
    throw new AppError('One or more submitted question IDs do not exist.', 400, 'INVALID_QUESTION_ID');
  }

  const questionMap = new Map(questionRows.map((row) => [row.id, row]));

  let score = 0;
  const review = answers.map((ans) => {
    const q = questionMap.get(ans.questionId);
    const isCorrect = q.correct_option === ans.selectedOption;
    if (isCorrect) score += 1;

    return {
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      questionText: q.question_text,
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d,
      },
      selectedOption: ans.selectedOption,
      correctOption: q.correct_option,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = answers.length;
  const percentage = Math.round((score / totalQuestions) * 1000) / 10;

  const persist = db.transaction(() => {
    ensureParticipant(participantId, 'Anonymous Learner', db);

    const info = db
      .prepare(
        `INSERT INTO quiz_attempts (
          participant_id, category_filter, difficulty_filter, score, total_questions, percentage, answers_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        participantId,
        categoryFilter,
        difficultyFilter,
        score,
        totalQuestions,
        percentage,
        JSON.stringify(answers)
      );

    return info.lastInsertRowid;
  });

  const attemptId = persist();

  return {
    attemptId,
    participantId,
    categoryFilter,
    difficultyFilter,
    score,
    totalQuestions,
    percentage,
    review,
  };
}

/**
 * Returns past quiz attempts for a participant.
 */
export function getQuizHistory(participantId, db = getDb()) {
  const rows = db
    .prepare(
      `SELECT id, participant_id, category_filter, difficulty_filter, score, total_questions, percentage, created_at
       FROM quiz_attempts
       WHERE participant_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 25`
    )
    .all(participantId);

  return rows.map((r) => ({
    id: r.id,
    participantId: r.participant_id,
    categoryFilter: r.category_filter,
    difficultyFilter: r.difficulty_filter,
    score: r.score,
    totalQuestions: r.total_questions,
    percentage: r.percentage,
    createdAt: r.created_at,
  }));
}
