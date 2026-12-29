import {
  AlertCircle,
  ArrowRight,
  Clock,
  CreditCard,
  MinusCircle,
  Sparkles,
  Ticket,
  Wallet,
} from 'lucide-react';
import {
  formatTaka,
  toLocalizedDigits,
  TRANSLATIONS,
  type Lang,
} from '../i18n/translations';
import type { AffordabilityInfo, TripCalculation } from '../utils/mrtLogic';

interface FareOutputCardProps {
  trip: TripCalculation;
  affordability: AffordabilityInfo;
  balance: number | null;
  lang: Lang;
  onDeductTrip: () => void;
  onJumpToWallet: () => void;
}

export function FareOutputCard({
  trip,
  affordability,
  balance,
  lang,
  onDeductTrip,
  onJumpToWallet,
}: FareOutputCardProps) {
  const t = TRANSLATIONS[lang];

  if (!trip.valid || !trip.from || !trip.to) {
    return (
      <section className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-6 text-center shadow-sm dark:border-amber-800/50 dark:bg-amber-950/25">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h3 className="text-base font-extrabold text-amber-950 dark:text-amber-200">
          {t.sameStationTitle}
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-amber-800/85 dark:text-amber-300/80">
          {t.sameStationDesc}
        </p>
        <button
          type="button"
          disabled
          className="mt-4 inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-300 px-5 py-2.5 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-500"
        >
          <MinusCircle className="h-4 w-4" />
          {t.deductTripBtn}
        </button>
      </section>
    );
  }

  const fromName = lang === 'bn' ? trip.from.nameBn : trip.from.nameEn;
  const toName = lang === 'bn' ? trip.to.nameBn : trip.to.nameEn;
  const stopLabel =
    trip.stopsCount === 1 ? t.stopSingular : t.stopsLabel;

  return (
    <section
      className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#131F1A]"
      aria-label="Fare calculation result"
    >
      {/* Route Summary Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/10 bg-[#007A4D] px-4 py-3 text-white sm:px-5">
        <div className="flex min-w-0 items-center gap-2 text-sm font-extrabold">
          <span className="truncate">{fromName}</span>
          <ArrowRight className="h-4 w-4 shrink-0 text-emerald-200" />
          <span className="truncate">{toName}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-emerald-50">
          <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5">
            <Clock className="h-3.5 w-3.5" />~
            {toLocalizedDigits(trip.estimatedMinutes, lang)} {t.minUnit}
          </span>
          <span className="tabular-nums rounded-full bg-white/15 px-2.5 py-0.5">
            {toLocalizedDigits(trip.stopsCount, lang)}
            {lang === 'bn' ? '' : ' '}
            {stopLabel}
          </span>
        </div>
      </div>

      {/* Fare Comparison Grid */}
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3">
          {/* Single-Journey Ticket */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-[#0D1612]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Ticket className="h-3.5 w-3.5" />
              <span className="truncate">{t.singleTicket}</span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-extrabold tracking-tight text-[#111A16] sm:text-4xl dark:text-white">
              {formatTaka(trip.singleFare, lang)}
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {t.singleTicketSub}
            </p>
          </div>

          {/* MRT / Rapid Pass (10% off) */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border-2 border-[#007A4D] bg-[#E6F3ED] p-3.5 dark:border-emerald-500 dark:bg-emerald-950/50">
            <div className="flex items-center justify-between gap-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#007A4D] dark:text-emerald-300">
                <CreditCard className="h-3.5 w-3.5" />
                <span className="truncate">{t.rapidPassFare}</span>
              </span>
              <span className="shrink-0 rounded-full bg-[#007A4D] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                −{toLocalizedDigits(10, lang)}%
              </span>
            </div>
            <div className="tabular-nums mt-2 text-3xl font-extrabold tracking-tight text-[#005938] sm:text-4xl dark:text-emerald-200">
              {formatTaka(trip.passFare, lang)}
            </div>
            <p className="mt-1 text-[11px] font-medium text-[#007A4D]/85 dark:text-emerald-300/80">
              {t.rapidPassSub}
            </p>
          </div>
        </div>

        {/* Savings Badge */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-xs dark:border-emerald-800/50 dark:bg-emerald-950/35">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#007A4D] dark:text-emerald-300">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>
              {t.savePerTrip}{' '}
              <span className="tabular-nums">
                {formatTaka(trip.savingsPerTrip, lang)}
              </span>
              {t.perTrip}
            </span>
          </span>
          <span className="tabular-nums font-semibold text-emerald-900/80 dark:text-emerald-200/85">
            {formatTaka(trip.monthlySavings, lang)}
            {t.perMonth}{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              ({t.monthlyBasis})
            </span>
          </span>
        </div>

        {/* Smart Affordability Check */}
        <div className="mt-3">
          {affordability.status === 'unset' && (
            <button
              type="button"
              onClick={onJumpToWallet}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-600 transition hover:border-[#007A4D]/50 hover:text-[#007A4D] dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-emerald-400/50 dark:hover:text-emerald-300"
            >
              <Wallet className="h-4 w-4 shrink-0" />
              <span>{t.setBalancePrompt}</span>
            </button>
          )}

          {affordability.status === 'ok' && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/45 dark:text-emerald-200">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#007A4D] text-[10px] font-extrabold text-white">
                ✓
              </span>
              <span>
                {t.tripsCoveredPrefix}{' '}
                <span className="tabular-nums text-sm underline decoration-emerald-400 underline-offset-2">
                  ~{toLocalizedDigits(affordability.tripsRemaining, lang)}
                </span>{' '}
                {affordability.tripsRemaining === 1
                  ? t.tripCoveredSingular
                  : t.tripsCoveredSuffix}
              </span>
            </div>
          )}

          {affordability.status === 'low' && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {t.lowBalancePrefix}{' '}
                <span className="tabular-nums text-sm underline decoration-red-400 underline-offset-2">
                  {formatTaka(affordability.shortfall, lang)}
                </span>{' '}
                {t.lowBalanceSuffix}
              </span>
            </div>
          )}
        </div>

        {/* Direction Note + Deduct Action */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {trip.direction === 'southbound'
              ? t.southboundLabel
              : t.northboundLabel}
          </span>
          <button
            type="button"
            onClick={balance === null ? onJumpToWallet : onDeductTrip}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#007A4D] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#007A4D]/25 transition hover:bg-[#006640] active:scale-[0.98]"
          >
            {balance === null ? (
              <>
                <Wallet className="h-4 w-4" />
                <span>{t.setBalance}</span>
              </>
            ) : (
              <>
                <MinusCircle className="h-4 w-4" />
                <span>
                  {t.deductTripBtn} ({formatTaka(trip.passFare, lang)})
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
