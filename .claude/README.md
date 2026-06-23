# Agent Team — valorant-store-viewer

This repo runs an **autonomous, multi-agent development team** inside Claude Code. A
single `/loop` invocation boots an orchestrator that reads the backlog, routes work
to specialist agents, and ships PRs end-to-end.

This README is the **map**. The detailed spec lives in [`WORKFLOW.md`](./WORKFLOW.md);
the one-line starter prompt lives in [`AUTORUN.md`](./AUTORUN.md).

> The team pattern was ported from the `vn-translator-jp` repo and re-themed for a
> Next.js web app with an unofficial-Riot-API proxy architecture.

---

## TL;DR — how to run it
1. Open the repo in Claude Code.
2. Run `/loop` with the prompt in [`AUTORUN.md`](./AUTORUN.md).
3. `tech-lead` reads open GitHub Issues and routes each to the right specialist.

It stops on its own at a token checkpoint (see *Token Budget Protocol* in WORKFLOW.md).

---

## The team (8 agents)

| Agent | Model | Role | File |
|-------|-------|------|------|
| `tech-lead` | Opus | Orchestrator — sprint health, routing, unblocking | [`agents/tech-lead.md`](./agents/tech-lead.md) |
| `product-manager` | Sonnet | Backlog — writes Issues from PRD gaps + TODO scans | [`agents/product-manager.md`](./agents/product-manager.md) |
| `architect` | Opus | Interface-first design — posts a Plan comment | [`agents/architect.md`](./agents/architect.md) |
| `fullstack-developer` | Sonnet | Pages + API routes + components | [`agents/fullstack-developer.md`](./agents/fullstack-developer.md) |
| `core-developer` | Sonnet | `src/lib/` — Riot clients, parsing, types | [`agents/core-developer.md`](./agents/core-developer.md) |
| `copilot-reviewer` | Haiku | Processes bot review comments on PRs | [`agents/copilot-reviewer.md`](./agents/copilot-reviewer.md) |
| `qa-engineer` | Sonnet | Merge gate — typecheck/build/test, ACs, sign-off | [`agents/qa-engineer.md`](./agents/qa-engineer.md) |
| `devops-engineer` | Haiku | CI, Next build config, deploy | [`agents/devops-engineer.md`](./agents/devops-engineer.md) |

Each agent file is a Claude Code sub-agent: YAML frontmatter (`name`, `description`,
`model`, `tools`) plus a body ending in a **Flow** section (`Triggered by` → `Inputs`
→ `Process` → `Outputs` → `Handoff to` → `Done when`). Those six fields make handoffs
composable — every handoff names one downstream agent and a machine-detectable signal.

---

## How handoffs work

Agents never call each other directly; they leave **signals** (a labelled Issue, a
formatted PR comment, an open PR) that the next agent watches for. This makes the
pipeline resumable from durable GitHub state. See the signal table + routing tree in
[`WORKFLOW.md`](./WORKFLOW.md).

---

## Conventions baked into the team
- **Git**: branch `feat/VSV-XX-slug`, commit `feat(VSV-XX): …`, PR body has `Closes #XX`.
- **Common rules** every agent loads first: [`agents/common-rules.md`](./agents/common-rules.md)
  (TS strict, immutability, **credential hygiene**, Riot API etiquette, stateless proxy).
- **Issue format**: Goal → Acceptance Criteria → Technical Notes → Labels.

---

## Skills vs agents

| | Agent | Skill |
|---|---|---|
| Format | `agents/<name>.md` | `skills/<name>/SKILL.md` |
| Invoked by | `tech-lead` routing via the `Agent` tool | user phrasing / keywords |
| Scope | one specialist role | one repeated workflow |

Shipped skill: [`brainstorm`](./skills/brainstorm/SKILL.md). See [`skills/README.md`](./skills/README.md).
