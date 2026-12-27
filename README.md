# jocs

Static site (`jocs.step-quiz.net`): six maths games for ESO, for one person or for teams of two or three on the same screen. Points, no clock, and a daily
challenge that is the same for everybody. Catalan UI.

**Status: online since 2026-12-26. The user approved the six games and reviewed every text that day.** What is left: `docs/STATE.md`.

| Game | Route | In one line | Skill |
|---|---|---|---|
| Talla i tria | `#talla` | one straight cut, two halves | area, centres of symmetry |
| La palanca | `#palanca` | weights on a bar that must not fall | products, planning ahead |
| El forat | `#forat` | turn a piece of cubes so that it goes through a wall | 3D rotations, projections |
| Rajoles | `#rajoles` | draw a rectangle with the area you are given | divisors, packing |
| Avui no entres | `#porta` | a doorkeeper decides which figures and numbers get in | properties, logic |
| Plega i forada | `#plega` | fold, punch and unfold a sheet to get the model | axes of symmetry |

`#<id>-dia` opens the daily challenge of a game (all but La palanca).

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | rules, scores, balance and simulations of each game; how to add one |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/base.js` | seeded generator and local date |
| `js/motor/talla.js`, `js/motor/palanca.js`, `js/motor/forat.js`, `js/motor/rajoles.js`, `js/motor/porta.js`, `js/motor/plega.js` | rules of each game: pure logic, no DOM, also loaded from Node |
| `js/ui/textos.js`, `js/ui/textos-porta.js` | every string a student sees |
| `js/ui/comu.js` | global `Jocs`: DOM helpers, storage, teams, canvas scene, records, daily results |
| `js/ui/talla.js`, `js/ui/palanca.js`, `js/ui/forat.js`, `js/ui/rajoles.js`, `js/ui/porta.js`, `js/ui/plega.js` | screen of each game |
| `js/ui/app.js` | home page, daily list and hash routes; loaded last |
| `css/jocs.css` | all the styles; each game has its palette in `.j-<id>` |
| `vendor/lletres/rubik.woff2` | Rubik, OFL (`vendor/lletres/LLICENCIA-rubik.txt`) |
| `tools/versio.py` | `?v=` of CSS and JS |

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                                           # rules, texts, repository, versions
python3 tests/navegador/prova.py /tmp/captures 1366 650         # a robot plays every mode of every game (Playwright + Chrome)
python3 tests/navegador/prova.py /tmp/captures 390 760 tactil   # the same with a finger, on a phone
```

`index.html?llavor=7` always deals the same games: only for tests.

Storage, all in `localStorage` with the prefix `jocs:`: `record:<game>`, `dia:<date>` (points of that day), `palanca:nivell`, `palanca:perdudes`. The
games work without it. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
