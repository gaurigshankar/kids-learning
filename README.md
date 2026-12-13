# Math for Kids

Small, single-file HTML apps for learning math on an iPad. No build step, no dependencies.

- `number-rods.html`: drag number rods (1-10) to add, plus a quiz mode.
- `place-value-blocks.html`: base-ten blocks with trading (10 ones = 1 ten), Build it and Read it challenges.
- `missing-number-rods.html`: Cuisenaire-style workspace for balance problems like 5 + 4 = ? + 3. Build with rods, then pick the missing number.
- `equal-groups.html` ("Share the Cookies"): kindergarten exercise. Give every animal friend the same number of cookies by tapping or dragging. Spoken prompts and counting, picture-only hints (tap Bobo the bear), 4 levels from 2 friends up to finding every way. Hold the home button (1.5 s) to leave.
- `apple-picking.html` ("Pick the Last Apple"): kindergarten game, Week 1 of the home math club. Take 1 apple or 2 neighbours from a row; whoever takes the last one wins. Play against Hedgy the hedgehog; Hedgy the hedgehog also gives the picture hints toward the "make both sides match" strategy. Hold the star dots 2 s for the grown-up corner.
- `counting-down.html` ("Berry Countdown"): kindergarten game, Week 2 of the home math club. A pile of berries, take 1 or 2, last berry wins, against Hedgy the hedgehog. A number line shows where you are and reveals the safe spots (3, 6, 9) later on. Same grown-up corner as Pick the Last Apple.
- `pattern-train.html` ("Pattern Train"): kindergarten game, Week 3 of the home math club. Hedgy drives a train whose wagons repeat a pattern; fill the empty wagons, fix a gap in the middle, then build your own. A finished train plays as a tune with the repeating parts shaded. Same grown-up corner and voice picker.
- `make-ten.html` ("Make Ten"): kindergarten game, Week 4 of the home math club. Hedgy's apple basket is a ten-frame; fill the empty spaces, pick the dots or number that make ten, then collect pairs of cards that make ten. Same grown-up corner and voice picker.
- `secret-hoop.html` ("Secret Hoop"): kindergarten game, Week 5 of the home math club. Eight levels the child controls: sort by kind and by size (a clean first round skips ahead), a 2x2 grid of kind and size, find the rule from two filled hoops, make your own groups (Hedgy names the rule), a picture graph (most, fewest, how many more), counting questions (how many altogether), and last a mystery hoop with a secret rule. Spoken prompts, caption bar, hints and a guided first round; tests: `node tools/verify-secret-hoop.mjs`.
- `picture-patches.html` ("Picture Patches"): kindergarten game, Week 6 of the home math club. Finish Hedgy's picture with patches (little groups of squares) that you may turn but never flip. Nine levels: a patch that fits, a patch that needs a turn, two spaces and two patches, how many turns, two patches fill one space, a patch and its mirror image, count the squares then pick the patch, which space does it fill, and four patches that fill a whole shape. A clean first round on the first two levels skips ahead. Spoken prompts, caption bar, hints and short guided demos; tests: `node tools/verify-picture-patches.mjs`.
- `same-step-lab.html` ("Same-Step Lab"): kindergarten game, Week 7 of the home math club. Wilma the worm needs things made the right size: cover a ribbon with identical blocks edge to edge and count, compare two ribbons, spot the fair measure (late start, gap, overlap, mixed sizes), predict how unit size changes the count, build a length from 2- and 3-sticks, and see how much longer one stick is. Six levels, short guided demos, spoken prompts and captions; tests: `node tools/verify-same-step.mjs`.
- `index.html`: simple home page linking to all eleven.

## Run locally

Open any `.html` file in a browser, or run `python3 -m http.server` in this folder.

## Put it on the iPad

Turn on GitHub Pages (Settings > Pages > Deploy from branch > `main` / root), open the Pages link in Safari, then Share > Add to Home Screen.

## Contributing

Agents and contributors: read `AGENTS.md`, then `DESIGN.md` (mandatory standard for kindergarten exercises) before adding or changing an exercise. The order of work and the definition of done are in [WORKFLOW.md](WORKFLOW.md); lessons learned are in [LEARNINGS.md](LEARNINGS.md).

## Home math club

`lessons/` has weekly parent-led lesson plans (25-30 min), `parent-guide/` has teaching moves, `discoveries/` has the "Things we discovered" journal template. Week 1 ([lesson](lessons/week-01.md)) pairs with `apple-picking.html`; Week 2 ([lesson](lessons/week-02.md)) with `counting-down.html`; Week 3 ([lesson](lessons/week-03.md), five short sessions) with `pattern-train.html`. Check the game logic with the scripts in `tools/` (`for f in tools/verify-*.mjs; do node $f; done`); browser smoke tests are in `tools/browser-test/`.
