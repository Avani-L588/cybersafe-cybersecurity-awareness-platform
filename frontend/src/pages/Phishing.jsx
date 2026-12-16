import React, { useCallback, useEffect, useState } from 'react';
import {
  MailWarning,
  ShieldCheck,
  AlertTriangle,
  Eye,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  BookOpen,
  Link2,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { api } from '../services/api';
import { useCyberSafe } from '../context/CyberSafeContext';
import { PHISHING_GUIDE_TOPICS } from '../data/educationalContent';

const TYPE_LABELS = {
  email: 'Email',
  sms: 'SMS',
  banking_alert: 'Banking Alert',
  delivery: 'Delivery Notice',
  job_offer: 'Job Offer',
  government_impersonation: 'Government Notice',
  reward: 'Reward Alert',
  login_alert: 'Login Alert',
};

function renderHighlightedText(text, phrases = []) {
  if (!phrases || phrases.length === 0) return text;

  let parts = [text];
  phrases.forEach(({ phrase, reason }) => {
    if (!phrase) return;
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');

    const nextParts = [];
    parts.forEach((part, idx) => {
      if (typeof part !== 'string') {
        nextParts.push(part);
        return;
      }
      const segments = part.split(regex);
      segments.forEach((seg, segIdx) => {
        if (!seg) return;
        if (seg.toLowerCase() === phrase.toLowerCase()) {
          nextParts.push(
            <mark
              key={`${phrase}-${idx}-${segIdx}`}
              title={reason}
              className="bg-amber-200/90 text-[#0F172A] px-1 py-0.5 rounded font-medium underline decoration-amber-600 decoration-wavy"
            >
              {seg}
            </mark>
          );
        } else {
          nextParts.push(seg);
        }
      });
    });
    parts = nextParts;
  });

  return parts;
}

export function Phishing() {
  const { participantId, refreshProgress } = useCyberSafe();
  const [activeTab, setActiveTab] = useState('simulator');
  const [difficulty, setDifficulty] = useState('all');
  const [scenarioType, setScenarioType] = useState('all');
  const [scenarios, setScenarios] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inspectSender, setInspectSender] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultsByScenario, setResultsByScenario] = useState({});

  // Restore participant's previously saved phishing attempts across refreshes
  useEffect(() => {
    let active = true;
    api
      .getPhishingHistory(participantId)
      .then((data) => {
        if (!active || !data?.attempts) return;
        const map = {};
        for (const item of data.attempts) {
          map[item.scenarioId] = item;
        }
        setResultsByScenario(map);
      })
      .catch(() => {
        // Non-blocking if history fetch fails
      });
    return () => {
      active = false;
    };
  }, [participantId]);

  const loadScenarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPhishingScenarios({ difficulty, type: scenarioType });
      setScenarios(data.scenarios || []);
      setCurrentIndex(0);
      setInspectSender(false);
    } catch (err) {
      setError(err.message || 'Failed to load phishing scenarios.');
    } finally {
      setLoading(false);
    }
  }, [difficulty, scenarioType]);

  useEffect(() => {
    loadScenarios();
  }, [loadScenarios]);

  const currentScenario = scenarios[currentIndex] || null;
  const currentResult = currentScenario ? resultsByScenario[currentScenario.id] : null;

  const answeredCount = Object.keys(resultsByScenario).length;
  const correctCount = Object.values(resultsByScenario).filter((r) => r.isCorrect).length;

  const handleJudge = async (choice) => {
    if (!currentScenario || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.submitPhishing({
        participantId,
        scenarioId: currentScenario.id,
        choice,
      });
      setResultsByScenario((prev) => ({
        ...prev,
        [currentScenario.id]: result,
      }));
      refreshProgress();
    } catch (err) {
      setError(err.message || 'Could not record your scenario response.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryScenario = () => {
    if (!currentScenario) return;
    setResultsByScenario((prev) => {
      const copy = { ...prev };
      delete copy[currentScenario.id];
      return copy;
    });
    setInspectSender(false);
  };

  const goToScenario = (nextIdx) => {
    setCurrentIndex(nextIdx);
    setInspectSender(false);
  };

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Module 1 • Interactive Threat Lab
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
                Phishing Awareness & Identification Simulator
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Inspect fictional emails, SMS alerts, delivery notices, job offers, and login
                warnings. Decide whether each message is genuine or suspicious.
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-right shrink-0 self-start">
              <p className="text-xs text-slate-300">Saved Score</p>
              <p className="text-2xl font-heading font-bold text-[#22D3EE]">
                {correctCount} / {answeredCount}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === 'simulator'
                  ? 'bg-[#22D3EE] text-[#0B1220]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <MailWarning className="w-4 h-4" aria-hidden="true" />
              Interactive Simulator ({scenarios.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === 'guide'
                  ? 'bg-[#22D3EE] text-[#0B1220]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Phishing Awareness Guide
            </button>
          </div>
        </div>

        {/* Safe Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#0F172A]">
          <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Safe Educational Simulation:</strong> Every message and URL shown here is 100%
            fictional and non-clickable. Never enter real passwords, OTPs, or banking credentials
            into unknown links.
          </span>
        </div>

        {activeTab === 'simulator' ? (
          <>
            {/* Difficulty & Type Filter */}
            <Card padding="p-4 sm:p-5">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mr-1">
                    Difficulty:
                  </span>
                  {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                        difficulty === level
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-slate-100 text-[#0F172A] hover:bg-slate-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label htmlFor="phishing-type-filter" className="text-xs font-semibold text-[#64748B]">
                    Channel:
                  </label>
                  <select
                    id="phishing-type-filter"
                    value={scenarioType}
                    onChange={(e) => setScenarioType(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0F172A]"
                  >
                    <option value="all">All Channels</option>
                    {Object.entries(TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>

                  {scenarios.length > 0 && (
                    <p className="text-xs sm:text-sm font-medium text-[#64748B]">
                      Scenario <strong className="text-[#0F172A]">{currentIndex + 1}</strong> of{' '}
                      <strong className="text-[#0F172A]">{scenarios.length}</strong>
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {loading && <LoadingState message="Loading fictional phishing scenarios..." />}
            {error && <ErrorState message={error} onRetry={loadScenarios} />}

            {!loading && !error && scenarios.length === 0 && (
              <EmptyState
                title="No scenarios match these filters"
                description="Reset difficulty or channel filters to practice all 12 scenarios."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDifficulty('all');
                      setScenarioType('all');
                    }}
                  >
                    Reset Filters
                  </Button>
                }
              />
            )}

            {!loading && !error && currentScenario && (
              <div className="space-y-6">
                <Card className="border-slate-300">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB]">
                          {TYPE_LABELS[currentScenario.scenarioType] || currentScenario.scenarioType}
                        </span>
                        <span className="text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full bg-slate-100 text-[#64748B]">
                          {currentScenario.difficulty}
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg sm:text-xl font-heading font-semibold text-[#0F172A]">
                        {currentScenario.title}
                      </h2>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setInspectSender((prev) => !prev)}
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      {inspectSender ? 'Hide Sender & Link Inspector' : 'Inspect Sender & Link'}
                    </Button>
                  </div>

                  {/* Sender Metadata */}
                  <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs sm:text-sm">
                    <div className="flex flex-wrap gap-x-2">
                      <span className="font-semibold text-[#64748B]">From:</span>
                      <span className="font-medium text-[#0F172A]">
                        {currentScenario.senderName}
                      </span>
                      {inspectSender && (
                        <code className="text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded font-mono break-all">
                          &lt;{currentScenario.senderAddress}&gt;
                        </code>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-2">
                      <span className="font-semibold text-[#64748B]">Subject:</span>
                      <span className="font-semibold text-[#0F172A]">{currentScenario.subject}</span>
                    </div>
                    {inspectSender && currentScenario.displayedLink && (
                      <div className="pt-2 border-t border-slate-200 flex items-start gap-2">
                        <Link2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="min-w-0">
                          <span className="font-semibold text-[#64748B]">Displayed Link Text: </span>
                          <code className="font-mono text-xs text-[#0F172A] bg-white px-2 py-0.5 rounded border border-slate-200 break-all">
                            {currentScenario.displayedLink}
                          </code>
                          {!currentResult && (
                            <p className="text-xs text-[#64748B] mt-1">
                              Tip: Look closely at the sender domain and displayed URL before deciding.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="mt-4 p-5 rounded-xl bg-white border border-slate-200 text-sm sm:text-base text-[#0F172A] leading-relaxed break-words">
                    {currentResult
                      ? renderHighlightedText(
                          currentScenario.messageBody,
                          currentResult.highlightedPhrases
                        )
                      : currentScenario.messageBody}
                  </div>

                  {/* Decision Buttons or Feedback */}
                  {!currentResult ? (
                    <div className="mt-6 pt-5 border-t border-slate-200">
                      <p className="text-sm font-semibold text-[#0F172A] mb-3">
                        Is this message genuine or suspicious (phishing/scam)?
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <Button
                          variant="success"
                          onClick={() => handleJudge('genuine')}
                          disabled={submitting}
                        >
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          Genuine Message
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleJudge('suspicious')}
                          disabled={submitting}
                        >
                          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                          Suspicious / Phishing
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`mt-6 rounded-2xl border p-5 sm:p-6 space-y-4 ${
                        currentResult.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-red-50/70 border-red-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          {currentResult.isCorrect ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-6 h-6 text-red-600" aria-hidden="true" />
                          )}
                          <div>
                            <h3 className="font-heading font-bold text-lg text-[#0F172A]">
                              {currentResult.isCorrect
                                ? 'Correct Assessment!'
                                : 'Incorrect — Review the Clues'}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#64748B]">
                              Verdict:{' '}
                              <strong className="text-[#0F172A]">
                                {currentResult.isPhishing
                                  ? 'Suspicious / Phishing Attempt'
                                  : 'Legitimate Informational Pattern'}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <Button variant="outline" size="sm" onClick={handleRetryScenario}>
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          Retry Scenario
                        </Button>
                      </div>

                      <p className="text-sm text-[#0F172A] leading-relaxed">
                        {currentResult.explanation}
                      </p>

                      {currentResult.actualDestination && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm">
                          <span className="font-semibold text-[#64748B]">
                            Actual Link Destination (Non-Clickable):{' '}
                          </span>
                          <code className="font-mono text-red-700 break-all">
                            {currentResult.actualDestination}
                          </code>
                        </div>
                      )}

                      {currentResult.highlightedPhrases?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                            Highlighted Language & Link Clues
                          </p>
                          <div className="space-y-2">
                            {currentResult.highlightedPhrases.map((item) => (
                              <div
                                key={item.phrase}
                                className="p-3 rounded-xl bg-white border border-amber-200 text-xs sm:text-sm"
                              >
                                <span className="font-semibold text-amber-900">
                                  &ldquo;{item.phrase}&rdquo;
                                </span>{' '}
                                — <span className="text-[#0F172A]">{item.reason}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                          {currentResult.isPhishing ? 'Warning Signs Found' : 'Why It Looks Safe'}
                        </p>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#0F172A]">
                          {currentResult.redFlags.map((flag) => (
                            <li key={flag} className="flex items-start gap-2">
                              <span className="text-[#2563EB] font-bold">•</span>
                              <span>{flag}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm">
                        <strong className="text-emerald-800">Recommended Safe Action: </strong>
                        <span className="text-[#0F172A]">{currentResult.safeAction}</span>
                      </div>
                    </div>
                  )}

                  {/* Prev / Next Navigation */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentIndex === 0}
                      onClick={() => goToScenario(currentIndex - 1)}
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Previous
                    </Button>

                    <div className="flex flex-wrap justify-center gap-1.5">
                      {scenarios.map((s, idx) => {
                        const r = resultsByScenario[s.id];
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => goToScenario(idx)}
                            aria-label={`Scenario ${idx + 1}`}
                            className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
                              idx === currentIndex
                                ? 'bg-[#2563EB] text-white'
                                : r
                                ? r.isCorrect
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                                : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={currentIndex >= scenarios.length - 1}
                      onClick={() => goToScenario(currentIndex + 1)}
                    >
                      Next
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </>
        ) : (
          /* Phishing Learning Guide */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PHISHING_GUIDE_TOPICS.map((topic, index) => (
              <Card key={topic.id} className="flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-[#2563EB]">0{index + 1}</span>
                  <h2 className="mt-1 font-heading font-semibold text-base sm:text-lg text-[#0F172A]">
                    {topic.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {topic.summary}
                  </p>
                </div>
                <div className="mt-4 p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-[#0F172A]">
                  <strong className="text-[#2563EB]">Key Takeaway: </strong>
                  {topic.takeaway}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
