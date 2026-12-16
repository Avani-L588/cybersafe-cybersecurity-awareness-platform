const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.success) {
      const errMsg = payload?.error?.message || `Request failed with status ${response.status}`;
      throw new ApiError(errMsg, response.status, payload?.error?.code, payload?.error?.details);
    }

    return payload.data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your connection and try again.', 408, 'TIMEOUT');
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      'Unable to reach the CyberSafe server. Ensure the backend API is running.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  getHealth: () => request('/health'),

  // Questions & Quiz
  getQuestions: ({ category = 'all', difficulty = 'all', limit } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (difficulty && difficulty !== 'all') params.set('difficulty', difficulty);
    if (limit) params.set('limit', String(limit));
    const qs = params.toString();
    return request(`/questions${qs ? `?${qs}` : ''}`);
  },
  submitQuiz: (body) => request('/quiz/submit', { method: 'POST', body: JSON.stringify(body) }),
  getQuizHistory: (participantId) => request(`/quiz/history/${encodeURIComponent(participantId)}`),

  // Pre-test & Post-test Assessments
  getAssessmentQuestions: (type) => request(`/assessment/questions/${encodeURIComponent(type)}`),
  submitPretest: (body) => request('/assessment/pretest', { method: 'POST', body: JSON.stringify(body) }),
  submitPosttest: (body) => request('/assessment/posttest', { method: 'POST', body: JSON.stringify(body) }),
  getParticipantAssessments: (participantId) => request(`/assessment/${encodeURIComponent(participantId)}`),
  getAnalyticsOverview: () => request('/analytics/overview'),

  // Learning Progress & Badges
  getProgress: (participantId) => request(`/progress/${encodeURIComponent(participantId)}`),
  upsertProgress: (body) => request('/progress', { method: 'POST', body: JSON.stringify(body) }),

  // Phishing Simulator
  getPhishingScenarios: ({ difficulty = 'all', type = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (difficulty && difficulty !== 'all') params.set('difficulty', difficulty);
    if (type && type !== 'all') params.set('type', type);
    const qs = params.toString();
    return request(`/phishing/scenarios${qs ? `?${qs}` : ''}`);
  },
  submitPhishing: (body) => request('/phishing/submit', { method: 'POST', body: JSON.stringify(body) }),
  getPhishingHistory: (participantId) =>
    request(`/phishing/history/${encodeURIComponent(participantId)}`),

  // Educational App Safety Checker
  getAppSafetyMetadata: () => request('/app-safety/metadata'),
  analyzeAppSafety: (body) => request('/app-safety/analyze', { method: 'POST', body: JSON.stringify(body) }),
};
