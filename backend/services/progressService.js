import { getDb } from '../database/connection.js';
import { ensureParticipant } from './participantService.js';
import { getParticipantAssessments } from './assessmentService.js';

const ALL_MODULES = [
  { key: 'phishing', title: 'Phishing Awareness & Simulator', coreThreat: true },
  { key: 'digital_arrest', title: 'Digital Arrest Scam Awareness', coreThreat: true },
  { key: 'app_safety', title: 'Educational App Safety Checker', coreThreat: true },
  { key: 'safety_tips', title: 'Cyber Safety Tips', coreThreat: false },
  { key: 'reporting', title: 'Cybercrime Reporting Centre', coreThreat: false },
];

/**
 * Updates or inserts module learning progress for a participant.
 */
export function upsertProgress({ participantId, moduleKey, status, completionPercentage, details = {} }, db = getDb()) {
  const persist = db.transaction(() => {
    ensureParticipant(participantId, 'Anonymous Learner', db);

    db.prepare(
      `INSERT INTO learning_progress (participant_id, module_key, status, completion_percentage, details_json, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(participant_id, module_key) DO UPDATE SET
         status = CASE
           WHEN learning_progress.status = 'completed' THEN 'completed'
           ELSE excluded.status
         END,
         completion_percentage = MAX(learning_progress.completion_percentage, excluded.completion_percentage),
         details_json = excluded.details_json,
         updated_at = datetime('now')`
    ).run(participantId, moduleKey, status, completionPercentage, JSON.stringify(details));
  });

  persist();
  return getParticipantProgress(participantId, db);
}

/**
 * Computes comprehensive dashboard state, real progress, and earned badges from SQLite.
 */
export function getParticipantProgress(participantId, db = getDb()) {
  const progressRows = db
    .prepare(
      `SELECT module_key, status, completion_percentage, details_json, updated_at
       FROM learning_progress
       WHERE participant_id = ?`
    )
    .all(participantId);

  const progressMap = new Map(progressRows.map((row) => [row.module_key, row]));

  const modules = ALL_MODULES.map((mod) => {
    const saved = progressMap.get(mod.key);
    let details = {};
    if (saved?.details_json) {
      try {
        details = JSON.parse(saved.details_json);
      } catch {
        details = {};
      }
    }
    return {
      moduleKey: mod.key,
      title: mod.title,
      coreThreat: mod.coreThreat,
      status: saved?.status || 'not_started',
      completionPercentage: saved?.completion_percentage ?? 0,
      details,
      updatedAt: saved?.updated_at || null,
    };
  });

  const completedModulesCount = modules.filter((m) => m.status === 'completed').length;
  const completedCoreCount = modules.filter((m) => m.coreThreat && m.status === 'completed').length;
  const overallProgressPercentage = Math.round(
    modules.reduce((acc, m) => acc + m.completionPercentage, 0) / modules.length
  );

  // Phishing stats
  const phishingStats = db
    .prepare(
      `SELECT
         COUNT(*) AS totalAttempts,
         COUNT(DISTINCT CASE WHEN is_correct = 1 THEN scenario_id END) AS uniqueCorrectScenarios
       FROM phishing_attempts
       WHERE participant_id = ?`
    )
    .get(participantId);

  // Quiz stats
  const quizRows = db
    .prepare(
      `SELECT id, category_filter, difficulty_filter, score, total_questions, percentage, created_at
       FROM quiz_attempts
       WHERE participant_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(participantId);

  const latestQuiz = quizRows[0] || null;
  const bestQuiz = quizRows.reduce(
    (best, curr) => (!best || curr.percentage > best.percentage ? curr : best),
    null
  );
  const qualifiedHighQuiz = quizRows.some((q) => q.total_questions >= 5 && q.percentage >= 80);

  // Assessment summary
  const assessments = getParticipantAssessments(participantId, db);

  // Recent completed/recorded activities derived strictly from SQLite records
  const recentPhishing = db
    .prepare(
      `SELECT pa.id, ps.title, pa.is_correct, pa.created_at
       FROM phishing_attempts pa
       INNER JOIN phishing_scenarios ps ON ps.id = pa.scenario_id
       WHERE pa.participant_id = ?
       ORDER BY pa.created_at DESC, pa.id DESC
       LIMIT 5`
    )
    .all(participantId)
    .map((row) => ({
      id: `phish-${row.id}`,
      type: 'phishing',
      title: row.title,
      outcome: row.is_correct === 1 ? 'Correctly identified' : 'Reviewed feedback',
      route: '/phishing',
      createdAt: row.created_at,
    }));

  const recentQuizzes = quizRows.slice(0, 5).map((q) => ({
    id: `quiz-${q.id}`,
    type: 'quiz',
    title: `Cyber Quiz (${q.category_filter.replace('_', ' ')})`,
    outcome: `${q.score}/${q.total_questions} (${q.percentage}%)`,
    route: '/quiz',
    createdAt: q.created_at,
  }));

  const recentAssessments = db
    .prepare(
      `SELECT id, assessment_type, score, total_questions, percentage, created_at
       FROM awareness_assessments
       WHERE participant_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 4`
    )
    .all(participantId)
    .map((a) => ({
      id: `assess-${a.id}`,
      type: 'assessment',
      title: a.assessment_type === 'pretest' ? 'Pre-Test Assessment' : 'Post-Test Assessment',
      outcome: `${a.score}/${a.total_questions} (${a.percentage}%)`,
      route: '/assessment',
      createdAt: a.created_at,
    }));

  const recentModuleCompletions = modules
    .filter((m) => m.status === 'completed' && m.updatedAt)
    .map((m) => ({
      id: `mod-${m.moduleKey}`,
      type: 'module',
      title: `${m.title}`,
      outcome: 'Module completed (100%)',
      route:
        m.moduleKey === 'phishing'
          ? '/phishing'
          : m.moduleKey === 'digital_arrest'
          ? '/digital-arrest'
          : m.moduleKey === 'app_safety'
          ? '/app-safety'
          : m.moduleKey === 'safety_tips'
          ? '/safety-tips'
          : '/reporting',
      createdAt: m.updatedAt,
    }));

  const recentActivities = [
    ...recentModuleCompletions,
    ...recentAssessments,
    ...recentQuizzes,
    ...recentPhishing,
  ]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
    .slice(0, 8);

  // Real, non-fabricated Achievement Badges
  const badges = [
    {
      id: 'first_step',
      title: 'First Step',
      description: 'Complete your first learning module.',
      earned: completedModulesCount >= 1,
      requirementText: `${Math.min(completedModulesCount, 1)}/1 module completed`,
    },
    {
      id: 'scam_spotter',
      title: 'Scam Spotter',
      description: 'Correctly identify at least 5 phishing simulator scenarios.',
      earned: (phishingStats?.uniqueCorrectScenarios || 0) >= 5,
      requirementText: `${Math.min(phishingStats?.uniqueCorrectScenarios || 0, 5)}/5 unique scenarios spotted`,
    },
    {
      id: 'cyber_guardian',
      title: 'Cyber Guardian',
      description: 'Complete all 3 core threat awareness modules (Phishing, Digital Arrest, App Safety).',
      earned: completedCoreCount === 3,
      requirementText: `${completedCoreCount}/3 core threat modules completed`,
    },
    {
      id: 'quiz_champion',
      title: 'Quiz Champion',
      description: 'Score 80% or higher on a cybersecurity quiz (5+ questions).',
      earned: qualifiedHighQuiz,
      requirementText: bestQuiz ? `Best score: ${bestQuiz.percentage}%` : 'No quiz taken yet',
    },
    {
      id: 'awareness_advocate',
      title: 'Awareness Advocate',
      description: 'Complete both the Pre-test and Post-test awareness assessments.',
      earned: Boolean(assessments.pretest && assessments.posttest),
      requirementText: `${assessments.pretest ? 1 : 0}/1 Pre-test, ${assessments.posttest ? 1 : 0}/1 Post-test`,
    },
  ];

  return {
    participantId,
    modules,
    completedModulesCount,
    totalModulesCount: modules.length,
    overallProgressPercentage,
    phishingStats: {
      totalAttempts: phishingStats?.totalAttempts || 0,
      uniqueCorrectScenarios: phishingStats?.uniqueCorrectScenarios || 0,
    },
    quizStats: {
      totalAttempts: quizRows.length,
      latestQuiz: latestQuiz
        ? {
            id: latestQuiz.id,
            score: latestQuiz.score,
            totalQuestions: latestQuiz.total_questions,
            percentage: latestQuiz.percentage,
            categoryFilter: latestQuiz.category_filter,
            createdAt: latestQuiz.created_at,
          }
        : null,
      bestPercentage: bestQuiz ? bestQuiz.percentage : null,
    },
    assessments,
    recentActivities,
    badges,
    earnedBadgesCount: badges.filter((b) => b.earned).length,
  };
}
