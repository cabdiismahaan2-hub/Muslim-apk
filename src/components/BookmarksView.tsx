import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Heart,
  Play,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { BookmarkedAyah, FavoriteSurah } from '../types/quran';
import { formatRevelationSomali } from '../utils/arabic';
import { RubElHizbBadge } from './IslamicOrnaments';

interface BookmarksViewProps {
  bookmarks: BookmarkedAyah[];
  favoriteSurahs: FavoriteSurah[];
  onOpenAyah: (surahNumber: number, ayahNumber?: number | null) => void;
  onRemoveBookmark: (surahNumber: number, ayahNumber: number) => void;
  onRemoveFavoriteSurah: (surahNumber: number) => void;
  onPlaySurahNumber: (surah: FavoriteSurah) => void;
  onPlayBookmarkedAyah: (item: BookmarkedAyah) => void;
  onBrowseSurahs: () => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  favoriteSurahs,
  onOpenAyah,
  onRemoveBookmark,
  onRemoveFavoriteSurah,
  onPlaySurahNumber,
  onPlayBookmarkedAyah,
  onBrowseSurahs,
}) => {
  const [sectionTab, setSectionTab] = useState<'ayahs' | 'surahs'>('ayahs');

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 pb-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
            Kaydkaaga Qur&apos;aanka
          </h1>
          <p className="text-sm sm:text-base text-[#17191C]/70 dark:text-[#F3EFE6]/70">
            Halkan ka hel aayadaha aad calaamadsatay iyo suuradaha aad
            jeceshahay.
          </p>
        </div>

        {/* Segmented Control */}
        <div
          role="group"
          aria-label="Qaybaha kaydka"
          className="inline-flex items-center gap-1 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#F3EDE0]/80 dark:bg-[#101822] p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setSectionTab('ayahs')}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'ayahs'
                ? 'bg-[#065F46] dark:bg-[#059669] text-white'
                : 'text-[#17191C]/75 dark:text-[#F3EFE6]/75 hover:text-[#065F46]'
            }`}
          >
            Aayadaha ({bookmarks.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('surahs')}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'surahs'
                ? 'bg-[#BE185D] text-white'
                : 'text-[#17191C]/75 dark:text-[#F3EFE6]/75 hover:text-[#BE185D]'
            }`}
          >
            Suuradaha ({favoriteSurahs.length})
          </button>
        </div>
      </div>

      {/* Saved Ayahs Tab */}
      {sectionTab === 'ayahs' && (
        <>
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-10 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#5B21B6]/10 dark:bg-[#5B21B6]/25 text-[#5B21B6] dark:text-[#C4B5FD]">
                <Bookmark className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
                  Weli aayad maadan keydin
                </h2>
                <p className="text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
                  Marka aad akhrinayso suurad, riix badhanka &ldquo;Keydi&rdquo;
                  ee aayad kasta si ay halkan kuugu muuqato.
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowseSurahs}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] cursor-pointer"
              >
                <span>Eeg Suuradaha</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookmarks.map((item) => (
                <article
                  key={`${item.surahNumber}:${item.ayahNumber}`}
                  className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#065F46] dark:text-[#34D399] tabular-nums">
                      <span>{item.surahEnglishName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Aayadda {item.ayahNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="rtl" lang="ar" className="font-arabic text-base">
                        {item.surahName}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPlayBookmarkedAyah(item)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#065F46]/30 dark:border-[#34D399]/30 bg-[#065F46]/10 dark:bg-[#065F46]/20 px-3 py-1.5 text-xs font-semibold text-[#065F46] dark:text-[#34D399] hover:bg-[#065F46] hover:text-white transition-colors cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dhageyso</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenAyah(item.surahNumber, item.ayahNumber)
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
                      >
                        <span>Fur Suuradda</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onRemoveBookmark(item.surahNumber, item.ayahNumber)
                        }
                        aria-label={`Ka saar keydka ${item.surahEnglishName} aayadda ${item.ayahNumber}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#BE185D]/25 text-[#BE185D] dark:text-[#F472B6] hover:bg-[#BE185D]/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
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
        </>
      )}

      {/* Favorite Surahs Tab */}
      {sectionTab === 'surahs' && (
        <>
          {favoriteSurahs.length === 0 ? (
            <div className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-10 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#BE185D]/10 text-[#BE185D] dark:text-[#F472B6]">
                <Heart className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
                  Weli suurad maadan calaamadsan
                </h2>
                <p className="text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
                  Riix calaamadda wadnaha ee suurad kasta si ay halkan kuugu
                  keydsanaato.
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowseSurahs}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] cursor-pointer"
              >
                <span>Eeg Suuradaha</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favoriteSurahs.map((fav) => {
                const isMedinan =
                  fav.revelationType.toLowerCase() === 'medinan';
                return (
                  <div
                    key={fav.surahNumber}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-4"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenAyah(fav.surahNumber, null)}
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

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPlaySurahNumber(fav)}
                        aria-label={`Dhageyso ${fav.englishName}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B48A3E]/20 dark:border-[#D4AF37]/25 text-[#1E3A8A] dark:text-[#60A5FA] hover:bg-[#065F46] hover:text-white cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveFavoriteSurah(fav.surahNumber)}
                        aria-label={`Ka saar ${fav.englishName} xulka`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#BE185D]/20 text-[#BE185D] dark:text-[#F472B6] hover:bg-[#BE185D]/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
