export type RevelationType = 'Meccan' | 'Medinan' | string;

export type AppTheme = 'light' | 'dark';

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: RevelationType;
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
}

export interface SurahDetailAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
}

export interface SurahDetailResponse {
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: RevelationType;
    numberOfAyahs: number;
    ayahs: SurahDetailAyah[];
  };
}

export interface Verse {
  number: number;
  globalNumber: number;
  text: string;
  juz: number;
  page: number;
  audioUrl: string | null;
}

export interface Reciter {
  edition: string;
  name: string;
  style?: string;
  provider?: string;
  imageUrl?: string | null;
}

export interface SurahAudioItem {
  ayahNumber: number;
  url?: string | null;
}

export interface HealthResponse {
  ok: boolean;
  service: string;
}

export interface SurahsResponse {
  count: number;
  surahs: Surah[];
}

export interface SurahVersesResponse {
  surah: SurahSummary;
  reciter: string;
  verses: Verse[];
}

export interface RecitersResponse {
  default: string;
  count?: number;
  reciters: Reciter[];
}

export interface SurahAudioResponse {
  surahNumber: number;
  reciter: string;
  audioUrls: SurahAudioItem[];
}

export interface BookmarkedAyah {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumber: number;
  globalNumber?: number;
  text: string;
  savedAt: string;
}

export interface FavoriteSurah {
  surahNumber: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: RevelationType;
  savedAt: string;
}

export interface LastReadPosition {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumber?: number;
  updatedAt: string;
}

export interface AyahSearchResult {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumber: number;
  globalNumber: number;
  text: string;
  audioUrl: string | null;
}
