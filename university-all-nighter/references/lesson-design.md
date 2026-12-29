# What a good lesson screen is

The student is tired, it is late, and the exam is close. Every rule here removes something they would otherwise have to work out.

## 1. A step

A step teaches one idea in 2 to 6 screens. Each screen has one sentence at the top, one figure in the middle and one bar at the bottom where every answer goes. The usual order:

1. **Try.** The student moves something and guesses. No explanation yet.
2. **See.** The figure answers. One line says why.
3. **Use.** A second question where the idea has to be applied, with different values.
4. **Name.** The lecture's term arrives after the idea it names ("That makes it a Mealy machine").
5. **Produce.** The last question is written, not picked: missing code lines, a number, a definition, an order. Put a finished example beside it the first time.
6. **Play** (optional). Everything unlocked, no question.

A list, a definition or a fact with nothing to move can be one `say` screen and one question. Do not force a figure onto it.

## 2. Why these rules

Averages from reviews, mostly of short lab studies. Good bets, not guarantees.

| Rule | Evidence | Source |
|---|---|---|
| Colour links the same thing across figure, chart and text | Signalling helps, d = .38 over 29 experiments, most for beginners | Alpizar and others, 2020 |
| Guess before being told, one question per key idea | Prequestions help the asked point (g = .54), hardly anything else | Meta-analysis, 2024, doi 10.3758/s13423-023-02353-8 |
| Labels sit on the thing they name, never in a legend or a caption below | Text next to its picture beats split layouts, g = .63 over 58 comparisons | Schroeder and Cenkci, 2018 |
| Nothing is there to look nice | Interesting extras lower learning, 58 studies | Sundararajan and Adesope, 2020 |
| End on producing, come back later | Practice testing and spacing are the two best-supported techniques | Dunlosky and others, 2013 |
| Mixed practice, not one topic at a time | Interleaving, moderate support | Dunlosky and others, 2013 |
| Light page by default, dark follows the device | Dark text on light is read more accurately | Piepenbrock and others, 2014 |

## 3. Text

- The top sentence is the question itself, under 130 characters. Not a heading.
- At most three short lines on a screen. Details go in `more`, worked steps go in the figure.
- The explanation after an answer is one or two sentences, and says why, not "correct because".
- Everyday words around the lecture's own terms. Explain a term the first time it appears.
- A wrong guess is "Not this time", in neutral ink. Green with a tick means right. Nothing is red.

## 4. Colour as a code

- Each step declares its code: `c:{locked:1, card:1, opened:2, shut:2}`. 1 is blue, 2 is orange, 3 is magenta, 0 is ink.
- **Three at most on a screen.** A fourth hue cannot be told apart by colour-blind readers next to these.
- One colour, one meaning, for the whole step, in the figure, the chart, the text (`[locked]`) and the code. If the lamp copies card, the lamp takes the colour of card.
- Every coloured thing also carries its name. Green is only for right answers.
- Code is not syntax-highlighted. Reserved words are bold, colour stays free for the step's code.
- For another meaning (true and false, on and off) use filled and hollow, not a new colour.

## 5. Figures

- Pick what the student should be able to do, then the figure: a machine to drive, a curve to slide, a grid to step through, signals over time, a circuit with values on its wires.
- Use the lecture's own example and numbers, to scale. If the slide has a diagram, keep its shapes and labels.
- Show the same event in two views side by side when that is the insight (the circuit and its waveform).
- Unlock only what the question needs (`free`). Hide the answer with `?` until the student commits. Labels give it away too: read every word in the figure against the question.
- Text in a figure is 17 units or more in a 600-wide drawing, or it is unreadable on the laptop.
- An algorithm with rounds gets a stepped figure with Back, Next and Play, and one line per round.

## 6. Questions

- Every question must be one the exam could ask, or a piece of its answer. A question about how the lesson is put together is neither.
- Ask what this professor asks: idea, why, compare, a small calculation, a code line. Not years, totals or error rates.
- Options have the same length and shape. Wrong ones come from neighbouring slides and from real mistakes.
- Two or three options are fine when only two or three are plausible.
- Every calculation shows its full working, also when the slide gives only the result.
- Mock questions in the MCQ format are clickable and marked automatically. Written ones are marked against a rubric whose points add up to the marks.

## 7. Memory hooks

Only for lists the exam wants by heart. An acrostic that is a natural, vivid sentence with every letter in order ("Kind grey cats have large sad eyes now empty"), or a real word the letters form (ASTC, "All Students Take Calculus"). Bold the letters and spell out the mapping. For single facts, a short rhyming line at most. Never bend a fact to fit, and never write stretched prose about a character doing the steps: this student rejected those. If one hook is disliked, fix every one like it.
