import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  featured?: boolean;
}

export function Card({
  children,
  className,
  hoverable = false,
  featured = false,
  ...props
}: CardProps) {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-white dark:bg-neutral-900 border border-[#e6e8ec] dark:border-neutral-800 rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200',
          featured &&
            'border-blue-300/90 border-t-[3px] border-t-blue-600 shadow-[0_10px_28px_-10px_rgba(37,99,235,0.16)]',
          hoverable &&
            'hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.14)] hover:-translate-y-0.5 cursor-pointer',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={twMerge(clsx('p-6 pb-3', className))} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={twMerge(
        clsx('text-[16px] font-bold text-neutral-900 dark:text-neutral-100 tracking-[-0.02em] leading-snug', className)
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={twMerge(
        clsx('text-[13px] text-slate-500 dark:text-neutral-400 mt-1 leading-relaxed', className)
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={twMerge(clsx('px-6 py-4', className))} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(
        clsx('px-6 pb-6 pt-3 flex items-center justify-between', className)
      )}
      {...props}
    >
      {children}
    </div>
  );
}
