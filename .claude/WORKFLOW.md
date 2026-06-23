# Autonomous Agent Workflow — valorant-store-viewer

## Resume (one-step)
1. Open the repo in Claude Code
2. Run `/loop` with the prompt from `.claude/AUTORUN.md`
3. `tech-lead` reads open GitHub Issues and routes to the right specialist

## Active Team (8 agents)

| Agent | Model | Role | File |
|-------|-------|------|------|
| `tech-lead` | Opus | Orchestrator, sprint health, routing | `.claude/agents/tech-lead.md` |
| `product-manager` | Sonnet | Backlog, Issue creation, sprint refresh | `.claude/agents/product-manager.md` |
| `architect` | Opus | Interface-first design, Plan comment | `.claude/agents/architect.md` |
| `fullstack-developer` | Sonnet | Pages + API routes + components | `.claude/agents/fullstack-developer.md` |
| `core-developer` | Sonnet | `src/lib/` (Riot clients, parsing, types) | `.claude/agents/core-developer.md` |
| `copilot-reviewer` | Haiku | Process bot review comments | `.claude/agents/copilot-reviewer.md` |
| `qa-engineer` | Sonnet | Merge gate: typecheck/build/test, ACs | `.claude/agents/qa-engineer.md` |
| `devops-engineer` | Haiku | CI, Next build config, deploy | `.claude/agents/devops-engineer.md` |

## Master Flow

```
                    USER REQUEST / SPRINT TICK
                              │
                              ▼
                        ┌───────────┐
                        │ TECH LEAD │ (Opus — orchestrator)
                        └─────┬─────┘
        ┌─────────────────────┼─────────────────────┐
        │ thin backlog        │ Issue routing       │ CI / deploy
        ▼                     ▼                     ▼
  ┌──────────────┐     ┌─────────────┐     ┌────────────────┐
  │ PRODUCT MGR  │     │  ARCHITECT  │     │ DEVOPS ENGINEER│
  │ create Issues│     │ Plan comment│     │ CI / build/deploy│
  └──────┬───────┘     └──────┬──────┘     └────────┬───────┘
         └────► Tech Lead ◄───┘                     │
                              │  Plan ready, scope   │
          ┌───────────────────┴───────────────────┐ │
          ▼                                       ▼ │
  ┌────────────────┐                  ┌────────────────┐
  │ FULLSTACK DEV  │                  │ CORE DEVELOPER │
  │ pages+routes+UI│                  │   src/lib/     │
  └────────┬───────┘                  └────────┬───────┘
           └─────────────► PR OPEN ◄───────────┘
                              │
                              ▼
                  ┌─────────────────────┐
                  │  COPILOT REVIEWER   │ (Haiku)
                  └──────────┬──────────┘
                             ▼
                    ┌─────────────────┐
                    │  QA ENGINEER    │ (Sonnet)
                    │ typecheck+build │
                    │ +test+ACs+merge │
                    └──────────┬──────┘
                               ▼
                           MERGED to main
                               │
                    (deploy?) → DEVOPS → preview/prod
                               │
                               ▼
                       TECH LEAD refreshes sprint
```

## Handoff Signals

| From | Signal | To |
|------|--------|----|
| `tech-lead` | comment `> Delegating to <agent>: …` on Issue | named agent |
| `product-manager` | new Issue with `sprint-current` label | `tech-lead` |
| `architect` | comment `## Architecture Decision` with `> Handoff to …` | developer agent |
| developer | open PR with `Closes #N` | `copilot-reviewer` (auto via bot) |
| `copilot-reviewer` | comment `## Copilot Review — Resolved` (`Ready for QA`) | `qa-engineer` |
| `qa-engineer` | comment `## QA Sign-off` + merge | `tech-lead`, optionally `devops-engineer` |
| `devops-engineer` | green CI + successful deploy | `tech-lead` (sprint summary) |

## Routing Decision Tree (for tech-lead)

```
Issue arrives
 ├─ no Plan comment AND size ≥ M ─► architect
 ├─ Plan exists, scope = src/lib/ only ─► core-developer
 ├─ Plan exists, scope = pages / API routes / components ─► fullstack-developer
 ├─ label = type/infra ─► devops-engineer
 └─ label missing / unclear ─► product-manager (refine)

PR arrives
 ├─ Copilot comments not replied ─► copilot-reviewer
 ├─ Copilot summary posted ─► qa-engineer
 ├─ no bot comments (after a wait) ─► qa-engineer
 ├─ typecheck / build / CI failing ─► back to original developer
 └─ merged + deploy-worthy ─► devops-engineer
```

## Token Budget Protocol

| Usage | Action |
|-------|--------|
| ≥ 95% | Comment `SPRINT CHECKPOINT — Resume from Issue #N` then STOP |
| ≥ 80% | Pick only `size/S` tasks |
| < 80% | Continue normally |

## Issue Format

```markdown
## Goal
One sentence — user value.

## Acceptance Criteria
- [ ] AC 1 (observable)
- [ ] AC 2

## Technical Notes
- Affected files
- Constraints / gotchas (Riot shapes, CORS, token handling)

## Labels
type/feature|fix|perf|infra · priority/P1|P2|P3 · size/S|M|L · sprint-current
```

## Git Convention
```
Branch:  feat/VSV-XX-slug
Commit:  feat(VSV-XX): description
PR:      [VSV-XX] Description   (body must contain "Closes #XX")
```

## Dynamic Backlog (run after every merge)
```
1. grep -rn "TODO\|FIXME\|HACK" src/
2. Compare against PRD.md + docs/BRAINSTORM.md Shortlist
3. If sprint has < 3 open Issues → trigger product-manager
```

## Useful Commands
```bash
gh issue list --label sprint-current --state open
gh pr list --state open
gh run list --limit 5
gh api repos/ShiaHp/valorant-store-viewer/pulls/<PR>/comments \
  --jq '.[] | {path, line: .original_line, body}'
```
