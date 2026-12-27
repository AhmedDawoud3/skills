# Self-Improvement

## 1. Which skills get it

- **Default: include it.** Skills that hold taste, style, tool quirks or paths go stale without it.
- **Fixed procedure** (the steps should not change with use, such as `grill-me`): ask the user whether to include it, and recommend one answer.

## 2. Block to paste into a skill

Fill in the parts in angle brackets. Keep it at the end of `SKILL.md`.

```markdown
## Self-improvement

This is a living skill. When it is active you are authorized and expected to edit `<home>\<name>`, even when working in another repo.

- **Run a check when:** the user corrects <what this skill decides>, a step here fails or is wrong, or the task ends and something reusable came up.
- **Belongs here:** anything that applies to future runs. A one-off fact about a day or project goes in that project, not here.
- **How:** rewrite the section where the rule belongs. Replace stale text. Never append a log or a dated story. Keep every file at 150 lines or fewer.
- **Ask first** only before deleting or reversing a core rule: <list them>.
- **Then:** run `python D:\Project\skills\skill-maker\scripts\lint_skills.py <name>`, commit `<home>\<name>` with the reason, <private home: push | public home: push only when the user says so>, and report one line. If nothing needs changing, change nothing.
```

## 3. For skill-maker itself

Same rules. Also run a check when:
- the user changes how a skill you made is worded, sized or structured. That is a preference for all future skills, so it goes in `core/standards.md`;
- Claude Code or Antigravity changes how it loads skills. Fix `core/registration.md` and the linter together;
- the linter misses a real problem or flags a false one. Fix the script and its test.

Core rules of `skill-maker`, ask before changing: the non-negotiables in `SKILL.md`.
