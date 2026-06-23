# VALORANT Store Viewer

> View your VALORANT **daily store** and **featured bundles** in the browser, favorite
> the skins you want, and get **alerted** when one shows up in shop.

**Unofficial tool — not affiliated with or endorsed by Riot Games.** It uses Riot's
internal in-game client endpoints (the public RSO/Developer API does not expose the
store). Use at your own risk; this repo is private for that reason.

## Screenshots

### Daily Store
The four daily skin offers (with content-tier accents and a reset countdown) plus featured bundles.

![Daily Store](docs/screenshots/daily-store.png)

### Featured Bundles
Each bundle's contents, total VP, and countdown — click the banner or **Quick look** to see every item; click a chip to preview just one (with its showcase video when available).

![Featured Bundles](docs/screenshots/featured-bundles.png)

### Weapon Preview
Click any skin to inspect it — plays the in-game showcase video, with VALORANT-style
**Levels** and **Variants** (chroma) selectors to switch between each clip.

![Weapon preview](docs/screenshots/preview.png)

### Owned
Every skin on the account, badged **Owned**, with search.

![Owned skins](docs/screenshots/owned.png)

### Favorites
Browse the full skin catalog and star the skins you want alerts for — click art to preview, the heart to favorite.

![Favorites](docs/screenshots/favorites.png)

### Search
Filter the catalog by skin or weapon name.

![Favorites search](docs/screenshots/favorites-search.png)

## How it works
- **No backend datastore.** Your Riot tokens live only in your browser.
- Next.js API routes act as a **stateless proxy** to Riot (browsers can't call
  `auth.riotgames.com` / `pd.<shard>.a.pvp.net` directly due to CORS).
- Skin/bundle artwork + metadata come from the public, CORS-friendly
  [valorant-api.com](https://valorant-api.com).

## Stack
Next.js 14 (App Router) · React 18 · TypeScript 5.6 (strict) · Tailwind CSS 3 · vitest

## Getting started
```bash
npm install
cp .env.example .env        # optional overrides only — no secrets needed
npm run dev                 # http://localhost:3000
```

## Scripts
| Command | What |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `next lint` |
| `npm run test` | vitest |

## Testing the app

```bash
npm run test        # unit tests over src/lib (auth parsing, resolution, favorites…)
npm run typecheck   # strict tsc
npm run dev         # then open http://localhost:3000/store and sign in
```

**Signing in (Riot OAuth — no password typed into this app):**
1. Click **Sign in with Riot** — a new tab opens Riot's *own* login page.
2. After you log in, Riot redirects to `http://localhost/redirect#access_token=…`. That page
   shows a **"can't reach this page"** error — expected. Copy the **full URL** from the address bar.
3. Paste it back into the app. It extracts the short-lived token and loads your store. Your Riot
   **password is only ever entered on Riot's page**, never here.

The `/store` page is the full experience: your **Daily Store**, **Night Market** (only when
active), and **Featured Bundles**; switch to the **Favorites** tab to browse/search the whole skin
catalog and star skins, then get an in-app banner + Web Notification when a favorite is in shop.

> Why paste? Riot pins the OAuth redirect to `http://localhost/redirect` and a deployed website
> can't capture that callback (the token lives in the URL fragment, which browsers never send to a
> server). A desktop/Electron build could auto-capture it; on the web, paste is the reliable path.

> **Notifications limitation:** with no backend, alerts only fire while the app is open
> (on sign-in and on the daily-reset tick). Background/closed-tab push would need a PWA
> + a server, which is out of scope for v1.

## Deployment

This app **cannot** run on GitHub Pages — the `/api/riot/*` routes need a Node server
(they manage the Riot cookie flow). Deploy to a host with Node/serverless support:

- **Vercel (recommended):** import the repo at [vercel.com/new](https://vercel.com/new);
  Next.js is auto-detected, no config needed. You get a free `*.vercel.app` URL.
- **Netlify / Render** also work (free tiers; Render free dynos cold-start).

No environment variables are required. ⚠️ This is an unofficial, ToS-grey tool that
handles real Riot passwords — keep any deployment **private / personal-use** and be aware
Riot may ban accounts for unofficial-client usage.

## Project layout
```
src/
├── lib/          logic + Riot/asset clients (no React)
├── app/          pages + /api/riot/* stateless proxies
└── components/   presentational React
```
See [`CLAUDE.md`](./CLAUDE.md) for architecture detail and [`PRD.md`](./PRD.md) for requirements.

## Autonomous dev team
This repo ships an 8-agent Claude Code team under [`.claude/`](./.claude/README.md).
Run `/loop` with the prompt in [`.claude/AUTORUN.md`](./.claude/AUTORUN.md) to have it
pick up GitHub Issues and ship PRs end-to-end.

## Security
Never commit credentials. Tokens are per-session and browser-only. API routes persist
nothing. See the credential-hygiene rules in [`.claude/agents/common-rules.md`](./.claude/agents/common-rules.md).

## Legal
This project is for personal/educational use. Riot Games has not endorsed it. Respect
[Riot's Terms of Service](https://www.riotgames.com/en/terms-of-service).
