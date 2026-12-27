/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/porta.js
 * ROL: «Avui no entres»: les figures, els nombres, les normes i les nits.
 * ARQUITECTURA: Cap propietat no està escrita a mà: surt dels vèrtexs (propietats()).
 *      Les definicions són inclusives: un quadrat és un rectangle i és un rombe, i un
 *      triangle equilàter és isòsceles. Una norma és { id, k } i NORMES[id].test diu
 *      si algú la compleix. Els textos són a js/ui/textos-porta.js.
 * DEPENDÈNCIES: cap (el dau el rep de qui la crida)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorPorta = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const G = Math.PI / 180;
    const polar = (r, ...a) => a.map(x => [r * Math.cos(x * G), r * Math.sin(x * G)]);
    const gira = (v, a) =>
        v.map(([x, y]) => [x * Math.cos(a * G) - y * Math.sin(a * G), x * Math.sin(a * G) + y * Math.cos(a * G)]);
    const camina = angles => {
        const o = [[0, 0]];
        angles.slice(0, -1).forEach(a => {
            const [x, y] = o[o.length - 1];
            o.push([x + 3 * Math.cos(a * G), y + 3 * Math.sin(a * G)]);
        });
        return o;
    };
    const Q = [
            [0, 0],
            [5, 0],
            [5, 5],
            [0, 5],
        ],
        R = [
            [0, 0],
            [7, 0],
            [7, 4],
            [0, 4],
        ];
    /** Vèrtexs de cada figura, amb la y cap avall. null és el cercle. */
    const FIGURES = {
        quadrat: Q,
        quadratCanto: gira(Q, 45),
        rectangle: R,
        rectangleInclinat: gira(R, -28),
        rombe: [
            [0, 3.6],
            [2.3, 0],
            [4.6, 3.6],
            [2.3, 7.2],
        ],
        romboide: [
            [0, 4],
            [5.5, 4],
            [7.7, 0],
            [2.2, 0],
        ],
        trapeziIsosceles: [
            [0, 4],
            [8, 4],
            [5.6, 0],
            [2.4, 0],
        ],
        trapeziRectangle: [
            [0, 4.5],
            [7, 4.5],
            [3.4, 0],
            [0, 0],
        ],
        estel: [
            [2.7, 0],
            [5.4, 1.9],
            [2.7, 8.4],
            [0, 1.9],
        ],
        irregular: [
            [0, 1.1],
            [4.7, 0],
            [8, 2],
            [2.5, 6.3],
        ],
        fletxa: [
            [0, 6],
            [3, 0],
            [6, 6],
            [3, 3.9],
        ],
        equilater: polar(3.7, -90, 30, 150),
        isosceles: [
            [0, 6.4],
            [4.4, 6.4],
            [2.2, 0],
        ],
        rectangleIsosceles: [
            [0, 5.4],
            [5.4, 5.4],
            [0, 0],
        ],
        rectangleEscale: [
            [0, 4.5],
            [6, 4.5],
            [0, 0],
        ],
        obtusangle: [
            [0, 4],
            [4.6, 4],
            [7.6, 0],
        ],
        pentagon: polar(3.4, -90, -18, 54, 126, 198),
        hexagon: polar(3.3, 0, 60, 120, 180, 240, 300),
        hexagonEstirat: camina([0, 38, 142, 180, 218, 322]),
        cercle: null,
    };
    const prop = (a, b) => Math.abs(a - b) < 1e-6;
    function propietats(id) {
        const v = FIGURES[id];
        if (!v)
            return {
                id,
                n: 0,
                rectes: 0,
                costatsIguals: false,
                anglesIguals: false,
                paral: 0,
                eixos: Infinity,
                obtus: false,
                parella: false,
                centre: true,
            };
        const n = v.length,
            c = v.map((p, i) => [v[(i + 1) % n][0] - p[0], v[(i + 1) % n][1] - p[1]]),
            l = c.map(u => Math.hypot(...u)),
            s = Math.sign(c.reduce((t, u, i) => t + v[i][0] * v[(i + 1) % n][1] - v[(i + 1) % n][0] * v[i][1], 0)),
            /* angle interior del vèrtex i, entre els costats i − 1 i i */
            a = c.map((u, i) => {
                const w = c[(i + n - 1) % n],
                    gir = Math.atan2(s * (w[0] * u[1] - w[1] * u[0]), w[0] * u[0] + w[1] * u[1]) / G;
                return 180 - gir;
            }),
            m = [0, 1].map(k => v.reduce((t, p) => t + p[k], 0) / n);
        let paral = 0;
        for (let i = 0; i < n; i++)
            for (let j = i + 1; j < n; j++) if (Math.abs(c[i][0] * c[j][1] - c[i][1] * c[j][0]) < 1e-6) paral++;
        /* Un eix de simetria d'un polígon passa pel centre dels vèrtexs i per un vèrtex o pel punt mitjà d'un costat */
        const dirs = [];
        for (let i = 0; i < n; i++)
            for (const p of [v[i], [(v[i][0] + v[(i + 1) % n][0]) / 2, (v[i][1] + v[(i + 1) % n][1]) / 2]]) {
                const x = p[0] - m[0],
                    y = p[1] - m[1],
                    h = Math.hypot(x, y);
                if (h < 1e-6) continue;
                const e = [x / h, y / h],
                    refl = ([qx, qy]) => {
                        const k = 2 * ((qx - m[0]) * e[0] + (qy - m[1]) * e[1]);
                        return [m[0] + k * e[0] - (qx - m[0]), m[1] + k * e[1] - (qy - m[1])];
                    };
                if (
                    v.every(q => v.some(r => Math.hypot(r[0] - refl(q)[0], r[1] - refl(q)[1]) < 1e-6)) &&
                    !dirs.some(d => Math.abs(d[0] * e[1] - d[1] * e[0]) < 1e-6)
                )
                    dirs.push(e);
            }
        return {
            id,
            n,
            rectes: a.filter(x => prop(x, 90)).length,
            costatsIguals: l.every(x => prop(x, l[0])),
            anglesIguals: a.every(x => prop(x, a[0])),
            paral,
            eixos: dirs.length,
            obtus: a.some(x => x > 90 + 1e-6),
            parella: l.some((x, i) => l.some((y, j) => j > i && prop(x, y))),
            centre: v.every(q => v.some(r => prop(r[0] + q[0], 2 * m[0]) && prop(r[1] + q[1], 2 * m[1]))),
            costats: l,
            angles: a,
        };
    }
    const FIG = Object.fromEntries(Object.keys(FIGURES).map(id => [id, propietats(id)]));

    const divisors = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
    const primer = n => divisors(n).length === 2;
    const quadrat = n => Number.isInteger(Math.sqrt(n));
    /** de: a qui s'aplica. fora: figures que no surten amb aquesta norma, perquè el cas és discutible (el cercle no té costats; la fletxa té un angle de més de 180°, que no és obtús). ks: valors possibles del paràmetre. trampa: nombres que enganyen. */
    const NORMES = {
        quadrilaters: { de: 'figures', test: p => p.n === 4 },
        rectangles: { de: 'figures', test: p => p.n === 4 && p.rectes === 4 },
        rombes: { de: 'figures', test: p => p.n === 4 && p.costatsIguals },
        quadrats: { de: 'figures', test: p => p.n === 4 && p.rectes === 4 && p.costatsIguals },
        paralelograms: { de: 'figures', test: p => p.n === 4 && p.paral === 2 },
        isosceles: { de: 'figures', fora: ['cercle'], test: p => p.n === 3 && p.parella },
        regulars: { de: 'figures', test: p => p.n > 2 && p.costatsIguals && p.anglesIguals },
        algunRecte: { de: 'figures', test: p => p.rectes > 0 },
        costatsIguals: { de: 'figures', fora: ['cercle'], test: p => p.costatsIguals },
        algunParalel: { de: 'figures', test: p => p.paral > 0 },
        algunEix: { de: 'figures', test: p => p.eixos > 0 },
        capObtus: { de: 'figures', fora: ['cercle', 'fletxa'], test: p => !p.obtus },
        capParalelogram: { de: 'figures', test: p => !(p.n === 4 && p.paral === 2) },
        siQuatreRecte: { de: 'figures', test: p => p.n !== 4 || p.rectes > 0 },
        siCostatsAngles: { de: 'figures', fora: ['cercle'], test: p => !p.costatsIguals || p.anglesIguals },
        quatreORecte: { de: 'figures', test: p => p.n === 4 || p.rectes > 0 },
        primers: { de: 'nombres', test: primer, trampa: n => n === 1 || (n % 2 && !primer(n) && n % 5) },
        multiples: {
            de: 'nombres',
            ks: [3, 4, 6, 9],
            test: (n, k) => n % k === 0,
            trampa: (n, k) => n % 10 === k || (k > 3 && n % (k === 9 ? 3 : 2) === 0) || (k === 3 && (n % 10) % 3 === 0),
        },
        quadratsPerfectes: {
            de: 'nombres',
            test: quadrat,
            trampa: n => quadrat(n / 10) || quadrat(n / 2) || quadrat(n - 1) || quadrat(n + 1),
        },
        divisors: {
            de: 'nombres',
            ks: [36, 48, 60, 72],
            test: (n, k) => k % n === 0,
            trampa: (n, k) => n < k && k % n && divisors(n).filter(d => k % d === 0).length > 2,
        },
        capMultiple: { de: 'nombres', ks: [3, 4], test: (n, k) => n % k !== 0, trampa: (n, k) => n % k === 0 },
        siParellQuatre: { de: 'nombres', test: n => n % 2 === 1 || n % 4 === 0, trampa: n => n % 4 === 2 },
        dosOTres: { de: 'nombres', test: n => n % 2 === 0 || n % 3 === 0, trampa: n => n % 2 && n % 3 },
        parellNoQuatre: { de: 'nombres', test: n => n % 4 === 2, trampa: n => n % 4 === 0 },
        tresDivisors: { de: 'nombres', test: n => divisors(n).length === 3, trampa: n => quadrat(n) || primer(n) },
    };
    const MAXIM = 100;
    const serveix = (norma, figura) => !(NORMES[norma].fora || []).includes(figura);
    const compleix = (norma, qui) => NORMES[norma.id].test(typeof qui === 'number' ? qui : FIG[qui], norma.k);
    const entra = (normes, qui) => normes.every(x => compleix(x, qui));
    const poblacio = (de, normes) =>
        de === 'nombres'
            ? Array.from({ length: MAXIM }, (_, i) => i + 1)
            : Object.keys(FIGURES).filter(id => normes.every(x => serveix(x.id, id)));
    /** Un bon grup de normes: hi ha gent que entra i gent que no, i cap norma no sobra. */
    function bones(de, normes) {
        const P = poblacio(de, normes),
            si = P.filter(q => entra(normes, q)),
            mx = de === 'nombres' ? P.length * 0.72 : P.length - 4;
        return (
            si.length >= (de === 'nombres' ? 4 : 2) &&
            si.length <= mx &&
            normes.every(
                (_, i) =>
                    normes.length === 1 ||
                    P.filter(q =>
                        entra(
                            normes.filter((_, j) => j !== i),
                            q
                        )
                    ).length > si.length
            )
        );
    }
    const norma = (d, id) => (NORMES[id].ks ? { id, k: d.tria(NORMES[id].ks) } : { id });
    /** Un grup de k normes que comença per les que ja hi havia. */
    function normes(d, de, k, abans = []) {
        const ids = Object.keys(NORMES).filter(id => NORMES[id].de === de);
        for (let i = 0; i < 4000; i++) {
            const o = abans.slice();
            while (o.length < k) o.push(norma(d, d.tria(ids)));
            if (new Set(o.map(x => x.id)).size === k && bones(de, o)) return o;
        }
        return null;
    }
    /** La cua d'una nit: q visitants, tots diferents. En entren dos o tres de cada cinc, i els que no, enganyen tant com es pot. */
    function cua(d, de, N, q) {
        const P = poblacio(de, N),
            si = d.barreja(P.filter(x => entra(N, x))),
            no = d.barreja(P.filter(x => !entra(N, x))),
            /* com més normes compleix o més s'hi assembla, més enganya */
            nota = x => {
                const f = N.filter(m => !compleix(m, x));
                return (
                    3 * (N.length - f.length) +
                    (de === 'nombres' ? (f.every(m => NORMES[m.id].trampa(x, m.k)) ? 2 : 0) : FIG[x].n === 4 ? 1 : 0) +
                    d(100) / 60
                );
            },
            dolents = no
                .map(x => [nota(x), x])
                .sort((a, b) => b[0] - a[0])
                .map(x => x[1]);
        /* els casos que sorprenen (un quadrat en una nit de rectangles, el 2 entre els primers) van davant */
        const sorpren = x =>
            de === 'nombres' ? (x === 2 || x === 1 ? 1 : 0) : /quadrat|equilater|Inclinat|fletxa/.test(x) ? 1 : 0;
        si.sort((a, b) => sorpren(b) + d(100) / 70 - sorpren(a) - d(100) / 70);
        const a = Math.min(si.length, Math.max(q - no.length, Math.round(q * 0.4) + d(2)));
        return d.barreja([...si.slice(0, a), ...dolents.slice(0, q - a)]);
    }
    /** Una nit sencera. */
    const nit = (d, de, k, q, abans) => {
        const N = normes(d, de, k, abans) || normes(d, de, k);
        return { de, normes: N, cua: cua(d, de, N, q) };
    };
    /** Les cinc nits del repte del dia: cinc visitants cada nit. */
    const delDia = d => [
        nit(d, 'figures', 1, 5),
        nit(d, 'nombres', 1, 5),
        nit(d, 'figures', 2, 5),
        nit(d, 'nombres', 2, 5),
        nit(d, 'figures', 3, 5),
    ];
    return {
        FIGURES,
        FIG,
        NORMES,
        serveix,
        propietats,
        divisors,
        primer,
        quadrat,
        compleix,
        entra,
        poblacio,
        bones,
        normes,
        cua,
        nit,
        delDia,
    };
});
