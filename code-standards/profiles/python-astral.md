# Profile: Python / Astral Core

Applies to all Python projects. Uses Astral's Rust-backed Python toolchain: **`uv` + `ruff` + `ty`**.

## 1. Layout & Architecture

- Prefer `src/<pkg>/` layout with `uv_build` (use `package = false` only for platform-mandated flat layouts like Azure Functions).
- Keep `<pkg>/__init__.py` free of heavy eager imports (use lazy `__getattr__` if needed so CLI/cold-start stays fast).
- **Domain core**: Pure functions operating on frozen dataclasses (`@dataclass(frozen=True, slots=True)`), enums, or primitives — zero framework, HTTP, or Pydantic imports.
- **Validation boundaries**: Parse external data once at entry (API, CLI, config, LLM output), convert to domain types, and trust domain types inside.
- **Small files, SOLID**: Keep modules under **~300–350 lines**. Split into focused subpackages (`domain/`, `api/`, `storage/`, etc.) before a module grows sprawling.
- **Dependencies**: Prefer stdlib or a few lines of own code over adding a new package.

## 2. Canonical `pyproject.toml` Baseline

```toml
[project]
name = "<pkg>"
version = "0.1.0"
description = "..."
requires-python = ">=3.12"
dependencies = []

[build-system]
requires = ["uv_build>=0.13.5,<0.14.0"]
build-backend = "uv_build"

[dependency-groups]
dev = [
    "hypothesis>=6.130.0",
    "pytest>=9.0.0",
    "pytest-cov>=7.0.0",
    "ruff>=0.15.0",
    "ty>=0.0.104",
]

[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP", "SIM", "N", "RUF", "PT", "C4", "ANN"]

[tool.ty.rules]
# Strict: treat warning-level diagnostics as errors.
possibly-unresolved-reference = "error"
possibly-missing-attribute = "error"
possibly-missing-import = "error"

[tool.pytest.ini_options]
testpaths = ["tests"]
```

## 3. Typing, Linting & Testing Rules

- **Formatting**: `ruff format`, line length `100`, double quotes.
- **Annotations**: All library/app functions fully annotated (`ANN` enabled); `uv run ty check` must pass cleanly.
- **Suppressions**: No `# type: ignore`, and no `# noqa` without both a **specific rule code** and a **brief reason on the same line** (e.g. `# noqa: ANN401 — dynamic JSON payload`).
- **Tests**: Behavior-focused `pytest` tests in `tests/`. Use **Hypothesis** property tests for math, parsers, serializers, geometry, and domain invariants. Keep tests portable to Windows: read and write text with `encoding="utf-8"`, and write byte-exact fixtures with `newline="\n"` (otherwise `write_text` emits CRLF). When a suite you don't own breaks on cp1252, run it with `PYTHONUTF8=1`.
- **No `pip`/`poetry`/`setuptools`** unless constrained by an external runtime; run everything via `uv run` through `just`.
