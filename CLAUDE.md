# CLAUDE.md — jocs

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## This repository

**Jocs** (`jocs.step-quiz.net`): six maths games for one person or for teams of two or three. Read in this order:

1. `docs/STATE.md`: what works, what the user has decided, **what to do next**.
2. `docs/SPEC.md`: the rules of each game, why they are like that (simulations included) and how to add one.
3. `README.md`: files, routes and commands.

Commands, from the root:

```
node tests/run-all.js                                       # before every delivery
python3 tools/versio.py                                     # after touching a CSS or a JS
python3 tests/navegador/prova.py /tmp/captures 390 760 tactil   # a robot plays every mode (Playwright + Chrome)
```

Constraints that the tests enforce: works from `file://` (classic scripts, no modules, no `fetch`, no network); strict CSP (no inline
script or style, no `style` attribute); no `innerHTML`; no `Math.random`; every JS and CSS file states its own path in `FITXER:`; texts only in
`js/ui/textos.js` and `js/ui/textos-porta.js`, 40 words at most each; everything a figure or a number says in «Avui no entres» is true.

Rules that no test can enforce:
- **Points, never a clock.** Nothing moves unless somebody plays.
- The points come from the mathematics of the move (deviation, weight × distance, turns, area…), never from how fast it was done.
- It must not look like an exam or an exercise: no ticks, no «correct», no numbered questions.
- **A change in an engine (`js/motor/`) changes the daily challenge**, also in the middle of the day: two students with different versions of the
  page would not get the same one. Say so in the delivery.
- Teams are shapes (Cercle, Triangle, Quadrat), not colours: every game has its own palette.
- Texts for students: skill `estil-textos-mates`. Catalan, second person singular, no generic masculine. The user reviews every new one, sentence by sentence.
- Never name a variable or a function `claude`: the artifact viewer owns that name.
- Update `docs/STATE.md` in the same delivery as any change.
