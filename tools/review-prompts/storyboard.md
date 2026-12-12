# Storyboard review prompt (copy, fill the <...>, send to the reviewer read-only)

You are reviewing a STORYBOARD (no code yet) for a kindergarten math game (ages 5-7, iPad, no reading needed) in /path/to/kids-learning. Read DESIGN.md (all of it, especially §1, §4-§9, §14, §17), AGENTS.md and the storyboard at <path>. The child <what he already mastered, e.g. a toddler shape sorter>. The school teaches one level ahead; the target rigor is <club/Kangaroo topics>. All content must be original.

Check and answer concisely, with concrete findings (severity: blocker / important / nit):
1. Is each level too easy, too hard, or a repeat of the one before? Is there a real decision, not a guess or a trace?
2. The first screen of every level: can a child tell the goal and the first tap without any words? Is the goal a PICTURE?
3. Is there exactly one right answer for every generated round? How would a verifier prove it?
4. Does each new control get taught once, safely (a demo) before it is needed?
5. What does a miss look like? Is it information, never a verdict (no "wrong", no red, no shake)?
6. Copy: every line 8 words or fewer, no banned words, no "not yet" or "try again" style disguised failure.
7. Does the level order follow a ramp? Is anything too hard in one jump?
8. Does the lesson plan idea fit with what comes in the next two weeks?
9. Anything that breaks DESIGN.md? Name the section.
Finish with: top three changes, and anything you would cut.
