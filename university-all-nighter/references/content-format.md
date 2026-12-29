# Content format and figure kit

A trainer is a folder of `.js` files next to the lectures. `course.js` loads first, the rest in name order. Each file runs in its own block, so helper names never clash. The files fill arrays the engine already declares: `M`, `LAB`, `ESSAYS`, `MOCK`, `CHEAT`. **`assets/example/course.js` shows every pattern working. Start from it.**

```js
Object.assign(COURSE, {title:'FPGA final', key:'fpga-final', lang:'vhdl',   // lang: vhdl or py, for bold reserved words
  about:'One sentence about the trainer.', min:3,                            // minutes per step until the real speed is known
  tracks:{new:'New for the final', old:'Midterm part'},                      // the first track is the default
  prof:['Three problems in 180 minutes.']});                                 // optional, 6 lines at most, shown above the mocks
M.push({lec:'Lec 3', title:'State machines', track:'new', steps:[ ... ]});
```

`paper:1` in `COURSE` is for a handwritten exam: gaps become numbered blanks, whole codes and mocks lose their boxes, and the student writes on paper, checks, and taps what was missed.

`key` names the saved progress. Never change it, or any step `id`, after hand-over.

## 1. A step

```js
{id:'fsm1', t:'Title for the map', src:'Lec 3, slide 12', lec:'The lecture text about this idea, plain.',
 c:{locked:1, opened:2}, fig, beats:[ ...screens ]}
```

`lec` is what "I'm stuck" answers from. Paste the slide's real wording, not a summary. Optional `asked:'Asked in 4 of 5 finals'` shows a small tag beside the source, 34 characters at most. A screen:

| Field | Meaning |
|---|---|
| `ask` | The sentence at the top. `[locked]` takes its colour from `c`. Same in `say`, `x`, `more`, options |
| `s` | State change before the screen: an object, a function `F=>{}`, or a list of both |
| `free` | Names the student may change, separated by spaces |
| `then`, `ms` | State change after the answer. A list plays as an animation, one entry every `ms` |
| `unlock` | Names that become free after the answer |
| `fig` | Another figure for this screen, or `null` for none |
| `say`, `hook`, `more` | Text beside the figure, memory hook, hidden detail. Beside typed answers use `pre` with `fig:null`, the hook then comes after the answer |
| `x` | One line of why, shown after the answer |
| `hint` | Replaces the grey help line in the bar |

One kind of question per screen, or none:

| Field | Question |
|---|---|
| `o:[right, wrong, ...]` | Pick one. **The right one comes first**, the page shuffles. `keep:1` sorts instead |
| `gaps:"x <= {{b}};"` | Type the missing parts. `{{a\|b}}` accepts either, so a list in any order gets every word in each gap. `plain:1` for prose, `pre` for a finished example beside it, `cap` for a caption |
| `num:[['Label', 0.5]]` | Type numbers. Fractions work, tolerance 1% or 0.01, or a third value |
| `order:[lines], dis:[extra]` | Put lines in order. `text:1` for sentences |
| `rec:'model answer'` | Answer from memory, then compare |
| `write:'drill id'` | Write the whole answer of that `ESSAYS` drill, code or essay, with its question and `fig`, then compare by line or by point |

| `learn:'drill id'` | No question. Shows the whole written answer once: the drill's `sketch` and its `points` |
| `sketch:'drill id'` | Draw that drill's `sketch` on paper from memory, then tap the `parts` that are missing |

Steps from the first engine, `{id, t, b, hook, q}` with `STEPFIG[id]`, still work. They become a text screen and a question.

## 2. A figure

```js
const fig = {
  s:{x:20, on:0},                       // starting state, plain data only
  free:'x',                             // what is free on screens without a question
  ctl:[{k:'x', l:'Temperature', min:10, max:40, step:1, f:v=>v+' °C'},    // slider
       {k:'i', n:5, ms:900}],           // Back, Next, Play over 5 frames
  act:{clk(F){ ... }},                  // what a button in the drawing does
  on(F, k){ ... },                      // runs after the student changes k, for example to log a waveform
  draw(F, {done, i}){ return svg }      // pure. Return [left, right] for two views side by side
};
```

`draw` must return the same shape of drawing for every state, so the page can animate from one to the next. No clocks, no random numbers and no page access in it. To hide an answer, put a flag in the state and draw `?`.

Kit functions, all in `assets/engine/kit.js` with their options in the comment above each. Colours are numbers: 0 ink, 1 blue, 2 orange, 3 magenta.

| Function | Draws |
|---|---|
| `svg(w, h, label, body)` | The frame. About 600 wide for half the screen, 1100 for all of it |
| `txt`, `box`, `arrow`, `lamp` | Pieces for circuits, block diagrams and pipelines |
| `sw(k, x, y, v)`, `btn(action, x, y, text)` | A switch and a button inside a drawing |
| `wave(rows)` | Signals over time, with buses and unknown parts |
| `fsm({nodes, edges, now, go, mv})` | State machine with a dot that travels along the lit edge |
| `plot({x, y, f, p, v})` | Curves, points and lines on axes |
| `grid(rows)` | Matrix, truth table, map, image patch. Cells can be tapped |
| `table(head, rows)`, `code(text)` | HTML table and code block with marked lines |
| `STEPS[id] = () => [{svg, say}]` with `STP(id, caption)` | A stepped figure made of ready frames |

Any drawn element becomes tappable with `data-tap="k"` (flips `F.k`), `data-set="k:v"` or `data-do="action"`.

## 3. Practice, mocks, cheat sheet

```js
LAB.push({id, t:'Title', track, make(){ return {p:'Question with numbers', f:[['Label', value]], sol:'Full working', fig} }});
ESSAYS.push({id, track, title, prompt, points:[...], model:'<p>...</p>'});         // written answer. `sketch` is its drawing or table, `parts` what the drawing must show
ESSAYS.push({id, track, title, prompt, hint, code:`...`});                          // code from memory, compared line by line. `fig` is the figure the exam gives
ESSAYS.push({id, track, title, prompt, lines:[...], dis:[...]});                    // lines in order
MOCK.push({id, track, title, mins, desc, qs:[{type, marks, q, rub:[['Point', 2]], model, fig}, MCQB(...), MATCHB(...), TFB(...)]});
CHEAT.push(['Heading', '<p>...</p>', 'new']);
```

`make` uses `ri(a, b)`, `pick1(list)`, `f3(x)`. Draw numbers until the case is interesting, and avoid ties.

## 4. Traps

- Formulas: `<div class="eq tex">LaTeX</div>`. Double every backslash inside a JS string, write `&amp;` for `&`, `^{\\prime}` for `'`, and no `<`. No `$$` around it, that shows on the page.
- Beside `num` or `gaps` a figure gets half the width. Draw it about 600 wide, or its labels are too small to read.
- `arrow(d)` takes a path string, such as `'M60 160L250 160'`. The colour variables have capital letters: `--A`, `--At`, `--onA`.
- A `LAB` that returns `fig` does not show `p`. Put the numbers into the figure, or leave `fig` out.
- `lines` of sentences instead of code need `text:1`, or they appear in the code font.
- Check every `LAB` against a second calculation written in Python from the printed question, 40 random sets each.
- Straight quotes and apostrophes inside a string of the same quote break the file. Use template strings for prose.
- A replacement by regular expression across a content file has broken trainers before. Replace exact text that occurs once.
- A step name in `free` must exist in the state, the controls or the actions. `build.js` checks it.
