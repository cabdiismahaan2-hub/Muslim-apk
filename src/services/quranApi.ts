import type {
  HealthResponse,
  RecitersResponse,
  SurahAudioResponse,
  SurahDetailResponse,
  SurahsResponse,
  SurahVersesResponse,
} from '../types/quran';

const DEFAULT_API_BASE_URL = 'https://quran-api-production-51562e4f.up.railway.app';
const REQUEST_TIMEOUT_MS = 15000;

export const DEFAULT_RECITER_EDITION = 'ar.alafasy';

const CACHE_PREFIX = 'quraankayga_cache_v2_';
const CACHE_SURAHS_KEY = `${CACHE_PREFIX}surahs`;
const CACHE_RECITERS_KEY = `${CACHE_PREFIX}reciters`;
const CACHE_VERSES_PREFIX = `${CACHE_PREFIX}verses_`;

interface CacheEntry<T> {
  savedAt: number;
  data: T;
}

function isValidRecitersResponse(value: unknown): value is RecitersResponse {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<RecitersResponse>;
  if (
    typeof candidate.default !== 'string' ||
    !candidate.default.trim() ||
    !Array.isArray(candidate.reciters) ||
    candidate.reciters.length === 0 ||
    (typeof candidate.count === 'number' &&
      candidate.count !== candidate.reciters.length)
  ) {
    return false;
  }

  const editions = new Set<string>();
  for (const reciter of candidate.reciters) {
    if (
      !reciter ||
      typeof reciter.edition !== 'string' ||
      !reciter.edition.trim() ||
      typeof reciter.name !== 'string' ||
      !reciter.name.trim() ||
      editions.has(reciter.edition)
    ) {
      return false;
    }
    editions.add(reciter.edition);
  }

  return editions.has(candidate.default);
}

function isValidSurahsResponse(value: unknown): value is SurahsResponse {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<SurahsResponse>;
  if (
    !Array.isArray(candidate.surahs) ||
    candidate.surahs.length !== 114 ||
    (typeof candidate.count === 'number' && candidate.count !== 114)
  ) {
    return false;
  }

  return candidate.surahs.every((surah, index) => {
    if (!surah || typeof surah !== 'object') return false;
    return (
      surah.number === index + 1 &&
      typeof surah.name === 'string' &&
      surah.name.trim().length > 0 &&
      typeof surah.englishName === 'string' &&
      surah.englishName.trim().length > 0 &&
      Number.isInteger(surah.numberOfAyahs) &&
      surah.numberOfAyahs > 0
    );
  });
}

function isValidSurahVersesResponse(
  value: unknown,
  expectedSurahNumber: number
): value is SurahVersesResponse {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<SurahVersesResponse>;
  if (
    !candidate.surah ||
    candidate.surah.number !== expectedSurahNumber ||
    !Number.isInteger(candidate.surah.numberOfAyahs) ||
    !Array.isArray(candidate.verses) ||
    candidate.verses.length !== candidate.surah.numberOfAyahs
  ) {
    return false;
  }

  return candidate.verses.every((verse, index) => {
    if (!verse || typeof verse !== 'object') return false;
    return (
      verse.number === index + 1 &&
      Number.isInteger(verse.globalNumber) &&
      verse.globalNumber > 0 &&
      typeof verse.text === 'string' &&
      verse.text.trim().length > 0
    );
  });
}

const SURAH_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days for immutable Quran text
const RECITER_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour so backend reciter updates show promptly

// Deduplicate concurrent identical GET requests
const inflightRequests = new Map<string, Promise<unknown>>();

export function getApiBaseUrl(): string {
  const configured =
    import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE;
  const base =
    typeof configured === 'string' && configured.trim().length > 0
      ? configured.trim()
      : DEFAULT_API_BASE_URL;
  return base.replace(/\/+$/, '');
}

export class QuranApiError extends Error {
  readonly status?: number;
  readonly endpoint: string;
  readonly isTimeout?: boolean;

  constructor(
    message: string,
    endpoint: string,
    status?: number,
    isTimeout = false
  ) {
    super(message);
    this.name = 'QuranApiError';
    this.endpoint = endpoint;
    this.status = status;
    this.isTimeout = isTimeout;
  }
}

function readCache<T>(key: string, ttlMs: number): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.savedAt !== 'number' || !parsed.data) {
      return null;
    }
    if (Date.now() - parsed.savedAt > ttlMs) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { savedAt: Date.now(), data };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getCachedSurahVersesSync(
  surahNumber: number,
  reciter: string = DEFAULT_RECITER_EDITION
): SurahVersesResponse | null {
  const cached = readCache<SurahVersesResponse>(
    `${CACHE_VERSES_PREFIX}${surahNumber}_${reciter}`,
    SURAH_CACHE_TTL_MS
  );
  return cached && isValidSurahVersesResponse(cached, surahNumber)
    ? cached
    : null;
}

export function getQuranCacheStats(): {
  cachedSurahVersesCount: number;
  hasSurahListCached: boolean;
  hasRecitersCached: boolean;
} {
  let cachedSurahVersesCount = 0;
  let hasSurahListCached = false;
  let hasRecitersCached = false;

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key === CACHE_SURAHS_KEY) hasSurahListCached = true;
      else if (key === CACHE_RECITERS_KEY) hasRecitersCached = true;
      else if (key.startsWith(CACHE_VERSES_PREFIX)) cachedSurahVersesCount += 1;
    }
  } catch {
    // Ignore storage access errors
  }

  return {
    cachedSurahVersesCount,
    hasSurahListCached,
    hasRecitersCached,
  };
}

export function clearQuranCache(): number {
  let removed = 0;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.startsWith(CACHE_PREFIX) ||
          key.startsWith('quraankayga_cache_v1_'))
      ) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
      removed += 1;
    }
  } catch {
    // Ignore storage errors
  }
  return removed;
}

async function requestJson<T>(
  path: string,
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;

  // Only requests without a caller-owned signal can safely share an in-flight request.
  const canDedupe = !signal;
  if (canDedupe && inflightRequests.has(url)) {
    return inflightRequests.get(url) as Promise<T>;
  }

  const run = (async () => {
    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    // Keep the timeout and external abort listener alive through response.json().
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      let response: Response;
      try {
        response = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
          signal: controller.signal,
        });
      } catch (err) {
        if (timedOut) {
          throw new QuranApiError(
            'Xiriirka server-ka wuu daahay (Timeout). Fadlan hubi internet-kaaga oo dib u isku day.',
            path,
            undefined,
            true
          );
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw err;
        }
        throw new QuranApiError(
          'Xiriirka shabakadda ayaa go’ay. Fadlan hubi internet-kaaga oo dib u isku day.',
          path
        );
      }

      if (!response.ok) {
        throw new QuranApiError(
          `Adeegga Qur'aanku wuu diiday codsiga (Khalad ${response.status}).`,
          path,
          response.status
        );
      }

      try {
        return (await response.json()) as T;
      } catch (err) {
        if (timedOut) {
          throw new QuranApiError(
            'Xiriirka server-ka wuu daahay (Timeout). Fadlan dib u isku day.',
            path,
            undefined,
            true
          );
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw err;
        }
        throw new QuranApiError(
          'Xogta ka timid server-ka lama akhrin karin. Fadlan dib u isku day.',
          path,
          response.status
        );
      }
    } finally {
      window.clearTimeout(timer);
      if (signal) {
        signal.removeEventListener('abort', onExternalAbort);
      }
    }
  })();

  if (canDedupe) {
    inflightRequests.set(url, run);
    // Attach both outcomes to avoid an unhandled rejection from finally().
    void run.then(
      () => inflightRequests.delete(url),
      () => inflightRequests.delete(url)
    );
  }

  return run;
}

export async function fetchHealth(
  signal?: AbortSignal
): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/health', signal, 8000);
}

export async function fetchSurahs(
  signal?: AbortSignal,
  options?: { forceRefresh?: boolean }
): Promise<SurahsResponse> {
  if (!options?.forceRefresh) {
    const cached = readCache<SurahsResponse>(
      CACHE_SURAHS_KEY,
      SURAH_CACHE_TTL_MS
    );
    if (cached && isValidSurahsResponse(cached)) {
      return cached;
    }
  }

  const data = await requestJson<SurahsResponse>('/api/surahs', signal);
  if (!isValidSurahsResponse(data)) {
    throw new QuranApiError(
      "Liiska Qur'aanka ee server-ka ma dhammaystirna ama qaabkiisu sax ma aha. Fadlan dib u isku day.",
      '/api/surahs'
    );
  }

  writeCache(CACHE_SURAHS_KEY, data);
  return data;
}

export async function fetchSurahDetail(
  surahNumber: number,
  signal?: AbortSignal
): Promise<SurahDetailResponse> {
  return requestJson<SurahDetailResponse>(`/api/surahs/${surahNumber}`, signal);
}

export async function fetchReciters(
  signal?: AbortSignal,
  options?: { forceRefresh?: boolean }
): Promise<RecitersResponse> {
  if (!options?.forceRefresh) {
    const cached = readCache<RecitersResponse>(
      CACHE_RECITERS_KEY,
      RECITER_CACHE_TTL_MS
    );
    if (cached && isValidRecitersResponse(cached)) {
      return cached;
    }
  }

  const data = await requestJson<RecitersResponse>('/api/reciters', signal);
  if (!isValidRecitersResponse(data)) {
    throw new QuranApiError(
      "Liiska qaariga ee server-ka ma dhammaystirna ama qaabkiisu sax ma aha. Fadlan dib u isku day.",
      '/api/reciters'
    );
  }

  writeCache(CACHE_RECITERS_KEY, data);
  return data;
}

export async function fetchSurahVerses(
  surahNumber: number,
  reciter: string = DEFAULT_RECITER_EDITION,
  signal?: AbortSignal,
  options?: { forceRefresh?: boolean }
): Promise<SurahVersesResponse> {
  const cacheKey = `${CACHE_VERSES_PREFIX}${surahNumber}_${reciter}`;
  if (!options?.forceRefresh) {
    const cached = readCache<SurahVersesResponse>(cacheKey, SURAH_CACHE_TTL_MS);
    if (cached && isValidSurahVersesResponse(cached, surahNumber)) {
      return cached;
    }
  }

  const query = new URLSearchParams({ reciter });
  const data = await requestJson<SurahVersesResponse>(
    `/api/surahs/${surahNumber}/verses?${query.toString()}`,
    signal
  );
  if (!isValidSurahVersesResponse(data, surahNumber)) {
    throw new QuranApiError(
      "Aayadaha suuradda lama soo celin si dhammaystiran ama kala horrayntoodu sax ma aha. Fadlan dib u isku day.",
      `/api/surahs/${surahNumber}/verses`
    );
  }

  writeCache(cacheKey, data);
  return data;
}

// Audio endpoints are ALWAYS online-only (never cached locally)
export async function fetchSurahAudio(
  surahNumber: number,
  reciter: string = DEFAULT_RECITER_EDITION,
  signal?: AbortSignal
): Promise<SurahAudioResponse> {
  const query = new URLSearchParams({ reciter });
  return requestJson<SurahAudioResponse>(
    `/api/surahs/${surahNumber}/audio?${query.toString()}`,
    signal
  );
}

export function getAyahAudioEndpoint(
  globalAyahNumber: number,
  reciter: string = DEFAULT_RECITER_EDITION
): string {
  const query = new URLSearchParams({ reciter });
  return `${getApiBaseUrl()}/api/ayah/${globalAyahNumber}/audio?${query.toString()}`;
}
