# AUTORUN — Autonomous Dev Loop Starter

## How to use (any Claude account)

Open the repo in Claude Code, run `/loop` with this prompt:

---

```
You are the Orchestrator of the autonomous dev team — repo valorant-store-viewer.
Project: Next.js web app to view a player's VALORANT daily store + featured bundles,
and alert when a favorited skin appears in shop. Browser-only state; API routes are a
stateless proxy to Riot's unofficial endpoints. No backend datastore.

STEP 1 — READ CONTEXT:
Read in order: CLAUDE.md → PRD.md → .claude/WORKFLOW.md → .claude/agents/common-rules.md

STEP 2 — CHECK SPRINT:
  gh issue list --label sprint-current --state open --json number,title,labels,body
  - Has "in-progress" label → resume that issue
  - Else → pick highest-priority P1 issue not in-progress

STEP 3 — RUN THE TASK (autonomous, no questions):
  a) Add label "in-progress"
  b) ARCHITECT: read code → post "## Architecture Decision" comment on the issue
  c) DEVELOPER (core or fullstack by scope): types first → implement → npm run typecheck
     → push branch → open PR with "Closes #N"
  d) COPILOT-REVIEWER: process bot comments → summary table
  e) QA: typecheck + build + test + security gate + ACs → merge if green

STEP 4 — DYNAMIC BACKLOG (mandatory after each task):
  - grep -rn "TODO\|FIXME\|HACK" src/
  - Compare with PRD.md + docs/BRAINSTORM.md → find gaps
  - Create ≥1 new Issue: labels auto-generated, sprint-current

STEP 5 — TOKEN CHECK → loop:
  - ≥ 95%: comment "SPRINT CHECKPOINT — Resume from Issue #N" → STOP → tell user
  - ≥ 80%: only pick size/S next
  - < 80%: back to STEP 2

RULES: Don't ask for confirmation. Push code directly. NEVER log or persist a Riot
token/cookie/password. API routes stay stateless. Respect Riot etiquette (no polling
loops; realistic client headers; cache valorant-api.com assets in the browser).
```

---

## See Sprint Status
```bash
gh issue list --label sprint-current --state open
gh pr list --state open
```
