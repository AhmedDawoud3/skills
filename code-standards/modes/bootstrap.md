# Mode: Bootstrap (New Repository)

Use when starting a brand-new repository from scratch. Never skip the baseline scaffold under time pressure — keep it lean and real.

## 1. Confirm Scope (Briefly)

Before writing files, confirm or infer:
- Package name, Python version (default `>=3.12` or `>=3.13`), and which `profiles/*.md` apply.
- Whether the repo is solo (default commits to `main`) or collaborative (PRs).

## 2. Scaffold the Baseline Spine

Create these files using the canonical snippets from `core/repo-conventions.md`, `core/quality-tools.md`, and the matching `profiles/*.md` (never invent weaker configs):

1. **Tooling & packaging** (from `profiles/python-astral.md` and other active profiles):
   - `pyproject.toml` (`uv_build` or `package = false`, `[dependency-groups] dev`, strict `ruff`, strict `ty`, `pytest`)
   - `.python-version`
   - `.gitignore` (venv, caches, coverage/lcov, checkpoints/artifacts, `.env*`, private dirs)
   - `justfile` (`set windows-shell := ["pwsh", "-NoLogo", "-Command"]`, `check`, `install`, `run`, `lint`, `format`, `typecheck`, `test`, `coverage`, `quality`)
2. **Agent & project documentation** (from `core/repo-conventions.md`):
   - `AGENTS.md` — concise, tailored to this repo (stack, commands, code/domain rules, small-files/SOLID, `ub-mode` summary, commits)
   - `CLAUDE.md` — single line: `@AGENTS.md`
   - `docs/DESIGN.md` — initial architecture, boundaries, and goals
   - `docs/LOG.md` — initial bootstrap entry at the bottom
   - `docs/DECISIONS.md` and/or `docs/GLOSSARY.md` (when initial tradeoffs or domain terms exist)
3. **CI gate**:
   - `.github/workflows/ci.yml` running `just install` and `just check`
4. **Minimal verifiable code slice**:
   - `src/<pkg>/__init__.py` (keep `__init__.py` lightweight — no heavy eager imports)
   - One minimal smoke/domain test in `tests/` so `just check` proves the entire pipeline green on day 1.

## 3. Verify & Commit

1. Run `just install` (generates `uv.lock`) and `just check` (must exit 0).
2. Run `just quality` (`crapper` + `dryer`) to verify the quality gate works in this repo.
3. Make the initial Conventional Commit (`chore: bootstrap <project> scaffold`) with a Why/What/Proof body and no AI attribution.
4. Run the **End-of-Task Self-Improvement Check** (`core/self-improvement.md`).
