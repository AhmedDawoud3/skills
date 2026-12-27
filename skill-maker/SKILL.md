---
name: skill-maker
description: Use when the user wants to create, capture, update, fix, audit, merge or retire a personal agent skill, e.g. /skill-maker, "make a skill for this", "turn this into a skill", "update my release-notes skill", "check my skills". Prefer this over skill-creator and superpowers:writing-skills for the user's own skills. Also use when a task is finishing and the same multi-step workflow has come up repeatedly. In that case offer in one line, at most once per session, to make it a skill, and create nothing until the user agrees.
---

# Skill Maker

Creates and maintains personal skills to one standard, so every skill works the same in Claude Code and Antigravity (Gemini).

**Two homes:** `D:\Project\skills\<name>` in a public git repo, and `D:\Project\skills-work\<name>` in a private one. Claude reads each skill through an NTFS junction in `~/.claude/skills`. Antigravity reads both repos through `~/.gemini/config/skills.json`. One real copy, two readers.

## 1. Pick the mode

| The user wants | Mode | Read first |
|---|---|---|
| A skill that does not exist yet | **New** | `modes/new.md`, `core/standards.md` |
| This conversation's work turned into a skill | **Capture** | `modes/capture.md`, then `modes/new.md` |
| A change, fix or correction to a skill, or a skill moved into the repo | **Update** | `modes/update.md`, `core/standards.md` |
| One skill checked, or the whole library when no name is given | **Audit** | `modes/audit.md`, `core/standards.md` |
| Overlapping or unused skills cleaned up | **Merge & Retire** | `modes/merge-retire.md` |

Every mode that changes files ends with `core/registration.md`: lint, live test in both tools, commit. If the request fits two modes, say which one you picked and continue.

## 2. Non-negotiables

1. **One real copy.** A skill's files exist only in its home. Everything else is a link or a config entry.
2. **Both tools, always.** Name the action, not one tool's function. Where a tool name helps, give both (`core/standards.md`).
3. **Full grilling for New and Capture.** Run the `grill-me` skill to the end, whatever the skill's size. A list of defaulted questions is not an interview.
4. **Smallest tier that fits.** One file until there is a reason for more.
5. **Self-improvement is on by default.** For a fixed procedure, ask the user whether to include it (`core/self-improvement.md`).
6. **Done means proven.** The linter passes, and a live run in Claude Code and in Antigravity shows the behaviour. Report what each run printed.
7. **Commit each finished change** with a Conventional Commit that says why. No `Co-Authored-By` or AI attribution lines. Push `skills-work` right away. Push `skills` only when the user says so, because it is public.
8. **Nothing is deleted.** Retired skills and replaced copies go to `D:\Project\skills-archive` after the user confirms the list.
9. **Work stays private.** Names of people, clients, companies and work repos, internal links and private paths never enter the public repo, neither in files nor in commit messages.

## 3. Red flags

| Thought | Reality |
|---|---|
| "`~/.claude/skills` is the standard location, I'll write it there" | That folder is for links. A real folder there has no history and Gemini never sees it. |
| "I'll copy or link it into `~/.gemini/skills` too" | The repo entry already covers Antigravity. A second path is a duplicate that goes stale. |
| "It's a small skill, a few assumed defaults will do" | The user chose full grilling for every new skill. Small skills just finish it sooner. |
| "It answered correctly in Antigravity, so it loaded" | The agent may have found the file by itself. Check the tool calls (`core/registration.md`). |
| "The skill is clear, no need to run it" | Clear to its author. Run it. |
| "The lesson came from a work repo, I'll say so in the commit" | The commit is public. Say what was learned, not where. |
| "I'll add a bullet at the bottom" | Rewrite the section where the rule belongs. |

## 4. Self-improvement

When this skill is active you are authorized and expected to edit `D:\Project\skills\skill-maker` and commit. Rules and triggers: `core/self-improvement.md`.
