import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Award,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  HelpCircle,
  ClipboardCheck,
  Sparkles,
  Activity,
  MailWarning,
  ShieldAlert,
  Smartphone,
  LifeBuoy,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { ProgressBar } from '../components/ProgressBar';
import { BadgeCard } from '../components/BadgeCard';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { useCyberSafe } from '../context/CyberSafeContext';
import { DAILY_SAFETY_TIPS, UI_LABELS } from '../data/educationalContent';
import { formatTimestamp } from '../utils/date';

const MODULE_ROUTES = {
  phishing: '/phishing',
  digital_arrest: '/digital-arrest',
  app_safety: '/app-safety',
  safety_tips: '/safety-tips',
  reporting: '/reporting',
};

const QUICK_LINKS = [
  { to: '/phishing', label: 'Phishing Lab', icon: MailWarning },
  { to: '/digital-arrest', label: 'Digital Arrest', icon: ShieldAlert },
  { to: '/app-safety', label: 'App Checker', icon: Smartphone },
  { to: '/quiz', label: 'Cyber Quiz', icon: HelpCircle },
  { to: '/assessment', label: 'Pre / Post Test', icon: ClipboardCheck },
  { to: '/reporting', label: 'Report Fraud', icon: LifeBuoy },
];

export function Dashboard() {
  const {
    participantId,
    progress,
    loadingProgress,
    progressError,
    refreshProgress,
    resetAnonymousSession,
    language,
  } = useCyberSafe();

  const labels = UI_LABELS[language] || UI_LABELS.en;
  const dayIndex = new Date().getDate() % DAILY_SAFETY_TIPS.length;
  const tipOfTheDay = DAILY_SAFETY_TIPS[dayIndex];

  const completedModules = progress?.modules?.filter((m) => m.status === 'completed') || [];
  const pendingModules = progress?.modules?.filter((m) => m.status !== 'completed') || [];
  const recentActivities = progress?.recentActivities || [];

  // Derive genuine topic recommendations from pending modules or assessment scores
  const recommendedTopics = [];
  if (!progress?.assessments?.pretest) {
    recommendedTopics.push({
      title: 'Take the 10-Question Pre-Test',
      reason: 'Record your starting awareness score before completing all modules.',
      to: '/assessment',
    });
  }
  for (const mod of pendingModules.slice(0, 2)) {
    recommendedTopics.push({
      title: mod.title,
      reason:
        mod.status === 'in_progress'
          ? `Currently ${mod.completionPercentage}% complete — continue where you left off.`
          : 'Not started yet — recommended next step.',
      to: MODULE_ROUTES[mod.moduleKey] || '/dashboard',
    });
  }
  if (progress?.assessments?.pretest && !progress?.assessments?.posttest) {
    recommendedTopics.push({
      title: 'Complete the Post-Test Assessment',
      reason: 'Compare your post-learning score with your pre-test baseline.',
      to: '/assessment',
    });
  }

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Anonymous Learning Workspace
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
                {labels.dashboardTitle}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 break-all">
                Participant ID: <code className="text-[#22D3EE] font-mono">{participantId}</code>{' '}
                (stored locally in your browser; no personal details required)
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refreshProgress()}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetAnonymousSession}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                New Session ID
              </Button>
            </div>
          </div>

          {progress && (
            <div className="mt-6 bg-white/10 border border-white/15 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-2">
                <span className="font-medium text-slate-200">Overall Awareness Progress</span>
                <span className="font-bold text-[#22D3EE]">
                  {progress.overallProgressPercentage}% ({progress.completedModulesCount}/
                  {progress.totalModulesCount} modules completed)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#22D3EE] rounded-full transition-all duration-300"
                  style={{ width: `${progress.overallProgressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="bg-white border border-slate-200 hover:border-[#2563EB] rounded-xl p-3 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#0F172A] shadow-sm transition-colors"
              >
                <Icon className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {loadingProgress && (
          <LoadingState message="Loading your real progress from CyberSafe database..." />
        )}
        {progressError && <ErrorState message={progressError} onRetry={() => refreshProgress()} />}

        {progress && (
          <>
            {/* Key Metrics Derived Strictly From Stored Records */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Completed Modules"
                value={`${progress.completedModulesCount} / ${progress.totalModulesCount}`}
                subtitle={`${pendingModules.length} module(s) pending`}
                icon={ShieldCheck}
                accent="blue"
              />
              <StatCard
                title="Latest Quiz Score"
                value={
                  progress.quizStats.latestQuiz
                    ? `${progress.quizStats.latestQuiz.percentage}%`
                    : 'Not taken'
                }
                subtitle={
                  progress.quizStats.latestQuiz
                    ? `${progress.quizStats.latestQuiz.score}/${progress.quizStats.latestQuiz.totalQuestions} correct (${progress.quizStats.totalAttempts} attempt${progress.quizStats.totalAttempts === 1 ? '' : 's'})`
                    : 'Try the 30-question quiz'
                }
                icon={HelpCircle}
                accent="indigo"
              />
              <StatCard
                title="Assessment Status"
                value={
                  progress.assessments.individualImprovement !== null
                    ? `${progress.assessments.individualImprovement >= 0 ? '+' : ''}${progress.assessments.individualImprovement} pts`
                    : progress.assessments.pretest
                    ? `Pre: ${progress.assessments.pretest.percentage}%`
                    : 'Pending'
                }
                subtitle={
                  progress.assessments.posttest
                    ? `Pre ${progress.assessments.pretest.percentage}% → Post ${progress.assessments.posttest.percentage}%`
                    : progress.assessments.pretest
                    ? 'Complete modules, then Post-Test'
                    : 'Start with Pre-Test'
                }
                icon={ClipboardCheck}
                accent="emerald"
              />
              <StatCard
                title="Achievements Earned"
                value={`${progress.earnedBadgesCount} / ${progress.badges.length}`}
                subtitle={`${progress.phishingStats.uniqueCorrectScenarios} phishing scenarios spotted`}
                icon={Award}
                accent="amber"
              />
            </div>

            {/* Tip of the Day + Recommended Topics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-5 bg-gradient-to-br from-blue-50 via-white to-cyan-50 border-blue-200">
                <div className="flex items-center gap-2 text-[#2563EB] text-xs font-semibold uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  <span>Cyber Safety Tip of the Day</span>
                </div>
                <p className="mt-3 text-base font-medium text-[#0F172A] leading-relaxed">
                  {tipOfTheDay}
                </p>
                <Link
                  to="/safety-tips"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  Browse all 10 tip categories
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Card>

              <Card className="lg:col-span-7">
                <div className="flex items-center gap-2 text-[#0F172A]">
                  <Sparkles className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  <h2 className="font-heading font-semibold text-lg">Recommended Next Steps</h2>
                </div>
                <div className="mt-4 space-y-3">
                  {recommendedTopics.length > 0 ? (
                    recommendedTopics.map((rec) => (
                      <Link
                        key={rec.title}
                        to={rec.to}
                        className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors"
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#0F172A]">{rec.title}</p>
                          <p className="text-xs text-[#64748B] mt-0.5">{rec.reason}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                      </Link>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                      Great work! You have completed all learning modules and both pre/post
                      assessments. You can still retry the quiz or review scenarios anytime.
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Completed & Pending Modules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <h2 className="font-heading font-semibold text-lg text-[#0F172A] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
                  <span>Pending & In-Progress Modules ({pendingModules.length})</span>
                </h2>
                <div className="mt-4 space-y-4">
                  {pendingModules.length > 0 ? (
                    pendingModules.map((mod) => (
                      <div
                        key={mod.moduleKey}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/60"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Link
                            to={MODULE_ROUTES[mod.moduleKey]}
                            className="font-semibold text-sm sm:text-base text-[#0F172A] hover:text-[#2563EB]"
                          >
                            {mod.title}
                          </Link>
                          <span className="text-xs font-medium capitalize px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                            {mod.status.replace('_', ' ')}
                          </span>
                        </div>
                        <ProgressBar value={mod.completionPercentage} />
                        <Link
                          to={MODULE_ROUTES[mod.moduleKey]}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Open Module <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[#64748B]">All modules are completed!</p>
                  )}
                </div>
              </Card>

              <Card>
                <h2 className="font-heading font-semibold text-lg text-[#0F172A] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                  <span>Completed Modules ({completedModules.length})</span>
                </h2>
                <div className="mt-4 space-y-3">
                  {completedModules.length > 0 ? (
                    completedModules.map((mod) => (
                      <div
                        key={mod.moduleKey}
                        className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-sm sm:text-base text-[#0F172A]">
                            {mod.title}
                          </p>
                          <p className="text-xs text-emerald-700 mt-0.5">100% completed</p>
                        </div>
                        <Link
                          to={MODULE_ROUTES[mod.moduleKey]}
                          className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                        >
                          Review
                        </Link>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-sm text-[#64748B]">
                      No modules completed yet. Start with Phishing Awareness or Digital Arrest!
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Recently Completed Activities */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
                  <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
                    Recently Completed Activities
                  </h2>
                </div>
                <span className="text-xs text-[#64748B]">
                  Live feed from your saved database activity
                </span>
              </div>

              {recentActivities.length === 0 ? (
                <EmptyState
                  title="No recorded activities yet"
                  description="Complete a phishing scenario, digital arrest exercise, app safety check, quiz, or assessment to see your activity log here."
                  action={
                    <Link
                      to="/phishing"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8]"
                    >
                      Start First Activity
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentActivities.map((act) => (
                    <div
                      key={act.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div>
                        <Link
                          to={act.route}
                          className="font-medium text-sm text-[#0F172A] hover:text-[#2563EB]"
                        >
                          {act.title}
                        </Link>
                        <p className="text-xs text-[#64748B]">
                          {formatTimestamp(act.createdAt)}
                        </p>
                      </div>
                      <span className="inline-flex self-start sm:self-auto items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB]">
                        {act.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Achievements Section */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
                    Learning Achievements
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B]">
                    Badges unlock automatically from your genuine completed activities.
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                  {progress.earnedBadgesCount} of {progress.badges.length} unlocked
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {progress.badges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
