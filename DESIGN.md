# DESIGN.md: Kindergarten Math Exercises

**Status: mandatory for the pages in scope (below).** MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119. If this file conflicts with your instincts, follow this file. If it conflicts with what a real 5-year-old does on a real device, the child wins. Update this file in the same PR as any convention change.

## 0. Scope and how to read this

- **In scope:** `equal-groups.html` ("Share the Cookies") and every NEW exercise for children aged 5 to 7 (kindergarten to early first grade; still treat as pre-readers: spoken + pictured, finger on iPad/iPhone, often unsupervised). The current learner is 5.5, so levels may stretch toward 7 (numerals to 20, larger boards) but never require reading.
- **Out of scope (legacy):** `number-rods.html`, `place-value-blocks.html`, `missing-number-rods.html` are for older children. They are exempt from everything here except §13 (integration). Do not convert them unless asked.
- **Structure:** Part A (§1-§9) are *invariants* for every kindergarten exercise. Part B (§10) is the *pattern* used by Equal Groups (distribute items into targets) and §11 says how to adapt for other exercise shapes. §12 holds the constants. §13-§17 are process and review lessons.
- **Reference implementation:** `equal-groups.html`. Identifiers in backticks (`Speaker`, `layoutPile`, `move`, ...) are functions or constants in that file. Copy its patterns, **except** where §15 lists a deviation. The rationale comes from the usability review that produced PR #6 (rewrite of Equal Groups).
- **Verification honesty:** do NOT tick a checklist item you did not execute. If you cannot run a browser or a device, say so in the PR (§14).

---

# Part A: Invariants (all kindergarten exercises)

## 1. Core thesis

1. **A story the child owns** (sharing cookies fairly with animal friends). The math is the story's goal, never an abstract statement like "3 groups of ?".
2. **One task per screen.** One obvious thing to do. No side panels, no settings, no mode switches.
3. **Every instruction is spoken AND pictured** (halo, pointing hand, ghost slots). A child who cannot hear or understand the words can still play.
4. **Words are never required.** Buttons are icons/emoji. Numerals 0-20 are *content*, not text, and MAY be used as labels and answer choices (matching numeral to quantity is a kindergarten goal). Any numeral the child must act on is also spoken when tapped. Word labels MUST NOT appear in the play UI (`aria-label` is fine).
5. **No Check button.** The activity detects completion itself and celebrates.
6. **No scores, failure counters, countdowns or speed pressure.** Idle-hint timers (§6) are allowed. Progress is shown only as star dots.
7. **Everything is reversible** with one tap.

## 2. Plan first (required before code)

Write this short plan in the PR description and get the parent's yes before building (see [WORKFLOW.md](WORKFLOW.md)):

```
Story / goal in child words (<= 8 words, spoken)
Math concept, and the strategy taught (one phrase)
Objective: the child can ___; seen when ___ (what the parent watches for in the wrap-up)
What he has already mastered (so this is not too easy) and what this adds
For each level: what is new | the FIRST SCREEN (describe the picture; the goal must be a picture) |
  the first tap | what a miss looks like (never "wrong") | why it is harder than the level before |
  why there is only one right answer, or why every state can be finished
Persistence: localStorage key (bump it when the level count or meaning changes)
Objects (item emoji, target emoji, mascot)
Interaction: the ONE state transition and how tap / drag / tap-select map to it
Completion rule (auto-detected)
Not-yet-done states and how each is shown positively
Hints: what L1 / L2 / L3 look like for THIS activity
Levels: parameters per level, 3 rounds each, scaffolds per level
COPY: every spoken line (functions for lines with numbers)
Sizes: max items per round, slot grid
Exercise shape: distribute (Part B) or other (§11)?
```

## 3. Layout and sizing

- **Shell (copy from `equal-groups.html`):** viewport `width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no` (the last only suppresses double-tap zoom; iOS ignores it for pinch, which is accepted). `body{position:fixed; inset:0; overflow:hidden; overscroll-behavior:none; touch-action:manipulation; user-select:none; -webkit-touch-callout:none}`, tap highlight off, context menu blocked. `#app` is a CSS grid with `height:100vh; height:100dvh;` and padding that includes **all four** safe-area insets (`max(12px, env(safe-area-inset-left/right))`, `env(safe-area-inset-top/bottom)`). Font stack `"Nunito","Avenir Next","Trebuchet MS",system-ui,sans-serif`; no web fonts.
- **Supported browsers:** iOS/iPadOS 16.2+ Safari. Write a plain-color declaration immediately before every `color-mix()` so older engines degrade. Use plain `var`/`function` or modern syntax consistently; do not assume pre-2022 Safari.
- **Regions:** portrait = top bar, flexible target area (`1fr`), docked bottom tray (`align-self:end`, never scrolls). Landscape (`@media (orientation:landscape) and (min-aspect-ratio:23/20)`) = tray becomes the left column. `isLandscape()` MUST use `>=` and the same 1.15 ratio.
- **The page never scrolls** at any size. If content does not fit, compute smaller sizes down to the floors in §12, then use more rows, then reduce the item count. Never scroll.
- **Sizes are computed in JS** from measured containers (copy `layoutPile` / `renderFriends`): subtract every padding and border in the chain (e.g. the tray's `clientWidth - 20`), clamp between the §12 floor and ceiling, reduce columns (more rows) before going below a floor, and write `gridTemplateColumns`/`gridAutoRows` in px. Re-lay-out on `resize` (debounced 120 ms), never during a drag.
- **Colors:** palette variables in `:root` (`--bg --panel --ink --muted --line --accent --good --gold --gold-dark --sky`). There is no red and no `--bad`. Off-palette literals are limited to fallbacks and shadows.

## 4. Interaction invariants

- **One state-transition function** (`move(id, from, to, srcRect)`) is the only code that changes placement state. Tap, drag and tap-select all call it. DOM is derived from state (`render()` is idempotent).
- **Inputs:** tap a target to deliver one item; drag (10 px threshold, item floats 48 px above the finger, drop on the *nearest* target within 140 px using a 24 px inflated rect with distance x0.3: `friendNear`); tap an item then tap a target (selected item glows). Tap a placed item to return it. A drop on nothing returns the item to where it was, silently, with no message.
- **Dropping an item on the card it already sits on MUST still `render(); setTimers();`** (see `move`).
- **Auto-snap** into the next free slot; the child never positions precisely.
- **Stable layout:** the pile has one cell per item id (`renderPile`); items never reflow when a neighbor leaves. Items carry `data-id`/`data-from`.
- **Touch robustness (all MUST):**
  - Single active pointer (`if (mode !== 'deal' || drag) return`); ignore events whose `pointerId !== drag.pid`.
  - Palm rejection `e.pointerType==='touch' && e.width>60` is **best-effort** (iOS may not report a real width); single-pointer locking is the real protection.
  - `setPointerCapture` in try/catch, but **attach `pointermove/pointerup/pointercancel` to `window`**, filtered by `pointerId`, never to the item: `render()` recreates items and would strand the drag.
  - **Any code that changes state or re-renders while `drag` is set MUST call `cancelDrag()` first** (`evaluate`, `startRound`, `startPile`, `levelDone`, `autoDeal`). The capture-phase `document` `pointerdown` listener MUST NOT re-render when the touch is on an item.
  - Cancel safely on `pointercancel`, `visibilitychange` (hidden), `orientationchange`.
  - Click suppression: ignore target clicks within 350 ms of `lastDragEnd`; items `stopPropagation` on click.
  - `touch-action:none` on items; `e.preventDefault()` in `onDown`.
- **FLIP landing:** after `render()`, animate the moved element from its old rect (`translate(old-new) scale(1.2)` to `none`, 350 ms ease-out). Skip under reduced motion.

## 5. Feedback (positive only)

| State | Visual | Sound / speech |
|---|---|---|
| Item placed | face `munch`, badge `pop` | `Sfx.pop()` + count aloud |
| Item returned | FLIP glide | `Sfx.boing()` (soft) |
| Needs more | amber dashed ghost slot + `pulse` + 👆 | hint speech only |
| Too many (uneven) | gentle `wobble` (±2°) | "Hmm, let's make it fair!" |
| Success | green borders, badges, star dot, mascot 🤗, confetti, `Sfx.chime()` | praise line (`COPY.fair`) |
| Level complete | overlay: mascot, ⭐⭐⭐, big ▶ | chime + "You did it!" |

- MUST NOT use red, ❌, ✖, shake, buzzers, or the words wrong / no / try again / missed, or tally mistakes. No `--bad`.
- Color is never the only signal: pair with shape (dashed ghost), icon (👆, ⭐) and motion, **and under reduced motion with a static marker** (`.wobble` gets a dashed `--accent` outline; the "needs/next" ring is `--gold-dark`, at least 3:1 against `--bg`).
- **Reduced motion** (`REDUCED` + the `@media` block): no looping/bouncy animations, no confetti, no ghost flyer, no FLIP; static rings instead. Sound and speech still play.
- **Confetti** is 24 emoji and finishes within 1.6 s total (duration 1000-1250 ms + delay up to 200 ms in the reference).
- Evaluate completion only when nothing is left to place, after an 800 ms grace (`setTimeout(evaluate, 800)`). An uneven result raises the hint to level 2; it never announces a verdict. After success hold 3.2 s, then advance.

## 6. Hints: wordless, escalating, mostly automatic

Timings are `HINT_MS = [8000, 16000, 30000]` (idle). Levels:

| Level | Picture | Speech |
|---|---|---|
| 1 | halo + 👆 on the **neediest** target (`neediest()`) | "Who needs a cookie?" |
| 2 | ghost item flies to the neediest target (`flyGhost`); ghost slots show the target count | "Give a cookie to this friend." |
| 3 | demo (`autoDeal`): "Watch me!", after 1.2 s one item every 900 ms with counting aloud | "Watch me!" |

- **The L3 demo shows ONE pass only** (at most one item per target), then stops, resets timers and hands control back. It never finishes the round on its own (so the star is the child's).
- **Uneven state** (nothing left in the pile): L1 = wobble + 👆 on the neediest; L2 = the ghost flies from the **fullest** target to the neediest; L3 = the demo moves exactly **one** item fullest to neediest, then hands back.
- `autoDeal` MUST keep its start delay in `demoT` and `stopAuto()` MUST clear both `demoT` and `autoTimer`; `escalate` MUST return when `autoTimer || demoT` is set. Any touch cancels the demo (capture-phase listener).
- **Hints fade:** after *any* placement (including a return) `hintLevel` drops by one (0 after a demo).
- **Mascot button** (`#bobo`): same place always (top bar, far right), at least 72 px, idle bounce; a tap raises the level one step; outside `deal` mode it repeats `Speaker.last`. Round 1 of level 1 starts at hint level 1.
- Hints are never scored or counted.

## 7. Audio and speech

- **`Speaker`** (copy it): Web Speech, `en-US`, rate 0.9, pitch 1.15 on every platform. Voices are scored: robotic ones (`espeak|mbrola|festival|pico|compact`, novelty macOS voices) are never used, not even as a last resort; if none qualifies the game runs on captions + sounds. Prefer en-US, then natural/neural/premium names, then local voices; re-pick on `voiceschanged`. The grown-up corner lists the top voices with a tap-to-listen button plus a "Captions + sounds only" choice (this visit only). Replay controls (🔊, caption, helper) do nothing but wobble the helper while the scripted tutorial plays, so a replay can never cancel it. Numbers are spoken as words (`WORDS`). Everything is wrapped in try/catch; if speech is unsupported all calls are no-ops. **The game MUST be fully playable silently.**
- **`cancel()` before each utterance:** counting may interrupt instructions, but instructions MUST NOT interrupt each other. Anything that must be heard in order uses `Speaker.tell(text, done)` which calls `done` on `onend` (with a 4 s fallback), e.g. the opening line then `startLevel`. `Speaker.tell` also records `Speaker.last`; the 🔊 button replays `Speaker.last`.
- `#live` (`aria-live="polite"`) mirrors every spoken line; a zero-width toggle makes identical repeated text re-announce.
- **Sound effects** (`unlockAudio`, `tone`, `Sfx`): context created only after a user gesture; `resumeAudio()` on every `pointerdown` and when the page becomes visible again (iOS suspends it). Gain 0.15 or less. `pop` 520→880 Hz 80 ms, `one` (one piece), `two` (two-note pair), `hedgy` (three-note turn motif), `chime` 523/659/784/1047 Hz at 0/150/300/500 ms (plays at the end of EVERY round, whoever won), `boing` 400→200 Hz 150 ms (the only falling tone, neutral). Note: the iPhone silent switch may mute WebAudio but not speech; check on a device.
- **Cover:** the page opens behind a full-screen ▶ (`#cover`, 168 px) so audio unlocks on the first gesture. Nothing behind it is interactive.
- **Copy rules:** all spoken text is in one `COPY` object (lines with numbers are functions: `COPY.share(n,g)`, `COPY.fair(t)`). **Each line is 8 words or fewer.** Concrete words a 4-year-old uses (give, share, friend, same, more, fair, watch). Banned in `COPY`: leftover, remainder, can't, wrong, no, incorrect, missed, error, divide, equal, try again. The mascot speaks in first person; praise the outcome, not the child.
- **Localization:** `COPY`, `WORDS` and `lang` are English-only today. To add a language, key `COPY`/`WORDS` by locale and set `u.lang`; if no voice exists for it, fall back to silent play (the pictures carry the instructions).

## 8. Progression and persistence

- Levels with **preset parameters first** (no choice), then **picture-card choice offering only valid options** (no dead ends), then a **find-all-ways** goal. Totals start at 4-12; never more than 12 items on a phone. 3 rounds per level shown as 3 star dots (`role="img"`, `aria-label` updated). Level complete shows the overlay with a big ▶; `levelDone` saves the next level; **after the last level the last level simply repeats** (free play).
- **Scaffolds fade:** ghost slots always (L1-2), then only on empty targets plus numeral badges (L3), then badges only with ghosts returning via hint L2 or the uneven state (L4).
- **One obvious action:** when a round's goal is met in a picker, the ▶ card pulses and unfound options do not.
- **Non-divisible/leftover levels** MAY exist only late and positively (the mascot eats the leftover). Not built (§15).
- Save only the level reached in `localStorage` under a versioned key (`eg_v2`) inside try/catch; bump the version when redesigning. 🔄 restarts only the current round.

## 9. Safety, accessibility, parent

- **Hold-to-exit home** (`HOLD_MS = 1500`, radial/fill animation, `holdStart`/`holdEnd`); `Enter`/`Space` on 🏠 also exits (keyboard/switch users). No `.topnav` on kindergarten pages. No destructive or child-reachable settings, no external links, purchases or ads.
- Parent features (skin toggle, speech toggle, level override, reset) are not built; if added they MUST sit behind an adult gate.
- Custom tappables get `role="button"`, `tabIndex=0`, Enter/Space; every icon button has an `aria-label`; `:focus-visible` is a 4 px outline.
- Home Screen / offline: out of scope today (no manifest, no service worker). Pages are plain HTML served over Pages.

---

# Part B: The distribute pattern and other exercise shapes

## 10. Distribute pattern (Equal Groups)

- State: `pile` and `plates` (arrays of item ids) are the single source of truth. `mode ∈ {cover, deal, celebrate, picker, levelend}`; input is ignored outside `deal`.
- Flow: `startLevel` → `startPile` → (`startRound` | picker) → `move`… → `evaluate` → `success` → `nextPile` / `showPicker` → `levelDone`. `render()` = `layoutPile(); renderPile(); renderDots(); renderFriends() | renderPicker()`.
- Helpers: `counts()`, `neediest()`, `isFair()`, `ways()`, `el()`, `$`. Keep timer handles (`idleTimers`, `autoTimer`, `demoT`) and clear them on every mode change.
- Slot grids use the `COLS` map as a compact array (rows of 2-5) capped by `floor((cardW - 28 + gap) / (40 + gap))` so slots never go below 40 px. Targets per round MUST NOT exceed `FACES.length`.
- Top bar: 🏠 (hold), star dots, 🔊, 🔄, 🐻. That is **four buttons plus the dots**.

## 11. Other exercise shapes (no pile / plates)

The invariants in Part A still apply. Adapt as follows:
- **Choice tasks** (count and pick the numeral, more/less, which shape): a non-matching pick gently returns to its place; the mascot counts the quantity aloud with the child and the matching option glows (L1), ghost-taps it (L2) and taps it for them (L3). Never a verdict. Completion = the matching option chosen.
- **Sequence / path tasks** (number-line hops, patterns): one item or character moves step by step; each step is spoken; "stuck" is handled with the same three hint levels pointing at the next valid step.
- **Sorting tasks:** like distribute, with target = category; the uneven rule becomes "items in the wrong group wobble gently" with no red.
- **Teach the game before the game** (turn-taking games): the first play of level 1 opens with a short guided game where the app plays both sides (meet the opponent, the goal, one scripted move each, then the child makes the last move). The 👀 button on the cover and level-end screens replays it. It runs every time level 1 starts (nothing extra is saved). The goal is always drawn (👑 on the last apple or berry), never only spoken. The opponent's turn is narrated ("Hedgy takes two.") and shown (💭, dimmed board), and tapping meanwhile wobbles the opponent. Level 1 opponents use the "gentle" style (never the winning move when avoidable).
- **Turn-taking games** (`apple-picking.html`): the one transition is `take(i, n, who)`; tap selects an apple, a second tap on a neighbour makes it two, and the selection commits itself after a short pause with no visible countdown (no confirm button; tap again to undo; one tap never takes two). Every finished round is celebrated (chime, confetti, a sticker for the end screen) whoever got the crown. The restart button needs two taps (it pulses after the first). The round pauses when the tab is hidden and the grown-up corner resumes it exactly where it was. The helper, opponent and cover are all Hedgy the hedgehog. Hedgy is one inline SVG (`hedgy(mood)`), not an emoji, so it looks identical on every device. (The level-end screen shows the happy Hedgy SVG too, not a 🤗.) From level 3 the child picks the row length from three pictured choices (all fair games). Berry Countdown shows a token that hops along the number line, and in wide landscape the take buttons become a right-hand tray. There is no drag. Finishing a game earns the star dot whether or not the child won; the computer defaults to a "friendly" style that misses the winning move about two times in three. Apples are the one natural-red object; no feedback is ever red. Row length shrinks on narrow screens so apples stay 48 px or larger. A grown-up corner (hold the star dots 2 s, answer a two-digit multiplication) holds row size, who starts and computer style for the current visit only; the level is still the only thing saved (`ap_v1`).
- In every case define the single state transition, an auto-completion rule, and positive "not yet" states in the plan (§2). Replace "pile empty" in the completion rule with the activity's own condition.

---

# Process

## 12. Constants (single source of truth; other places refer here)

| Name | Value |
|---|---|
| Icon button `--btn` | 56 px; 64 px at `min-width:700px` |
| Mascot / ▶ big | 72 px+ / 168 px |
| Item visual (`pc`) | ceiling 72 px, floor 48 px (prefer 52+; use more rows before going lower) |
| Gap between tappables | 12 px preferred, 8 px minimum |
| Target card (phone) | 100 x 120 px or more |
| Slot | floor 40 px, ceiling 56 px |
| Badge | 44 px circle, 26 px numeral |
| Focus ring | 4 px solid `--accent`, offset 3 px |
| Items per round | 12 or fewer on a phone |
| Drag threshold / lift / drop radius | 10 px / 48 px / 140 px (inflate 24 px, x0.3 inside) |
| Click suppression / FLIP / evaluate grace | 350 ms / 350 ms / 800 ms |
| Idle hints `HINT_MS` | 8000 / 16000 / 30000 ms |
| Demo start delay / cadence | 1200 ms / 900 ms |
| Celebration hold / confetti total | 3200 ms / 1.6 s or less |
| Hold-to-exit `HOLD_MS` | 1500 ms |
| Resize debounce | 120 ms |
| Speech | `en-US`, rate 0.9, pitch 1.15 |
| Sfx gain | 0.15 or less |
| Words per spoken line | 8 or fewer |
| Storage key | `eg_v2` (versioned) |

## 13. Repo integration and shipping

1. Create `<exercise-name>.html` at the repo root (kebab-case). One self-contained file: inline CSS and JS, no dependencies, build, network, external fonts or images.
2. Add a button to `index.html` with its own color class. For kindergarten pages the label **starts with a large emoji** (e.g. `🍪 Share the Cookies`), because the home page is where a non-reading child lands. Use the **same name** in `index.html`, the page `<title>`, README and any `.topnav`.
3. Add a link to the `.topnav` of every page that has one (the three legacy pages), marked `aria-current="page"` on the current page. Kindergarten pages use hold-home instead of a topnav.
4. Add one line to `README.md` describing the story and interaction; update the "linking to all N" count.
5. Branch `claude/<short-name>`, PR into `main` (Pages deploys from `main`; never push to `main`). One exercise per PR. Bump the `localStorage` key when redesigning.

## 14. Verification

- Serve with `python3 -m http.server`. Test with touch emulation at iPhone portrait 390x844, iPhone landscape 844x390, iPad landscape 1180x820 and iPad portrait, and on a real iPad/iPhone when possible. Console must be clean.
- Script: (1) ▶ cover then the opening line completes before the first instruction; (2) finish a round by tapping only, dragging only, and tap-select then tap; (3) drop on empty space and drop an item back on its own card (it must not stay faded; hints must continue); (4) tap a placed item (returns); (5) make an uneven result (wobble + "make it fair", nothing red; the L3 demo moves one item); (6) idle: L1/L2/demo at `HINT_MS`; touch during the demo stops it; double-tap the mascot (no second demo); (7) rotate / switch tabs mid-drag, and let a timer fire mid-drag (no stuck float, no frozen input); (8) two fingers; (9) reduced motion (static rings, wobble outline, no confetti, sound still plays); (10) speech unsupported (still playable, `#live` updates); (11) reload restores the level; private mode does not crash; (12) quick tap on 🏠 does nothing, a 1.5 s hold or Enter exits; (13) no page scroll or text selection; (14) iPhone landscape with a notch (pile not under the notch); (15) background the app and return (sound still works).
- A headless-Chrome screenshot script and an example level-playing bot are in `tools/browser-test/` (see WORKFLOW.md). They check that a game loads, fits and can be finished with the hint system and synthetic clicks; they do not test touch or drag code or comprehension, so §14 still applies.
- **If you cannot run a browser or device, state that explicitly in the PR and do not tick checklist boxes you did not run.** The scripts in `tools/browser-test/` can do the load/fit/finish checks.
- Grep (against the file, not `COPY` wording): `grep -nEi "(#e53935|#f00\b|#ff0000|\bred\b|crimson|--bad|@keyframes shake|\bwrong\b|\bmissed\b|try again|❌|⭕|❓)" file.html` must return nothing. Check banned words in `COPY` by reading it (§7 lists them). Also avoid 🎉 in new games (it contains red; Weeks 1-5 still use it, Picture Patches uses 🌟); this is a manual check, not in the grep, so older games stay clean against it.

## 15. Known gaps / reference deviations

**Planned deviations (turn-taking games):** (1) a **caption bubble** under the top bar shows the spoken line as a picture plus text (tap to hear it again). This breaks §1.4 on purpose: the words are for the grown-up and for children starting to read; the pictures carry the meaning. (2) Level 1 idle hints come at 6/12/20 s instead of §12's 8/16/30 s. (3) `Speaker` is a stricter version of §7: every line gets a generation number, callbacks from replaced lines are ignored, instructions (`tell`) are never cut off by passing comments (`say`), and a failed speech engine falls back to silent timing. Copy this version into new games. (4) The caption stays visible until the next line replaces it (no fade), so a child who missed the voice can still see the picture. (5) Secret Hoop draws small things at under half the size of big ones, below the 48 px item floor (the size difference is the content; tap targets stay full size). (6) Picture Patches draws the patches in its tray from squares under 48 px so four patches and the turn button fit on a narrow screen; the buttons that hold them are 64 px (52-60 px with four patches on a narrow phone), and the board squares are at least 34 px (they are targets only as part of a glowing space). The game is tap-only (select a patch, turn it, tap the space), like Make Ten and Secret Hoop; there is no drag. (7) Same-Step Lab draws units at 41-64 px depending on how many fit in a row (the lane shows the star and flag and at most 9 units; units are 53 px on a 390 px phone with five in a row, and as small as 37 px with seven in a row on level 2 and 6), below the 56 px floor, because the length of the row is the content; the pile, supplies and answer cards stay 65 px or more. On level 3 the pencil units are 28-44 px and only the whole picture frame (64 px or more) is the target. On level 4 the block pictures on the answer cards are drawn in proportion (25-47 px) inside buttons of 65 px or more, because the size difference is the content. Level 2 has one block pile that fills the first open ribbon, rather than one pile per ribbon, so the piles cannot be mistaken for each other.

Not built: parent area, stickers (if added: collection-only, nothing lost), leftovers level, a picture speech bubble on the mascot, a full automated touch/drag test (only a smoke-test bot exists, see `tools/browser-test/`), keyboard operation of pile/placed items, dark mode (a light theme is acceptable here), Home Screen/offline support.

Reference notes (fix when touching the file, do not copy blindly): `render()` rebuilds `innerHTML` each time (stable pile cells hide most flicker; keyed updates would be better); `REDUCED` is read once at load; a few off-palette literals (`#136b2c`, `#fff3d1`, `rgba(30,91,216,.3)`); placed items are 8 px apart which is the minimum gap; portrait `layoutPile` and the slot floors can still force a layout taller than the screen on very small phones, in which case reduce the item count rather than the floors.

## 17. Lessons from independent reviews (apply to every new exercise)

Weeks 1-2 were reviewed by an Opus design review and two Codex reviews (high reasoning), then re-tested by the parent. These are the generalized rules. They are MUSTs for new exercises; a PR that breaks one MUST say why in §15.

**Teach and understand**
- **Teach the game first.** Level 1 opens with a short scripted demo (the app plays both sides, the child finishes the last move). The first child action must be possible within about 15 seconds, and early taps get a visible response, never silence.
- **The goal is always on screen as a picture** (for example `👑 = last 🍓`), not only spoken once. Say the goal and the rule in different lines, each 8 words or fewer, each with a picture.
- **A hidden power must be shown.** If a move has options (take one OR add a neighbour for two), say and picture the option the first few times (`say` with a pictured caption) and give the pending choice a visible, pulsing affordance and enough time (2.4 s at levels 1-2). One tap never takes two.
- **Name one strategy per week** in child words (for example "Make matching sides"), and say it in the wrap-up. Teaching moves ("predict then test") are not strategies.
- Stateful helpers must not sound like script fragments: use first-person short actions ("I take two.").

**Voice**
- Never use a robotic voice (`espeak`, `mbrola`, `festival`, `pico`, `compact`, novelty macOS voices), not even as a last resort; with no good voice the game runs on captions and sounds. Rate 0.9, pitch 1.15 on every platform. The grown-up corner shows the installed voices with a tap-to-listen button and a "captions + sounds only" choice (this visit only). Never claim a voice is child-like from its name; the parent must hear it.
- The caption (picture + text) stays visible until the next line replaces it; keep it keyboard-activatable.
- A replay control (🔊, caption, helper) MUST NOT cancel a scripted tutorial step: while the demo plays it only wobbles the helper.

**Feeling**
- **Celebrate every finished round** (chime, confetti, a collection sticker) whoever got the crown. Collection-only rewards: nothing is ever lost, no streaks, no timers, no dates, no attendance. Persistence is the level reached only.
- **One consistent mascot**, drawn as one inline SVG (not an emoji) so it looks the same on every device; it is the guide, the opponent and the reward character.
- **No countdown of any kind** for the child (no draining bar). Give calm time instead.
- Distinct short Web Audio motifs per event (one piece, a pair, the opponent's turn, finishing); sounds are optional and quiet.
- Give agency from level 3: pictured choices where every option is a fair game.

**Safety and control**
- **Hold-to-exit home (1.5 s)** stays, but a quick tap MUST show how: the button fills and a `👆 ⏳` hint appears for 1.8 s, so a parent who just clicks knows what to do. Restart needs two taps (the button pulses after the first). The grown-up gate is a two-digit multiplication; closing it resumes the exact paused round. The round pauses when the tab is hidden.

**Layout**
- Size the piece itself to the 48 px floor and re-fit on resize; show fewer pieces on narrow screens rather than overflow. Provide a wide-landscape layout where controls become a side tray so the playing area keeps the full height.

**Content and curriculum**
- Strategy games ship with a pure-logic block and a brute-force verifier (`tools/`). Picture puzzles ship with fixed answer keys, plausible distractors and a content review of ambiguous pictures; a solver alone does not validate a picture bank.
- Math Kangaroo practice is original, picture-based multiple choice with spoken support that fades, no timers inside the games, no copied figures or wording. Open-ended talk (explaining, inventing) stays outside automated completion; no voice recognition.
- Sessions are 10-15 minutes, five a week: play, guided variant, predict then test, retrieval in a new representation, child explains or invents.

**Pattern and non-turn games (Pattern Train)**
- Never rely on colour alone: every picture in a set differs in shape or kind too. A visible goal pill (`🔁 ❓`) stays on screen; the strategy is said aloud ("Find the part that repeats!") and again at level end.
- A touch cancels the L3 demo and counts as the child's move. Hiding the tab or opening the gate during the scripted tutorial restarts that short demo (never leaves a frozen game). Wrapped rows show a `↩` mark so the order reads as a path. In wide landscape the choices become a left tray.
- Free building (level 4) never calls a train wrong: a full train that does not repeat gets one friendly nudge, then is celebrated anyway.

**Number-bond and collector games (Make Ten)**
- A ten-frame (two rows of five, filled top row first) is the picture for ten; the empty spaces are the answer. The same dot picture is used on the cards, so quantity is seen before a numeral is read.
- Wrong choices are chosen on purpose (neighbours of the answer and the number already in the frame), and the sum is shown, not judged ("7 + 2 = 9", "Not ten yet!"); the apples hop back. Each choice set has exactly one right answer and every board is always finishable (`tools/verify-make-ten.mjs`).
- The question mark in goal pills and captions is plain text (`?`), never the red `❓` emoji.
- A demo (hint level 3) makes one move that leaves something for the child; when the next move would finish the round (a choice round, the last empty space, the last pair) the hand only points and hands control back. Any touch anywhere cancels it. Restarting a round keeps the same basket or board.
- Check the top bar at 375 px wide: all five controls fit with no overflow (the star dots shrink; the buttons do not).

**Rule and sorting games (Secret Hoop)**
- Let the child control the sorting before asking him to guess a rule. A hidden-rule puzzle taught nothing in a first review (an adult could not work out the rule): it is the LAST level, never the first. Sorting levels show labelled groups (a picture and a word each) and he decides where each thing goes. A wrong group sends the thing back and names it ("That is an animal."): information, not a verdict. A free-sort level has no wrong answer and Hedgy names whichever rule he used.
- Teach the container before the rule (learned from a Codex "would a 5-year-old understand?" review, run too late). In the mystery hoop, name the two places with a tab ("In the hoop", "On the grass"), make the hoop visibly decide (a rejected thing touches the hoop, then bounces onto the grass), say "keep" and "stay in" (not "fit", which a child hears as size), point a hand at the first thing to tap, and show the task as a picture badge. Any new game needs a comprehension review of its first minute, not just a correctness review.
- Every choice in the mystery hoop must be settled by what the child could have seen. For a number rule (three or more) a value between the fitting and non-fitting ones tried is a guess, so it is never offered (`tools/verify-secret-hoop.mjs` checks this). For a size rule every kind of picture appears both big and small, so the kind is never the clue.
- Keep early levels short and let a clean first round skip ahead: a game that is too easy loses a 5-year-old as surely as one that is too hard. Escalate by adding a second rule (a 2x2 grid), by hiding the rule (find it from what already sits in the hoops, with the other attribute mixed so exactly one rule fits), and by asking questions about the counts (more, altogether) with three number choices and a hint that shows the counts.
- A size sort must make big and small obviously different (small is drawn under half the size of big). If an adult cannot tell at a glance, a child cannot.
- Picture graphs and sort rows are rows (label, then slots to the right), not columns, so they fit short landscape screens. Row labels are never also things in the pile. Graph groups always have different counts so "most" and "fewest" have one answer.
- Check every emoji you use as UI chrome for red. ⭕, ❌ and ❓ are red; the hoop symbol is 🟡 and the question mark is plain text.
- Deviation (§15): on size levels the "small" things are drawn under half the size of the big ones, below the 48 px item floor, because the size difference is the content; the tap targets stay at full size. Like Make Ten, the game is tap-only (no drag).

**Shape, turning and composition games (Picture Patches)**
- Do not build "match the shape to its hole": a 5-year-old has done that with toddler shape-sorters. Make him turn, predict, count or compose. Early levels stay short (a clean first round skips ahead) and the last levels must still need real reasoning.
- Turning is allowed, flipping is not, and there is no flip control. Show the difference with an animation (the mirror patch flips in the air and still does not fit), not with a spoken rule. The mirror trap uses chiral four-square pieces (L/J, S/Z); a mirrored three-square piece is just a turned one.
- Teach a control before it is needed: Hedgy turns the patch once on screen (level 2) before the child must turn anything, so he never has to fail to learn the turn button. The turn button is one large circular control that works only on the selected patch; each tap is exactly one quarter turn.
- Colour is never the clue: in a round all patches share one colour unless the pieces must be told apart (composition levels, one colour each). Every patch in a round is drawn at the same scale.
- When a patch can go in several places (composition), show where it can land as gold dots matching the gold dot on the patch's corner; never use words like "top-left". Let the child take a placed patch back by tapping it, and if what is left cannot be finished, take the last patch back automatically ("a dead end"), so nobody is ever stuck.
- A wrong choice is information, not a verdict: the patch returns, the glowing space shows the shape it needs for a moment, and a wrong number of turns plays out visibly ("The edges do not meet.").
- `tools/verify-picture-patches.mjs` solves every generated round: exactly one patch fits under turning (never flipping), decoys fit nowhere, exactly one way fills a composition space, and exactly one number of turns or count is right.
- Deviation (§15): patches in the tray are drawn from small squares (under 48 px) so up to four patches and the turn button fit on a narrow screen; the buttons that hold them stay at least 64 px.

**Measurement games (Same-Step Lab)**
- A length is measured by repeating one **identical** unit: drawn the same size, colour and shape, laid edge to edge from a visible start (a star) to a visible end (a flag). A unit that is a different size is a defect to spot, not a second unit to use.
- Never let the child create a gap while building: slots snap. Gaps, overlaps, late starts and mixed sizes appear only in pictures to judge (level 3), each with exactly one defect, measured from the picture's geometry in the verifier.
- Sticks (2 and 3) are drawn as rows of the same unit squares: they are chunks of one unit, never a second unit. Any placed piece can be taken back with one tap (only that piece goes; the ones after it shift left); a stick that is too long returns on its own with a statement ("That one is too long."); the checks enumerate every reachable build so nobody can be stranded.
- A card question teaches by information, then the child makes the final tap: the card returns, the evidence shows (numbers, matched pairs, arrow, covering, filled strip), the right card glows, he taps it.
- Numbers on cards speak the actual round value from `COPY` functions ("Four blocks long!"); every round is celebrated, including after a miss.
- `tools/verify-same-step.mjs` proves one right answer per round, the geometry of every picture, the stick graph, and that the picture layout fits at the four test sizes; `tools/browser-test/same-step-lab-bot.mjs` and `-behaviour.mjs` play and probe the real page.

**Level access (all games)**
- A grown-up can jump to any level: the grown-up corner (hold the stars, answer the multiplication) lists the levels as buttons, and `?level=N` on the page address opens level N. Same-Step Lab has both; older games are being retrofitted, so check before assuming.

**Process**
- The process and the definition of done are in [WORKFLOW.md](WORKFLOW.md).
- Before shipping an exercise, run an independent review (Codex at high reasoning effort, or an Opus design review) and list each finding with its disposition (fixed / deferred with reason / rejected with reason) in the PR. Treat the parent's real-iPad notes as the final gate before the next exercise.

## 16. Acceptance checklist

Run before shipping. Every applicable box MUST be true and executed.

**Concept**
- [ ] §2 plan exists in the PR. Story-based goal, no abstract sentence goals on screen. One task per screen; at most four buttons plus star dots; no Check; completion automatic.
- [ ] No reading needed (numerals are content; no word labels in the play UI).

**Feedback**
- [ ] §14 grep returns nothing; no red/✖/shake/buzz/"wrong"/tally/countdown.
- [ ] Needs-more = amber dashed + pulse + 👆; extra = wobble (+ static outline under reduced motion); success = green/gold + star + confetti (1.6 s) + chime + praise.
- [ ] Color never the only signal; reduced motion honored; sound still plays.

**Interaction**
- [ ] Tap, drag and tap-select all call the one state-transition function; auto-snap; missed drop returns silently; same-card drop re-renders and restarts hint timers.
- [ ] Pointer listeners on `window`; `cancelDrag()` before any state change during a drag; single pointer; palm rejection best-effort; click suppression; cancel on visibility/orientation.
- [ ] Stable pile cells; FLIP landing; completion evaluated only when nothing is left, after 800 ms.

**Hints**
- [ ] `HINT_MS` ladder; demo is one pass, or one fix when uneven, then hands back; `demoT` + `autoTimer` both cleared; touch cancels; hints fade after any placement; mascot >= 72 px.

**Audio**
- [ ] ▶ cover; `Speaker` (voice order, `cancel()`, `tell` with `done`, `last`); numbers as words; counting aloud; `Sfx` with `resumeAudio`; `#live` mirrors; `COPY` lines <= 8 words; playable silently.

**Layout**
- [ ] No scroll at 390x844, 844x390, iPad portrait and landscape; all four safe-area insets; `100vh` + `100dvh`; `color-mix` fallbacks.
- [ ] Sizes meet §12 floors (more rows before smaller items); computed from measured containers; re-laid-out on resize.

**Progression and safety**
- [ ] Preset, then picker with valid options only, then find-all; 3 rounds/level; ▶ pulses when the goal is met; progress saved at level completion in try/catch; hold-to-exit (1.5 s) + Enter; no topnav; icon buttons have `aria-label`.

**Repo**
- [ ] Single self-contained file; `index.html` button starts with an emoji; same name everywhere; legacy `.topnav` links; README line and count; branch + PR; §14 script executed (or the PR says what was not).

**Review lessons (§17)**
- [ ] §17 rules checked: goal visible as a picture, hidden options shown, no robotic voice, replays cannot cancel the demo, every round celebrated, one SVG mascot, no countdown, home tap hint, independent review findings listed in the PR.

**The real test**
- [ ] A 5-year-old who has never seen it completes level 1 within 60 seconds, with no adult speech, **without any L3 demo**, and never meets a red or "wrong" element. If you cannot test with a child, say so in the PR and have the user run this test before merging.
