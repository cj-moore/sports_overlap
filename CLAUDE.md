# Claude Code instructions

This file is read by **Claude Code** when working in this repo. It gives Claude the context to navigate quickly without re-reading the whole codebase.

## What this project is

Sports Overlap Finder — a real-time sports schedule tool. Three deployment targets share a common UI architecture and the same data layer:

1. **Web** (`web/index.html`) — single self-contained HTML file, the canonical implementation
2. **Android** (`android/`) — native Kotlin app that wraps the web UI in a WebView and uses a JavaScript bridge for native HTTP (avoids CORS)
3. **Desktop** (`desktop/`) — Electron app using Node.js main process for HTTP (also avoids CORS)

## Architecture rules

- **Source-of-truth code lives in `web/index.html`**. All UI/logic changes should be made there first.
- The Android `app/src/main/assets/index.html` and the desktop `src/index.html` are derivatives — when modifying logic, sync them from `web/index.html` and adjust only the API-call bridge.
- The three platforms differ ONLY in how they call the Anthropic / ESPN / TheSportsDB APIs:
  - Web → `fetch()` with CORS proxy fallback
  - Android → `AndroidBridge.callXxx()` → native OkHttp in Kotlin
  - Electron → `electronAPI.xxxQuery()` → Node `https` module in main process

## Key files

| File | Purpose |
|------|---------|
| `web/index.html` | Main app — single file with embedded CSS + JS |
| `android/app/src/main/java/com/sportsoverlap/finder/MainActivity.kt` | Android native bridge |
| `android/app/src/main/assets/index.html` | Android WebView UI |
| `desktop/main.js` | Electron main process |
| `desktop/preload.js` | Electron contextBridge |
| `desktop/src/index.html` | Electron renderer UI |

## Modes (4 tabs in the UI)

| Mode | Function | Code locator |
|------|----------|--------------|
| A | Two-team overlap | `async function runA()` |
| B | All games in a state | `async function runB()` |
| C | Single-team schedule | `async function runC()` |
| D | Cluster finder (2+ teams converge) | `async function runD()` |

## Data layer

- `fetchLeagueWeek(lgKey, dates, logFn)` — per-league ESPN → TSDB fallback
- `_fetchLeagueESPN()` / `_fetchLeagueTSDB()` — internal fetchers
- `dedup(events)` — uses `gameSignature()` for cross-source dedup
- `matchTeam(game, name)` — fuzzy team-name match (length floor of 4 on substring matches prevents false positives like `"NE"` ⊂ `"newyorkredbulls"`)
- `homeAway(game, name)` — returns 'home' / 'away' / '' for a given team
- `resolveTeamDayConflicts(games, teamName)` — drops impossible duplicates (same team, same day, different cities)

## CORS strategy

The web app races 7 proxy strategies on first request and locks in whichever responds first (see `PROXIES` array and `raceProxies()`). Native Android / Electron bypass CORS entirely.

## Build / run

- **Web**: `cd web && python3 -m http.server 8080`
- **Android**: open `android/` in Android Studio → Build → APK
- **Desktop**: `cd desktop && npm install && npm start`

## Style preferences

- Keep `web/index.html` as a single self-contained file. No external JS modules. No build step.
- CSS uses custom properties for theming (see `:root` declarations).
- All new features must work across all three deployments.

## Known quirks

- ESPN's racing endpoints (F1, NASCAR) often return 0 events even mid-season — the TSDB fallback is required for racing data.
- ESPN returns state as a 2-letter abbreviation or full name depending on endpoint — `parseESPNEvent()` normalizes to full name.
- TheSportsDB doesn't return state directly — `parseTSDBEvent()` looks it up via `CITY_STATE` map (incomplete; only major sports cities).

## Credits

Created by Christian J Moore · Moore Media
