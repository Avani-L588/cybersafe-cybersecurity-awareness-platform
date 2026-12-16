import React from 'react';

export function ProgressBar({ value = 0, label, showPercent = true, colorClass = 'bg-[#2563EB]' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
          {label && <span className="font-medium text-[#0F172A]">{label}</span>}
          {showPercent && <span className="font-semibold text-[#2563EB]">{clamped}%</span>}
        </div>
      )}
      <div
        className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
