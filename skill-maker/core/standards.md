# Skill Standards

## 1. Tiers: use the smallest that fits

| Tier | Files | Use when |
|---|---|---|
| **Small** | `SKILL.md` | One procedure or rule set that fits the budget |
| **Medium** | `SKILL.md` + `references/`, `scripts/` or `assets/` | Bulky reference material, or steps a script does better |
| **Playbook** | `SKILL.md` as router + `core/`, `modes/`, optional `profiles/` | Several distinct situations that need different instructions. `code-standards` is the model |

Move up a tier when a file breaks its budget or when most runs load text they do not use.

## 2. Frontmatter

- `name`: lowercase letters, digits and hyphens. Same as the folder name. It must not match a built-in command of a tool that loads it: the built-in wins silently. If one tool already has the feature built in, make the skill for the other tool only (`core/registration.md`, step 1), as with `grill-me`, which Antigravity has built in.
- `description`: when to use it, not how it works. An agent that reads a workflow summary there may follow the summary and skip the body.
  - Start with "Use when", or include a "Use when" sentence.
  - List the phrases the user really says, including `/name`.
  - If it must run only on request, write "Use ONLY when the user explicitly ...".
  - Under 1024 characters. No `: ` (colon then space) in an unquoted value, because that breaks YAML.
- Portable fields: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`. Other fields work only in Claude Code, so the body must still work when they are ignored.

## 3. Body

Order, leaving out what the skill does not need:

1. One or two lines: what it achieves and for whom.
2. The steps, or the mode table for a playbook. Exact commands and paths.
3. The rules that are easy to break.
4. One worked example, when the output has a specific shape.
5. Red flags: only shortcuts an agent was seen taking.
6. Self-improvement block (`core/self-improvement.md`).

Match the form to the problem:

| Agent's failure | Write |
|---|---|
| Skips a rule under pressure | A flat rule plus a red-flag row that quotes the excuse |
| Output has the wrong shape | A recipe: the parts, in order, with an example |
| Forgets an element | A required slot in a template |
| Should act only in some cases | "If <something observable>, do X" |

Leave out what any capable agent already knows. Each line should change behaviour.

## 4. Budgets

- Every `.md` file: 150 lines or fewer. Over budget means compress first, then split by topic.
- One rule in one place. Other files point to it.
- No dated stories, changelogs or append-only lists. Git history is the changelog.
- Split by when text is needed, and say in `SKILL.md` when to read each file.

## 5. Works in both tools

Describe the action. If the exact tool matters, name both:

| Action | Claude Code | Antigravity |
|---|---|---|
| Ask the user | `AskUserQuestion` | `ask_question` |
| Run a command | `PowerShell`, `Bash` | `run_command` |
| Read, write, edit | `Read`, `Write`, `Edit` | `view_file`, `write_to_file`, `replace_file_content` |
| Search files | `Grep`, `Glob` | `grep_search`, `find_by_name` |
| Start a subagent | `Agent` | `invoke_subagent` |
| Search the web | `WebSearch` | `search_web` |
| Use another skill | `Skill` | Read `~/.claude/skills/<name>/SKILL.md` and follow it |

- Refer to other skills by name. Refer to a skill's own files by path relative to its `SKILL.md`.
- Commands are PowerShell 7 unless the skill says otherwise. Use only programs that are on the user's own path: `rg`, for example, exists inside Claude Code's Bash but not in PowerShell.
- Do not rely on hooks, plugins or MCP servers that only one tool has.

## 6. Side effects

If a skill writes outside the current repo (Obsidian vault, a remote, a calendar), it states exactly what it may touch and what it must never touch. It is tested on a scratch copy.
