---
name: university-all-nighter
description: Use when the user wants to study, revise or prepare for a midterm, final, quiz or lab exam from their own course files (lecture PDFs or slides, notes, assignments, past papers) or the professor's lecture videos, in any subject. Phrases include /university-all-nighter, "help me study this course", "make me a study guide", "turn my lectures into something interactive", "make mock exams from my slides", "my final is on Wednesday, here are the PDFs", even if they never say trainer. Also use when the user shares a past paper or says something about how a professor sets or marks exams, and to extend or fix a trainer built earlier.
---

# University All-Nighter

Turns one course's real material into an interactive trainer that takes a tired student from zero to exam-ready in one or two nights. The student spends almost all the time in **Learn**, so that is where the effort goes.

Two things decide the grade:

1. **Fidelity.** The professor writes the exam from the lectures. Teach what the lectures say, in their words, with their methods and examples.
2. **Retrieval.** The student answers before being told, and by the end of a step produces the answer from memory, in the form the exam asks for.

## Read before working

| File | When |
|---|---|
| `references/fidelity.md` | Always, before planning. Sources, exam format, what may not be added |
| `references/lesson-design.md` | Always, before writing a step. What a good screen is |
| `references/professors.md` | Always, before planning, and whenever the user says something about a professor. The private profiles |
| `references/content-format.md` | Always, before writing content. Data shapes and the figure kit |
| `references/course-types.md` | When choosing drills and mock format |
| `references/deliver.md` | When building or handing over |

## Steps

1. **Inventory.** List every file in the course folder, any `COURSE_CONTEXT.md`, and the exam date. Open the professor's file in `professors/` and read any paper it does not list yet. If it is missing or thin, ask once for past papers, also from the professor's other courses, and for what the student knows about the professor. Otherwise ask only what the files cannot answer, usually the scope.
2. **Extract.** `python -I scripts/extract_sources.py <folder> <out_dir>`. Read all the text, then look at every contact sheet: tables, formulas and figures are often only images. For videos, `python -I scripts/yt_transcript.py --list <url>` first, then `<url> <out_dir> --lang ar`.
3. **Plan.** One list of steps per lecture, one idea each. Topics the professor asks often come earlier and get more practice, and no lecture topic is dropped. For a final, make two tracks: "New for the final" and "Midterm part". Both start fresh. Reuse the midterm trainer's content for the second one, and re-check it.
4. **Verify.** Recompute every number with Python. Compile every piece of code with the real tool if it is installed.
5. **Write.** Copy the patterns in `assets/example/course.js` into `<course folder>/trainer/course.js`, plus one file per lecture, plus `practice.js`, `mocks.js`, `cheat.js`.
6. **Build and check.** `node scripts/build.js <course folder>/trainer`, then `python -I scripts/visual_check.py <built.html> <shots_dir>`. Look at every contact sheet. Fix, repeat.
7. **Audit.** Go through `references/fidelity.md`, section 3, on the finished text.
8. **Hand over.** `references/deliver.md`.

Close to the exam, ship early: hand over the new track first, then add the rest to the same trainer. Progress is kept.

## The page

Four tabs, the same for every course: **Learn** (with the map of all steps), **Practice** (one mixed queue of learned steps, calculations and written drills, missed ones first; under Written, a list opens any question directly), **Mock exam**, **Cheat sheet**. One thin line shows steps left and when they end at the student's own speed. No plan page, no scores from earlier exams.

The engine is in `assets/engine/`. Content files never touch it. If a course needs something it cannot do, add it to the engine so the next course has it, extend `assets/example/course.js` to show it, and rebuild the example as the test.

## Rules that are easy to break

- A step without a figure is the exception. If the idea moves, changes or depends on something, the student moves it.
- At most three short lines on a screen. The rest goes in `more`.
- Colour is a code for the step's own things. It is never decoration, and never the only signal.
- The right answer is not the longest option, and not the only one with a reason or a bracket.
- Own examples are labelled "Practice example, not on the slides".
- Never hand over with a FAIL from either check, or without looking at the contact sheets.
- Laptop first. The phone only has to work.

## Red flags

| Thought | Reality |
|---|---|
| "The text extraction looks complete" | The formula table was an image. Look at the sheets |
| "I'll put the paragraph on the screen, it is all important" | The student stopped reading. Split it into steps |
| "The textbook way is clearer" | The professor marks their own way |
| "I'll publish while the check runs" | A broken page went live that way |

## Self-improvement

This is a living skill. When it is active you are authorized and expected to edit `D:\Project\skills\university-all-nighter`, even when working in another folder.

- **Run a check when:** the student corrects content, style or layout; a step here fails; or the task ends and something reusable came up. Saved progress of earlier trainers is evidence too (`references/deliver.md`, section 4).
- **Belongs here:** anything that helps the next course. Facts about one course go in that course's `COURSE_CONTEXT.md`, facts about a professor in `professors/`.
- **How:** rewrite the section where the rule belongs. If a script can check it, put it in `scripts/`. Never append a log or a dated story. Keep every `.md` file at 150 lines or fewer.
- **Ask first** only before dropping or reversing a core rule: fidelity to the lectures, Learn as the main part, two separate tracks, colour as a code, both checks before hand-over.
- **Then:** rebuild the example, run `python D:\Project\skills\skill-maker\scripts\lint_skills.py university-all-nighter`, commit only this folder with the reason, and report one line. The repo is public: no names of professors, students or universities in files or commit messages, `professors/` stays ignored, and push only when the user says so. If nothing needs changing, change nothing.
