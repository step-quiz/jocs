# SPEC — jocs

Audience: a Claude (or a developer) with no context. On 2026-12-26 the user chose five of ten proposals and rescued a sixth from the reserve list (Plega i forada),
and approved the prototype the same day; the numbers below are the agent's, except where it says so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. What was asked

A videogame of mathematics for ESO: simple, addictive, unlike an exam or an exercise, for one person or teams of two or three, that needs concentration and
some mathematical skill (mental arithmetic, logic, 2D or 3D geometry, patterns…), «però que no sembli que estem fent Innovamat». His reference was Angry
Birds: one idea as simple as those of 1985, with modern execution. So each game is one verb (cut, balance, turn, tile, judge, fold), understood in one
sentence, and the mathematics is what makes you play well, not a question to be answered before playing.

User's decisions: points, but **no clock**; a daily challenge, the same for everybody; these six games and no others.

## 2. Common structure

| Mode | What it is |
|---|---|
| `lliure` | alone, with a personal record |
| `dia` | the same for everybody: seed = local date + game. Counts the first time it is finished. All but La palanca |
| `2`, `3` | two or three people on one screen. Each one is a shape: Cercle, Triangle, Quadrat |
| `maquina` | only La palanca |

Every game screen is: header (back, name, modes, score), board, one message, buttons. On phones the message has a reserved height, so that the board does not move
while playing. Everything fits in 1366 × 650 (Chromebook) and 360 × 640 without scrolling.

The home page is a mosaic with one drawing per game and the daily list with the points of today; «Copia el resultat» gives a text to paste in a chat.

## 3. The games

### Talla i tria (`js/motor/talla.js`)

Cut a figure with one straight line into two parts with the same area. Score `100 − 10 · d`, where d is how far the worst part is from 50 %; 100 only if the areas are equal.

- Families: `paral`, `triangle`, `trapezi`, `peces` (two rectangles stuck together), `forat` (rectangle with a hole), `zeta` (central symmetry), `dues` (two separate
  figures, one cut), `lliure` (irregular, no shortcut). The ends of the cut snap to half units and `claus` holds the points that give an exact cut: there is always one, except in `lliure`.
- After a cut, the exact cut with the same slope appears as a dotted line, and those of all the tries stay: in a figure with a centre they all meet there. That is the
  discovery of the game, so nobody says it before.
- Alone: 8 figures, up to 3 cuts each, the best one counts. Daily: 5 figures, 1 cut each.
- Teams: 6 rounds. One cuts (twice, if they are three) and the others choose first; each one gets the percentage of his part. The cutter therefore wants equal parts.

### La palanca (`js/motor/palanca.js`)

A bar with six places on each side. Place a weight: you score weight × distance, and the bar tilts by the same amount. If the difference between both sides passes the limit, it
falls and whoever did it goes to zero. The exact balance is never shown until it falls: it has to be kept in the head.

- Two players (or against the machine): weights 1 to 5, limit 10. **From an empty bar the second player wins 74–100 % of the simulated games**, so the game starts with one grey
  weight on a random side (`GRISOS`): then the first one wins 48–55 %. Three players: weights 1 to 3, limit 8, no grey weight.
- Machine: level 1 plays any safe move, 2 the most valuable one, 3 to 5 look 1 to 3 replies ahead. Each level beats the previous one in 6 of 10 games or more
  (`tests/motors.test.js`). It goes up when you win and down after two defeats in a row.

### El forat (`js/motor/forat.js`)

A piece of 4, 5 or 6 cubes and a wall with a hole. Quarter turns around three axes; the silhouette must be the hole. The wall moves one step per turn, only when you turn.

- 100 points with the minimum number of turns (breadth-first search over the 24 orientations; it is never more than 3) and 25 less for each extra one.
- Alone, until the first crash. Extra turns allowed: 2 up to the 5th wall, 1 up to the 10th, then none. Daily: 5 walls.
- Teams play together: each person owns one axis, so they have to talk.

### Rajoles (`js/motor/rajoles.js`)

An 8 × 8 board. You are given a number (2 to 16, without 11 and 13, which do not fit) and draw a rectangle with that area wherever you want. Full rows and columns disappear.

- A tile scores its area; k lines at once, 10 · (1 + 2 + … + k). Primes are pink and can only be strips.
- Alone, until the number does not fit: median of 45 tiles for a careful simulated player. Daily: 20 numbers (random play ≈ 90 points, the squarest rectangle ≈ 200, careful ≈ 440).
- Teams: in turns on the same board.

### Avui no entres (`js/motor/porta.js`, `js/ui/textos-porta.js`)

A doorkeeper with some rules; figures or numbers arrive, say something and you decide. What they say is always true, but often it is not enough («Em dic trapezi rectangle. Rectangle!»).

- 20 figures, whose properties are computed from their vertices, the numbers 1 to 100 and 25 rules, with «or», «if… then» and negations. **Inclusive definitions**: a square enters
  where only rhombuses do. After a mistake it says why, with a reason that is checked by the tests.
- Alone: a new rule each night up to three, figures and numbers alternate, three errors. Daily: 5 nights of 5 visitors, 20 points each.
- Teams: each person judges one rule and all of them have to be right.
- Small marks for equal sides, little squares for right angles: nothing has to be guessed by eye.
- `fora` in a rule lists the figures that never come with it because the case is debatable: a circle has no sides, and an angle of more than 180° is not obtuse.

### Plega i forada (`js/motor/plega.js`)

An 8 × 8 sheet: fold it (up to three times, along an axis of symmetry of what is left), punch it, unfold it, and it has to look like the model.

- `resol` searches every possible folding: the number of folds and punches that the game announces is the minimum. Between 2 and 12 holes.
- 100 points at the first try, 25 less for each failure. Alone: five sheets, one lost per failure. Daily: 5 models, 4 tries each.
- Teams: one prepares a model with up to 3 folds and 2 punches; the next one solves it in 3 tries; if he cannot, 50 points for the model.

## 4. To add a game

1. Engine in `js/motor/<id>.js`: no DOM, the generator comes as a parameter, `delDia(d)` for the daily challenge. Simulate it before drawing it: who wins, how long it lasts, what a random player scores.
2. Texts in `js/ui/textos.js` under `<id>`, with `nom`, `frase` and `escena`.
3. Screen in `js/ui/<id>.js`, ending with `Jocs.afegeix({ id, modes, munta, portada, proves })`; palette `.j-<id>` in `css/jocs.css`; the two scripts in `index.html`.
4. Checks in `tests/motors.test.js`, and a few complete games in `tests/navegador/prova.py` through the `proves` hooks.

## 5. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors at 360 × 640, 390 × 760, 768 × 954, 1024 × 680 and 1366 × 650.
- Nobody can win by being fast. A good move is always better than a random one, and the game says why a move was bad.
