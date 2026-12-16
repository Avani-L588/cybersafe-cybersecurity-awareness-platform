import { z } from 'zod';
import { analyzeAppPermissions, APP_CATEGORY_RULES, PERMISSION_DEFINITIONS } from '../services/appSafetyService.js';

export const appSafetyAnalyzeSchema = z.object({
  category: z.enum([
    'calculator',
    'social_media',
    'navigation',
    'messaging',
    'shopping',
    'education',
    'entertainment',
  ]),
  permissions: z
    .array(
      z.enum([
        'camera',
        'microphone',
        'location',
        'contacts',
        'sms',
        'phone_access',
        'storage_photos',
        'accessibility_services',
        'notification_access',
        'background_activity',
      ])
    )
    .max(10),
});

export function handleGetAppSafetyMetadata(_req, res) {
  res.json({
    success: true,
    data: {
      categories: Object.values(APP_CATEGORY_RULES).map((c) => ({
        key: c.key,
        label: c.label,
        note: c.note,
      })),
      permissions: Object.values(PERMISSION_DEFINITIONS).map((p) => ({
        key: p.key,
        label: p.label,
        sensitivity: p.sensitivity,
        summary: p.summary,
      })),
    },
  });
}

export function handleAnalyzeAppSafety(req, res) {
  const analysis = analyzeAppPermissions(req.validatedBody);
  res.json({
    success: true,
    data: analysis,
  });
}
