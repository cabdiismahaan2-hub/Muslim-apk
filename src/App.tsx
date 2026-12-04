import { useCallback, useEffect, useMemo, useState } from 'react';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { BookmarksView } from './components/BookmarksView';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { QuranReader } from './components/QuranReader';
import { RecitersView } from './components/RecitersView';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { SurahListView } from './components/SurahListView';
import { type AppTab, TopNav } from './components/TopNav';
import { useQuranAudio } from './hooks/useQuranAudio';
import {
  DEFAULT_RECITER_EDITION,
  fetchReciters,
  fetchSurahs,
} from './services/quranApi';
import type {
  AppTheme,
  BookmarkedAyah,
  FavoriteSurah,
  LastReadPosition,
  Reciter,
  Surah,
} from './types/quran';

const STORAGE_RECITER_KEY = 'quraankayga_reciter';
const STORAGE_BOOKMARKS_KEY = 'quraankayga_bookmarks';
const STORAGE_FAVORITE_SURAHS_KEY = 'quraankayga_favorite_surahs';
const STORAGE_LAST_READ_KEY = 'quraankayga_last_read';
const STORAGE_THEME_KEY = 'quraankayga_theme';
const STORAGE_FONT_STEP_KEY = 'quraankayga_arabic_font_step';

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [quranSubView, setQuranSubView] = useState<'list' | 'reader'>('list');
  const [showReciters, setShowReciters] = useState<boolean>(false);

  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(() => {
    const saved = safeReadJson<LastReadPosition | null>(
      STORAGE_LAST_READ_KEY,
      null
    );
    return saved?.surahNumber ?? 1;
  });
  const [highlightAyahNumber, setHighlightAyahNumber] = useState<number | null>(
    null
  );
  const [searchSeedQuery, setSearchSeedQuery] = useState<string>('');

  // Theme & Font Size Settings
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [arabicFontStep, setArabicFontStep] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FONT_STEP_KEY);
      const parsed = raw ? Number(raw) : 2;
      return Number.isFinite(parsed) && parsed >= 0 && parsed <= 4
        ? parsed
        : 2;
    } catch {
      return 2;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const handleChangeArabicFontStep = useCallback((step: number) => {
    const bounded = Math.max(0, Math.min(4, step));
    setArabicFontStep(bounded);
    try {
      localStorage.setItem(STORAGE_FONT_STEP_KEY, String(bounded));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Surahs state
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [surahsLoading, setSurahsLoading] = useState<boolean>(true);
  const [surahsError, setSurahsError] = useState<string | null>(null);
  const [surahsRetryTick, setSurahsRetryTick] = useState<number>(0);

  // Reciters state
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [defaultReciter, setDefaultReciter] = useState<string>(
    DEFAULT_RECITER_EDITION
  );
  const [selectedReciter, setSelectedReciter] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_RECITER_KEY) || DEFAULT_RECITER_EDITION
      );
    } catch {
      return DEFAULT_RECITER_EDITION;
    }
  });
  const [recitersLoading, setRecitersLoading] = useState<boolean>(true);
  const [recitersError, setRecitersError] = useState<string | null>(null);
  const [recitersRetryTick, setRecitersRetryTick] = useState<number>(0);

  // Bookmarks, Favorite Surahs & Last Read
  const [bookmarks, setBookmarks] = useState<BookmarkedAyah[]>(() =>
    safeReadJson<BookmarkedAyah[]>(STORAGE_BOOKMARKS_KEY, [])
  );
  const [favoriteSurahs, setFavoriteSurahs] = useState<FavoriteSurah[]>(() =>
    safeReadJson<FavoriteSurah[]>(STORAGE_FAVORITE_SURAHS_KEY, [])
  );
  const [lastRead, setLastRead] = useState<LastReadPosition | null>(() =>
    safeReadJson<LastReadPosition | null>(STORAGE_LAST_READ_KEY, null)
  );

  const audio = useQuranAudio();

  // Fetch all 114 Surahs
  useEffect(() => {
    const controller = new AbortController();
    setSurahsLoading(true);
    setSurahsError(null);

    fetchSurahs(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setSurahs(res.surahs || []);
          setSurahsLoading(false);
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) return;
        setSurahsError(
          err instanceof Error
            ? err.message
            : 'Suuradaha lama soo dejin karin.'
        );
        setSurahsLoading(false);
      });

    return () => controller.abort();
  }, [surahsRetryTick]);

  // Fetch reciters list
  useEffect(() => {
    const controller = new AbortController();
    setRecitersLoading(true);
    setRecitersError(null);

    fetchReciters(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          const list = res.reciters || [];
          setReciters(list);
          const apiDefault = res.default || DEFAULT_RECITER_EDITION;
          setDefaultReciter(apiDefault);
          if (list.length > 0) {
            setSelectedReciter((prev) => {
              const stillValid = list.some((r) => r.edition === prev);
              if (stillValid) return prev;
              try {
                localStorage.setItem(STORAGE_RECITER_KEY, apiDefault);
              } catch {
                // Ignore storage errors
              }
              return apiDefault;
            });
          }
          setRecitersLoading(false);
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) return;
        setRecitersError(
          err instanceof Error
            ? err.message
            : 'Liiska qaariga lama soo dejin karin.'
        );
        setRecitersLoading(false);
      });

    return () => controller.abort();
  }, [recitersRetryTick]);

  const currentReciterName = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter)?.name ||
      'Mishary Rashid Alafasy'
    );
  }, [reciters, selectedReciter]);

  // Persist reciter selection AND update active player immediately
  const handleSelectReciter = useCallback(
    (edition: string) => {
      setSelectedReciter(edition);
      try {
        localStorage.setItem(STORAGE_RECITER_KEY, edition);
      } catch {
        // Ignore storage quota errors
      }
      const nextName =
        reciters.find((r) => r.edition === edition)?.name || edition;
      void audio.switchReciterOnActiveQueue(edition, nextName);
    },
    [reciters, audio]
  );

  const updateLastRead = useCallback(
    (surahNumber: number, ayahNumber?: number) => {
      const found = surahs.find((s) => s.number === surahNumber);
      setLastRead((prev) => {
        const next: LastReadPosition = {
          surahNumber,
          surahName:
            found?.name ??
            (prev?.surahNumber === surahNumber
              ? prev.surahName
              : `سورة ${surahNumber}`),
          surahEnglishName:
            found?.englishName ??
            (prev?.surahNumber === surahNumber
              ? prev.surahEnglishName
              : `Surah ${surahNumber}`),
          ayahNumber:
            ayahNumber ??
            (prev?.surahNumber === surahNumber ? prev.ayahNumber : undefined),
          updatedAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(STORAGE_LAST_READ_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    [surahs]
  );

  const openSurah = useCallback(
    (surahNumber: number, ayahNumber: number | null = null) => {
      const bounded = Math.max(1, Math.min(114, surahNumber));
      setSelectedSurahNumber(bounded);
      setHighlightAyahNumber(ayahNumber);
      setShowReciters(false);
      setActiveTab('quran');
      setQuranSubView('reader');
      updateLastRead(bounded, ayahNumber ?? undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateLastRead]
  );

  const handlePlaySurah = useCallback(
    (surah: { number: number; englishName: string; name: string }) => {
      void audio.playSurahFromApi({
        surahNumber: surah.number,
        surahEnglishName: surah.englishName,
        surahArabicName: surah.name,
        reciterEdition: selectedReciter,
        reciterName: currentReciterName,
        playAll: true,
      });
    },
    [audio, selectedReciter, currentReciterName]
  );

  const handlePlaySingleAyah = useCallback(
    (params: {
      surahNumber: number;
      surahEnglishName: string;
      surahArabicName: string;
      ayahNumber: number;
      globalNumber: number;
      audioUrl?: string | null;
    }) => {
      audio.playSingleAyahViaEndpoint({
        ...params,
        reciterEdition: selectedReciter,
        reciterName: currentReciterName,
      });
    },
    [audio, selectedReciter, currentReciterName]
  );

  const handlePreviewReciter = useCallback(
    (edition: string) => {
      setSelectedReciter(edition);
      try {
        localStorage.setItem(STORAGE_RECITER_KEY, edition);
      } catch {
        // Ignore storage quota errors
      }
      const reciterObj = reciters.find((r) => r.edition === edition);
      const targetSurah =
        surahs.find((s) => s.number === selectedSurahNumber) ||
        surahs.find((s) => s.number === 1);

      void audio.playSurahFromApi({
        surahNumber: targetSurah?.number ?? 1,
        surahEnglishName: targetSurah?.englishName ?? 'Al-Faatiha',
        surahArabicName: targetSurah?.name ?? 'سُورَةُ ٱلْفَاتِحَةِ',
        reciterEdition: edition,
        reciterName: reciterObj?.name ?? edition,
        playAll: true,
      });
    },
    [audio, reciters, surahs, selectedSurahNumber]
  );

  const handleToggleBookmark = useCallback((bookmark: BookmarkedAyah) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) =>
          b.surahNumber === bookmark.surahNumber &&
          b.ayahNumber === bookmark.ayahNumber
      );
      const next = exists
        ? prev.filter(
            (b) =>
              !(
                b.surahNumber === bookmark.surahNumber &&
                b.ayahNumber === bookmark.ayahNumber
              )
          )
        : [bookmark, ...prev];
      try {
        localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleRemoveBookmark = useCallback(
    (surahNumber: number, ayahNumber: number) => {
      setBookmarks((prev) => {
        const next = prev.filter(
          (b) =>
            !(b.surahNumber === surahNumber && b.ayahNumber === ayahNumber)
        );
        try {
          localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const handleToggleFavoriteSurah = useCallback((surah: Surah) => {
    setFavoriteSurahs((prev) => {
      const exists = prev.some((f) => f.surahNumber === surah.number);
      const next = exists
        ? prev.filter((f) => f.surahNumber !== surah.number)
        : [
            {
              surahNumber: surah.number,
              name: surah.name,
              englishName: surah.englishName,
              englishNameTranslation: surah.englishNameTranslation,
              numberOfAyahs: surah.numberOfAyahs,
              revelationType: surah.revelationType,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      try {
        localStorage.setItem(
          STORAGE_FAVORITE_SURAHS_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleRemoveFavoriteSurah = useCallback((surahNumber: number) => {
    setFavoriteSurahs((prev) => {
      const next = prev.filter((f) => f.surahNumber !== surahNumber);
      try {
        localStorage.setItem(
          STORAGE_FAVORITE_SURAHS_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleContinueReading = useCallback(() => {
    openSurah(
      lastRead?.surahNumber ?? selectedSurahNumber ?? 1,
      lastRead?.ayahNumber ?? null
    );
  }, [lastRead, selectedSurahNumber, openSurah]);

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      setShowReciters(false);
      if (tab === 'quran') {
        if (activeTab === 'quran' && quranSubView === 'reader') {
          // Tapping Qur'aanka while reading toggles back to the 114 Surah list
          setQuranSubView('list');
        } else if (activeTab !== 'quran') {
          setQuranSubView('list');
        }
      }
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTab, quranSubView]
  );

  const handleSubmitHomeSearch = useCallback((query: string) => {
    setShowReciters(false);
    setSearchSeedQuery(query);
    setActiveTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const hasAudioBar = Boolean(audio.state.queue);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FBF8F1] dark:bg-[#0B1118] text-[#17191C] dark:text-[#F3EFE6] transition-colors ${
        hasAudioBar ? 'pb-36 md:pb-24' : 'pb-20 md:pb-0'
      }`}
    >
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onContinueReading={handleContinueReading}
        lastRead={lastRead}
      />

      <main className="flex-1">
        {showReciters ? (
          <RecitersView
            reciters={reciters}
            defaultReciter={defaultReciter}
            selectedReciter={selectedReciter}
            isLoading={recitersLoading}
            error={recitersError}
            onRetry={() => setRecitersRetryTick((t) => t + 1)}
            onSelectReciter={handleSelectReciter}
            onStartListening={handlePreviewReciter}
            onBack={() => setShowReciters(false)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                surahs={surahs}
                reciters={reciters}
                selectedReciter={selectedReciter}
                isLoading={surahsLoading}
                error={surahsError}
                onRetry={() => setSurahsRetryTick((t) => t + 1)}
                onSelectSurah={(num, ayahNum) =>
                  openSurah(num, ayahNum ?? null)
                }
                onPlaySurah={handlePlaySurah}
                onPlaySingleAyah={handlePlaySingleAyah}
                onOpenAllSurahs={() => {
                  setQuranSubView('list');
                  setActiveTab('quran');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenReciters={() => {
                  setShowReciters(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSubmitSearch={handleSubmitHomeSearch}
                lastRead={lastRead}
                favoriteSurahs={favoriteSurahs}
                onToggleFavoriteSurah={handleToggleFavoriteSurah}
              />
            )}

            {activeTab === 'quran' && quranSubView === 'list' && (
              <SurahListView
                surahs={surahs}
                isLoading={surahsLoading}
                error={surahsError}
                onRetry={() => setSurahsRetryTick((t) => t + 1)}
                onSelectSurah={(num) => openSurah(num)}
                onPlaySurah={handlePlaySurah}
                lastRead={lastRead}
                favoriteSurahs={favoriteSurahs}
                onToggleFavoriteSurah={handleToggleFavoriteSurah}
              />
            )}

            {activeTab === 'quran' && quranSubView === 'reader' && (
              <QuranReader
                surahNumber={selectedSurahNumber}
                allSurahs={surahs}
                reciters={reciters}
                selectedReciter={selectedReciter}
                onChangeReciter={handleSelectReciter}
                onOpenReciters={() => {
                  setShowReciters(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectSurah={(num) => openSurah(num)}
                onBackToList={() => {
                  setQuranSubView('list');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                activeAudioSurahNumber={audio.state.queue?.surahNumber ?? null}
                activeAudioAyahNumber={audio.activeItem?.ayahNumber ?? null}
                activeAudioReciter={audio.state.queue?.reciterEdition ?? null}
                isAudioPlaying={audio.state.isPlaying}
                isAudioBuffering={audio.state.isBuffering}
                onPlayAyah={audio.playAyahFromQueue}
                onPlayAllSurah={(queue) => {
                  const firstAyah = queue.items[0]?.ayahNumber ?? 1;
                  audio.playAyahFromQueue(queue, firstAyah, true);
                }}
                onPauseAudio={audio.togglePlayPause}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                favoriteSurahs={favoriteSurahs}
                onToggleFavoriteSurah={handleToggleFavoriteSurah}
                highlightAyahNumber={highlightAyahNumber}
                arabicFontStep={arabicFontStep}
                onChangeArabicFontStep={handleChangeArabicFontStep}
                onUpdateLastReadAyah={updateLastRead}
              />
            )}

            {activeTab === 'search' && (
              <SearchView
                surahs={surahs}
                selectedReciter={selectedReciter}
                initialQuery={searchSeedQuery}
                onSelectSurah={(num, ayahNum) =>
                  openSurah(num, ayahNum ?? null)
                }
                onPlaySingleAyah={handlePlaySingleAyah}
              />
            )}

            {activeTab === 'bookmarks' && (
              <BookmarksView
                bookmarks={bookmarks}
                favoriteSurahs={favoriteSurahs}
                onOpenAyah={(surahNum, ayahNum) =>
                  openSurah(surahNum, ayahNum ?? null)
                }
                onRemoveBookmark={handleRemoveBookmark}
                onRemoveFavoriteSurah={handleRemoveFavoriteSurah}
                onPlaySurahNumber={(fav) =>
                  handlePlaySurah({
                    number: fav.surahNumber,
                    englishName: fav.englishName,
                    name: fav.name,
                  })
                }
                onPlayBookmarkedAyah={(item) => {
                  if (item.globalNumber) {
                    handlePlaySingleAyah({
                      surahNumber: item.surahNumber,
                      surahEnglishName: item.surahEnglishName,
                      surahArabicName: item.surahName,
                      ayahNumber: item.ayahNumber,
                      globalNumber: item.globalNumber,
                    });
                  } else {
                    void audio.playSurahFromApi({
                      surahNumber: item.surahNumber,
                      surahEnglishName: item.surahEnglishName,
                      surahArabicName: item.surahName,
                      reciterEdition: selectedReciter,
                      reciterName: currentReciterName,
                      startAyahNumber: item.ayahNumber,
                      playAll: false,
                    });
                  }
                }}
                onBrowseSurahs={() => {
                  setQuranSubView('list');
                  setActiveTab('quran');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                theme={theme}
                onChangeTheme={setTheme}
                arabicFontStep={arabicFontStep}
                onChangeArabicFontStep={handleChangeArabicFontStep}
                reciters={reciters}
                selectedReciter={selectedReciter}
                onSelectReciter={handleSelectReciter}
                onOpenReciters={() => {
                  setShowReciters(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onAfterCacheClear={() => {
                  setSurahsRetryTick((t) => t + 1);
                  setRecitersRetryTick((t) => t + 1);
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Quiet Editorial Somali Footer (Desktop) */}
      <footer className="hidden md:block mt-12 border-t border-[#B48A3E]/20 dark:border-[#D4AF37]/20 bg-[#FAF6EC] dark:bg-[#0E1520]">
        <div className="mx-auto flex max-w-7xl flex-row items-center justify-between gap-4 px-6 lg:px-8 py-6 text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
          <div className="flex items-center gap-2">
            <span className="font-display text-base font-bold text-[#065F46] dark:text-[#34D399]">
              Qur&apos;aankayga
            </span>
            <span aria-hidden="true">·</span>
            <span>Qoraalka saxda ah ee Uthmani &amp; dhageysiga tooska ah</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className="hover:text-[#065F46] dark:hover:text-[#D4AF37] cursor-pointer"
            >
              Guriga
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('quran')}
              className="hover:text-[#065F46] dark:hover:text-[#D4AF37] cursor-pointer"
            >
              Qur&apos;aanka
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('search')}
              className="hover:text-[#065F46] dark:hover:text-[#D4AF37] cursor-pointer"
            >
              Raadinta
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('bookmarks')}
              className="hover:text-[#065F46] dark:hover:text-[#D4AF37] cursor-pointer"
            >
              Kaydka
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('settings')}
              className="hover:text-[#065F46] dark:hover:text-[#D4AF37] cursor-pointer"
            >
              Dejinta
            </button>
          </div>
        </div>
      </footer>

      <AudioPlayerBar
        state={audio.state}
        activeItem={audio.activeItem}
        onTogglePlayPause={audio.togglePlayPause}
        onPrevious={audio.playPrevious}
        onNext={audio.playNext}
        onSeek={audio.seekTo}
        onTogglePlayAll={audio.togglePlayAllMode}
        onRetry={audio.retryCurrentAudio}
        onClose={audio.closePlayer}
        onOpenCurrentSurah={(surahNum) => openSurah(surahNum)}
        onOpenReciters={() => {
          setShowReciters(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        bookmarkCount={bookmarks.length + favoriteSurahs.length}
      />
    </div>
  );
}
