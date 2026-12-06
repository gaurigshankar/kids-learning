# Week 2: The counting-down game

**Math idea:** Some numbers are "safe" to leave your friend: 3, 6 and 9. If you can always leave one of those, you win.
**Strategy of the week:** Make a list or table, and start from the end (a gentle first taste of working backward).
**Circle question:** Which starting numbers are good to go first on? Which are not?
**Time:** 25-30 minutes. **App:** [`counting-down.html`](../counting-down.html) ("Berry Countdown"), after the hands-on play.

## The game
Start with a pile of counters (7 to 10). Take turns taking **1 or 2** counters. Whoever takes the **last** counter wins.

## Materials
- 10 cubes or counters, one color
- A strip of paper with the numbers 0 to 10 in boxes (or the printable number line, when we add one), and a pencil
- The "Things we discovered" page ([template](../discoveries/template.md))

## Flow

### 1. Warm-up play (5 min)
Pile of **7**. Just play a few quick games. Make ordinary moves and let the child win or lose naturally. Ask only: "What are you trying?" "What happened?" "Who took the last one?"

### 2. I do / We do / You do (8-10 min)
Start from the **end**; this is the key move.
- **I do:** Put **2** cubes out. "If there are 2 left on my turn, I take both. I win!" Do it with **1** too. Say: "1 or 2 left on my turn: I win."
- **We do:** Put **3** cubes out. "What if there are 3 left on my turn?" Let the child try both moves. "If I take 1, you have 2. If I take 2, you have 1. You win both times!" On your strip of paper, put a star on 3 and talk about it as a "bad spot to be in".
- **You do:** Put **5** cubes out and say "I go second." The child goes first. "How many could you take so I get stuck on 3?" Let them find 2. Then do **4**.

### 3. Predict before testing (5 min)
Pile of **7** and the child goes first. Hold their hand over the pile: "If you take 2, will you win? Why?" Do not make the move. Let them say yes, no, or "I don't know". Then test it. Then do **8**, and finally **6**: "What if we start with 6?" (The first player cannot win.)

### 4. Child invents a challenge (5 min)
"Pick a number of cubes so that I can't win." If they pick 6 or 9 and you go first, you really can't, if they play well. Celebrate: "You tricked me!" Then switch who goes first.

### 5. Wrap-up (2 min)
"What always works?" Write their words, exactly. Fill in a tiny table together, one number at a time, working up from 1:

| Left on my turn | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| I win? | yes | yes | no | yes | yes | no |

Notice, do not announce, the pattern of "no" boxes. Good first sentences: "Make it three." or "Leave your friend three, then six."

## Scripted questions
- What are you trying? What happened?
- If there are 2 left on your turn, what do you do?
- What if there are 3 left? Can you find a way to win?
- How many should you take so your friend gets stuck?
- Can you show me another way?
- Which numbers keep getting stuck? What do you notice about them?

## Expected discoveries
- 1 or 2 left on your turn means you win.
- 3 left on your turn is bad luck.
- Taking enough to leave 3 (then 6, then 9) wins.
- Going first on 6 or 9 is a problem if the other player knows the trick.
- (Later, maybe) the stuck numbers jump by 3 each time.

## Easier / harder
- **Easier:** Piles of 4 and 5 only, so the only target is 3. Cover the cubes you do not need with a cloth.
- **Harder:** Piles of 10 and 11, or 12: "Can you find the safe numbers all the way up?" Or change the rule to take 1, 2 or 3 (then the safe spots are 4, 8, 12): optional extension, not for this week.

## Watch for
- A child who counts cubes leftover each turn instead of planning: great, ask "How many do you want to leave?"
- A child who says "I want to leave 3" without knowing how: ask "How many do you take to leave 3 from 5?" and let them use the cubes.
- Frustration at losing: play the same pile again slowly, child in charge of both sides.
- Do not mention "multiples of 3" or "times tables".

## For the grown-up (do not say it to the child yet)
Positions 3, 6, 9... are lost for the player about to move, because whatever they take, the other player can take the rest of a pair that makes 3. The app checks this by brute force: `node tools/verify-counting-down.mjs`. Our table builds it from the end: 1 and 2 are wins, 3 is a loss, 4 and 5 are wins (move to 3), 6 is a loss, and so on.

## Matching app
`counting-down.html`: the first time level 1 starts, a short guided game shows how to play: meet Hedgy the hedgehog, win the 👑 by taking the crown berry (always the last one), take one berry or two. Tap 👀 on the first screen to watch it again. The text bar under the top buttons shows what is being said, with a picture; tap it to hear it again.
Berries sit in a pile with a number line underneath and two big buttons (take 1 / take 2). Safe-spot stars (3, 6, 9) show on the number line from level 3, or when the squirrel's second hint says "Leave three for Hedgy". Level 1 Hedgy never takes the winning amount on purpose, and the last move is always lit up ("One left! Take it!").
Hold the star dots for 2 seconds to reach the grown-up corner: start count, who starts, Hedgy's style, and whether the stars show.
