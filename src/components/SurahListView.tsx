import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Heart,
  RefreshCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { FavoriteSurah, LastReadPosition, Surah } from '../types/quran';
import {
  formatRevelationSomali,
  getSomaliSurahTranslation,
  normalizeArabicForSearch,
} from '../utils/arabic';
import { RubElHizbBadge } from './IslamicOrnaments';

type SurahFilter = 'all' | 'Meccan' | 'Medinan' | 'favorites';
type SurahSort = 'quran' | 'alphabetical';

interface SurahListViewProps {
  surahs: Surah[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onPlaySurah: (surah: Surah) => void;
  lastRead: LastReadPosition | null;
  favoriteSurahs: FavoriteSurah[];
  onToggleFavoriteSurah: (surah: Surah) => void;
}

const CARD_TOP_GRADIENTS = [
  'from-[#065F46] via-[#0F766E] to-[#1E3A8A]',
  'from-[#0F766E] via-[#1E3A8A] to-[#5B21B6]',
  'from-[#1E3A8A] via-[#5B21B6] to-[#BE185D]',
  'from-[#065F46] via-[#059669] to-[#B48A3E]',
];

export const SurahListView: React.FC<SurahListViewProps> = ({
  surahs,
  isLoading,
  error,
  onRetry,
  onSelectSurah,
  onPlaySurah,
  lastRead,
  favoriteSurahs,
  onToggleFavoriteSurah,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<SurahFilter>('all');
  const [sortOrder, setSortOrder] = useState<SurahSort>('quran');

  const favoriteSet = useMemo(
    () => new Set(favoriteSurahs.map((f) => f.surahNumber)),
    [favoriteSurahs]
  );

  const counts = useMemo(() => {
    let meccan = 0;
    let medinan = 0;
    for (const s of surahs) {
      if (s.revelationType.toLowerCase() === 'meccan') meccan += 1;
      else if (s.revelationType.toLowerCase() === 'medinan') medinan += 1;
    }
    return {
      all: surahs.length,
      meccan,
      medinan,
      favorites: favoriteSurahs.length,
    };
  }, [surahs, favoriteSurahs]);

  const displayedSurahs = useMemo(() => {
    const rawQuery = searchQuery.trim();
    const lowerQuery = rawQuery.toLowerCase();
    const normalizedArabicQuery = normalizeArabicForSearch(rawQuery);

    const filtered = surahs.filter((surah) => {
      if (filter === 'favorites' && !favoriteSet.has(surah.number)) {
        return false;
      }
      if (
        (filter === 'Meccan' || filter === 'Medinan') &&
        surah.revelationType.toLowerCase() !== filter.toLowerCase()
      ) {
        return false;
      }

      if (!rawQuery) return true;

      const matchesNumber =
        String(surah.number) === rawQuery ||
        String(surah.number).includes(rawQuery);
      const somaliMeaning = getSomaliSurahTranslation(
        surah.number,
        surah.englishNameTranslation
      );
      const matchesEnglish =
        surah.englishName.toLowerCase().includes(lowerQuery) ||
        surah.englishNameTranslation.toLowerCase().includes(lowerQuery) ||
        somaliMeaning.toLowerCase().includes(lowerQuery);
      const matchesArabic =
        surah.name.includes(rawQuery) ||
        (normalizedArabicQuery.length > 0 &&
          normalizeArabicForSearch(surah.name).includes(normalizedArabicQuery));

      return matchesNumber || matchesEnglish || matchesArabic;
    });

    if (sortOrder === 'alphabetical') {
      return [...filtered].sort((a, b) =>
        a.englishName.localeCompare(b.englishName)
      );
    }
    return [...filtered].sort((a, b) => a.number - b.number);
  }, [surahs, searchQuery, filter, sortOrder, favoriteSet]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-[#B48A3E]/30 dark:border-[#D4AF37]/25 bg-gradient-to-r from-[#065F46] via-[#0F766E] to-[#1E3A8A] p-6 sm:p-8 text-[#FBF8F1]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#D4AF37]">
              Qur&apos;aanka Kariimka ah · 114 Suuradood
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Liiska Suuradaha Qur&apos;aanka
            </h1>
            <p className="max-w-2xl text-sm text-[#FBF8F1]/85">
              Dooro suurad si aad u akhrisato qoraalka saxda ah ee Uthmani ama u
              dhageysato codka qaariga.
            </p>
          </div>
          {lastRead && (
            <button
              type="button"
              onClick={() => onSelectSurah(lastRead.surahNumber)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17191C] hover:bg-[#e5c455] transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              <span>Sii Wad: {lastRead.surahEnglishName}</span>
            </button>
          )}
        </div>
      </section>

      {/* Search, Filter Tabs & Sort Order */}
      <div className="flex flex-col gap-4 border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 pb-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17191C]/45 dark:text-[#F3EFE6]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ku raadi magaca ama lambarka suuradda (1–114)..."
              aria-label="Ku raadi magaca ama lambarka suuradda"
              className="min-h-[44px] w-full rounded-lg border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-white dark:bg-[#131B24] pl-10 pr-10 py-2 text-sm text-[#17191C] dark:text-[#F3EFE6] placeholder:text-[#17191C]/45 dark:placeholder:text-[#F3EFE6]/45 focus:border-[#065F46] dark:focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Nadiifi raadinta"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#17191C]/55 dark:text-[#F3EFE6]/55 hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Revelation & Favorites Filter */}
            <div
              role="group"
              aria-label="Kala sooc suuradaha"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#F3EDE0]/80 dark:bg-[#101822] p-1"
            >
              {(
                [
                  { id: 'all', label: `Dhammaan (${counts.all || 114})` },
                  { id: 'Meccan', label: `Makki (${counts.meccan || 86})` },
                  { id: 'Medinan', label: `Madani (${counts.medinan || 28})` },
                  { id: 'favorites', label: `La Jecel (${counts.favorites})` },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#065F46] dark:bg-[#059669] text-[#FBF8F1]'
                        : 'text-[#17191C]/75 dark:text-[#F3EFE6]/75 hover:text-[#065F46] dark:hover:text-[#D4AF37]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Sort Toggle: Quran Order vs Alphabetical */}
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) =>
                  prev === 'quran' ? 'alphabetical' : 'quran'
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-white dark:bg-[#131B24] px-3.5 py-2 text-xs font-semibold text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] whitespace-nowrap cursor-pointer"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#065F46] dark:text-[#D4AF37]" aria-hidden="true" />
              <span>
                {sortOrder === 'quran'
                  ? 'Nidaamka Qur’aanka (1–114)'
                  : 'Alifbeetada (A–Z)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm font-medium text-[#065F46] dark:text-[#34D399]">
            Suuradaha Qur&apos;aanka waa la soo dejinayaa...
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 rounded-xl border border-[#B48A3E]/15 bg-white/70 dark:bg-[#131B24]/70 animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-8 text-center space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Suuradaha lama soo dejin karin
            </h2>
            <p className="text-sm text-[#17191C]/75 dark:text-[#F3EFE6]/75">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Dib u isku day</span>
          </button>
        </div>
      )}

      {/* Empty Filter/Search State */}
      {!isLoading && !error && displayedSurahs.length === 0 && (
        <div className="rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
            {filter === 'favorites' && !searchQuery
              ? 'Weli suurad kama aadan darin xulkaaga'
              : 'Suurad ku habboon lama helin'}
          </p>
          <p className="text-sm text-[#17191C]/70 dark:text-[#F3EFE6]/70">
            {filter === 'favorites' && !searchQuery
              ? 'Riix calaamadda wadnaha ee suurad kasta si aad u kaydsato.'
              : `Wax natiijo ah lagama helin "${searchQuery}".`}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#065F46]/30 dark:border-[#34D399]/35 bg-[#FBF8F1] dark:bg-[#0B1118] px-5 py-2 text-sm font-medium text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46]/5 cursor-pointer"
          >
            Muuji Dhammaan Suuradaha
          </button>
        </div>
      )}

      {/* 114 Surahs Cards Grid */}
      {!isLoading && !error && displayedSurahs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedSurahs.map((surah) => {
            const isMedinan = surah.revelationType.toLowerCase() === 'medinan';
            const isLastRead = lastRead?.surahNumber === surah.number;
            const isFav = favoriteSet.has(surah.number);
            const gradientClass =
              CARD_TOP_GRADIENTS[(surah.number - 1) % CARD_TOP_GRADIENTS.length];

            return (
              <div
                key={surah.number}
                className={`group relative overflow-hidden rounded-xl border transition-all duration-150 ${
                  isLastRead
                    ? 'border-[#065F46] dark:border-[#D4AF37] bg-[#065F46]/[0.04] dark:bg-[#065F46]/15'
                    : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] hover:border-[#065F46]/55 dark:hover:border-[#D4AF37]/50 hover:shadow-sm'
                }`}
              >
                {/* Top subtle gradient accent strip */}
                <div
                  className={`h-1 w-full bg-gradient-to-r ${gradientClass}`}
                  aria-hidden="true"
                />

                <div className="flex items-center justify-between gap-2.5 p-4">
                  <button
                    type="button"
                    onClick={() => onSelectSurah(surah.number)}
                    className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                  >
                    <RubElHizbBadge
                      number={surah.number}
                      variant={
                        isLastRead
                          ? 'active'
                          : isMedinan
                            ? 'medinan'
                            : 'meccan'
                      }
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-baseline gap-2">
                        <h2 className="truncate text-base font-semibold text-[#17191C] dark:text-[#F3EFE6] group-hover:text-[#065F46] dark:group-hover:text-[#D4AF37] transition-colors">
                          {surah.englishName}
                        </h2>
                        <span className="hidden sm:inline truncate text-xs text-[#17191C]/50 dark:text-[#F3EFE6]/50">
                          {getSomaliSurahTranslation(
                            surah.number,
                            surah.englishNameTranslation
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                        <span>{surah.numberOfAyahs} Aayadood</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isMedinan
                              ? 'text-[#0F766E] dark:text-[#2DD4BF] font-medium'
                              : 'text-[#BE185D] dark:text-[#F472B6] font-medium'
                          }
                        >
                          {formatRevelationSomali(surah.revelationType)}
                        </span>
                        {isLastRead && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#065F46] dark:text-[#D4AF37] font-semibold">
                              Halkii Dambaysay
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right pl-1">
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-[22px] font-bold text-[#065F46] dark:text-[#34D399] leading-snug"
                      >
                        {surah.name}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteSurah(surah)}
                      aria-label={
                        isFav
                          ? `Ka saar xulka ${surah.englishName}`
                          : `Ku dar xulka ${surah.englishName}`
                      }
                      aria-pressed={isFav}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-[#BE185D]/10 text-[#BE185D] dark:text-[#F472B6]'
                          : 'text-[#17191C]/45 dark:text-[#F3EFE6]/45 hover:bg-[#BE185D]/10 hover:text-[#BE185D]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onPlaySurah(surah)}
                      aria-label={`Dhageyso ${surah.englishName}`}
                      title={`Dhageyso ${surah.englishName}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B48A3E]/20 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#1E3A8A] dark:text-[#60A5FA] hover:border-[#065F46] hover:bg-[#065F46] hover:text-[#FBF8F1] transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
