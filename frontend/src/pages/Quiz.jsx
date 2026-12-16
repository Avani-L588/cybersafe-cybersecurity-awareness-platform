import React, { useCallback, useEffect, useState } from 'react';
import {
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  History,
  Send,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { QuizQuestion } from '../components/QuizQuestion';
import { ResultCard } from '../components/ResultCard';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { api } from '../services/api';
import { useCyberSafe } from '../context/CyberSafeContext';
import { formatTimestamp } from '../utils/date';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Topics (30 Questions)' },
  { value: 'phishing', label: 'Phishing (10)' },
  { value: 'digital_arrest', label: 'Digital Arrest Scams (10)' },
  { value: 'app_safety', label: 'App Safety (10)' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'all', label: 'All Difficulties' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export function Quiz() {
  const { participantId, refreshProgress } = useCyberSafe();
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadQuizData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setConfirmOpen(false);
    setAnswers({});
    setCurrentIdx(0);
    try {
      const [qData, hData] = await Promise.all([
        api.getQuestions({ category, difficulty }),
        api.getQuizHistory(participantId),
      ]);
      setQuestions(qData.questions || []);
      setHistory(hData.history || []);
    } catch (err) {
      setError(err.message || 'Failed to load quiz questions.');
    } finally {
      setLoading(false);
    }
  }, [category, difficulty, participantId]);

  useEffect(() => {
    loadQuizData();
  }, [loadQuizData]);

  const handleSelectOption = (questionId, letter) => {
    setAnswers((prev) => ({ ...prev, [questionId]: letter }));
  };

  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const progressPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleConfirmSubmit = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        participantId,
        categoryFilter: category,
        difficultyFilter: difficulty,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id],
        })),
      };
      const submitted = await api.submitQuiz(payload);
      setResult(submitted);
      setConfirmOpen(false);
      const hData = await api.getQuizHistory(participantId);
      setHistory(hData.history || []);
      refreshProgress();
    } catch (err) {
      setError(err.message || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setAnswers({});
    setCurrentIdx(0);
    setConfirmOpen(false);
  };

  const currentQuestion = questions[currentIdx];

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Knowledge Verification
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
            Cybersecurity Awareness Quiz
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Test your understanding across 30 original questions covering phishing, digital arrest
            scams, and malicious application safety. All answers are scored securely on the backend.
          </p>
        </div>

        {/* Filter Bar */}
        {!result && (
          <Card padding="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quiz-category"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
                >
                  Topic Filter
                </label>
                <select
                  id="quiz-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A]"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="quiz-difficulty"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5"
                >
                  Difficulty Filter
                </label>
                <select
                  id="quiz-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A]"
                >
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        )}

        {loading && <LoadingState message="Loading quiz questions..." />}
        {error && <ErrorState message={error} onRetry={loadQuizData} />}

        {!loading && !error && result && (
          <ResultCard
            title="Cybersecurity Quiz Completed"
            score={result.score}
            totalQuestions={result.totalQuestions}
            percentage={result.percentage}
            review={result.review}
            onRetry={handleRetry}
          />
        )}

        {!loading && !error && !result && questions.length === 0 && (
          <EmptyState
            title="No questions match the selected filters"
            description="Try selecting All Difficulties or All Topics to load questions."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setCategory('all');
                  setDifficulty('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        )}

        {!loading && !error && !result && currentQuestion && (
          <div className="space-y-5">
            <Card padding="p-4 sm:p-5">
              <ProgressBar
                value={progressPct}
                label={`Answered ${answeredCount} of ${questions.length} questions`}
              />
              <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Question navigation">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`Go to question ${idx + 1}`}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-[#2563EB] text-white ring-2 ring-blue-300'
                          : isAnswered
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </Card>

            <QuizQuestion
              question={currentQuestion}
              index={currentIdx}
              total={questions.length}
              selectedOption={answers[currentQuestion.id]}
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

              <div className="flex flex-wrap gap-3">
                {currentIdx < questions.length - 1 && (
                  <Button variant="secondary" onClick={() => setCurrentIdx((i) => i + 1)}>
                    Next
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                )}

                <Button
                  variant="primary"
                  disabled={!allAnswered}
                  onClick={() => setConfirmOpen(true)}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Submit Quiz ({answeredCount}/{questions.length})
                </Button>
              </div>
            </div>

            {/* Submission Confirmation Box */}
            {confirmOpen && (
              <Card className="border-blue-300 bg-blue-50/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <HelpCircle className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-heading font-semibold text-base text-[#0F172A]">
                        Confirm Quiz Submission
                      </h3>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                        You have answered all {questions.length} questions. Submit now to grade your
                        answers and view detailed explanations?
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => setConfirmOpen(false)}>
                      Review Answers
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={submitting}
                      onClick={handleConfirmSubmit}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {submitting ? 'Grading...' : 'Confirm & Submit'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Quiz History */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
              Your Quiz History
            </h2>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No quiz attempts recorded yet for this session. Complete a quiz above to save your
              score.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[#64748B]">
                    <th className="py-2.5 pr-4 font-semibold">Date</th>
                    <th className="py-2.5 pr-4 font-semibold">Topic</th>
                    <th className="py-2.5 pr-4 font-semibold">Difficulty</th>
                    <th className="py-2.5 pr-4 font-semibold">Score</th>
                    <th className="py-2.5 font-semibold">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-4 text-[#64748B]">
                        {formatTimestamp(item.createdAt)}
                      </td>
                      <td className="py-2.5 pr-4 capitalize text-[#0F172A]">
                        {item.categoryFilter.replace('_', ' ')}
                      </td>
                      <td className="py-2.5 pr-4 capitalize text-[#64748B]">
                        {item.difficultyFilter}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                        {item.score} / {item.totalQuestions}
                      </td>
                      <td className="py-2.5 font-semibold text-[#2563EB]">{item.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
