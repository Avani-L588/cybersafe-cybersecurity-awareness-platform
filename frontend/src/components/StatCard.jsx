import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'blue' }) {
  const accentMap = {
    blue: 'bg-blue-50 text-[#2563EB]',
    cyan: 'bg-cyan-50 text-cyan-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm flex items-start justify-between gap-4">
      <div>
        <p className="text-xs sm:text-sm font-medium text-[#64748B]">{title}</p>
        <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-heading text-[#0F172A]">{value}</p>
        {subtitle && <p className="mt-1 text-xs sm:text-sm text-[#64748B]">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-3 rounded-xl shrink-0 ${accentMap[accent] || accentMap.blue}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
