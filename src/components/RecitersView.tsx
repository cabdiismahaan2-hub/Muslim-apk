import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Headphones,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import type { Reciter } from '../types/quran';
import { getReciterPhotoUrl } from '../utils/reciterImages';

interface ReciterAvatarProps {
  reciter: Pick<Reciter, 'edition' | 'name' | 'imageUrl'>;
  isSelected?: boolean;
  sizeClass?: string;
}

export const ReciterAvatar: React.FC<ReciterAvatarProps> = ({
  reciter,
  isSelected = false,
  sizeClass = 'h-11 w-11',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = getReciterPhotoUrl(reciter);

  if (photoUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-lg border ${
          isSelected
            ? 'border-[#065F46] ring-2 ring-[#065F46]/25 dark:border-[#34D399]'
            : 'border-[#B48A3E]/30 dark:border-[#D4AF37]/30'
        } bg-[#F3EDE0] dark:bg-[#0B1118]`}
      >
        <img
          src={photoUrl}
          alt={reciter.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-lg ${
        isSelected
          ? 'bg-[#065F46] text-[#FBF8F1]'
          : 'bg-[#1E3A8A]/10 dark:bg-[#1E3A8A]/30 text-[#1E3A8A] dark:text-[#60A5FA]'
      }`}
    >
      <Headphones className="h-5 w-5" aria-hidden="true" />
    </div>
  );
};

interface RecitersViewProps {
  reciters: Reciter[];
  defaultReciter: string;
  selectedReciter: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectReciter: (edition: string) => void;
  onStartListening: (edition: string) => void;
  onBack: () => void;
}

export const RecitersView: React.FC<RecitersViewProps> = ({
  reciters,
  defaultReciter,
  selectedReciter,
  isLoading,
  error,
  onRetry,
  onSelectReciter,
  onStartListening,
  onBack,
}) => {
  const defaultReciterName =
    reciters.find((reciter) => reciter.edition === defaultReciter)?.name ||
    defaultReciter;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] px-4 py-2 text-sm font-medium text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Dib u noqo</span>
        </button>
      </div>

      <div className="space-y-2 border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
          Qaariga Codka Qur&apos;aanka
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#17191C]/70 dark:text-[#F3EFE6]/70">
          Dooro qaariga aad jeceshahay inaad ku dhageysato Qur&apos;aanka.
          Qaariga caadiga ah waa {defaultReciterName} ({defaultReciter}).
        </p>
      </div>

      {isLoading && (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm font-medium text-[#065F46] dark:text-[#34D399]">
            Liiska qaariga waa la soo dejinayaa...
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-[#B48A3E]/20 bg-white dark:bg-[#131B24] animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-6 text-center space-y-4"
        >
          <p className="text-sm text-[#17191C]/80 dark:text-[#F3EFE6]/80">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2 text-sm font-medium text-white hover:bg-[#0F766E] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Dib u isku day</span>
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reciters.map((reciter) => {
            const isSelected = reciter.edition === selectedReciter;
            const isDefault = reciter.edition === defaultReciter;

            return (
              <div
                key={reciter.edition}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-[#065F46] dark:border-[#34D399] bg-[#065F46]/[0.05] dark:bg-[#065F46]/20'
                    : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ReciterAvatar reciter={reciter} isSelected={isSelected} />
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-[#17191C] dark:text-[#F3EFE6]">
                        {reciter.name}
                      </h2>
                      <p className="text-xs text-[#17191C]/60 dark:text-[#F3EFE6]/60">
                        {reciter.style ? `${reciter.style} · ` : ''}
                        {reciter.edition}
                        {isDefault ? ' · Qaariga Caadiga ah' : ''}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectReciter(reciter.edition)}
                    className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'border-[#065F46] bg-[#065F46] text-[#FBF8F1]'
                        : 'border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isSelected ? 'La Doortay' : 'Dooro Qaariga'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartListening(reciter.edition)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#1E3A8A]/30 dark:border-[#60A5FA]/35 bg-[#1E3A8A]/5 dark:bg-[#1E3A8A]/20 px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] dark:text-[#93C5FD] hover:bg-[#1E3A8A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tijaabi Codka</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
