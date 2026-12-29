import type { Lang } from '../i18n/translations';
import { FARE_CONFIG } from '../config/mrtData';

export type Theme = 'light' | 'dark';

export interface RoutePair {
  fromId: string;
  toId: string;
}

export type WalletEntryType = 'trip' | 'recharge' | 'set' | 'nfc_sync';

export interface WalletEntry {
  id: string;
  type: WalletEntryType;
  amount: number; // negative for trip, positive for recharge, delta or new value for set
  balanceAfter: number;
  fromId?: string;
  toId?: string;
  timestamp: string; // ISO string
}

export interface PersistedState {
  balance: number | null;
  history: WalletEntry[];
  favoriteRoute: RoutePair | null;
  selectedRoute: RoutePair;
  theme: Theme;
  lang: Lang;
}

export const STORAGE_KEY = 'mrt6_helper_state_v1';

function detectInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function getDefaultState(): PersistedState {
  return {
    balance: null,
    history: [],
    favoriteRoute: { fromId: 'farmgate', toId: 'motijheel' },
    selectedRoute: { fromId: 'farmgate', toId: 'motijheel' },
    theme: detectInitialTheme(),
    lang: 'en',
  };
}

export function loadState(): PersistedState {
  const fallback = getDefaultState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    const balance =
      typeof parsed.balance === 'number' && Number.isFinite(parsed.balance)
        ? Math.round(parsed.balance)
        : null;

    const history = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (e): e is WalletEntry =>
              e !== null &&
              typeof e === 'object' &&
              typeof e.id === 'string' &&
              typeof e.amount === 'number' &&
              typeof e.balanceAfter === 'number' &&
              typeof e.timestamp === 'string',
          )
          .slice(0, FARE_CONFIG.maxHistoryEntries)
      : [];

    const selectedRoute =
      parsed.selectedRoute &&
      typeof parsed.selectedRoute.fromId === 'string' &&
      typeof parsed.selectedRoute.toId === 'string'
        ? parsed.selectedRoute
        : fallback.selectedRoute;

    const favoriteRoute =
      parsed.favoriteRoute === null
        ? null
        : parsed.favoriteRoute &&
            typeof parsed.favoriteRoute.fromId === 'string' &&
            typeof parsed.favoriteRoute.toId === 'string'
          ? parsed.favoriteRoute
          : fallback.favoriteRoute;

    const theme: Theme = parsed.theme === 'dark' ? 'dark' : 'light';
    const lang: Lang = parsed.lang === 'bn' ? 'bn' : 'en';

    return {
      balance,
      history,
      favoriteRoute,
      selectedRoute,
      theme,
      lang,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/privacy mode errors silently
  }
}
