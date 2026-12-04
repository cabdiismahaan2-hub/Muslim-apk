import React from 'react';
import { Check, Headphones, RefreshCw, Volume2 } from 'lucide-react';
import type { Reciter } from '../types/quran';

interface RecitersViewProps {
  reciters: Reciter[];
  defaultReciter: string;
  selectedReciter: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectReciter: (edition: string) => void;
  onStartListening: (edition: string) => void;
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
}) => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-2 border-b border-[#B48A3E]/20 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C]">
          Qaariga Codka Qur&apos;aanka
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#17191C]/70">
          Dooro qaariga aad jeceshahay inaad ku dhageysato Qur&apos;aanka.
          Qaariga rasmiga ah waa Mishary Rashid Alafasy.
        </p>
      </div>

      {isLoading && (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm font-medium text-[#065F46]">
            Liiska qaariga waa la soo dejinayaa...
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-[#B48A3E]/20 bg-white animate-pulse"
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
          <p className="text-sm text-[#17191C]/80">{error}</p>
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
                    ? 'border-[#065F46] bg-[#065F46]/[0.04]'
                    : 'border-[#B48A3E]/25 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-[#065F46] text-[#FBF8F1]'
                          : 'bg-[#1E3A8A]/10 text-[#1E3A8A]'
                      }`}
                    >
                      <Headphones className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-[#17191C]">
                        {reciter.name}
                      </h2>
                      <p className="text-xs text-[#17191C]/60">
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
                        : 'border-[#B48A3E]/30 bg-[#FBF8F1] text-[#17191C] hover:border-[#065F46] hover:text-[#065F46]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{isSelected ? 'La Doortay' : 'Dooro Qaariga'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartListening(reciter.edition)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#1E3A8A]/30 bg-[#1E3A8A]/5 px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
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
