# WORKFLOW.md

How a new exercise goes from idea to merged PR. [DESIGN.md](DESIGN.md) says **what** a game must be (and holds the plan template, §2, the verification script, §14, and the acceptance checklist, §16); this file says **in what order** to work and what counts as done. Lessons from earlier exercises are in [LEARNINGS.md](LEARNINGS.md).

One exercise = one `claude/<short-name>` branch = one PR into `main`. Never push to `main`. The "parent" below is the repo owner who approves in chat (or by PR approval, for a human maintainer).

## The steps

1. **Brief.** Read DESIGN.md in full, last week's `discoveries/` notes and any parent notes, and the references the parent points to (topics and teaching moves only; all content is original). Aim for the rigor the parent asked for: the child's school teaches one level ahead of his grade, so games must not stop at what a kindergartner is expected to know. Write the **plan** from DESIGN.md §2 (it includes a checkable objective and the first screen of each level) and the lesson plan from `lessons/_template.md`. Keep the plan in the PR description, so later reviewers have it.
2. **Review the plan** with an independent reviewer (`tools/review-prompts/storyboard.md`). Fix or reject each finding with a reason. **The parent must reply yes in chat to the revised plan** (or ask for changes, then say yes) before any building starts.
3. **Pure logic first.** Put generators and solvers in a `/* LOGIC:BEGIN ... LOGIC:END */` block with no DOM, and write `tools/verify-<name>.mjs` that extracts the block. For single-answer puzzles, prove over thousands of generated rounds that **every round has exactly one right answer** (decoys fit nowhere, the rule is unique, the count is unique). For open-ended activities (free build, free sort), prove instead that every state can be completed and nobody can get stuck. Make it pass before any UI.
4. **Build the UI.** Implement DESIGN.md, reusing audited pieces from the newest game where they fit (for example `Speaker`, `Sfx`, the caption bar, `ghostTap` demos, the hint ladder). Then complete DESIGN.md §13 (integration). Two rules people forget: bump the `localStorage` key when the level count or meaning changes (a saved level 9 must not be read by a 6-level redesign), and meet DESIGN.md §9 (accessibility, reduced motion).
5. **Run the tools** (below): `screens.mjs` at four sizes, and a game-specific bot for the levels. Console clean, no overflow.
6. **Run DESIGN.md §14 and §16 yourself.** Do the §14 manual script and grep and fill in the §16 checklist. The bot is a smoke test and does not replace them. Tick only what you ran; list the rest as untested in the PR.
7. **Cold-read gate (independent viewer, not the builder).** Run `screens.mjs` with `--levels` and `--hide` so you get the first screen of **every level without the caption**. Show the images to someone who has not seen the game (an independent reviewer with `tools/review-prompts/comprehension.md`, or the parent) with one question per image: "What is the goal, and what would you tap first?" Paste their answers in the PR. The Week 6 board passed every automated check and a parent still could not tell what to do, because it was a grid of coloured squares.
8. **Review the build** (`tools/review-prompts/build.md`, with the PNGs from step 7 attached). Use at least one reviewer from a **different model family** than the one that wrote the code; send file paths and DESIGN.md, not your own reasoning. Fix, re-run the verifier and the bot, and review again any large change made late (a late visual change misaligned the Week 6 picture and duplicated a reward).
9. **Open the PR** with the plan, what you ran, the review table (finding, disposition: fixed / deferred / rejected, with a reason), and what you could **not** test. Add this exercise's lessons to `LEARNINGS.md` **in the same PR** (parent notes that arrive after the merge go into the next exercise's PR).
10. **Merge only on the parent's yes**, after the parent has had the chance to try it on the iPad. The branch is not on Pages, so for a pre-merge try, serve it on the home network: `python3 -m http.server 8123 --bind 0.0.0.0`, then open `http://<computer-ip>:8123/<page>.html` on the iPad. If that is not possible, the parent may merge first and their iPad notes become the gate for the next exercise (DESIGN.md §17). **Rollback:** `git revert` the merge commit in a new PR; a copy added to the iPad Home Screen may keep running the old version until it is reloaded.

## Definition of done

All of: the plan approved by the parent; the verifier passing; the bot and `screens.mjs` passing; §14 script and §16 checklist run, with untested items listed; independent comprehension answers pasted in the PR; build review dispositions listed; `LEARNINGS.md` updated; the parent's yes. A real try by the child is the last gate and is the parent's to run; say in the PR that it has not happened until it has.

## Test tooling (`tools/browser-test/`)

Needs Node 22+ (global `WebSocket`) and a local Chrome or Chromium (set `CHROME=/path/to/chrome` if it is not found; `BASE_URL` changes the server, default `http://localhost:8123`).

```bash
python3 -m http.server 8123 --bind 127.0.0.1 &
node tools/browser-test/screens.mjs picture-patches.html /tmp/screens --key pp_v1 --levels 1,2,3,4,5,6,7,8,9 --hide "#caption,#ctxt"
node tools/browser-test/picture-patches-bot.mjs 4 390 844 120000
bash tools/browser-test/play-all.sh      # minimum bot run: every level at 390x844, level 9 at 844x390 (about 7 minutes)
kill %1
```

- `screens.mjs` exits non-zero on a failed page load, overflow or any console warning or error, and writes the PNGs for step 7.
- `picture-patches-bot.mjs` is a worked example: copy it and change the selectors and level-start code for a new game. It exits non-zero if the level does not finish or the console is not clean. It clicks with `element.click()` and uses the game's own hints, so it shows that the game can be completed and does not crash; it does **not** test touch, pointer or drag code and does **not** show that a child understands the game.
- `cdp.mjs` is the driver (`open`, `eval`, `shot`, `tap` for a real touch event, `wait`, `resize`, `logs`, `cleanLogs`). It removes its temporary Chrome profile when it closes.

## Reviews: independence and limits

An independent reviewer sees only what you send, and a reviewer from the same model family as the author shares its blind spots. So: send files, use a second model family for at least one review, and treat every model review as a bug-finder, not as proof that a child can use the game. Only the parent and the child can decide that. When a reviewer's blocker conflicts with an earlier decision, check which document is current and say in the PR which you chose and why.

## Honesty rules

- Say what you ran and what you could not: real iPad or touch, real speech voices, device sound, a child. Do not tick checklist boxes you did not run.
- A passing verifier shows the rounds have one right answer; it does not show the UI teaches it. A passing bot shows the game finishes; it does not show it is understandable.
- Report review findings faithfully, including the ones you rejected.

## When this document changes

Update DESIGN.md when a design convention changes, and this file when the workflow changes.
