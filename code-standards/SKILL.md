---
name: code-standards
description: Use ONLY when the user explicitly invokes /code-standards or asks to apply, bootstrap, audit, upgrade, or update their personal coding standards.
---

# Code Standards

Personal, self-improving engineering playbook. Canonical copy: `D:\Project\skills\code-standards` in the public `D:\Project\skills` git repo (registered in `~/.gemini/config/skills.json` for Antigravity/Gemini and NTFS-junctioned at `~/.claude/skills/code-standards` for Claude — editing here updates both simultaneously).

**Violating the letter of these standards is violating their spirit.** Even when asked to "move fast", keep the baseline scaffold and gates intact — speed comes from small clean slices, not skipping foundations.

## 1. Pick Your Mode

| Situation | Mode | Load First |
|---|---|---|
| Starting a brand-new repository | **Bootstrap** | `modes/bootstrap.md` + `core/repo-conventions.md` + matching `profiles/*.md` |
| Improving or modernizing an existing repo | **Audit & Upgrade** | `modes/audit-upgrade.md` + `core/repo-conventions.md` + matching `profiles/*.md` |
| Implementing, fixing, or refactoring code | **Active Standard** | `core/methodology.md` + `core/quality-tools.md` + matching `profiles/*.md` |

## 2. Universal Non-Negotiables

1. **Working method (`core/methodology.md`)**: Every change follows **First Make it Work → Then Make it Right → Practice** (absorbed `ub-mode` principles).
2. **Small files, small flat functions & SOLID**: Keep modules focused under a **~300–350 line soft ceiling** and functions small and flat (**~30–40 line soft ceiling, max 2–3 nesting levels** — use guard clauses / early returns and extract helpers rather than nesting loops/conditionals). Split transport, state/routing, business math, and prompts before a file grows large.
3. **Architecture boundaries**: Put pure domain logic in pure functions and frozen/simple domain types. Keep frameworks, HTTP, and schema validators (e.g., Pydantic, FastAPI) strictly at I/O boundaries — parse once at entry.
4. **Quality gates (`core/quality-tools.md`)**: `just check` passes before every commit. Run `crapper` (CRAP < 10 / CC <= 9), `dryer` (duplication < 0.8), and `mutator` during *Make it Right*.
5. **Repo spine (`core/repo-conventions.md`)**: `AGENTS.md` is the single source of project rules (`CLAUDE.md` contains only `@AGENTS.md`). `justfile` owns all commands; GitHub Actions runs `just check` (no pre-commit hooks). Conventional Commits with Why/What/Proof body and **zero** `Co-Authored-By` or AI attribution lines.
6. **Minimal dependencies**: Add a dependency only when a few lines of own code cannot do the job.

## 3. Stack Profiles (Load Only What Applies)

| Profile | File | Use When |
|---|---|---|
| Python / Astral Core | `profiles/python-astral.md` | Any Python project (`uv`, `ruff`, strict `ty`, `pytest`, `hypothesis`) |
| AI & LLM Systems | `profiles/ai-llm.md` | Prompts, agents, LangGraph, structured LLM outputs, evals |
| ML / Deep Learning & Vision | `profiles/ml-vision.md` | PyTorch, vision transformers, training/eval pipelines, experiments |
| Backend Web / API | `profiles/backend-api.md` | FastAPI, HTTP APIs, OpenAPI schema export, cloud/secret boundaries |
| Frontend React / TS | `profiles/frontend-react.md` | React, Vite, strict TypeScript, Tailwind v4, Base UI, shadcn, Biome |
| Rust | `profiles/rust.md` | Any Rust project, especially Windows desktop tools |

*(Create a new file under `profiles/` only when a genuinely new recurring stack emerges across projects.)*

## 4. Mandatory Self-Improvement Protocol

Read `core/self-improvement.md` for full rules. When `code-standards` is active, you are **explicitly authorized and required** to edit files inside `D:\Project\skills\code-standards` and commit them there — do NOT treat edits to `D:\Project\skills\code-standards` as "out of scope".

**Run a self-improvement check whenever:**
- The user corrects a coding, tooling, architecture, or workflow preference.
- A tool, linter, type checker, or quality gate hits a reproducible quirk or better invocation.
- A task wraps up ("End-of-Task Retro"): ask *"Did we learn anything reusable across projects, or spot anything stale/verbose in `code-standards`?"*

**Routing & rewrite discipline:**
- **Repo-specific fact** (resource groups, table names, domain IDs) → update the repo's `AGENTS.md`, **never** `code-standards`.
- **Cross-project standard or tool gotcha** → **rewrite the relevant `.md` file in `D:\Project\skills\code-standards` in place** (including `SKILL.md` or `core/*.md`). Compress, tighten, or replace stale text — never create an append-only `CHANGELOG.md`.
- **Commit in `D:\Project\skills\code-standards`** with a concise Conventional Commit message explaining why (git history is the changelog). Do not push: the repo is public, so the user decides when. Report a 1-line note in your final response.
- **Pause and ask first ONLY** before deleting an established core principle or reversing a hard rule.

## 5. Red Flags — Stop and Correct

| Rationalization | Reality |
|---|---|
| "The user wants to move fast, skip `AGENTS.md`/`justfile`/`ty`/CI" | Bootstrap takes 2 minutes and prevents hours of drift. Keep the core scaffold. |
| "I shouldn't edit `D:\Project\skills\code-standards` — it's outside this workspace" | When this skill is active, rewriting `D:\Project\skills\code-standards` for cross-project lessons IS part of the task. |
| "I'll just suggest updating the skill instead of doing it" | Apply the rewrite directly and commit it in `D:\Project\skills\code-standards`; only ask before deleting/reversing a core principle. |
| "I'll append a new bullet at the bottom to be safe" | Rewrite and tighten in place. Respect file budgets so the skill gets sharper, not bloated. |
| "This file is 420 lines, I'll split it later" | Split along SOLID boundaries now before adding more responsibilities. |
| "Use `pip`/`setuptools` — it's simpler" | Python projects use Astral's `uv` + `ruff` + strict `ty`. No exceptions unless constrained by legacy runtime. |
