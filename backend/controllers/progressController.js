import { z } from 'zod';
import { getParticipantProgress, upsertProgress } from '../services/progressService.js';

export const upsertProgressSchema = z.object({
  participantId: z.string().trim().min(6).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  moduleKey: z.enum(['phishing', 'digital_arrest', 'app_safety', 'safety_tips', 'reporting']),
  status: z.enum(['not_started', 'in_progress', 'completed']),
  completionPercentage: z.number().int().min(0).max(100),
  details: z.record(z.unknown()).optional(),
});

export function handleGetProgress(req, res) {
  const data = getParticipantProgress(req.validatedParams.participantId);
  res.json({
    success: true,
    data,
  });
}

export function handleUpsertProgress(req, res) {
  const data = upsertProgress(req.validatedBody);
  res.status(200).json({
    success: true,
    data,
  });
}
