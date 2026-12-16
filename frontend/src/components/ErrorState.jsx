import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto my-6"
      role="alert"
    >
      <div className="inline-flex p-3 rounded-full bg-red-100 text-red-700 mb-3">
        <AlertTriangle className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-red-900">{title}</h3>
      {message && <p className="mt-1.5 text-sm text-red-700">{message}</p>}
      {onRetry && (
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
