import React from 'react';

interface NocturnLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  inverted?: boolean;
}

export function NocturnLogo({
  className = '',
  size = 'md',
  showWordmark = true,
  inverted = false,
}: NocturnLogoProps) {
  const sizeMap = {
    sm: { icon: 20, text: 'text-base' },
    md: { icon: 26, text: 'text-lg' },
    lg: { icon: 34, text: 'text-xl' },
    xl: { icon: 44, text: 'text-2xl' },
  };

  const { icon: iconSize, text: textSize } = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      {/* Geometric Minimalist Bat Emblem */}
      <div
        className={`flex items-center justify-center rounded-lg transition-transform hover:scale-105 ${
          inverted ? 'bg-white text-black' : 'bg-black text-white dark:bg-white dark:text-black'
        }`}
        style={{ width: iconSize + 12, height: iconSize + 12 }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Geometric bat wings and ears */}
          <path d="M12 4L14 8L18 7L16 11L22 13L17 16L19 20L12 17L5 20L7 16L2 13L8 11L6 7L10 8L12 4Z" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 4L14 8L18 7L16 11L22 13L17 16L19 20L12 17L5 20L7 16L2 13L8 11L6 7L10 8L12 4Z" />
          <circle cx="10" cy="11" r="0.8" fill="currentColor" />
          <circle cx="14" cy="11" r="0.8" fill="currentColor" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col">
          <span className={`${textSize} font-bold tracking-tight text-neutral-900 dark:text-neutral-50`}>
            Nocturn<span className="font-light text-neutral-500">Learn</span>
          </span>
          {size === 'xl' && (
            <span className="text-xs font-medium text-neutral-400 uppercase tracking-widest -mt-1">
              Knowledge Never Sleeps
            </span>
          )}
        </div>
      )}
    </div>
  );
}
