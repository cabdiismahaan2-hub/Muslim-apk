const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

const SOMALI_SURAH_TRANSLATIONS: Record<number, string> = {
  1: 'Furitaanka',
  2: "Lo'da",
  3: 'Reer Cimraan',
  4: 'Haweenka',
  5: 'Miiska Cuntada',
  6: 'Xoolaha',
  7: 'Meelaha Sare',
  8: 'Qaniimada Dagaalka',
  9: 'Toobad-keenka',
  10: 'Nabi Yuunus',
  11: 'Nabi Huud',
  12: 'Nabi Yuusuf',
  13: 'Onkodka',
  14: 'Nabi Ibraahim',
  15: 'Xijr (Dhagaxaanta)',
  16: 'Shinnida',
  17: 'Socdaalkii Habeenka',
  18: 'Godka',
  19: 'Maryam',
  20: 'Dhaahaa',
  21: 'Nebiyada',
  22: 'Xajka',
  23: 'Mu’miniinta',
  24: 'Iftiinka',
  25: 'Kala-saarka Xaqa iyo Baadilka',
  26: 'Gabyaayaasha',
  27: 'Quraanshada',
  28: 'Qisooyinka',
  29: 'Caaro-caarada',
  30: 'Ruum',
  31: 'Luqmaan',
  32: 'Sujoodda',
  33: 'Xisbiyada Isbahaysiga',
  34: 'Saba',
  35: 'Abuuraha',
  36: 'Yaasiin',
  37: 'Kuwa Safka Ku Jira',
  38: 'Saad',
  39: 'Kooxaha',
  40: 'Dambi-dhaafaha',
  41: 'Si Cad Loo Faahfaahiyay',
  42: 'Wada-tashiga',
  43: 'Quruxda Dahabka',
  44: 'Qiiqa',
  45: 'Jilba-joogga',
  46: 'Carra-tuurka Dabaysha',
  47: 'Nabi Muxammad',
  48: 'Guusha Cad',
  49: 'Qolalka',
  50: 'Qaaf',
  51: 'Dabaylaha Firdhiya',
  52: 'Buurta Dhuur',
  53: 'Xiddigta',
  54: 'Dayaxa',
  55: 'Raxmaanka Naxariista Badan',
  56: 'Dhacdada Weyn (Qiyaamada)',
  57: 'Birta',
  58: 'Haweeneydii Doodday',
  59: 'Soo-ururinta',
  60: 'Tii La Imtixaamay',
  61: 'Safka',
  62: 'Jimcaha',
  63: 'Munaafiqiinta',
  64: 'Khasaaraha Is-dhaafsiga',
  65: 'Furriinka',
  66: 'Xaaraantimaynta',
  67: 'Boqortooyada',
  68: 'Qalinka',
  69: 'Xaqiiqada Lama Huraanka ah',
  70: 'Jaranjarooyinka Sare',
  71: 'Nabi Nuux',
  72: 'Jinniga',
  73: 'Kan Duubduuban',
  74: 'Kan Huwan',
  75: 'Qiyaamada',
  76: 'Aadanaha',
  77: 'Kuwa La Soo Diray',
  78: 'Warka Weyn',
  79: 'Kuwa Nafta Soo Jiida',
  80: 'Wuu Weji-duubtay',
  81: 'Duubista Qorraxda',
  82: 'Dillaaca',
  83: 'Kuwa Miisaanka Xada',
  84: 'Dillaacidda Samada',
  85: 'Xiddigaha Waaweyn',
  86: 'Xiddigta Habeenkii',
  87: 'Kan Ugu Sarreeya',
  88: 'Musiibada Daboolaysa',
  89: 'Waaberiga',
  90: 'Magaalada',
  91: 'Qorraxda',
  92: 'Habeenka',
  93: 'Barqada',
  94: 'Ballarinta Laabta',
  95: 'Tiinka',
  96: 'Xinjirta Dhiigga',
  97: 'Habeenka Qadriga',
  98: 'Caddeynta Cad',
  99: 'Dhul-gariirka',
  100: 'Fardaha Orda',
  101: 'Qaraxa Weyn',
  102: 'Tartanka Badinta',
  103: 'Waqtiga Casarka',
  104: 'Xanta iyo Cayda',
  105: 'Maroodiga',
  106: 'Qureysh',
  107: 'Caawimaadda Yar',
  108: 'Nimcada Badan (Kawsar)',
  109: 'Gaalada',
  110: 'Gargaarka Alle',
  111: 'Xadhigga Timirta',
  112: 'Khaalisnimada Tawxiidka',
  113: 'Waaberiga',
  114: 'Dadka',
};

/**
 * Returns the Somali translation of a Surah's name/title.
 */
export function getSomaliSurahTranslation(
  surahNumber: number,
  fallback = ''
): string {
  return SOMALI_SURAH_TRANSLATIONS[surahNumber] || fallback;
}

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
