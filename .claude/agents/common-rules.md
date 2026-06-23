# Common Rules — All Agents (valorant-store-viewer)

## 1. Read `CLAUDE.md` first (mandatory)
Then read this file. Both define the non-negotiable constraints below.

## 2. TypeScript Strict
- `strict: true` + `noUncheckedIndexedAccess: true`
- No `any` — use `unknown` and narrow
- Run `npm run typecheck` after every change — zero errors before pushing

## 3. Immutability
```typescript
// ❌ obj.field = value
// ✅ const updated = { ...obj, field: value }
```

## 4. File Size: max 800 lines, target 200–400

## 5. Credential Hygiene (CRITICAL — replaces the old "prompt caching" rule)
- **No backend datastore.** Riot tokens/cookies/passwords live ONLY in the browser
  (in-memory or `localStorage`). API routes are a *stateless proxy* — they forward
  a request and return the response; they persist NOTHING.
- **Never log a token, cookie, password, or full PUUID.** Use `redactToken()` from
  `src/lib/riot/headers.ts` when a debug line must reference one.
- **Never commit** `.env`, real credentials, or captured Riot responses containing tokens.
- Access tokens expire (~1h) — handle expiry, never try to refresh server-side.

## 6. Riot API Etiquette (unofficial endpoints)
- Send a realistic client `User-Agent` + `X-Riot-ClientVersion` + `X-Riot-ClientPlatform`
  on storefront calls (see `src/lib/riot/headers.ts`).
- Don't hammer Riot: one storefront fetch per login + per daily reset. No polling loops.
- Pull the live client version from `https://valorant-api.com/v1/version`; don't hardcode.
- Asset lookups go to `valorant-api.com` (public, CORS-friendly) — cache them in the
  browser and refresh only when the client version changes. Never proxy asset calls.

## 7. Git
```
Branch:  feat/VSV-XX-slug
Commit:  feat(VSV-XX): description
PR:      [VSV-XX] Description   (body must contain "Closes #XX")
```

## 8. Architecture Boundaries
- `src/lib/` = pure logic + clients (no React). Owned by `core-developer`.
- `src/app/` + `src/components/` = pages, API routes, UI. Owned by `fullstack-developer`.
- API routes (`src/app/api/**`) are stateless proxies only — no business state.

## 9. Error Handling
- Validate at boundaries (route inputs, Riot responses, user input).
- Map Riot/proxy failures to friendly UI messages; log detail server-side (redacted).
- Never silently swallow errors.

## 10. Security (before commit)
- [ ] No hardcoded secrets, no committed tokens/credentials
- [ ] All inputs validated at API-route boundaries
- [ ] Error messages don't leak tokens or internal detail
- [ ] Nothing persisted server-side
