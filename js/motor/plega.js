/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/plega.js
 * ROL: «Plega i forada». El paper és el quadrat de 8 × 8 i els forats van als punts
 *      enters de dins. Cada plec dobla el paper per un eix de simetria de la forma
 *      que té en aquell moment. En desplegar, cada forat es repeteix per simetria.
 * ARQUITECTURA: Un paper és { regio, plecs }: el polígon que es veu i la llista de
 *      plecs { n, c, s } (eix n·p = c; es queda quiet el costat on s·(n·p − c) ≥ 0).
 *      Els forats que surten d'un cop de punxó són l'òrbita del punt; per tant, un
 *      model es pot fer amb uns plecs si, i només si, és una unió d'òrbites, i el
 *      mínim de cops és el nombre d'òrbites. resol() ho prova amb tots els plecs.
 * DEPENDÈNCIES: cap (el dau el rep de qui la crida)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorPlega = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const L = 8,
        MAX = 3;
    const sencer = () => ({
        regio: [
            [0, 0],
            [L, 0],
            [L, L],
            [0, L],
        ],
        plecs: [],
    });
    const cota = (e, p) => e.n[0] * p[0] + e.n[1] * p[1] - e.c;
    /** El simètric de p respecte de l'eix. */
    function mirall(e, p) {
        const k = (2 * cota(e, p)) / (e.n[0] ** 2 + e.n[1] ** 2);
        return [p[0] - k * e.n[0], p[1] - k * e.n[1]];
    }
    const igual = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
    /** Els eixos de simetria del polígon: verticals, horitzontals i a 45° n'hi ha prou. */
    function eixos(regio) {
        const X = regio.map(p => p[0]),
            Y = regio.map(p => p[1]),
            mig = v => (Math.min(...v) + Math.max(...v)) / 2,
            suma = regio.map(p => p[0] + p[1]),
            resta = regio.map(p => p[0] - p[1]);
        return [
            { n: [1, 0], c: mig(X) },
            { n: [0, 1], c: mig(Y) },
            { n: [1, -1], c: mig(resta) },
            { n: [1, 1], c: mig(suma) },
        ].filter(e => regio.every(p => regio.some(q => igual(q, mirall(e, p)))));
    }
    /** La meitat del polígon que queda al costat s de l'eix. */
    function meitat(regio, e, s) {
        const o = [];
        regio.forEach((a, i) => {
            const b = regio[(i + 1) % regio.length],
                u = s * cota(e, a),
                v = s * cota(e, b);
            if (u >= 0) o.push(a);
            if ((u < 0 && v > 0) || (u > 0 && v < 0))
                o.push([a[0] + ((b[0] - a[0]) * u) / (u - v), a[1] + ((b[1] - a[1]) * u) / (u - v)]);
        });
        return o.filter((p, i) => !igual(p, o[(i + 1) % o.length]));
    }
    /** Les anses per plegar: una a cada costat de cada eix, al punt més allunyat. Estirar-la dobla aquell costat sobre l'altre. */
    function anses(paper) {
        if (paper.plecs.length >= MAX) return [];
        return eixos(paper.regio).flatMap(e =>
            [1, -1].map(s => {
                const D = paper.regio.map(p => -s * cota(e, p)),
                    mx = Math.max(...D),
                    P = paper.regio.filter((_, i) => D[i] > mx - 1e-9);
                return { ...e, s, lloc: [0, 1].map(i => P.reduce((t, p) => t + p[i], 0) / P.length) };
            })
        );
    }
    const plega = (paper, { n, c, s }) => ({
        regio: meitat(paper.regio, { n, c }, s),
        plecs: [...paper.plecs, { n, c, s }],
    });
    /** El punt del paper plegat que tapa el punt p del paper estès. */
    const cau = (plecs, p) => plecs.reduce((q, e) => (e.s * cota(e, q) < -1e-9 ? mirall(e, q) : q), p);
    /** Els forats que es veuen després de desfer els plecs, de l'últim fins al número «fins» (0: tots). */
    function obre(plecs, punts, fins = 0) {
        let o = punts.slice();
        for (let i = plecs.length - 1; i >= fins; i--)
            for (const p of o.slice()) {
                const q = mirall(plecs[i], p);
                if (!o.some(r => igual(r, q))) o.push(q);
            }
        return o;
    }
    const clau = P =>
        P.map(p => p.map(v => Math.round(v)).join())
            .sort()
            .join(' ');
    /** Els punts on es pot foradar: enters de la forma plegada, vores dels plecs incloses, que no toquin la vora del full en desplegar. */
    function llocs(paper) {
        const o = [];
        for (let x = 1; x < L; x++)
            for (let y = 1; y < L; y++)
                if (
                    igual(cau(paper.plecs, [x, y]), [x, y]) &&
                    obre(paper.plecs, [[x, y]]).every(q => q.every(v => v > 0 && v < L))
                )
                    o.push([x, y]);
        return o;
    }
    /** Tots els papers plegats que es poden fer amb MAX plecs o menys. El costat que es dobla no canvia les òrbites: n'hi ha prou amb un. */
    const PAPERS = (() => {
        const o = [sencer()];
        for (let i = 0; i < o.length; i++)
            if (o[i].plecs.length < MAX) for (const e of eixos(o[i].regio)) o.push(plega(o[i], { ...e, s: 1 }));
        return o;
    })();
    /** El mínim de cops de punxó i, amb aquests cops, el mínim de plecs. Dona també una manera de fer-ho. */
    function resol(model) {
        let millor = null;
        for (const p of PAPERS) {
            const falten = new Map(model.map(q => [clau([q]), q])),
                cops = [];
            let va = true;
            while (va && falten.size) {
                const c = cau(p.plecs, falten.values().next().value);
                cops.push(c);
                for (const q of obre(p.plecs, [c])) va = falten.delete(clau([q])) && va;
            }
            if (
                va &&
                (!millor ||
                    cops.length < millor.cops.length ||
                    (cops.length === millor.cops.length && p.plecs.length < millor.plecs.length))
            )
                millor = { plecs: p.plecs, cops };
        }
        return millor;
    }
    /** Un model que demana exactament aquests plecs i aquests cops. */
    function model(d, plecs, cops) {
        for (;;) {
            let p = sencer();
            for (let i = 0; i < plecs; i++) p = plega(p, d.tria(anses(p)));
            const M = obre(p.plecs, d.barreja(llocs(p)).slice(0, cops)),
                r = resol(M);
            if (M.length >= 2 && M.length <= 12 && r.plecs.length === plecs && r.cops.length === cops)
                return { forats: M, plecs, cops };
        }
    }
    const DIA = [
            [1, 1],
            [2, 1],
            [1, 2],
            [2, 2],
            [3, 1],
        ],
        PASSOS = [
            [1, 1],
            [2, 1],
            [1, 2],
            [2, 1],
            [2, 2],
            [3, 1],
        ],
        DESPRES = [
            [2, 1],
            [2, 2],
            [3, 1],
            [3, 2],
            [2, 3],
        ];
    const delDia = d => DIA.map(([p, c]) => model(d, p, c));
    const lliure = (d, i) => model(d, ...(PASSOS[i] || d.tria(DESPRES)));
    /** 100 punts a la primera i 25 menys per cada intent fallat. */
    const punts = intents => Math.max(0, 125 - 25 * intents);
    return {
        L,
        MAX,
        INTENTS: 4,
        sencer,
        cota,
        mirall,
        eixos,
        meitat,
        anses,
        plega,
        cau,
        obre,
        clau,
        llocs,
        PAPERS,
        resol,
        model,
        delDia,
        lliure,
        punts,
    };
});
