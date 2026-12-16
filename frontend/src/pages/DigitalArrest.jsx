import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  PhoneOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  PhoneCall,
  ExternalLink,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { DIGITAL_ARREST_GUIDE, DIGITAL_ARREST_SCENARIOS } from '../data/educationalContent';
import { useCyberSafe } from '../context/CyberSafeContext';

export function DigitalArrest() {
  const { recordModuleProgress, progress } = useCyberSafe();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [decisions, setDecisions] = useState({});

  const savedDigitalArrest = progress?.modules?.find((m) => m.moduleKey === 'digital_arrest');

  useEffect(() => {
    const savedDecisions = savedDigitalArrest?.details?.decisions;
    if (savedDecisions && typeof savedDecisions === 'object' && Object.keys(decisions).length === 0) {
      setDecisions(savedDecisions);
    }
  }, [savedDigitalArrest, decisions]);

  const currentScenario = DIGITAL_ARREST_SCENARIOS[scenarioIdx];
  const chosenOptionId = decisions[currentScenario.id];
  const chosenOption = currentScenario.options.find((o) => o.id === chosenOptionId);

  const completedCount = Object.keys(decisions).length;
  const safeChoicesCount = DIGITAL_ARREST_SCENARIOS.filter((sc) => {
    const pick = decisions[sc.id];
    return sc.options.find((o) => o.id === pick)?.isSafe;
  }).length;

  const isModuleCompleted = savedDigitalArrest?.status === 'completed';

  const handleSelectOption = async (optionId) => {
    const nextDecisions = { ...decisions, [currentScenario.id]: optionId };
    setDecisions(nextDecisions);

    const nextCount = Object.keys(nextDecisions).length;
    const pct = Math.min(100, Math.round((nextCount / DIGITAL_ARREST_SCENARIOS.length) * 100));
    const status = nextCount >= DIGITAL_ARREST_SCENARIOS.length ? 'completed' : 'in_progress';

    await recordModuleProgress('digital_arrest', status, pct, {
      scenariosAttempted: nextCount,
      totalScenarios: DIGITAL_ARREST_SCENARIOS.length,
      decisions: nextDecisions,
    });
  };

  const handleMarkGuideComplete = async () => {
    await recordModuleProgress('digital_arrest', 'completed', 100, {
      completedViaGuide: true,
    });
  };

  const handleResetScenario = () => {
    setDecisions((prev) => {
      const copy = { ...prev };
      delete copy[currentScenario.id];
      return copy;
    });
  };

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Module 2 • Impersonation & Extortion Defense
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
                Digital Arrest Scam Awareness
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Learn why "digital arrest" is completely fake, recognize intimidation tactics used on
                video calls, and practice safe responses.
              </p>
            </div>
            <Button
              variant={isModuleCompleted ? 'success' : 'cyan'}
              onClick={handleMarkGuideComplete}
              className="shrink-0 self-start"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isModuleCompleted ? 'Module Completed' : 'Mark Module Complete'}
            </Button>
          </div>
        </div>

        {/* Legal Reality Banner */}
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3.5">
          <PhoneOff className="w-6 h-6 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-heading font-bold text-base sm:text-lg text-red-950">
              Official Fact: "Digital Arrest" Does Not Exist in Law
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-red-900 leading-relaxed">
              {DIGITAL_ARREST_GUIDE.legalReality}
            </p>
          </div>
        </div>

        {/* Interactive Scenario Simulator */}
        <Card className="border-blue-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Interactive Decision Simulator
              </span>
              <h2 className="mt-1 text-xl font-heading font-bold text-[#0F172A]">
                How Would You Respond to a Suspicious Authority Call?
              </h2>
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#64748B]">
              Safe Choices: <strong className="text-[#2563EB]">{safeChoicesCount}</strong> /{' '}
              {completedCount} attempted ({DIGITAL_ARREST_SCENARIOS.length} scenarios)
            </div>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-900">
                Scenario {scenarioIdx + 1}: {currentScenario.callerPersona}
              </span>
              <div className="flex gap-1.5">
                {DIGITAL_ARREST_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setScenarioIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      idx === scenarioIdx
                        ? 'bg-[#2563EB] text-white'
                        : decisions[sc.id]
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#111C35] text-white">
              <h3 className="font-heading font-semibold text-lg text-[#22D3EE]">
                {currentScenario.title}
              </h3>
              <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
                {currentScenario.situation}
              </p>
            </div>

            <p className="mt-5 font-semibold text-sm sm:text-base text-[#0F172A]">
              {currentScenario.promptQuestion}
            </p>

            <div className="mt-3 space-y-3">
              {currentScenario.options.map((opt) => {
                const isSelected = chosenOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all text-sm sm:text-base ${
                      isSelected
                        ? opt.isSafe
                          ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500'
                          : 'border-red-500 bg-red-50 ring-1 ring-red-500'
                        : 'border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/30'
                    }`}
                  >
                    <span className="font-semibold uppercase text-[#2563EB] mr-2">{opt.id}.</span>
                    <span className="text-[#0F172A]">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {chosenOption && (
              <div
                className={`mt-5 rounded-2xl border p-5 space-y-3 ${
                  chosenOption.isSafe
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-red-50/70 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {chosenOption.isSafe ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" aria-hidden="true" />
                    )}
                    <h4 className="font-heading font-bold text-base text-[#0F172A]">
                      {chosenOption.isSafe ? 'Safe Response!' : 'Risky Response — Stay Alert'}
                    </h4>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleResetScenario}>
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Try Another Choice
                  </Button>
                </div>

                <p className="text-sm text-[#0F172A] leading-relaxed">{chosenOption.explanation}</p>
                <p className="text-xs sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-xl p-3">
                  <strong className="text-[#2563EB]">Why This Decision Matters: </strong>
                  {currentScenario.whyItMatters}
                </p>
                <p className="text-xs sm:text-sm text-[#0F172A] bg-white border border-emerald-200 rounded-xl p-3">
                  <strong className="text-emerald-700">Recommended Safe Action: </strong>
                  {currentScenario.recommendedAction}
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  setScenarioIdx((prev) => (prev + 1) % DIGITAL_ARREST_SCENARIOS.length)
                }
              >
                Next Scenario
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Educational Guide Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
              What Is a Digital Arrest Scam?
            </h2>
            <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed">
              {DIGITAL_ARREST_GUIDE.definition}
            </p>
            <h3 className="mt-5 font-semibold text-sm text-[#0F172A]">
              How Scammers Impersonate Authorities
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs sm:text-sm text-[#0F172A]">
              {DIGITAL_ARREST_GUIDE.impersonationTactics.map((tactic) => (
                <li key={tactic} className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tactic}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
              Psychological Manipulation & Warning Signs
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-[#0F172A]">
              {DIGITAL_ARREST_GUIDE.intimidationAndManipulation.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 font-semibold text-sm text-[#0F172A]">Key Red Flags</h3>
            <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#64748B]">
              {DIGITAL_ARREST_GUIDE.warningSigns.map((sign) => (
                <li key={sign}>• {sign}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Emergency Guidance */}
        <Card className="bg-[#111C35] text-white border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 className="font-heading font-semibold text-lg text-[#22D3EE]">
                Steps to Follow During a Suspicious Call
              </h2>
              <ol className="mt-3 space-y-2 text-xs sm:text-sm text-slate-200 list-decimal list-inside">
                {DIGITAL_ARREST_GUIDE.stepsDuringCall.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg text-[#22D3EE]">
                Emergency Guidance & How Victims Can Seek Help
              </h2>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-200">
                {DIGITAL_ARREST_GUIDE.helpSteps.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <PhoneCall className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#22D3EE] text-[#0B1220] text-xs font-semibold hover:bg-cyan-300"
                >
                  Report at cybercrime.gov.in
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/reporting"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20"
                >
                  View Full Reporting Guide
                </Link>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
