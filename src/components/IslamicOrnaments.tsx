import React from 'react';
import { toArabicIndicNumber } from '../utils/arabic';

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
      ? '#065F46'
      : variant === 'medinan'
        ? '#0F766E'
        : '#B48A3E';
  const fillColor =
    variant === 'active'
      ? 'rgba(6, 95, 70, 0.08)'
      : variant === 'medinan'
        ? 'rgba(15, 118, 110, 0.06)'
        : 'rgba(180, 138, 62, 0.07)';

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
          fill="#FBF8F1"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-[#17191C] tabular-nums">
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
  const stroke = isActive ? '#065F46' : '#B48A3E';
  const fill = isActive ? '#065F46' : 'rgba(180, 138, 62, 0.09)';
  const textColor = isActive ? '#FBF8F1' : '#17191C';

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
          strokeOpacity={isActive ? 0.55 : 0.7}
        />
        <circle cx="20" cy="3" r="1.3" fill={stroke} />
        <circle cx="20" cy="37" r="1.3" fill={stroke} />
        <circle cx="3" cy="20" r="1.3" fill={stroke} />
        <circle cx="37" cy="20" r="1.3" fill={stroke} />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-arabic text-sm font-bold leading-none"
        style={{ color: textColor }}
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
      className="font-quran text-2xl sm:text-3xl leading-[2] text-[#065F46]"
    >
      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
    </p>
    <div className="flex items-center gap-3">
      <span className="h-px w-10 bg-[#B48A3E]/60" aria-hidden="true" />
      <span
        dir="rtl"
        lang="ar"
        className="font-arabic text-lg text-[#5B21B6]"
      >
        الْقُرْآنُ الْكَرِيمُ
      </span>
      <span className="h-px w-10 bg-[#B48A3E]/60" aria-hidden="true" />
    </div>
  </div>
);
