/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/forat.js
 * ROL: Peces de cubs, girs de 90° al voltant dels tres eixos i siluetes.
 * ARQUITECTURA: Una peça és una llista de cubs [x, y, z] mesurats en mitjos cubs
 *      des del centre de la seva capsa: així tot són enters i un gir no la mou de
 *      lloc. La paret és perpendicular a l'eix z: la silueta és la projecció (x, y).
 *      El cub té 24 posicions i amb 3 girs s'arriba a qualsevol; per això cap
 *      paret no en demana més de 3.
 * DEPENDÈNCIES: cap (el dau el rep de qui la crida)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorForat = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /* Tetracubs que no són una barra ni un quadrat, pentacubs que no són plans i alguns hexacubs: xyz de cada cub */
    const PECES = {
        4: '000001002010 000001002011 000001010100 000001010101 000001010110 000001011012',
        5: '000001002010100 000001002010101 000001002010102 000001002010110 000001002011100 000001002011101 000001002011111 000001002012100 000001002012112 000001010011100 000001010101102 000001010101110 000001010110120 000001011012101 000001011101102 000001011111112 000001101111112',
        6: '000001002012100110 000001002010110111 000001010110111121 000001002011101121 000001011012112122 000001002010100200',
    };
    const llegeix = t => {
        const c = t.match(/.../g).map(x => [+x[0], +x[1], +x[2]]),
            q = [0, 1, 2].map(i => Math.min(...c.map(p => p[i])) + Math.max(...c.map(p => p[i])));
        return c.map(p => p.map((v, i) => 2 * v - q[i]));
    };
    const LLISTES = Object.fromEntries(Object.entries(PECES).map(([n, t]) => [n, t.split(' ').map(llegeix)]));
    /** Gir de 90° al voltant de l'eix e (0 x, 1 y, 2 z). s = 1: antihorari vist des de la punta positiva de l'eix. */
    const GIRS = [
        [p => [p[0], -p[2], p[1]], p => [p[2], p[1], -p[0]], p => [-p[1], p[0], p[2]]],
        [p => [p[0], p[2], -p[1]], p => [-p[2], p[1], p[0]], p => [p[1], -p[0], p[2]]],
    ];
    const gira = (c, e, s) => c.map(GIRS[s > 0 ? 0 : 1][e]);
    const clau = c =>
        c
            .map(p => p.join())
            .sort()
            .join(';');
    const silueta = c => [...new Set(c.map(p => p[0] + ',' + p[1]))].sort();
    const passa = (c, forat) => silueta(c).join(' ') === forat.join(' ');
    /** Des d'una posició, el mínim de girs fins a cada silueta i un camí: Map silueta → { n, cami }. */
    function mapa(c0) {
        const vist = new Set([clau(c0)]),
            M = new Map([[silueta(c0).join(' '), { n: 0, cami: [] }]]);
        let capa = [{ c: c0, cami: [] }];
        for (let n = 1; capa.length; n++) {
            const nova = [];
            for (const { c, cami } of capa)
                for (let e = 0; e < 3; e++)
                    for (const s of [1, -1]) {
                        const q = gira(c, e, s),
                            k = clau(q);
                        if (vist.has(k)) continue;
                        vist.add(k);
                        const seg = { c: q, cami: [...cami, [e, s]] },
                            t = silueta(q).join(' ');
                        nova.push(seg);
                        if (!M.has(t)) M.set(t, { n, cami: seg.cami });
                    }
            capa = nova;
        }
        return M;
    }
    /** Una paret: peça amb el nombre de cubs donat i un forat que demana exactament «girs» girs. */
    function paret(d, cubs, girs) {
        for (;;) {
            let c = d.tria(LLISTES[cubs]);
            for (let i = d(8); i >= 0; i--) c = gira(c, d(3), 1);
            const o = [...mapa(c)].filter(([, v]) => v.n === girs);
            if (o.length) return { peca: c, forat: d.tria(o)[0].split(' '), girs, marge: 2 };
        }
    }
    /** Les cinc parets del dia: [cubs, girs]. */
    const DIA = [
        [4, 1],
        [4, 2],
        [5, 2],
        [5, 2],
        [5, 3],
    ];
    const delDia = d => DIA.map(([c, g]) => paret(d, c, g));
    /** Paret i-èsima d'una partida lliure (des de 0). marge: girs de més que es poden fer abans que arribi la paret. */
    const lliure = (d, i) => ({
        ...paret(d, i < 3 ? 4 : i < 8 ? 5 : 6, i === 0 ? 1 : i < 5 ? 2 : 2 + d(2)),
        marge: i < 5 ? 2 : i < 10 ? 1 : 0,
    });
    /** 100 punts si la fas amb els girs justos i 25 menys per cada gir de més. */
    const punts = (fets, girs) => Math.max(25, 100 - 25 * (fets - girs));
    return { LLISTES, gira, silueta, passa, mapa, paret, delDia, lliure, punts };
});
