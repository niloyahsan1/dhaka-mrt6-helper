import { Code2, Nfc, Smartphone, X } from 'lucide-react';
import { TRANSLATIONS, type Lang } from '../i18n/translations';
import { isNativeNfcBridgeAvailable } from '../services/felicaNfc';

interface NfcInfoModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function NfcInfoModal({ open, lang, onClose }: NfcInfoModalProps) {
  if (!open) return null;
  const t = TRANSLATIONS[lang];
  const hasNative = isNativeNfcBridgeAvailable();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nfc-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-[#131F1A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F3ED] text-[#007A4D] dark:bg-emerald-950 dark:text-emerald-300">
              <Nfc className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="nfc-modal-title"
                className="text-base font-extrabold text-[#111A16] dark:text-white"
              >
                {t.nfcModalTitle}
              </h3>
              <span className="mt-0.5 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-white/10 dark:text-slate-300">
                {hasNative ? t.nfcModalBadgeNative : t.nfcModalBadge}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          <p className="font-semibold text-[#111A16] dark:text-white">
            {t.nfcModalBody}
          </p>
          <div className="flex items-start gap-2.5 rounded-xl bg-[#F6F8F7] p-3 text-xs text-slate-600 dark:bg-[#0D1612] dark:text-slate-300">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#007A4D] dark:text-emerald-400" />
            <p>{t.nfcModalSub}</p>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 p-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
            <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-bold text-slate-700 dark:text-slate-200">
                {t.nfcTechTitle}
              </p>
              <p className="mt-0.5 font-mono text-[10px] leading-relaxed">
                {t.nfcTechBody}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full cursor-pointer rounded-xl bg-[#007A4D] py-2.5 text-sm font-bold text-white transition hover:bg-[#006640]"
        >
          {t.gotIt}
        </button>
      </div>
    </div>
  );
}
