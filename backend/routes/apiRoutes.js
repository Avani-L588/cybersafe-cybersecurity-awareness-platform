import { Router } from 'express';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  handleGetQuestions,
  handleSubmitQuiz,
  handleGetQuizHistory,
  participantIdParamSchema,
  questionsQuerySchema,
  submitQuizSchema,
} from '../controllers/quizController.js';
import {
  handleGetAssessmentQuestions,
  handleSubmitPretest,
  handleSubmitPosttest,
  handleGetParticipantAssessments,
  handleGetAnalyticsOverview,
  assessmentTypeParamSchema,
  submitAssessmentSchema,
} from '../controllers/assessmentController.js';
import {
  handleGetPhishingScenarios,
  handleSubmitPhishing,
  handleGetPhishingHistory,
  phishingQuerySchema,
  submitPhishingSchema,
} from '../controllers/phishingController.js';
import {
  handleAnalyzeAppSafety,
  handleGetAppSafetyMetadata,
  appSafetyAnalyzeSchema,
} from '../controllers/appSafetyController.js';
import {
  handleGetProgress,
  handleUpsertProgress,
  upsertProgressSchema,
} from '../controllers/progressController.js';
import { getDb } from '../database/connection.js';

const router = Router();

router.get('/health', (_req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS questions FROM questions').get();
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'cybersafe-api',
      seededQuestions: row.questions,
      timestamp: new Date().toISOString(),
    },
  });
});

// Quiz endpoints
router.get('/questions', validateQuery(questionsQuerySchema), handleGetQuestions);
router.post('/quiz/submit', validateBody(submitQuizSchema), handleSubmitQuiz);
router.get('/quiz/history/:participantId', validateParams(participantIdParamSchema), handleGetQuizHistory);

// Pre-test & Post-test assessment endpoints
router.get(
  '/assessment/questions/:type',
  validateParams(assessmentTypeParamSchema),
  handleGetAssessmentQuestions
);
router.post('/assessment/pretest', validateBody(submitAssessmentSchema), handleSubmitPretest);
router.post('/assessment/posttest', validateBody(submitAssessmentSchema), handleSubmitPosttest);
router.get(
  '/assessment/:participantId',
  validateParams(participantIdParamSchema),
  handleGetParticipantAssessments
);
router.get('/analytics/overview', handleGetAnalyticsOverview);

// Learning progress & badges
router.get('/progress/:participantId', validateParams(participantIdParamSchema), handleGetProgress);
router.post('/progress', validateBody(upsertProgressSchema), handleUpsertProgress);

// App safety permission analyzer
router.get('/app-safety/metadata', handleGetAppSafetyMetadata);
router.post('/app-safety/analyze', validateBody(appSafetyAnalyzeSchema), handleAnalyzeAppSafety);

// Phishing simulator
router.get('/phishing/scenarios', validateQuery(phishingQuerySchema), handleGetPhishingScenarios);
router.post('/phishing/submit', validateBody(submitPhishingSchema), handleSubmitPhishing);
router.get(
  '/phishing/history/:participantId',
  validateParams(participantIdParamSchema),
  handleGetPhishingHistory
);

export default router;
