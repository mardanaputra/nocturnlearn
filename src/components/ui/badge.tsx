import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
  children: React.ReactNode;
  variant?:
    | 'default'
    | 'secondary'
    | 'outline'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'blue'
    | 'yellow';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
}: BadgeProps) {
  const base = 'inline-flex items-center gap-1 font-semibold rounded-full select-none tracking-[-0.01em]';

  const variants = {
    default: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950',
    secondary: 'bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-200',
    outline: 'border border-[#e2e5ea] dark:border-neutral-700 text-slate-700 dark:text-neutral-300 bg-white dark:bg-neutral-900',
    success: 'bg-emerald-50/90 text-emerald-700 border border-emerald-200/90 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/60',
    warning: 'bg-amber-50/90 text-amber-800 border border-amber-200/90 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    yellow: 'bg-amber-100 text-amber-900 border border-amber-300/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/60',
    danger: 'bg-red-50 text-red-700 border border-red-200/80 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/60',
    info: 'bg-blue-50/90 text-blue-700 border border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
    blue: 'bg-blue-600 text-white border border-blue-600',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  return (
    <span className={twMerge(clsx(base, variants[variant], sizes[size], className))}>
      {children}
    </span>
  );
}
