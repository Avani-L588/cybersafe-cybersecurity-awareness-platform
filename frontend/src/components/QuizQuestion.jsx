import React from 'react';

const CATEGORY_LABELS = {
  phishing: 'Phishing Awareness',
  digital_arrest: 'Digital Arrest Scams',
  app_safety: 'App Safety',
};

const DIFFICULTY_STYLES = {
  beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
  advanced: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export function QuizQuestion({
  question,
  index,
  total,
  selectedOption,
  onSelect,
}) {
  const optionEntries = Object.entries(question.options || {});

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <span className="text-xs sm:text-sm font-semibold text-[#2563EB]">
          Question {index + 1} of {total}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-[#0F172A]">
            {CATEGORY_LABELS[question.category] || question.category}
          </span>
          <span
            className={`text-xs font-medium capitalize px-2.5 py-1 rounded-full border ${
              DIFFICULTY_STYLES[question.difficulty] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {question.difficulty}
          </span>
        </div>
      </div>

      <h3 className="text-base sm:text-lg font-heading font-semibold text-[#0F172A] leading-relaxed">
        {question.questionText}
      </h3>

      <fieldset className="mt-5 space-y-3" aria-label={`Question ${index + 1} options`}>
        {optionEntries.map(([letter, text]) => {
          const isSelected = selectedOption === letter;
          return (
            <label
              key={letter}
              className={`flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                value={letter}
                checked={isSelected}
                onChange={() => onSelect(question.id, letter)}
                className="mt-1 h-4 w-4 text-[#2563EB] border-slate-300 focus:ring-[#2563EB]"
              />
              <span className="flex-1 text-sm sm:text-base text-[#0F172A] leading-snug">
                <span className="font-semibold mr-2 text-[#2563EB]">{letter}.</span>
                {text}
              </span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
