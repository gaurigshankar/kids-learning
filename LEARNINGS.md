# LEARNINGS.md

One line per lesson that a review or the parent found. Newest at the bottom. Add a line (and, if it is a rule, a bullet in DESIGN.md §17) whenever a PR teaches something new. See [WORKFLOW.md](WORKFLOW.md).

| Week | Found by | Lesson | Now enforced by |
|---|---|---|---|
| 1-2 | Opus + Codex reviews | Goal must be visible, options shown, positive feedback only, one SVG mascot, no countdowns | DESIGN.md §17 |
| 3 | Codex | Generated puzzles must be checked for exactly one right answer | `tools/verify-patterns.mjs` |
| 4 | Parent (iPad) | Red emoji on the top bar and in rewards read as alarm | §14 grep, §17 |
| 5 | Codex | Colour must never be the only clue | §17 |
| 6 | Parent (shape-sorter toy) | "Match the shape to its hole" is too easy for a child who did a toddler sorter; teach turning, predicting, counting, composing | Storyboard step "Not allowed to be too easy" |
| 6 | Codex storyboard review | Teach a control (the turn button) once on screen before the child must use it; a mirror needs an animation, not words | §17 Picture Patches |
| 6 | Codex build review | Two identical pieces can swap places, giving two valid pictures: a solver that treats identical shapes as interchangeable undercounts | Verifier asserts no duplicate shapes |
| 6 | Codex build review | A timer started in one mode survives a pause or a second tap; use a mode flag and a round token | Review prompt: timers and pause |
| 6 | Codex build review | Double-tap on Hedgy restarted the demo | Review prompt, §14 script step 6 |
| 6 | **Parent (cold read)** | A grid of coloured squares gives no goal; the board must be one picture with a piece missing (ghost of the piece, reveal on placing) | WORKFLOW cold-read gate, §17 |
| 6 | Codex review of the late change | A late visual change can misalign by 1-3 px (borders change the padding box) and duplicate a reward; review big late changes too | WORKFLOW reviews |
| 6 | Self | The first fix of a bug broke four levels (`allDone`); the bot caught it | Run the bot after every fix, not only at the end |
