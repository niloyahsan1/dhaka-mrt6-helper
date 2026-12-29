import { describe, expect, it } from 'vitest';
import {
  FARE_CONFIG,
  FARE_MATRIX,
  OPERATIONAL_STATIONS,
  STATIONS,
} from '../config/mrtData';
import {
  calculateTrip,
  getAffordability,
  getServiceStatus,
} from './mrtLogic';

/** Helper to construct a Date corresponding to a Dhaka (GMT+6) wall-clock time. */
function dhakaDate(dateStr: string, time24: string): Date {
  return new Date(`${dateStr}T${time24}:00+06:00`);
}

describe('MRT-6 Data Integrity', () => {
  it('contains 16 operational stations and Kamalapur marked coming soon', () => {
    expect(OPERATIONAL_STATIONS).toHaveLength(16);
    expect(STATIONS).toHaveLength(17);
    expect(OPERATIONAL_STATIONS[0].id).toBe('uttara-north');
    expect(OPERATIONAL_STATIONS[15].id).toBe('motijheel');

    const kamalapur = STATIONS.find((s) => s.id === 'kamalapur');
    expect(kamalapur).toBeDefined();
    expect(kamalapur?.operational).toBe(false);
    expect(kamalapur?.comingSoon).toBe(true);
  });

  it('has a valid symmetric 16x16 fare matrix with ৳20–৳100 range', () => {
    expect(FARE_MATRIX).toHaveLength(16);
    for (let i = 0; i < 16; i++) {
      expect(FARE_MATRIX[i]).toHaveLength(16);
      expect(FARE_MATRIX[i][i]).toBe(0);
      for (let j = 0; j < 16; j++) {
        expect(FARE_MATRIX[i][j]).toBe(FARE_MATRIX[j][i]);
        if (i !== j) {
          expect(FARE_MATRIX[i][j]).toBeGreaterThanOrEqual(20);
          expect(FARE_MATRIX[i][j]).toBeLessThanOrEqual(100);
          expect(FARE_MATRIX[i][j] % 10).toBe(0);
        }
      }
    }
  });
});

describe('calculateTrip', () => {
  it('computes full line Uttara North → Motijheel fare and exact 10% pass discount', () => {
    const trip = calculateTrip('uttara-north', 'motijheel');
    expect(trip.valid).toBe(true);
    expect(trip.singleFare).toBe(100);
    expect(trip.passFare).toBe(90);
    expect(trip.savingsPerTrip).toBe(10);
    expect(trip.monthlySavings).toBe(
      10 * FARE_CONFIG.monthlyTripsPerDay * FARE_CONFIG.monthlyDays,
    );
    expect(trip.stopsCount).toBe(15);
    expect(trip.direction).toBe('southbound');
    expect(trip.estimatedMinutes).toBeGreaterThanOrEqual(35);
    expect(trip.estimatedMinutes).toBeLessThanOrEqual(48);
  });

  it('computes key spot-check fares symmetrically', () => {
    expect(calculateTrip('farmgate', 'motijheel').singleFare).toBe(30);
    expect(calculateTrip('motijheel', 'farmgate').passFare).toBe(27);
    expect(calculateTrip('motijheel', 'farmgate').direction).toBe('northbound');
    expect(calculateTrip('mirpur-10', 'motijheel').singleFare).toBe(60);
    expect(calculateTrip('mirpur-11', 'motijheel').singleFare).toBe(70);
    expect(calculateTrip('uttara-center', 'motijheel').singleFare).toBe(90);
    expect(calculateTrip('uttara-north', 'uttara-center').singleFare).toBe(20);
    expect(calculateTrip('uttara-north', 'uttara-center').passFare).toBe(18);
  });

  it('marks same station or disabled Kamalapur trips as invalid', () => {
    expect(calculateTrip('farmgate', 'farmgate').valid).toBe(false);
    expect(calculateTrip('farmgate', 'kamalapur').valid).toBe(false);
  });
});

describe('getServiceStatus (Dhaka GMT+6)', () => {
  it('handles Sat–Thu closed, peak, running, and last train soon states', () => {
    // Monday 2026-12-28
    expect(getServiceStatus(dhakaDate('2026-12-28', '05:30')).status).toBe('closed');
    expect(getServiceStatus(dhakaDate('2026-12-28', '06:45')).status).toBe('running');
    expect(getServiceStatus(dhakaDate('2026-12-28', '08:30')).status).toBe('peak');
    expect(getServiceStatus(dhakaDate('2026-12-28', '13:00')).status).toBe('running');
    expect(getServiceStatus(dhakaDate('2026-12-28', '18:00')).status).toBe('peak');

    const southWarn = getServiceStatus(dhakaDate('2026-12-28', '21:20'));
    expect(southWarn.status).toBe('last_train_soon');
    expect(southWarn.closingDirectionNote).toBe('southbound_closing');

    const bothWarn = getServiceStatus(dhakaDate('2026-12-28', '21:48'));
    expect(bothWarn.status).toBe('last_train_soon');
    expect(bothWarn.closingDirectionNote).toBe('both');

    const northWarn = getServiceStatus(dhakaDate('2026-12-28', '22:05'));
    expect(northWarn.status).toBe('last_train_soon');
    expect(northWarn.closingDirectionNote).toBe('northbound_closing');

    expect(getServiceStatus(dhakaDate('2026-12-28', '22:45')).status).toBe('closed');
  });

  it('handles Friday afternoon schedule', () => {
    // Friday 2026-12-25
    const friMorning = getServiceStatus(dhakaDate('2026-12-25', '10:00'));
    expect(friMorning.isFriday).toBe(true);
    expect(friMorning.status).toBe('closed');
    expect(friMorning.nextFirstTrain.time).toBe('15:00');
    expect(friMorning.nextFirstTrain.isTomorrow).toBe(false);

    const friAfternoon = getServiceStatus(dhakaDate('2026-12-25', '15:15'));
    expect(friAfternoon.status).toBe('running');

    const friPeak = getServiceStatus(dhakaDate('2026-12-25', '17:30'));
    expect(friPeak.status).toBe('peak');
  });
});

describe('getAffordability', () => {
  it('returns unset when balance is null', () => {
    expect(getAffordability(null, 27).status).toBe('unset');
  });

  it('returns ok with floor trips remaining when covered', () => {
    const res = getAffordability(300, 27);
    expect(res.status).toBe('ok');
    expect(res.tripsRemaining).toBe(11);
    expect(res.shortfall).toBe(0);
  });

  it('returns low with exact shortfall when insufficient', () => {
    const res = getAffordability(20, 27);
    expect(res.status).toBe('low');
    expect(res.tripsRemaining).toBe(0);
    expect(res.shortfall).toBe(7);
  });
});
