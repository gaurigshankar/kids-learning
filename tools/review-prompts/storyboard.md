# Plan review prompt (the DESIGN.md §2 plan, before building) (copy, fill the <...>, send to the reviewer read-only)

You are reviewing a PLAN (the §2 plan in the PR description; no code yet) for a kindergarten math game (ages 5-7, iPad, no reading needed) in /path/to/kids-learning. Read DESIGN.md (all of it, especially §1, §4-§9, §14, §17), AGENTS.md and the plan at <path or PR>. Context from the parent: the child's school teaches one level ahead of his grade, and the home club should match that rigor (club topics, Math Kangaroo-style picture questions). Also fill in: <what the child has already mastered, e.g. a toddler shape sorter>; <this week's topic>. All content must be original.

Check and answer concisely, with concrete findings (severity: blocker / important / nit):
1. Is each level too easy, too hard, or a repeat of the one before? Is there a real decision, not a guess or a trace?
2. The first screen of every level: can a child tell the goal and the first tap without any words? Is the goal a PICTURE?
3. For single-answer puzzles, is there exactly one right answer for every generated round, and how would a verifier prove it? For open-ended activities, how is completion guaranteed?
4. Does each new control get taught once, safely (a demo) before it is needed?
5. What does a miss look like? Is it information, never a verdict (no "wrong", no red, no shake)?
6. Copy: every line 8 words or fewer, no banned words, no "not yet" or "try again" style disguised failure.
7. Does the level order follow a ramp? Is anything too hard in one jump?
8. Does the lesson plan idea fit with what comes in the next two weeks?
9. Anything that breaks DESIGN.md? Name the section.
Finish with: top three changes, and anything you would cut.
