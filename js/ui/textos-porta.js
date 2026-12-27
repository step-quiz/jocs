/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos-porta.js
 * ROL: Els textos d'«Avui no entres»: les normes, el que diuen les figures i els
 *      nombres, i el perquè de cada decisió.
 *      Tot el que diuen és cert, però no sempre n'hi ha prou per entrar: aquesta és
 *      la gràcia del joc. tests/motors.test.js ho comprova, una frase rere l'altra.
 *      Revisats per l'usuari frase per frase el 2026-12-26: una frase nova o canviada li ha de tornar a passar.
 * ARQUITECTURA: NORMA[id](k) és el rètol; SI[id](q, k), el que diu en primera persona
 *      qui compleix la norma; NO[id](q, k), per què algú no la compleix. q són les
 *      propietats de la figura o el nombre.
 * DEPENDÈNCIES: MotorPorta (divisors, primer)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('../motor/porta.js'));
    else arrel.TextosPorta = fabrica(arrel.MotorPorta);
})(typeof self !== 'undefined' ? self : this, function (M) {
    'use strict';
    const LLETRES = ['zero', 'un', 'dos', 'tres', 'quatre', 'cinc', 'sis'],
        canto = q => (q.id === 'quadratCanto' ? 'Vaig de cantó, però tinc' : 'Tinc');
    const NORMA = {
        quadrilaters: () => 'Només quadrilàters',
        rectangles: () => 'Només rectangles',
        rombes: () => 'Només rombes',
        quadrats: () => 'Només quadrats',
        paralelograms: () => 'Només paral·lelograms',
        isosceles: () => 'Només triangles isòsceles',
        regulars: () => 'Només polígons regulars',
        algunRecte: () => 'Cal tenir algun angle recte',
        costatsIguals: () => 'Cal tenir tots els costats iguals',
        algunParalel: () => 'Cal tenir dos costats paral·lels, com a mínim',
        algunEix: () => 'Cal tenir algun eix de simetria',
        capObtus: () => 'Prohibits els angles obtusos',
        capParalelogram: () => 'Els paral·lelograms, avui no',
        siQuatreRecte: () => 'Si tens quatre costats, has de tenir algun angle recte',
        siCostatsAngles: () => 'Si tens tots els costats iguals, has de tenir tots els angles iguals',
        quatreORecte: () => 'Cal tenir quatre costats o algun angle recte',
        primers: () => 'Només nombres primers',
        multiples: k => `Només múltiples de ${k}`,
        quadratsPerfectes: () => 'Només quadrats perfectes',
        divisors: k => `Només divisors de ${k}`,
        capMultiple: k => `Els múltiples de ${k}, avui no`,
        siParellQuatre: () => 'Si ets parell, has de ser múltiple de 4',
        dosOTres: () => 'Cal ser múltiple de 2 o de 3',
        parellNoQuatre: () => 'Cal ser múltiple de 2, però no de 4',
        tresDivisors: () => 'Cal tenir exactament tres divisors',
    };
    const SI = {
        quadrilaters: q =>
            q.id === 'fletxa'
                ? 'Tinc quatre costats, encara que un vèrtex em queda cap endins.'
                : 'Tinc quatre costats, i no cal res més.',
        rectangles: q =>
            `${canto(q)} els quatre angles rectes. Per tant, soc un rectangle${q.costatsIguals ? ', i a més soc un quadrat' : ''}.`,
        rombes: q =>
            `${canto(q)} els quatre costats iguals. Per tant, soc un rombe${q.rectes ? ', i a més soc un quadrat' : ''}.`,
        quadrats: q => `${canto(q)} els quatre costats iguals i els quatre angles rectes.`,
        paralelograms: () => 'Tinc els costats paral·lels dos a dos. Per tant, soc un paral·lelogram.',
        isosceles: q =>
            q.costatsIguals
                ? 'Tinc dos costats iguals. El tercer també ho és, i això no em deixa fora.'
                : 'Tinc dos costats iguals.',
        regulars: () => 'Tinc tots els costats iguals i tots els angles iguals.',
        algunRecte: q =>
            q.rectes > 1
                ? `Tinc ${LLETRES[q.rectes]} angles rectes, i amb un n’hi ha prou.`
                : 'Tinc un angle recte, i amb un n’hi ha prou.',
        costatsIguals: () => 'Tinc tots els costats iguals.',
        algunParalel: q =>
            q.paral > 1
                ? 'Tinc més d’una parella de costats paral·lels, i amb una n’hi ha prou.'
                : 'Tinc una parella de costats paral·lels, i amb això n’hi ha prou.',
        algunEix: q =>
            q.eixos === Infinity
                ? 'Tinc infinits eixos de simetria.'
                : q.eixos === 1
                  ? 'Tinc un eix de simetria.'
                  : `Tinc ${LLETRES[q.eixos]} eixos de simetria.`,
        capObtus: () => 'No tinc cap angle de més de 90°.',
        capParalelogram: q =>
            q.n === 4
                ? 'No tinc els costats paral·lels dos a dos. Per tant, no soc un paral·lelogram.'
                : 'No tinc quatre costats. Per tant, no soc un paral·lelogram.',
        siQuatreRecte: q =>
            q.n === 4
                ? 'Tinc quatre costats i algun angle recte.'
                : 'No tinc quatre costats. Per tant, la norma no em demana res.',
        siCostatsAngles: q =>
            q.costatsIguals
                ? 'Tinc tots els costats iguals i tots els angles iguals.'
                : 'No tinc tots els costats iguals. Per tant, la norma no em demana res.',
        quatreORecte: q =>
            q.n === 4 && q.rectes
                ? 'Compleixo totes dues condicions, i amb una n’hi ha prou.'
                : q.n === 4
                  ? 'Tinc quatre costats, i amb això n’hi ha prou.'
                  : 'Tinc un angle recte, i amb això n’hi ha prou.',
        primers: n =>
            n === 2
                ? 'Només tinc dos divisors: l’1 i jo mateix. Soc l’únic nombre primer que és parell.'
                : 'Només tinc dos divisors: l’1 i jo mateix.',
        multiples: (n, k) => `Soc ${k} · ${n / k}.`,
        quadratsPerfectes: n => `Soc ${Math.sqrt(n)} · ${Math.sqrt(n)}.`,
        divisors: (n, k) => `${k} és ${n} · ${k / n}. Per tant, soc un divisor de ${k}.`,
        capMultiple: (n, k) => `Si em divideixes per ${k}, el residu és ${n % k}.`,
        siParellQuatre: n =>
            n % 2
                ? 'No soc parell. Per tant, la norma no em demana res.'
                : `Soc parell i també soc múltiple de 4: soc 4 · ${n / 4}.`,
        dosOTres: n =>
            n % 6 === 0
                ? 'Soc múltiple de tots dos, i amb un n’hi ha prou.'
                : `Soc múltiple de ${n % 2 ? 3 : 2}, i amb això n’hi ha prou.`,
        parellNoQuatre: n => `Soc 2 · ${n / 2}, i si em divideixes per 4 el residu és 2.`,
        tresDivisors: n => `Els meus divisors són 1, ${Math.sqrt(n)} i ${n}.`,
    };
    const llista = v => v.slice(0, -1).join(', ') + ' i ' + v[v.length - 1];
    const NO = {
        quadrilaters: q => (q.n ? 'No té quatre costats.' : 'No té cap costat.'),
        rectangles: q =>
            q.n !== 4
                ? 'No té quatre costats, i un rectangle sí.'
                : q.rectes
                  ? 'Només té dos angles rectes, i un rectangle en té quatre.'
                  : 'No té cap angle recte, i un rectangle en té quatre.',
        rombes: q => (q.n !== 4 ? 'No té quatre costats, i un rombe sí.' : 'No té els quatre costats iguals.'),
        quadrats: q =>
            q.n !== 4
                ? 'No té quatre costats, i un quadrat sí.'
                : q.costatsIguals
                  ? 'Té els quatre costats iguals, però no té cap angle recte.'
                  : q.rectes === 4
                    ? 'Té els quatre angles rectes, però no té els quatre costats iguals.'
                    : 'No té els quatre costats iguals ni els quatre angles rectes.',
        paralelograms: q =>
            q.n !== 4
                ? 'No té quatre costats, i un paral·lelogram sí.'
                : q.paral
                  ? 'Només té una parella de costats paral·lels, i en calen dues.'
                  : 'No té cap parella de costats paral·lels.',
        isosceles: q => (q.n !== 3 ? 'No és un triangle.' : 'No té dos costats iguals.'),
        regulars: q =>
            !q.n
                ? 'No és un polígon, perquè no té costats.'
                : q.costatsIguals
                  ? 'Té tots els costats iguals, però no té tots els angles iguals.'
                  : q.anglesIguals
                    ? 'Té tots els angles iguals, però no té tots els costats iguals.'
                    : 'No té tots els costats iguals ni tots els angles iguals.',
        algunRecte: () => 'No té cap angle recte.',
        costatsIguals: () => 'No té tots els costats iguals.',
        algunParalel: q => (q.n ? 'No té dos costats paral·lels.' : 'No té cap costat.'),
        algunEix: q =>
            q.centre
                ? 'No té cap eix de simetria. Té centre de simetria, que és una altra cosa.'
                : 'No té cap eix de simetria.',
        capObtus: () => 'Té algun angle de més de 90°.',
        capParalelogram: () => 'Té els costats paral·lels dos a dos. Per tant, és un paral·lelogram.',
        siQuatreRecte: () => 'Té quatre costats i no té cap angle recte.',
        siCostatsAngles: () => 'Té tots els costats iguals, però no té tots els angles iguals.',
        quatreORecte: () => 'No té quatre costats ni cap angle recte.',
        primers: n => {
            if (n === 1) return 'El nombre 1 no és primer ni compost.';
            const a = M.divisors(n)[1];
            return `És ${a} · ${n / a}. Per tant, no és primer.`;
        },
        multiples: (n, k) => `Si el divideixes per ${k}, el residu és ${n % k}.`,
        quadratsPerfectes: n => {
            const a = Math.floor(Math.sqrt(n));
            return `Entre el ${a * a} i el ${(a + 1) ** 2} no hi ha cap quadrat perfecte.`;
        },
        divisors: (n, k) =>
            n > k
                ? `És més gran que ${k}. Per tant, no en pot ser divisor.`
                : `Si divideixes ${k} per ${n}, el residu és ${k % n}.`,
        capMultiple: (n, k) => `És ${k} · ${n / k}. Per tant, és múltiple de ${k}.`,
        siParellQuatre: () => 'És parell, però no és divisible per 4.',
        dosOTres: () => 'No és múltiple de 2 ni de 3.',
        parellNoQuatre: n => (n % 2 ? 'No és múltiple de 2.' : `És 4 · ${n / 4}. Per tant, és múltiple de 4.`),
        tresDivisors: n => {
            const v = M.divisors(n);
            return n === 1
                ? 'Només té un divisor.'
                : v.length < 9
                  ? `Té ${v.length} divisors: ${llista(v)}.`
                  : `Té ${v.length} divisors.`;
        },
    };
    /** El que diu cada figura mentre espera. Sempre és cert. */
    const DIU = {
        quadrat: [
            'Tinc els quatre angles rectes.',
            'Tinc els quatre costats iguals.',
            'Tinc quatre eixos de simetria.',
        ],
        quadratCanto: ['Avui vaig de cantó, i què?', 'M’han girat, però els meus angles són els de sempre.'],
        rectangle: ['Tots els meus angles fan 90°.', 'Les meves dues diagonals són iguals.'],
        rectangleInclinat: [
            'M’han girat, però els meus angles continuen sent rectes.',
            'Les meves dues diagonals són iguals.',
        ],
        rombe: ['Tinc els quatre costats iguals.', 'Les meves diagonals són perpendiculars.'],
        romboide: ['Tinc els costats paral·lels dos a dos.', 'Els meus angles oposats són iguals.'],
        trapeziIsosceles: ['Les meves dues diagonals són iguals.', 'Tinc dos costats paral·lels.'],
        trapeziRectangle: ['Em dic trapezi rectangle. Rectangle!', 'Tinc dos angles rectes.'],
        estel: ['Les meves diagonals són perpendiculars.', 'Tinc dues parelles de costats iguals.'],
        irregular: [
            'Els meus angles sumen 360°, com els d’un rectangle.',
            'No tinc dos costats iguals, i no passa res.',
        ],
        fletxa: ['Tinc quatre costats. Compta’ls.', 'Els meus angles sumen 360°, com els d’un quadrat.'],
        equilater: ['Tinc els tres costats iguals.', 'Tots els meus angles fan 60°.'],
        isosceles: ['Tinc dos costats iguals.', 'Tinc un eix de simetria.'],
        rectangleIsosceles: ['Soc la meitat d’un quadrat.', 'Tinc un angle recte i dos costats iguals.'],
        rectangleEscale: ['Em dic triangle rectangle. Rectangle!', 'Soc la meitat d’un rectangle.'],
        obtusangle: ['Els meus angles sumen 180°, com els de qualsevol triangle.', 'No tinc dos costats iguals.'],
        pentagon: ['Tots els meus angles fan 108°.', 'Tinc cinc eixos de simetria.'],
        hexagon: ['Tinc els sis costats iguals.', 'Tots els meus angles fan 120°.'],
        hexagonEstirat: ['Tinc els sis costats iguals.', 'Tinc els costats oposats paral·lels.'],
        cercle: ['Tinc infinits eixos de simetria.', 'No tinc cap angle obtús.'],
    };
    /** El que diu un nombre. Sempre és cert, i de vegades no té res a veure amb la norma. */
    function diuNombre(n) {
        const o = [];
        if (n === 1) return ['Soc divisor de tots els nombres naturals.', 'Soc igual al meu quadrat.'];
        if (n === 2) return ['Soc parell, i què?', 'Soc el doble de l’1.'];
        o.push(n % 2 ? 'Soc senar.' : 'Soc parell.');
        if (n > 10 && [3, 6, 9].includes(n % 10)) o.push(`Acabo en ${n % 10}.`, `Acabo en ${n % 10}.`);
        if (n % 2 && n % 3 && n % 5) o.push('No soc múltiple de 2, ni de 3, ni de 5.');
        if (n > 10 && n < 100) o.push(`Les meves xifres sumen ${Math.floor(n / 10) + (n % 10)}.`);
        if (!M.primer(n)) {
            const D = M.divisors(n).slice(1, -1),
                a = D[Math.floor((D.length - 1) / 2)];
            o.push(`Soc ${a} · ${n / a}.`);
        }
        return o;
    }
    const NOM = {
        quadrat: 'un quadrat',
        quadratCanto: 'un quadrat',
        rectangle: 'un rectangle',
        rectangleInclinat: 'un rectangle',
        rombe: 'un rombe',
        romboide: 'un romboide',
        trapeziIsosceles: 'un trapezi isòsceles',
        trapeziRectangle: 'un trapezi rectangle',
        estel: 'un estel',
        irregular: 'un quadrilàter',
        fletxa: 'un quadrilàter còncau',
        equilater: 'un triangle equilàter',
        isosceles: 'un triangle isòsceles',
        rectangleIsosceles: 'un triangle rectangle isòsceles',
        rectangleEscale: 'un triangle rectangle',
        obtusangle: 'un triangle obtusangle',
        pentagon: 'un pentàgon regular',
        hexagon: 'un hexàgon regular',
        hexagonEstirat: 'un hexàgon',
        cercle: 'un cercle',
    };
    const propi = q => (typeof q === 'number' ? q : M.FIG[q]);
    return {
        NORMA,
        SI,
        NO,
        DIU,
        NOM,
        diuNombre,
        norma: x => NORMA[x.id](x.k),
        si: (x, q) => SI[x.id](propi(q), x.k),
        no: (x, q) => NO[x.id](propi(q), x.k),
        diu: (q, d) => d.tria(typeof q === 'number' ? diuNombre(q) : DIU[q]),
        nom: q => (typeof q === 'number' ? 'el nombre ' + q : NOM[q]),
    };
});
