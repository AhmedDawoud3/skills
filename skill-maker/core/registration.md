# Register, Prove, Ship

Run in this order after any change. Commands are PowerShell 7. First set `$n` to the skill name and `$repo` to its home, `D:\Project\skills` or `D:\Project\skills-work`.

## 1. Link (new or moved skills only)

```powershell
New-Item -ItemType Junction -Path "$HOME\.claude\skills\$n" -Target "$repo\$n"
```

Antigravity needs nothing per skill. `~/.gemini/config/skills.json` has an entry for each home, scanned one level deep. For a skill that only Claude Code should load, add its name to the entry's `exclude` list.

If something already exists at the junction path, it is a real copy: handle it with "Moving a skill in" in `modes/update.md`.

## 2. Lint

```powershell
python D:\Project\skills\skill-maker\scripts\lint_skills.py $n
```

Fix every ERROR. Fix each WARN or tell the user why it stays.

## 3. Live test in both tools

Use the test prompt agreed with the user: a realistic request, not "what does this skill do". Run from an empty scratch folder, both at once:

```powershell
$dir = Join-Path ([IO.Path]::GetTempPath()) "skilltest-$n"; New-Item -ItemType Directory -Force $dir | Out-Null
$prompt = '/<name> <realistic request>'
$c = Start-ThreadJob { Set-Location $using:dir; $using:prompt | claude -p --add-dir $using:repo 2>&1 }
$g = Start-ThreadJob { Set-Location $using:dir; agy -p $using:prompt --output-format stream-json --print-timeout 90s 2>&1 }
Wait-Job $c, $g -Timeout 100 | Out-Null
Receive-Job $c; Receive-Job $g
```

Judge each run on two questions:
1. **Did your skill load, and not a built-in with the same name?** For a new or renamed skill, first run `/<name> Use no tools. Print verbatim the instruction text you were given for this skill.` in both tools and compare it with the file. In Antigravity's stream, a loaded skill needs no search: no `list_dir`, `find_by_name` or recursive listing before the skill's rules are applied. An agent that hunts for the file proves nothing about registration.
2. **Did it do what the skill says?** Compare with the good result agreed with the user, and with the baseline run.

Practical points:
- Headless runs cannot answer questions. For a skill that interviews the user, pass is a correct first round of questions.
- If the skill writes files outside the scratch folder, the prompt must point it at a scratch copy, or tell it to print the result and write nothing.
- Keep `--add-dir`. Without it a headless Claude run cannot read the skill's other files, and answers from `SKILL.md` alone.
- Do not pass `--mode plan` to `agy`: it ends with an empty response. Put "write nothing, print the result" in the prompt instead.
- Use PowerShell. Git Bash rewrites `/name` into a Windows path.
- A timeout is not a pass. Rerun with a smaller prompt.

## 4. Commit, and push if private

```powershell
git -C $repo add -- $n
git -C $repo commit -m "feat($n): <what changed>" -m "<why, and what the live test showed>" -- $n
if ($repo -like '*skills-work') { git -C $repo push }
```

Keep `-- $n` on both commands, because another session may have work staged for a different skill. If a push is rejected because the remote moved on, run `git pull --rebase` and push again. Types: `feat` new behaviour, `fix` correction, `refactor` same behaviour, `chore` upkeep.

`D:\Project\skills` is public, and a push cannot be taken back. Tell the user which commits are waiting, and push when they say so. If a git hook refuses a commit because of private words, reword the text. Never use `--no-verify`.

## 5. Report

Files changed, lint result, what each tool printed in the live test, commit hash. Say plainly if a check was skipped or failed.
