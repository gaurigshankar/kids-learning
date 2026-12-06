# Math for Kids

Small, single-file HTML apps for learning math on an iPad. No build step, no dependencies.

- `number-rods.html`: drag number rods (1-10) to add, plus a quiz mode.
- `place-value-blocks.html`: base-ten blocks with trading (10 ones = 1 ten), Build it and Read it challenges.
- `missing-number-rods.html`: Cuisenaire-style workspace for balance problems like 5 + 4 = ? + 3. Build with rods, then pick the missing number.
- `equal-groups.html` ("Share the Cookies"): kindergarten exercise. Give every animal friend the same number of cookies by tapping or dragging. Spoken prompts and counting, picture-only hints (tap Bobo the bear), 4 levels from 2 friends up to finding every way. Hold the home button (1.5 s) to leave.
- `apple-picking.html` ("Pick the Last Apple"): kindergarten game, Week 1 of the home math club. Take 1 apple or 2 neighbours from a row; whoever takes the last one wins. Play against Hedgy the hedgehog; the squirrel gives picture hints toward the "make both sides match" strategy. Hold the star dots 2 s for the grown-up corner.
- `index.html`: simple home page linking to all five.

## Run locally

Open any `.html` file in a browser, or run `python3 -m http.server` in this folder.

## Put it on the iPad

Turn on GitHub Pages (Settings > Pages > Deploy from branch > `main` / root), open the Pages link in Safari, then Share > Add to Home Screen.

## Contributing

Agents and contributors: read `AGENTS.md`, then `DESIGN.md` (mandatory standard for kindergarten exercises) before adding or changing an exercise.

## Home math club

`lessons/` has weekly parent-led lesson plans (25-30 min), `parent-guide/` has teaching moves, `discoveries/` has the "Things we discovered" journal template. Week 1 ([lesson](lessons/week-01.md)) pairs with `apple-picking.html`. Check the game logic with `node tools/verify-apple-picking.mjs`.
