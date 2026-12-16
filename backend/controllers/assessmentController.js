import { z } from 'zod';
import {
  getAssessmentQuestions,
  submitAssessment,
  getParticipantAssessments,
  getAnalyticsOverview,
} from '../services/assessmentService.js';

export const assessmentTypeParamSchema = z.object({
  type: z.enum(['pretest', 'posttest']),
});

export const submitAssessmentSchema = z.object({
  participantId: z.string().trim().min(6).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        selectedOption: z.enum(['A', 'B', 'C', 'D']),
      })
    )
    .min(1)
    .max(20),
});

export function handleGetAssessmentQuestions(req, res) {
  const { type } = req.validatedParams;
  const questions = getAssessmentQuestions(type);
  res.json({
    success: true,
    data: {
      assessmentType: type,
      total: questions.length,
      questions,
    },
  });
}

export function handleSubmitPretest(req, res) {
  const result = submitAssessment({
    ...req.validatedBody,
    assessmentType: 'pretest',
  });
  res.status(201).json({
    success: true,
    data: result,
  });
}

export function handleSubmitPosttest(req, res) {
  const result = submitAssessment({
    ...req.validatedBody,
    assessmentType: 'posttest',
  });
  res.status(201).json({
    success: true,
    data: result,
  });
}

export function handleGetParticipantAssessments(req, res) {
  const data = getParticipantAssessments(req.validatedParams.participantId);
  res.json({
    success: true,
    data,
  });
}

export function handleGetAnalyticsOverview(_req, res) {
  const data = getAnalyticsOverview();
  res.json({
    success: true,
    data,
  });
}
