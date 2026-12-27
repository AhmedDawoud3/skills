# Skills

Skills I use every day with AI coding agents. Each one works the same in Claude Code and in Antigravity (Gemini), from a single copy on disk.

| Skill | What it does |
|---|---|
| [skill-maker](skill-maker/SKILL.md) | Creates, updates, audits and retires skills to one standard. Interviews you first, then tests the result live in both tools. |
| [code-standards](code-standards/SKILL.md) | My engineering playbook: how to start a repo, upgrade an old one, and write code day to day. Python, AI, ML, API and React profiles. |
| [university-all-nighter](university-all-nighter/SKILL.md) | Turns lecture files and past papers into an interactive exam trainer that follows what the professor taught. |

## Set it up

Paste this into Claude Code or Antigravity:

```text
Set up the skills from https://github.com/AhmedDawoud3/skills for me.

1. Ask me which skills I want (skill-maker, code-standards, university-all-nighter), which tools I use (Claude Code, Antigravity or both), and which folder to keep the repo in. Suggest a short path without spaces and without my name in it, because it gets written into the files.
2. If I am logged in to the GitHub CLI, fork the repo and clone my fork, so the skills can save what they learn. Otherwise clone it directly.
3. Read the SKILL.md of each skill I chose. Tell me in two lines each what it does and what it may change on my computer. Wait for my OK.
4. In the repo's .md files, except README.md, replace D:\Project\skills and D:/Project/skills with my folder. Leave the endings -work and -archive in place. Commit this change locally and do not push it.
5. Claude Code: link each chosen skill's folder to ~/.claude/skills/<name>. Use a junction on Windows and a symlink on macOS or Linux.
   Antigravity: add {"path": "<my folder>"} to "entries" in ~/.gemini/config/skills.json, and list the skills I did not choose under "exclude". Keep everything already in the file.
6. If I chose skill-maker, it needs an interview skill called grill-me. If I do not have one, install grill-me and grilling from https://github.com/mattpocock/skills.
7. Run: python skill-maker/scripts/lint_skills.py <name> for each chosen skill, and show me the result.

If a skill with the same name already exists on my computer, stop and ask me. Never overwrite it.
```

Then start a new session and type `/skill-maker`, `/code-standards` or `/university-all-nighter`.

## Good to know

- **The skills edit themselves.** When you correct one, it rewrites its own files and commits the change, so your copy drifts towards your taste. Look at the git log now and then.
- **The paths are mine.** They point to `D:\Project\skills` until the setup prompt replaces them.
- **Two homes.** `skill-maker` keeps private skills in a second folder next to this one, ending in `-work`. Create it when you first need it.
- **Check before you push.** A public fork shows everything the skills learned, including your folder path. I block private words with a git hook of my own, which is not part of this repo.
- **Tested on Windows 11 with PowerShell 7.** The commands inside the skills are PowerShell. I have not tried macOS or Linux.
- **`code-standards` has strong opinions**, such as `uv`, `ruff` and strict typing for all Python. Fork it and change what you disagree with.

## Credits

- The working method in `code-standards` is based on [ub-mode](https://github.com/unclebob/ub-mode) by Robert C. Martin.
- One table in `skill-maker` is adapted from [superpowers](https://github.com/obra/superpowers) by Jesse Vincent.
- `skill-maker` runs its interviews with `grill-me` by [Matt Pocock](https://github.com/mattpocock/skills). It is not included here.

Licence: [MIT](LICENSE). Notices for the adapted parts are in [THIRD_PARTY.md](THIRD_PARTY.md).
