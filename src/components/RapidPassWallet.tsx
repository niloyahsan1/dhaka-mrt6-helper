import { useState, type RefObject } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Edit3,
  History,
  MinusCircle,
  Nfc,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { FARE_CONFIG } from '../config/mrtData';
import {
  formatRelativeTimestamp,
  formatTaka,
  toLocalizedDigits,
  TRANSLATIONS,
  type Lang,
} from '../i18n/translations';
import { getStationById, type TripCalculation } from '../utils/mrtLogic';
import type { WalletEntry } from '../utils/storage';

interface RapidPassWalletProps {
  balance: number | null;
  history: WalletEntry[];
  trip: TripCalculation;
  lang: Lang;
  sectionRef: RefObject<HTMLElement>;
  onSetBalance: (newBalance: number) => void;
  onRecharge: (amount: number) => void;
  onDeductTrip: () => void;
  onUndoLast: () => void;
  onClearHistory: () => void;
  onScanNfc: () => void;
  isScanningNfc: boolean;
}

export function RapidPassWallet({
  balance,
  history,
  trip,
  lang,
  sectionRef,
  onSetBalance,
  onRecharge,
  onDeductTrip,
  onUndoLast,
  onClearHistory,
  onScanNfc,
  isScanningNfc,
}: RapidPassWalletProps) {
  const t = TRANSLATIONS[lang];
  const [editingBalance, setEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState('');
  const [customRecharge, setCustomRecharge] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const isLowForTrip =
    balance !== null && trip.valid && balance < trip.passFare;

  function openEditBalance() {
    setBalanceInput(balance !== null ? String(balance) : '');
    setEditingBalance(true);
  }

  function submitBalance(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = balanceInput.replace(/[^0-9-]/g, '');
    const parsed = Number(cleaned);
    if (cleaned === '' || !Number.isFinite(parsed)) return;
    onSetBalance(Math.round(parsed));
    setEditingBalance(false);
  }

  function submitCustomRecharge(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customRecharge.replace(/[^0-9]/g, '');
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onRecharge(Math.round(parsed));
    setCustomRecharge('');
  }

  function renderEntryTitle(entry: WalletEntry) {
    if (entry.type === 'trip' && entry.fromId && entry.toId) {
      const f = getStationById(entry.fromId);
      const dest = getStationById(entry.toId);
      if (f && dest) {
        return `${lang === 'bn' ? f.nameBn : f.nameEn} → ${
          lang === 'bn' ? dest.nameBn : dest.nameEn
        }`;
      }
    }
    if (entry.type === 'recharge') return t.rechargeLabel;
    if (entry.type === 'nfc_sync') return t.nfcSyncLabel;
    return t.manualAdjustLabel;
  }

  return (
    <section
      ref={sectionRef}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#131F1A]"
      aria-label={t.walletTitle}
    >
      {/* Transit Card Balance Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#007A4D] via-[#006942] to-[#004E31] p-4 text-white sm:p-5">
        {/* Subtle decorative metro line arcs */}
        <div
          className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border-[14px] border-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-12 right-12 h-28 w-28 rounded-full border-[10px] border-white/5"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100/85">
              {t.walletTitle}
            </p>
            <p className="text-[11px] text-emerald-100/70">{t.walletSubtitle}</p>
          </div>

          {/* Scan Card (NFC) Button */}
          <button
            type="button"
            onClick={onScanNfc}
            disabled={isScanningNfc}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25 active:scale-95 disabled:opacity-60"
          >
            <Nfc className={`h-3.5 w-3.5 ${isScanningNfc ? 'animate-pulse' : ''}`} />
            <span>{t.scanNfcBtn}</span>
          </button>
        </div>

        {/* Balance Display / Inline Editor */}
        <div className="relative mt-5">
          {!editingBalance ? (
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="block text-[11px] font-medium text-emerald-100/80">
                  {t.currentBalance}
                </span>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span
                    className={`tabular-nums text-4xl font-extrabold tracking-tight ${
                      balance !== null && balance < 0
                        ? 'text-red-200'
                        : isLowForTrip
                          ? 'text-amber-200'
                          : 'text-white'
                    }`}
                  >
                    {balance === null ? '—' : formatTaka(balance, lang)}
                  </span>
                  {balance === null && (
                    <span className="text-xs font-medium text-emerald-100/75">
                      {t.notSet}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={openEditBalance}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#006640] shadow-xs transition hover:bg-emerald-50 active:scale-95"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{balance === null ? t.setBalance : t.editBalance}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={submitBalance} className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[140px] flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-extrabold text-[#007A4D]">
                  ৳
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  autoFocus
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  placeholder={t.balancePlaceholder}
                  aria-label={t.currentBalance}
                  className="tabular-nums w-full rounded-xl bg-white py-2.5 pl-8 pr-3 text-base font-extrabold text-[#111A16] placeholder:font-normal placeholder:text-slate-400 outline-none ring-2 ring-transparent focus:ring-emerald-300"
                />
              </div>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-200 px-3.5 py-2.5 text-xs font-extrabold text-[#004A2E] transition hover:bg-white"
              >
                <Check className="h-4 w-4" />
                {t.saveBalance}
              </button>
              <button
                type="button"
                onClick={() => setEditingBalance(false)}
                aria-label={t.cancel}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Wallet Actions */}
      <div className="space-y-4 p-4 sm:p-5">
        {/* One-Tap Deduct Trip */}
        <button
          type="button"
          onClick={balance === null ? openEditBalance : onDeductTrip}
          disabled={balance !== null && !trip.valid}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#007A4D] px-4 py-3 text-sm font-bold text-white shadow-sm shadow-[#007A4D]/20 transition hover:bg-[#006640] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
        >
          <MinusCircle className="h-4 w-4" />
          <span>
            {trip.valid
              ? `${t.deductTripBtn} — ${formatTaka(trip.passFare, lang)}`
              : t.deductTripBtn}
          </span>
        </button>

        {/* + Add Recharge Quick Chips */}
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            + {t.addRechargeTitle}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {FARE_CONFIG.quickRechargeChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onRecharge(chip)}
                className="tabular-nums flex cursor-pointer items-center justify-center gap-0.5 rounded-xl border border-emerald-200 bg-[#E6F3ED] py-2 text-xs font-extrabold text-[#007A4D] transition hover:bg-[#007A4D] hover:text-white active:scale-95 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-[#007A4D] dark:hover:text-white"
              >
                +{formatTaka(chip, lang)}
              </button>
            ))}
          </div>

          <form onSubmit={submitCustomRecharge} className="mt-2.5 flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={customRecharge}
              onChange={(e) => setCustomRecharge(e.target.value)}
              placeholder={t.customAmountPlaceholder}
              aria-label={t.customAmountPlaceholder}
              className="tabular-nums min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#F6F8F7] px-3 py-2 text-sm font-bold text-[#111A16] outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#007A4D] focus:bg-white dark:border-white/10 dark:bg-[#0D1612] dark:text-white dark:focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!customRecharge || Number(customRecharge) <= 0}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:border-[#007A4D]/40 hover:bg-[#E6F3ED] hover:text-[#007A4D] disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addBtn}
            </button>
          </form>
        </div>

        {/* Recent Trip & Recharge History */}
        <div className="border-t border-slate-100 pt-4 dark:border-white/10">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-[#007A4D] dark:text-emerald-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t.recentActivity}
              </h3>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                ({toLocalizedDigits(history.length, lang)}/
                {toLocalizedDigits(FARE_CONFIG.maxHistoryEntries, lang)})
              </span>
            </div>

            {history.length > 0 && !confirmClear && (
              <div className="flex items-center gap-1">
                {history[0].type !== 'set' && history[0].type !== 'nfc_sync' && (
                  <button
                    type="button"
                    onClick={onUndoLast}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t.undoLast}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-3 w-3" />
                  {t.clearLog}
                </button>
              </div>
            )}
          </div>

          {confirmClear && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs dark:border-red-900/60 dark:bg-red-950/40">
              <span className="font-semibold text-red-800 dark:text-red-200">
                {t.clearConfirm}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white hover:bg-red-700"
                >
                  {t.clearYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100 dark:bg-white/10 dark:text-slate-200"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}

          {history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              {t.noActivity}
            </div>
          ) : (
            <ul className="mrt-scroll max-h-[260px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200/80 bg-[#F9FBFA] dark:divide-white/5 dark:border-white/10 dark:bg-[#0D1612]">
              {history.map((entry) => {
                const isCredit = entry.type === 'recharge';
                const isTrip = entry.type === 'trip';

                return (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-2.5 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isCredit
                            ? 'bg-emerald-100 text-[#007A4D] dark:bg-emerald-950 dark:text-emerald-300'
                            : isTrip
                              ? 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : isTrip ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <Edit3 className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#111A16] dark:text-white">
                          {renderEntryTitle(entry)}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {formatRelativeTimestamp(entry.timestamp, lang)} •{' '}
                          {t.balAfter}:{' '}
                          <span className="tabular-nums font-semibold">
                            {formatTaka(entry.balanceAfter, lang)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`tabular-nums shrink-0 text-xs font-extrabold ${
                        isCredit
                          ? 'text-[#007A4D] dark:text-emerald-400'
                          : isTrip
                            ? 'text-slate-800 dark:text-slate-200'
                            : 'text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {entry.type === 'set' || entry.type === 'nfc_sync'
                        ? formatTaka(entry.balanceAfter, lang)
                        : `${entry.amount > 0 ? '+' : ''}${formatTaka(
                            entry.amount,
                            lang,
                          )}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
