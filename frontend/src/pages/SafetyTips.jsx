import React, { useState } from 'react';
import { Lightbulb, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { CYBER_SAFETY_TIPS } from '../data/educationalContent';
import { useCyberSafe } from '../context/CyberSafeContext';

export function SafetyTips() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const { recordModuleProgress, progress } = useCyberSafe();

  const categories = ['All', ...CYBER_SAFETY_TIPS.map((t) => t.category)];

  const filteredTips = CYBER_SAFETY_TIPS.filter((tip) => {
    const matchesCategory = selectedCategory === 'All' || tip.category === selectedCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tip.category.toLowerCase().includes(q) ||
      tip.title.toLowerCase().includes(q) ||
      tip.summary.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const isCompleted =
    progress?.modules?.find((m) => m.moduleKey === 'safety_tips')?.status === 'completed';

  const handleMarkReviewed = async () => {
    await recordModuleProgress('safety_tips', 'completed', 100, {
      categoriesReviewed: CYBER_SAFETY_TIPS.length,
    });
    setSavedFeedback(true);
  };

  return (
    <Layout showSidebar>
      <div className="space-y-6">
        <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Actionable Daily Habits
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">
                Cyber Safety Tips Library
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Simple, practical checklists across 10 essential digital safety areas—with real-world
                examples anyone can follow.
              </p>
            </div>
            <Button
              variant={isCompleted ? 'success' : 'cyan'}
              onClick={handleMarkReviewed}
              className="shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isCompleted || savedFeedback ? 'Safety Tips Completed' : 'Mark Tips Reviewed'}
            </Button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <Card padding="p-4 sm:p-5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tips (e.g., UPI, password, Wi-Fi, APK, Aadhaar)..."
              aria-label="Search cyber safety tips"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by safety category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-[#0F172A] hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </Card>

        {/* Tip Cards */}
        {filteredTips.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-sm text-[#64748B]">No safety tips matched your search. Try clearing the filter.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTips.map((tip) => (
              <Card key={tip.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                      {tip.category}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-heading font-semibold text-[#0F172A]">
                    {tip.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{tip.summary}</p>

                  <div className="mt-4 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs sm:text-sm text-amber-950">
                    <strong className="font-semibold">Example: </strong>
                    {tip.example}
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                      Recommended Actions
                    </p>
                    <ul className="space-y-2">
                      {tip.actions.map((action) => (
                        <li key={action} className="flex items-start gap-2 text-xs sm:text-sm text-[#0F172A]">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
