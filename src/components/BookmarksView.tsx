import React from 'react';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import type { BookmarkedAyah } from '../types/quran';

interface BookmarksViewProps {
  bookmarks: BookmarkedAyah[];
  onOpenAyah: (surahNumber: number, ayahNumber: number) => void;
  onRemoveBookmark: (surahNumber: number, ayahNumber: number) => void;
  onBrowseSurahs: () => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  onOpenAyah,
  onRemoveBookmark,
  onBrowseSurahs,
}) => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-2 border-b border-[#B48A3E]/20 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C]">
          Aayadaha La Keydiyay
        </h1>
        <p className="text-sm sm:text-base text-[#17191C]/70">
          Halkan ka hel aayadaha aad calaamadsatay si aad mar kale u akhrisato
          ama u dhageysato.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-2xl border border-[#B48A3E]/25 bg-white p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#5B21B6]/10 text-[#5B21B6]">
            <Bookmark className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#17191C]">
              Weli aayad maadan keydin
            </h2>
            <p className="text-sm text-[#17191C]/65">
              Marka aad akhrinayso suurad, riix badhanka &ldquo;Keydi&rdquo; ee
              aayad kasta si ay halkan kuugu muuqato.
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
              className="rounded-2xl border border-[#B48A3E]/25 bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#065F46] tabular-nums">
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
                    onClick={() => onOpenAyah(item.surahNumber, item.ayahNumber)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#065F46]/10 px-3.5 py-1.5 text-xs font-semibold text-[#065F46] hover:bg-[#065F46] hover:text-[#FBF8F1] transition-colors cursor-pointer"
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
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#BE185D]/20 text-[#BE185D] hover:bg-[#BE185D]/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-quran text-2xl sm:text-3xl leading-[2.2] text-[#17191C] text-right"
              >
                {item.text}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
