import React from 'react';
import { Bookmark, BookOpen, Home, Search, Settings } from 'lucide-react';
import type { AppTab } from './TopNav';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  bookmarkCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  bookmarkCount,
}) => {
  const tabs: {
    id: AppTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Guriga', Icon: Home },
    { id: 'quran', label: "Qur'aanka", Icon: BookOpen },
    { id: 'search', label: 'Raadinta', Icon: Search },
    { id: 'bookmarks', label: 'Kaydka', Icon: Bookmark },
    { id: 'settings', label: 'Dejinta', Icon: Settings },
  ];

  return (
    <nav
      aria-label="Liiska hoose ee barnaamijka"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-[#FBF8F1]/95 dark:bg-[#0E1520]/95 backdrop-blur-md pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)]"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#065F46] dark:focus-visible:outline-[#D4AF37] ${
                isActive
                  ? 'text-[#065F46] dark:text-[#D4AF37]'
                  : 'text-[#17191C]/65 dark:text-[#F3EFE6]/65 hover:text-[#065F46] dark:hover:text-[#F3EFE6]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon
                  className={`h-5 w-5 transition-transform duration-150 ${
                    isActive ? 'scale-110 stroke-[2.25]' : 'stroke-[1.75]'
                  }`}
                  aria-hidden="true"
                />
                {id === 'bookmarks' && bookmarkCount > 0 && (
                  <span className="sr-only">({bookmarkCount} la keydiyay)</span>
                )}
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-0.5 rounded-b-full bg-gradient-to-r from-[#065F46] via-[#0F766E] to-[#D4AF37] dark:from-[#059669] dark:to-[#D4AF37]"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
