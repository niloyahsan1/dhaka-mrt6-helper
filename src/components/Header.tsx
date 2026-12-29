import { Moon, Sun, WifiOff } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import type { Theme } from '../utils/storage';

interface HeaderProps {
  lang: Lang;
  theme: Theme;
  isOnline: boolean;
  onToggleLang: (lang: Lang) => void;
  onToggleTheme: () => void;
}

export function Header({
  lang,
  theme,
  isOnline,
  onToggleLang,
  onToggleTheme,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-[#F6F8F7]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0B120F]/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007A4D] shadow-sm shadow-[#007A4D]/25 ring-1 ring-inset ring-white/15">
            <span className="text-sm font-extrabold tracking-tight text-white">
              M6
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-extrabold tracking-tight text-[#111A16] sm:text-lg dark:text-white">
                {t.appName}
              </h1>
              {!isOnline && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  <WifiOff className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.offlineBadge}</span>
                </span>
              )}
            </div>
            <p className="truncate text-[11px] font-medium text-emerald-900/65 sm:text-xs dark:text-emerald-100/60">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {/* EN | বাংলা toggle */}
          <div
            className="flex items-center rounded-full border border-emerald-950/10 bg-white p-0.5 shadow-xs dark:border-white/10 dark:bg-[#131F1A]"
            role="group"
            aria-label="Language toggle"
          >
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              aria-pressed={lang === 'en'}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                lang === 'en'
                  ? 'bg-[#007A4D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#007A4D] dark:text-slate-300 dark:hover:text-emerald-300'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`font-bn cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                lang === 'bn'
                  ? 'bg-[#007A4D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#007A4D] dark:text-slate-300 dark:hover:text-emerald-300'
              }`}
            >
              বাংলা
            </button>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
            title={theme === 'dark' ? t.switchToLight : t.switchToDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-emerald-950/10 bg-white text-slate-700 shadow-xs transition-colors hover:border-[#007A4D]/40 hover:text-[#007A4D] dark:border-white/10 dark:bg-[#131F1A] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
