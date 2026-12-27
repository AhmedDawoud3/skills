# Mode: Audit & Upgrade (Existing Repository)

Use when improving, modernizing, or bringing an existing repository up to `code-standards`. Never big-bang rewrite a working repo — audit first, pin behavior with tests, and upgrade in small verified commits.

## 1. Read-Only Gap Audit

Inspect the repo against `core/` and matching `profiles/*.md`, then present a compact, prioritized gap table:

| Area | Check Against |
|---|---|
| **Repo spine** | `AGENTS.md` + `CLAUDE.md` (`@AGENTS.md`), `docs/` (`DESIGN.md`, `DECISIONS.md`, `GLOSSARY.md`, `LOG.md`), `.github/workflows/ci.yml` |
| **Toolchain & `justfile`** | `uv` + `uv.lock`, `justfile` with `check`/`lint`/`format`/`typecheck`/`test`/`quality`, strict `ruff` + strict `ty` |
| **Architecture & SOLID** | Files exceeding ~300–350 lines, framework/Pydantic leaking into pure domain logic, heavy eager `__init__.py` imports, unnecessary dependencies |
| **Tests & Quality Gates** | Missing behavior tests, `crapper` functions >= CRAP 10 / CC > 9, `dryer` blocks >= 0.8, uncovered pure domain logic for `mutator` |
| **Profile-Specific** | Apply checks from matching `profiles/*.md` (e.g., inline prompts in AI repos, GPU-coupled tests in ML repos, unvalidated API boundaries) |

## 2. Incremental Upgrade Order

Upgrade in small, independently verifiable commits (never mix tooling migration with behavior refactors):

1. **Pin baseline**: Run existing tests/linters first and record current status. If tests are missing around risky areas, add behavior-pinning tests before refactoring.
2. **Add the spine & runner**: Introduce `AGENTS.md`, `CLAUDE.md`, `justfile`, and `docs/LOG.md`.
3. **Adopt Astral stack**: Migrate to `uv` + `pyproject.toml`, turn on `ruff` formatting/linting (use targeted `per-file-ignores` with explicit inline reasons only for genuine legacy exceptions), enable strict `ty`.
4. **Wire CI**: Add or update `.github/workflows/ci.yml` to run `just check`.
5. **Pay down structural debt**: Split oversized (>350 line) files along SOLID boundaries, isolate pure domain logic from I/O/framework edges, reduce `crapper`/`dryer` violations, and kill `mutator` survivors on pure modules.

## 3. Close Out

- Ensure `just check` and `just quality` pass.
- Append upgrade summary and proof to `docs/LOG.md`.
- Run the **End-of-Task Self-Improvement Check** (`core/self-improvement.md`).
