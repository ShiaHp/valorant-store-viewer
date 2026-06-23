# Brainstorm & Roadmap — valorant-store-viewer

Living backlog of ideas. The `brainstorm` skill appends structured entries here.
Captured by agents and humans; the Sprint Shortlist at the bottom feeds the PM agent.

---

## Auth

### Unofficial client auth flow _(2026-06-23)_

> _Seed:_ "Riot account using oauth to get user specific"

**Problem.** Players want their *own* store, which requires authenticating as that
player. Riot's official RSO/Developer OAuth only returns identity scopes — it cannot
read the storefront.

**Prior art / competitive read.**
- Discord bots like *VALORANT-Store-Checker-Discord-Bot* use the username/password
  cookie flow (`auth.riotgames.com/api/v1/authorization`) + entitlements token.
- `techchrism/valorant-api-docs` documents the auth + storefront contracts the game uses.
- *valorant-api.com* provides all static asset metadata (CORS-friendly, no auth).

**Approaches considered.**
1. **Unofficial client flow** (M, Very High) — only option that reads the store. ToS grey area.
2. **RSO OAuth only** (S, Low) — compliant but cannot read the store; demo-only.

**Recommendation.** Unofficial flow behind a stateless proxy; tokens browser-only.
Keep the repo private. (Chosen.)

**Risks.** ToS; token TTL ≈1h; MFA branch; Riot endpoint drift.

**Sources.**
- [valorant-api-docs](https://github.com/techchrism/valorant-api-docs)
- [valorant-api.com](https://valorant-api.com)

---

## Favorites & Alerts

### Closed-tab notifications _(2026-06-23)_

> _Seed:_ "mark for their favorite gun to come in shop"

**Problem.** Users want to be told when a wanted skin is in their store, ideally even
when the app isn't open. A pure client app (no backend) can't push to a closed tab.

**Approaches considered.**
1. **In-app + Web Notification while open** (S, High) — fire on login + daily reset. v1.
2. **PWA + Periodic Background Sync** (L, Med) — limited browser support, no guarantees.
3. **Add a tiny push backend** (L, Med) — contradicts the no-backend constraint.

**Recommendation.** Ship #1 in v1; document #2 as a stretch. Revisit a backend only if
users demand closed-tab push.

**Risks.** Background sync support is spotty; would reintroduce server state.

**Sources.**
- [MDN: Notifications API](https://developer.mozilla.org/docs/Web/API/Notifications_API)
- [MDN: Periodic Background Sync](https://developer.mozilla.org/docs/Web/API/Web_Periodic_Background_Synchronization_API)

---

## Sprint Shortlist (feeds the PM agent)

- [ ] **VSV-2** Auth proxy (cookie flow → tokens) — M / P1
- [ ] **VSV-3** MFA handling + session persistence (browser) — M / P1
- [ ] **VSV-4** Storefront proxy route — M / P1
- [ ] **VSV-5** Resolve store UUIDs against valorant-api.com assets — M / P1
- [ ] **VSV-6** Store dashboard (daily + bundles + countdowns) — M / P1
- [ ] **VSV-7** Favorites: browse/search skins + localStorage persistence — M / P2
- [ ] **VSV-8** Favorite-in-store detection + Web Notifications — S / P2
- [ ] **VSV-9** Night Market support — M / P3
- [ ] **VSV-10** Responsive polish + empty/error/loading states — S / P2
