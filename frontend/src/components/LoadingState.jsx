import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading CyberSafe content...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center" role="status" aria-live="polite">
      <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin mb-3" aria-hidden="true" />
      <p className="text-sm sm:text-base font-medium text-[#64748B]">{message}</p>
    </div>
  );
}
