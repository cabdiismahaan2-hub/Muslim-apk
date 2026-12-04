import React from 'react';
import {
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import type { AudioPlayerState } from '../hooks/useQuranAudio';
import type { SurahAudioItem } from '../types/quran';
import { formatDuration } from '../utils/arabic';

interface AudioPlayerBarProps {
  state: AudioPlayerState;
  activeItem: SurahAudioItem | null;
  onTogglePlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onTogglePlayAll: () => void;
  onRetry: () => void;
  onClose: () => void;
  onOpenCurrentSurah: (surahNumber: number) => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  state,
  activeItem,
  onTogglePlayPause,
  onPrevious,
  onNext,
  onSeek,
  onTogglePlayAll,
  onRetry,
  onClose,
  onOpenCurrentSurah,
}) => {
  if (!state.queue) return null;

  const { queue, currentIndex, isPlaying, isBuffering, playAllMode, currentTime, duration, error } =
    state;
  const totalItems = queue.items.length;
  const canPrev = currentIndex > 0;
  const canNext = currentIndex + 1 < totalItems;
  const progressMax = duration > 0 ? duration : 100;
  const progressValue = duration > 0 ? Math.min(currentTime, duration) : 0;

  return (
    <aside
      aria-label="Qalabka dhageysiga Qur'aanka"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#B48A3E]/30 bg-[#17191C] text-[#FBF8F1] shadow-2xl"
    >
      {/* Slim interactive seek strip at top edge for mobile & desktop */}
      <div className="relative w-full h-1.5 bg-[#FBF8F1]/15">
        <div
          className="h-full bg-gradient-to-r from-[#059669] via-[#0D9488] to-[#D4AF37] transition-[width] duration-150"
          style={{
            width: duration > 0 ? `${Math.min(100, (progressValue / duration) * 100)}%` : '0%',
          }}
        />
        <input
          type="range"
          min={0}
          max={progressMax}
          step={0.1}
          value={progressValue}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Halka uu marayo codku"
          disabled={!duration}
          className="absolute inset-0 h-3 -top-1 w-full cursor-pointer opacity-0"
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6 sm:py-2.5">
        {/* Track Info */}
        <button
          type="button"
          onClick={() => onOpenCurrentSurah(queue.surahNumber)}
          className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        >
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-[#FBF8F1]">
              {queue.surahEnglishName}
            </span>
            {activeItem && (
              <span className="shrink-0 text-xs text-[#D4AF37] tabular-nums">
                · Aayadda {activeItem.ayahNumber}
                {totalItems > 0 ? ` / ${totalItems}` : ''}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-[#FBF8F1]/65">
            {error ? (
              <span className="text-[#F472B6]">{error}</span>
            ) : (
              queue.reciterName
            )}
          </p>
        </button>

        {/* Playback Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {error ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#BE185D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#BE185D]/90 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dib u isku day</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canPrev}
                aria-label="Aayaddii hore"
                title="Aayaddii hore"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#FBF8F1]/80 hover:bg-[#FBF8F1]/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <SkipBack className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'Jooji codka' : 'Daar codka'}
                title={isPlaying ? 'Jooji' : 'Daar'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#059669] text-white hover:bg-[#0D9488] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
              >
                {isBuffering ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Play className="h-5 w-5 translate-x-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!canNext}
                aria-label="Aayadda xigta"
                title="Aayadda xigta"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#FBF8F1]/80 hover:bg-[#FBF8F1]/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Desktop Timestamp + Play All Toggle + Close */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden md:inline text-xs text-[#FBF8F1]/70 tabular-nums whitespace-nowrap">
            {formatDuration(currentTime)} / {formatDuration(duration)}
          </span>

          <button
            type="button"
            onClick={onTogglePlayAll}
            aria-pressed={playAllMode}
            title={
              playAllMode
                ? 'Dhageysi xiriir ah wuu shidan yahay'
                : 'Dhageysi hal aayad oo keliya'
            }
            className={`hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              playAllMode
                ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]'
                : 'border-[#FBF8F1]/20 text-[#FBF8F1]/65 hover:text-[#FBF8F1]'
            }`}
          >
            <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{playAllMode ? 'Xiriir: Shidan' : 'Xiriir: Dami'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Xir qalabka codka"
            title="Xir"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#FBF8F1]/65 hover:bg-[#FBF8F1]/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
