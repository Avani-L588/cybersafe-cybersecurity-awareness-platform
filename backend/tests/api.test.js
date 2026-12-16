import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const { createApp } = await import('../app.js');
const { seedDatabase } = await import('../database/init.js');
const { closeDb } = await import('../database/connection.js');
const { getDb } = await import('../database/connection.js');

let app;

beforeAll(() => {
  seedDatabase();
  app = createApp();
});

afterAll(() => {
  closeDb();
});

describe('CyberSafe Backend REST API', () => {
  it('GET /api/health returns service status and seeded count', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.seededQuestions).toBe(30);
  });

  it('GET /api/questions returns 30 questions without exposing correct answers or explanations', async () => {
    const res = await request(app).get('/api/questions');
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(30);
    for (const q of res.body.data.questions) {
      expect(q).not.toHaveProperty('correctOption');
      expect(q).not.toHaveProperty('correct_option');
      expect(q).not.toHaveProperty('explanation');
      expect(q.options).toHaveProperty('A');
      expect(q.options).toHaveProperty('D');
    }
  });

  it('GET /api/questions filters by category and difficulty', async () => {
    const res = await request(app).get('/api/questions?category=phishing&difficulty=beginner');
    expect(res.status).toBe(200);
    expect(res.body.data.questions.length).toBeGreaterThan(0);
    expect(res.body.data.questions.every((q) => q.category === 'phishing' && q.difficulty === 'beginner')).toBe(true);
  });

  it('POST /api/quiz/submit calculates score accurately, persists history, and rejects invalid requests', async () => {
    const invalidRes = await request(app).post('/api/quiz/submit').send({ participantId: 'ab', answers: [] });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);

    const db = getDb();
    const firstFive = db.prepare('SELECT id, correct_option FROM questions ORDER BY id ASC LIMIT 5').all();

    const answers = firstFive.map((q, idx) => ({
      questionId: q.id,
      selectedOption: idx < 4 ? q.correct_option : q.correct_option === 'A' ? 'B' : 'A',
    }));

    const submitRes = await request(app).post('/api/quiz/submit').send({
      participantId: 'learner_quiz_01',
      categoryFilter: 'all',
      difficultyFilter: 'all',
      answers,
    });

    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.score).toBe(4);
    expect(submitRes.body.data.totalQuestions).toBe(5);
    expect(submitRes.body.data.percentage).toBe(80);
    expect(submitRes.body.data.review[0]).toHaveProperty('explanation');

    const historyRes = await request(app).get('/api/quiz/history/learner_quiz_01');
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.history).toHaveLength(1);
    expect(historyRes.body.data.history[0].percentage).toBe(80);
  });

  it('Phishing simulator hides verdicts initially, scores answers, and persists progress', async () => {
    const listRes = await request(app).get('/api/phishing/scenarios');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.total).toBe(12);
    expect(listRes.body.data.scenarios[0]).not.toHaveProperty('isPhishing');
    expect(listRes.body.data.scenarios[0]).not.toHaveProperty('redFlags');

    const firstId = listRes.body.data.scenarios[0].id;
    const submitRes = await request(app).post('/api/phishing/submit').send({
      participantId: 'learner_phish_01',
      scenarioId: firstId,
      choice: 'suspicious',
    });

    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.isCorrect).toBe(true);
    expect(submitRes.body.data.redFlags.length).toBeGreaterThan(0);
    expect(submitRes.body.data.safeAction).toBeTruthy();

    const progressRes = await request(app).get('/api/progress/learner_phish_01');
    expect(progressRes.status).toBe(200);
    const phishingMod = progressRes.body.data.modules.find((m) => m.moduleKey === 'phishing');
    expect(phishingMod.status).toBe('in_progress');
    expect(phishingMod.completionPercentage).toBeGreaterThan(0);
    expect(progressRes.body.data.recentActivities.length).toBeGreaterThan(0);

    const phishHistoryRes = await request(app).get('/api/phishing/history/learner_phish_01');
    expect(phishHistoryRes.status).toBe(200);
    expect(phishHistoryRes.body.data.attempts).toHaveLength(1);
    expect(phishHistoryRes.body.data.attempts[0].scenarioId).toBe(firstId);
    expect(phishHistoryRes.body.data.attempts[0].isCorrect).toBe(true);
  });

  it('rejects disallowed CORS origins with HTTP 403', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://malicious.example');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CORS_FORBIDDEN');
  });

  it('App Safety Analyzer applies context-sensitive rules and combination warnings', async () => {
    const safeNav = await request(app).post('/api/app-safety/analyze').send({
      category: 'navigation',
      permissions: ['location'],
    });
    expect(safeNav.status).toBe(200);
    expect(safeNav.body.data.concernLevel).toBe('Lower concern');

    const riskyCalc = await request(app).post('/api/app-safety/analyze').send({
      category: 'calculator',
      permissions: ['sms', 'notification_access', 'contacts'],
    });
    expect(riskyCalc.status).toBe(200);
    expect(riskyCalc.body.data.concernLevel).toBe('Higher concern');
    expect(riskyCalc.body.data.combinationWarnings.some((w) => w.id === 'otp_interception_risk')).toBe(true);
    expect(riskyCalc.body.data.disclaimer).toContain('Permissions alone cannot prove');
  });

  it('Pre-test, Post-test, and Analytics calculate real percentage-point improvement', async () => {
    const db = getDb();
    const preQuestions = db
      .prepare("SELECT id, correct_option FROM questions WHERE assessment_group = 'pretest' ORDER BY id ASC")
      .all();
    const postQuestions = db
      .prepare("SELECT id, correct_option FROM questions WHERE assessment_group = 'posttest' ORDER BY id ASC")
      .all();

    expect(preQuestions).toHaveLength(10);
    expect(postQuestions).toHaveLength(10);

    // 4/10 = 40% pretest
    const preAnswers = preQuestions.map((q, i) => ({
      questionId: q.id,
      selectedOption: i < 4 ? q.correct_option : q.correct_option === 'A' ? 'B' : 'A',
    }));

    const preRes = await request(app).post('/api/assessment/pretest').send({
      participantId: 'learner_assess_01',
      answers: preAnswers,
    });
    expect(preRes.status).toBe(201);
    expect(preRes.body.data.percentage).toBe(40);

    // 8/10 = 80% posttest
    const postAnswers = postQuestions.map((q, i) => ({
      questionId: q.id,
      selectedOption: i < 8 ? q.correct_option : q.correct_option === 'A' ? 'B' : 'A',
    }));

    const postRes = await request(app).post('/api/assessment/posttest').send({
      participantId: 'learner_assess_01',
      answers: postAnswers,
    });
    expect(postRes.status).toBe(201);
    expect(postRes.body.data.percentage).toBe(80);

    const participantAssess = await request(app).get('/api/assessment/learner_assess_01');
    expect(participantAssess.status).toBe(200);
    expect(participantAssess.body.data.individualImprovement).toBe(40);

    const overviewRes = await request(app).get('/api/analytics/overview');
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.data.matchedParticipantsCount).toBe(1);
    expect(overviewRes.body.data.averagePretestPercentage).toBe(40);
    expect(overviewRes.body.data.averagePosttestPercentage).toBe(80);
    expect(overviewRes.body.data.averageImprovement).toBe(40);
    expect(overviewRes.body.data.targetMet).toBe(true);
  });

  it('POST /api/progress unlocks real badges when conditions are met', async () => {
    const pid = 'learner_badge_01';
    for (const moduleKey of ['phishing', 'digital_arrest', 'app_safety']) {
      await request(app).post('/api/progress').send({
        participantId: pid,
        moduleKey,
        status: 'completed',
        completionPercentage: 100,
      });
    }

    const progressRes = await request(app).get(`/api/progress/${pid}`);
    expect(progressRes.status).toBe(200);
    const firstStep = progressRes.body.data.badges.find((b) => b.id === 'first_step');
    const guardian = progressRes.body.data.badges.find((b) => b.id === 'cyber_guardian');
    expect(firstStep.earned).toBe(true);
    expect(guardian.earned).toBe(true);
  });
});
