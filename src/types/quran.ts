export type RevelationType = 'Meccan' | 'Medinan' | string;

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

export interface Verse {
  number: number;
  globalNumber: number;
  text: string;
  juz: number;
  page: number;
  audioUrl: string;
}

export interface Reciter {
  edition: string;
  name: string;
}

export interface SurahAudioItem {
  ayahNumber: number;
  url: string;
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
  text: string;
  savedAt: string;
}

export interface LastReadPosition {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumber?: number;
  updatedAt: string;
}
