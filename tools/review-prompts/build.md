# Build review prompt (copy, fill the <...>, send to the reviewer read-only)

Review <file>.html, tools/verify-<name>.mjs and lessons/week-NN.md in /path/to/kids-learning for a kindergarten (ages 5-7) iPad game. Read DESIGN.md fully (§4 interaction, §6 hints, §12 sizes, §14 verification, §16 checklist, §17) and the plan in the PR description <path or PR>. Read the code and the attached screenshots (first screen of every level at four sizes); you cannot run a browser, so say what you could not check. List concrete bugs with file:line, severity (blocker / important / nit) and a fix.

Check at least:
1. For single-answer puzzles: exactly one right answer per generated round; does the verifier really prove it (identical pieces, colour swaps, decoys, sampling vs exhaustive)? For open-ended activities: can every state be completed?
2. State machine: can a child get stuck (dead ends, soft-locks, an unreachable completion)? Can a placed item always be taken back?
3. Timers: every setTimeout/interval cleared on pause, hide, restart, home, level change; stale callbacks are guarded by current state or a generation token; two quick taps never start two flows.
4. Demos: touch cancels a demo; double-tap on the mascot starts no second demo; a demo never answers for the child.
5. Hints: 8/16/30 s ladder (or the documented deviation), shown in a pictured way, reset by any placement.
6. First minute: for each new mechanic, is there a safe visual first action? Is the goal pictured on every level, with no reading needed?
7. Touch targets against the applicable DESIGN.md §12 size floors and layout at 390x844, 844x390, 820x1180, 1180x820.
8. Copy: lines 8 words or fewer; the banned words in DESIGN.md §7; the §14 grep (red colours and emoji).
9. Colour never the only clue; reduced motion; speech unsupported; reload restores only the level; private mode does not crash.
10. Persistence key versioned, try/catch; Speaker/Sfx behaviour matches DESIGN.md §7.
Also list what the verifier does NOT prove. State what you could not check.
