# Build, hand over, debrief

## 1. Build and check

```powershell
node scripts/build.js "<course folder>\trainer"                          # writes <key>-trainer.html next to the trainer folder
python -I scripts/visual_check.py "<built.html>" "<temp shots folder>"   # five browsers, a few seconds
```

- `build.js` checks everything first and writes nothing if something fails. `--draft` writes anyway, for looking at unfinished work only.
- `visual_check.py` reports page errors, broken formulas, sideways scrolling, screens that do not fit 1366x768 before or after answering, cut-off code, touching labels, unreadable text and wrong grading. A lesson screen that does not fit has too much on it: split it.
- Look at every contact sheet for overlaps, labels on lines and unreadable text. Add `--dark` once. Use `--only id,id` while fixing.
- Then play one step yourself in the browser: tap, answer wrong, answer right, reload. Delete the shots folder.

## 2. Hand over

**Claude Code, or any tool with artifacts.** Read the artifact server's page rules first. Create the artifact from the built file, private. Declare two capabilities: `db`, so progress follows the student's account (document `progress/me`, owner reads and writes), and `sample`, which turns on "I'm stuck, explain". When updating, republish to the same artifact so progress stays, and keep both capabilities declared.

**Antigravity, or no artifacts.** The built file is complete on its own. Leave it in the course folder and give a clickable `file://` link. Progress stays in that browser, and the map page has buttons to save and load it as a file. The "I'm stuck" button hides itself.

Publish only after both checks pass, never at the same time.

Tell the student, in a few lines: the link, what each track covers, slide errors and code that does not compile, anything left out or uncertain. If one thing would help most (a past paper), ask for it.

## 3. Hook pictures

Only for long acrostics, if the student likes them. Antigravity: the `image-generator` subagent, in parallel. Claude Code: `python -I scripts/gen_hook_images.py scenes.json <dir>`, which uses the `agy` tool and may need a second run. One flat storybook style, 16:9, no text in the picture. Look at each one, then `python -I scripts/pack_hook_images.py <dir> <trainer>/hooks-img.js`.

## 4. Learn from use

Read the saved progress of finished trainers before building the next one (artifact database, document `progress/me`, or the exported file). It improves this skill. It is not shown to the student and does not change what a new trainer covers.

| Field | Tells |
|---|---|
| `done` | Step id and time finished. Where the night was spent, and where it stopped |
| `t` | The last step times in ms |
| `cards` | Per item `box` 0 to 4 and `wrong`. Steps many wrong answers point at are badly taught |
| `stuck`, `qs` | Steps where help was asked, and the questions. The best list of what to rewrite |
| `mock` | Scores in `hist` |

Unused tabs, steps skipped in seconds, and questions asked again and again each deserve a change here.

## 5. Debrief

After an exam, offer it once: "Two minutes on the exam?" Ask what came up, what the trainer had, what it missed, and what wasted time. Then:

- Facts about the professor and the paper go in the course's `COURSE_CONTEXT.md`, for the next exam by the same person.
- What applies to every course goes into this skill (see Self-improvement in `SKILL.md`).
