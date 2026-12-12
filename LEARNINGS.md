# LEARNINGS.md

One line per lesson that a review or the parent found. Sorted by week. Add a line (and, if it is a rule, a bullet in DESIGN.md §17) whenever a PR teaches something new. See [WORKFLOW.md](WORKFLOW.md).

| Week | Found by | Lesson | Now enforced by |
|---|---|---|---|
| 1-2 | Opus + Codex reviews | Goal must be visible, options shown, positive feedback only, one SVG mascot, no countdowns | DESIGN.md §17 |
| 3 | Codex | Generated puzzles must be checked for exactly one right answer | `tools/verify-patterns.mjs` |
| 3 | Codex review | Colour must never be the only clue | DESIGN.md §17 |
| 4 | Parent (reported in chat) | Red emoji on the top bar and in rewards read as alarm | §17, manual check (grep covers ❌ ⭕ ❓ and red colours, not every emoji) |
| 6 | Parent (reported in chat) | "Match the shape to its hole" is too easy for a child who did a toddler sorter; teach turning, predicting, counting, composing | DESIGN.md §2 plan ("already mastered / what this adds") |
| 6 | Codex storyboard review | Teach a control (the turn button) once on screen before the child must use it; a mirror needs an animation, not words | §17 Picture Patches |
| 6 | Codex build review | Two identical pieces can swap places, giving two valid pictures: a solver that treats identical shapes as interchangeable undercounts | Verifier asserts no duplicate shapes |
| 6 | Codex build review | A timer started in one mode survives a pause or a second tap; use a mode flag and a round token | Review prompt: timers and pause |
| 6 | Codex build review | Double-tap on Hedgy restarted the demo | Review prompt, §14 script step 6 |
| 6 | Parent (reported in chat) | A grid of coloured squares gives no goal; the board must be one picture with a piece missing (ghost of the piece, reveal on placing) | WORKFLOW cold-read gate, §17 |
| 6 | Codex review of the late change | A late visual change can misalign by 1-3 px (borders change the padding box) and duplicate a reward; review big late changes too | WORKFLOW step 8 (review large late changes) |
| tools | Outsider architect review | A test tool that reports success when the page failed to load, or when its arguments are wrong, is worse than none; it must exit non-zero and clean up after itself | `tools/browser-test/` exit codes; WORKFLOW tool notes |
