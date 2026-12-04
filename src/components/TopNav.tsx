import React from 'react';
import { BookOpen } from 'lucide-react';
import type { LastReadPosition } from '../types/quran';
import { AppLogoMark } from './IslamicOrnaments';

export type AppTab = 'home' | 'quran' | 'search' | 'bookmarks' | 'settings';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onContinueReading: () => void;
  lastRead: LastReadPosition | null;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  onContinueReading,
  lastRead,
}) => {
  const navItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: 'Guriga' },
    { id: 'quran', label: "Qur'aanka" },
    { id: 'search', label: 'Raadinta' },
    { id: 'bookmarks', label: 'Kaydka' },
    { id: 'settings', label: 'Dejinta' },
  ];

  return (
    <header className="border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 bg-[#FBF8F1]/95 dark:bg-[#0B1118]/95 backdrop-blur-md md:sticky md:top-0 z-30 transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065F46] dark:focus-visible:outline-[#D4AF37]"
        >
          <AppLogoMark className="h-8 w-8 sm:h-9 sm:w-9 shrink-0" />
          <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#065F46] dark:text-[#F3EFE6] hover:text-[#0F766E] dark:hover:text-[#D4AF37] transition-colors">
            Qur&apos;aankayga
          </span>
        </button>

        {/* Zone 2: 5 Single-Line Somali Navigation Links (Desktop) */}
        <nav
          aria-label="Bogagga muhiimka ah"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#17191C]/75 dark:text-[#F3EFE6]/75"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065F46] dark:focus-visible:outline-[#D4AF37] ${
                  isActive
                    ? 'text-[#065F46] dark:text-[#D4AF37] font-semibold'
                    : 'hover:text-[#065F46] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#B48A3E] dark:bg-[#D4AF37]"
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
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#065F46] dark:bg-[#059669] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-[#FBF8F1] hover:bg-[#0F766E] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[145px] sm:max-w-none truncate">
              {lastRead ? `Sii Wad · ${lastRead.surahEnglishName}` : 'Fur Al-Faatiha'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
