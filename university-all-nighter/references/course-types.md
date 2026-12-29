# Drills and mocks by course type

Most courses mix types. Take what the exam rewards and leave the rest out.

| Course | Figures that work | Practice | Mock |
|---|---|---|---|
| **Quantitative, algorithmic** (data mining, ML, statistics) | Stepped algorithm on the lecture's data, moving centroids, growing trees | One `LAB` per calculation in the lectures. Paper problems that run an algorithm end to end | One long problem per algorithm, rubric per stage |
| **Maths, physics, control** | Curves with sliders, block diagrams with values on the wires, phase plots | `LAB` with units and sign conventions. Derivations as `order` with equations as lines | Problems with full working, the lecture's notation |
| **Programming, HDL, SQL** | Circuit beside waveform, state machine to drive, code with the active line marked | `order` with decoy lines, then `gaps`, then `code` from memory | Write code, trace output, find the bug, draw the circuit |
| **Deep learning, AI theory** | Pipelines with sizes on each arrow, grids for filters, attention as a grid | Output sizes, parameter and token counts. Code reading, "what does this argument do?" | Short why and compare questions, one or two small calculations, an MCQ block, a design scenario |
| **Fuzzy and intelligent control** | Membership curves with a slider, rule firing with clipped areas, centroid as a balance point | Membership values, set operations, rule strength, defuzzification | Design a controller, sketch the sets, compute the output, a flowchart if past papers have one |
| **Theory, essays** (law, management, humanities) | Timelines, comparison tables that fill in, cause and effect chains | `ESSAYS` with the points the professor marks. `rec` more than `o` | Essays with rubrics |
| **Memorising** (anatomy, pharmacology, vocabulary) | Labelled picture with hidden names, grouping trees | Many short steps, `rec` and `gaps`, a hook per list | Recall, match, label |
| **Diagrams and procedures** | The professor's own diagrams, first complete, then with parts hidden | `order` for the steps. "What goes wrong if this is skipped?" | One "draw the diagram" question with a rubric per element |

## Code courses

- Ask first whether the student wants theory at all. If the marks they are after are for writing code, every screen shows code or asks for code: no questions about the lesson's own wording ("which two jobs does this branch do?"), no definitions, no counting of parts. A rule goes into the one line after the answer.
- The path for each design: the exam's figure beside the key lines with gaps, the same lines again as whole-line gaps, then `write` for the whole code.
- Compile every slide's code with the course's own tool and version. Names can clash with the tool's own parts, and some slide code is only for simulation. Tell the student which ones fail, and keep the slide's version for a paper exam.
- Teach the frame once (library, entity, architecture), then only what changes from design to design.
- "Discuss with diagrams" questions: five to seven points that are both the answer and the checklist, one drawing. The path: `learn`, `sketch`, a `gaps` screen for the keywords, `write`. Give them their own track, so that theory and codes can be done apart.
- Practise in the medium of the exam. Written by hand: `paper:1`, and no screen asks for typing. On a computer: typed, see below.

## Lab exam on a computer

- The student is timed at a keyboard, so skip theory. Per design: look, recipe, type from memory against a timer, compare.
- Find the student's lab projects on the machine: they show the tool version, the device and how they simulate.
- Add a page of the tool's click path and one of real error messages, made by compiling broken copies on purpose.
- Open on what to do tonight, in order. This was the most-used part of the trainer built for a lab exam.

## Professors who reuse questions

- Assignment questions word for word, in their own drills.
- Match the terms, true or false with justification, and MCQ blocks have builders: `MATCHB`, `TFB`, `MCQB`.
- One mock made only of real past questions that are in scope.
