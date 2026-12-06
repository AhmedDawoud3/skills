# Engineering Methodology (Evolved `ub-mode`)

Every code change follows three phases in order:
1. **First Make it Work**
2. **Then Make it Right**
3. **Practice**

---

## 1. First Make it Work

### Laziness Protocol
- One decision lives in one place.
- Ship the smallest edit that solves the problem.

### Foundational Thinking
- Get the data shape right before you write the logic.
- Do first whatever helps every later phase.
- If a concurrent writer would matter, do not share state.

### TDD
- Write the failing test before you change the code.
- See it fail for the reason you expect.
- Make the smallest change that makes it pass.
- If an honest test is impractical, do not write a bad one.

### Redesign From First Principles
- Do not bolt a new requirement onto an old design.
- Ask what you would have built if it had been there from the start, think that through, and deliver it in pieces.

### Attack the Premise
- When two fixes that share one premise fail the same gate, write that premise in one sentence and count which actors hold the imbalance.
- Remove the assignment. Do not start another fix until you have done that.

### Subtract Before You Add
- Take complexity out before you add anything.

### Outcome-Oriented Execution
- Aim at an end state you can verify.
- A break in the middle is allowed when you planned it and can undo it.

### Build the Lever
- If the work is not obvious at a glance, build the tool that does it.
- Do one unit by hand, then make the tool match that unit.

### Architecture & SOLID
- **Small files, small flat functions & SOLID**: Keep modules single-responsibility (**~300–350 line soft ceiling**) and functions short and shallow (**~30–40 line soft ceiling, <= 2–3 levels of indentation**). Prefer guard clauses, early returns, dispatch maps, and named helpers over deeply nested `if`/`for`/`try` pyramids. Split before a file accumulates mixed concerns (transport, state/routing, domain math, prompts, IO).
- **Model the domain**: Structure domain types so illegal states are impossible. Maintain `docs/GLOSSARY.md` for domain terms and use those exact names in code. If code is already clear and local, leave it.
- **Boundary discipline**: Validate outside data once where it enters; inside, trust it. Keep business logic in pure functions.
- **Type system discipline**: Make illegal values impossible to write. Do not silence the type checker (`# type: ignore` or `# noqa` require a specific code and inline reason).
- **Idempotency**: Running an operation twice, or after a mid-way crash, ends in the same state.
- **Separate before serializing shared state**: Give actors independent state when possible; when sharing is required, enforce a single writer structurally.

---

## 2. Then Make it Right

### Fix Root Causes
- Reproduce it. Fix the cause. A guard that only hides the crash is not a fix.

### Sequence Work Into Verifiable Units
- Finish one small unit and verify it (`just check`), then start the next.

### Test Behavior, Not Implementation
- Tests call the code the way its caller does and assert observable outcomes.
- If a test would still pass when every function returned nothing, delete it.

### Quality Tools (see `core/quality-tools.md`)
- **`crapper`**: Keep every function under **CRAP 10** (or cyclomatic complexity **<= 9** when coverage matching is unavailable) by splitting, testing, or both. Consider whether flat dispatch/case statements are worth reducing.
- **`dryer`**: Eliminate code duplication scoring **0.8 or above**.
- **`mutator`**: Cover the uncovered, kill surviving mutants, delete dead code.

### Refactoring
- Pin current behavior with tests first.
- Change the structure (split oversized files, simplify branches, remove duplication).
- Prove behavior did not change (tests unmodified and green).

---

## 3. Practice

### Keep a Log
- Append what you did, why, and how it was proved to `docs/LOG.md` (newest entry at the bottom).
- Record significant architectural decisions in `docs/DECISIONS.md`.

### Guard the Context Window
- Keep the main thread lean. Delegate bulky exploration or disjoint implementation units to subagents and keep summaries.

### Worktree Cleanup
- Confirm nothing active needs a worktree/temp artifact before removing it. Uncommitted work waits for a decision.

### Commit and Push
- Commit often in small, ordered Conventional Commits (`core/repo-conventions.md`).
- Push once checks pass at task end.
