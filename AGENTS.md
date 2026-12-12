# AGENTS.md

Guidance for AI coding agents working in this repo.

- **Scope:** new exercises and `equal-groups.html` ("Share the Cookies") are for kindergarten and early first-grade children (ages 5-7) and MUST follow **[DESIGN.md](DESIGN.md)**. Read it in full first, and write the plan it asks for (§2) before building. The three older pages (`number-rods.html`, `place-value-blocks.html`, `missing-number-rods.html`) are legacy: exempt except for the integration steps (DESIGN.md §13). Do not convert them unless asked.
- **Workflow:** follow **[WORKFLOW.md](WORKFLOW.md)** (brief, storyboard, review, logic + verifier, build, bot, cold-read gate, review, PR, parent's yes). Add what you learn to **[LEARNINGS.md](LEARNINGS.md)**. Test tools are in `tools/browser-test/`, review prompts in `tools/review-prompts/`.
- **Review lessons:** DESIGN.md §17 holds the rules learned from the Opus and Codex reviews of Weeks 1-2 (visible goal, shown options, voice rules, celebrate every round, one SVG mascot, no countdowns, home-tap hint). Follow it and run an independent review before shipping; list findings and dispositions in the PR.
- **Format:** one self-contained HTML file per exercise at the repo root. No dependencies, build, network or external assets.
- **Integration:** button in `index.html` (kindergarten labels start with an emoji), link in each legacy page's `.topnav`, one line in `README.md`, same name everywhere.
- **Persistence:** only the level reached, in `localStorage` under a versioned key, inside try/catch.
- **Git:** work on a `claude/<short-name>` branch and open a PR into `main` (Pages deploys from `main`; never push to it directly).
- **Honesty:** run the verification script and checklist (DESIGN.md §14, §16). Do not claim checks you did not run; say what you could not test.
- If you change a convention, update DESIGN.md in the same PR.
