# 🏟 Sports Overlap Finder — Desktop App

A native desktop app (macOS DMG + Windows EXE) that finds when two sports teams are in the same city or state, or shows all games happening in any US state during a given week.

## Modes

**Mode A — Two Teams**: Select any two teams across NFL, NBA, MLB, NHL, MLS, F1, or NASCAR and a week. The app finds every game each team plays and highlights any city or state overlaps.

**Mode B — By State**: Select a US state and a week. The app returns every professional sports event across all seven leagues happening in that state.

## Requirements to Build

- **Node.js 18+** — https://nodejs.org
- **npm 9+** (included with Node.js)
- **Anthropic API key** — https://console.anthropic.com

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run in development mode
npm start

# 3. Build installers
npm run dist:mac    # → dist/Sports Overlap Finder.dmg
npm run dist:win    # → dist/Sports Overlap Finder Setup.exe
npm run dist        # → both platforms (requires macOS for DMG)
```

## First Launch

1. Open the app
2. Paste your Anthropic API key into the field at the top and click **Save**
3. Choose Mode A or Mode B
4. Fill in your selections and click **Find**

Your API key is saved locally in the app's storage and never sent anywhere except the Anthropic API.

## Build Notes

### macOS
- Building a DMG requires macOS
- Universal binary (Intel + Apple Silicon) is produced by default
- You may see a Gatekeeper warning on first launch — right-click the app and choose Open

### Windows
- Building an EXE installer works on Windows or macOS (via Wine/cross-compile)
- The NSIS installer lets users choose install directory and creates Start Menu + Desktop shortcuts

### Icons
The included placeholder icons work for development. For a production build:
1. Create a 1024×1024 PNG at `assets/icon.png`
2. Run: `npx electron-icon-builder --input=assets/icon.png --output=assets`

## Project Structure

```
sports-overlap-finder/
├── main.js          ← Electron main process + Anthropic API calls
├── preload.js       ← Secure IPC bridge
├── package.json     ← Dependencies + electron-builder config
├── src/
│   ├── index.html   ← App UI
│   ├── renderer.js  ← UI logic, prompts, result rendering
│   └── styles.css   ← Dark theme styles
├── assets/
│   ├── icon.png     ← Replace with your 1024×1024 icon
│   ├── icon.ico     ← Windows icon
│   └── icon.icns    ← macOS icon
└── dist/            ← Built installers (created after npm run dist)
```

## How It Works

- The UI runs as a web page inside Electron (Chromium)
- When you search, the app calls the **Anthropic Claude API** directly from the Electron main process (Node.js) — no CORS issues, no proxy needed
- Claude uses its knowledge of current sports schedules to find games and overlaps
- Results are rendered in a clean dark-themed interface

## API Key Security

- Stored in the app's local Electron storage
- Only sent over HTTPS to `api.anthropic.com`
- Never logged or shared

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Invalid API key" | Check key at console.anthropic.com |
| Build fails on Windows | Run `npm install --platform=win32 --arch=x64` |
| DMG not created on Windows | Build DMG only on macOS |
| App won't open on macOS | Right-click → Open, or System Settings → Privacy → Allow |
