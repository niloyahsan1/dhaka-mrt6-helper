import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  TrainFront,
} from 'lucide-react';
import {
  formatTime12h,
  toLocalizedDigits,
  TRANSLATIONS,
  type Lang,
} from '../i18n/translations';
import type { ServiceStatusInfo } from '../utils/mrtLogic';

interface LiveStatusBannerProps {
  statusInfo: ServiceStatusInfo;
  lang: Lang;
}

export function LiveStatusBanner({ statusInfo, lang }: LiveStatusBannerProps) {
  const t = TRANSLATIONS[lang];
  const [expanded, setExpanded] = useState(false);

  const badgeStyles = {
    running: {
      container:
        'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-950/40 dark:border-emerald-800/60',
      pill: 'bg-[#007A4D] text-white',
      dot: 'bg-emerald-300',
      label: t.statusRunning,
      ping: true,
    },
    peak: {
      container:
        'bg-teal-50 border-teal-200/80 dark:bg-teal-950/40 dark:border-teal-800/60',
      pill: 'bg-teal-700 text-white dark:bg-teal-600',
      dot: 'bg-teal-200',
      label: t.statusPeak,
      ping: true,
    },
    last_train_soon: {
      container:
        'bg-amber-50 border-amber-300 dark:bg-amber-950/45 dark:border-amber-700/70',
      pill: 'bg-amber-600 text-white',
      dot: 'bg-amber-200',
      label: t.statusLastTrainSoon,
      ping: true,
    },
    closed: {
      container:
        'bg-slate-100 border-slate-200 dark:bg-[#131D19] dark:border-white/10',
      pill: 'bg-slate-700 text-white dark:bg-slate-600',
      dot: 'bg-slate-300',
      label: t.statusClosed,
      ping: false,
    },
  }[statusInfo.status];

  const { activeSchedule } = statusInfo;

  let statusSubline = '';
  if (statusInfo.status === 'closed') {
    const dayLabel = statusInfo.nextFirstTrain.isTomorrow
      ? t.tomorrow
      : t.today;
    statusSubline = `${t.nextTrainPrefix} ${formatTime12h(
      statusInfo.nextFirstTrain.time,
      lang,
    )} (${dayLabel})`;
  } else if (statusInfo.status === 'last_train_soon') {
    if (statusInfo.closingDirectionNote === 'southbound_closing') {
      statusSubline = `${t.southboundClosingIn} ${toLocalizedDigits(
        statusInfo.minutesUntilSouthboundLast,
        lang,
      )} ${t.minUnit}`;
    } else if (statusInfo.closingDirectionNote === 'northbound_closing') {
      statusSubline = `${t.northboundClosingIn} ${toLocalizedDigits(
        statusInfo.minutesUntilNorthboundLast,
        lang,
      )} ${t.minUnit}`;
    } else if (statusInfo.closingDirectionNote === 'southbound_ended') {
      statusSubline = `${t.southboundEndedNote} ${toLocalizedDigits(
        statusInfo.minutesUntilNorthboundLast,
        lang,
      )} ${t.minUnit}`;
    } else {
      statusSubline = `${t.southboundClosingIn} ${toLocalizedDigits(
        statusInfo.minutesUntilSouthboundLast,
        lang,
      )} ${t.minUnit} • ${t.northboundClosingIn} ${toLocalizedDigits(
        statusInfo.minutesUntilNorthboundLast,
        lang,
      )} ${t.minUnit}`;
    }
  } else if (statusInfo.status === 'peak') {
    statusSubline = `${t.headwayLabel}: ${
      lang === 'bn'
        ? activeSchedule.headway.peakBn
        : activeSchedule.headway.peakEn
    }`;
  } else {
    statusSubline = `${t.headwayLabel}: ${
      lang === 'bn'
        ? activeSchedule.headway.offPeakBn
        : activeSchedule.headway.offPeakEn
    }`;
  }

  return (
    <section
      className={`overflow-hidden rounded-2xl border shadow-xs transition-colors ${badgeStyles.container}`}
      aria-label="Live service status and schedule"
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          {/* Live Pill */}
          <span
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${badgeStyles.pill}`}
          >
            <span className="relative flex h-2 w-2">
              {badgeStyles.ping && (
                <span
                  className={`status-ping absolute inline-flex h-full w-full rounded-full ${badgeStyles.dot}`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${badgeStyles.dot}`}
              />
            </span>
            {statusInfo.status === 'last_train_soon' && (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            <span>{badgeStyles.label}</span>
          </span>

          {/* Dhaka time & subline */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs sm:text-[13px]">
            <span className="tabular-nums inline-flex items-center gap-1 font-bold text-[#111A16] dark:text-white">
              <Clock className="h-3.5 w-3.5 text-[#007A4D] dark:text-emerald-400" />
              {formatTime12h(statusInfo.dhakaTime24, lang)}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                GMT+6
              </span>
            </span>
            <span className="text-slate-400 dark:text-slate-500">•</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {statusSubline}
            </span>
          </div>
        </div>

        {/* Toggle Schedule Button */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-emerald-950/10 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#007A4D]/40 hover:text-[#007A4D] dark:border-white/10 dark:bg-black/25 dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300"
        >
          <CalendarClock className="h-3.5 w-3.5" />
          <span>{expanded ? t.hideSchedule : t.viewSchedule}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Compact First/Last Summary (always visible when collapsed on larger viewports or crisp two-column grid) */}
      <div className="grid grid-cols-1 gap-2 border-t border-black/5 bg-white/55 px-4 py-2.5 sm:grid-cols-2 dark:border-white/10 dark:bg-black/20">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <TrainFront className="h-3.5 w-3.5 text-[#007A4D] dark:text-emerald-400" />
            {t.uttaraToMotijheel}
          </span>
          <span className="tabular-nums font-bold text-[#111A16] dark:text-white">
            {formatTime12h(activeSchedule.uttaraToMotijheel.first, lang)}
            <span className="mx-1 font-normal text-slate-400">–</span>
            {formatTime12h(activeSchedule.uttaraToMotijheel.last, lang)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <TrainFront className="h-3.5 w-3.5 text-[#007A4D] dark:text-emerald-400" />
            {t.motijheelToUttara}
          </span>
          <span className="tabular-nums font-bold text-[#111A16] dark:text-white">
            {formatTime12h(activeSchedule.motijheelToUttara.first, lang)}
            <span className="mx-1 font-normal text-slate-400">–</span>
            {formatTime12h(activeSchedule.motijheelToUttara.last, lang)}
          </span>
        </div>
      </div>

      {/* Expanded Timetable & Friday Note */}
      {expanded && (
        <div className="space-y-3 border-t border-black/5 bg-white/80 px-4 py-3.5 text-xs dark:border-white/10 dark:bg-[#0F1714]/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F3ED] px-2.5 py-0.5 font-bold text-[#007A4D] dark:bg-emerald-950/80 dark:text-emerald-300">
              {statusInfo.isFriday ? t.fridayBadge : t.regularBadge}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {t.scheduleEditHint}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-center dark:border-white/10 dark:bg-[#16231D]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.headwayPeak}
              </div>
              <div className="mt-0.5 font-bold text-[#007A4D] dark:text-emerald-300">
                {lang === 'bn'
                  ? activeSchedule.headway.peakBn
                  : activeSchedule.headway.peakEn}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-center dark:border-white/10 dark:bg-[#16231D]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.headwayOffPeak}
              </div>
              <div className="mt-0.5 font-bold text-[#111A16] dark:text-white">
                {lang === 'bn'
                  ? activeSchedule.headway.offPeakBn
                  : activeSchedule.headway.offPeakEn}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-center dark:border-white/10 dark:bg-[#16231D]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.headwayLate}
              </div>
              <div className="mt-0.5 font-bold text-slate-700 dark:text-slate-200">
                {lang === 'bn'
                  ? activeSchedule.headway.lateBn
                  : activeSchedule.headway.lateEn}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 p-2.5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p className="leading-relaxed">{t.fridayNote}</p>
          </div>
        </div>
      )}
    </section>
  );
}
