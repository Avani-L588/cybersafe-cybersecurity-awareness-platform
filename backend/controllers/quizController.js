import { z } from 'zod';
import { getPublicQuestions, submitQuiz, getQuizHistory } from '../services/quizService.js';

export const participantIdParamSchema = z.object({
  participantId: z.string().trim().min(6).max(80).regex(/^[a-zA-Z0-9_-]+$/),
});

export const questionsQuerySchema = z.object({
  category: z.enum(['all', 'phishing', 'digital_arrest', 'app_safety']).optional(),
  difficulty: z.enum(['all', 'beginner', 'intermediate', 'advanced']).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const submitQuizSchema = z.object({
  participantId: z.string().trim().min(6).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  categoryFilter: z.enum(['all', 'phishing', 'digital_arrest', 'app_safety']).default('all'),
  difficultyFilter: z.enum(['all', 'beginner', 'intermediate', 'advanced']).default('all'),
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        selectedOption: z.enum(['A', 'B', 'C', 'D']),
      })
    )
    .min(1)
    .max(50),
});

export function handleGetQuestions(req, res) {
  const questions = getPublicQuestions(req.validatedQuery || {});
  res.json({
    success: true,
    data: {
      total: questions.length,
      questions,
    },
  });
}

export function handleSubmitQuiz(req, res) {
  const result = submitQuiz(req.validatedBody);
  res.status(201).json({
    success: true,
    data: result,
  });
}

export function handleGetQuizHistory(req, res) {
  const history = getQuizHistory(req.validatedParams.participantId);
  res.json({
    success: true,
    data: {
      participantId: req.validatedParams.participantId,
      history,
    },
  });
}
