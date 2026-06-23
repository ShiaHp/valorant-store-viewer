# VALORANT Store Viewer

> View your VALORANT **daily store** and **featured bundles** in the browser, favorite
> the skins you want, and get **alerted** when one shows up in shop.

**Unofficial tool — not affiliated with or endorsed by Riot Games.** It uses Riot's
internal in-game client endpoints (the public RSO/Developer API does not expose the
store). Use at your own risk; this repo is private for that reason.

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
