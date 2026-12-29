# Development Guide

Everything you need to clone, run, customize, and sync **Dhaka Metro Rail (MRT-6) Fare & Rapid Pass Helper** on another PC.

---

## 1. Prerequisites

- **Git**
- **Node.js** `v20+` recommended (built and tested with Node `v23.6.1` and npm `10.9.2`)

Check your versions:

```bash
git --version
node -v
npm -v
```

---

## 2. Setup on Another PC

```bash
# 1. Clone the repository
git clone https://github.com/niloyahsan1/dhaka-mrt6-helper.git
cd dhaka-mrt6-helper

# 2. Install dependencies
npm install

# 3. Start the local dev server (http://localhost:5173)
npm run dev
```

To run tests and create a production build:

```bash
npm test          # Run Vitest unit tests once
npm run build     # Type-check (tsc -b) + Vite production build + PWA assets
npm run preview   # Serve dist/ locally (default: http://localhost:4173)
```

---

## 3. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server with hot reload on `http://localhost:5173` |
| `npm test` | Runs Vitest unit tests (`src/utils/mrtLogic.test.ts`) |
| `npm run build` | Type-checks TypeScript and builds production + PWA bundle into `dist/` |
| `npm run preview` | Serves the built `dist/` bundle locally for PWA & offline testing |
| `node scripts/generate-icons.mjs` | Regenerates `public/icons/mrt-icon-192.png` and `mrt-icon-512.png` |

---

## 4. Project Structure

```text
dhaka-mrt6-helper/
├── public/
│   └── icons/
│       ├── mrt-icon.svg            # Vector app icon
│       ├── mrt-icon-192.png        # Generated 192×192 PWA icon
│       └── mrt-icon-512.png        # Generated 512×512 PWA icon
├── scripts/
│   └── generate-icons.mjs          # Zero-dependency PNG icon generator
├── src/
│   ├── config/
│   │   └── mrtData.ts              # STATIONS, FARE_MATRIX, SCHEDULE, FARE_CONFIG
│   ├── i18n/
│   │   └── translations.ts         # EN | বাংলা dictionary & digit/time formatters
│   ├── services/
│   │   └── felicaNfc.ts            # Native Android NFC-F (FeliCa) adapter hook
│   ├── utils/
│   │   ├── mrtLogic.ts             # Fare math, Dhaka GMT+6 status & affordability
│   │   ├── mrtLogic.test.ts        # Unit tests for data integrity & business logic
│   │   └── storage.ts              # localStorage persistence (mrt6_helper_state_v1)
│   ├── components/
│   │   ├── Header.tsx              # Branding, offline badge, EN/বাংলা & theme toggles
│   │   ├── LiveStatusBanner.tsx    # Live Dhaka time pill & expandable timetable
│   │   ├── FareOutputCard.tsx      # Single vs. pass fare, savings & affordability
│   │   ├── RouteSelector.tsx       # Dropdowns, swap, favorite & line map picker
│   │   ├── RapidPassWallet.tsx     # Balance card, recharges, NFC & activity log
│   │   ├── NfcInfoModal.tsx        # Browser Web NFC / FeliCa limitation modal
│   │   ├── LowBalanceModal.tsx     # Guard before deducting into negative balance
│   │   └── Footer.tsx              # PWA install trigger & disclaimer
│   ├── App.tsx                     # Root state orchestration & modals/toasts
│   ├── index.css                   # Tailwind v4 setup, fonts & MRT-6 theme rules
│   ├── main.tsx                    # React mount + service worker registration
│   └── vite-env.d.ts               # Vite & PWA TypeScript ambient types
├── index.html                      # Meta tags, fonts & flash-free dark mode script
├── vite.config.ts                  # Vite + Tailwind v4 + VitePWA / Workbox config
├── tsconfig.json                   # Strict TypeScript compiler options
└── package.json
```

---

## 5. Common Customization Recipes

### Update Train Times, Peak Windows, or Friday Hours
Edit **`SCHEDULE`** in [`src/config/mrtData.ts`](./src/config/mrtData.ts). Times use 24-hour `"HH:MM"` format in `Asia/Dhaka` (`GMT+6`):
- `regular`: Saturday–Thursday schedule
- `friday`: Friday afternoon schedule
- `lastTrainWarningMinutes`: Minutes before last train to trigger the amber warning (default `45`)
- `headway`: English and Bengali frequency strings (`peak`, `offPeak`, `late`)

### Update Fares or Enable Kamalapur
Edit **`STATIONS`** and **`FARE_MATRIX`** in [`src/config/mrtData.ts`](./src/config/mrtData.ts):
1. To change a fare, update **both** `FARE_MATRIX[fromIndex][toIndex]` and `FARE_MATRIX[toIndex][fromIndex]` so the matrix stays symmetric.
2. To enable Kamalapur when it opens:
   - Set `operational: true` and remove `comingSoon: true` on the `kamalapur` entry in `STATIONS`.
   - Expand `FARE_MATRIX` from `16×16` to `17×17` (add the 17th value to each existing row and add row 16 for Kamalapur).
   - Update the station-count assertions in `src/utils/mrtLogic.test.ts`.
3. Run `npm test` to verify matrix symmetry, diagonal zeros, and fare bounds.

### Edit English or Bangla UI Text
Update strings in [`src/i18n/translations.ts`](./src/i18n/translations.ts) under `TRANSLATIONS.en` and `TRANSLATIONS.bn`. Digit conversion (`toLocalizedDigits`), currency formatting (`formatTaka`), and Dhaka 12-hour times (`formatTime12h`) live in the same file.

### Regenerate PWA Icons
1. Update the vector icon at `public/icons/mrt-icon.svg` (and tweak `sampleColor` inside `scripts/generate-icons.mjs` if you want matching PNGs).
2. Run:
   ```bash
   node scripts/generate-icons.mjs
   ```

---

## 6. Testing Offline PWA Mode Locally

Service workers run against the production bundle (`dist/`), not the dev server:

```bash
npm run build
npm run preview
```

1. Open `http://localhost:4173` in Chrome.
2. Open **DevTools → Application → Service Workers** and confirm `sw.js` is activated and running.
3. Open **DevTools → Network** (or **Application → Service Workers**) and enable **Offline**.
4. Reload the page — the app, fare matrix, schedule, and saved wallet state should all load cleanly with the **Offline Mode** badge visible in the header.

---

## 7. Android Capacitor NFC-F (FeliCa) Integration

Standard web browsers cannot read raw Sony FeliCa (`NFC-F`) balance blocks. The app isolates native scanning behind [`src/services/felicaNfc.ts`](./src/services/felicaNfc.ts).

`scanFeliCaCard()` checks for either of these native hooks:
1. `window.Capacitor.Plugins.FeliCaNfc.scanCard()`
2. `window.MRT_FELICA_BRIDGE.scanFeliCaCard()`

Expected return shape:

```ts
{
  balance: number;   // Parsed Taka balance (integer)
  idm?: string;      // Optional 8-byte hex FeliCa IDm
  history?: Array<{
    amount: number;
    balanceAfter: number;
    timestamp?: string;
  }>;
}
```

### Simulate a Native NFC Scan in Chrome DevTools

Paste this into the browser console, then click **Scan Card (NFC)**:

```js
window.MRT_FELICA_BRIDGE = {
  scanFeliCaCard: async () => ({ balance: 420, idm: '0123456789ABCDEF' }),
};
```

Remove it with `delete window.MRT_FELICA_BRIDGE;` to return to standard browser mode (which shows the FeliCa explanation modal).

---

## 8. Syncing Work Between PCs

Before starting work on either PC:

```bash
git pull origin main
```

After making changes:

```bash
npm test && npm run build
git status
git add .
git commit -m "Describe your change"
git push origin main
```

> **Note:** `node_modules/` and `dist/` are ignored by `.gitignore`. Run `npm install` on a new PC or whenever `package.json` / `package-lock.json` changes.

---

## 9. Troubleshooting

- **Stale UI or cached assets after a build:** Open **DevTools → Application → Storage → Clear site data** (or unregister the service worker under **Application → Service Workers**) and hard-reload (`Ctrl+Shift+R`).
- **Reset saved wallet, favorite route, theme, and language:** Run this in DevTools Console and reload:
  ```js
  localStorage.removeItem('mrt6_helper_state_v1');
  location.reload();
  ```
- **TypeScript or Vite build fails after editing data:** Run `npm test` to catch asymmetric `FARE_MATRIX` entries, missing stations, or schedule edge cases before committing.
