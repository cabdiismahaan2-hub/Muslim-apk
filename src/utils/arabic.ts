const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Formats a positive integer into Arabic-Indic digits for Ayah rosettes.
 */
export function toArabicIndicNumber(num: number): string {
  return String(num)
    .split('')
    .map((digit) => {
      const idx = Number(digit);
      return Number.isNaN(idx) ? digit : ARABIC_INDIC_DIGITS[idx];
    })
    .join('');
}

/**
 * Normalizes Arabic text strictly for search matching (never used to alter displayed Quran text).
 * Strips tashkeel/harakat and normalizes alef forms so users searching "الفاتحة" match "سُورَةُ ٱلْفَاتِحَةِ".
 */
export function normalizeArabicForSearch(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\u0640/g, '')
    .trim();
}

/**
 * Removes only an invisible leading UTF-8 BOM if returned by upstream JSON,
 * preserving every Arabic character and diacritic authentically.
 */
export function cleanBomOnly(text: string): string {
  return text.replace(/^\uFEFF/, '');
}

/**
 * Translates revelation type from API ("Meccan" / "Medinan") into Somali display label.
 */
export function formatRevelationSomali(revelationType: string): string {
  if (revelationType.toLowerCase() === 'meccan') return 'Makki';
  if (revelationType.toLowerCase() === 'medinan') return 'Madani';
  return revelationType;
}

/**
 * Formats seconds into mm:ss with zero padding.
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
