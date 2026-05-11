# Sports Overlap Finder

A real-time sports schedule intelligence tool that finds when two teams converge in the same city or state, lists all pro sports games in a state, surfaces single-team schedules, and detects multi-team clusters across all 7 major leagues.

**Live data from ESPN's public scoreboard API** with automatic fallback to TheSportsDB. No API key required for end users.

## Leagues covered

🏈 NFL · 🏀 NBA · ⚾ MLB · 🏒 NHL · ⚽ MLS · 🏎 F1 · 🏁 NASCAR

## Project layout

| Folder | What's in it |
|--------|--------------|
| [`web/`](./web) | Single-file HTML web app — open `index.html` in any modern browser |
| [`android/`](./android) | Native Android app (Kotlin + WebView). Build with Android Studio. See [`android/BUILD.md`](./android/BUILD.md) |
| [`desktop/`](./desktop) | Electron desktop app for Windows/macOS. See [`desktop/README.md`](./desktop/README.md) |
| [`docs/`](./docs) | Visual build guides |

## Features

- **Mode A — Two Teams** — pick any two franchises and a date range (3 / 7 / 14 / 30 days), highlights every day both land in the same city or state
- **Mode B — By State** — every pro game across all 7 leagues happening in a chosen state for the selected week
- **Mode C — Team Schedule** — full week-by-week schedule for any single team
- **Mode D — Cluster Finder** — sweeps all 7 leagues, flags every city or state where 2+ teams converge on the same day (with optional city/state filter)

## How the data layer works

Each league independently tries ESPN first, falls back to TheSportsDB only if ESPN returns 0 events (typical for F1/NASCAR endpoints). A single game appears from exactly one source — no cross-source duplicates.

CORS is handled by a parallel-race strategy across 7 proxy paths: direct → corsproxy.io → allorigins (raw + get) → codetabs → cors.sh → corsproxy.org. The first successful path is reused for the rest of the session.

## Local development

The web app is a single self-contained HTML file. For best results serve it over `http://` instead of `file://`:

```bash
cd web
python3 -m http.server 8080
# then open http://localhost:8080
```

## Hosting

The app is a static file — drop it onto any static host. Easiest options:

- **Netlify Drop** — drag `web/index.html` (rename to `index.html`) onto [app.netlify.com/drop](https://app.netlify.com/drop)
- **Cloudflare Pages** — connect this repo, set build output to `web/`
- **GitHub Pages** — enable Pages with `/web` as the source folder
- **Vercel** — import this repo, set output dir to `web/`

## Credits

Created by **Christian J Moore** · Moore Media

## License

MIT — see [LICENSE](./LICENSE)
