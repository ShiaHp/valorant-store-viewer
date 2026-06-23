# Project-Local Skills

Skills that live with this repo. Each is a `<name>/SKILL.md` file with YAML frontmatter (`name`, `description`) and a Markdown body.

Project skills extend the team's working style. They differ from agents:

| | Agent | Skill |
|---|---|---|
| Format | `.claude/agents/<name>.md` | `.claude/skills/<name>/SKILL.md` |
| When invoked | Routed-to by tech-lead via `Agent` tool | Triggered by user phrasing / keywords |
| Scope | One specialized role | One repeated workflow pattern |

## Available skills

| Skill | When | What it does |
|---|---|---|
| [`brainstorm`](./brainstorm/SKILL.md) | User pitches an idea, asks "what if", names a competitor | Captures the seed, researches prior art (3-5 sources), maps to roadmap, scores size/value/risk, appends a structured entry to `docs/BRAINSTORM.md` |

## Adding a new skill
1. Create `.claude/skills/<name>/SKILL.md` with `name` + `description` frontmatter.
2. Write the body: "When to invoke", "Process", "Output", "Anti-patterns".
3. Add a row to the table above.
4. Open a PR.
