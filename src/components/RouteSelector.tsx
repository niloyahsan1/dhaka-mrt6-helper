import { useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronUp, Map, Star } from 'lucide-react';
import { OPERATIONAL_STATIONS, STATIONS } from '../config/mrtData';
import { toLocalizedDigits, TRANSLATIONS, type Lang } from '../i18n/translations';
import { getStationById } from '../utils/mrtLogic';
import type { RoutePair } from '../utils/storage';

interface RouteSelectorProps {
  fromId: string;
  toId: string;
  favoriteRoute: RoutePair | null;
  lang: Lang;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
  onSwap: () => void;
  onSaveFavorite: () => void;
  onApplyFavorite: () => void;
}

export function RouteSelector({
  fromId,
  toId,
  favoriteRoute,
  lang,
  onChangeFrom,
  onChangeTo,
  onSwap,
  onSaveFavorite,
  onApplyFavorite,
}: RouteSelectorProps) {
  const t = TRANSLATIONS[lang];
  const [showLinePicker, setShowLinePicker] = useState(true);
  const [pickTarget, setPickTarget] = useState<'from' | 'to'>('from');

  const isSameStation = fromId === toId;
  const fromStation = getStationById(fromId);
  const toStation = getStationById(toId);

  const isCurrentFavorite =
    favoriteRoute !== null &&
    ((favoriteRoute.fromId === fromId && favoriteRoute.toId === toId) ||
      (favoriteRoute.fromId === toId && favoriteRoute.toId === fromId));

  const favFrom = favoriteRoute ? getStationById(favoriteRoute.fromId) : undefined;
  const favTo = favoriteRoute ? getStationById(favoriteRoute.toId) : undefined;

  const minIdx =
    fromStation && toStation
      ? Math.min(fromStation.index, toStation.index)
      : -1;
  const maxIdx =
    fromStation && toStation
      ? Math.max(fromStation.index, toStation.index)
      : -1;

  function handleNodeTap(stationId: string) {
    if (pickTarget === 'from') {
      onChangeFrom(stationId);
      setPickTarget('to');
    } else {
      onChangeTo(stationId);
      setPickTarget('from');
    }
  }

  return (
    <section
      className="rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#131F1A]"
      aria-label={t.routeTitle}
    >
      {/* Header + Favorite Commute Shortcut */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-900/70 dark:text-emerald-300/80">
          {t.routeTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-1.5">
          {favFrom && favTo && !isCurrentFavorite && (
            <button
              type="button"
              onClick={onApplyFavorite}
              title={t.applyFavorite}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
            >
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              <span className="max-w-[165px] truncate">
                {lang === 'bn' ? favFrom.nameBn : favFrom.nameEn} ↔{' '}
                {lang === 'bn' ? favTo.nameBn : favTo.nameEn}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onSaveFavorite}
            disabled={isSameStation}
            title={isCurrentFavorite ? t.favoriteSaved : t.saveFavorite}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
              isCurrentFavorite
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 hover:text-amber-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-amber-600 dark:hover:text-amber-300'
            }`}
          >
            <Star
              className={`h-3 w-3 ${
                isCurrentFavorite ? 'fill-amber-500 text-amber-500' : ''
              }`}
            />
            <span>{isCurrentFavorite ? t.favoriteSaved : t.saveFavorite}</span>
          </button>
        </div>
      </div>

      {/* Quick Dropdowns + Swap Button */}
      <div className="relative flex items-center gap-2.5">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          {/* From */}
          <label className="group relative flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F6F8F7] px-3 py-2.5 transition focus-within:border-[#007A4D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#007A4D]/15 dark:border-white/10 dark:bg-[#0D1612] dark:focus-within:border-emerald-500 dark:focus-within:bg-[#101B16]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#007A4D] ring-4 ring-[#007A4D]/15">
              <span className="h-2 w-2 rounded-full bg-white" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.fromLabel}
              </span>
              <select
                value={fromId}
                onChange={(e) => onChangeFrom(e.target.value)}
                aria-label={t.fromLabel}
                className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-sm font-bold text-[#111A16] outline-none sm:text-[15px] dark:text-white"
              >
                {OPERATIONAL_STATIONS.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                    className="bg-white text-[#111A16] dark:bg-[#131F1A] dark:text-white"
                  >
                    {lang === 'bn'
                      ? `${s.nameBn} (${s.nameEn})`
                      : `${s.nameEn} (${s.code})`}
                  </option>
                ))}
              </select>
            </div>
            <ChevronDown className="pointer-events-none h-4 w-4 shrink-0 text-slate-400" />
          </label>

          {/* To */}
          <label className="group relative flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F6F8F7] px-3 py-2.5 transition focus-within:border-[#007A4D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#007A4D]/15 dark:border-white/10 dark:bg-[#0D1612] dark:focus-within:border-emerald-500 dark:focus-within:bg-[#101B16]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#D92D20] bg-white ring-4 ring-[#D92D20]/10 dark:bg-[#131F1A]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D92D20]" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.toLabel}
              </span>
              <select
                value={toId}
                onChange={(e) => onChangeTo(e.target.value)}
                aria-label={t.toLabel}
                className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-sm font-bold text-[#111A16] outline-none sm:text-[15px] dark:text-white"
              >
                {OPERATIONAL_STATIONS.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                    className="bg-white text-[#111A16] dark:bg-[#131F1A] dark:text-white"
                  >
                    {lang === 'bn'
                      ? `${s.nameBn} (${s.nameEn})`
                      : `${s.nameEn} (${s.code})`}
                  </option>
                ))}
              </select>
            </div>
            <ChevronDown className="pointer-events-none h-4 w-4 shrink-0 text-slate-400" />
          </label>
        </div>

        {/* One-tap Swap Button */}
        <button
          type="button"
          onClick={onSwap}
          disabled={isSameStation}
          aria-label={t.swapStations}
          title={t.swapStations}
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#007A4D]/25 bg-[#E6F3ED] text-[#007A4D] shadow-sm transition hover:scale-105 hover:bg-[#007A4D] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-[#E6F3ED] disabled:hover:text-[#007A4D] dark:border-emerald-500/30 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-[#007A4D] dark:hover:text-white"
        >
          <ArrowUpDown className="h-5 w-5" />
        </button>
      </div>

      {/* Interactive Vertical MRT-6 Line Picker Toggle */}
      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowLinePicker((p) => !p)}
            aria-expanded={showLinePicker}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-[#007A4D] transition hover:bg-[#E6F3ED] dark:text-emerald-300 dark:hover:bg-emerald-950/60"
          >
            <Map className="h-3.5 w-3.5" />
            <span>{showLinePicker ? t.linePickerHide : t.linePickerShow}</span>
            {showLinePicker ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showLinePicker && (
            <div
              className="flex items-center rounded-full bg-slate-100 p-0.5 dark:bg-white/5"
              role="group"
              aria-label="Tap target mode"
            >
              <button
                type="button"
                onClick={() => setPickTarget('from')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  pickTarget === 'from'
                    ? 'bg-[#007A4D] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.pickOriginBtn}
              </button>
              <button
                type="button"
                onClick={() => setPickTarget('to')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  pickTarget === 'to'
                    ? 'bg-[#D92D20] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.pickDestBtn}
              </button>
            </div>
          )}
        </div>

        {showLinePicker && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {pickTarget === 'from' ? t.pickingFrom : t.pickingTo}
            </p>

            <div className="mrt-scroll max-h-[340px] overflow-y-auto rounded-xl border border-slate-200/80 bg-[#F9FBFA] px-2.5 py-2 dark:border-white/10 dark:bg-[#0D1612]">
              <ul className="relative" role="list">
                {STATIONS.map((station, idx) => {
                  const isFrom = station.id === fromId;
                  const isTo = station.id === toId;
                  const isDisabled = !station.operational;
                  const isBetween =
                    !isDisabled &&
                    minIdx !== -1 &&
                    maxIdx !== -1 &&
                    station.index >= minIdx &&
                    station.index <= maxIdx;
                  const segTopActive =
                    !isDisabled &&
                    idx > 0 &&
                    minIdx !== -1 &&
                    station.index > minIdx &&
                    station.index <= maxIdx;
                  const segBottomActive =
                    !isDisabled &&
                    idx < STATIONS.length - 1 &&
                    minIdx !== -1 &&
                    station.index >= minIdx &&
                    station.index < maxIdx;
                  const isLastItem = idx === STATIONS.length - 1;
                  const isLastOperational =
                    station.operational && !STATIONS[idx + 1]?.operational;

                  return (
                    <li key={station.id} className="relative">
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleNodeTap(station.id)}
                        title={isDisabled ? t.kamalapurHint : undefined}
                        className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition ${
                          isDisabled
                            ? 'cursor-not-allowed opacity-55'
                            : isFrom || isTo
                              ? 'cursor-pointer bg-emerald-50 dark:bg-emerald-950/50'
                              : isBetween
                                ? 'cursor-pointer bg-emerald-50/40 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40'
                                : 'cursor-pointer hover:bg-white dark:hover:bg-white/5'
                        }`}
                      >
                        {/* Vertical line + Node */}
                        <div className="relative flex h-7 w-6 shrink-0 items-center justify-center">
                          {/* Top connector */}
                          {idx > 0 && (
                            <span
                              className={`absolute top-0 h-1/2 w-[3px] -translate-x-0 ${
                                isDisabled
                                  ? 'border-l-2 border-dashed border-slate-300 dark:border-slate-600'
                                  : segTopActive
                                    ? 'bg-[#007A4D]'
                                    : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          )}
                          {/* Bottom connector */}
                          {!isLastItem && (
                            <span
                              className={`absolute bottom-0 h-1/2 w-[3px] ${
                                isLastOperational || isDisabled
                                  ? 'border-l-2 border-dashed border-slate-300 dark:border-slate-600'
                                  : segBottomActive
                                    ? 'bg-[#007A4D]'
                                    : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          )}

                          {/* Station Dot */}
                          <span
                            className={`relative z-10 rounded-full transition-transform group-hover:scale-110 ${
                              isDisabled
                                ? 'h-3 w-3 border-2 border-dashed border-slate-400 bg-slate-100 dark:border-slate-500 dark:bg-slate-800'
                                : isFrom
                                  ? 'h-4 w-4 border-2 border-white bg-[#007A4D] shadow-sm ring-2 ring-[#007A4D]'
                                  : isTo
                                    ? 'h-4 w-4 border-2 border-white bg-[#D92D20] shadow-sm ring-2 ring-[#D92D20]'
                                    : isBetween
                                      ? 'h-3 w-3 border-2 border-white bg-[#007A4D] dark:border-[#0D1612]'
                                      : 'h-2.5 w-2.5 border-2 border-slate-400 bg-white group-hover:border-[#007A4D] dark:border-slate-500 dark:bg-[#0D1612]'
                            }`}
                          />
                        </div>

                        {/* Station Name */}
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span
                              className={`block truncate text-xs sm:text-[13px] ${
                                isDisabled
                                  ? 'font-medium text-slate-400 dark:text-slate-500'
                                  : isFrom || isTo
                                    ? 'font-extrabold text-[#111A16] dark:text-white'
                                    : isBetween
                                      ? 'font-semibold text-emerald-950 dark:text-emerald-100'
                                      : 'font-medium text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {lang === 'bn' ? station.nameBn : station.nameEn}
                            </span>
                            <span className="block truncate text-[10px] text-slate-400 dark:text-slate-500">
                              {lang === 'bn' ? station.nameEn : station.nameBn}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {isFrom && (
                              <span className="rounded bg-[#007A4D] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {t.fromLabel}
                              </span>
                            )}
                            {isTo && (
                              <span className="rounded bg-[#D92D20] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {t.toLabel}
                              </span>
                            )}
                            {station.comingSoon && (
                              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                {t.comingSoon}
                              </span>
                            )}
                            {!isFrom && !isTo && !station.comingSoon && (
                              <span className="tabular-nums text-[10px] font-medium text-slate-400 dark:text-slate-500">
                                {toLocalizedDigits(station.code.replace('M6-', ''), lang)}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
