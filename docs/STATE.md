# STATE — jocs

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-26)

The six games are complete. The user played the prototype and said «Estan tots molt bé»; he asked for this repository and for `jocs.step-quiz.net`.

| Part | State |
|---|---|
| Engines of the six games, balance simulated | done, 128 checks |
| Screens: alone, daily challenge, two and three people, machine in La palanca | done |
| Home page, daily list, records, hash routes | done |
| Texts (`js/ui/textos.js`, `js/ui/textos-porta.js`) | **draft, not reviewed** |

Verified in Chrome with the CSP of `_headers`: a robot (`tests/navegador/prova.py`) plays complete games in every mode, with mouse and with touch events, from 360 to 1366 px wide.
Not verified: a real Chromebook, tablet or iPhone, Safari, a screen reader, any student.

## Decisions of the user (binding, 2026-12-26)

- The six games, all in this repository, at `jocs.step-quiz.net`.
- Points, but no clock. A daily challenge, the same for everybody.
- One person or teams of two or three. It must not look like an exam, an exercise or Innovamat.
- **Discarded, do not propose again:** La xarxa, Frena, Voladís, El pot, Qui menteix?; and, from an earlier review, Cinc minuts, el 24 i el Nim, Rutines, A mà alçada, Codis secrets,
  Algorismes que es veuen, Llavors de recerca.

The proposals and his answers are in the artifact «Idees per a un videojoc» (slug `e331b355-0857-4a96-b7ce-51ff0f8aa889`); the prototype, in «Jocs: prototip»
(slug `9bcacf9d-7627-4064-b347-4173987def3f`), which is not updated any more.

## Decisions of the agent (he can change any of them)

- Names of the games and of the teams; all the numbers in `docs/SPEC.md` §3.
- The grey weight at the start of La palanca: without it, who plays second wins almost always.
- The daily challenge counts the first time it is finished; somebody can leave halfway and start again.
- Results live only in the browser. «Copia el resultat» is the only way to share them.
- `frame-ancestors` lets `https://step-quiz.net` show the site inside its tour, but the tour does not list it.

## What to do next, in order

1. **Review of the texts**, sentence by sentence, with the user. Done when his versions are in `js/ui/textos.js` and `js/ui/textos-porta.js`. The tests check that what the figures say is true: if
   he changes one of those sentences, the pattern in `tests/motors.test.js` may need the new wording.
2. **A class with real devices.** Look at: which games they ask for again, whether El forat is understood without help, whether 25 visitors in the daily of Avui no entres are too many.
3. With his permission: a link from another site (tour of `operacions`, `ins`), and a row in the catalogue of `operacions/PROJECTS-TECHNICAL-REFERENCE.md`.

Known limits: the canvas games need a mouse or a finger, not the keyboard; no sound; the student can move the clock of the computer and play the challenge of another day.

## Traps

- `Jocs.escena` calls `pinta` as soon as the canvas has a size: the game's variables may not exist yet.
- The board is resized when the message or the buttons change height. Coordinates of the pointer are always computed at the moment of the event.
- Three animations can overlap: `E.corre` (one at a time), `E.vola` (floating points) and `J.espera` (timers). `Jocs.neteja()` stops all of them when the game changes.
- In the CSS, the phone rules of a game go after its general rules: same specificity, the last one wins.

## History

- **2026-12-26** — Ten proposals, four of them playable; the user chooses. Prototype of the six games as an artifact. Repository created: texts in one file, tests, versions, documents.
