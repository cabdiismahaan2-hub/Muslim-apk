import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_RECITER_EDITION,
  fetchSurahAudio,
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

export function useQuranAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);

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

      const audio = ensureAudioElement();
      audio.pause();
      audio.src = item.url;
      audio.currentTime = 0;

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

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          // Ignore AbortError from rapid track switching
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            isBuffering: false,
            error:
              'Codka lama daari karin. Fadlan hubi xiriirka internet-ka oo dib u isku day.',
          }));
        });
      }
    },
    [ensureAudioElement]
  );

  useEffect(() => {
    const audio = ensureAudioElement();

    const handleTimeUpdate = () => {
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : prev.duration,
      }));
    };

    const handleLoadedMetadata = () => {
      setState((prev) => ({
        ...prev,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      }));
    };

    const handleWaiting = () => {
      setState((prev) => ({ ...prev, isBuffering: true }));
    };

    const handleCanPlay = () => {
      setState((prev) => ({ ...prev, isBuffering: false }));
    };

    const handlePlaying = () => {
      setState((prev) => ({
        ...prev,
        isPlaying: true,
        isBuffering: false,
        error: null,
      }));
    };

    const handlePause = () => {
      setState((prev) => ({ ...prev, isPlaying: false }));
    };

    const handleEnded = () => {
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
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: false,
        error: 'Codka aayaddan lama soo dejin karin. Riix dib u isku day.',
      }));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [ensureAudioElement, loadAndPlayAt]);

  useEffect(() => {
    return () => {
      fetchAbortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const togglePlayPause = useCallback(() => {
    const current = stateRef.current;
    if (!current.queue) return;
    const audio = ensureAudioElement();

    if (current.isPlaying) {
      audio.pause();
    } else if (current.error || !audio.src) {
      loadAndPlayAt(current.queue, current.currentIndex, current.playAllMode);
    } else {
      setState((prev) => ({ ...prev, isBuffering: true, error: null }));
      audio.play().catch(() => {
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
      const targetIdx = idx >= 0 ? idx : 0;

      // If clicking the exact same Ayah that is currently active, toggle play/pause
      if (
        current.queue &&
        current.queue.surahNumber === queue.surahNumber &&
        current.queue.reciterEdition === queue.reciterEdition &&
        current.currentIndex === targetIdx &&
        !current.error
      ) {
        setState((prev) => ({ ...prev, playAllMode: playAll || prev.playAllMode }));
        togglePlayPause();
        return;
      }

      loadAndPlayAt(queue, targetIdx, playAll);
    },
    [loadAndPlayAt, togglePlayPause]
  );

  const playSurahFromApi = useCallback(
    async (params: {
      surahNumber: number;
      surahEnglishName: string;
      surahArabicName: string;
      reciterEdition?: string;
      reciterName: string;
      startAyahNumber?: number;
    }) => {
      const reciter = params.reciterEdition || DEFAULT_RECITER_EDITION;
      fetchAbortRef.current?.abort();
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      setState((prev) => ({
        ...prev,
        isBuffering: true,
        error: null,
        queue: {
          surahNumber: params.surahNumber,
          surahEnglishName: params.surahEnglishName,
          surahArabicName: params.surahArabicName,
          reciterEdition: reciter,
          reciterName: params.reciterName,
          items: prev.queue?.surahNumber === params.surahNumber ? prev.queue.items : [],
        },
      }));

      try {
        const audioData = await fetchSurahAudio(
          params.surahNumber,
          reciter,
          controller.signal
        );
        if (controller.signal.aborted) return;

        if (!audioData.audioUrls || audioData.audioUrls.length === 0) {
          throw new QuranApiError(
            'Codka suuraddan lama helin.',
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

        const startIndex = params.startAyahNumber
          ? Math.max(
              0,
              audioData.audioUrls.findIndex(
                (i) => i.ayahNumber === params.startAyahNumber
              )
            )
          : 0;

        loadAndPlayAt(queue, startIndex, true);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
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
    if (!current.queue || current.queue.items.length === 0) return;
    loadAndPlayAt(current.queue, current.currentIndex, current.playAllMode);
  }, [loadAndPlayAt]);

  const closePlayer = useCallback(() => {
    fetchAbortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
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
    playSurahFromApi,
    playNext,
    playPrevious,
    seekTo,
    togglePlayAllMode,
    retryCurrentAudio,
    closePlayer,
  };
}
