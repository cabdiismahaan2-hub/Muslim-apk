import React from 'react';
import { toArabicIndicNumber } from '../utils/arabic';

export const AppLogoMark: React.FC<{ className?: string }> = ({
  className = 'h-9 w-9',
}) => (
  <svg
    viewBox="0 0 44 44"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="qkLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#065F46" />
        <stop offset="55%" stopColor="#0F766E" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    {/* Eight-pointed Rub el Hizb star */}
    <rect
      x="8"
      y="8"
      width="28"
      height="28"
      rx="4"
      fill="url(#qkLogoGrad)"
      stroke="#D4AF37"
      strokeWidth="1.25"
    />
    <rect
      x="8"
      y="8"
      width="28"
      height="28"
      rx="4"
      transform="rotate(45 22 22)"
      fill="url(#qkLogoGrad)"
      stroke="#D4AF37"
      strokeWidth="1.25"
    />
    {/* Open Quran pages motif */}
    <path
      d="M14.5 17.5C17 16.5 19.8 17 22 18.6C24.2 17 27 16.5 29.5 17.5V27.5C27 26.5 24.2 27 22 28.6C19.8 27 17 26.5 14.5 27.5V17.5Z"
      fill="#FBF8F1"
      fillOpacity="0.95"
      stroke="#D4AF37"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <line
      x1="22"
      y1="18.6"
      x2="22"
      y2="28.6"
      stroke="#B48A3E"
      strokeWidth="1"
    />
  </svg>
);

interface RubElHizbBadgeProps {
  number: number;
  variant?: 'meccan' | 'medinan' | 'active';
}

export const RubElHizbBadge: React.FC<RubElHizbBadgeProps> = ({
  number,
  variant = 'meccan',
}) => {
  const strokeColor =
    variant === 'active'
      ? '#059669'
      : variant === 'medinan'
        ? '#0F766E'
        : '#B48A3E';
  const fillColor =
    variant === 'active'
      ? 'rgba(5, 150, 105, 0.14)'
      : variant === 'medinan'
        ? 'rgba(15, 118, 110, 0.1)'
        : 'rgba(180, 138, 62, 0.1)';

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 48 48"
        className="h-12 w-12"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="10"
          width="28"
          height="28"
          rx="2"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.35"
        />
        <rect
          x="10"
          y="10"
          width="28"
          height="28"
          rx="2"
          transform="rotate(45 24 24)"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.35"
        />
        <circle
          cx="24"
          cy="24"
          r="10.5"
          className="fill-[#FBF8F1] dark:fill-[#131B24]"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeOpacity="0.6"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-[#17191C] dark:text-[#F3EFE6] tabular-nums">
        {number}
      </span>
    </div>
  );
};

interface AyahRosetteProps {
  ayahNumber: number;
  isActive?: boolean;
}

export const AyahRosette: React.FC<AyahRosetteProps> = ({
  ayahNumber,
  isActive = false,
}) => {
  const stroke = isActive ? '#059669' : '#B48A3E';
  const fill = isActive ? '#065F46' : 'rgba(180, 138, 62, 0.12)';

  return (
    <span
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center relative select-none"
      title={`Aayadda ${ayahNumber}`}
    >
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r="15.5"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.25"
        />
        <circle
          cx="20"
          cy="20"
          r="12"
          fill="none"
          stroke={stroke}
          strokeWidth="0.75"
          strokeDasharray="2 2"
          strokeOpacity={isActive ? 0.6 : 0.75}
        />
        <circle cx="20" cy="3" r="1.3" fill={stroke} />
        <circle cx="20" cy="37" r="1.3" fill={stroke} />
        <circle cx="3" cy="20" r="1.3" fill={stroke} />
        <circle cx="37" cy="20" r="1.3" fill={stroke} />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center font-arabic text-sm font-bold leading-none ${
          isActive
            ? 'text-[#FBF8F1]'
            : 'text-[#17191C] dark:text-[#F3EFE6]'
        }`}
      >
        {toArabicIndicNumber(ayahNumber)}
      </span>
    </span>
  );
};

export const BismillahCalligraphy: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div className={`flex flex-col items-start gap-2 ${className}`}>
    <p
      dir="rtl"
      lang="ar"
      className="font-quran text-2xl sm:text-3xl leading-[2] text-[#065F46] dark:text-[#34D399]"
    >
      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
    </p>
    <div className="flex items-center gap-3">
      <span className="h-px w-10 bg-[#B48A3E]/60" aria-hidden="true" />
      <span
        dir="rtl"
        lang="ar"
        className="font-arabic text-lg text-[#5B21B6] dark:text-[#C4B5FD]"
      >
        الْقُرْآنُ الْكَرِيمُ
      </span>
      <span className="h-px w-10 bg-[#B48A3E]/60" aria-hidden="true" />
    </div>
  </div>
);
