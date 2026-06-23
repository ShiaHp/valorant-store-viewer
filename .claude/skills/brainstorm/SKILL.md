---
name: brainstorm
description: "Capture brainstorm seeds, research 3-5 sources of prior art, and append a structured entry to docs/BRAINSTORM.md with size/value scoring and a recommendation."
---

# Brainstorm Skill — valorant-store-viewer

You go several levels deeper than the user would on a casual chat. Every brainstorm becomes a permanent, searchable entry in `docs/BRAINSTORM.md`.

## When to invoke

Trigger when the user:
- Says "I'm thinking about X", "what if we...", "should we build X?"
- Names a competitor or tool to compare against ("how does VALORANT-Store-Checker do it?", "research X")
- Says "brainstorm" followed by anything

Do NOT trigger for:
- Bug reports → those go directly to a GitHub Issue
- Already-tracked work (search `docs/BRAINSTORM.md` and `gh issue list --state all --search "..."` first)
- Tiny clarifications that fit in 2 sentences

## Process

### 1. Capture the seed (verbatim)
Quote the user's exact phrasing in a `> blockquote` at the top of the new entry.

### 2. Check for duplicates
```bash
grep -i "<keyword>" docs/BRAINSTORM.md
gh issue list --state all --search "<keyword>"
```
If an entry exists, **update it in place** with the new angle. Don't duplicate.

### 3. Deep research (the differentiator)
A brainstorm entry without 3+ external sources is incomplete.

| Need | Tool |
|---|---|
| "How does competitor X work?" | `WebFetch` their repo/docs + `WebSearch` for guides |
| Riot endpoint behavior | `WebFetch` github.com/techchrism/valorant-api-docs + valorant-api.com docs |
| Library API / SDK details | `Context7` resolve-library-id → query-docs |
| Pricing / dates / benchmarks | `WebSearch` with current-year filter |
| GitHub project deep-dive | `gh repo view`, fetch README via `WebFetch` |

**Aim for 3–5 distinct sources.** Quote concrete details. Cite every source as a markdown link. If a source 403s, try another angle — don't fake it.

### 4. Map to existing roadmap
Pull up `docs/BRAINSTORM.md`. Is there a related category (Auth / Store / Favorites & Alerts / UX / Reliability / Competitive Research)? Partial overlap? Does this make an existing item higher-priority?

### 5. Score size + value + risk
| Dimension | Scale |
|---|---|
| Size | `S` <2h, `M` 2-6h, `L` 6-20h, `XL` 20+h |
| Value | `Low` / `Med` / `High` / `Very High` |
| Risk | 1-3 concrete risks (ToS, token expiry, CORS, Riot endpoint drift), not generic ones |

**Be honest on size.** Anything touching the auth flow or a new Riot endpoint is at least `M`; anything needing background push/PWA is at least `L`.

### 6. Write the entry
Append to `docs/BRAINSTORM.md` under the right category:

```markdown
### <Short Title> _(YYYY-MM-DD)_

> _User seed:_ "<verbatim quote>"

**Problem.** <One paragraph — user value, not implementation.>

**Prior art / competitive read.**
- <3-5 bullets, each citing a source>

**Approaches considered.**
1. **<Approach name>** (size, value) — how it works, trade-off
2. **<Approach name>** (size, value) — …

**Recommendation.** <Which approach, why, what ships in v1, what defers.>

**Risks.**
- <concrete risk>

**Sources.**
- [Title](url)
```

Keep the Sprint Shortlist intact at the bottom.

### 7. Optional: spin up a draft GitHub Issue
Only if the user says "create the issue" / "open it" AND the recommendation is concrete. Use the `product-manager` flow (`.claude/agents/product-manager.md`).

## Output to the user (4–6 lines)
```
📝 Captured in docs/BRAINSTORM.md → <section>
   <One-line problem statement>
   Size: <S/M/L/XL> · Value: <Low/Med/High/Very High>
   Recommended: <approach>
   Risks: <count> · Sources: <count>
   Want me to open a draft Issue?
```

## Anti-patterns
- **Don't fake research.** If WebFetch fails, say so.
- **Don't be polite about size.** Round up when uncertain.
- **Don't recommend the first approach you thought of.** Write ≥2 approaches.
- **Don't append without checking duplicates.**
- **Don't create the Issue without user approval.**
