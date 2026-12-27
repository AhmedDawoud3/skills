# Mode: Audit

Report first. Change nothing until the user picks what to fix.

## One skill

1. Run the linter with the skill's name.
2. Read every file and check what a script cannot:

| Area | Ask |
|---|---|
| Trigger | Would the user's real phrases select it? Would unrelated requests? |
| Clarity | Can any step be read two ways? |
| Weight | Which lines change no behaviour? What is stated twice? |
| Freshness | Do the paths, commands, versions and tool names still exist? Check them |
| Both tools | Does any step work in only one tool? |
| Tier | Is it too big for one file, or split for no reason? |
| Safety | Does it say what it may write to, and what it must never touch? |

3. Show one table: finding, `file:line`, fix, and priority (breaks the skill, misleads, or tidy-up).
4. Fix the approved items with **Update**, one commit per topic. Keep behaviour changes apart from wording clean-up.

## Whole library

1. Run the linter without a name. It covers form and registration for skills in the repo. For the others it lists copies that differ and names also provided by a plugin.
2. Show one table, worst first: skill, problem, suggested mode (Update or Merge & Retire).
3. Do not open every skill. Offer a full audit only for those with problems.
