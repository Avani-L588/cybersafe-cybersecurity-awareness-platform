import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';

export function BadgeCard({ badge }) {
  const earned = badge.earned;

  return (
    <div
      className={`rounded-2xl border p-4 transition-all ${
        earned
          ? 'bg-gradient-to-br from-blue-50 via-white to-cyan-50 border-blue-200 shadow-sm'
          : 'bg-slate-50/80 border-slate-200 opacity-85'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`p-2.5 rounded-xl ${
            earned ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-500'
          }`}
        >
          {earned ? (
            <Award className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Lock className="w-5 h-5" aria-hidden="true" />
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
            earned ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
          }`}
        >
          {earned && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
          {earned ? 'Earned' : 'Locked'}
        </span>
      </div>

      <h4 className="mt-3 font-heading font-semibold text-base text-[#0F172A]">{badge.title}</h4>
      <p className="mt-1 text-xs sm:text-sm text-[#64748B]">{badge.description}</p>
      <p className="mt-2.5 text-xs font-medium text-[#2563EB]">{badge.requirementText}</p>
    </div>
  );
}
