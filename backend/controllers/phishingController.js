import { z } from 'zod';
import {
  getPhishingScenarios,
  submitPhishingAnswer,
  getPhishingHistory,
} from '../services/phishingService.js';

export const phishingQuerySchema = z.object({
  difficulty: z.enum(['all', 'beginner', 'intermediate', 'advanced']).optional(),
  type: z
    .enum([
      'all',
      'email',
      'sms',
      'banking_alert',
      'delivery',
      'job_offer',
      'government_impersonation',
      'reward',
      'login_alert',
    ])
    .optional(),
});

export const submitPhishingSchema = z.object({
  participantId: z.string().trim().min(6).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  scenarioId: z.number().int().positive(),
  choice: z.enum(['genuine', 'suspicious']),
});

export function handleGetPhishingScenarios(req, res) {
  const scenarios = getPhishingScenarios(req.validatedQuery || {});
  res.json({
    success: true,
    data: {
      total: scenarios.length,
      scenarios,
    },
  });
}

export function handleSubmitPhishing(req, res) {
  const result = submitPhishingAnswer(req.validatedBody);
  res.status(201).json({
    success: true,
    data: result,
  });
}

export function handleGetPhishingHistory(req, res) {
  const attempts = getPhishingHistory(req.validatedParams.participantId);
  res.json({
    success: true,
    data: {
      participantId: req.validatedParams.participantId,
      attempts,
    },
  });
}
