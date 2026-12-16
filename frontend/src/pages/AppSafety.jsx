import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  ShieldCheck,
  AlertTriangle,
  Info,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { api } from '../services/api';
import { useCyberSafe } from '../context/CyberSafeContext';

const CONCERN_STYLES = {
  'Lower concern': {
    banner: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    badge: 'bg-emerald-600 text-white',
  },
  'Moderate concern': {
    banner: 'bg-amber-50 border-amber-200 text-amber-950',
    badge: 'bg-amber-600 text-white',
  },
  'Higher concern': {
    banner: 'bg-red-50 border-red-200 text-red-950',
    badge: 'bg-red-600 text-white',
  },
};

const FIT_BADGES = {
  expected: 'bg-emerald-100 text-emerald-800',
  optional: 'bg-blue-100 text-blue-800',
  unexpected: 'bg-red-100 text-red-800',
};

export function AppSafety() {
  const { recordModuleProgress } = useCyberSafe();
  const [metadata, setMetadata] = useState(null);
  const [category, setCategory] = useState('calculator');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const loadMetadata = async () => {
    setLoadingMeta(true);
    setError(null);
    try {
      const data = await api.getAppSafetyMetadata();
      setMetadata(data);
    } catch (err) {
      setError(err.message || 'Could not load app safety metadata.');
    } finally {
      setLoadingMeta(false);
    }
  };

  useEffect(() => {
    loadMetadata();
  }, []);

  const togglePermission = (key) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const applyPreset = (presetCategory, presetPermissions) => {
    setCategory(presetCategory);
    setSelectedPermissions(presetPermissions);
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const result = await api.analyzeAppSafety({
        category,
        permissions: selectedPermissions,
      });
      setAnalysis(result);
      await recordModuleProgress('app_safety', 'completed', 100, {
        lastCategory: category,
        lastConcernLevel: result.concernLevel,
      });
    } catch (err) {
      setError(err.message || 'Failed to analyze permissions.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            Module 3 • Context-Sensitive Rule Engine
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
            Educational App Safety Checker
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Select a hypothetical application category and requested permissions to learn why
            certain permissions make sense in context while others create unnecessary privacy risk.
          </p>
        </div>

        {/* Strict Educational Disclaimer */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#0F172A]">
          <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Educational Rule-Based Checker (Not a Malware Scanner):</strong> CyberSafe does
            not scan installed apps, inspect device files, or detect malware. Permissions alone
            cannot prove whether an app is safe or malicious.
          </span>
        </div>

        {loadingMeta && <LoadingState message="Loading permission analyzer rules..." />}
        {error && <ErrorState message={error} onRetry={loadMetadata} />}

        {!loadingMeta && metadata && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Configuration Panel */}
            <Card className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <label
                    htmlFor="app-category-select"
                    className="font-heading font-semibold text-base text-[#0F172A] flex items-center gap-2"
                  >
                    <Smartphone className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
                    <span>1. Select Application Category</span>
                  </label>
                </div>

                <select
                  id="app-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                >
                  {metadata.categories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-[#64748B]">
                  {metadata.categories.find((c) => c.key === category)?.note}
                </p>

                {/* Quick Educational Examples */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyPreset('navigation', ['location'])}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A]"
                  >
                    Example: Maps + Location
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset('calculator', ['sms', 'contacts', 'notification_access'])
                    }
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A]"
                  >
                    Example: Calculator + SMS & Contacts
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset('entertainment', [
                        'accessibility_services',
                        'background_activity',
                        'sms',
                      ])
                    }
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A]"
                  >
                    Example: Media + Accessibility & SMS
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="font-heading font-semibold text-base text-[#0F172A] flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
                    <span>2. Select Requested Permissions ({selectedPermissions.length})</span>
                  </h2>
                  {selectedPermissions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedPermissions([])}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {metadata.permissions.map((perm) => {
                    const checked = selectedPermissions.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#2563EB] bg-blue-50/70'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(perm.key)}
                          className="mt-0.5 h-4 w-4 rounded text-[#2563EB] border-slate-300"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F172A]">{perm.label}</p>
                          <p className="text-[11px] text-[#64748B] leading-snug mt-0.5">
                            {perm.summary}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full"
              >
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                {analyzing ? 'Analyzing Permissions...' : 'Analyze Permission Risk'}
              </Button>
            </Card>

            {/* Results Panel */}
            <div className="lg:col-span-6 space-y-5">
              {!analysis ? (
                <Card className="text-center py-12 bg-slate-50/60 border-dashed">
                  <Smartphone className="w-10 h-10 text-[#2563EB] mx-auto mb-3" aria-hidden="true" />
                  <h2 className="font-heading font-semibold text-lg text-[#0F172A]">
                    Ready to Evaluate Permissions
                  </h2>
                  <p className="mt-2 text-sm text-[#64748B] max-w-md mx-auto">
                    Choose an app category and check any permissions on the left, then click{' '}
                    <strong>Analyze Permission Risk</strong> to view a transparent breakdown.
                  </p>
                </Card>
              ) : (
                <>
                  {/* Overall Concern Result */}
                  <div
                    className={`rounded-2xl border p-6 ${
                      CONCERN_STYLES[analysis.concernLevel]?.banner || 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                          {analysis.category.label} • {analysis.selectedCount} permission(s)
                        </p>
                        <h2 className="mt-1 text-2xl font-heading font-bold">
                          {analysis.concernLevel}
                        </h2>
                      </div>
                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                          CONCERN_STYLES[analysis.concernLevel]?.badge || 'bg-slate-800 text-white'
                        }`}
                      >
                        Educational Score: {analysis.riskScore}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed">{analysis.concernSummary}</p>
                  </div>

                  {/* Combination Warnings */}
                  {analysis.combinationWarnings.length > 0 && (
                    <Card className="border-red-200 bg-red-50/40">
                      <h3 className="font-heading font-semibold text-base text-red-950 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-600" aria-hidden="true" />
                        <span>Sensitive Permission Combinations</span>
                      </h3>
                      <div className="mt-3 space-y-3">
                        {analysis.combinationWarnings.map((warn) => (
                          <div
                            key={warn.id}
                            className="p-3.5 rounded-xl bg-white border border-red-200 text-xs sm:text-sm"
                          >
                            <p className="font-semibold text-red-900">{warn.title}</p>
                            <p className="mt-1 text-[#0F172A]">{warn.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Per-Permission Breakdown */}
                  {analysis.permissionBreakdown.length > 0 && (
                    <Card>
                      <h3 className="font-heading font-semibold text-base text-[#0F172A] mb-3">
                        Permission-by-Permission Context Analysis
                      </h3>
                      <div className="space-y-3">
                        {analysis.permissionBreakdown.map((item) => (
                          <div
                            key={item.key}
                            className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-[#0F172A]">
                                {item.label}
                              </span>
                              <span
                                className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full ${
                                  FIT_BADGES[item.contextFit] || 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {item.contextFit} for {analysis.category.label}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-[#0F172A]">{item.contextReason}</p>
                            <p className="mt-1 text-xs text-[#64748B]">
                              <strong>Safer choice:</strong> {item.saferAlternative}
                            </p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Recommendations */}
                  <Card>
                    <h3 className="font-heading font-semibold text-base text-[#0F172A] mb-3">
                      Recommended Actions
                    </h3>
                    <ul className="space-y-2">
                      {analysis.recommendations.map((rec) => (
                        <li key={rec} className="flex items-start gap-2 text-xs sm:text-sm text-[#0F172A]">
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 pt-3 border-t border-slate-200 text-xs text-[#64748B]">
                      {analysis.disclaimer}
                    </p>
                  </Card>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
