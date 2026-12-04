import type { Reciter } from '../types/quran';

/**
 * Verified public-domain / Wikimedia Commons photographs mapped strictly
 * by backend reciter edition identifier.
 * Editions without a verified photograph intentionally return null so the UI
 * displays its fallback avatar rather than an unverified or placeholder portrait.
 */
const VERIFIED_RECITER_PHOTOS: Record<string, string> = {
  'ar.alafasy': '/src/assets/reciters/alafasy.jpg',
  'ar.yasser': '/src/assets/reciters/yasser.jpg',
  'ar.nasser': '/src/assets/reciters/nasser.jpg',
  'ar.abdulbasit': '/src/assets/reciters/abdulbasit.jpg',
  'ar.abdulbasitmujawwad': '/src/assets/reciters/abdulbasit.jpg',
  'ar.husary': '/src/assets/reciters/husary.jpg',
  'ar.minshawi': '/src/assets/reciters/minshawi.jpg',
  'ar.minshawimujawwad': '/src/assets/reciters/minshawi.jpg',
  'ar.sudais': '/src/assets/reciters/sudais.jpg',
  'ar.shuraim': '/src/assets/reciters/shuraim.png',
  'ar.ajamy': '/src/assets/reciters/ajamy.png',
  'ar.hudhaify': '/src/assets/reciters/hudhaify.jpg',
  'ar.muhammadayoub': '/src/assets/reciters/muhammadayoub.jpg',
};

export function getReciterPhotoUrl(
  reciterOrEdition: Pick<Reciter, 'edition' | 'imageUrl'> | string
): string | null {
  if (typeof reciterOrEdition === 'string') {
    return VERIFIED_RECITER_PHOTOS[reciterOrEdition] ?? null;
  }

  if (
    typeof reciterOrEdition.imageUrl === 'string' &&
    reciterOrEdition.imageUrl.trim().length > 0
  ) {
    return reciterOrEdition.imageUrl.trim();
  }

  return VERIFIED_RECITER_PHOTOS[reciterOrEdition.edition] ?? null;
}
