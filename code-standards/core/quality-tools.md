# Quality Tools & `justfile` Standards

Local quality tools are installed in `~/.local/bin/` (`just`, `crapper`, `dryer`, `mutator`, `uv`). Every project exposes a unified `justfile` at repo root so local dev and GitHub Actions run the exact same commands.

## Standard `justfile` Recipes

Always set PowerShell on Windows at line 1 so recipes behave identically across Windows and Linux CI:

```just
set windows-shell := ["pwsh", "-NoLogo", "-Command"]

# Everything CI runs.
check: lint typecheck test

install:
    uv sync

lint:
    uv run ruff format --check .
    uv run ruff check .

format:
    uv run ruff format .
    uv run ruff check --fix .

typecheck:
    uv run ty check

test:
    uv run pytest

coverage:
    uv run pytest --cov=<pkg> --cov-report=lcov:coverage.lcov

# Local-only Make-it-Right quality gates (not run in CI).
quality:
    crapper --no-coverage --threshold 9
    dryer --threshold 0.8
```

**`just run` is the one run command in every repo** (never `start`/`dev` as the entry point). Single-service: `run` is the command itself. Multi-service: keep per-service recipes (`api`, `web`) and compose them with `[parallel]` (`just` >= 1.42, no `honcho`/`&` hacks, works on Windows):

```just
[parallel]
run: api web

api:
    uv run uvicorn app.main:app --reload

web:
    npm --prefix frontend run dev
```

Make bare `just` list recipes: `default:` + `@just --list`.

*(Never use `cd` inside multi-language recipes — prefer tool flags like `npm --prefix frontend` so recipes work identically in `pwsh` and `sh`.)*

## Quality Gate Thresholds & Battle-Tested Windows Commands

| Tool | Target | Standard Invocation | Windows Gotchas & Workarounds |
|---|---|---|---|
| **`crapper`** | CRAP < 10 (or CC <= 9) | `crapper --no-coverage --threshold 9` (or `--changed --no-coverage` for incremental checks) | Set `PYTHONUTF8=1`: its Unicode output (e.g. `--help`) crashes on cp1252 consoles. `crapper`'s built-in coverage runner invokes `python3` (fails on Windows), and LCOV backslash paths can match as 0% coverage. Using `--no-coverage --threshold 9` enforces `CC <= 9`, which guarantees CRAP < 10 even conservatively. If you need true coverage-weighted CRAP on Windows Python, combine `pytest --cov` JSON with `radon` (as a small project script) or fix LCOV path separators. |
| **`dryer`** | Duplication < 0.8 | `dryer --threshold 0.8` | Runs cleanly on Windows. Merge any flagged blocks >= 0.8 into shared helpers unless duplication is intentional boundary isolation. |
| **`mutator`** | Kill survivors, delete dead code | `mutator` (on pure domain modules) | On Windows PowerShell, set `$env:PYTHONUTF8="1";` (never bash `VAR=val cmd` prefix) and run per file:<br>`$env:PYTHONUTF8="1"; mutator --no-coverage --mutate-all --test-command ".venv\Scripts\python.exe -c `"import sys; sys.path.insert(0, 'src'); import pytest; raise SystemExit(pytest.main(['-x', '-q', 'tests/<test>.py']))`"" --max-workers 1 <path>`<br>(Use `'.'` instead of `'src'` for repo-root layouts. Avoid `uv run pytest` inside `mutator`'s symlinked `target/mutation-workers/` overlay: it can time out and hit `os.killpg` on Windows; `sys.path.insert(...)` ensures the mutated source shadows any editable `.pth`.) Target pure domain/math modules first; never edit/format files while it runs. Note: `mutator` on TypeScript is unreliable on Windows (`os.killpg` missing, cp1252 issues). |

## When to Run What

- **Before every commit (mandatory):** `just check` (`lint` + `typecheck` + `test`).
- **During *Make it Right* on every non-trivial change (mandatory):** `crapper` + `dryer` (add `.metrics/` to `.gitignore` at bootstrap); run `mutator` on new or modified pure domain/math logic.
- **C/C++ and Lua repos:** `crapper` and `dryer` print "No source files to analyze" (no support), so the gate is a silent no-op. Do not count it as passed: keep functions small by review, and make `-Wall -Wextra -Werror` + unit tests the gate (Lua: a `luac -p -l` script for syntax, accidental globals and file/function size). With mingw clang (e.g. Windhawk's), link test binaries `-static` or they exit `0xC0000135` (missing runtime DLL).
- **CI (GitHub Actions):** Runs `just install` and `just check`. Do NOT install local git pre-commit hooks — CI is the hard gate.
