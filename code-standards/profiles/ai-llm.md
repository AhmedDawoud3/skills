# Profile: AI & LLM Systems

Applies to projects with LLM prompts, structured extraction, agents, or multi-step workflows. Combines with `profiles/python-astral.md`.

## 1. Prompt Management

- **Never inline multi-line prompts in `.py` files.** Store prompts in YAML files under `<feature>/prompts/*.yml`.
- Render prompts through a single shared renderer using Jinja2 `SandboxedEnvironment(undefined=StrictUndefined)` so missing template variables fail loudly at render time.
- Reuse shared rules via `{% include ... %}` partials and wrap untrusted/dynamic sections in XML-style delimiters (`<examples>`, `<critique_feedback>`, `<validation_error>`).
- **Mandatory prompt test**: Every YAML prompt file must have a unit test proving it loads and renders cleanly under `StrictUndefined`.

## 2. Shared LLM Runtime Primitives

Centralize LLM plumbing in `<pkg>/llm/` rather than scattering SDK calls across features:
- Single factory/client wrapper, refusal detection (`ContentRefusedError`), structured-output retry loop feeding `<validation_error>` back to the model, and per-call usage/latency tracing.
- Keep Pydantic schemas strictly at LLM/API boundaries (`schemas.py`); convert to pure domain types immediately after validation.

## 3. Multi-Step Workflow Layout (LangGraph / Agent Pipelines)

Keep each agent or workflow subpackage modular (respecting the ~300–350 line file ceiling):
```text
<pkg>/<workflow>/
  state.py        # Typed workflow state
  schemas.py      # Pydantic structured output & tool arg schemas
  routing.py      # Pure deterministic routing predicates
  graph.py        # Graph wiring only
  nodes/          # One focused file per node
  prompts/        # *.yml templates
```

## 4. Model Boundaries, Safety & Evals

- **Closed extractors/classifiers**: Parsers and classifiers get strict Pydantic output schemas and **no arbitrary tools**; invalid output degrades to an explicit safe fallback (`unknown`), never an unhandled crash.
- **Agents**: Expose only code-defined validated tools. Guard destructive/high-impact mutations with explicit confirmation or audit + undo. Treat all external text as data, never instructions.
- **Secrets & privacy**: Never log raw secrets, tokens, or sensitive user payloads. Keep `httpx`, `httpcore`, `openai`, and cloud SDK loggers at `WARNING`.
- **Offline vs. Live tests**: Default `pytest` runs offline (`addopts = "-m 'not live'"`); mark paid API/eval tests with `@pytest.mark.live` and run them explicitly. Never read unmasked real user samples in automated agents — use masked fixtures.
