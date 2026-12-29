/**
 * Dhaka Metro Rail (MRT Line-6) Editable Configuration
 * ----------------------------------------------------
 * All changeable values are isolated in the three objects below:
 *   1. STATIONS      — 16 operational stations (North → South) + Kamalapur (coming soon)
 *   2. FARE_MATRIX   — Official DTCA 16×16 single-journey fares (৳20–৳100)
 *   3. SCHEDULE      — First/last train times & weekday/Friday headways (Dhaka GMT+6)
 *
 * To update timings after a DMTCL announcement, edit SCHEDULE below — takes ~5 seconds.
 */

export interface Station {
  id: string;
  code: string;
  index: number;
  nameEn: string;
  nameBn: string;
  operational: boolean;
  comingSoon?: boolean;
}

export interface DirectionSchedule {
  first: string; // 24-hour "HH:MM" in Asia/Dhaka (GMT+6)
  last: string;  // 24-hour "HH:MM" in Asia/Dhaka (GMT+6)
}

export interface DaySchedule {
  uttaraToMotijheel: DirectionSchedule;
  motijheelToUttara: DirectionSchedule;
  peakWindows: Array<{ start: string; end: string }>;
  headway: {
    peakEn: string;
    peakBn: string;
    offPeakEn: string;
    offPeakBn: string;
    lateEn: string;
    lateBn: string;
  };
}

export interface ScheduleConfig {
  timezone: string;
  lastTrainWarningMinutes: number;
  regular: DaySchedule; // Saturday – Thursday
  friday: DaySchedule;  // Friday afternoon start
}

// =============================================================================
// 1. STATIONS (North → South)
// =============================================================================
export const STATIONS: Station[] = [
  { id: 'uttara-north',           code: 'M6-01', index: 0,  nameEn: 'Uttara North',           nameBn: 'উত্তরা উত্তর',         operational: true },
  { id: 'uttara-center',          code: 'M6-02', index: 1,  nameEn: 'Uttara Center',          nameBn: 'উত্তরা সেন্টার',       operational: true },
  { id: 'uttara-south',           code: 'M6-03', index: 2,  nameEn: 'Uttara South',           nameBn: 'উত্তরা দক্ষিণ',        operational: true },
  { id: 'pallabi',                code: 'M6-04', index: 3,  nameEn: 'Pallabi',                nameBn: 'পল্লবী',               operational: true },
  { id: 'mirpur-11',              code: 'M6-05', index: 4,  nameEn: 'Mirpur 11',              nameBn: 'মিরপুর ১১',            operational: true },
  { id: 'mirpur-10',              code: 'M6-06', index: 5,  nameEn: 'Mirpur 10',              nameBn: 'মিরপুর ১০',            operational: true },
  { id: 'kazipara',               code: 'M6-07', index: 6,  nameEn: 'Kazipara',               nameBn: 'কাজীপাড়া',            operational: true },
  { id: 'shewrapara',             code: 'M6-08', index: 7,  nameEn: 'Shewrapara',             nameBn: 'শেওড়াপাড়া',          operational: true },
  { id: 'agargaon',               code: 'M6-09', index: 8,  nameEn: 'Agargaon',               nameBn: 'আগারগাঁও',             operational: true },
  { id: 'bijoy-sarani',           code: 'M6-10', index: 9,  nameEn: 'Bijoy Sarani',           nameBn: 'বিজয় সরণি',           operational: true },
  { id: 'farmgate',               code: 'M6-11', index: 10, nameEn: 'Farmgate',               nameBn: 'ফার্মগেট',             operational: true },
  { id: 'karwan-bazar',           code: 'M6-12', index: 11, nameEn: 'Karwan Bazar',           nameBn: 'কারওয়ান বাজার',       operational: true },
  { id: 'shahbagh',               code: 'M6-13', index: 12, nameEn: 'Shahbagh',               nameBn: 'শাহবাগ',               operational: true },
  { id: 'dhaka-university',       code: 'M6-14', index: 13, nameEn: 'Dhaka University',       nameBn: 'ঢাকা বিশ্ববিদ্যালয়',  operational: true },
  { id: 'bangladesh-secretariat', code: 'M6-15', index: 14, nameEn: 'Bangladesh Secretariat', nameBn: 'বাংলাদেশ সচিবালয়',    operational: true },
  { id: 'motijheel',              code: 'M6-16', index: 15, nameEn: 'Motijheel',              nameBn: 'মতিঝিল',               operational: true },
  // Planned extension — kept disabled / grayed out in UI
  { id: 'kamalapur',              code: 'M6-17', index: 16, nameEn: 'Kamalapur',              nameBn: 'কমলাপুর',              operational: false, comingSoon: true },
];

export const OPERATIONAL_STATIONS: Station[] = STATIONS.filter((s) => s.operational);

// =============================================================================
// 2. FARE_MATRIX (Official DTCA 16×16 Single-Journey Fares in BDT, ৳20–৳100)
// Rows and columns correspond to index 0..15 in STATIONS.
// =============================================================================
export const FARE_MATRIX: number[][] = [
  // UN   UC   US  PAL  M11  M10  KAZ  SHE  AGR  BJS  FRM  KWB  SHB   DU  BSC  MTJ
  [   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  80,  80,  90,  90, 100], // 0  Uttara North
  [  20,   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  80,  80,  90,  90], // 1  Uttara Center
  [  20,  20,   0,  20,  20,  30,  30,  40,  40,  50,  60,  60,  70,  70,  80,  90], // 2  Uttara South
  [  30,  20,  20,   0,  20,  20,  20,  30,  30,  40,  50,  50,  60,  60,  70,  80], // 3  Pallabi
  [  30,  30,  20,  20,   0,  20,  20,  30,  30,  40,  40,  50,  50,  60,  70,  70], // 4  Mirpur 11
  [  40,  30,  30,  20,  20,   0,  20,  20,  20,  30,  30,  40,  50,  50,  60,  60], // 5  Mirpur 10
  [  40,  40,  30,  20,  20,  20,   0,  20,  20,  20,  30,  40,  40,  50,  50,  60], // 6  Kazipara
  [  50,  40,  40,  30,  30,  20,  20,   0,  20,  20,  30,  30,  40,  40,  50,  50], // 7  Shewrapara
  [  60,  50,  40,  30,  30,  20,  20,  20,   0,  20,  20,  30,  30,  40,  40,  50], // 8  Agargaon
  [  60,  60,  50,  40,  40,  30,  20,  20,  20,   0,  20,  20,  30,  30,  40,  40], // 9  Bijoy Sarani
  [  70,  60,  60,  50,  40,  30,  30,  30,  20,  20,   0,  20,  20,  30,  30,  30], // 10 Farmgate
  [  80,  70,  60,  50,  50,  40,  40,  30,  30,  20,  20,   0,  20,  20,  30,  30], // 11 Karwan Bazar
  [  80,  80,  70,  60,  50,  50,  40,  40,  30,  30,  20,  20,   0,  20,  20,  20], // 12 Shahbagh
  [  90,  80,  70,  60,  60,  50,  50,  40,  40,  30,  30,  20,  20,   0,  20,  20], // 13 Dhaka University
  [  90,  90,  80,  70,  70,  60,  50,  50,  40,  40,  30,  30,  20,  20,   0,  20], // 14 Bangladesh Secretariat
  [ 100,  90,  90,  80,  70,  60,  60,  50,  50,  40,  30,  30,  20,  20,  20,   0], // 15 Motijheel
];

// =============================================================================
// 3. SCHEDULE (Dhaka Local Time, GMT+6)
// =============================================================================
export const SCHEDULE: ScheduleConfig = {
  timezone: 'Asia/Dhaka',
  lastTrainWarningMinutes: 45,
  regular: {
    uttaraToMotijheel: { first: '06:30', last: '21:50' },
    motijheelToUttara: { first: '07:15', last: '22:30' },
    peakWindows: [
      { start: '07:30', end: '11:30' },
      { start: '16:00', end: '20:30' },
    ],
    headway: {
      peakEn: '5–6 min',
      peakBn: '৫–৬ মিনিট',
      offPeakEn: '8–10 min',
      offPeakBn: '৮–১০ মিনিট',
      lateEn: '12–15 min',
      lateBn: '১২–১৫ মিনিট',
    },
  },
  friday: {
    uttaraToMotijheel: { first: '15:00', last: '21:50' },
    motijheelToUttara: { first: '15:20', last: '22:30' },
    peakWindows: [
      { start: '16:30', end: '20:30' },
    ],
    headway: {
      peakEn: '8–10 min',
      peakBn: '৮–১০ মিনিট',
      offPeakEn: '10–12 min',
      offPeakBn: '১০–১২ মিনিট',
      lateEn: '12–15 min',
      lateBn: '১২–১৫ মিনিট',
    },
  },
};

export const FARE_CONFIG = {
  passDiscountRate: 0.1,
  monthlyTripsPerDay: 2,
  monthlyDays: 22,
  minutesPerSegment: 2.4,
  dwellMinutesPerIntermediateStop: 0.35,
  quickRechargeChips: [100, 200, 500, 1000] as const,
  maxHistoryEntries: 20,
} as const;
