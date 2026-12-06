# Week 1: Apple picking

**Math idea:** When two sides match, you can always copy your friend and never run out of moves first.
**Strategy of the week:** Build it with objects (cubes or cards in a row).
**Circle question:** Which row is the easiest one to win? Which is the trickiest? Why?
**Time:** 25-30 minutes. **App:** [`apple-picking.html`](../apple-picking.html) (try it after the hands-on play, not before).

## The game
Put apples (cubes, cards, or cut-out paper circles) in one row. Take turns. On your turn take **1 apple, or 2 apples that touch**. Whoever takes the **last** apple wins. A gap breaks "touching": apples on either side of a gap are not neighbours.

## Materials
- 7 cubes or cards of one color, plus a scrap of paper to keep taken apples on ("baskets")
- The "Things we discovered" page ([template](../discoveries/template.md)) and a pencil

## Flow

### 1. Warm-up play (5 min)
Row of **5**. Just play, a few quick games. You play too, and **do not use the strategy yet**: make ordinary moves, and lose sometimes. Say only: "What are you trying?" "What happened?" "Who took the last one?"

### 2. I do / We do / You do (8-10 min)
- **I do:** Row of **3**. Think aloud: "If I take the middle one, look: one apple on this side, one on that side." Take it. The child moves; whatever they take, take the one on the other side. Say: "I copied you."
- **We do:** Row of **5**. Let the child go first this time and help them choose: "What if we take the middle?" Play it out together.
- **You do:** Row of **4**. Child goes first alone. Ask afterwards, not during: "How did you decide?" "Can you show me another way?"

### 3. Predict before testing (5 min)
Row of **5**. Hold a cube over a spot and ask: "If I take this one, will I win? Why do you think so?" Do **not** make the move. Let them say yes, no, or "I don't know", then test it. A wrong prediction is useful: "What did we find out?" Do 2 or 3 of these.

### 4. Child invents a challenge (5 min)
"Can you set up a row so that I can't win?" Let them remove apples, make gaps, and choose who goes first. Play it. If you win, say "You tricked me with that one!" even if they didn't mean to.

### 5. Wrap-up (2 min)
"What always works?" Write their words, exactly, on the discoveries page. Add the date. Draw a tiny row of cubes next to it. Good first sentences sound like: "Take the middle one." or "Do what he does."

## Scripted questions
- What are you trying? What happened?
- Where did you take from? Why there?
- What is the same on both sides?
- Can you show me another way?
- How do you know?
- Will it work if there are 4 apples? 6?
- What would you tell a friend who is just starting?

## Expected discoveries
- Taking an end apple is risky; the middle is strong.
- After the middle goes, the two sides have the same number.
- "I do what you do on the other side" (mirroring).
- With an even row the middle is **two** apples.
- (Later) Going second does not work unless the other player goes wrong.

## Easier / harder
- **Easier:** Row of 3 only. Let the child go first. Keep a picture of the middle apple highlighted with a marker.
- **Harder:** Rows of 6 and 7. Child goes second: "Can you still win if I start?" (Only if I make a mistake.) Or: "Can you make both sides match after *my* move?"

## Watch for
- A child who takes 2 apples that do not touch: "Do those two touch? Show me."
- A child who will not take the middle because "it makes a hole": that is a good moment to ask "What happens if we make a hole?"
- Frustration at losing: you can play badly on purpose in the warm-up, but do not give the strategy away. Celebrate effort: "You thought hard about that."
- A child who copies your moves in rows of **different** lengths: great, they are testing a hypothesis.

## For the grown-up (do not say it to the child yet)
First player wins with a row of any size: take the middle apple (odd row) or the middle two (even row), then copy the other player's move on the opposite side. It is a famous game, "Kayles" (bowling pins in a row). The app checks this by brute force: `node tools/verify-apple-picking.mjs`.

## Matching app
`apple-picking.html`: the first time level 1 starts, a short guided game shows how to play: meet Hedgy the hedgehog, win the 👑 by taking the last apple, take one apple, or two that touch. Tap 👀 on the first screen to watch it again. The text bar under the top buttons shows what is being said, with a picture; tap it to hear it again. You win the crown by taking the last apple.
Hold the star dots for 2 seconds to reach the grown-up corner (a short sum keeps small fingers out): choose row size, who starts, and how clever Hedgy is. Level 1 Hedgy never plays the winning move on purpose.
