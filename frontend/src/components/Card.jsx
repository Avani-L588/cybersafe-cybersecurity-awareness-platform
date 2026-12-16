import React from 'react';

export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`bg-white border border-slate-200/90 rounded-2xl shadow-sm ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
