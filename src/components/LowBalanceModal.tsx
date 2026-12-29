import { AlertTriangle, Plus, X } from 'lucide-react';
import { formatTaka, TRANSLATIONS, type Lang } from '../i18n/translations';

interface LowBalanceModalProps {
  open: boolean;
  balance: number;
  passFare: number;
  lang: Lang;
  onCancel: () => void;
  onQuickRecharge: (amount: number) => void;
  onConfirmDeduct: () => void;
}

export function LowBalanceModal({
  open,
  balance,
  passFare,
  lang,
  onCancel,
  onQuickRecharge,
  onConfirmDeduct,
}: LowBalanceModalProps) {
  if (!open) return null;
  const t = TRANSLATIONS[lang];
  const shortfall = passFare - balance;
  const afterDeduct = balance - passFare;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="low-bal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-red-200 bg-white p-5 shadow-xl dark:border-red-900/60 dark:bg-[#131F1A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3
              id="low-bal-title"
              className="text-base font-extrabold text-[#111A16] dark:text-white"
            >
              {t.lowBalModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.cancel}
            className="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {t.lowBalModalBody}
        </p>

        <div className="mt-4 space-y-1.5 rounded-xl bg-[#F6F8F7] p-3 text-xs dark:bg-[#0D1612]">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {t.currentBalLabel}
            </span>
            <span className="tabular-nums font-bold text-[#111A16] dark:text-white">
              {formatTaka(balance, lang)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {t.tripFareLabel}
            </span>
            <span className="tabular-nums font-bold text-[#111A16] dark:text-white">
              {formatTaka(passFare, lang)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 dark:border-white/10">
            <span className="font-semibold text-red-700 dark:text-red-400">
              {t.shortfallLabel}
            </span>
            <span className="tabular-nums font-extrabold text-red-700 dark:text-red-400">
              {formatTaka(shortfall, lang)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              {t.afterDeductLabel}
            </span>
            <span className="tabular-nums font-bold text-red-600 dark:text-red-400">
              {formatTaka(afterDeduct, lang)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onQuickRecharge(100)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#007A4D] py-2.5 text-sm font-bold text-white transition hover:bg-[#006640]"
          >
            <Plus className="h-4 w-4" />
            {t.quickRechargeBtn} {formatTaka(100, lang)}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={onConfirmDeduct}
              className="cursor-pointer rounded-xl bg-red-600 py-2 text-xs font-bold text-white transition hover:bg-red-700"
            >
              {t.deductAnyway}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
