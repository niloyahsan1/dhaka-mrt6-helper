/**
 * Rapid Pass / MRT Pass Sony FeliCa (NFC-F) Bridge Adapter
 * ---------------------------------------------------------
 * Standard web browsers (including Chrome's Web NFC API) only support NDEF
 * records and CANNOT read raw Sony FeliCa (NFC-F) balance blocks used by
 * Dhaka's Rapid Pass & MRT Pass cards.
 *
 * When this app is wrapped inside Capacitor / Android, a native Kotlin/Java
 * plugin using Android's `NfcF` (`tech.transceive`) can expose either:
 *   1. `window.Capacitor.Plugins.FeliCaNfc.scanCard()`
 *   2. `window.MRT_FELICA_BRIDGE.scanFeliCaCard()`
 *
 * The React UI calls `scanFeliCaCard()` seamlessly regardless of environment.
 */

export interface FeliCaHistoryRecord {
  amount: number; // negative for ride, positive for recharge
  balanceAfter: number;
  timestamp?: string;
}

export interface FeliCaScanResult {
  balance: number; // Parsed Taka balance
  idm?: string; // Optional 8-byte hex FeliCa IDm
  history?: FeliCaHistoryRecord[];
  source: 'capacitor' | 'bridge';
}

export class WebNfcUnsupportedError extends Error {
  constructor(
    message = 'Rapid Pass uses Sony FeliCa (NFC-F), which web browsers cannot read directly.',
  ) {
    super(message);
    this.name = 'WebNfcUnsupportedError';
  }
}

interface NativeFeliCaPlugin {
  scanCard?: () => Promise<{
    balance: number;
    idm?: string;
    history?: FeliCaHistoryRecord[];
  }>;
  scanFeliCaCard?: () => Promise<{
    balance: number;
    idm?: string;
    history?: FeliCaHistoryRecord[];
  }>;
}

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        FeliCaNfc?: NativeFeliCaPlugin;
      };
    };
    MRT_FELICA_BRIDGE?: NativeFeliCaPlugin;
  }
}

export function isNativeNfcBridgeAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    typeof window.Capacitor?.Plugins?.FeliCaNfc?.scanCard === 'function' ||
      typeof window.MRT_FELICA_BRIDGE?.scanFeliCaCard === 'function',
  );
}

/**
 * Adapter hook invoked by the "Scan Card (NFC)" button.
 * Throws `WebNfcUnsupportedError` when running in a standard web browser.
 */
export async function scanFeliCaCard(): Promise<FeliCaScanResult> {
  if (typeof window === 'undefined') {
    throw new WebNfcUnsupportedError();
  }

  const capacitorPlugin = window.Capacitor?.Plugins?.FeliCaNfc;
  if (typeof capacitorPlugin?.scanCard === 'function') {
    const raw = await capacitorPlugin.scanCard();
    if (typeof raw?.balance !== 'number' || !Number.isFinite(raw.balance)) {
      throw new Error('Invalid balance received from Capacitor FeliCa plugin.');
    }
    return {
      balance: Math.round(raw.balance),
      idm: raw.idm,
      history: Array.isArray(raw.history) ? raw.history : undefined,
      source: 'capacitor',
    };
  }

  const bridge = window.MRT_FELICA_BRIDGE;
  if (typeof bridge?.scanFeliCaCard === 'function') {
    const raw = await bridge.scanFeliCaCard();
    if (typeof raw?.balance !== 'number' || !Number.isFinite(raw.balance)) {
      throw new Error('Invalid balance received from MRT FeliCa bridge.');
    }
    return {
      balance: Math.round(raw.balance),
      idm: raw.idm,
      history: Array.isArray(raw.history) ? raw.history : undefined,
      source: 'bridge',
    };
  }

  throw new WebNfcUnsupportedError();
}
