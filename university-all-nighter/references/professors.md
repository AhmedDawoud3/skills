# Professor profiles

One private file per professor: `professors/<first>-<last>.md`, next to `SKILL.md`. It belongs to the person, not the course, because the same habits come back in the next course. Create the folder if it is missing.

The folder is in `.gitignore` and exists only on this computer. Never force-add it, never run `git clean -x` here, and never copy a name or a hint from it into the public files or a commit message.

## 1. The file

At most 150 lines. Rewrite lines in place, no diary.

```markdown
# Dr. First Last
Teaches: <this course>. Before: <other courses>. Updated: 2030-01-31

## Exam format
Time, marks, number of questions, question types, open or closed book. One line per kind of exam.

## What gets asked
| Topic | Finals | Midterms | Newest |
|---|---|---|---|
| Topic in the lecture's words | 3 of 4 | 1 of 2 | 2029 final |

## Whole questions that came back
The question with its numbers, and the papers it was in.

## Style
How questions are worded, what the model answers contain, what costs marks.

## Hints
- 2030-01-12, student: "..."
- 2030-01-10, class chat: "..."

## Gaps
Asked in papers but missing from the lecture files. Unclear facts to ask about.

## Papers read
- path, which exam, and how it is known to be this professor's
```

## 2. Filling it

- **Papers.** Read every page as a picture, scans and phone photos too. Count per paper, not per question, finals and midterms apart. A paper printed twice or saved under two names counts once. File names lie and headers get copied from older papers, so compare the questions before you call two papers the same.
- **Midterm against final.** Compare each final with the midterm of its own term, question by question. Write what came back: word for word, the same calculation with new numbers, or only the idea. This term's midterm is then the best forecast, so ask for it if it is missing.
- **Programme.** Time and marks often belong to the student's programme, not to the professor. Note who sat each paper, and forecast the format from papers of the student's own programme.
- **Whose paper is it?** A printed name settles it. Without one, look at repeated questions and at the author field of the PDF, and write how sure it is. The author field alone is weak: colleagues reuse each other's files. A paper by someone else for the same course shows topics only, never this professor's habits.
- **Another course by the same professor** shows format, style and how much is reused. Keep its topics out of the table for the current course.
- **What the student says**, in any chat where this skill is active: save it at once with the date, and report it in one line. Do not ask first.
- **Class chat exports.** Search for the professor's name, the course, and words for exam, quiz, marks and "not included". Take hints about exams only. Write "class chat", no names or numbers of classmates.
- **Assignments.** Compare them with the papers. If exam questions come from them, say how many. The course folder is often incomplete, so look in Downloads and ask for later sheets before you write that a lecture has none. A sheet without its lecture means a lecture file is missing.
- **Where each question comes from.** Map every question of an old final to its lecture and assignment. That gives the marks from before and after the midterm, and shows lectures that were taught but never sent.
- **Source of the lectures.** Find the book or public course behind the slides. It explains unclear slides and has more exercises of the same kind.
- **Forecast.** End with a short "Likely final" section, marked as a guess, and rewrite it when a new paper arrives.

## 3. When sources disagree

- Between papers and what the student says, the newest wins.
- A class chat hint can raise a topic, never lower one, until the student confirms it.
- Keep the losing line and mark it "older", so the next paper can settle it.

## 4. Using it

- **Order:** inside a track, modules on often-asked topics come first, as far as they do not need a later one.
- **Depth:** a topic in half of the papers or more ends with the exam's own question answered from memory, has at least two drills, and is in a mock. A question that came back word for word is a drill, word for word. If midterm questions come back, this term's midterm is drilled in the same way.
- **Never asked, or "will not come":** still taught, in fewer steps and later.
- **Mocks:** the profile's format, time, marks and wording.
- **On the page:** `asked` on the steps of counted topics, and `COURSE.prof` with up to 6 lines on format and habits. Write counts from the table, not impressions.
