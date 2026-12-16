import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ title, description, action }) {
  return (
    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-8 text-center">
      <div className="inline-flex p-3 rounded-full bg-white border border-slate-200 text-[#64748B] mb-3">
        <Inbox className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-base sm:text-lg font-semibold text-[#0F172A]">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
