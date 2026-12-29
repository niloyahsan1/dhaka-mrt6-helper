export type Lang = 'en' | 'bn';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toLocalizedDigits(
  value: string | number,
  lang: Lang,
): string {
  const str = String(value);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatTaka(amount: number, lang: Lang): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('en-US');
  const localized = toLocalizedDigits(formatted, lang);
  return amount < 0 ? `-৳${localized}` : `৳${localized}`;
}

export function formatTime12h(hhmm: string, lang: Lang): string {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  const isPM = h24 >= 12;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const timeStr = `${h12}:${String(m).padStart(2, '0')}`;
  if (lang === 'bn') {
    const period =
      h24 < 5
        ? 'রাত'
        : h24 < 12
          ? 'সকাল'
          : h24 < 15
            ? 'দুপুর'
            : h24 < 18
              ? 'বিকাল'
              : h24 < 20
                ? 'সন্ধ্যা'
                : 'রাত';
    return `${period} ${toLocalizedDigits(timeStr, 'bn')}`;
  }
  return `${timeStr} ${isPM ? 'PM' : 'AM'}`;
}

export function formatRelativeTimestamp(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    const timePart = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
    if (lang === 'en') return timePart;
    return toLocalizedDigits(timePart, 'bn')
      .replace('AM', 'এএম')
      .replace('PM', 'পিএম');
  } catch {
    return toLocalizedDigits(date.toLocaleString(), lang);
  }
}

export const TRANSLATIONS = {
  en: {
    appName: 'MRT-6 Helper',
    appSubtitle: 'Dhaka Metro Rail • Uttara North – Motijheel',
    offlineBadge: 'Offline Mode',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',

    // Live status & schedule
    dhakaTime: 'Dhaka Time (GMT+6)',
    statusRunning: 'Running Now',
    statusPeak: 'Peak Hours',
    statusLastTrainSoon: 'Last Train Soon',
    statusClosed: 'Service Closed',
    viewSchedule: 'Timetable',
    hideSchedule: 'Hide',
    uttaraToMotijheel: 'Uttara North → Motijheel',
    motijheelToUttara: 'Motijheel → Uttara North',
    firstTrain: 'First Train',
    lastTrain: 'Last Train',
    headwayLabel: 'Frequency',
    headwayPeak: 'Peak',
    headwayOffPeak: 'Off-peak',
    headwayLate: 'Late night',
    fridayBadge: 'Friday Schedule',
    regularBadge: 'Sat–Thu Schedule',
    fridayNote:
      'Friday service starts in the afternoon (3:00 PM from Uttara North, 3:20 PM from Motijheel). Sat–Thu service starts at 6:30 AM.',
    nextTrainPrefix: 'Next first train:',
    tomorrow: 'tomorrow',
    today: 'today',
    southboundClosingIn: 'Uttara → Motijheel last train in',
    northboundClosingIn: 'Motijheel → Uttara last train in',
    southboundEndedNote: 'Uttara → Motijheel ended. Motijheel → Uttara last train in',
    minUnit: 'min',
    scheduleEditHint: 'Timings may change on holidays or special events.',

    // Route selector
    routeTitle: 'Select Route',
    fromLabel: 'From',
    toLabel: 'To',
    swapStations: 'Swap stations',
    favoriteLabel: 'Favorite',
    saveFavorite: 'Save Favorite',
    favoriteSaved: 'Saved',
    applyFavorite: 'Use favorite',
    removeFavorite: 'Remove favorite',
    linePickerShow: 'Line Map Picker',
    linePickerHide: 'Hide Line Map',
    pickingFrom: 'Tap a station for Origin (From)',
    pickingTo: 'Tap a station for Destination (To)',
    pickOriginBtn: 'Pick From',
    pickDestBtn: 'Pick To',
    comingSoon: 'Coming Soon',
    kamalapurHint: 'Kamalapur extension (not yet operational)',
    southboundLabel: 'Southbound (towards Motijheel)',
    northboundLabel: 'Northbound (towards Uttara North)',

    // Fare output
    sameStationTitle: 'Pick two different stations',
    sameStationDesc: 'Origin and destination are the same. Select another station to calculate fare and travel time.',
    singleTicket: 'Single-Journey Ticket',
    singleTicketSub: 'Paper/QR token at station',
    rapidPassFare: 'MRT / Rapid Pass',
    rapidPassSub: '10% automatic discount',
    savePerTrip: 'Save',
    perTrip: '/trip',
    perMonth: '/month',
    monthlyBasis: '2×/day, 22 days',
    estTime: 'Est. Time',
    stopsLabel: 'stops',
    stopSingular: 'stop',
    deductTripBtn: 'Deduct Trip Fare',
    setBalancePrompt: 'Set your Rapid Pass balance below to check how many trips it covers.',
    tripsCoveredPrefix: 'Your balance covers',
    tripsCoveredSuffix: 'more trips like this',
    tripCoveredSingular: 'more trip like this',
    lowBalancePrefix: 'Low Balance! Need',
    lowBalanceSuffix: 'more for this trip',

    // Wallet
    walletTitle: 'Rapid Pass / MRT Pass',
    walletSubtitle: 'Manual Virtual Wallet • Saved on device',
    currentBalance: 'Current Balance',
    notSet: 'Not set',
    setBalance: 'Set Balance',
    editBalance: 'Edit',
    saveBalance: 'Save',
    cancel: 'Cancel',
    balancePlaceholder: 'e.g. 350',
    scanNfcBtn: 'Scan Card (NFC)',
    addRechargeTitle: 'Add Recharge',
    customAmountPlaceholder: 'Custom ৳',
    addBtn: 'Add',
    recentActivity: 'Recent Activity',
    last20Note: 'Last 20 entries',
    noActivity: 'No trips or recharges logged yet.',
    rechargeLabel: 'Recharge',
    nfcSyncLabel: 'NFC Scan Sync',
    manualAdjustLabel: 'Balance Set',
    balAfter: 'Bal',
    undoLast: 'Undo',
    clearLog: 'Clear',
    clearConfirm: 'Clear all saved trip & recharge history?',
    clearYes: 'Clear All',
    deductedToast: 'Deducted',
    rechargedToast: 'Added',
    balanceUpdatedToast: 'Balance updated to',
    nfcSyncedToast: 'Card synced via NFC',
    nfcErrorToast: 'Could not read card. Please try again.',

    // Modals
    nfcModalTitle: 'Scan Rapid Pass / MRT Pass',
    nfcModalBadge: 'Web Browser Mode',
    nfcModalBadgeNative: 'Android NFC-F Ready',
    nfcModalBody:
      'Rapid Pass uses Sony FeliCa (NFC-F), which web browsers cannot read directly.',
    nfcModalSub:
      'Use the manual balance tracker on this page — it works offline on all phones including iPhones. For tap-to-scan balance reading, install the Android APK wrapper built with Capacitor.',
    nfcTechTitle: 'Developer Adapter Hook',
    nfcTechBody:
      'scanFeliCaCard() is wired to window.Capacitor.Plugins.FeliCaNfc.scanCard and window.MRT_FELICA_BRIDGE for native Android NfcF transceive integration.',
    gotIt: 'Got it',

    lowBalModalTitle: 'Insufficient Balance',
    lowBalModalBody:
      'Your current balance is below the discounted fare for this trip. Deducting now will make your tracked balance negative.',
    currentBalLabel: 'Current balance',
    tripFareLabel: 'Trip fare (10% off)',
    shortfallLabel: 'Shortfall',
    afterDeductLabel: 'Balance after trip',
    deductAnyway: 'Deduct Anyway',
    quickRechargeBtn: 'Recharge',

    // Footer
    disclaimer:
      'Independent helper app — not affiliated with DMTCL/DTCA. Always check station boards for official timing changes.',
    installApp: 'Install App',
  },

  bn: {
    appName: 'এমআরটি-৬ হেল্পার',
    appSubtitle: 'ঢাকা মেট্রোরেল • উত্তরা উত্তর – মতিঝিল',
    offlineBadge: 'অফলাইন মোড',
    switchToLight: 'লাইট মোডে যান',
    switchToDark: 'ডার্ক মোডে যান',

    // Live status & schedule
    dhakaTime: 'ঢাকার সময় (GMT+6)',
    statusRunning: 'চলছে এখন',
    statusPeak: 'পিক আওয়ার',
    statusLastTrainSoon: 'শেষ ট্রেন শীঘ্রই',
    statusClosed: 'চলাচল বন্ধ',
    viewSchedule: 'সময়সূচি',
    hideSchedule: 'লুকান',
    uttaraToMotijheel: 'উত্তরা উত্তর → মতিঝিল',
    motijheelToUttara: 'মতিঝিল → উত্তরা উত্তর',
    firstTrain: 'প্রথম ট্রেন',
    lastTrain: 'শেষ ট্রেন',
    headwayLabel: 'বিরতি',
    headwayPeak: 'পিক',
    headwayOffPeak: 'অফ-পিক',
    headwayLate: 'রাত',
    fridayBadge: 'শুক্রবারের সূচি',
    regularBadge: 'শনি–বৃহঃ সূচি',
    fridayNote:
      'শুক্রবারে বিকাল থেকে ট্রেন চলে (উত্তরা উত্তর থেকে ৩:০০টা, মতিঝিল থেকে ৩:২০টা)। শনি–বৃহঃ সকাল ৬:৩০টা থেকে শুরু।',
    nextTrainPrefix: 'পরবর্তী প্রথম ট্রেন:',
    tomorrow: 'আগামীকাল',
    today: 'আজ',
    southboundClosingIn: 'উত্তরা → মতিঝিল শেষ ট্রেন বাকি',
    northboundClosingIn: 'মতিঝিল → উত্তরা শেষ ট্রেন বাকি',
    southboundEndedNote: 'উত্তরা → মতিঝিল বন্ধ হয়েছে। মতিঝিল → উত্তরা শেষ ট্রেন বাকি',
    minUnit: 'মিনিট',
    scheduleEditHint: 'ছুটি বা বিশেষ দিনে সময়সূচি পরিবর্তিত হতে পারে।',

    // Route selector
    routeTitle: 'রুট নির্বাচন করুন',
    fromLabel: 'কোথা থেকে',
    toLabel: 'কোথায় যাবেন',
    swapStations: 'স্টেশন অদলবদল করুন',
    favoriteLabel: 'প্রিয় রুট',
    saveFavorite: 'প্রিয় হিসেবে রাখুন',
    favoriteSaved: 'সংরক্ষিত',
    applyFavorite: 'প্রিয় রুট ব্যবহার করুন',
    removeFavorite: 'প্রিয় রুট মুছুন',
    linePickerShow: 'লাইন ম্যাপ থেকে বাছুন',
    linePickerHide: 'লাইন ম্যাপ লুকান',
    pickingFrom: 'শুরুর স্টেশনে ট্যাপ করুন',
    pickingTo: 'গন্তব্য স্টেশনে ট্যাপ করুন',
    pickOriginBtn: 'শুরু বাছুন',
    pickDestBtn: 'গন্তব্য বাছুন',
    comingSoon: 'শীঘ্রই চালু',
    kamalapurHint: 'কমলাপুর সম্প্রসারণ (এখনও চালু হয়নি)',
    southboundLabel: 'দক্ষিণমুখী (মতিঝিলের দিকে)',
    northboundLabel: 'উত্তরমুখী (উত্তরা উত্তরের দিকে)',

    // Fare output
    sameStationTitle: 'ভিন্ন দুটি স্টেশন বাছুন',
    sameStationDesc: 'শুরু ও গন্তব্য একই স্টেশন। ভাড়া ও সময় দেখতে অন্য একটি স্টেশন নির্বাচন করুন।',
    singleTicket: 'একক যাত্রার টিকিট',
    singleTicketSub: 'স্টেশনের কাউন্টার/QR টিকিট',
    rapidPassFare: 'এমআরটি / র‍্যাপিড পাস',
    rapidPassSub: 'স্বয়ংক্রিয় ১০% ছাড়',
    savePerTrip: 'সাশ্রয়',
    perTrip: '/যাত্রা',
    perMonth: '/মাস',
    monthlyBasis: 'দিনে ২ বার, ২২ দিন',
    estTime: 'আনুমানিক সময়',
    stopsLabel: 'টি স্টেশন',
    stopSingular: 'টি স্টেশন',
    deductTripBtn: 'যাত্রার ভাড়া কাটুন',
    setBalancePrompt: 'কতটি যাত্রা করা যাবে জানতে নিচে আপনার র‍্যাপিড পাস ব্যালেন্স লিখুন।',
    tripsCoveredPrefix: 'আপনার ব্যালেন্সে এরকম আরও প্রায়',
    tripsCoveredSuffix: 'টি যাত্রা হবে',
    tripCoveredSingular: 'টি যাত্রা হবে',
    lowBalancePrefix: 'কম ব্যালেন্স! এই যাত্রার জন্য আরও',
    lowBalanceSuffix: 'প্রয়োজন',

    // Wallet
    walletTitle: 'র‍্যাপিড পাস / এমআরটি পাস',
    walletSubtitle: 'ম্যানুয়াল ভার্চুয়াল ওয়ালেট • ফোনে সংরক্ষিত',
    currentBalance: 'বর্তমান ব্যালেন্স',
    notSet: 'সেট করা হয়নি',
    setBalance: 'ব্যালেন্স লিখুন',
    editBalance: 'এডিট',
    saveBalance: 'সেভ',
    cancel: 'বাতিল',
    balancePlaceholder: 'যেমন: 350',
    scanNfcBtn: 'কার্ড স্ক্যান (NFC)',
    addRechargeTitle: 'রিচার্জ যোগ করুন',
    customAmountPlaceholder: 'অন্য পরিমাণ ৳',
    addBtn: 'যোগ করুন',
    recentActivity: 'সাম্প্রতিক লেনদেন',
    last20Note: 'সর্বশেষ ২০টি তথ্য',
    noActivity: 'এখনও কোনো যাত্রা বা রিচার্জ যোগ করা হয়নি।',
    rechargeLabel: 'রিচার্জ',
    nfcSyncLabel: 'NFC স্ক্যান সিঙ্ক',
    manualAdjustLabel: 'ব্যালেন্স সেট',
    balAfter: 'অবশিষ্ট',
    undoLast: 'পূর্বাবস্থা',
    clearLog: 'মুছুন',
    clearConfirm: 'সংরক্ষিত সব যাত্রা ও রিচার্জ ইতিহাস মুছে ফেলবেন?',
    clearYes: 'সব মুছুন',
    deductedToast: 'কাটা হয়েছে',
    rechargedToast: 'যোগ হয়েছে',
    balanceUpdatedToast: 'নতুন ব্যালেন্স',
    nfcSyncedToast: 'NFC থেকে কার্ড সিঙ্ক হয়েছে',
    nfcErrorToast: 'কার্ড পড়া যায়নি। আবার চেষ্টা করুন।',

    // Modals
    nfcModalTitle: 'র‍্যাপিড পাস / এমআরটি পাস স্ক্যান',
    nfcModalBadge: 'ওয়েব ব্রাউজার মোড',
    nfcModalBadgeNative: 'অ্যান্ড্রয়েড NFC-F প্রস্তুত',
    nfcModalBody:
      'র‍্যাপিড পাস Sony FeliCa (NFC-F) ব্যবহার করে, যা ওয়েব ব্রাউজার সরাসরি পড়তে পারে না।',
    nfcModalSub:
      'নিচের ম্যানুয়াল ব্যালেন্স ট্র্যাকার ব্যবহার করুন — এটি আইফোনসহ সব ফোনে অফলাইনে কাজ করে। ট্যাপ-টু-স্ক্যান ব্যালেন্স দেখার জন্য Capacitor অ্যান্ড্রয়েড APK ভার্সন ইনস্টল করুন।',
    nfcTechTitle: 'ডেভেলপার অ্যাডাপ্টার হুক',
    nfcTechBody:
      'scanFeliCaCard() ফাংশনটি window.Capacitor.Plugins.FeliCaNfc.scanCard এবং window.MRT_FELICA_BRIDGE-এর সাথে যুক্ত আছে।',
    gotIt: 'বুঝেছি',

    lowBalModalTitle: 'পর্যাপ্ত ব্যালেন্স নেই',
    lowBalModalBody:
      'আপনার বর্তমান ব্যালেন্স এই যাত্রার ছাড়কৃত ভাড়ার চেয়ে কম। এখন কাটলে আপনার ব্যালেন্স ঋণাত্মক হবে।',
    currentBalLabel: 'বর্তমান ব্যালেন্স',
    tripFareLabel: 'যাত্রার ভাড়া (১০% ছাড়)',
    shortfallLabel: 'ঘাটতি',
    afterDeductLabel: 'কাটার পর ব্যালেন্স',
    deductAnyway: 'তবুও কাটুন',
    quickRechargeBtn: 'রিচার্জ',

    // Footer
    disclaimer:
      'স্বতন্ত্র সহায়ক অ্যাপ — DMTCL/DTCA-এর সাথে সম্পর্কিত নয়। অফিসিয়াল সময়সূচির জন্য সবসময় স্টেশনের বোর্ড দেখুন।',
    installApp: 'অ্যাপ ইনস্টল',
  },
} as const;
