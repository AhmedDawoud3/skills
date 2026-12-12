# Profile: Backend Web / API

Applies to FastAPI / HTTP service backends and cloud-deployed services. Combines with `profiles/python-astral.md`.

## 1. Thin API Boundary Layer

- Isolate FastAPI, HTTP routing, request/response schemas, and serialization inside `<pkg>/api/`:
  ```text
  src/<pkg>/api/
    __init__.py     # App assembly & router wiring
    schemas.py      # Pydantic request/response DTOs
    mappers.py      # DTO <-> domain conversions
    routes.py       # Thin HTTP handlers (split by resource before ~300 lines)
  ```
- **Validate once at entry**: Pydantic models parse HTTP inputs in `api/schemas.py`, `api/mappers.py` converts to pure frozen domain types, and domain functions execute with zero HTTP/Pydantic imports.
- **OpenAPI contract**: When paired with a typed client/frontend, export OpenAPI via a deterministic script (e.g., `just gen-api`) so client types are generated, never hand-duplicated.

## 2. Testing HTTP Boundaries

- Test routes with `httpx` / FastAPI `TestClient` checking status codes, response contracts, and error shapes — keep business-rule matrix tests on the pure domain functions underneath.
- Verify behavior-preserving API refactors by confirming OpenAPI schema output is byte-identical before and after.

## 3. Security, Secrets & Cloud Hygiene

- **Never read, print, log, or commit** `.env*`, `local.settings.json`, API keys, tokens, or Key Vault secret values. Refer to secrets by env var name or Key Vault reference only.
- **Request auth**: Verify webhook signatures/secret headers on ingress; require valid auth/session cookies (and `Origin` checks on state-changing browser endpoints). Silently reject unauthorized callers without leaking internals.
- **Cloud ops**: Before running destructive or billable cloud CLI commands (`az`, etc.), print the exact command (and expected SKU/cost for new billable resources) and get explicit owner approval. Prefer managed identity and RBAC over static keys.
- **Safe logging**: Log request IDs, durations, status codes, and exception classes — never raw credentials, tokens, or sensitive user payloads. Quiet SDK loggers at `WARNING` by their real names: some SDKs vendor forked transports (e.g. `httpx2`, `httpcore2`) that an `httpx`/`httpcore` rule misses and that dump bodies at `DEBUG`.
