import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CyberSafeProvider } from '../context/CyberSafeContext';
import { AppRoutes } from '../App';
import { api } from '../services/api';

vi.mock('../services/api', () => ({
  api: {
    getHealth: vi.fn(),
    getProgress: vi.fn(),
    upsertProgress: vi.fn(),
    getQuestions: vi.fn(),
    submitQuiz: vi.fn(),
    getQuizHistory: vi.fn(),
    getPhishingScenarios: vi.fn(),
    submitPhishing: vi.fn(),
    getPhishingHistory: vi.fn(),
    getAppSafetyMetadata: vi.fn(),
    analyzeAppSafety: vi.fn(),
    getParticipantAssessments: vi.fn(),
    getAnalyticsOverview: vi.fn(),
    getAssessmentQuestions: vi.fn(),
    submitPretest: vi.fn(),
    submitPosttest: vi.fn(),
  },
}));

const MOCK_PROGRESS = {
  participantId: 'cs_test_user01',
  modules: [
    { moduleKey: 'phishing', title: 'Phishing Awareness & Simulator', coreThreat: true, status: 'not_started', completionPercentage: 0 },
    { moduleKey: 'digital_arrest', title: 'Digital Arrest Scam Awareness', coreThreat: true, status: 'not_started', completionPercentage: 0 },
    { moduleKey: 'app_safety', title: 'Educational App Safety Checker', coreThreat: true, status: 'not_started', completionPercentage: 0 },
    { moduleKey: 'safety_tips', title: 'Cyber Safety Tips', coreThreat: false, status: 'not_started', completionPercentage: 0 },
    { moduleKey: 'reporting', title: 'Cybercrime Reporting Centre', coreThreat: false, status: 'not_started', completionPercentage: 0 },
  ],
  completedModulesCount: 0,
  totalModulesCount: 5,
  overallProgressPercentage: 0,
  phishingStats: { totalAttempts: 0, uniqueCorrectScenarios: 0 },
  quizStats: { totalAttempts: 0, latestQuiz: null, bestPercentage: null },
  assessments: { pretest: null, posttest: null, individualImprovement: null },
  badges: [
    { id: 'first_step', title: 'First Step', description: 'Complete your first learning module.', earned: false, requirementText: '0/1 module completed' },
  ],
  recentActivities: [
    {
      id: 'quiz-1',
      type: 'quiz',
      title: 'Cyber Quiz (all)',
      outcome: '4/5 (80%)',
      route: '/quiz',
      createdAt: '2026-12-16 12:00:00',
    },
  ],
  earnedBadgesCount: 0,
};

function renderAt(route = '/') {
  return render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <CyberSafeProvider>
        <AppRoutes />
      </CyberSafeProvider>
    </MemoryRouter>
  );
}

describe('CyberSafe Frontend Application', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getProgress.mockResolvedValue(MOCK_PROGRESS);
    api.upsertProgress.mockResolvedValue(MOCK_PROGRESS);
    api.getAnalyticsOverview.mockResolvedValue({
      totalParticipantsWithAssessments: 0,
      totalCompletedAssessments: 0,
      matchedParticipantsCount: 0,
      averagePretestPercentage: null,
      averagePosttestPercentage: null,
      averageImprovement: null,
      targetImprovement: 20,
      targetMet: false,
      categoryComparison: [],
      participantComparisons: [],
      methodology: 'Improvement = Post-test % - Pre-test %',
    });
    api.getPhishingHistory.mockResolvedValue({ attempts: [] });
  });

  it('renders Home page hero, CTAs, and primary navigation', async () => {
    renderAt('/');
    expect(await screen.findByText(/Think Before You Click\. Stay CyberSafe\./i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /START LEARNING/i })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: /Phishing Awareness/i })).toBeInTheDocument();
  });

  it('renders Reporting Centre with verified 1930 helpline and cybercrime.gov.in link', async () => {
    renderAt('/reporting');
    expect(await screen.findByRole('heading', { name: /Dial 1930/i })).toBeInTheDocument();
    const portalLink = screen.getByRole('link', { name: /Open Official Portal/i });
    expect(portalLink).toHaveAttribute('href', 'https://cybercrime.gov.in/');
    expect(portalLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('allows interactive choice feedback in Digital Arrest simulator', async () => {
    const user = userEvent.setup();
    renderAt('/digital-arrest');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Digital Arrest Scam Awareness/i })
    ).toBeInTheDocument();

    const safeChoice = await screen.findByText(/Disconnect the video call immediately/i);
    await user.click(safeChoice);

    expect(await screen.findByText(/Safe Response!/i)).toBeInTheDocument();
    expect(api.upsertProgress).toHaveBeenCalled();
  });

  it('evaluates a phishing scenario in the Phishing Simulator', async () => {
    const user = userEvent.setup();
    api.getPhishingScenarios.mockResolvedValue({
      total: 1,
      scenarios: [
        {
          id: 1,
          title: 'Urgent Bank KYC Suspension SMS',
          scenarioType: 'sms',
          difficulty: 'beginner',
          senderName: 'VM-BANKALERT',
          senderAddress: '+91-98XXX-00112',
          subject: 'SMS Alert',
          messageBody: 'Your Bank KYC is expired today.',
          displayedLink: 'http://kyc-update-bankverify.example/login',
        },
      ],
    });
    api.submitPhishing.mockResolvedValue({
      scenarioId: 1,
      userChoice: 'suspicious',
      expectedChoice: 'suspicious',
      isCorrect: true,
      isPhishing: true,
      actualDestination: 'http://kyc-update-bankverify.example/login',
      redFlags: ['Uses an unofficial lookalike domain.'],
      highlightedPhrases: [{ phrase: 'KYC is expired today', reason: 'Urgency tactic.' }],
      explanation: 'Classic KYC smishing trap.',
      safeAction: 'Open your official bank app directly.',
    });

    renderAt('/phishing');
    expect(await screen.findByText(/Urgent Bank KYC Suspension SMS/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Suspicious \/ Phishing/i }));
    expect(await screen.findByText(/Correct Assessment!/i)).toBeInTheDocument();
    expect(screen.getByText(/Classic KYC smishing trap\./i)).toBeInTheDocument();
  });

  it('filters Cyber Safety Tips by category', async () => {
    const user = userEvent.setup();
    renderAt('/safety-tips');
    expect(await screen.findByText(/Cyber Safety Tips Library/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'UPI safety' }));
    expect(screen.getByText(/UPI PIN Is Only For Sending Money/i)).toBeInTheDocument();
    expect(screen.queryByText(/Avoid Banking on Unsecured Public Wi-Fi/i)).not.toBeInTheDocument();
  });

  it('completes a Quiz flow with confirmation and displays score and explanations', async () => {
    const user = userEvent.setup();
    api.getQuestions.mockResolvedValue({
      total: 1,
      questions: [
        {
          id: 1,
          category: 'phishing',
          difficulty: 'beginner',
          questionText: 'Sample phishing check question?',
          options: {
            A: 'Click unknown link',
            B: 'Verify in official app',
            C: 'Share OTP',
            D: 'Reply with PIN',
          },
        },
      ],
    });
    api.getQuizHistory.mockResolvedValue({ history: [] });
    api.submitQuiz.mockResolvedValue({
      attemptId: 10,
      score: 1,
      totalQuestions: 1,
      percentage: 100,
      review: [
        {
          questionId: 1,
          questionText: 'Sample phishing check question?',
          selectedOption: 'B',
          correctOption: 'B',
          isCorrect: true,
          explanation: 'Official apps are safe to check directly.',
        },
      ],
    });

    renderAt('/quiz');
    expect(await screen.findByText(/Sample phishing check question\?/i)).toBeInTheDocument();

    await user.click(screen.getByText(/Verify in official app/i));
    await user.click(screen.getByRole('button', { name: /Submit Quiz \(1\/1\)/i }));
    await user.click(await screen.findByRole('button', { name: /Confirm & Submit/i }));

    expect(await screen.findByText(/Cybersecurity Quiz Completed/i)).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText(/Official apps are safe to check directly\./i)).toBeInTheDocument();
  });

  it('runs App Safety permission analysis and shows concern level', async () => {
    const user = userEvent.setup();
    api.getAppSafetyMetadata.mockResolvedValue({
      categories: [{ key: 'calculator', label: 'Calculator / Basic Utility', note: 'Needs zero permissions.' }],
      permissions: [{ key: 'sms', label: 'SMS', sensitivity: 'critical', summary: 'Reads OTPs.' }],
    });
    api.analyzeAppSafety.mockResolvedValue({
      category: { key: 'calculator', label: 'Calculator / Basic Utility', note: 'Needs zero permissions.' },
      selectedCount: 1,
      riskScore: 9,
      concernLevel: 'Moderate concern',
      concernSummary: 'SMS is unexpected for a calculator.',
      combinationWarnings: [],
      permissionBreakdown: [
        {
          key: 'sms',
          label: 'SMS',
          contextFit: 'unexpected',
          contextReason: 'Unexpected for Calculator.',
          saferAlternative: 'Deny SMS access.',
        },
      ],
      recommendations: ['Deny SMS access.'],
      disclaimer: 'Educational Assessment Only.',
    });

    renderAt('/app-safety');
    const smsCheckbox = await screen.findByLabelText(/SMS/i);
    await user.click(smsCheckbox);
    await user.click(screen.getByRole('button', { name: /Analyze Permission Risk/i }));

    expect(await screen.findByText('Moderate concern')).toBeInTheDocument();
    expect(screen.getByText(/SMS is unexpected for a calculator\./i)).toBeInTheDocument();
  });

  it('renders Dashboard with Recent Activities, Progress, and Achievements', async () => {
    renderAt('/dashboard');
    expect(await screen.findByText(/Your CyberSafe Learning Dashboard/i)).toBeInTheDocument();
    expect(await screen.findByText(/Recently Completed Activities/i)).toBeInTheDocument();
    expect(screen.getByText(/Cyber Quiz \(all\)/i)).toBeInTheDocument();
    expect(screen.getByText(/4\/5 \(80%\)/i)).toBeInTheDocument();
  });

  it('renders Pre-Test & Post-Test Assessment Analytics overview', async () => {
    api.getParticipantAssessments.mockResolvedValue({
      participantId: 'cs_test_user01',
      pretest: { score: 4, totalQuestions: 10, percentage: 40, createdAt: '2026-12-16 10:00:00' },
      posttest: { score: 8, totalQuestions: 10, percentage: 80, createdAt: '2026-12-16 11:00:00' },
      individualImprovement: 40,
      categoryImprovement: {
        phishing: { pretestPercentage: 50, posttestPercentage: 100, improvement: 50 },
      },
    });

    renderAt('/assessment');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Pre-Test & Post-Test Assessment Analytics/i })
    ).toBeInTheDocument();
    expect(await screen.findByText('+40 pts')).toBeInTheDocument();
  });
});
