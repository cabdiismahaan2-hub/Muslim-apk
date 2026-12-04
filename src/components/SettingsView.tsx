import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Globe,
  Headphones,
  Info,
  Loader2,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {
  clearQuranCache,
  fetchHealth,
  getApiBaseUrl,
  getQuranCacheStats,
} from '../services/quranApi';
import type { AppTheme, Reciter } from '../types/quran';
import { AppLogoMark } from './IslamicOrnaments';

interface SettingsViewProps {
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
  arabicFontStep: number;
  onChangeArabicFontStep: (step: number) => void;
  reciters: Reciter[];
  selectedReciter: string;
  onSelectReciter: (edition: string) => void;
  onOpenReciters: () => void;
  onAfterCacheClear: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onChangeTheme,
  arabicFontStep,
  onChangeArabicFontStep,
  reciters,
  selectedReciter,
  onSelectReciter,
  onOpenReciters,
  onAfterCacheClear,
}) => {
  const [healthStatus, setHealthStatus] = useState<
    'checking' | 'online' | 'offline'
  >('checking');
  const [healthService, setHealthService] = useState<string>('');
  const [healthError, setHealthError] = useState<string | null>(null);
  const [cacheStats, setCacheStats] = useState(() => getQuranCacheStats());
  const [cacheClearedMsg, setCacheClearedMsg] = useState<string | null>(null);

  const checkBackendHealth = useCallback(async (signal?: AbortSignal) => {
    setHealthStatus('checking');
    setHealthError(null);
    try {
      const res = await fetchHealth(signal);
      if (signal?.aborted) return;
      if (res && res.ok) {
        setHealthStatus('online');
        setHealthService(res.service || 'quran-api-backend');
      } else {
        setHealthStatus('offline');
        setHealthError('Server-ku wuxuu soo celiyay jawaab aan dhammaystirnayn.');
      }
    } catch (err) {
      if (
        signal?.aborted ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) return;
      setHealthStatus('offline');
      setHealthError(
        err instanceof Error
          ? err.message
          : 'Server-ka lama gaari karin hadda.'
      );
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkBackendHealth(controller.signal);
    return () => controller.abort();
  }, [checkBackendHealth]);

  const handleClearCache = () => {
    const removed = clearQuranCache();
    setCacheStats(getQuranCacheStats());
    setCacheClearedMsg(
      removed > 0
        ? `Waxaa la nadiifiyay ${removed} shay oo kayd ku-meel-gaar ah.`
        : 'Kayd ku-meel-gaar ah oo la nadiifiyo ma jiro.'
    );
    onAfterCacheClear();
    window.setTimeout(() => setCacheClearedMsg(null), 3500);
  };

  const previewFontClasses = [
    'text-[22px]',
    'text-[26px]',
    'text-[30px]',
    'text-[34px]',
    'text-[38px]',
  ];

  const fontStepLabels = ['Yar', 'Dhexdhexaad', 'Caadi', 'Weyn', 'Aad u Weyn'];

  const activeReciterName =
    reciters.find((r) => r.edition === selectedReciter)?.name ||
    'Mishary Rashid Alafasy';

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 space-y-8">
      <div className="space-y-2 border-b border-[#B48A3E]/20 dark:border-[#D4AF37]/20 pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
          Dejinta Barnaamijka
        </h1>
        <p className="text-sm sm:text-base text-[#17191C]/70 dark:text-[#F3EFE6]/70">
          Habee muuqaalka, cabbirka farta Carabiga, qaariga codka, iyo xiriirka
          adeegga Qur&apos;aanka.
        </p>
      </div>

      {/* 1. Theme (Light / Dark Mode) */}
      <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
            Muuqaalka &amp; Midabka
          </h2>
          <p className="text-xs sm:text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
            Dooro habka iftiinka ama habka madow ee habeenkii indhaha u roon.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
              theme === 'light'
                ? 'border-[#065F46] bg-[#065F46] text-white'
                : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#17191C] dark:text-[#F3EFE6]'
            }`}
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
            <span>Nuur (Light)</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'border-[#D4AF37] bg-[#1E3A8A] text-white'
                : 'border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] text-[#17191C] dark:text-[#F3EFE6]'
            }`}
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            <span>Madow (Dark)</span>
          </button>
        </div>
      </section>

      {/* 2. Arabic Text Size */}
      <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Cabbirka Farta Carabiga
            </h2>
            <p className="text-xs sm:text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
              Heerka hadda: {fontStepLabels[arabicFontStep] ?? 'Caadi'}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 bg-[#FBF8F1] dark:bg-[#0B1118] p-1">
            <button
              type="button"
              onClick={() =>
                onChangeArabicFontStep(Math.max(0, arabicFontStep - 1))
              }
              disabled={arabicFontStep === 0}
              aria-label="Yaree cabbirka farta"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#17191C] dark:text-[#F3EFE6] hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[84px] text-center text-xs font-semibold text-[#065F46] dark:text-[#34D399] tabular-nums">
              Heerka {arabicFontStep + 1} / 5
            </span>
            <button
              type="button"
              onClick={() =>
                onChangeArabicFontStep(Math.min(4, arabicFontStep + 1))
              }
              disabled={arabicFontStep === 4}
              aria-label="Weynee cabbirka farta"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#17191C] dark:text-[#F3EFE6] hover:bg-[#F3EDE0] dark:hover:bg-[#1E2936] disabled:opacity-35 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#B48A3E]/20 dark:border-[#D4AF37]/20 bg-[#FBF8F1] dark:bg-[#0B1118] p-4">
          <p
            dir="rtl"
            lang="ar"
            className={`font-quran ${
              previewFontClasses[arabicFontStep] ?? previewFontClasses[2]
            } leading-[2.2] text-right text-[#17191C] dark:text-[#F8F5EE]`}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
        </div>
      </section>

      {/* 3. Selected Reciter */}
      <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Qaariga Codka
            </h2>
            <p className="text-xs sm:text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65">
              Hadda waxaa dooran: {activeReciterName} ({selectedReciter})
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenReciters}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4C1D95] cursor-pointer"
          >
            <Headphones className="h-4 w-4" aria-hidden="true" />
            <span>Liiska Qaariyada</span>
          </button>
        </div>

        <select
          aria-label="Dooro qaariga"
          value={selectedReciter}
          onChange={(e) => onSelectReciter(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-[#B48A3E]/30 dark:border-[#D4AF37]/30 bg-[#FBF8F1] dark:bg-[#0B1118] px-3.5 py-2 text-sm text-[#17191C] dark:text-[#F3EFE6] focus:border-[#065F46] focus:outline-none cursor-pointer"
        >
          {reciters.length > 0 ? (
            reciters.map((r) => (
              <option key={r.edition} value={r.edition}>
                {r.name}
                {r.style ? ` · ${r.style}` : ''} ({r.edition})
              </option>
            ))
          ) : (
            <option value="ar.alafasy">
              Mishary Rashid Alafasy (ar.alafasy)
            </option>
          )}
        </select>
      </section>

      {/* 4. App Language & Backend Connection Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Luqadda Barnaamijka
            </h2>
          </div>
          <p className="text-sm font-semibold text-[#065F46] dark:text-[#34D399]">
            Af-Soomaali (Firfircoon)
          </p>
          <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
            Dhammaan badhamada, hagidda, iyo tilmaamaha waxay ku qoran yihiin
            Af-Soomaali; qoraalka Qur&apos;aankuna waa Carabi Uthmani sax ah
            (RTL).
          </p>
        </section>

        <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Xiriirka Server-ka
            </h2>
            <button
              type="button"
              onClick={() => void checkBackendHealth()}
              disabled={healthStatus === 'checking'}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#B48A3E]/25 dark:border-[#D4AF37]/25 px-3 py-1 text-xs font-semibold text-[#17191C] dark:text-[#F3EFE6] hover:border-[#065F46] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  healthStatus === 'checking' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>Hubi</span>
            </button>
          </div>

          {healthStatus === 'checking' && (
            <div className="flex items-center gap-2 text-sm text-[#0F766E] dark:text-[#2DD4BF]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Waxaa la hubinayaa xiriirka backend-ka...</span>
            </div>
          )}

          {healthStatus === 'online' && (
            <div className="flex items-center gap-2 text-sm font-semibold text-[#065F46] dark:text-[#34D399]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Xiriirku Waa Toos ({healthService})</span>
            </div>
          )}

          {healthStatus === 'offline' && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#BE185D] dark:text-[#F472B6]">
                <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Xiriirka Server-ka Ma Shaqeynayo</span>
              </div>
              {healthError && (
                <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
                  {healthError}
                </p>
              )}
            </div>
          )}

          <p className="truncate text-xs text-[#17191C]/55 dark:text-[#F3EFE6]/55">
            {getApiBaseUrl()}
          </p>
        </section>
      </div>

      {/* 5. Local Cache Management */}
      <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-white dark:bg-[#131B24] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
                Kaydka Ku-Meel-Gaarka ah (Cache)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#17191C]/65 dark:text-[#F3EFE6]/65 tabular-nums">
              Suuradaha qoraalkooda la kaydiyay:{' '}
              {cacheStats.cachedSurahVersesCount} suuradood · Codadka MP3 mar
              walba waa toos (Online-only).
            </p>
          </div>

          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#BE185D]/30 bg-[#BE185D]/10 px-4 py-2 text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-[#F472B6] hover:bg-[#BE185D] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Nadiifi Kaydka</span>
          </button>
        </div>

        {cacheClearedMsg && (
          <p className="text-xs font-medium text-[#065F46] dark:text-[#34D399]">
            {cacheClearedMsg}
          </p>
        )}
      </section>

      {/* 6. About Qur'aankayga */}
      <section className="rounded-2xl border border-[#B48A3E]/25 dark:border-[#D4AF37]/20 bg-gradient-to-br from-[#FAF6EC] to-[#F3EDE0] dark:from-[#101822] dark:to-[#131B24] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-3">
          <AppLogoMark className="h-10 w-10 shrink-0" />
          <div>
            <h2 className="font-display text-xl font-bold text-[#17191C] dark:text-[#F3EFE6]">
              Ku Saabsan Qur&apos;aankayga
            </h2>
            <p className="text-xs text-[#17191C]/65 dark:text-[#F3EFE6]/65">
              Barnaamijka Qur&apos;aanka Kariimka ah oo Af-Soomaali ah
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17191C]/75 dark:text-[#F3EFE6]/75 leading-relaxed">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B48A3E] dark:text-[#D4AF37]" aria-hidden="true" />
          <p>
            Qur&apos;aankayga wuxuu kuu sahlayaa akhriska qoraalka saxda ah ee
            Uthmani (114 suuradood), raadinta aayadaha, kaydsiga aayadaha iyo
            suuradaha aad jeceshahay, iyo dhageysiga qaariyada caanka ah adigoo
            si fudud ugu adeegsanaya Af-Soomaali.
          </p>
        </div>
      </section>
    </div>
  );
};
