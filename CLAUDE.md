# CLAUDE.md

Project context for AI sessions working in this repo.

## Project

**valorant-store-viewer** — A Next.js web app that signs a player into their Riot
account, shows their **daily VALORANT store** and **featured bundles**, lets them
**favorite skins**, and **alerts** them when a favorited skin appears in shop.

**Unofficial tool**: this uses Riot's internal in-game client endpoints, not the
public RSO/Developer API (which does NOT expose the store). Not endorsed by Riot.

## Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript 5.6** (strict + `noUncheckedIndexedAccess`)
- **Tailwind CSS 3** — VALORANT-inspired dark theme (`tailwind.config.ts`)
- **No backend datastore** — browser-only state; `/api/riot/*` are stateless proxies
- **vitest** — unit tests for `src/lib/` logic

## Architecture

```
Browser (React)
   │  login (username/password [+MFA], shard)
   ▼
/api/riot/auth   ── stateless proxy ──►  auth.riotgames.com (cookie flow)
/api/riot/store  ── stateless proxy ──►  pd.<shard>.a.pvp.net/store/v3/storefront/{puuid}
   │  tokens returned to browser (localStorage), stored NOWHERE server-side
   ▼
Browser joins store UUIDs ──► valorant-api.com (public, CORS-friendly, no auth)
   │
   ▼
Render: Daily Store · Featured Bundles · Favorites & Alerts
```

**Why the proxy?** Browsers can't call `auth.riotgames.com` / `pd.<shard>` directly
(CORS + required cookies/headers). API routes forward the request and return the
response — they persist nothing. valorant-api.com IS CORS-friendly, so asset lookups
go directly from the browser (never proxied).

## File ownership

| Path | Purpose |
|------|---------|
| `src/lib/types.ts` | Shared TS types — single source of truth |
| `src/lib/riot/endpoints.ts` | Riot + valorant-api.com URL map |
| `src/lib/riot/headers.ts` | Storefront headers + `redactToken()` |
| `src/lib/riot/auth.ts` | Unofficial client auth flow (client contract) |
| `src/lib/riot/assets.ts` | valorant-api.com asset client + level index |
| `src/lib/store/storefront.ts` | Fetch + resolve the storefront |
| `src/lib/store/favorites.ts` | localStorage favorites (browser-only) |
| `src/lib/store/notify.ts` | Web Notifications for favorites-in-store |
| `src/app/api/riot/auth/route.ts` | Stateless auth proxy (VSV-2) |
| `src/app/api/riot/store/route.ts` | Stateless storefront proxy (VSV-4) |
| `src/app/page.tsx` | Landing shell |
| `src/app/store/` | Store dashboard (client) — VSV-6 |
| `src/components/*` | Presentational React (SkinCard, BundleCard, CountdownPill) |

## Workflow
- `npm run dev` — Next dev server
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — `next build`
- `npm run lint` — `next lint`
- `npm run test` — vitest
- CI runs typecheck + lint + build + test on every PR (`.github/workflows/ci.yml`)

## Non-obvious gotchas

- **RSO OAuth can't read the store.** Only the unofficial client flow (cookie auth →
  access token + entitlements token → PD storefront) works. This is a ToS grey area;
  keep the repo private.
- **Auth cookie jar** must persist across the 3 auth calls *within one server request*.
  The browser only ever receives the final tokens.
- **MFA branch**: the password step may return `{ type: 'multifactor' }`. Handle it —
  prompt for the code, don't treat it as an error.
- **Access token TTL ≈ 1h.** No server-side refresh; re-auth when expired.
- **Storefront is UUID-only.** Daily offers reference skin *level* UUIDs; join via
  `indexByLevel()` against valorant-api.com skins. Favorites match on `levelIds`.
- **Client version** comes from `valorant-api.com/v1/version` — don't hardcode; a
  stale `X-Riot-ClientVersion` gets the storefront call rejected.
- **No polling loops on Riot.** One fetch per login + per daily reset.

## Sensitive
- No app secrets. Riot tokens are per-session, browser-only, never committed.
- `.env` is gitignored; `.env.example` documents optional overrides only.

## Conventions
- TS strict + `noUncheckedIndexedAccess` — every array/object access is `T | undefined`.
- Path aliases: `@/*`, `@lib/*`, `@components/*` (see `tsconfig.json`).
- No mutation; data flows through pure helpers.
- **Never log/persist** a token, cookie, password, or full PUUID. Use `redactToken()`.

## When making changes
- Adding a lookup field: update `src/lib/types.ts` first, then propagate.
- New Riot endpoint: add to `src/lib/riot/endpoints.ts`, reach it via a stateless proxy route.
- Adding a feature: keep `src/lib/` (logic) and `src/app`/`src/components` (UI) separate.

## Agent team
This repo ships an autonomous 8-agent dev team under `.claude/`. See
`.claude/README.md` and run `/loop` with `.claude/AUTORUN.md`.
