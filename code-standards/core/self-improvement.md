# Self-Improvement Protocol

`code-standards` is a living skill. Its canonical copy is `D:\Project\skills\code-standards` in the public `D:\Project\skills` git repo (registered via `~/.gemini/config/skills.json` for Antigravity/Gemini and junctioned at `~/.claude/skills/code-standards` for Claude). Git history in that repo is the audit trail — **never** create a `CHANGELOG.md` or append-only learning log inside the skill.

## 1. Triggers (When to Run a Self-Improvement Pass)

Run a brief self-improvement check automatically whenever any of these occur while `code-standards` is active:
1. **User correction**: The user corrects a coding style, tooling choice, architecture rule, commit convention, or workflow preference.
2. **Tool / gate friction**: `uv`, `ruff`, `ty`, `just`, `crapper`, `dryer`, `mutator`, pytest, or CI hits a reproducible gotcha, broken flag, or better invocation.
3. **Proven improvement**: A cleaner pattern, threshold, or file structure proves clearly superior during real work.
4. **End-of-Task Retro**: Before sending the final completion message of any task under `code-standards`, ask:
   - *Did anything we hit, fix, or get corrected on apply across future projects?*
   - *Is anything in the files we read today stale, redundant, or over-specified?*

## 2. Generalizability Filter (Prevent Pollution)

| Type of Learning | Destination | Example |
|---|---|---|
| Project-specific fact, infra name, domain rule, exception | Target repo's `AGENTS.md` or `docs/DECISIONS.md` | Azure RG name, repo-specific ruff ignore, domain invariant |
| Reusable tool quirk, stack rule, architecture pattern, workflow improvement | Rewrite the matching file in `D:\Project\skills\code-standards` | Windows `crapper` flag, new `ruff` rule, PyTorch test pattern |

**Rule:** If you wouldn't want this rule in your *next unrelated project*, it does **not** belong in `code-standards`. The repo is public, so files and commit messages never name a work repo, client or colleague.

## 3. Rewrite-in-Place Hygiene (Prevent Bloat)

1. **Rewrite, don't append**: Edit the exact section where the rule belongs. Merge overlapping bullets, tighten wording, and delete obsolete guidance.
2. **One decision in one place**: Never duplicate a rule or config across multiple skill files; cross-reference instead.
3. **Token budgets (soft ceilings)**:
   - `SKILL.md`: <= 150 lines (routing + invariants + red flags only)
   - Any file in `core/`, `modes/`, `profiles/`: <= 150 lines
   - If a file exceeds its budget, compress it first; split into a new file under `profiles/` or `core/` only when a genuinely distinct topic emerges (and register it in `SKILL.md`).
4. **No narrative storytelling**: Write crisp rules and exact commands — never "On 2026-12-07 in project X we saw...".

## 4. Autonomy & Git Commit Workflow

- **Auto-apply directly** for: adding proven tool gotchas, clarifying ambiguous rules, incorporating explicit user corrections, updating versions/flags, tightening prose, or adding a clearly needed pattern.
- **Pause and ask first ONLY** when: deleting an established core principle or reversing a hard rule (e.g., dropping TDD, loosening strict `ty`, changing commit attribution policy).
- **Commit every rewrite** inside `D:\Project\skills\code-standards`:
  ```pwsh
  git -C D:\Project\skills add -- code-standards
  git -C D:\Project\skills commit -m "chore(code-standards): <concise why/what>" -- code-standards
  ```
  *(No `Co-Authored-By` or AI attribution lines. Do not push: the repo is public, so the user decides when.)*
- **Report transparently**: Add a single concise line at the bottom of your final response stating which `code-standards` file(s) were rewritten and why (so the user can review or `git revert` in one command). If nothing warranted an update during the end-of-task retro, make no edits and move on cleanly.
