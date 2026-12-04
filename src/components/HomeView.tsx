import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Headphones,
  RefreshCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { LastReadPosition, Reciter, Surah } from '../types/quran';
import {
  formatRevelationSomali,
  normalizeArabicForSearch,
} from '../utils/arabic';
import { BismillahCalligraphy, RubElHizbBadge } from './IslamicOrnaments';

type RevelationFilter = 'all' | 'Meccan' | 'Medinan';

interface HomeViewProps {
  surahs: Surah[];
  reciters: Reciter[];
  selectedReciter: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onPlaySurah: (surah: Surah) => void;
  onOpenReciters: () => void;
  lastRead: LastReadPosition | null;
}

const HERO_IMAGE_PATH =
  '/src/assets/images/illuminated_quran_hero_1796380253146.jpg';

const FEATURED_SURAH_NUMBERS = [1, 18, 36, 55, 67, 112];

export const HomeView: React.FC<HomeViewProps> = ({
  surahs,
  reciters,
  selectedReciter,
  isLoading,
  error,
  onRetry,
  onSelectSurah,
  onPlaySurah,
  onOpenReciters,
  lastRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [revelationFilter, setRevelationFilter] =
    useState<RevelationFilter>('all');
  const [heroImageError, setHeroImageError] = useState(false);

  const activeReciterName = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter)?.name ||
      'Mishary Rashid Alafasy'
    );
  }, [reciters, selectedReciter]);

  const counts = useMemo(() => {
    let meccan = 0;
    let medinan = 0;
    for (const surah of surahs) {
      if (surah.revelationType.toLowerCase() === 'meccan') meccan += 1;
      else if (surah.revelationType.toLowerCase() === 'medinan') medinan += 1;
    }
    return { all: surahs.length, meccan, medinan };
  }, [surahs]);

  const filteredSurahs = useMemo(() => {
    const rawQuery = searchQuery.trim();
    const lowerQuery = rawQuery.toLowerCase();
    const normalizedArabicQuery = normalizeArabicForSearch(rawQuery);

    return surahs.filter((surah) => {
      if (
        revelationFilter !== 'all' &&
        surah.revelationType.toLowerCase() !== revelationFilter.toLowerCase()
      ) {
        return false;
      }

      if (!rawQuery) return true;

      const matchesNumber = String(surah.number) === rawQuery ||
        String(surah.number).includes(rawQuery);
      const matchesEnglish =
        surah.englishName.toLowerCase().includes(lowerQuery) ||
        surah.englishNameTranslation.toLowerCase().includes(lowerQuery);
      const matchesArabic =
        surah.name.includes(rawQuery) ||
        (normalizedArabicQuery.length > 0 &&
          normalizeArabicForSearch(surah.name).includes(normalizedArabicQuery));

      return matchesNumber || matchesEnglish || matchesArabic;
    });
  }, [surahs, searchQuery, revelationFilter]);

  const featuredSurahs = useMemo(() => {
    return FEATURED_SURAH_NUMBERS.map((num) =>
      surahs.find((s) => s.number === num)
    ).filter((s): s is Surah => Boolean(s));
  }, [surahs]);

  const totalAyahs = useMemo(() => {
    if (surahs.length === 0) return 6236;
    return surahs.reduce((sum, s) => sum + s.numberOfAyahs, 0);
  }, [surahs]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-12">
      {/* Section 1: Illuminated Welcome Hero */}
      <section aria-labelledby="welcome-heading">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl border border-[#B48A3E]/25 bg-white p-6 sm:p-8 lg:p-10">
          {/* Left Column: Calligraphy, Somali Welcome & Primary Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <BismillahCalligraphy />

              <div className="space-y-3">
                <h1
                  id="welcome-heading"
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#17191C] text-balance leading-[1.15]"
                >
                  Ku soo dhowow Qur&apos;aankayga
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-[#17191C]/75">
                  Akhriso qoraalka saxda ah ee Qur&apos;aanka Kariimka ah oo
                  far-qoraalka Uthmani ah, kuna dhageyso codka qaariga aad
                  jeceshahay si toos ah oo deggan.
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectSurah(lastRead?.surahNumber ?? 1)}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-semibold text-[#FBF8F1] hover:bg-[#0F766E] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                >
                  <span>
                    {lastRead
                      ? `Sii Wad: ${lastRead.surahEnglishName}`
                      : 'Bilow Akhriska · Al-Faatiha'}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenReciters}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E3A8A]/25 bg-[#FBF8F1] px-4 py-2.5 text-sm font-medium text-[#1E3A8A] hover:border-[#1E3A8A]/55 hover:bg-[#1E3A8A]/5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                >
                  <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Qaariga: {activeReciterName}</span>
                </button>
              </div>

              <p className="text-xs text-[#17191C]/60">
                Dhammaan 114-ka suuradood · Qoraalka Carabiga ah ee Uthmani ·
                Dhageysi toos ah (Online)
              </p>
            </div>
          </div>

          {/* Right Column: Illuminated Manuscript Artwork with Resilient Fallback */}
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-72 lg:h-full min-h-[260px] w-full overflow-hidden rounded-xl border border-[#B48A3E]/30 bg-[#F3EDE0]">
              {!heroImageError ? (
                <>
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Farshaxan Islaami ah oo dahab, emerald, turquoise, buluug boqortooyo, guduud iyo kareem ah"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17191C]/55 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 text-[#FBF8F1]">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-quran text-xl sm:text-2xl drop-shadow-sm"
                    >
                      وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا
                    </p>
                    <span className="text-xs font-medium text-[#FBF8F1]/90 whitespace-nowrap">
                      Al-Muzzammil · 4
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center islamic-lattice-subtle">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-quran text-3xl text-[#065F46]"
                  >
                    الْقُرْآنُ الْكَرِيمُ
                  </p>
                  <p className="text-sm font-medium text-[#17191C]/70">
                    Qur&apos;aanka Kariimka ah
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Column Full-Width Scholarly Strip Below Hero Split */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#B48A3E]/20 rounded-xl border border-[#B48A3E]/20 bg-[#FAF6EC]">
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#065F46] tabular-nums">
              {surahs.length || 114}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70">
              Suuradood oo Dhammaystiran
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#1E3A8A] tabular-nums">
              {totalAyahs.toLocaleString('en-US')}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70">
              Aayadood oo Uthmani ah
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#5B21B6] tabular-nums">
              {reciters.length || 6}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70">
              Qaariga Codadka Caanka ah
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#BE185D]">
              Online
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70">
              Dhageysi Toos ah oo MP3 ah
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Quick Jump Surahs */}
      {featuredSurahs.length > 0 && (
        <section aria-labelledby="featured-heading" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id="featured-heading"
              className="font-display text-2xl font-bold text-[#17191C]"
            >
              Suuradaha Badanaa La Akhriso
            </h2>
            <span className="text-xs text-[#17191C]/60">
              Riix si aad isla markiiba u furto
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {featuredSurahs.map((surah) => (
              <button
                key={surah.number}
                type="button"
                onClick={() => onSelectSurah(surah.number)}
                className="inline-flex min-h-[44px] items-center gap-3 rounded-lg border border-[#B48A3E]/25 bg-white px-4 py-2 text-sm text-[#17191C] hover:border-[#0F766E] hover:bg-[#0F766E]/5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              >
                <span className="text-xs font-semibold text-[#B48A3E] tabular-nums">
                  {surah.number}.
                </span>
                <span className="font-medium">{surah.englishName}</span>
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-base text-[#065F46]"
                >
                  {surah.name}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: Search, Filter & All 114 Surahs */}
      <section aria-labelledby="surahs-directory-heading" className="space-y-6">
        <div className="flex flex-col gap-5 border-b border-[#B48A3E]/20 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <h2
              id="surahs-directory-heading"
              className="font-display text-3xl font-bold text-[#17191C]"
            >
              Dhammaan Suuradaha Qur&apos;aanka
            </h2>
            <p className="text-sm text-[#17191C]/65">
              Ku raadi magaca Carabiga ah, magaca Ingiriiska ah ama lambarka
              suuradda (1–114).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17191C]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Raadi suurad (Al-Faatiha, الفاتحة, 1)..."
                aria-label="Raadi suurad"
                className="min-h-[44px] w-full rounded-lg border border-[#B48A3E]/30 bg-white pl-10 pr-10 py-2 text-sm text-[#17191C] placeholder:text-[#17191C]/45 focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Nadiifi raadinta"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#17191C]/55 hover:bg-[#F3EDE0] hover:text-[#17191C] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Interactive Revelation Filter Tabs */}
            <div
              role="group"
              aria-label="Kala sooc nooca soo degista"
              className="inline-flex items-center gap-1 rounded-lg border border-[#B48A3E]/25 bg-[#F3EDE0]/80 p-1"
            >
              {(
                [
                  { id: 'all', label: `Dhammaan (${counts.all || 114})` },
                  { id: 'Meccan', label: `Makki (${counts.meccan || 86})` },
                  { id: 'Medinan', label: `Madani (${counts.medinan || 28})` },
                ] as const
              ).map((tab) => {
                const isActive = revelationFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRevelationFilter(tab.id)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#065F46] text-[#FBF8F1]'
                        : 'text-[#17191C]/70 hover:text-[#065F46]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4" aria-live="polite">
            <p className="text-sm font-medium text-[#065F46]">
              Suuradaha Qur&apos;aanka waa la soo dejinayaa...
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-xl border border-[#B48A3E]/15 bg-white/70 p-4 animate-pulse"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-6 text-center space-y-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-[#17191C]">
                Suuradaha lama soo dejin karin
              </h3>
              <p className="text-sm text-[#17191C]/75">{error}</p>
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

        {/* Empty Search State */}
        {!isLoading && !error && filteredSurahs.length === 0 && (
          <div className="rounded-xl border border-[#B48A3E]/25 bg-white p-10 text-center space-y-4">
            <p className="font-display text-2xl font-bold text-[#17191C]">
              Suurad ku habboon lama helin
            </p>
            <p className="text-sm text-[#17191C]/70">
              Wax natiijo ah lagama helin &ldquo;{searchQuery}&rdquo;. Fadlan
              hubi higgaadda ama dib u deji raadinta.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRevelationFilter('all');
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#065F46]/30 bg-[#FBF8F1] px-5 py-2 text-sm font-medium text-[#065F46] hover:bg-[#065F46]/5 cursor-pointer"
            >
              Muuji Dhammaan Suuradaha
            </button>
          </div>
        )}

        {/* All 114 Surahs Grid */}
        {!isLoading && !error && filteredSurahs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSurahs.map((surah) => {
              const isMedinan =
                surah.revelationType.toLowerCase() === 'medinan';
              const isLastRead = lastRead?.surahNumber === surah.number;

              return (
                <div
                  key={surah.number}
                  className={`group flex items-center justify-between gap-3 rounded-xl border p-4 transition-all duration-150 ${
                    isLastRead
                      ? 'border-[#065F46]/60 bg-[#065F46]/[0.03]'
                      : 'border-[#B48A3E]/25 bg-white hover:border-[#065F46]/55 hover:shadow-sm'
                  }`}
                >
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
                        <h3 className="truncate text-base font-semibold text-[#17191C] group-hover:text-[#065F46] transition-colors">
                          {surah.englishName}
                        </h3>
                        <span className="hidden sm:inline truncate text-xs text-[#17191C]/50">
                          {surah.englishNameTranslation}
                        </span>
                      </div>

                      {/* Unboxed Metadata with typographic separator */}
                      <div className="flex items-center gap-2 text-xs text-[#17191C]/65 tabular-nums">
                        <span>{surah.numberOfAyahs} Aayadood</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isMedinan
                              ? 'text-[#0F766E] font-medium'
                              : 'text-[#BE185D] font-medium'
                          }
                        >
                          {formatRevelationSomali(surah.revelationType)}
                        </span>
                        {isLastRead && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#065F46] font-semibold">
                              Halkii Dambaysay
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right pl-2">
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-[22px] font-bold text-[#065F46] leading-snug"
                      >
                        {surah.name}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlaySurah(surah)}
                    aria-label={`Dhageyso ${surah.englishName}`}
                    title={`Dhageyso ${surah.englishName}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#B48A3E]/20 bg-[#FBF8F1] text-[#1E3A8A] hover:border-[#065F46] hover:bg-[#065F46] hover:text-[#FBF8F1] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
