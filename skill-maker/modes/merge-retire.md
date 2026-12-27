# Mode: Merge & Retire

## 1. Gather evidence

- **Overlap:** the linter without a name lists duplicate copies and names also provided by a plugin. Also compare descriptions: two skills that answer the same request compete.
- **Use:** count past invocations. Low use alone is not a reason to retire a skill the user types by hand.

```powershell
Get-ChildItem "$HOME\.claude\projects" -Recurse -Filter *.jsonl |
  Select-String '"skill":"([\w:-]+)"' -AllMatches | ForEach-Object Matches |
  Group-Object { $_.Groups[1].Value } -NoElement | Sort-Object Count -Descending
```

This counts Claude Code only. Say so.

## 2. Propose

Show one table: skill, evidence, action (keep, merge into X, retire), and what would be lost. Wait for a yes to the exact list.

**Merging:** choose the skill the user calls most as the survivor. Move over only rules it lacks, and add the retired skill's trigger phrases to its description. Then ship it with `core/registration.md` before retiring the other.

## 3. Archive

Moves, never deletes. `$src` is the folder to retire:

```powershell
$dst = "D:\Project\skills-archive\$(Get-Date -Format yyyy-MM-dd)\$(($src -replace '^[A-Za-z]:\\', '') -replace '[\\/]', '__')"
if ((Get-Item $src).LinkType) { throw 'This is a link, not a copy. Remove only the link.' }
New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
Move-Item $src $dst
```

The folder name keeps the original path, so restoring is one move back. The archive is outside every folder the tools scan.

- **A link:** remove just the link with `(Get-Item <path>).Delete()`. Never use a recursive delete on a junction.
- **A skill in the repo:** remove its junction, archive the folder, then commit the removal.
- **A plugin's skill:** leave the files. Give the user the command to disable the plugin.

Run the linter again to confirm nothing points to a missing folder.
