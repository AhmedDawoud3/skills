# Mode: Update

## 1. Find the real copy

| Where it is | Do |
|---|---|
| `D:\Project\skills\<name>` or `D:\Project\skills-work\<name>` | Edit here |
| A real folder in `~/.claude/skills`, `~/.gemini/skills` or similar | Offer to move it in first (section 3) |
| A plugin (`~/.claude/plugins/cache`) | Do not edit, updates overwrite it. Offer a personal skill that replaces it |

## 2. Change it

1. Read the whole skill, not just the part to change.
2. Ask only if the change reverses an existing rule or has several valid readings. Otherwise go ahead.
3. Find every place that states the old rule, including examples and the description, and change them together.
4. Rewrite in place. Tighten nearby text that the change made redundant. Leave the rest alone.
5. Follow `core/registration.md`. The live test targets the changed behaviour.

If the request is a correction of something the skill just did, first check whether the skill was unclear or was ignored. Unclear means reword. Ignored means change the form (`core/standards.md`, section 3), not repeat the rule louder.

## 3. Moving a skill in

1. Find every copy: `python D:\Project\skills\skill-maker\scripts\lint_skills.py` lists them.
2. Compare all copies. Take the newest as the base. Show the user any rule that exists only in an older copy, and ask whether to keep it.
3. Ask whether it is public or work, and put the merged version in that home. If it had its own git history, import it with `git subtree add`.
4. Replace paths inside the skill that point to the old location. Check it against `core/standards.md`, section 5.
5. Get the user's yes to the list of old copies, then archive them (`modes/merge-retire.md`, section 3).
6. Follow `core/registration.md`, including the link step.
