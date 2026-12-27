# STATE — jocs

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-26)

The six games are online at `jocs.step-quiz.net`. The user played them («Estan tots molt bé») and reviewed their texts, sentence by sentence.

| Part | State |
|---|---|
| Engines of the six games, balance simulated | done, 130 checks |
| Screens: alone, daily challenge, two and three people, machine in La palanca | done |
| Home page, daily list, records, hash routes | done |
| Texts (`js/ui/textos.js`, `js/ui/textos-porta.js`) | done: 403 sentences reviewed by the user, 11 changed |

Verified in Chrome with the CSP of `_headers`: a robot (`tests/navegador/prova.py`) plays complete games in every mode, with mouse and with touch events, from 360 to 1366 px wide.
Not verified: a real Chromebook, tablet or iPhone, Safari, a screen reader, any student.

## Decisions of the user (binding, 2026-12-26)

- The six games, all in this repository, at `jocs.step-quiz.net`.
- Points, but no clock. A daily challenge, the same for everybody.
- One person or teams of two or three. It must not look like an exam, an exercise or Innovamat.
- **Every text is final** as it is in `js/ui/textos.js`, `js/ui/textos-porta.js` and `index.html`: he read all of them in the artifact «Textos de Jocs» (slug
  `c6c0bb31-a26a-4f2a-a73b-2b428973b0d1`). Change one only for a mathematical error, and tell him.
- The footer says «David Arso Civil», the two licences and nothing else: he removed the sentence about data.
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

1. **A class with real devices.** Look at: which games they ask for again, whether El forat is understood without help, whether 25 visitors in the daily of Avui no entres are too many.
2. With his permission: a link from another site (tour of `operacions`, `ins`), and a row in the catalogue of `operacions/PROJECTS-TECHNICAL-REFERENCE.md`.

Known limits: the canvas games need a mouse or a finger, not the keyboard; no sound; the student can move the clock of the computer and play the challenge of another day.

## Traps

- `Jocs.escena` calls `pinta` as soon as the canvas has a size: the game's variables may not exist yet.
- The board is resized when the message or the buttons change height. Coordinates of the pointer are always computed at the moment of the event.
- Three animations can overlap: `E.corre` (one at a time), `E.vola` (floating points) and `J.espera` (timers). `Jocs.neteja()` stops all of them when the game changes.
- In the CSS, the phone rules of a game go after its general rules: same specificity, the last one wins.

## History

- **2026-12-26** — Review of the texts applied. What his changes teach: name the property instead of the calculation («no és divisible per 4», not «el residu és 2»); say what is missing («de vegades cal
  complir més propietats», not «no sempre n’hi ha prou»); a figure is turned, it does not lean over («M’han girat»).
- **2026-12-26** — Before the review of the texts: 36 drafts tightened; «Tall exacte» only when the areas are equal (before, below 0,05 %); the concave quadrilateral no longer meets «Prohibits els angles
  obtusos» (its angle of 250° is not obtuse, and it was thrown out); every reason given in «Avui no entres» is now checked against the geometry or the arithmetic.
- **2026-12-26** — Ten proposals, four of them playable; the user chooses. Prototype of the six games as an artifact. Repository created: texts in one file, tests, versions, documents.
