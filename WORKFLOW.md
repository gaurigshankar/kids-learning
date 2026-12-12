# WORKFLOW.md

How a new exercise goes from idea to merged PR. [DESIGN.md](DESIGN.md) says **what** a game must be; this says **how** to build one and **what to check, in which order**. Weeks 3-6 were built this way, and every step below caught real problems that the step before it missed (see [LEARNINGS.md](LEARNINGS.md)).

One exercise = one `claude/<short-name>` branch = one PR into `main`. Never push to `main`. **Never merge without the parent's explicit yes in chat.**

## The steps

1. **Brief.** Read DESIGN.md in full. Write the §2 plan: the goal in the child's words, the interaction, the levels, the strategy being taught, and the hints. Check the lesson plan (`lessons/week-NN.md`) and the reference PDFs/notes the parent points to. Content is always original: take topics and teaching moves from references, never their wording or puzzles.
2. **Storyboard** (a scratch file, not committed; keep it short). Use the template below. Without a build, a reviewer can already judge the levels, the first screen of each level, and every line of copy.
3. **Review the storyboard** with an independent reviewer (`tools/review-prompts/storyboard.md`). Fix or reject each finding with a reason, then show the parent the revised storyboard. Do not start building until the parent has seen it.
4. **Pure logic first.** Put generators and solvers in a `/* LOGIC:BEGIN ... LOGIC:END */` block with no DOM. Write `tools/verify-<name>.mjs` that extracts the block and proves, over thousands of generated rounds, that **every round has exactly one right answer** (decoys fit nowhere, the rule is unique, the count is unique). Make it pass before any UI.
5. **Build the UI** by copying the shared engine from the newest game (Speaker with `tell` vs `say`, Sfx, caption bar, `ghostTap` demos, hint ladder, hold-to-go-home, two-step restart, pause on hidden tab, grown-up gate, Hedgy). Then integrate (DESIGN.md §13).
6. **Play it for real.** Run `tools/browser-test/` (below): a bot plays every level through the real UI at four screen sizes, and the console must be clean.
7. **Cold-read gate.** Look at the first screenshot of every level as if you had never seen the game (no sound, no caption). Can a stranger say what the goal is and what to tap? If the board is only a grid of coloured squares, it fails. The goal must be a **picture**, not a sentence. This gate exists because the Week 6 board passed every automated check and a parent still could not tell what to do.
8. **Review the build** (`tools/review-prompts/build.md`). Fix, re-run the verifier and the bot, and re-run the reviewer on any non-trivial fix.
9. **Open the PR** with the §2 plan, what you ran, the review table (finding, disposition fixed / deferred / rejected + reason), and what you could **not** test. Bind it with the PR tools.
10. **Wait for the parent's yes** (and their real-iPad notes) before merging. Then update `LEARNINGS.md` with anything new the reviews or the parent found.

## Storyboard template

```
Week N: <name>   Strategy taught: <one phrase>   Reference topic: <topic only>
Goal in the child's words: "<8 words or fewer>"
Interaction: <exactly what a finger does, step by step>
For each level:  1 line what is new | the FIRST SCREEN (describe the picture) |
                 the child's first action | what a miss looks like (never "wrong") |
                 why it is harder than the level before | how it can be solved by only one answer
Copy: every spoken line, 8 words or fewer, no banned words (DESIGN.md §14)
Hints: 8 / 16 / 30 s, what each shows
Not allowed to be too easy: <what the child has already mastered; what this adds>
Risks / open questions for the reviewer
```

## Test tooling (`tools/browser-test/`)

No npm packages. Needs a local Chrome/Chromium (set `CHROME=/path/to/chrome`, or it uses the Playwright one in `~/.cache/ms-playwright`).

```bash
python3 -m http.server 8123 &
node tools/browser-test/screens.mjs picture-patches.html /tmp/screens          # first screen at 4 sizes + overflow + console
node tools/browser-test/picture-patches-bot.mjs 4 390 844 120000               # plays level 4 with hints and taps
```

`cdp.mjs` is the small driver (`open(w, h, url)` returns `eval`, `shot`, `wait`, `resize`, `logs`). `picture-patches-bot.mjs` is a **worked example**: copy it and change the selectors and the level-start code for the new game. The bot proves the game can be completed and does not crash. It does **not** prove a child understands it.

## Reviews

Use an independent model (Codex at high reasoning effort, or an Opus design review), run read-only, with the prompt files in `tools/review-prompts/`. Send the actual file paths and the DESIGN.md rules, not a summary. Ask for concrete bugs with `file:line`, severity and a fix. When a reviewer's blocker conflicts with an earlier decision, check which document is current and say which you chose and why in the PR. Run reviews in the background and wait for them to finish before moving on.

Typical review round trips in this repo: storyboard review (twice if the first changes the level order), build review, then a short review of any large late change (for example the Week 6 picture board).

## Honesty rules

- Say what you ran and what you could not: real iPad or touch, real speech voices, device sound, a child. Do not tick checklist boxes you did not run.
- A passing verifier proves the rounds have one right answer; it does not prove the UI teaches it. A passing bot proves the game finishes; it does not prove it is understandable.
- Report review findings faithfully, including the ones you rejected.

## When this document changes

If you change a convention, update DESIGN.md and this file in the same PR.
