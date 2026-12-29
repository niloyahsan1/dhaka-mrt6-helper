# Dhaka Metro Rail (MRT-6) Fare & Rapid Pass Helper

A fast, minimalist, **offline-first Progressive Web App (PWA)** for **Dhaka Metro Rail (MRT Line-6)** commuters. Zero ads, zero login — designed to keep working underground without signal.

## Features

- **Tap-to-Pick Route & Fare Calculator**
  - All **16 operational stations** (Uttara North → Motijheel), with Kamalapur included as a disabled **Coming Soon** extension node.
  - Vertical MRT-6 line map picker, quick From/To dropdowns, one-tap **Swap**, and **Favorite Commute** shortcut.
  - Official DTCA single-journey fares (`৳20`–`৳100`), automatic **10% MRT / Rapid Pass discount** (`৳18`–`৳90`), per-trip & monthly savings (`2×/day, 22 days`), and estimated travel time.
- **Live Schedule & Last-Train Alerts (`GMT+6`)**
  - Real-time status badge (*Running Now*, *Peak Hours*, *Last Train Soon*, or *Service Closed*) based on Dhaka time (`Asia/Dhaka`).
  - First/last train times for both directions (*Uttara North → Motijheel* and *Motijheel → Uttara North*), headway intervals, and Friday afternoon schedule note.
- **Rapid Pass / MRT Pass Virtual Wallet (NFC-Ready)**
  - Works on all browsers and iPhones via manual balance entry stored in `localStorage`.
  - Smart affordability check on every route (*trips covered* or *low balance shortfall*).
  - One-tap **Deduct Trip Fare** (with negative-balance confirmation guard), quick **+ Add Recharge** chips (`+৳100`, `+৳200`, `+৳500`, `+৳1,000`) + custom amount, and a recent activity log (last 20 entries with undo/clear).
  - **Scan Card (NFC)** button wired to `scanFeliCaCard()` for future Capacitor Android `NfcF` (Sony FeliCa) integration, with a clear browser limitation modal on web.
- **Built for Dhaka Commuters**
  - **EN | বাংলা** language toggle with localized Bengali digits (`০–৯`) and 12-hour time formatting.
  - **Light / Dark** mode with signature MRT-6 green (`#007A4D`).
  - Full offline caching via service worker (`manifest.webmanifest` + Workbox precache).

## Tech Stack

- **UI & Build:** React 18, TypeScript, Vite 6
- **Styling:** Tailwind CSS v4, Lucide Icons
- **PWA / Offline:** `vite-plugin-pwa` (Workbox `autoUpdate`)
- **Testing:** Vitest

## Quick Start

```bash
git clone https://github.com/niloyahsan1/dhaka-mrt6-helper.git
cd dhaka-mrt6-helper
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

For full local setup on another PC, customizing schedules/fares, testing offline mode, and wiring the Android NFC-F bridge, see [DEVELOPMENT.md](./DEVELOPMENT.md).

## Disclaimer

Independent helper app — not affiliated with DMTCL/DTCA. Always check station boards for official timing and fare changes.
