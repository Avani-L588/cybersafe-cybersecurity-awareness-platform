import React, { useCallback, useEffect, useState } from 'react';
import {
  ClipboardCheck,
  TrendingUp,
  Users,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Send,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Button } from '../components/Button';
import { QuizQuestion } from '../components/QuizQuestion';
import { ResultCard } from '../components/ResultCard';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { api } from '../services/api';
import { useCyberSafe } from '../context/CyberSafeContext';
import { formatTimestamp } from '../utils/date';

const CATEGORY_LABELS = {
  phishing: 'Phishing',
  digital_arrest: 'Digital Arrest',
  app_safety: 'App Safety',
};

export function Assessment() {
  const { participantId, refreshProgress } = useCyberSafe();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'pretest' | 'posttest'
  const [participantData, setParticipantData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submissionResult, setSubmissionResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pData, aData] = await Promise.all([
        api.getParticipantAssessments(participantId),
        api.getAnalyticsOverview(),
      ]);
      setParticipantData(pData);
      setAnalytics(aData);
    } catch (err) {
      setError(err.message || 'Failed to load assessment analytics.');
    } finally {
      setLoading(false);
    }
  }, [participantId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const startAssessment = async (type) => {
    setActiveTab(type);
    setSubmissionResult(null);
    setAnswers({});
    setCurrentIdx(0);
    setLoadingQuestions(true);
    setError(null);
    try {
      const data = await api.getAssessmentQuestions(type);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message || `Failed to load ${type} questions.`);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelectOption = (questionId, letter) => {
    setAnswers((prev) => ({ ...prev, [questionId]: letter }));
  };

  const allAnswered = questions.length > 0 && questions.every((q) => Boolean(answers[q.id]));

  const handleSubmitAssessment = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        participantId,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id],
        })),
      };
      const res =
        activeTab === 'pretest'
          ? await api.submitPretest(payload)
          : await api.submitPosttest(payload);
      setSubmissionResult(res);
      await loadOverview();
      refreshProgress();
    } catch (err) {
      setError(err.message || 'Could not submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryChartData =
    analytics?.categoryComparison?.map((c) => ({
      name: CATEGORY_LABELS[c.category] || c.category,
      'Pre-Test Avg (%)': c.pretestAverage ?? 0,
      'Post-Test Avg (%)': c.posttestAverage ?? 0,
    })) || [];

  const individualCategoryData =
    participantData?.categoryImprovement
      ? Object.entries(participantData.categoryImprovement).map(([cat, vals]) => ({
          name: CATEGORY_LABELS[cat] || cat,
          'Your Pre-Test (%)': vals.pretestPercentage,
          'Your Post-Test (%)': vals.posttestPercentage,
        }))
      : [];

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Academic Awareness Evaluation
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
            Pre-Test & Post-Test Assessment Analytics
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Measure real cybersecurity knowledge growth using two comparable 10-question
            assessments covering phishing, digital arrest scams, and application safety.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button
              variant={activeTab === 'overview' ? 'cyan' : 'outline'}
              size="sm"
              onClick={() => {
                setActiveTab('overview');
                setSubmissionResult(null);
              }}
              className={
                activeTab === 'overview'
                  ? ''
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }
            >
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              Analytics Overview
            </Button>
            <Button
              variant={activeTab === 'pretest' ? 'cyan' : 'outline'}
              size="sm"
              onClick={() => startAssessment('pretest')}
              className={
                activeTab === 'pretest'
                  ? ''
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }
            >
              Take Pre-Test (10 Qs)
            </Button>
            <Button
              variant={activeTab === 'posttest' ? 'cyan' : 'outline'}
              size="sm"
              onClick={() => startAssessment('posttest')}
              className={
                activeTab === 'posttest'
                  ? ''
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }
            >
              Take Post-Test (10 Qs)
            </Button>
          </div>
        </div>

        {error && <ErrorState message={error} onRetry={loadOverview} />}

        {/* Active Pre-test or Post-test Runner */}
        {(activeTab === 'pretest' || activeTab === 'posttest') && (
          <>
            {loadingQuestions && (
              <LoadingState message={`Loading 10 ${activeTab} assessment questions...`} />
            )}

            {!loadingQuestions && submissionResult && (
              <ResultCard
                title={`${activeTab === 'pretest' ? 'Pre-Test' : 'Post-Test'} Recorded`}
                score={submissionResult.score}
                totalQuestions={submissionResult.totalQuestions}
                percentage={submissionResult.percentage}
                review={submissionResult.review}
                extraActions={
                  <Button variant="primary" onClick={() => setActiveTab('overview')}>
                    View Improvement Analytics
                  </Button>
                }
              />
            )}

            {!loadingQuestions && !submissionResult && questions[currentIdx] && (
              <div className="space-y-5">
                {((activeTab === 'pretest' && participantData?.pretest) ||
                  (activeTab === 'posttest' && participantData?.posttest)) && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-950">
                    <strong>Note:</strong> You already recorded a{' '}
                    {activeTab === 'pretest' ? 'baseline Pre-Test' : 'Post-Test'} on{' '}
                    {formatTimestamp(
                      (activeTab === 'pretest'
                        ? participantData.pretest
                        : participantData.posttest
                      ).createdAt
                    )}{' '}
                    (Score:{' '}
                    {
                      (activeTab === 'pretest'
                        ? participantData.pretest
                        : participantData.posttest
                      ).percentage
                    }
                    %). Submitting again records a new entry; cohort analytics compares your first
                    Pre-Test against your latest Post-Test.
                  </div>
                )}

                <Card padding="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-semibold text-[#2563EB] uppercase">
                      {activeTab === 'pretest'
                        ? 'Baseline Pre-Test (Before Learning)'
                        : 'Post-Test Evaluation (After Learning)'}
                    </span>
                    <span className="text-[#64748B]">
                      Answered {Object.keys(answers).length} of {questions.length}
                    </span>
                  </div>
                </Card>

                <QuizQuestion
                  question={questions[currentIdx]}
                  index={currentIdx}
                  total={questions.length}
                  selectedOption={answers[questions[currentIdx].id]}
                  onSelect={handleSelectOption}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => i - 1)}
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    Previous
                  </Button>

                  <div className="flex gap-2.5">
                    {currentIdx < questions.length - 1 && (
                      <Button variant="secondary" onClick={() => setCurrentIdx((i) => i + 1)}>
                        Next
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      disabled={!allAnswered || submitting}
                      onClick={handleSubmitAssessment}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      {submitting
                        ? 'Submitting...'
                        : `Submit ${activeTab === 'pretest' ? 'Pre-Test' : 'Post-Test'}`}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Analytics Overview */}
        {activeTab === 'overview' && (
          <>
            {loading && <LoadingState message="Calculating real assessment analytics..." />}

            {!loading && analytics && participantData && (
              <div className="space-y-6">
                {/* Individual Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <StatCard
                    title="Your Pre-Test Score"
                    value={
                      participantData.pretest ? `${participantData.pretest.percentage}%` : 'Not taken'
                    }
                    subtitle={
                      participantData.pretest
                        ? `${participantData.pretest.score}/${participantData.pretest.totalQuestions} correct`
                        : 'Take before modules'
                    }
                    icon={ClipboardCheck}
                    accent="blue"
                  />
                  <StatCard
                    title="Your Post-Test Score"
                    value={
                      participantData.posttest
                        ? `${participantData.posttest.percentage}%`
                        : 'Not taken'
                    }
                    subtitle={
                      participantData.posttest
                        ? `${participantData.posttest.score}/${participantData.posttest.totalQuestions} correct`
                        : 'Take after learning'
                    }
                    icon={ClipboardCheck}
                    accent="cyan"
                  />
                  <StatCard
                    title="Your Improvement"
                    value={
                      participantData.individualImprovement !== null
                        ? `${participantData.individualImprovement >= 0 ? '+' : ''}${participantData.individualImprovement} pts`
                        : 'Pending'
                    }
                    subtitle="Post-test % − Pre-test %"
                    icon={TrendingUp}
                    accent="emerald"
                  />
                  <StatCard
                    title="Avg. Matched Improvement"
                    value={
                      analytics.averageImprovement !== null
                        ? `${analytics.averageImprovement >= 0 ? '+' : ''}${analytics.averageImprovement} pts`
                        : 'No matched pairs'
                    }
                    subtitle={`${analytics.matchedParticipantsCount} matched participant(s), ${analytics.totalCompletedAssessments} total tests`}
                    icon={Users}
                    accent="indigo"
                  />
                </div>

                {/* Methodology Explanation */}
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#0F172A]">
                  <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">How Improvement Is Calculated</p>
                    <p className="mt-1 text-[#64748B]">{analytics.methodology}</p>
                    <p className="mt-1 text-xs text-[#2563EB] font-medium">
                      Academic benchmark target: ≥ {analytics.targetImprovement} percentage points
                      average improvement (calculated strictly from genuine stored results).
                    </p>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
                      Category-Wise Cohort Comparison (Matched Participants)
                    </h2>
                    <p className="text-xs text-[#64748B] mt-1">
                      Compares average Pre-Test vs Post-Test percentages across participants who
                      completed both assessments.
                    </p>

                    {analytics.matchedParticipantsCount === 0 ? (
                      <div className="py-12 text-center text-sm text-[#64748B]">
                        Complete both a Pre-Test and a Post-Test to generate real comparison charts.
                      </div>
                    ) : (
                      <div className="mt-4 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={categoryChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Pre-Test Avg (%)" fill="#64748B" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Post-Test Avg (%)" fill="#2563EB" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </Card>

                  <Card>
                    <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
                      Your Individual Category Breakdown
                    </h2>
                    <p className="text-xs text-[#64748B] mt-1">
                      Shows your personal pre-test vs post-test accuracy per threat category.
                    </p>

                    {individualCategoryData.length === 0 ? (
                      <div className="py-12 text-center space-y-3">
                        <p className="text-sm text-[#64748B]">
                          {participantData.pretest
                            ? 'You have completed your Pre-Test. Finish the learning modules and take the Post-Test to see your growth chart.'
                            : 'Start by taking the Pre-Test above, then explore the learning modules.'}
                        </p>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            startAssessment(participantData.pretest ? 'posttest' : 'pretest')
                          }
                        >
                          {participantData.pretest ? 'Take Post-Test Now' : 'Take Pre-Test Now'}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-4 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={individualCategoryData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Your Pre-Test (%)" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Your Post-Test (%)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </Card>
                </div>

                {/* Participant Summary Table */}
                {analytics.participantComparisons.length > 0 && (
                  <Card>
                    <h2 className="font-heading font-semibold text-lg text-[#0F172A] mb-3">
                      Anonymized Matched Participant Results
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-[#64748B]">
                            <th className="py-2 pr-4 font-semibold">Anonymous ID</th>
                            <th className="py-2 pr-4 font-semibold">Pre-Test</th>
                            <th className="py-2 pr-4 font-semibold">Post-Test</th>
                            <th className="py-2 font-semibold">Improvement</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {analytics.participantComparisons.map((row) => (
                            <tr key={row.shortId}>
                              <td className="py-2.5 pr-4 font-mono text-[#0F172A]">{row.shortId}</td>
                              <td className="py-2.5 pr-4">{row.pretestPercentage}%</td>
                              <td className="py-2.5 pr-4">{row.posttestPercentage}%</td>
                              <td
                                className={`py-2.5 font-semibold ${
                                  row.improvement >= 0 ? 'text-emerald-700' : 'text-red-700'
                                }`}
                              >
                                {row.improvement >= 0 ? '+' : ''}
                                {row.improvement} pts
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
