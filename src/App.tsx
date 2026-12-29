import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { LiveStatusBanner } from './components/LiveStatusBanner';
import { RouteSelector } from './components/RouteSelector';
import { FareOutputCard } from './components/FareOutputCard';
import { RapidPassWallet } from './components/RapidPassWallet';
import { NfcInfoModal } from './components/NfcInfoModal';
import { LowBalanceModal } from './components/LowBalanceModal';
import { Footer } from './components/Footer';
import { FARE_CONFIG } from './config/mrtData';
import { formatTaka, TRANSLATIONS } from './i18n/translations';
import {
  calculateTrip,
  getAffordability,
  getServiceStatus,
} from './utils/mrtLogic';
import {
  loadState,
  saveState,
  type PersistedState,
  type WalletEntry,
} from './utils/storage';
import { scanFeliCaCard, WebNfcUnsupportedError } from './services/felicaNfc';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [now, setNow] = useState<Date>(() => new Date());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [nfcModalOpen, setNfcModalOpen] = useState(false);
  const [lowBalanceModalOpen, setLowBalanceModalOpen] = useState(false);
  const [isScanningNfc, setIsScanningNfc] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const walletRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[state.lang];

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply dark mode class & document lang
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.lang;
  }, [state.theme, state.lang]);

  // Refresh live Dhaka time every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Online / offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // PWA install prompt listener
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const serviceStatus = useMemo(() => getServiceStatus(now), [now]);
  const trip = useMemo(
    () => calculateTrip(state.selectedRoute.fromId, state.selectedRoute.toId),
    [state.selectedRoute.fromId, state.selectedRoute.toId],
  );
  const affordability = useMemo(
    () => getAffordability(state.balance, trip.passFare),
    [state.balance, trip.passFare],
  );

  function executeDeductTrip() {
    if (!trip.valid || state.balance === null) return;
    const nextBalance = state.balance - trip.passFare;
    const entry: WalletEntry = {
      id: makeId(),
      type: 'trip',
      amount: -trip.passFare,
      balanceAfter: nextBalance,
      fromId: trip.from?.id,
      toId: trip.to?.id,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      balance: nextBalance,
      history: [entry, ...prev.history].slice(0, FARE_CONFIG.maxHistoryEntries),
    }));
    showToast(`${t.deductedToast} ${formatTaka(trip.passFare, state.lang)}`);
  }

  function handleRequestDeductTrip() {
    if (!trip.valid) return;
    if (state.balance === null) {
      walletRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (state.balance < trip.passFare) {
      setLowBalanceModalOpen(true);
      return;
    }
    executeDeductTrip();
  }

  function handleSetBalance(newBalance: number) {
    const entry: WalletEntry = {
      id: makeId(),
      type: 'set',
      amount: newBalance,
      balanceAfter: newBalance,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      balance: newBalance,
      history: [entry, ...prev.history].slice(0, FARE_CONFIG.maxHistoryEntries),
    }));
    showToast(`${t.balanceUpdatedToast} ${formatTaka(newBalance, state.lang)}`);
  }

  function handleRecharge(amount: number) {
    const base = state.balance ?? 0;
    const nextBalance = base + amount;
    const entry: WalletEntry = {
      id: makeId(),
      type: 'recharge',
      amount,
      balanceAfter: nextBalance,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      balance: nextBalance,
      history: [entry, ...prev.history].slice(0, FARE_CONFIG.maxHistoryEntries),
    }));
    showToast(`${t.rechargedToast} ${formatTaka(amount, state.lang)}`);
  }

  function handleUndoLast() {
    setState((prev) => {
      if (prev.history.length === 0) return prev;
      const [latest, ...rest] = prev.history;
      if (latest.type !== 'trip' && latest.type !== 'recharge') return prev;
      const restoredBalance = (prev.balance ?? 0) - latest.amount;
      return {
        ...prev,
        balance: restoredBalance,
        history: rest,
      };
    });
  }

  function handleClearHistory() {
    setState((prev) => ({ ...prev, history: [] }));
  }

  function handleSaveFavorite() {
    if (!trip.valid) return;
    setState((prev) => ({
      ...prev,
      favoriteRoute: { ...prev.selectedRoute },
    }));
    showToast(t.favoriteSaved);
  }

  function handleApplyFavorite() {
    if (!state.favoriteRoute) return;
    setState((prev) => ({
      ...prev,
      selectedRoute: prev.favoriteRoute
        ? { ...prev.favoriteRoute }
        : prev.selectedRoute,
    }));
  }

  function handleSwap() {
    setState((prev) => ({
      ...prev,
      selectedRoute: {
        fromId: prev.selectedRoute.toId,
        toId: prev.selectedRoute.fromId,
      },
    }));
  }

  async function handleScanNfc() {
    setIsScanningNfc(true);
    try {
      const result = await scanFeliCaCard();
      const entry: WalletEntry = {
        id: makeId(),
        type: 'nfc_sync',
        amount: result.balance,
        balanceAfter: result.balance,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        balance: result.balance,
        history: [entry, ...prev.history].slice(0, FARE_CONFIG.maxHistoryEntries),
      }));
      showToast(`${t.nfcSyncedToast}: ${formatTaka(result.balance, state.lang)}`);
    } catch (err) {
      if (err instanceof WebNfcUnsupportedError) {
        setNfcModalOpen(true);
      } else {
        showToast(t.nfcErrorToast);
      }
    } finally {
      setIsScanningNfc(false);
    }
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  }

  return (
    <div
      className={`min-h-screen bg-[#F6F8F7] text-[#111A16] transition-colors dark:bg-[#0B120F] dark:text-[#EDF4F0] ${
        state.lang === 'bn' ? 'font-bn' : ''
      }`}
    >
      <Header
        lang={state.lang}
        theme={state.theme}
        isOnline={isOnline}
        onToggleLang={(lang) => setState((prev) => ({ ...prev, lang }))}
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
      />

      <main className="mx-auto max-w-5xl space-y-4 px-4 pt-4 sm:space-y-5 sm:px-6 sm:pt-5">
        {/* Top Live Status & Schedule Alert */}
        <LiveStatusBanner statusInfo={serviceStatus} lang={state.lang} />

        {/* Responsive 1-column mobile / 2-column desktop transit dashboard */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-5">
          {/* Primary Column: Route Selector + Fare Output */}
          <div className="space-y-4 lg:col-span-7">
            <FareOutputCard
              trip={trip}
              affordability={affordability}
              balance={state.balance}
              lang={state.lang}
              onDeductTrip={handleRequestDeductTrip}
              onJumpToWallet={() =>
                walletRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                })
              }
            />

            <RouteSelector
              fromId={state.selectedRoute.fromId}
              toId={state.selectedRoute.toId}
              favoriteRoute={state.favoriteRoute}
              lang={state.lang}
              onChangeFrom={(fromId) =>
                setState((prev) => ({
                  ...prev,
                  selectedRoute: { ...prev.selectedRoute, fromId },
                }))
              }
              onChangeTo={(toId) =>
                setState((prev) => ({
                  ...prev,
                  selectedRoute: { ...prev.selectedRoute, toId },
                }))
              }
              onSwap={handleSwap}
              onSaveFavorite={handleSaveFavorite}
              onApplyFavorite={handleApplyFavorite}
            />
          </div>

          {/* Secondary Column: Rapid Pass / MRT Pass Virtual Wallet */}
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <RapidPassWallet
              balance={state.balance}
              history={state.history}
              trip={trip}
              lang={state.lang}
              sectionRef={walletRef}
              onSetBalance={handleSetBalance}
              onRecharge={handleRecharge}
              onDeductTrip={handleRequestDeductTrip}
              onUndoLast={handleUndoLast}
              onClearHistory={handleClearHistory}
              onScanNfc={handleScanNfc}
              isScanningNfc={isScanningNfc}
            />
          </div>
        </div>
      </main>

      <Footer
        lang={state.lang}
        canInstall={Boolean(installPrompt)}
        onInstall={handleInstallPwa}
      />

      {/* Modals */}
      <NfcInfoModal
        open={nfcModalOpen}
        lang={state.lang}
        onClose={() => setNfcModalOpen(false)}
      />

      <LowBalanceModal
        open={lowBalanceModalOpen}
        balance={state.balance ?? 0}
        passFare={trip.passFare}
        lang={state.lang}
        onCancel={() => setLowBalanceModalOpen(false)}
        onQuickRecharge={(amount) => {
          handleRecharge(amount);
          setLowBalanceModalOpen(false);
        }}
        onConfirmDeduct={() => {
          setLowBalanceModalOpen(false);
          executeDeductTrip();
        }}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#111A16] px-4 py-2 text-xs font-bold text-white shadow-lg dark:bg-emerald-100 dark:text-[#0B120F]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
