import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Heart,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Share2,
} from 'lucide-react';
import type { AudioTrackQueue } from '../hooks/useQuranAudio';
import { fetchSurahVerses, getAyahAudioEndpoint } from '../services/quranApi';
import type {
  BookmarkedAyah,
  FavoriteSurah,
  Reciter,
  Surah,
  SurahVersesResponse,
  Verse,
} from '../types/quran';
import {
  cleanBomOnly,
  formatRevelationSomali,
  getSomaliSurahTranslation,
} from '../utils/arabic';
import { AyahRosette } from './IslamicOrnaments';

interface QuranReaderProps {
  surahNumber: number;
  allSurahs: Surah[];
  reciters: Reciter[];
  selectedReciter: string;
  onChangeReciter: (edition: string) => void;
  onOpenReciters: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onBackToList: () => void;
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
  favoriteSurahs: FavoriteSurah[];
  onToggleFavoriteSurah: (surah: Surah) => void;
  highlightAyahNumber?: number | null;
  arabicFontStep: number;
  onChangeArabicFontStep: (step: number) => void;
  onUpdateLastReadAyah: (surahNumber: number, ayahNumber: number) => void;
}

export const QuranReader: React.FC<QuranReaderProps> = ({
  surahNumber,
  allSurahs,
  reciters,
  selectedReciter,
  onChangeReciter,
  onOpenReciters,
  onSelectSurah,
  onBackToList,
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
  favoriteSurahs,
  onToggleFavoriteSurah,
  highlightAyahNumber,
  arabicFontStep,
  onChangeArabicFontStep,
  onUpdateLastReadAyah,
}) => {
  const [data, setData] = useState<SurahVersesResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);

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
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Aayadaha suuraddan lama soo dejin karin.'
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [surahNumber, selectedReciter, retryCount]);

  // Smooth scroll to active playing Ayah or bookmarked/searched Ayah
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

  // Keep lastRead synced with active playing Ayah in this Surah
  useEffect(() => {
    if (activeAudioSurahNumber === surahNumber && activeAudioAyahNumber) {
      onUpdateLastReadAyah(surahNumber, activeAudioAyahNumber);
    }
  }, [activeAudioSurahNumber, activeAudioAyahNumber, surahNumber, onUpdateLastReadAyah]);

  const surahMeta = useMemo(() => {
    return allSurahs.find((s) => s.number === surahNumber) || null;
  }, [allSurahs, surahNumber]);

  const isFavoriteSurah = useMemo(
    () => favoriteSurahs.some((f) => f.surahNumber === surahNumber),
    [favoriteSurahs, surahNumber]
  );

  const reciterName = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter)?.name ||
      'Mishary Rashid Alafasy'
    );
  }, [reciters, selectedReciter]);

  const hasPlayableAudio = useMemo(() => {
    // Every verse has a backend per-ayah endpoint fallback, even when the
    // verses response does not include a direct audioUrl for this reciter.
    return Boolean(data?.verses.length);
  }, [data]);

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
        url:
          typeof v.audioUrl === 'string' && v.audioUrl.trim().length > 0
            ? v.audioUrl
            : getAyahAudioEndpoint(v.globalNumber, selectedReciter),
      })),
    };
  }, [data, selectedReciter, reciterName]);

  const isThisSurahPlaying =
    activeAudioSurahNumber === surahNumber &&
    activeAudioReciter === selectedReciter &&
    isAudioPlaying;

  const fontSizeClasses = [
    'text-[22px] sm:text-[25px]',
    'text-[26px] sm:text-[29px]',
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
    onUpdateLastReadAyah(surahNumber, verse.number);
    onToggleBookmark({
      surahNumber: data.surah.number,
      surahName: data.surah.name,
      surahEnglishName: data.surah.englishName,
      ayahNumber: verse.number,
      globalNumber: verse.globalNumber,
      text: cleanBomOnly(verse.text),
      savedAt: new Date().toISOString(),
    });
  };

  const handleShareAyah = async (verse: Verse) => {
    if (!data) return;
    const cleanText = cleanBomOnly(verse.text);
    const shareText = `${cleanText}\n\n— ${data.surah.englishName} (${data.surah.name}), Aayadda ${verse.number} · Qur'aankayga`;

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `${data.surah.englishName} — Aayadda ${verse.number}`,
          text: shareText,
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopiedAyah(verse.number);
        window.setTimeout(() => {
          setCopiedAyah((prev) => (prev === verse.number ? null : prev));
        }, 2200);
      }
    } catch {
      // Clipboard blocked silently
    }
  };

  const handleFavoriteClick = () => {
    if (surahMeta) {
      onToggleFavoriteSurah(surahMeta);
    } else if (data) {
      onToggleFavoriteSurah({
        number: data.surah.number,
        name: data.surah.name,
        englishName: data.surah.englishName,
        englishNameTranslation: '',
        numberOfAyahs: data.surah.numberOfAyahs,
        revelationType: 'Meccan',
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      {/* Top Reader Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] px-4 py-2 text-sm font-medium text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] hover:text-[#065F46] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Liiska Suuradaha</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Font Size Controls */}
          <div
            className="inline-flex items-center rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] p-1"
            aria-label="Cabbirka farta Carabiga"
          >
            <button
              type="button"
              onClick={() =>
                onChangeArabicFontStep(Math.max(0, arabicFontStep - 1))
              }
              disabled={arabicFontStep === 0}
              aria-label="Yaree farta Carabiga"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#17191C]/75 dark:text-[#F3EFE6]/75 hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 text-xs font-medium text-[#17191C]/70 dark:text-[#F3EFE6]/70 select-none">
              Far
            </span>
            <button
              type="button"
              onClick={() =>
                onChangeArabicFontStep(Math.min(4, arabicFontStep + 1))
              }
              disabled={arabicFontStep === 4}
              aria-label="Weynee farta Carabiga"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#17191C]/75 dark:text-[#F3EFE6]/75 hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] disabled:opacity-35 cursor-pointer"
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
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] px-3 py-2 text-xs sm:text-sm font-medium text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] disabled:opacity-35 disabled:pointer-events-none whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Hore</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSurah(surahNumber + 1)}
              disabled={surahNumber >= 114}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] px-3 py-2 text-xs sm:text-sm font-medium text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] disabled:opacity-35 disabled:pointer-events-none whitespace-nowrap cursor-pointer"
            >
              <span>Xigta</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Surah Header Banner */}
      <section
        aria-label="Faahfaahinta suuradda"
        className="rounded-2xl border border-[#B48A3E]/30 bg-gradient-to-br from-[#065F46] via-[#0F766E] to-[#1E3A8A] p-6 sm:p-8 text-[#FBF8F1] shadow-sm"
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
                {data?.surah.englishName ??
                  surahMeta?.englishName ??
                  `Surah ${surahNumber}`}
              </h1>
              {(surahMeta?.englishNameTranslation ||
                getSomaliSurahTranslation(surahNumber)) && (
                <span className="text-sm text-[#FBF8F1]/80">
                  {getSomaliSurahTranslation(
                    surahNumber,
                    surahMeta?.englishNameTranslation ?? ''
                  )}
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

          {/* Reciter Selection, Favorite Surah & Play-All-Surah Controls */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-2.5">
              <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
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
                        {reciter.style ? ` (${reciter.style})` : ''}
                      </option>
                    ))
                  ) : (
                    <option value="ar.alafasy" className="bg-[#17191C] text-white">
                      Mishary Rashid Alafasy
                    </option>
                  )}
                </select>
              </div>

              <button
                type="button"
                onClick={onOpenReciters}
                title="Eeg dhammaan qaariyada"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#FBF8F1]/25 bg-[#17191C]/25 px-3.5 py-2 text-xs font-medium text-white hover:bg-[#17191C]/45 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>Qaariyada</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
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
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#17191C] hover:bg-[#e2be49] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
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

              <button
                type="button"
                onClick={handleFavoriteClick}
                aria-pressed={isFavoriteSurah}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isFavoriteSurah
                    ? 'border-[#F472B6] bg-[#BE185D] text-white'
                    : 'border-[#FBF8F1]/30 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavoriteSurah ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavoriteSurah ? 'La Jecel' : 'Jecel'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Loading State */}
      {isLoading && (
        <div
          aria-live="polite"
          className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-8 space-y-6"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-[#065F46] dark:text-[#34D399]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Aayadaha suuradda waa la soo dejinayaa...</span>
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-[#F3EDE0]/70 dark:bg-[#1A2430] animate-pulse"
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
            <h2 className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Aayadaha lama soo dejin karin
            </h2>
            <p className="text-sm text-[#17191C]/75 dark:text-[#F3EFE6]/75">
              {error}
            </p>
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

      {/* Notice if selected reciter audio is unavailable from backend */}
      {!isLoading && !error && data && !hasPlayableAudio && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#B48A3E]/35 bg-[#FAF6EC] dark:bg-[#131B24] px-4 py-3 text-xs sm:text-sm text-[#17191C]/80 dark:text-[#F3EFE6]/85"
        >
          <span>
            Codka qaariga <strong>{reciterName}</strong> hadda lagama heli karo
            server-ka. Fadlan dooro qaari kale si aad u dhageysato.
          </span>
          <button
            type="button"
            onClick={onOpenReciters}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#065F46] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0F766E] whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dooro Qaari Kale</span>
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
            const isHighlighted = highlightAyahNumber === verse.number;
            const saved = isBookmarked(verse.number);
            const wasCopied = copiedAyah === verse.number;

            return (
              <article
                key={verse.globalNumber}
                ref={(el) => {
                  ayahRefs.current[verse.number] = el;
                }}
                onClick={() => onUpdateLastReadAyah(surahNumber, verse.number)}
                className={`rounded-2xl border p-5 sm:p-7 transition-colors ${
                  isVerseActive
                    ? 'border-[#065F46] dark:border-[#34D399] bg-[#065F46]/[0.05] dark:bg-[#065F46]/20'
                    : isHighlighted
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10 dark:bg-[#D4AF37]/10'
                      : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24]'
                }`}
              >
                {/* Authentic RTL Uthmani Arabic Text */}
                <div
                  dir="rtl"
                  lang="ar"
                  className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <p
                    className={`font-quran ${
                      fontSizeClasses[arabicFontStep] ?? fontSizeClasses[2]
                    } leading-[2.35] text-[#17191C] dark:text-[#F8F5EE] text-right flex-1`}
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
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#B48A3E]/15 dark:border-[#D4AF37]/15 pt-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                    <span className="font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                      Aayadda {verse.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Juz {verse.juz}</span>
                    <span aria-hidden="true">·</span>
                    <span>Bogga {verse.page}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleShareAyah(verse);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] px-3 py-1.5 text-xs font-medium text-[#17191C]/75 dark:text-[#F3EFE6]/80 hover:border-[#0F766E] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {wasCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{wasCopied ? 'La Koobiyey' : 'La Wadaag'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBookmarkClick(verse);
                      }}
                      aria-pressed={saved}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        saved
                          ? 'border-[#5B21B6]/40 bg-[#5B21B6]/10 dark:bg-[#5B21B6]/25 text-[#5B21B6] dark:text-[#C4B5FD]'
                          : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#17191C]/75 dark:text-[#F3EFE6]/80 hover:border-[#5B21B6]/45 hover:text-[#5B21B6]'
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
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!audioQueue) return;
                        onUpdateLastReadAyah(surahNumber, verse.number);
                        onPlayAyah(audioQueue, verse.number, false);
                      }}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isVersePlaying
                          ? 'bg-[#065F46] text-[#FBF8F1]'
                          : 'border border-[#065F46]/30 dark:border-[#34D399]/30 bg-[#065F46]/10 dark:bg-[#065F46]/20 text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46] hover:text-[#FBF8F1]'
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

          {/* Bottom Previous / Next Surah Footer Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <button
              type="button"
              onClick={() => onSelectSurah(surahNumber - 1)}
              disabled={surahNumber <= 1}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-white dark:bg-[#131B24] px-4 py-2 text-sm font-medium text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Suuraddii Hore</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectSurah(surahNumber + 1)}
              disabled={surahNumber >= 114}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] dark:bg-[#059669] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <span>Suuradda Xigta</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
