import React from 'react';
import { NOCTURN_BAT_PATH, NOCTURN_BAT_VIEWBOX } from './nocturn-bat-path';

interface NocturnLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  inverted?: boolean;
  iconOnly?: boolean;
}

export function NocturnBatIcon({
  className = '',
  size = 28,
  fill = 'currentColor',
}: {
  className?: string;
  size?: number;
  fill?: string;
}) {
  const height = Math.round(size * (469 / 706));
  return (
    <svg
      width={size}
      height={height}
      viewBox={NOCTURN_BAT_VIEWBOX}
      fill={fill}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={NOCTURN_BAT_PATH} fillRule="evenodd" />
    </svg>
  );
}

export function NocturnLogo({
  className = '',
  size = 'md',
  showWordmark = true,
  inverted = false,
  iconOnly = false,
}: NocturnLogoProps) {
  const sizeMap = {
    sm: { iconWidth: 24, container: 'w-8 h-8', text: 'text-base' },
    md: { iconWidth: 32, container: 'w-10 h-10', text: 'text-lg' },
    lg: { iconWidth: 42, container: 'w-13 h-13', text: 'text-xl' },
    xl: { iconWidth: 56, container: 'w-16 h-16', text: 'text-2xl' },
  };

  const { iconWidth, container, text: textSize } = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      {/* User's Exact Bat Emblem */}
      <div
        className={`flex items-center justify-center rounded-xl transition-all hover:scale-105 p-1.5 shadow-sm ${
          inverted
            ? 'bg-white text-black'
            : 'bg-black text-white dark:bg-white dark:text-black'
        } ${container}`}
      >
        <NocturnBatIcon size={iconWidth} />
      </div>

      {showWordmark && !iconOnly && (
        <div className="flex flex-col">
          <span className={`${textSize} font-bold tracking-tight text-neutral-900 dark:text-neutral-50`}>
            Nocturn<span className="font-light text-neutral-500">Learn</span>
          </span>
          {size === 'xl' && (
            <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-widest -mt-0.5">
              Knowledge Never Sleeps
            </span>
          )}
        </div>
      )}
    </div>
  );
}
