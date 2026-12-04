import type {
  RecitersResponse,
  SurahAudioResponse,
  SurahsResponse,
  SurahVersesResponse,
} from '../types/quran';

const DEFAULT_API_BASE_URL = 'https://quran-api-production-51562e4f.up.railway.app';

export const DEFAULT_RECITER_EDITION = 'ar.alafasy';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  const base =
    typeof configured === 'string' && configured.trim().length > 0
      ? configured.trim()
      : DEFAULT_API_BASE_URL;
  return base.replace(/\/+$/, '');
}

export class QuranApiError extends Error {
  readonly status?: number;
  readonly endpoint: string;

  constructor(message: string, endpoint: string, status?: number) {
    super(message);
    this.name = 'QuranApiError';
    this.endpoint = endpoint;
    this.status = status;
  }
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (err) {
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
  } catch {
    throw new QuranApiError(
      'Xogta ka timid server-ka lama akhrin karin. Fadlan dib u isku day.',
      path,
      response.status
    );
  }
}

export async function fetchSurahs(signal?: AbortSignal): Promise<SurahsResponse> {
  return requestJson<SurahsResponse>('/api/surahs', signal);
}

export async function fetchReciters(signal?: AbortSignal): Promise<RecitersResponse> {
  return requestJson<RecitersResponse>('/api/reciters', signal);
}

export async function fetchSurahVerses(
  surahNumber: number,
  reciter: string = DEFAULT_RECITER_EDITION,
  signal?: AbortSignal
): Promise<SurahVersesResponse> {
  const query = new URLSearchParams({ reciter });
  return requestJson<SurahVersesResponse>(
    `/api/surahs/${surahNumber}/verses?${query.toString()}`,
    signal
  );
}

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
