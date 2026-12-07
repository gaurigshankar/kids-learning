# Week 3: The pattern train

**Math idea:** A pattern has a **repeating part**. Once you can see the part that repeats, you can say what comes next, fix a mistake, and make your own.
**Strategy of the week:** Find the repeating part.
**Circle question:** How can we tell what comes next, before we see it?
**Time:** five short sessions, 10-15 minutes each. **App:** [`pattern-train.html`](../pattern-train.html) ("Pattern Train"), mostly on Days 2, 4 and 5.
**Contest link (Math Kangaroo, grades 1-2):** continuing and completing picture patterns, and spotting what is missing, are classic early questions. No timer today; we are building the habit of looking for the repeat.

## The game
Hedgy drives a train. Every wagon holds one picture, and the pictures repeat in a pattern (🟠🔵🟠🔵...). A few wagons are empty. The child picks the right picture for each empty wagon. When the train is full, it plays as a tune, with each repeating part shaded, so the pattern can be **seen and heard**. At the last level the child builds their own train.

## Materials
- About 20 objects in three kinds (for example 8 red cubes, 8 blue cubes, 8 buttons or leaves)
- A strip of paper or a row of paper cups to be "wagons"
- Optional: a tray and a few small toys
- The "Things we discovered" page ([template](../discoveries/template.md))

## The five days

### Day 1: Play and copy (hands-on, 10-12 min)
- **Warm-up (3 min):** Clap, tap, clap, tap. "Can you keep going?" Try stomp, stomp, clap. Say nothing about "patterns" yet.
- **I do / We do / You do (6-8 min):** Lay out a short train of cubes: red, blue, red, blue. "I'm making a train. What comes next?" Let the child place the next two. **We do:** you start a new one (button, leaf, leaf, button, leaf, leaf); the child continues it. **You do:** the child makes any train; you continue it.
- **Wrap-up (1 min):** "What did you notice about my train?" Write their words exactly.
- **Strategy word:** "We looked for the part that repeats."

### Day 2: Guided play (app, 10 min)
Level 1 of the app (the app teaches itself first: Hedgy shows the repeating part, fills one wagon, then it is your turn). Sit beside the child, not in front. Ask: "What comes next?" and, if stuck, "Where does the part start again?"
- **Predict, then test (3 min):** Before tapping, point at an empty wagon: "What do you think goes here?" Say yes, no, or "I don't know" is fine. Then tap.

### Day 3: Predict, then test (hands-on + app, 10-15 min)
- Make a longer train with cubes: red, red, blue, red, red, blue. Cover the last two with a cup. "What's under the cup?" Let them guess, then lift it.
- Try a gap in the **middle**: take one cube out and hide it. "Hedgy dropped one! Which one is missing?" Then play level 2 of the app (patterns of three, such as AAB).
- **Wrap-up:** "How did you know?" (Good answers sound like: "It goes red, red, blue again.")

### Day 4: Retrieval in a new form (app, 10 min)
Level 3: a wagon is missing in the **middle**, and one at the end. Ask first: "Where is the part that repeats?" The app can shade it as a hint. Add one **spaced question** from Week 2: "If there are three berries left on your turn, what happens?" (Do not hurry; it is only a reminder.)

### Day 5: The child invents (app + objects, 10-15 min)
Level 4: the child builds their own train. Then, with cubes or toys: "Make a train, and I will find the repeating part." You point it out in their train ("I see this part again and again!") or say honestly "I can't find one. Is it a brand new kind?" Both are fine.
- **Wrap-up (2 min):** "Things we discovered" sentence. Good first sentences: "Look for the part that repeats." "You can hear it too."

## Scripted questions
- What comes next? How do you know?
- Where does the part start again?
- Can you hear the pattern when the train plays?
- Which one is missing? Can you show me?
- Can you make a pattern I have to think about?
- Can you make a train with a different repeating part?

## Expected discoveries
- A pattern repeats the same group again and again.
- You can find the repeating part and use it to know what comes next.
- The missing piece in the middle follows the same rule as the end.
- Different groups make different patterns (AB, AAB, ABC...), and you can invent your own.

## Easier / harder
- **Easier:** Two kinds only (AB). Keep the train short. Say the parts aloud: "red, blue, red, blue..."
- **Harder:** Patterns of three or four kinds (ABC, AABB). Ask "What would be the 10th wagon?" without extending it. Make two patterns at once (one row of color, one row of shape).

## Watch for
- A child who places by "looks nice" instead of the repeat: ask them to say the train aloud from the start.
- A child who looks only at the neighbour: ask "What did the train do before this?"
- The wagons wrap to a new line on a small screen: point out that you read it like a book, left to right, row by row.
- Frustration: use the app's helper (Hedgy) or lay out cubes together, taking turns.
- Do not mention "AB" or "sequence" or "rule". Use "the part that repeats".

## For the grown-up (do not say it to the child yet)
Every puzzle has exactly one right answer: at least two whole repeating parts show before the first gap, the repeating part is the shortest possible, and any other picture breaks the repeat. The app checks this for thousands of generated puzzles: `node tools/verify-patterns.mjs`. Level 4 does not judge the child's train. If it happens to repeat (the smallest repeating part is one, two or three pictures), the app shades it; if not, it says "A brand new train!" Never mark a free train as wrong.

## Matching app
`pattern-train.html`: the first time level 1 starts, a guided round shows Hedgy's train, shades the repeating part, fills one wagon, and then the child fills the last one. Tap 👀 on the first screen to watch it again. The bar under the top buttons shows what is said, with a picture; tap it to hear it again.
Each picture has its own note, so a finished train plays a tune. A picture that does not fit stays in the wagon for a moment and hops back; nothing turns red. Hints: the empty wagon points (👆), then the repeating parts are shaded, then Hedgy fills one wagon.
Hold the star dots for 2 seconds to reach the grown-up corner: the pictures in the train and the voice.
