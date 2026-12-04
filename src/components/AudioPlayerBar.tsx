import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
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
  onOpenReciters: () => void;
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
  onOpenReciters,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!state.queue) return null;

  const {
    queue,
    currentIndex,
    isPlaying,
    isBuffering,
    playAllMode,
    currentTime,
    duration,
    error,
  } = state;
  const totalItems = queue.items.length;
  const canPrev = currentIndex > 0;
  const canNext = currentIndex + 1 < totalItems;
  const progressMax = duration > 0 ? duration : 100;
  const progressValue = duration > 0 ? Math.min(currentTime, duration) : 0;
  const progressPercent =
    duration > 0 ? Math.min(100, (progressValue / duration) * 100) : 0;

  return (
    <>
      {/* Expanded Full Audio Player Sheet */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Qalabka dhageysiga Qur'aanka oo buuxa"
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#B48A3E]/35 bg-gradient-to-br from-[#0E1821] via-[#13222E] to-[#0B1118] text-[#FBF8F1] p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#D4AF37]">
                Dhageysiga Qur&apos;aanka (Online)
              </span>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Yaree qalabka codka"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#FBF8F1]/75 hover:bg-white/10 cursor-pointer"
              >
                <ChevronDown className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="text-center space-y-2">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-3xl font-bold text-[#D4AF37]"
              >
                {queue.surahArabicName}
              </p>
              <h2 className="font-display text-2xl font-bold text-white">
                {queue.surahEnglishName}
              </h2>
              <p className="text-sm text-[#FBF8F1]/80 tabular-nums">
                {activeItem
                  ? `Aayadda ${activeItem.ayahNumber} ee ${totalItems}`
                  : 'Diyaarinta codka...'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  onOpenReciters();
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#D4AF37] hover:bg-[#D4AF37]/20 cursor-pointer"
              >
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{queue.reciterName} · Beddel</span>
              </button>
            </div>

            {/* Interactive Seek Bar */}
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={progressMax}
                step={0.1}
                value={progressValue}
                onChange={(e) => onSeek(Number(e.target.value))}
                disabled={!duration}
                aria-label="Halka uu marayo codku"
                className="w-full accent-[#D4AF37] cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs text-[#FBF8F1]/70 tabular-nums">
                <span>{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-[#F472B6]/40 bg-[#BE185D]/20 p-3 text-center space-y-2">
                <p className="text-xs text-[#FBCFE8]">{error}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#BE185D] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dib u isku day</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExpanded(false);
                      onOpenReciters();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#D4AF37] cursor-pointer"
                  >
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dooro Qaari Kale</span>
                  </button>
                </div>
              </div>
            )}

            {/* Main Controls */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canPrev}
                aria-label="Aayaddii hore"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
              >
                <SkipBack className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'Jooji codka' : 'Daar codka'}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#059669] to-[#0D9488] text-white shadow-lg hover:opacity-95 cursor-pointer"
              >
                {isBuffering ? (
                  <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause className="h-7 w-7" aria-hidden="true" />
                ) : (
                  <Play className="h-7 w-7 translate-x-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!canNext}
                aria-label="Aayadda xigta"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
              >
                <SkipForward className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onTogglePlayAll}
                aria-pressed={playAllMode}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  playAllMode
                    ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]'
                    : 'border-white/20 text-white/75'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {playAllMode ? 'Dhageysi Xiriir ah: Shidan' : 'Hal Aayad Keliya'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  onOpenCurrentSurah(queue.surahNumber);
                }}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                Fur Suuradda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Docked Mini / Desktop Player Bar */}
      <aside
        aria-label="Qalabka dhageysiga Qur'aanka"
        className="fixed bottom-16 md:bottom-0 inset-x-0 z-40 border-t border-[#B48A3E]/30 bg-[#17191C] text-[#FBF8F1] shadow-2xl"
      >
        {/* Interactive Progress Strip */}
        <div className="relative w-full h-1.5 bg-[#FBF8F1]/15">
          <div
            className="h-full bg-gradient-to-r from-[#059669] via-[#0D9488] to-[#D4AF37] transition-[width] duration-150"
            style={{ width: `${progressPercent}%` }}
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

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 py-1.5 sm:px-6 sm:py-2.5">
          {/* Track Info */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="Ballari qalabka codka"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37] hover:bg-white/20 cursor-pointer"
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenCurrentSurah(queue.surahNumber)}
              className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
            >
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs sm:text-sm font-semibold text-[#FBF8F1]">
                  {queue.surahEnglishName}
                </span>
                {activeItem && (
                  <span className="shrink-0 text-[11px] sm:text-xs text-[#D4AF37] tabular-nums">
                    · Aayadda {activeItem.ayahNumber}
                    {totalItems > 0 ? ` / ${totalItems}` : ''}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] sm:text-xs text-[#FBF8F1]/65">
                {error ? (
                  <span className="text-[#F472B6]">{error}</span>
                ) : (
                  queue.reciterName
                )}
              </p>
            </button>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {error ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#BE185D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#BE185D]/90 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dib u isku day</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenReciters}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-1.5 text-xs font-medium text-[#D4AF37] hover:bg-[#D4AF37]/25 cursor-pointer whitespace-nowrap"
                >
                  <span>Qaari Kale</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onPrevious}
                  disabled={!canPrev}
                  aria-label="Aayaddii hore"
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-[#FBF8F1]/80 hover:bg-[#FBF8F1]/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  aria-label={isPlaying ? 'Jooji codka' : 'Daar codka'}
                  className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#059669] text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
                >
                  {isBuffering ? (
                    <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" aria-hidden="true" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 sm:h-5 sm:w-5 translate-x-0.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  disabled={!canNext}
                  aria-label="Aayadda xigta"
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-[#FBF8F1]/80 hover:bg-[#FBF8F1]/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Desktop Timestamp, Reciter, Play All Toggle & Close */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span className="hidden lg:inline text-xs text-[#FBF8F1]/70 tabular-nums whitespace-nowrap">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>

            <button
              type="button"
              onClick={onOpenReciters}
              title="Beddel qaariga"
              className="hidden md:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-medium text-[#FBF8F1]/80 hover:text-white hover:border-[#D4AF37]/50 whitespace-nowrap cursor-pointer"
            >
              <Headphones className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Qaariga</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlayAll}
              aria-pressed={playAllMode}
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
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-[#FBF8F1]/65 hover:bg-[#FBF8F1]/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
