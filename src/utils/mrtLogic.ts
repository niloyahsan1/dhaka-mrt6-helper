import {
  FARE_CONFIG,
  FARE_MATRIX,
  SCHEDULE,
  STATIONS,
  type DaySchedule,
  type Station,
} from '../config/mrtData';

export type Direction = 'southbound' | 'northbound' | 'none';

export interface TripCalculation {
  valid: boolean;
  from: Station | undefined;
  to: Station | undefined;
  singleFare: number;
  passFare: number;
  savingsPerTrip: number;
  monthlySavings: number;
  stopsCount: number;
  estimatedMinutes: number;
  direction: Direction;
}

export function getStationById(id: string): Station | undefined {
  return STATIONS.find((s) => s.id === id);
}

export function calculateTrip(fromId: string, toId: string): TripCalculation {
  const from = getStationById(fromId);
  const to = getStationById(toId);

  if (
    !from ||
    !to ||
    !from.operational ||
    !to.operational ||
    from.id === to.id
  ) {
    return {
      valid: false,
      from,
      to,
      singleFare: 0,
      passFare: 0,
      savingsPerTrip: 0,
      monthlySavings: 0,
      stopsCount: 0,
      estimatedMinutes: 0,
      direction: 'none',
    };
  }

  const singleFare = FARE_MATRIX[from.index][to.index];
  const passFare = Math.round(singleFare * (1 - FARE_CONFIG.passDiscountRate));
  const savingsPerTrip = singleFare - passFare;
  const monthlySavings =
    savingsPerTrip * FARE_CONFIG.monthlyTripsPerDay * FARE_CONFIG.monthlyDays;

  const stopsCount = Math.abs(from.index - to.index);
  const intermediateStops = Math.max(0, stopsCount - 1);
  const estimatedMinutes = Math.round(
    stopsCount * FARE_CONFIG.minutesPerSegment +
      intermediateStops * FARE_CONFIG.dwellMinutesPerIntermediateStop,
  );

  const direction: Direction =
    from.index < to.index ? 'southbound' : 'northbound';

  return {
    valid: true,
    from,
    to,
    singleFare,
    passFare,
    savingsPerTrip,
    monthlySavings,
    stopsCount,
    estimatedMinutes,
    direction,
  };
}

export function parseHHMM(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  return h * 60 + m;
}

export interface DhakaTimeParts {
  weekday: string; // "Fri", "Sat", "Sun", ...
  isFriday: boolean;
  hours: number;
  minutes: number;
  minutesSinceMidnight: number;
  time24: string;
}

export function getDhakaTimeParts(date: Date = new Date()): DhakaTimeParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: SCHEDULE.timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  let hours = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minutes = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  // Some ICU builds emit "24" for midnight when hour12: false
  if (hours === 24) hours = 0;

  const time24 = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  return {
    weekday,
    isFriday: weekday === 'Fri',
    hours,
    minutes,
    minutesSinceMidnight: hours * 60 + minutes,
    time24,
  };
}

export type ServiceStatusKind =
  | 'running'
  | 'peak'
  | 'last_train_soon'
  | 'closed';

export interface ServiceStatusInfo {
  status: ServiceStatusKind;
  isFriday: boolean;
  weekday: string;
  dhakaTime24: string;
  minutesSinceMidnight: number;
  minutesUntilSouthboundLast: number;
  minutesUntilNorthboundLast: number;
  minutesUntilClosing: number;
  closingDirectionNote: 'both' | 'southbound_closing' | 'northbound_closing' | 'southbound_ended' | null;
  activeSchedule: DaySchedule;
  nextFirstTrain: {
    direction: 'southbound' | 'northbound';
    time: string;
    isTomorrow: boolean;
    isFridayTomorrow: boolean;
  };
}

export function getServiceStatus(date: Date = new Date()): ServiceStatusInfo {
  const now = getDhakaTimeParts(date);
  const activeSchedule = now.isFriday ? SCHEDULE.friday : SCHEDULE.regular;

  const southFirst = parseHHMM(activeSchedule.uttaraToMotijheel.first);
  const southLast = parseHHMM(activeSchedule.uttaraToMotijheel.last);
  const northFirst = parseHHMM(activeSchedule.motijheelToUttara.first);
  const northLast = parseHHMM(activeSchedule.motijheelToUttara.last);

  const openTime = Math.min(southFirst, northFirst);
  const closeTime = Math.max(southLast, northLast);
  const m = now.minutesSinceMidnight;

  const minutesUntilSouthboundLast = southLast - m;
  const minutesUntilNorthboundLast = northLast - m;
  const minutesUntilClosing = closeTime - m;

  // Determine next first train when closed
  const isTomorrow = m > closeTime;
  const tomorrowIsFriday = now.weekday === 'Thu';
  const nextSchedule = isTomorrow
    ? tomorrowIsFriday
      ? SCHEDULE.friday
      : SCHEDULE.regular
    : activeSchedule;

  const nextFirstTrain = {
    direction: 'southbound' as const,
    time: nextSchedule.uttaraToMotijheel.first,
    isTomorrow,
    isFridayTomorrow: isTomorrow && tomorrowIsFriday,
  };

  if (m < openTime || m > closeTime) {
    return {
      status: 'closed',
      isFriday: now.isFriday,
      weekday: now.weekday,
      dhakaTime24: now.time24,
      minutesSinceMidnight: m,
      minutesUntilSouthboundLast,
      minutesUntilNorthboundLast,
      minutesUntilClosing,
      closingDirectionNote: null,
      activeSchedule,
      nextFirstTrain,
    };
  }

  const warn = SCHEDULE.lastTrainWarningMinutes;
  const southSoon = minutesUntilSouthboundLast >= 0 && minutesUntilSouthboundLast <= warn;
  const northSoon = minutesUntilNorthboundLast >= 0 && minutesUntilNorthboundLast <= warn;
  const southEnded = minutesUntilSouthboundLast < 0;

  if (southSoon || northSoon || southEnded) {
    let closingDirectionNote: ServiceStatusInfo['closingDirectionNote'] = 'both';
    if (southEnded && northSoon) {
      closingDirectionNote = 'northbound_closing';
    } else if (southEnded) {
      closingDirectionNote = 'southbound_ended';
    } else if (southSoon && northSoon) {
      closingDirectionNote = 'both';
    } else if (southSoon) {
      closingDirectionNote = 'southbound_closing';
    } else if (northSoon) {
      closingDirectionNote = 'northbound_closing';
    }

    return {
      status: 'last_train_soon',
      isFriday: now.isFriday,
      weekday: now.weekday,
      dhakaTime24: now.time24,
      minutesSinceMidnight: m,
      minutesUntilSouthboundLast,
      minutesUntilNorthboundLast,
      minutesUntilClosing,
      closingDirectionNote,
      activeSchedule,
      nextFirstTrain,
    };
  }

  const inPeak = activeSchedule.peakWindows.some(
    (w) => m >= parseHHMM(w.start) && m < parseHHMM(w.end),
  );

  return {
    status: inPeak ? 'peak' : 'running',
    isFriday: now.isFriday,
    weekday: now.weekday,
    dhakaTime24: now.time24,
    minutesSinceMidnight: m,
    minutesUntilSouthboundLast,
    minutesUntilNorthboundLast,
    minutesUntilClosing,
    closingDirectionNote: null,
    activeSchedule,
    nextFirstTrain,
  };
}

export interface AffordabilityInfo {
  status: 'unset' | 'ok' | 'low';
  tripsRemaining: number;
  shortfall: number;
}

export function getAffordability(
  balance: number | null,
  passFare: number,
): AffordabilityInfo {
  if (balance === null || Number.isNaN(balance)) {
    return { status: 'unset', tripsRemaining: 0, shortfall: 0 };
  }
  if (passFare <= 0) {
    return { status: 'ok', tripsRemaining: 0, shortfall: 0 };
  }
  if (balance < passFare) {
    return {
      status: 'low',
      tripsRemaining: 0,
      shortfall: passFare - balance,
    };
  }
  return {
    status: 'ok',
    tripsRemaining: Math.floor(balance / passFare),
    shortfall: 0,
  };
}
