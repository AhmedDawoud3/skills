# Mode: New

## 1. Check that it should exist

- Search the names and descriptions of installed skills: both homes, `~/.claude/skills`, and enabled plugins. If one covers most of the request, propose **Update** instead.
- A rule that a linter, formatter or hook can enforce belongs there. A fact about one repo belongs in its `AGENTS.md`.
- Say so in one line if either applies. The user decides.

## 2. Grill

Run the `grill-me` skill in full. If you cannot start it yourself, read `~/.claude/skills/grill-me/SKILL.md` and follow it. Always do that in Antigravity, where `/grill-me` is a different, built-in command. Look up facts yourself and ask only for decisions. Before you leave this step, the user has settled:

- **Home:** public or work? If the skill must name people, clients, companies, internal links or private paths, it is work.
- **Trigger:** the words they will type, and whether it may start by itself.
- **Outcome:** what exists afterwards, and one example of a good result.
- **Out of scope:** what it must not do or touch.
- **Known traps:** where an agent goes wrong today.
- **Side effects:** files, remotes or services it writes to.
- **Self-improvement:** included by default. Ask when it is a fixed procedure.
- **Test prompt:** one realistic request, and how to judge the answer.

Then state the tier and file list, and get a yes.

## 3. Baseline

Run the test prompt in a fresh headless session before the skill exists (command in `core/registration.md`, step 3). Write down what goes wrong. Those failures are what the skill must fix.

If nothing goes wrong, tell the user the skill may not be needed, and let them decide.

## 4. Write

Write `<home>\<name>` following `core/standards.md`. Cover the baseline failures and the user's decisions, and nothing speculative.

## 5. Ship

Follow `core/registration.md`. If the live run still shows a baseline failure, fix the wording and run again.
