import React from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function ResultCard({
  title,
  score,
  totalQuestions,
  percentage,
  review = [],
  onRetry,
  retryLabel = 'Retry Quiz',
  extraActions,
}) {
  const passed = percentage >= 70;

  return (
    <div className="space-y-6">
      <div className="bg-cyber-hero text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Assessment Results
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-heading font-bold">{title}</h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300">
              You answered <strong className="text-white">{score}</strong> out of{' '}
              <strong className="text-white">{totalQuestions}</strong> questions correctly.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl px-5 py-4 self-start sm:self-auto">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-300">Score</p>
              <p className="text-3xl font-heading font-bold text-[#22D3EE]">{percentage}%</p>
            </div>
            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                passed ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'
              }`}
            >
              {passed ? 'Strong Awareness' : 'Keep Practicing'}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {onRetry && (
            <Button variant="cyan" onClick={onRetry}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
          {extraActions}
        </div>
      </div>

      {review.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-heading font-semibold text-[#0F172A]">
            Detailed Answer Explanations
          </h3>
          {review.map((item, idx) => (
            <div
              key={item.questionId}
              className={`rounded-2xl border p-5 bg-white ${
                item.isCorrect ? 'border-emerald-200' : 'border-red-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-[#0F172A] text-sm sm:text-base">
                  <span className="font-semibold text-[#64748B] mr-2">Q{idx + 1}.</span>
                  {item.questionText}
                </p>
                {item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-800 shrink-0">
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Incorrect
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs sm:text-sm">
                <span className="text-[#64748B]">
                  Your choice:{' '}
                  <strong className={item.isCorrect ? 'text-emerald-700' : 'text-red-700'}>
                    Option {item.selectedOption}
                  </strong>
                </span>
                {!item.isCorrect && (
                  <span className="text-[#64748B]">
                    Correct answer:{' '}
                    <strong className="text-emerald-700">Option {item.correctOption}</strong>
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs sm:text-sm text-[#0F172A] bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 leading-relaxed">
                <strong className="text-[#2563EB]">Why: </strong>
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
