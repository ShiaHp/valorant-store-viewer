# PRD — VALORANT Store Viewer

## 1. Summary
A private web app that lets a VALORANT player sign in with their Riot account and
instantly see **today's store**, the **featured bundle(s)**, and a **favorites
watchlist** that alerts them when a skin they want shows up in shop — without opening
the game.

## 2. Goals & Non-Goals

**Goals**
- View the daily store (4 skin offers) with art, weapon, skin name, VP price, content tier.
- View featured bundle(s): contents, total/discounted price, time remaining.
- Favorite any skin and get notified when it (any level) appears in the daily store.
- Show the Night Market when the event is active (stretch).
- Be intuitive: one sign-in, one dashboard, clear countdowns, obvious favorite toggles.

**Non-Goals (v1)**
- Buying/spending VP (read-only; Riot has no purchase API for third parties).
- Storing anything on a server (no DB, no account system of our own).
- Background push when the browser/tab is closed (see §6 constraint).
- Mobile-native apps (responsive web only).

## 3. Users
- A VALORANT player who wants to check their store from a browser and never miss a
  wanted skin. Single-user-per-browser; multiple Riot accounts supported via
  PUUID-namespaced local storage.

## 4. Auth (unofficial Riot client flow)
RSO/Developer OAuth does **not** expose the store. We use the in-game client flow:
1. `POST auth.riotgames.com/api/v1/authorization` — cookie handshake.
2. `PUT  .../authorization` `{type:'auth',username,password}` → access token in
   redirect fragment, **or** `{type:'multifactor'}` (2FA).
3. `PUT  .../authorization` `{type:'multifactor',code}` if 2FA.
4. `POST entitlements.auth.riotgames.com/api/token/v1` → entitlements token.
5. PUUID = `sub` claim of the access-token JWT.
6. Shard: user-selected (na/eu/ap/kr) or resolved via riot-geo.

All of this runs through stateless Next.js API routes (browser → proxy → Riot). The
browser keeps the tokens (localStorage/memory); **nothing is stored server-side**.

## 5. Functional Requirements

### FR-1 Sign in
- Username + password + shard selector; MFA code prompt when required.
- On success, persist session (browser-only), route to the store dashboard.
- Clear, friendly errors (bad creds, rate-limited, MFA wrong, token expired).

### FR-2 Daily store
- Show the 4 daily offers: art, weapon, skin name, VP, content-tier accent.
- Countdown to the daily reset.
- Each card has a favorite toggle (♥).

### FR-3 Featured bundles
- Show each featured bundle: banner art, name, item chips, total/discounted VP,
  countdown to bundle expiry.

### FR-4 Favorites & alerts
- Browse/search all skins (from valorant-api.com) and favorite them.
- Favorites list persists per-PUUID in localStorage.
- On login and on each daily reset while the app is open, detect favorites present in
  the store and fire a Web Notification + in-app banner.

### FR-5 Night Market (stretch)
- When `BonusStore` is present, show discounted offers with original/discounted VP.

## 6. Constraints & Risks
- **ToS grey area**: unofficial endpoints. Private repo; no public hosted instance.
- **No closed-tab push** without a backend/push service: v1 alerts require the app open.
  PWA + Periodic Background Sync is a documented stretch (limited browser support).
- **Token TTL ≈ 1h**: handle expiry with a re-auth prompt.
- **Endpoint drift**: Riot may change shapes; isolate parsing in `src/lib/store`.
- **Client version freshness**: always pull from valorant-api.com.

## 7. Success Criteria
- A user signs in (incl. MFA) and sees their real daily store + bundle in < 5s.
- Favoriting a skin that's in today's store produces a notification on next load.
- `npm run typecheck && npm run build && npm run test` all pass; CI is green.
- No token/credential is ever logged or persisted server-side.

## 8. Milestones → maps to GitHub Issues
- **M1 Foundation** (done in scaffold): Next.js + Tailwind + types + lib contracts + UI shell.
- **M2 Auth** (VSV-2, VSV-3): auth proxy + MFA + session handling.
- **M3 Store** (VSV-4, VSV-5, VSV-6): store proxy + UUID→asset resolve + dashboard.
- **M4 Favorites & Alerts** (VSV-7, VSV-8): favorites browser + notifications.
- **M5 Polish** (VSV-9, VSV-10): Night Market, responsive/empty/error states, CI.
