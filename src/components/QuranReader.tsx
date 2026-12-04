import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { AudioTrackQueue } from '../hooks/useQuranAudio';
import { fetchSurahVerses } from '../services/quranApi';
import type {
  BookmarkedAyah,
  Reciter,
  Surah,
  SurahVersesResponse,
  Verse,
} from '../types/quran';
import { cleanBomOnly, formatRevelationSomali } from '../utils/arabic';
import { AyahRosette } from './IslamicOrnaments';

interface QuranReaderProps {
  surahNumber: number;
  allSurahs: Surah[];
  reciters: Reciter[];
  selectedReciter: string;
  onChangeReciter: (edition: string) => void;
  onSelectSurah: (surahNumber: number) => void;
  onBackHome: () => void;
  activeAudioSurahNumber: number | null;
  activeAudioAyahNumber: number | null;
  activeAudioReciter: string | null;
  isAudioPlaying: boolean;
  isAudioBuffering: boolean;
  onPlayAyah: (queue: AudioTrackQueue, ayahNumber: number, playAll: boolean) => void;
  onPlayAllSurah: (queue: AudioTrackQueue) => void;
  onPauseAudio: () => void;
  bookmarks: BookmarkedAyah[];
  onToggleBookmark: (bookmark: BookmarkedAyah) => void;
  highlightAyahNumber?: number | null;
}

export const QuranReader: React.FC<QuranReaderProps> = ({
  surahNumber,
  allSurahs,
  reciters,
  selectedReciter,
  onChangeReciter,
  onSelectSurah,
  onBackHome,
  activeAudioSurahNumber,
  activeAudioAyahNumber,
  activeAudioReciter,
  isAudioPlaying,
  isAudioBuffering,
  onPlayAyah,
  onPlayAllSurah,
  onPauseAudio,
  bookmarks,
  onToggleBookmark,
  highlightAyahNumber,
}) => {
  const [data, setData] = useState<SurahVersesResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [arabicFontStep, setArabicFontStep] = useState<number>(2); // 0..4

  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchSurahVerses(surahNumber, selectedReciter, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setData(response);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Aayadaha suuraddan lama soo dejin karin.'
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [surahNumber, selectedReciter, retryCount]);

  // Smooth scroll to active playing Ayah or bookmarked Ayah
  useEffect(() => {
    const targetAyah =
      activeAudioSurahNumber === surahNumber && activeAudioAyahNumber
        ? activeAudioAyahNumber
        : highlightAyahNumber;

    if (!targetAyah || isLoading) return;
    const el = ayahRefs.current[targetAyah];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [
    surahNumber,
    activeAudioSurahNumber,
    activeAudioAyahNumber,
    highlightAyahNumber,
    isLoading,
  ]);

  const surahMeta = useMemo(() => {
    return allSurahs.find((s) => s.number === surahNumber) || null;
  }, [allSurahs, surahNumber]);

  const reciterName = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter)?.name ||
      'Mishary Rashid Alafasy'
    );
  }, [reciters, selectedReciter]);

  const audioQueue: AudioTrackQueue | null = useMemo(() => {
    if (!data) return null;
    return {
      surahNumber: data.surah.number,
      surahEnglishName: data.surah.englishName,
      surahArabicName: data.surah.name,
      reciterEdition: selectedReciter,
      reciterName,
      items: data.verses.map((v) => ({
        ayahNumber: v.number,
        url: v.audioUrl,
      })),
    };
  }, [data, selectedReciter, reciterName]);

  const isThisSurahPlaying =
    activeAudioSurahNumber === surahNumber &&
    activeAudioReciter === selectedReciter &&
    isAudioPlaying;

  const fontSizeClasses = [
    'text-[24px] sm:text-[26px]',
    'text-[27px] sm:text-[30px]',
    'text-[30px] sm:text-[34px]',
    'text-[34px] sm:text-[38px]',
    'text-[38px] sm:text-[42px]',
  ];

  const isBookmarked = (ayahNum: number) =>
    bookmarks.some(
      (b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNum
    );

  const handleBookmarkClick = (verse: Verse) => {
    if (!data) return;
    onToggleBookmark({
      surahNumber: data.surah.number,
      surahName: data.surah.name,
      surahEnglishName: data.surah.englishName,
      ayahNumber: verse.number,
      text: cleanBomOnly(verse.text),
      savedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      {/* Top Reader Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B48A3E]/25 bg-white px-4 py-2 text-sm font-medium text-[#17191C] hover:border-[#065F46] hover:text-[#065F46] transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Ku noqo Suuradaha</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Font Size Controls */}
          <div
            className="inline-flex items-center rounded-lg border border-[#B48A3E]/25 bg-white p-1"
            aria-label="Cabbirka farta Carabiga"
          >
            <button
              type="button"
              onClick={() => setArabicFontStep((s) => Math.max(0, s - 1))}
              disabled={arabicFontStep === 0}
              aria-label="Yaree farta Carabiga"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#17191C]/75 hover:bg-[#F3EDE0] disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 text-xs font-medium text-[#17191C]/70 select-none">
              Far
            </span>
            <button
              type="button"
              onClick={() => setArabicFontStep((s) => Math.min(4, s + 1))}
              disabled={arabicFontStep === 4}
              aria-label="Weynee farta Carabiga"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#17191C]/75 hover:bg-[#F3EDE0] disabled:opacity-35 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Previous / Next Surah Navigation */}
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectSurah(surahNumber - 1)}
              disabled={surahNumber <= 1}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#B48A3E]/25 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#17191C] hover:border-[#065F46] hover:text-[#065F46] disabled:opacity-35 disabled:pointer-events-none whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Suuraddii Hore</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSurah(surahNumber + 1)}
              disabled={surahNumber >= 114}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#B48A3E]/25 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#17191C] hover:border-[#065F46] hover:text-[#065F46] disabled:opacity-35 disabled:pointer-events-none whitespace-nowrap cursor-pointer"
            >
              <span>Suuradda Xigta</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Surah Header Banner */}
      <section
        aria-label="Faahfaahinta suuradda"
        className="rounded-2xl border border-[#B48A3E]/30 bg-gradient-to-br from-[#065F46] via-[#0F766E] to-[#1E3A8A] p-6 sm:p-8 text-[#FBF8F1]"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#D4AF37] tabular-nums">
              Suuradda {surahNumber} ee 114
              {surahMeta
                ? ` · ${formatRevelationSomali(surahMeta.revelationType)}`
                : ''}
              {data || surahMeta
                ? ` · ${(data?.surah.numberOfAyahs ?? surahMeta?.numberOfAyahs) || 0} Aayadood`
                : ''}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {data?.surah.englishName ?? surahMeta?.englishName ?? `Surah ${surahNumber}`}
              </h1>
              {surahMeta?.englishNameTranslation && (
                <span className="text-sm text-[#FBF8F1]/80">
                  {surahMeta.englishNameTranslation}
                </span>
              )}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-3xl sm:text-4xl font-bold text-[#FBF8F1] pt-1"
            >
              {data?.surah.name ?? surahMeta?.name ?? ''}
            </p>
          </div>

          {/* Reciter Selection & Play-All-Surah Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="reader-reciter-select"
                className="text-xs font-medium text-[#FBF8F1]/80"
              >
                Qaariga Codka
              </label>
              <select
                id="reader-reciter-select"
                value={selectedReciter}
                onChange={(e) => onChangeReciter(e.target.value)}
                className="min-h-[44px] rounded-lg border border-[#FBF8F1]/25 bg-[#17191C]/35 px-3.5 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none cursor-pointer"
              >
                {reciters.length > 0 ? (
                  reciters.map((reciter) => (
                    <option
                      key={reciter.edition}
                      value={reciter.edition}
                      className="bg-[#17191C] text-white"
                    >
                      {reciter.name}
                    </option>
                  ))
                ) : (
                  <option value="ar.alafasy" className="bg-[#17191C] text-white">
                    Mishary Rashid Alafasy
                  </option>
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <span className="hidden sm:block text-xs text-transparent select-none">
                Dhageyso
              </span>
              <button
                type="button"
                disabled={!audioQueue || isLoading}
                onClick={() => {
                  if (!audioQueue) return;
                  if (isThisSurahPlaying) {
                    onPauseAudio();
                  } else {
                    onPlayAllSurah(audioQueue);
                  }
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#17191C] hover:bg-[#e2be49] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {isAudioBuffering && activeAudioSurahNumber === surahNumber ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : isThisSurahPlaying ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isThisSurahPlaying
                    ? 'Jooji Dhageysiga'
                    : 'Dhageyso Suuradda oo Dhan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Loading State */}
      {isLoading && (
        <div
          aria-live="polite"
          className="rounded-2xl border border-[#B48A3E]/25 bg-white p-8 space-y-6"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-[#065F46]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Aayadaha suuradda waa la soo dejinayaa...</span>
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-[#F3EDE0]/70 animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      {/* Error State with Retry */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-8 text-center space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#17191C]">
              Aayadaha lama soo dejin karin
            </h2>
            <p className="text-sm text-[#17191C]/75">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Dib u isku day</span>
          </button>
        </div>
      )}

      {/* Authentic Uthmani Verses List */}
      {!isLoading && !error && data && (
        <div className="space-y-4">
          {data.verses.map((verse) => {
            const isVerseActive =
              activeAudioSurahNumber === surahNumber &&
              activeAudioAyahNumber === verse.number &&
              activeAudioReciter === selectedReciter;
            const isVersePlaying = isVerseActive && isAudioPlaying;
            const saved = isBookmarked(verse.number);

            return (
              <article
                key={verse.globalNumber}
                ref={(el) => {
                  ayahRefs.current[verse.number] = el;
                }}
                className={`rounded-2xl border p-5 sm:p-7 transition-colors ${
                  isVerseActive
                    ? 'border-[#065F46] bg-[#065F46]/[0.05]'
                    : 'border-[#B48A3E]/25 bg-white'
                }`}
              >
                {/* Authentic RTL Uthmani Arabic Text */}
                <div
                  dir="rtl"
                  lang="ar"
                  className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <p
                    className={`font-quran ${fontSizeClasses[arabicFontStep]} leading-[2.35] text-[#17191C] text-right flex-1`}
                  >
                    {cleanBomOnly(verse.text)}
                  </p>
                  <div className="flex justify-end sm:pt-2 shrink-0">
                    <AyahRosette
                      ayahNumber={verse.number}
                      isActive={isVerseActive}
                    />
                  </div>
                </div>

                {/* Divider & Ayah Controls */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#B48A3E]/15 pt-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#17191C]/60 tabular-nums">
                    <span className="font-medium text-[#1E3A8A]">
                      Aayadda {verse.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Juz {verse.juz}</span>
                    <span aria-hidden="true">·</span>
                    <span>Bogga {verse.page}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBookmarkClick(verse)}
                      aria-pressed={saved}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        saved
                          ? 'border-[#5B21B6]/35 bg-[#5B21B6]/10 text-[#5B21B6]'
                          : 'border-[#B48A3E]/25 bg-[#FBF8F1] text-[#17191C]/75 hover:border-[#5B21B6]/45 hover:text-[#5B21B6]'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{saved ? 'La Keydiyay' : 'Keydi'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!audioQueue}
                      onClick={() => {
                        if (!audioQueue) return;
                        onPlayAyah(audioQueue, verse.number, false);
                      }}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isVersePlaying
                          ? 'bg-[#065F46] text-[#FBF8F1]'
                          : 'border border-[#065F46]/30 bg-[#065F46]/10 text-[#065F46] hover:bg-[#065F46] hover:text-[#FBF8F1]'
                      }`}
                    >
                      {isVerseActive && isAudioBuffering ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : isVersePlaying ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{isVersePlaying ? 'Jooji' : 'Dhageyso'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
