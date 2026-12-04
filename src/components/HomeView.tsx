import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Heart,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { fetchSurahVerses } from '../services/quranApi';
import type {
  FavoriteSurah,
  LastReadPosition,
  Reciter,
  Surah,
  Verse,
} from '../types/quran';
import {
  cleanBomOnly,
  formatRevelationSomali,
  getSomaliSurahTranslation,
} from '../utils/arabic';
import {
  AppLogoMark,
  BismillahCalligraphy,
  RubElHizbBadge,
} from './IslamicOrnaments';
import { ReciterAvatar } from './RecitersView';

interface HomeViewProps {
  surahs: Surah[];
  reciters: Reciter[];
  selectedReciter: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectSurah: (surahNumber: number, ayahNumber?: number | null) => void;
  onPlaySurah: (surah: Surah) => void;
  onPlaySingleAyah: (params: {
    surahNumber: number;
    surahEnglishName: string;
    surahArabicName: string;
    ayahNumber: number;
    globalNumber: number;
    audioUrl: string | null;
  }) => void;
  onOpenAllSurahs: () => void;
  onOpenReciters: () => void;
  onSubmitSearch: (query: string) => void;
  lastRead: LastReadPosition | null;
  favoriteSurahs: FavoriteSurah[];
  onToggleFavoriteSurah: (surah: Surah) => void;
}

const HERO_IMAGE_PATH =
  '/src/assets/images/illuminated_quran_hero_1796380253146.jpg';

const FEATURED_SURAH_NUMBERS = [1, 18, 36, 55, 67, 112];

// Curated authentic Ayah references (fetched live from backend — never hardcoded Quran text)
const DAILY_REMINDER_REFS: {
  surahNumber: number;
  ayahNumber: number;
  somaliNote: string;
}[] = [
  {
    surahNumber: 94,
    ayahNumber: 5,
    somaliNote: 'Xusuusin niyad-dhis ah: Xaqiiqdii dhibaato kasta waxaa la jira fudayd.',
  },
  {
    surahNumber: 2,
    ayahNumber: 286,
    somaliNote: 'Alle ma saaro naf wax aysan awoodin.',
  },
  {
    surahNumber: 13,
    ayahNumber: 28,
    somaliNote: 'Xuska Alle ayay quluubtu ku xasishaa.',
  },
  {
    surahNumber: 73,
    ayahNumber: 4,
    somaliNote: 'Qur’aanka u akhri si deggan oo tartiib ah.',
  },
  {
    surahNumber: 39,
    ayahNumber: 53,
    somaliNote: 'Ha ka quusanina naxariista Alle.',
  },
  {
    surahNumber: 55,
    ayahNumber: 13,
    somaliNote: 'Xusuuso nimcooyinka faraha badan ee Rabbigaa.',
  },
  {
    surahNumber: 1,
    ayahNumber: 5,
    somaliNote: 'Adiga keliya ayaan ku caabudnaa, adiga keliya ayaan kaalmo weydiisanaa.',
  },
];

function getSomaliTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'Subax wanaagsan';
  if (hour >= 12 && hour < 17) return 'Galab wanaagsan';
  return 'Habeen wanaagsan';
}

export const HomeView: React.FC<HomeViewProps> = ({
  surahs,
  reciters,
  selectedReciter,
  isLoading,
  error,
  onRetry,
  onSelectSurah,
  onPlaySurah,
  onPlaySingleAyah,
  onOpenAllSurahs,
  onOpenReciters,
  onSubmitSearch,
  lastRead,
  favoriteSurahs,
  onToggleFavoriteSurah,
}) => {
  const [quickSearch, setQuickSearch] = useState('');
  const [heroImageError, setHeroImageError] = useState(false);

  // Daily reminder state fetched from real backend
  const dailyRef = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return DAILY_REMINDER_REFS[dayIndex % DAILY_REMINDER_REFS.length];
  }, []);

  const [dailyVerse, setDailyVerse] = useState<{
    surahName: string;
    surahEnglishName: string;
    verse: Verse;
  } | null>(null);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const [dailyRetryTick, setDailyRetryTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setDailyLoading(true);
    setDailyError(null);
    setDailyVerse(null);

    fetchSurahVerses(dailyRef.surahNumber, selectedReciter, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const found = res.verses.find(
          (verse) => verse.number === dailyRef.ayahNumber
        );

        // Never substitute a different ayah for the selected Quran reference.
        if (!found || res.surah.number !== dailyRef.surahNumber) {
          throw new Error(
            'Aayadda xusuusinta maanta lagama helin suuradda saxda ah.'
          );
        }

        setDailyVerse({
          surahName: res.surah.name,
          surahEnglishName: res.surah.englishName,
          verse: found,
        });
        setDailyLoading(false);
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) return;
        setDailyError(
          err instanceof Error
            ? err.message
            : 'Xusuusinta maanta lama soo dejin karin.'
        );
        setDailyLoading(false);
      });

    return () => controller.abort();
  }, [dailyRef, selectedReciter, dailyRetryTick]);

  const activeReciterObj = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter) || {
        edition: selectedReciter,
        name: 'Mishary Rashid Alafasy',
        imageUrl: null,
      }
    );
  }, [reciters, selectedReciter]);

  const activeReciterName = activeReciterObj.name;

  const featuredSurahs = useMemo(() => {
    return FEATURED_SURAH_NUMBERS.map((num) =>
      surahs.find((s) => s.number === num)
    ).filter((s): s is Surah => Boolean(s));
  }, [surahs]);

  const totalAyahs = useMemo(() => {
    if (surahs.length === 0) return 6236;
    return surahs.reduce((sum, s) => sum + s.numberOfAyahs, 0);
  }, [surahs]);

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch(quickSearch.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8 space-y-10">
      {/* Section 1: Greeting + Illuminated Welcome Hero */}
      <section aria-labelledby="welcome-heading" className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] p-5 sm:p-8 lg:p-10 shadow-sm">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <AppLogoMark className="h-10 w-10 shrink-0" />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                    As-salaamu Calaykum · {getSomaliTimeGreeting()}
                  </p>
                  <p className="text-xs text-[#17191C]/60 dark:text-[#F3EFE6]/60">
                    Qur&apos;aankayga — Saaxiibkaaga Qur&apos;aanka Kariimka ah
                  </p>
                </div>
              </div>

              <BismillahCalligraphy />

              <div className="space-y-2.5">
                <h1
                  id="welcome-heading"
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#17191C] dark:text-[#F3EFE6] text-balance leading-[1.15]"
                >
                  Ku soo dhowow Qur&apos;aankayga
                </h1>
                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#17191C]/75 dark:text-[#F3EFE6]/75">
                  Akhriso qoraalka saxda ah ee Uthmani, raadi suurad ama aayad
                  kasta, keydso aayadaha aad jeceshahay, kuna dhageyso codka
                  qaariyada caanka ah si toos ah.
                </p>
              </div>
            </div>

            {/* Quick Search Bar on Home */}
            <form
              onSubmit={handleSearchFormSubmit}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17191C]/45 dark:text-[#F3EFE6]/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Raadi suurad ama aayad (tusaale: Yaasiin, 36, الرَّحْمَٰن)..."
                  aria-label="Raadi Qur'aanka"
                  className="min-h-[44px] w-full rounded-lg border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-[#FBF8F1] dark:bg-[#0B1118] pl-10 pr-4 py-2 text-sm text-[#17191C] dark:text-[#F3EFE6] placeholder:text-[#17191C]/45 dark:placeholder:text-[#F3EFE6]/45 focus:border-[#065F46] dark:focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] dark:bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Raadi</span>
              </button>
            </form>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenAllSurahs}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#065F46] via-[#0F766E] to-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-[#FBF8F1] hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dhammaan 114-ka Suuradood</span>
              </button>

              <button
                type="button"
                onClick={onOpenReciters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#5B21B6]/30 dark:border-[#A78BFA]/35 bg-[#5B21B6]/5 dark:bg-[#5B21B6]/15 px-4 py-2.5 text-sm font-medium text-[#5B21B6] dark:text-[#C4B5FD] hover:bg-[#5B21B6]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Qaariga: {activeReciterName}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Illuminated Manuscript Artwork */}
          <div className="lg:col-span-5">
            <div className="relative h-60 sm:h-72 lg:h-full min-h-[250px] w-full overflow-hidden rounded-xl border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-[#F3EDE0] dark:bg-[#17212D]">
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
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17191C]/75 via-[#17191C]/15 to-transparent"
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
                    <button
                      type="button"
                      onClick={() => onSelectSurah(73, 4)}
                      className="text-xs font-medium text-[#D4AF37] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Al-Muzzammil · 4
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center islamic-lattice-subtle">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-quran text-3xl text-[#065F46] dark:text-[#34D399]"
                  >
                    الْقُرْآنُ الْكَرِيمُ
                  </p>
                  <p className="text-sm font-medium text-[#17191C]/70 dark:text-[#F3EFE6]/70">
                    Qur&apos;aanka Kariimka ah
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Column Quick Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#B48A3E]/20 dark:divide-[#D4AF37]/20 rounded-xl border border-[#B48A3E]/20 dark:border-[#D4AF37]/20 bg-[#FAF6EC] dark:bg-[#101822]">
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#065F46] dark:text-[#34D399] tabular-nums">
              {surahs.length || 114}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70 dark:text-[#F3EFE6]/70">
              Suuradood oo Dhammaystiran
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#1E3A8A] dark:text-[#60A5FA] tabular-nums">
              {totalAyahs.toLocaleString('en-US')}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70 dark:text-[#F3EFE6]/70">
              Aayadood oo Uthmani ah
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#5B21B6] dark:text-[#C4B5FD] tabular-nums">
              {reciters.length}
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70 dark:text-[#F3EFE6]/70">
              Qaariga Codadka Caanka ah
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-2xl font-display font-bold text-[#BE185D] dark:text-[#F472B6]">
              Toos (Online)
            </p>
            <p className="mt-0.5 text-xs text-[#17191C]/70 dark:text-[#F3EFE6]/70">
              Dhageysi MP3 oo nadiif ah
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Continue Reading + Daily Quran Reminder (2-Column Balanced Grid) */}
      <section
        aria-label="Sii wad akhriska iyo xusuusinta maanta"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Continue Reading Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#B48A3E]/30 dark:border-[#D4AF37]/25 bg-gradient-to-br from-[#065F46] via-[#0F766E] to-[#1E3A8A] p-6 sm:p-7 text-[#FBF8F1] shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#D4AF37]">
                Sii Wad Akhriska
              </span>
              <BookOpen className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            </div>

            {lastRead ? (
              <div className="space-y-1.5">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-3xl font-bold text-white"
                >
                  {lastRead.surahName}
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {lastRead.surahEnglishName}
                </h2>
                <p className="text-xs sm:text-sm text-[#FBF8F1]/85 tabular-nums">
                  Suuradda {lastRead.surahNumber}
                  {lastRead.ayahNumber
                    ? ` · Aayadda ${lastRead.ayahNumber}`
                    : ' · Bilowga suuradda'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-3xl font-bold text-white"
                >
                  سُورَةُ ٱلْفَاتِحَةِ
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  Al-Faatiha
                </h2>
                <p className="text-xs sm:text-sm text-[#FBF8F1]/85">
                  Suuradda 1 · Furitaanka Qur&apos;aanka Kariimka ah
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onSelectSurah(
                  lastRead?.surahNumber ?? 1,
                  lastRead?.ayahNumber ?? null
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#17191C] hover:bg-[#e4c14e] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{lastRead ? 'Sii Wad Hadda' : 'Bilow Akhriska'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Daily Quran Reminder Card (Real Backend Verse) */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] p-6 sm:p-7 shadow-sm islamic-lattice-subtle">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5B21B6] dark:text-[#C4B5FD]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Xusuusinta Qur&apos;aanka ee Maanta</span>
              </div>
              {dailyVerse && (
                <span className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                  {dailyVerse.surahEnglishName} · Aayadda {dailyVerse.verse.number}
                </span>
              )}
            </div>

            {dailyLoading ? (
              <div className="flex items-center gap-2.5 py-6 text-sm text-[#065F46] dark:text-[#34D399]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Aayadda maanta waa la soo dejinayaa...</span>
              </div>
            ) : dailyError ? (
              <div className="space-y-3 py-2">
                <p className="text-sm text-[#BE185D] dark:text-[#F472B6]">
                  {dailyError}
                </p>
                <button
                  type="button"
                  onClick={() => setDailyRetryTick((t) => t + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#065F46]/30 dark:border-[#34D399]/30 px-3.5 py-1.5 text-xs font-semibold text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46]/10 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dib u isku day</span>
                </button>
              </div>
            ) : dailyVerse ? (
              <div className="space-y-3">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-quran text-2xl sm:text-3xl leading-[2.2] text-[#17191C] dark:text-[#F3EFE6] text-right"
                >
                  {cleanBomOnly(dailyVerse.verse.text)}
                </p>
                <p className="text-xs sm:text-sm text-[#17191C]/75 dark:text-[#F3EFE6]/75">
                  {dailyRef.somaliNote}
                </p>
              </div>
            ) : null}
          </div>

          {dailyVerse && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#B48A3E]/15 dark:border-[#D4AF37]/15">
              <button
                type="button"
                onClick={() =>
                  onPlaySingleAyah({
                    surahNumber: dailyRef.surahNumber,
                    surahEnglishName: dailyVerse.surahEnglishName,
                    surahArabicName: dailyVerse.surahName,
                    ayahNumber: dailyVerse.verse.number,
                    globalNumber: dailyVerse.verse.globalNumber,
                    audioUrl: dailyVerse.verse.audioUrl,
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#065F46] dark:bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dhageyso Aayadda</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSelectSurah(dailyRef.surahNumber, dailyVerse.verse.number)
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-[#FBF8F1] dark:bg-[#0B1118] px-4 py-2 text-xs font-semibold text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] dark:hover:border-[#D4AF37] transition-colors cursor-pointer"
              >
                <span>Fur Suuradda</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Audio Reciter Shortcut */}
      <section aria-label="Qaariga codka">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#5B21B6]/20 dark:border-[#A78BFA]/20 bg-gradient-to-r from-[#5B21B6]/10 via-[#1E3A8A]/10 to-[#BE185D]/10 dark:from-[#5B21B6]/20 dark:via-[#1E3A8A]/20 dark:to-[#BE185D]/20 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <ReciterAvatar
              reciter={activeReciterObj}
              isSelected
              sizeClass="h-12 w-12"
            />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-[#5B21B6] dark:text-[#C4B5FD]">
                Qaariga Hadda La Doortay
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
                {activeReciterName}
              </h2>
              <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
                {selectedReciter} · Beddel qaariga ama tijaabi codadka kale
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenReciters}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#5B21B6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C1D95] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Dooro Qaari</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Section 4: Favorite Surahs */}
      <section aria-labelledby="favorites-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="favorites-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-[#17191C] dark:text-[#F3EFE6]"
          >
            Suuradaha Aad Jeceshahay
          </h2>
          <button
            type="button"
            onClick={onOpenAllSurahs}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#065F46] dark:text-[#34D399] hover:underline cursor-pointer"
          >
            <span>Eeg Dhammaan Suuradaha</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {favoriteSurahs.length === 0 ? (
          <div className="rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#17191C] dark:text-[#F3EFE6]">
                Weli suurad kama aadan darin xulkaaga gaarka ah
              </p>
              <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
                Riix calaamadda wadnaha ee suurad kasta si ay halkan degdeg
                uguu muuqato.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAllSurahs}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#065F46]/30 dark:border-[#34D399]/35 px-4 py-2 text-xs font-semibold text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46]/10 whitespace-nowrap cursor-pointer"
            >
              <span>Dooro Suurado</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {favoriteSurahs.map((fav) => {
              const matchingSurah = surahs.find(
                (s) => s.number === fav.surahNumber
              );
              const isMedinan = fav.revelationType.toLowerCase() === 'medinan';
              return (
                <div
                  key={fav.surahNumber}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#BE185D]/25 dark:border-[#F472B6]/25 bg-white dark:bg-[#131B24] p-4 hover:shadow-sm transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSurah(fav.surahNumber)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                  >
                    <RubElHizbBadge
                      number={fav.surahNumber}
                      variant={isMedinan ? 'medinan' : 'meccan'}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-[#17191C] dark:text-[#F3EFE6]">
                        {fav.englishName}
                      </p>
                      <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                        {fav.numberOfAyahs} Aayadood ·{' '}
                        {formatRevelationSomali(fav.revelationType)}
                      </p>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl font-bold text-[#065F46] dark:text-[#34D399] shrink-0"
                    >
                      {fav.name}
                    </p>
                  </button>

                  {matchingSurah && (
                    <button
                      type="button"
                      onClick={() => onPlaySurah(matchingSurah)}
                      aria-label={`Dhageyso ${fav.englishName}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 text-[#1E3A8A] dark:text-[#60A5FA] hover:bg-[#065F46] hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 5: Popular / Quick Access Surahs */}
      <section aria-labelledby="featured-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2
            id="featured-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-[#17191C] dark:text-[#F3EFE6]"
          >
            Suuradaha Badanaa La Akhriso
          </h2>
          <button
            type="button"
            onClick={onOpenAllSurahs}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#065F46] dark:text-[#34D399] hover:underline cursor-pointer"
          >
            <span>Fur Dhammaan 114-ka</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 rounded-xl border border-[#B48A3E]/15 bg-white/70 dark:bg-[#131B24]/70 animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-6 text-center space-y-3"
          >
            <p className="text-sm text-[#17191C]/80 dark:text-[#F3EFE6]/85">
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

        {!isLoading && !error && featuredSurahs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {featuredSurahs.map((surah) => {
              const isMedinan = surah.revelationType.toLowerCase() === 'medinan';
              const isFav = favoriteSurahs.some(
                (f) => f.surahNumber === surah.number
              );
              return (
                <div
                  key={surah.number}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-4 hover:border-[#065F46]/55 dark:hover:border-[#D4AF37]/50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSurah(surah.number)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                  >
                    <RubElHizbBadge
                      number={surah.number}
                      variant={isMedinan ? 'medinan' : 'meccan'}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-base font-semibold text-[#17191C] dark:text-[#F3EFE6]">
                        {surah.englishName}
                      </p>
                      <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                        {surah.numberOfAyahs} Aayadood ·{' '}
                        {formatRevelationSomali(surah.revelationType)}
                        {getSomaliSurahTranslation(surah.number)
                          ? ` · ${getSomaliSurahTranslation(surah.number)}`
                          : ''}
                      </p>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl font-bold text-[#065F46] dark:text-[#34D399] shrink-0"
                    >
                      {surah.name}
                    </p>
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
                          ? 'text-[#BE185D] dark:text-[#F472B6] bg-[#BE185D]/10'
                          : 'text-[#17191C]/45 dark:text-[#F3EFE6]/45 hover:text-[#BE185D]'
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
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B48A3E]/20 dark:border-[#D4AF37]/20 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#1E3A8A] dark:text-[#60A5FA] hover:bg-[#065F46] hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
