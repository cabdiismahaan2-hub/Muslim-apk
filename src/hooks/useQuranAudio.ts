import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_RECITER_EDITION,
  fetchSurahAudio,
  getAyahAudioEndpoint,
  QuranApiError,
} from '../services/quranApi';
import type { SurahAudioItem } from '../types/quran';

export interface AudioTrackQueue {
  surahNumber: number;
  surahEnglishName: string;
  surahArabicName: string;
  reciterEdition: string;
  reciterName: string;
  items: SurahAudioItem[];
}

export interface AudioPlayerState {
  queue: AudioTrackQueue | null;
  currentIndex: number;
  isPlaying: boolean;
  isBuffering: boolean;
  playAllMode: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
}

function isValidAudioUrl(url?: string | null): url is string {
  return typeof url === 'string' && url.trim().length > 0;
}

export function useQuranAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const playbackRequestIdRef = useRef(0);
  const activeAudioUrlRef = useRef<string | null>(null);

  const [state, setState] = useState<AudioPlayerState>({
    queue: null,
    currentIndex: 0,
    isPlaying: false,
    isBuffering: false,
    playAllMode: true,
    currentTime: 0,
    duration: 0,
    error: null,
  });

  // Keep latest state in ref for event handlers
  const stateRef = useRef(state);
  stateRef.current = state;

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'auto';
    }
    return audioRef.current;
  }, []);

  const loadAndPlayAt = useCallback(
    (queue: AudioTrackQueue, index: number, playAll: boolean) => {
      const item = queue.items[index];
      if (!item) return;

      const requestId = ++playbackRequestIdRef.current;
      const audio = ensureAudioElement();
      audio.pause();

      if (!isValidAudioUrl(item.url)) {
        activeAudioUrlRef.current = null;
        audio.removeAttribute('src');
        audio.load();
        setState({
          queue,
          currentIndex: index,
          isPlaying: false,
          isBuffering: false,
          playAllMode: playAll,
          currentTime: 0,
          duration: 0,
          error: `Codka qaariga (${queue.reciterName}) hadda lagama heli karo server-ka. Fadlan dooro qaari kale.`,
        });
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        activeAudioUrlRef.current = null;
        audio.removeAttribute('src');
        audio.load();
        setState({
          queue,
          currentIndex: index,
          isPlaying: false,
          isBuffering: false,
          playAllMode: playAll,
          currentTime: 0,
          duration: 0,
          error:
            'Dhageysiga codku wuxuu u baahan yahay internet. Fadlan ku xir internet-ka.',
        });
        return;
      }

      activeAudioUrlRef.current = item.url;
      audio.src = item.url;
      audio.load();

      setState({
        queue,
        currentIndex: index,
        isPlaying: true,
        isBuffering: true,
        playAllMode: playAll,
        currentTime: 0,
        duration: 0,
        error: null,
      });

      audio.play().catch((err) => {
        // A delayed rejection from an older track must not stop the new one.
        if (requestId !== playbackRequestIdRef.current) return;

        if (err instanceof DOMException && err.name === 'AbortError') {
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            isBuffering: false,
          }));
          return;
        }

        setState((prev) => ({
          ...prev,
          isPlaying: false,
          isBuffering: false,
          error:
            'Codka lama daari karin. Fadlan hubi xiriirka internet-ka ama dooro qaari kale.',
        }));
      });
    },
    [ensureAudioElement]
  );

  useEffect(() => {
    const audio = ensureAudioElement();
    const isCurrentSource = () => {
      const source = audio.getAttribute('src');
      return Boolean(source && source === activeAudioUrlRef.current);
    };

    const handleTimeUpdate = () => {
      if (!isCurrentSource()) return;
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : prev.duration,
      }));
    };

    const handleLoadedMetadata = () => {
      if (!isCurrentSource()) return;
      setState((prev) => ({
        ...prev,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      }));
    };

    const handleWaiting = () => {
      if (!isCurrentSource()) return;
      setState((prev) => ({ ...prev, isBuffering: true }));
    };

    const handleCanPlay = () => {
      if (!isCurrentSource()) return;
      setState((prev) => ({ ...prev, isBuffering: false }));
    };

    const handlePlaying = () => {
      if (!isCurrentSource()) return;
      setState((prev) => ({
        ...prev,
        isPlaying: true,
        isBuffering: false,
        error: null,
      }));
    };

    // Pause state is updated by the user action itself. A delayed pause event
    // from the previous audio source must not pause the newly selected ayah.
    const handleEnded = () => {
      if (!isCurrentSource() || !audio.ended) return;
      const current = stateRef.current;
      if (
        current.playAllMode &&
        current.queue &&
        current.currentIndex + 1 < current.queue.items.length
      ) {
        loadAndPlayAt(current.queue, current.currentIndex + 1, true);
      } else {
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          currentTime: 0,
        }));
      }
    };

    const handleError = () => {
      // Ignore media errors from a source that is no longer active.
      const currentSource = audio.getAttribute('src');
      if (!currentSource || currentSource !== activeAudioUrlRef.current) return;
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: false,
        error:
          'Codka aayaddan lama soo dejin karin. Riix dib u isku day ama dooro qaari kale.',
      }));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [ensureAudioElement, loadAndPlayAt]);

  useEffect(() => {
    return () => {
      playbackRequestIdRef.current += 1;
      activeAudioUrlRef.current = null;
      fetchAbortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };
  }, []);

  const togglePlayPause = useCallback(() => {
    const current = stateRef.current;
    if (!current.queue) return;
    const audio = ensureAudioElement();

    if (current.isPlaying) {
      audio.pause();
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: false,
      }));
    } else if (current.error || !audio.getAttribute('src')) {
      loadAndPlayAt(current.queue, current.currentIndex, current.playAllMode);
    } else {
      setState((prev) => ({ ...prev, isBuffering: true, error: null }));
      const requestId = playbackRequestIdRef.current;
      const activeUrl = activeAudioUrlRef.current;
      audio.play().catch(() => {
        if (
          requestId !== playbackRequestIdRef.current ||
          activeUrl !== activeAudioUrlRef.current
        ) {
          return;
        }
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          isBuffering: false,
          error: 'Codka lama sii wadi karin. Fadlan dib u isku day.',
        }));
      });
    }
  }, [ensureAudioElement, loadAndPlayAt]);

  const playAyahFromQueue = useCallback(
    (queue: AudioTrackQueue, ayahNumber: number, playAll = false) => {
      const current = stateRef.current;
      const idx = queue.items.findIndex((i) => i.ayahNumber === ayahNumber);

      // Never fall back to index 0: that could play the wrong Quran ayah.
      if (idx < 0) {
        fetchAbortRef.current?.abort();
        fetchAbortRef.current = null;
        playbackRequestIdRef.current += 1;
        activeAudioUrlRef.current = null;
        const audio = ensureAudioElement();
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        setState((prev) => ({
          ...prev,
          queue,
          currentIndex: 0,
          isPlaying: false,
          isBuffering: false,
          playAllMode: playAll,
          currentTime: 0,
          duration: 0,
          error: `Aayadda ${ayahNumber} lagama helin liiska codka suuraddan. Fadlan dib u soo dejiso suuradda.`,
        }));
        return;
      }

      // If clicking the exact same Ayah that is currently active, toggle play/pause.
      if (
        current.queue &&
        current.queue.surahNumber === queue.surahNumber &&
        current.queue.reciterEdition === queue.reciterEdition &&
        current.currentIndex === idx &&
        isValidAudioUrl(current.queue.items[current.currentIndex]?.url) &&
        activeAudioUrlRef.current === current.queue.items[current.currentIndex]?.url &&
        !current.error
      ) {
        setState((prev) => ({ ...prev, playAllMode: playAll || prev.playAllMode }));
        togglePlayPause();
        return;
      }

      fetchAbortRef.current?.abort();
      fetchAbortRef.current = null;
      loadAndPlayAt(queue, idx, playAll);
    },
    [ensureAudioElement, loadAndPlayAt, togglePlayPause]
  );

  const playSingleAyahViaEndpoint = useCallback(
    (params: {
      surahNumber: number;
      surahEnglishName: string;
      surahArabicName: string;
      ayahNumber: number;
      globalNumber: number;
      reciterEdition?: string;
      reciterName: string;
      audioUrl?: string | null;
    }) => {
      const reciter = params.reciterEdition || DEFAULT_RECITER_EDITION;
      fetchAbortRef.current?.abort();
      fetchAbortRef.current = null;
      // When the verses response has no direct audio URL, use the backend's
      // validated per-ayah endpoint instead of silently disabling playback.
      const url = isValidAudioUrl(params.audioUrl)
        ? params.audioUrl
        : getAyahAudioEndpoint(params.globalNumber, reciter);
      const queue: AudioTrackQueue = {
        surahNumber: params.surahNumber,
        surahEnglishName: params.surahEnglishName,
        surahArabicName: params.surahArabicName,
        reciterEdition: reciter,
        reciterName: params.reciterName,
        items: [{ ayahNumber: params.ayahNumber, url }],
      };
      loadAndPlayAt(queue, 0, false);
    },
    [loadAndPlayAt]
  );

  const playSurahFromApi = useCallback(
    async (params: {
      surahNumber: number;
      surahEnglishName: string;
      surahArabicName: string;
      reciterEdition?: string;
      reciterName: string;
      startAyahNumber?: number;
      playAll?: boolean;
    }) => {
      const reciter = params.reciterEdition || DEFAULT_RECITER_EDITION;
      const shouldPlayAll = params.playAll ?? true;
      fetchAbortRef.current?.abort();
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      // Invalidate pending play() promises and silence the previous source
      // while the new reciter/surah audio list is being fetched.
      playbackRequestIdRef.current += 1;
      activeAudioUrlRef.current = null;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }

      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: true,
        error: null,
        queue: {
          surahNumber: params.surahNumber,
          surahEnglishName: params.surahEnglishName,
          surahArabicName: params.surahArabicName,
          reciterEdition: reciter,
          reciterName: params.reciterName,
          items:
            prev.queue?.surahNumber === params.surahNumber &&
            prev.queue?.reciterEdition === reciter
              ? prev.queue.items
              : [],
        },
      }));

      try {
        const audioData = await fetchSurahAudio(
          params.surahNumber,
          reciter,
          controller.signal
        );
        if (controller.signal.aborted) return;
        if (fetchAbortRef.current === controller) {
          fetchAbortRef.current = null;
        }

        if (!audioData.audioUrls || audioData.audioUrls.length === 0) {
          throw new QuranApiError(
            'Codka suuraddan lama helin.',
            `/api/surahs/${params.surahNumber}/audio`
          );
        }

        const hasAnyPlayableUrl = audioData.audioUrls.some((item) =>
          isValidAudioUrl(item.url)
        );
        if (!hasAnyPlayableUrl) {
          throw new QuranApiError(
            `Codka qaariga (${params.reciterName}) hadda lagama heli karo server-ka. Fadlan dooro qaari kale.`,
            `/api/surahs/${params.surahNumber}/audio`
          );
        }

        const queue: AudioTrackQueue = {
          surahNumber: params.surahNumber,
          surahEnglishName: params.surahEnglishName,
          surahArabicName: params.surahArabicName,
          reciterEdition: reciter,
          reciterName: params.reciterName,
          items: audioData.audioUrls,
        };

        const foundIdx = params.startAyahNumber
          ? audioData.audioUrls.findIndex(
              (i) => i.ayahNumber === params.startAyahNumber
            )
          : 0;
        if (params.startAyahNumber && foundIdx < 0) {
          throw new QuranApiError(
            `Codka aayadda ${params.startAyahNumber} lagama helin suuraddan.`,
            `/api/surahs/${params.surahNumber}/audio`
          );
        }

        loadAndPlayAt(queue, foundIdx >= 0 ? foundIdx : 0, shouldPlayAll);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (fetchAbortRef.current === controller) {
          fetchAbortRef.current = null;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Khalad ayaa dhacay soo dejinta codka.';
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          isBuffering: false,
          error: message,
        }));
      }
    },
    [loadAndPlayAt]
  );

  // Immediately updates the active audio player when user changes reciter
  const switchReciterOnActiveQueue = useCallback(
    async (newReciterEdition: string, newReciterName: string) => {
      const current = stateRef.current;
      if (!current.queue) return;
      if (current.queue.reciterEdition === newReciterEdition) return;

      const currentAyah =
        current.queue.items[current.currentIndex]?.ayahNumber ?? 1;

      await playSurahFromApi({
        surahNumber: current.queue.surahNumber,
        surahEnglishName: current.queue.surahEnglishName,
        surahArabicName: current.queue.surahArabicName,
        reciterEdition: newReciterEdition,
        reciterName: newReciterName,
        startAyahNumber: currentAyah,
        playAll: current.playAllMode,
      });
    },
    [playSurahFromApi]
  );

  const playNext = useCallback(() => {
    const current = stateRef.current;
    if (!current.queue) return;
    if (current.currentIndex + 1 < current.queue.items.length) {
      loadAndPlayAt(current.queue, current.currentIndex + 1, current.playAllMode);
    }
  }, [loadAndPlayAt]);

  const playPrevious = useCallback(() => {
    const current = stateRef.current;
    if (!current.queue) return;
    if (current.currentIndex > 0) {
      loadAndPlayAt(current.queue, current.currentIndex - 1, current.playAllMode);
    }
  }, [loadAndPlayAt]);

  const seekTo = useCallback(
    (timeInSeconds: number) => {
      const audio = ensureAudioElement();
      if (Number.isFinite(timeInSeconds) && timeInSeconds >= 0) {
        audio.currentTime = timeInSeconds;
        setState((prev) => ({ ...prev, currentTime: timeInSeconds }));
      }
    },
    [ensureAudioElement]
  );

  const togglePlayAllMode = useCallback(() => {
    setState((prev) => ({ ...prev, playAllMode: !prev.playAllMode }));
  }, []);

  const retryCurrentAudio = useCallback(() => {
    const current = stateRef.current;
    if (!current.queue) return;
    if (
      current.queue.items.length === 0 ||
      !isValidAudioUrl(current.queue.items[current.currentIndex]?.url)
    ) {
      void playSurahFromApi({
        surahNumber: current.queue.surahNumber,
        surahEnglishName: current.queue.surahEnglishName,
        surahArabicName: current.queue.surahArabicName,
        reciterEdition: current.queue.reciterEdition,
        reciterName: current.queue.reciterName,
        startAyahNumber:
          current.queue.items[current.currentIndex]?.ayahNumber ?? 1,
        playAll: current.playAllMode,
      });
      return;
    }
    loadAndPlayAt(current.queue, current.currentIndex, current.playAllMode);
  }, [loadAndPlayAt, playSurahFromApi]);

  const closePlayer = useCallback(() => {
    playbackRequestIdRef.current += 1;
    activeAudioUrlRef.current = null;
    fetchAbortRef.current?.abort();
    fetchAbortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    setState({
      queue: null,
      currentIndex: 0,
      isPlaying: false,
      isBuffering: false,
      playAllMode: true,
      currentTime: 0,
      duration: 0,
      error: null,
    });
  }, []);

  const activeItem =
    state.queue && state.queue.items[state.currentIndex]
      ? state.queue.items[state.currentIndex]
      : null;

  return {
    state,
    activeItem,
    togglePlayPause,
    playAyahFromQueue,
    playSingleAyahViaEndpoint,
    playSurahFromApi,
    switchReciterOnActiveQueue,
    playNext,
    playPrevious,
    seekTo,
    togglePlayAllMode,
    retryCurrentAudio,
    closePlayer,
  };
}
