import { useCallback, useEffect, useMemo, useState } from 'react';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { BookmarksView } from './components/BookmarksView';
import { HomeView } from './components/HomeView';
import { QuranReader } from './components/QuranReader';
import { RecitersView } from './components/RecitersView';
import { type AppView, TopNav } from './components/TopNav';
import { useQuranAudio } from './hooks/useQuranAudio';
import {
  DEFAULT_RECITER_EDITION,
  fetchReciters,
  fetchSurahs,
} from './services/quranApi';
import type {
  BookmarkedAyah,
  LastReadPosition,
  Reciter,
  Surah,
} from './types/quran';

const STORAGE_RECITER_KEY = 'quraankayga_reciter';
const STORAGE_BOOKMARKS_KEY = 'quraankayga_bookmarks';
const STORAGE_LAST_READ_KEY = 'quraankayga_last_read';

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
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(1);
  const [highlightAyahNumber, setHighlightAyahNumber] = useState<number | null>(
    null
  );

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

  // Bookmarks & Last Read
  const [bookmarks, setBookmarks] = useState<BookmarkedAyah[]>(() =>
    safeReadJson<BookmarkedAyah[]>(STORAGE_BOOKMARKS_KEY, [])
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
        if (err instanceof DOMException && err.name === 'AbortError') return;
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
          setReciters(res.reciters || []);
          if (res.default) {
            setDefaultReciter(res.default);
          }
          setRecitersLoading(false);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setRecitersError(
          err instanceof Error
            ? err.message
            : 'Liiska qaariga lama soo dejin karin.'
        );
        setRecitersLoading(false);
      });

    return () => controller.abort();
  }, [recitersRetryTick]);

  // Persist reciter selection
  const handleSelectReciter = useCallback((edition: string) => {
    setSelectedReciter(edition);
    try {
      localStorage.setItem(STORAGE_RECITER_KEY, edition);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const currentReciterName = useMemo(() => {
    return (
      reciters.find((r) => r.edition === selectedReciter)?.name ||
      'Mishary Rashid Alafasy'
    );
  }, [reciters, selectedReciter]);

  const updateLastRead = useCallback(
    (surahNumber: number, ayahNumber?: number) => {
      const found = surahs.find((s) => s.number === surahNumber);
      const next: LastReadPosition = {
        surahNumber,
        surahName: found?.name ?? `سورة ${surahNumber}`,
        surahEnglishName: found?.englishName ?? `Surah ${surahNumber}`,
        ayahNumber,
        updatedAt: new Date().toISOString(),
      };
      setLastRead(next);
      try {
        localStorage.setItem(STORAGE_LAST_READ_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    },
    [surahs]
  );

  const openSurah = useCallback(
    (surahNumber: number, ayahNumber: number | null = null) => {
      const bounded = Math.max(1, Math.min(114, surahNumber));
      setSelectedSurahNumber(bounded);
      setHighlightAyahNumber(ayahNumber);
      setActiveView('reader');
      updateLastRead(bounded, ayahNumber ?? undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateLastRead]
  );

  const handlePlaySurahFromHome = useCallback(
    (surah: Surah) => {
      void audio.playSurahFromApi({
        surahNumber: surah.number,
        surahEnglishName: surah.englishName,
        surahArabicName: surah.name,
        reciterEdition: selectedReciter,
        reciterName: currentReciterName,
      });
    },
    [audio, selectedReciter, currentReciterName]
  );

  const handlePreviewReciter = useCallback(
    (edition: string) => {
      handleSelectReciter(edition);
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
      });
    },
    [audio, handleSelectReciter, reciters, surahs, selectedSurahNumber]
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

  const handleContinueReading = useCallback(() => {
    openSurah(lastRead?.surahNumber ?? selectedSurahNumber ?? 1);
  }, [lastRead, selectedSurahNumber, openSurah]);

  const handleNavigate = useCallback(
    (view: AppView) => {
      setActiveView(view);
      if (view === 'reader' && !lastRead) {
        updateLastRead(selectedSurahNumber);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lastRead, selectedSurahNumber, updateLastRead]
  );

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FBF8F1] text-[#17191C] ${
        audio.state.queue ? 'pb-24' : ''
      }`}
    >
      <TopNav
        activeView={activeView}
        onNavigate={handleNavigate}
        onContinueReading={handleContinueReading}
        lastRead={lastRead}
        bookmarkCount={bookmarks.length}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            surahs={surahs}
            reciters={reciters}
            selectedReciter={selectedReciter}
            isLoading={surahsLoading}
            error={surahsError}
            onRetry={() => setSurahsRetryTick((t) => t + 1)}
            onSelectSurah={(num) => openSurah(num)}
            onPlaySurah={handlePlaySurahFromHome}
            onOpenReciters={() => handleNavigate('reciters')}
            lastRead={lastRead}
          />
        )}

        {activeView === 'reader' && (
          <QuranReader
            surahNumber={selectedSurahNumber}
            allSurahs={surahs}
            reciters={reciters}
            selectedReciter={selectedReciter}
            onChangeReciter={handleSelectReciter}
            onSelectSurah={(num) => openSurah(num)}
            onBackHome={() => handleNavigate('home')}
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
            highlightAyahNumber={highlightAyahNumber}
          />
        )}

        {activeView === 'reciters' && (
          <RecitersView
            reciters={reciters}
            defaultReciter={defaultReciter}
            selectedReciter={selectedReciter}
            isLoading={recitersLoading}
            error={recitersError}
            onRetry={() => setRecitersRetryTick((t) => t + 1)}
            onSelectReciter={handleSelectReciter}
            onStartListening={handlePreviewReciter}
          />
        )}

        {activeView === 'bookmarks' && (
          <BookmarksView
            bookmarks={bookmarks}
            onOpenAyah={(surahNum, ayahNum) => openSurah(surahNum, ayahNum)}
            onRemoveBookmark={handleRemoveBookmark}
            onBrowseSurahs={() => handleNavigate('home')}
          />
        )}
      </main>

      {/* Quiet Editorial Somali Footer */}
      <footer className="mt-12 border-t border-[#B48A3E]/20 bg-[#FAF6EC]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8 text-xs text-[#17191C]/65">
          <div className="flex items-center gap-2">
            <span className="font-display text-base font-bold text-[#065F46]">
              Qur&apos;aankayga
            </span>
            <span aria-hidden="true">·</span>
            <span>Qoraalka saxda ah ee Uthmani &amp; dhageysiga tooska ah</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#065F46] cursor-pointer"
            >
              Suuradaha
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('reciters')}
              className="hover:text-[#065F46] cursor-pointer"
            >
              Qaariga
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookmarks')}
              className="hover:text-[#065F46] cursor-pointer"
            >
              Keydka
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
      />
    </div>
  );
}
