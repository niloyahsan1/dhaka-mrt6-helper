import { Download } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';

interface FooterProps {
  lang: Lang;
  canInstall: boolean;
  onInstall: () => void;
}

export function Footer({ lang, canInstall, onInstall }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="mx-auto mt-6 max-w-5xl px-4 pb-8 pt-2 text-center sm:px-6">
      {canInstall && (
        <button
          type="button"
          onClick={onInstall}
          className="mb-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#007A4D]/30 bg-[#E6F3ED] px-4 py-1.5 text-xs font-bold text-[#007A4D] transition hover:bg-[#007A4D] hover:text-white dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-[#007A4D] dark:hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
          {t.installApp}
        </button>
      )}
      <p className="mx-auto max-w-xl text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {t.disclaimer}
      </p>
    </footer>
  );
}
