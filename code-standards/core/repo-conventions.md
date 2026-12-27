# Repository Conventions

## 1. Single Source of Project Rules

- **`AGENTS.md`** at repo root is the **single source of truth** for project-specific rules, architecture, commands, and constraints. Nothing project-critical may live only in an agent's private memory.
- **`CLAUDE.md`** at repo root contains **only one line**:
  ```markdown
  @AGENTS.md
  ```
- Keep `AGENTS.md` crisp and tailored to the repo (stack, commands, code/domain rules, working method summary, commits, security/ops boundaries if any).

## 2. Documentation Spine (`docs/`)

Every project maintains a lightweight, living `docs/` folder:

| File | Purpose | Update Cadence |
|---|---|---|
| `docs/DESIGN.md` | What is being built, why, architecture & boundaries | Bootstrap + structural changes |
| `docs/GLOSSARY.md` | Canonical domain terms used verbatim in code names | Whenever a domain term is introduced or refined |
| `docs/DECISIONS.md` | Concise ADR-style log of why key choices were made | When making a non-obvious architectural tradeoff |
| `docs/LOG.md` | Chronological work log (what, why, how proved), **newest entry at the bottom** | End of each completed task/unit |

*(Skip creating an empty file if a repo genuinely has no domain glossary yet, e.g., tiny utility scripts — create it the moment domain terms emerge.)*

## 3. Git, Commits & CI

- **Conventional Commits**: `feat(scope): ...`, `fix(scope): ...`, `refactor(scope): ...`, `test(scope): ...`, `docs: ...`, `chore: ...`.
- **Commit body**: Always state **why**, **what changed**, and **how it was proved** (exact commands/tests run).
- **Zero AI attribution**: Never add `Co-Authored-By`, session links, or any AI/tool attribution trailers.
- **Micro commits vs. a no-commit rule**: A user or repo rule that forbids commits wins over "commit often". Say so at the start, keep slices small, and at each slice end propose the ordered commit split (message + paths) and ask. Once allowed, commit by path (`git commit -m ... -- <paths>`) so unrelated staged files stay untouched.
- **Branching**: Flexible by repo context — small ordered commits straight to `main` on solo projects; feature branches + PRs when collaborating or requested.
- **CI is the gate**: GitHub Actions (`.github/workflows/ci.yml`) runs `just install` and `just check` on pushes to `main` and PRs. Do not add local pre-commit hooks.

### Standard Python CI Workflow (`.github/workflows/ci.yml`)

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
      - run: uv tool install rust-just
      - run: just install
      - run: just check
```

## 4. Multi-Agent Orchestration (Optional — For Multi-Unit Tasks)

Use when a task splits cleanly into multiple independent units:
- **Lead agent** plans, defines file ownership, and reviews; it delegates implementation units to subagents.
- Each **subagent** owns only the paths named in its plan, commits only those paths, and does **not** push or edit `docs/LOG.md`. It reports concise log bullets back.
- Units with disjoint paths may run in parallel; overlapping paths run in sequence.
- **Lead agent** appends the consolidated entry to `docs/LOG.md`, runs `just check`, and pushes.
