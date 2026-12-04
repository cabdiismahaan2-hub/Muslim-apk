import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Loader2,
  Play,
  Search,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  fetchSurahVerses,
  getCachedSurahVersesSync,
} from '../services/quranApi';
import type { AyahSearchResult, Surah } from '../types/quran';
import {
  cleanBomOnly,
  formatRevelationSomali,
  getSomaliSurahTranslation,
  normalizeArabicForSearch,
} from '../utils/arabic';
import { RubElHizbBadge } from './IslamicOrnaments';

interface SearchViewProps {
  surahs: Surah[];
  selectedReciter: string;
  initialQuery?: string;
  onSelectSurah: (surahNumber: number, ayahNumber?: number | null) => void;
  onPlaySingleAyah: (params: {
    surahNumber: number;
    surahEnglishName: string;
    surahArabicName: string;
    ayahNumber: number;
    globalNumber: number;
    audioUrl: string | null;
  }) => void;
}

const QUICK_ARABIC_TERMS = ['الله', 'الرحمن', 'الحمد', 'صبر', 'الجنة', 'نور'];

export const SearchView: React.FC<SearchViewProps> = ({
  surahs,
  selectedReciter,
  initialQuery = '',
  onSelectSurah,
  onPlaySingleAyah,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [ayahResults, setAyahResults] = useState<AyahSearchResult[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedCount, setScannedCount] = useState(0);
  const [scanError, setScanError] = useState<string | null>(null);
  const [hasSearchedAyahs, setHasSearchedAyahs] = useState(false);

  const scanAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    return () => {
      scanAbortRef.current?.abort();
    };
  }, []);

  // Real-time Surah matching
  const matchingSurahs = useMemo(() => {
    const raw = query.trim();
    if (!raw) return [];
    const lower = raw.toLowerCase();
    const normArabic = normalizeArabicForSearch(raw);

    return surahs.filter((s) => {
      const numMatch = String(s.number) === raw || String(s.number).includes(raw);
      const somaliMeaning = getSomaliSurahTranslation(
        s.number,
        s.englishNameTranslation
      );
      const engMatch =
        s.englishName.toLowerCase().includes(lower) ||
        s.englishNameTranslation.toLowerCase().includes(lower) ||
        somaliMeaning.toLowerCase().includes(lower);
      const arMatch =
        s.name.includes(raw) ||
        (normArabic.length > 0 &&
          normalizeArabicForSearch(s.name).includes(normArabic));
      return numMatch || engMatch || arMatch;
    });
  }, [surahs, query]);

  // Immediately search already-cached Surahs whenever query changes
  useEffect(() => {
    const raw = query.trim();
    const normQuery = normalizeArabicForSearch(raw);
    if (normQuery.length < 2 && raw.length < 2) {
      setAyahResults([]);
      setHasSearchedAyahs(false);
      return;
    }

    const matches: AyahSearchResult[] = [];
    for (const surah of surahs) {
      const cached = getCachedSurahVersesSync(surah.number, selectedReciter);
      if (!cached) continue;
      for (const verse of cached.verses) {
        const cleanText = cleanBomOnly(verse.text);
        const matchesExact = cleanText.includes(raw);
        const matchesNorm =
          normQuery.length >= 2 &&
          normalizeArabicForSearch(cleanText).includes(normQuery);
        if (matchesExact || matchesNorm) {
          matches.push({
            surahNumber: cached.surah.number,
            surahName: cached.surah.name,
            surahEnglishName: cached.surah.englishName,
            ayahNumber: verse.number,
            globalNumber: verse.globalNumber,
            text: cleanText,
            audioUrl: verse.audioUrl,
          });
          if (matches.length >= 80) break;
        }
      }
      if (matches.length >= 80) break;
    }

    setAyahResults(matches);
  }, [query, surahs, selectedReciter]);

  const stopScan = () => {
    scanAbortRef.current?.abort();
    scanAbortRef.current = null;
    setIsScanning(false);
  };

  const runDeepAyahSearch = async (searchInput?: string) => {
    const target = (searchInput ?? query).trim();
    const normQuery = normalizeArabicForSearch(target);
    if (target.length < 2 && normQuery.length < 2) return;

    scanAbortRef.current?.abort();
    const controller = new AbortController();
    scanAbortRef.current = controller;

    setIsScanning(true);
    setHasSearchedAyahs(true);
    setScanError(null);
    setScannedCount(0);

    const foundMap = new Map<string, AyahSearchResult>();
    const totalSurahs = surahs.length > 0 ? surahs.length : 114;
    const surahNumbers =
      surahs.length > 0
        ? surahs.map((s) => s.number)
        : Array.from({ length: 114 }, (_, i) => i + 1);

    const batchSize = 6;
    let completed = 0;
    let failedSurahs = 0;

    try {
      for (let i = 0; i < surahNumbers.length; i += batchSize) {
        if (controller.signal.aborted) break;
        const batch = surahNumbers.slice(i, i + batchSize);

        // One failed surah should not discard results from the other requests.
        const responses = await Promise.allSettled(
          batch.map((num) =>
            fetchSurahVerses(num, selectedReciter, controller.signal)
          )
        );

        if (controller.signal.aborted) break;

        for (const result of responses) {
          if (result.status === 'rejected') {
            failedSurahs += 1;
            continue;
          }

          const res = result.value;
          for (const verse of res.verses) {
            const cleanText = cleanBomOnly(verse.text);
            const matchesExact = cleanText.includes(target);
            const matchesNorm =
              normQuery.length >= 2 &&
              normalizeArabicForSearch(cleanText).includes(normQuery);

            if (matchesExact || matchesNorm) {
              const key = `${res.surah.number}:${verse.number}`;
              foundMap.set(key, {
                surahNumber: res.surah.number,
                surahName: res.surah.name,
                surahEnglishName: res.surah.englishName,
                ayahNumber: verse.number,
                globalNumber: verse.globalNumber,
                text: cleanText,
                audioUrl: verse.audioUrl,
              });
            }
          }
        }

        completed += batch.length;
        setScannedCount(Math.min(completed, totalSurahs));
        setAyahResults(Array.from(foundMap.values()).slice(0, 100));
      }

      if (failedSurahs > 0 && !controller.signal.aborted) {
        setScanError(
          `Raadintu way dhammaatay, balse ${failedSurahs} suuradood lama soo dejin karin. Natiijooyinka la helay waa qayb ahaan; dib u isku day si loo dhammaystiro.`
        );
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setScanError(
          err instanceof Error
            ? err.message
            : 'Raadinta aayadaha way istaagtay sabab la xiriirta khadka.'
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        if (scanAbortRef.current === controller) {
          scanAbortRef.current = null;
        }
        setIsScanning(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runDeepAyahSearch();
  };

  const trimmed = query.trim();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2 border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
          Raadinta Qur&apos;aanka
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#17191C]/70 dark:text-[#F3EFE6]/70">
          Ku raadi magaca suuradda, lambarka suuradda (1–114), ama erey Carabi ah
          oo ku jira aayadaha saxda ah ee Qur&apos;aanka.
        </p>
      </div>

      {/* Search Form */}
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17191C]/45 dark:text-[#F3EFE6]/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                if (scanAbortRef.current) stopScan();
                setQuery(e.target.value);
                setAyahResults([]);
                setHasSearchedAyahs(false);
                setScanError(null);
              }}
              placeholder="Geli magac suurad, lambar, ama erey Carabi ah (tusaale: الله, الرحمن, Yaasiin, 36)..."
              aria-label="Raadi suurad ama aayad"
              className="min-h-[48px] w-full rounded-xl border border-[#B48A3E]/35 dark:border-[#D4AF37]/30 bg-white dark:bg-[#131B24] pl-10 pr-10 py-2.5 text-sm sm:text-base text-[#17191C] dark:text-[#F3EFE6] placeholder:text-[#17191C]/45 dark:placeholder:text-[#F3EFE6]/45 focus:border-[#065F46] dark:focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  stopScan();
                  setQuery('');
                  setAyahResults([]);
                  setHasSearchedAyahs(false);
                }}
                aria-label="Nadiifi raadinta"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-[#17191C]/55 dark:text-[#F3EFE6]/55 hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {isScanning ? (
            <button
              type="button"
              onClick={stopScan}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#BE185D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9D174D] whitespace-nowrap cursor-pointer"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Jooji ({scannedCount}/114)</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={trimmed.length < 2}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#065F46] to-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-45 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Baar Aayadaha Qur&apos;aanka</span>
            </button>
          )}
        </form>

        {/* Quick Arabic Suggestions */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#17191C]/60 dark:text-[#F3EFE6]/60">
            Ereyo tusaale ah:
          </span>
          {QUICK_ARABIC_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                void runDeepAyahSearch(term);
              }}
              dir="rtl"
              lang="ar"
              className="min-h-[34px] rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-white dark:bg-[#131B24] px-3 py-1 font-arabic text-sm text-[#065F46] dark:text-[#34D399] hover:border-[#065F46] dark:hover:border-[#D4AF37] cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Scan Progress Banner */}
      {isScanning && (
        <div
          aria-live="polite"
          className="rounded-xl border border-[#0F766E]/30 bg-[#0F766E]/10 dark:bg-[#0F766E]/20 p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-medium text-[#065F46] dark:text-[#2DD4BF]">
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Waxaa la baarayaa aayadaha rasmiga ah ee Qur&apos;aanka...</span>
            </span>
            <span className="tabular-nums">{scannedCount} / 114</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#065F46] via-[#0F766E] to-[#D4AF37] transition-all duration-200"
              style={{ width: `${Math.round((scannedCount / 114) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {scanError && (
        <div
          role="alert"
          className="rounded-xl border border-[#BE185D]/30 bg-[#BE185D]/5 p-4 text-sm text-[#BE185D] dark:text-[#F472B6]"
        >
          {scanError}
        </div>
      )}

      {/* Initial Empty State */}
      {!trimmed && (
        <div className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-8 sm:p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#065F46]/10 dark:bg-[#065F46]/25 text-[#065F46] dark:text-[#34D399]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
            Bilow Raadinta Qur&apos;aanka
          </h2>
          <p className="max-w-md mx-auto text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
            Qor magaca suuradda (sida Al-Kahf ama Yaasiin), lambarka suuradda
            (1–114), ama erey Carabi ah si aad u hesho aayadaha saxda ah.
          </p>
        </div>
      )}

      {/* Matching Surahs Section */}
      {trimmed && matchingSurahs.length > 0 && (
        <section aria-labelledby="search-surahs-heading" className="space-y-3">
          <h2
            id="search-surahs-heading"
            className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]"
          >
            Suuradaha Ku Habboon ({matchingSurahs.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchingSurahs.map((surah) => {
              const isMedinan = surah.revelationType.toLowerCase() === 'medinan';
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => onSelectSurah(surah.number)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-4 text-left hover:border-[#065F46] dark:hover:border-[#D4AF37] transition-colors cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <RubElHizbBadge
                      number={surah.number}
                      variant={isMedinan ? 'medinan' : 'meccan'}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-[#17191C] dark:text-[#F3EFE6]">
                        {surah.englishName}
                      </p>
                      <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
                        {surah.numberOfAyahs} Aayadood ·{' '}
                        {formatRevelationSomali(surah.revelationType)}
                      </p>
                    </div>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-xl font-bold text-[#065F46] dark:text-[#34D399] shrink-0"
                  >
                    {surah.name}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Matching Ayahs Section */}
      {trimmed && (ayahResults.length > 0 || hasSearchedAyahs) && (
        <section aria-labelledby="search-ayahs-heading" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="search-ayahs-heading"
              className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]"
            >
              Aayadaha La Helay ({ayahResults.length})
            </h2>
            {ayahResults.length >= 100 && (
              <span className="text-xs text-[#17191C]/60 dark:text-[#F3EFE6]/60">
                Waxaa la muujiyay 100-kii natiijo ee ugu horreeyay
              </span>
            )}
          </div>

          {ayahResults.length === 0 && !isScanning ? (
            <div className="rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-6 text-center text-sm text-[#17191C]/70 dark:text-[#F3EFE6]/70">
              Wax aayad ah lagama helin ereyga &ldquo;{trimmed}&rdquo;. Isku day
              erey Carabi ah oo kale.
            </div>
          ) : (
            <div className="space-y-3">
              {ayahResults.map((item) => (
                <article
                  key={`${item.surahNumber}:${item.ayahNumber}`}
                  className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#065F46] dark:text-[#34D399] tabular-nums">
                      <span>{item.surahEnglishName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Aayadda {item.ayahNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="rtl" lang="ar" className="font-arabic text-base">
                        {item.surahName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onPlaySingleAyah({
                            surahNumber: item.surahNumber,
                            surahEnglishName: item.surahEnglishName,
                            surahArabicName: item.surahName,
                            ayahNumber: item.ayahNumber,
                            globalNumber: item.globalNumber,
                            audioUrl: item.audioUrl,
                          })
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#065F46]/30 dark:border-[#34D399]/30 bg-[#065F46]/10 dark:bg-[#065F46]/20 px-3 py-1.5 text-xs font-semibold text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46] hover:text-white cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dhageyso</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectSurah(item.surahNumber, item.ayahNumber)
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
                      >
                        <span>Fur Aayadda</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-quran text-2xl sm:text-3xl leading-[2.2] text-[#17191C] dark:text-[#F8F5EE] text-right"
                  >
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* No results at all when user typed something and hasn't triggered deep scan yet */}
      {trimmed &&
        matchingSurahs.length === 0 &&
        ayahResults.length === 0 &&
        !hasSearchedAyahs &&
        !isScanning && (
          <div className="rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-8 text-center space-y-4">
            <p className="text-sm text-[#17191C]/75 dark:text-[#F3EFE6]/75">
              Suurad magacan leh lama helin. Ma doonaysaa inaad ka dhex baarto
              dhammaan aayadaha 114-ka suuradood?
            </p>
            <button
              type="button"
              onClick={() => void runDeepAyahSearch()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Baar Dhammaan Aayadaha</span>
            </button>
          </div>
        )}
    </div>
  );
};
