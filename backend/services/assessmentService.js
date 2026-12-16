import { getDb } from '../database/connection.js';
import { AppError } from '../middleware/errorHandler.js';
import { ensureParticipant } from './participantService.js';

const CATEGORIES = ['phishing', 'digital_arrest', 'app_safety'];

/**
 * Returns the 10-question assessment set (pretest or posttest) without revealing correct answers.
 */
export function getAssessmentQuestions(assessmentType, db = getDb()) {
  const rows = db
    .prepare(
      `SELECT id, category, difficulty, question_text, option_a, option_b, option_c, option_d
       FROM questions
       WHERE assessment_group = ?
       ORDER BY id ASC`
    )
    .all(assessmentType);

  return rows.map((row) => ({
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
 * Evaluates and persists a pretest or posttest assessment with category-wise breakdowns.
 */
export function submitAssessment({ participantId, assessmentType, answers }, db = getDb()) {
  const expectedQuestions = db
    .prepare(
      `SELECT id, category, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation
       FROM questions
       WHERE assessment_group = ?
       ORDER BY id ASC`
    )
    .all(assessmentType);

  if (expectedQuestions.length === 0) {
    throw new AppError(`No questions configured for ${assessmentType}.`, 500, 'ASSESSMENT_NOT_CONFIGURED');
  }

  const expectedMap = new Map(expectedQuestions.map((q) => [q.id, q]));
  const seenIds = new Set();

  for (const ans of answers) {
    if (!expectedMap.has(ans.questionId)) {
      throw new AppError(
        `Question ${ans.questionId} does not belong to the ${assessmentType} question set.`,
        400,
        'INVALID_ASSESSMENT_QUESTION'
      );
    }
    if (seenIds.has(ans.questionId)) {
      throw new AppError('Duplicate question IDs in assessment submission.', 400, 'DUPLICATE_ANSWERS');
    }
    seenIds.add(ans.questionId);
  }

  if (seenIds.size !== expectedQuestions.length) {
    throw new AppError(
      `All ${expectedQuestions.length} ${assessmentType} questions must be answered.`,
      400,
      'INCOMPLETE_ASSESSMENT'
    );
  }

  const categoryTotals = {};
  for (const cat of CATEGORIES) {
    categoryTotals[cat] = { correct: 0, total: 0, percentage: 0 };
  }

  let score = 0;
  const review = answers.map((ans) => {
    const q = expectedMap.get(ans.questionId);
    const isCorrect = q.correct_option === ans.selectedOption;
    if (isCorrect) score += 1;

    categoryTotals[q.category].total += 1;
    if (isCorrect) categoryTotals[q.category].correct += 1;

    return {
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      questionText: q.question_text,
      selectedOption: ans.selectedOption,
      correctOption: q.correct_option,
      isCorrect,
      explanation: q.explanation,
    };
  });

  for (const cat of CATEGORIES) {
    const item = categoryTotals[cat];
    item.percentage = item.total > 0 ? Math.round((item.correct / item.total) * 1000) / 10 : 0;
  }

  const totalQuestions = expectedQuestions.length;
  const percentage = Math.round((score / totalQuestions) * 1000) / 10;

  const persist = db.transaction(() => {
    ensureParticipant(participantId, 'Anonymous Learner', db);

    const info = db
      .prepare(
        `INSERT INTO awareness_assessments (
          participant_id, assessment_type, score, total_questions, percentage, category_scores_json, answers_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        participantId,
        assessmentType,
        score,
        totalQuestions,
        percentage,
        JSON.stringify(categoryTotals),
        JSON.stringify(answers)
      );

    return info.lastInsertRowid;
  });

  const assessmentId = persist();

  return {
    assessmentId,
    participantId,
    assessmentType,
    score,
    totalQuestions,
    percentage,
    categoryScores: categoryTotals,
    review,
  };
}

/**
 * Fetches a participant's pretest and posttest records plus individual improvement.
 */
export function getParticipantAssessments(participantId, db = getDb()) {
  const rows = db
    .prepare(
      `SELECT id, participant_id, assessment_type, score, total_questions, percentage, category_scores_json, created_at
       FROM awareness_assessments
       WHERE participant_id = ?
       ORDER BY created_at ASC, id ASC`
    )
    .all(participantId);

  const pretests = rows.filter((r) => r.assessment_type === 'pretest').map(formatAssessmentRow);
  const posttests = rows.filter((r) => r.assessment_type === 'posttest').map(formatAssessmentRow);

  const baselinePretest = pretests[0] || null;
  const latestPosttest = posttests.length > 0 ? posttests[posttests.length - 1] : null;

  let individualImprovement = null;
  let categoryImprovement = null;

  if (baselinePretest && latestPosttest) {
    individualImprovement = Math.round((latestPosttest.percentage - baselinePretest.percentage) * 10) / 10;
    categoryImprovement = {};
    for (const cat of CATEGORIES) {
      const prePct = baselinePretest.categoryScores?.[cat]?.percentage ?? 0;
      const postPct = latestPosttest.categoryScores?.[cat]?.percentage ?? 0;
      categoryImprovement[cat] = {
        pretestPercentage: prePct,
        posttestPercentage: postPct,
        improvement: Math.round((postPct - prePct) * 10) / 10,
      };
    }
  }

  return {
    participantId,
    pretest: baselinePretest,
    posttest: latestPosttest,
    pretestAttempts: pretests.length,
    posttestAttempts: posttests.length,
    individualImprovement,
    categoryImprovement,
  };
}

/**
 * Computes genuine cross-participant pre-test vs post-test analytics from SQLite.
 */
export function getAnalyticsOverview(db = getDb()) {
  const allAssessments = db
    .prepare(
      `SELECT id, participant_id, assessment_type, score, total_questions, percentage, category_scores_json, created_at
       FROM awareness_assessments
       ORDER BY created_at ASC, id ASC`
    )
    .all();

  const totalPretests = allAssessments.filter((r) => r.assessment_type === 'pretest').length;
  const totalPosttests = allAssessments.filter((r) => r.assessment_type === 'posttest').length;

  // Group by participant: first pretest + latest posttest for matched comparison
  const byParticipant = new Map();
  for (const row of allAssessments) {
    if (!byParticipant.has(row.participant_id)) {
      byParticipant.set(row.participant_id, { pretests: [], posttests: [] });
    }
    const bucket = byParticipant.get(row.participant_id);
    if (row.assessment_type === 'pretest') {
      bucket.pretests.push(formatAssessmentRow(row));
    } else {
      bucket.posttests.push(formatAssessmentRow(row));
    }
  }

  const matched = [];
  for (const [participantId, bucket] of byParticipant.entries()) {
    if (bucket.pretests.length > 0 && bucket.posttests.length > 0) {
      const pre = bucket.pretests[0];
      const post = bucket.posttests[bucket.posttests.length - 1];
      matched.push({
        participantId,
        shortId: participantId.slice(0, 8),
        pretestPercentage: pre.percentage,
        posttestPercentage: post.percentage,
        improvement: Math.round((post.percentage - pre.percentage) * 10) / 10,
        preCategoryScores: pre.categoryScores,
        postCategoryScores: post.categoryScores,
      });
    }
  }

  const matchedCount = matched.length;
  let averagePretest = null;
  let averagePosttest = null;
  let averageImprovement = null;
  const categoryComparison = [];

  if (matchedCount > 0) {
    const sumPre = matched.reduce((acc, m) => acc + m.pretestPercentage, 0);
    const sumPost = matched.reduce((acc, m) => acc + m.posttestPercentage, 0);
    averagePretest = Math.round((sumPre / matchedCount) * 10) / 10;
    averagePosttest = Math.round((sumPost / matchedCount) * 10) / 10;
    averageImprovement = Math.round((averagePosttest - averagePretest) * 10) / 10;

    for (const cat of CATEGORIES) {
      const catPreSum = matched.reduce((acc, m) => acc + (m.preCategoryScores?.[cat]?.percentage ?? 0), 0);
      const catPostSum = matched.reduce((acc, m) => acc + (m.postCategoryScores?.[cat]?.percentage ?? 0), 0);
      const catPreAvg = Math.round((catPreSum / matchedCount) * 10) / 10;
      const catPostAvg = Math.round((catPostSum / matchedCount) * 10) / 10;
      categoryComparison.push({
        category: cat,
        pretestAverage: catPreAvg,
        posttestAverage: catPostAvg,
        improvement: Math.round((catPostAvg - catPreAvg) * 10) / 10,
      });
    }
  } else {
    for (const cat of CATEGORIES) {
      categoryComparison.push({
        category: cat,
        pretestAverage: null,
        posttestAverage: null,
        improvement: null,
      });
    }
  }

  const quizStats = db
    .prepare('SELECT COUNT(*) AS attempts, AVG(percentage) AS avgPct FROM quiz_attempts')
    .get();

  return {
    totalParticipantsWithAssessments: byParticipant.size,
    totalPretests,
    totalPosttests,
    totalCompletedAssessments: totalPretests + totalPosttests,
    matchedParticipantsCount: matchedCount,
    averagePretestPercentage: averagePretest,
    averagePosttestPercentage: averagePosttest,
    averageImprovement,
    targetImprovement: 20,
    targetMet: averageImprovement !== null ? averageImprovement >= 20 : false,
    categoryComparison,
    participantComparisons: matched.map((m) => ({
      shortId: m.shortId,
      pretestPercentage: m.pretestPercentage,
      posttestPercentage: m.posttestPercentage,
      improvement: m.improvement,
    })),
    totalQuizAttempts: quizStats.attempts,
    averageQuizPercentage: quizStats.avgPct !== null ? Math.round(quizStats.avgPct * 10) / 10 : null,
    methodology:
      'Improvement is calculated as (Post-test percentage − Pre-test percentage) for each participant who completed both assessments. Average improvement is the arithmetic mean across all matched participants.',
  };
}

function formatAssessmentRow(row) {
  let categoryScores = {};
  try {
    categoryScores = JSON.parse(row.category_scores_json);
  } catch {
    categoryScores = {};
  }

  return {
    id: row.id,
    participantId: row.participant_id,
    assessmentType: row.assessment_type,
    score: row.score,
    totalQuestions: row.total_questions,
    percentage: row.percentage,
    categoryScores,
    createdAt: row.created_at,
  };
}
