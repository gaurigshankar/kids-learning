# Week 4: Make ten

**Math idea:** Ten is a friendly number. Every number from 1 to 9 has a **friend** that makes ten with it (7 and 3, 6 and 4, 5 and 5). Knowing the friends makes adding and subtracting within 20 much easier later.
**Strategy of the week:** Find the friend that makes ten.
**Circle question:** How many more to fill the ten?
**Time:** five short sessions, 10-15 minutes each. **App:** [`make-ten.html`](../make-ten.html) ("Make Ten"), mostly on Days 2, 4 and 5.
**Contest link (Math Kangaroo, grades 1-2):** "How many more are needed to make ten?", completing sums, and picture sums with a missing part are early contest staples. Seeing ten as a full frame helps with them. No timer today.

## The game
Hedgy's apple basket is a **ten-frame** (two rows of five). Some apples are already in. Level 1: tap the empty spaces to fill them. Level 2: pick the card with the right number of dots. Level 3: pick the right number. Level 4: a board of number cards; tap two that make ten and Hedgy collects them. When the basket is full it counts up as a rising tune, and Hedgy says the friends ("Seven and three make ten!").

## Materials
- An egg carton cut to 10 cups (or a drawn 2 x 5 grid on paper), and 10 small objects of one kind (cubes, buttons, dried beans)
- 10 more objects of a second kind, or a second colour of the same kind
- Number cards 1-9 (index cards)
- The "Things we discovered" page ([template](../discoveries/template.md))

## The five days

### Day 1: Fill the carton (hands-on, 10-12 min)
- **Warm-up (3 min):** Hold up fingers. "Show me 7. How many fingers are down?" (3.) Try 4, 6, 8. Say nothing about "making ten" yet.
- **I do / We do / You do (6-8 min):** Put 7 cubes in the carton, left to right, filling the top row first. "Hedgy's carton holds ten. How many spaces are empty?" Let the child count the empty cups, then fill them with the second colour. Say: "Seven and three make ten." **We do:** you start with 4; the child fills. **You do:** the child chooses a number of cubes to put in; you fill the rest.
- **Wrap-up (1 min):** "What did you notice about the cubes of two colours?" Write their words exactly.
- **Strategy word:** "We found the friend that makes ten."

### Day 2: Guided play (app, 10 min)
Level 1 of the app (it teaches itself first: Hedgy fills one space, then it is your turn). Sit beside the child. Ask: "How many empty spaces?" Let them count with a finger.
- **Predict, then test (3 min):** Before tapping, ask "How many more do we need?" Say yes, no, or "I don't know" is fine. Then tap. Level 2 if it feels easy.

### Day 3: Predict, then test (hands-on + app, 10-15 min)
- Put some cubes in the carton, then hide the empty part with a card: "How many cubes would fill it?" Guess, lift the card, check. Swap roles: the child hides some, you guess (and sometimes guess wrong on purpose: "Is it six?" Let them check and explain).
- Play level 2 (dot cards) and level 3 (numbers) in the app.
- **Wrap-up:** "How did you know?" (Good answers sound like: "Because there were three empty spaces.")

### Day 4: Retrieval in a new form (app, 10 min)
Level 3 and then level 4 (the card board). Ask first: "Which two will make ten?" Add one **spaced question** from Week 2: "If there are three berries left on your turn, what happens?" (A reminder only.) Also from Week 3: "What comes next: 3, 7, 3, 7...?"

### Day 5: The child explains and invents (app + objects, 10-15 min)
Level 4 again. Then with number cards 1-9 spread face up: "Can you find all the pairs that make ten?" (1+9, 2+8, 3+7, 4+6, 5+5.) Let them lay the pairs out in a column; ask "What do you see about the left side? About the right?" (One goes up while the other goes down.)
- **Wrap-up (2 min):** "Things we discovered" sentence. Good first sentences: "Every number has a friend that makes ten." "Five is its own friend."

## Scripted questions
- How many empty spaces? How do you know?
- How many more do we need to make ten?
- Which two cards make ten? How do you know?
- Seven and what make ten? Is it more or less than five?
- Who is the friend of four? Of nine?
- What happens to the friend when the first number gets bigger?

## Expected discoveries
- A full ten-frame is a ten; the empty spaces are the friend.
- 1 and 9, 2 and 8, 3 and 7, 4 and 6, 5 and 5 make ten.
- Five is its own friend.
- As one number gets bigger, its friend gets smaller.

## Easier / harder
- **Easier:** Keep numbers 6-9 (1-4 empty spaces) and only the dot cards. Count the empty cups together.
- **Harder:** Hide the filled part instead of the empty part ("There are 3 empty. How many are in?"). Or ask 10 and 4 more: "How many now?" (14: a full carton and four more, no counting from one). Mix cards 1-9 in a bag: "Pull two. Do they make ten?"

## Watch for
- A child who counts the **filled** cups instead of the **empty** ones (he says 7 when the answer is 3). Ask him to point only at the empty spaces.
- A child who always taps the biggest number. Cover the numerals and use the dot cards again.
- A child who recites "seven and three" without looking. Cover the carton with a card and ask again.
- Do not say "number bond" or "complement". Say "friend that makes ten".
- Note which friends he gets without counting; those are the ones to review quickly next week.

## For the grown-up (do not say it to the child yet)
Every choice set has exactly one right answer. The wrong cards are the numbers next to the answer and the number of apples already in the basket (the "I counted the wrong ones" slip). On the card board every number has exactly one friend (two fives are friends of each other), and the board can always be finished whichever pair is taken first. The app checks this over thousands of generated rounds: `node tools/verify-make-ten.mjs`. A pair that does not make ten shows its sum ("Six and one make seven. Not ten yet!") and goes back; nothing is lost.

## Matching app
`make-ten.html`: the first time level 1 starts, a guided round shows Hedgy's basket, fills one space, and then the child fills the last ones. Tap 👀 on the first screen to watch it again. The bar under the top buttons shows what is said, with a picture; tap it to hear it again. Hints: the next space points (👆) or the empty spaces are numbered, then Hedgy does one move. Hold the star dots for 2 seconds to reach the grown-up corner (voice only).
