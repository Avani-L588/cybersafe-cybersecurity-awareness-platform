import React from 'react';

const VARIANTS = {
  primary: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm focus-visible:ring-2 focus-visible:ring-[#3B82F6]',
  secondary: 'bg-[#111C35] hover:bg-[#0B1220] text-white shadow-sm',
  outline: 'border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A]',
  ghost: 'bg-transparent hover:bg-slate-100 text-[#0F172A]',
  danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm',
  cyan: 'bg-[#22D3EE] hover:bg-cyan-300 text-[#0B1220] font-semibold shadow-sm',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm sm:text-base rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
