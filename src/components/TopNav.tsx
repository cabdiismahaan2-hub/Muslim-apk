import React from 'react';
import { BookOpen } from 'lucide-react';
import type { LastReadPosition } from '../types/quran';

export type AppView = 'home' | 'reader' | 'reciters' | 'bookmarks';

interface TopNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onContinueReading: () => void;
  lastRead: LastReadPosition | null;
  bookmarkCount: number;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onNavigate,
  onContinueReading,
  lastRead,
  bookmarkCount,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Suuradaha' },
    { id: 'reader', label: 'Akhriska' },
    { id: 'reciters', label: 'Qaariga' },
    {
      id: 'bookmarks',
      label: bookmarkCount > 0 ? `Keydka (${bookmarkCount})` : 'Keydka',
    },
  ];

  return (
    <header className="border-b border-[#B48A3E]/20 bg-[#FBF8F1]/95 backdrop-blur-md md:sticky md:top-0 z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#065F46] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065F46]"
        >
          Qur&apos;aankayga
        </button>

        {/* Zone 2: 4 Single-Line Somali Navigation Links */}
        <nav
          aria-label="Bogagga muhiimka ah"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#17191C]/75"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065F46] ${
                  isActive
                    ? 'text-[#065F46] font-semibold'
                    : 'hover:text-[#065F46]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#B48A3E]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onContinueReading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#065F46] px-4 py-2 text-xs sm:text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {lastRead ? `Sii Wad (${lastRead.surahEnglishName})` : 'Fur Al-Faatiha'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Strip (scrolls cleanly, non-sticky on mobile) */}
      <nav
        aria-label="Bogagga mobaylka"
        className="flex md:hidden items-center justify-between gap-1 border-t border-[#B48A3E]/15 px-3 py-1.5 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[44px] flex-1 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#065F46]/10 text-[#065F46] font-semibold'
                  : 'text-[#17191C]/70 hover:text-[#065F46]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
