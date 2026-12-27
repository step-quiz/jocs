/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/talla.js
 * ROL: Geometria de «Talla i tria»: figures sobre una quadrícula de 24 × 14, tall
 *      amb una recta, àrees i el tall exacte en una direcció donada.
 * ARQUITECTURA: Una figura és { parts: [{ p, f }], … }: p és el contorn i f, els
 *      forats. Si té dues parts separades, el tall les ha de partir totes dues.
 *      Els vèrtexs són enters i els punts clau, mig enters: amb els extrems del
 *      tall imantats als mitjos quadrets, el 50 exacte sempre s'hi pot arribar
 *      (menys a les figures irregulars).
 * DEPENDÈNCIES: cap (el dau el rep de qui la crida)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorTalla = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const AMPLE = 24,
        ALT = 14;
    const area = p => {
        let s = 0;
        for (let i = 0; i < p.length; i++) {
            const [a, b] = p[i],
                [c, d] = p[(i + 1) % p.length];
            s += a * d - b * c;
        }
        return s / 2;
    };
    /** La part del polígon p que queda a n·v ≤ c. Va bé també si p és còncau (per a les àrees i per pintar). */
    function mig(p, n, c) {
        const o = [];
        for (let i = 0; i < p.length; i++) {
            const a = p[i],
                b = p[(i + 1) % p.length],
                u = n[0] * a[0] + n[1] * a[1] - c,
                v = n[0] * b[0] + n[1] * b[1] - c;
            if (u <= 0) o.push(a);
            if ((u < 0 && v > 0) || (u > 0 && v < 0)) {
                const t = u / (u - v);
                o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
            }
        }
        return o;
    }
    const mida = q =>
        (q.p.length < 3 ? 0 : Math.abs(area(q.p))) -
        q.f.reduce((s, h) => s + (h.length < 3 ? 0 : Math.abs(area(h))), 0);
    const retalla = (q, n, c) => ({ p: mig(q.p, n, c), f: q.f.map(h => mig(h, n, c)) });
    function centre(q) {
        let s = 0,
            x = 0,
            y = 0;
        const suma = (p, sg) => {
            const k0 = Math.sign(area(p)) * sg;
            for (let i = 0; i < p.length; i++) {
                const [a, b] = p[i],
                    [c, d] = p[(i + 1) % p.length],
                    k = (a * d - b * c) * k0;
                s += k;
                x += (a + c) * k;
                y += (b + d) * k;
            }
        };
        suma(q.p, 1);
        q.f.forEach(h => h.length > 2 && suma(h, -1));
        return [x / (3 * s), y / (3 * s)];
    }
    /** Regla parell-senar, amb els forats. */
    function dins(q, [x, y]) {
        let r = false;
        for (const v of [q.p, ...q.f])
            for (let a = 0, b = v.length - 1; a < v.length; b = a++)
                if (
                    v[a][1] > y !== v[b][1] > y &&
                    x < ((v[b][0] - v[a][0]) * (y - v[a][1])) / (v[b][1] - v[a][1]) + v[a][0]
                )
                    r = !r;
        return r;
    }
    /** Un punt de dins de la cara prou lluny de les vores per escriure-hi un nombre i, si es pot, a prop del centre. */
    function lloc(q) {
        const vores = [q.p, ...q.f].filter(v => v.length > 2).flatMap(v => v.map((a, i) => [a, v[(i + 1) % v.length]])),
            c = centre(q),
            X = q.p.map(v => v[0]),
            Y = q.p.map(v => v[1]);
        /* la x compta la meitat, perquè un nombre és més ample que alt */
        const lluny = (x, y) => {
            let m = 9;
            for (const [a, b] of vores) {
                const u = [(b[0] - a[0]) / 2, b[1] - a[1]],
                    w = [(x - a[0]) / 2, y - a[1]],
                    L = u[0] * u[0] + u[1] * u[1],
                    t = L ? Math.max(0, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / L)) : 0;
                m = Math.min(m, Math.hypot(w[0] - t * u[0], w[1] - t * u[1]));
            }
            return m;
        };
        let o = c,
            nota = -1e9;
        for (let x = Math.ceil(2 * Math.min(...X)) / 2; x <= Math.max(...X); x += 0.5)
            for (let y = Math.ceil(2 * Math.min(...Y)) / 2; y <= Math.max(...Y); y += 0.5) {
                if (!dins(q, [x, y])) continue;
                const k = Math.min(1.1, lluny(x, y)) - 0.012 * Math.hypot(x - c[0], y - c[1]);
                if (k > nota) {
                    nota = k;
                    o = [x, y];
                }
            }
        return o;
    }
    /** La recta que passa per a i b, com a { n, c }: n unitari i n·v = c. */
    function recta(a, b) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-9) return null;
        const n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
        return { n, c: n[0] * a[0] + n[1] * a[1] };
    }
    /**
     * Talla la figura. trossos[k] = { cares: [{ p, f }], pc }, un a cada banda, i pcs[j] = [banda 0, banda 1] de la part j.
     * d és la desviació: quant s'allunya del 50 la part que ha quedat pitjor. null si la recta no parteix totes les parts.
     */
    function talla(fig, r) {
        if (!r) return null;
        const m = [-r.n[0], -r.n[1]],
            A = fig.parts.map(q => retalla(q, r.n, r.c)),
            B = fig.parts.map(q => retalla(q, m, -r.c)),
            T = fig.parts.map(mida),
            pcs = A.map((q, j) => [(100 * mida(q)) / T[j], (100 * mida(B[j])) / T[j]]);
        if (pcs.some(v => v[0] < 0.5 || v[1] < 0.5)) return null;
        const S = T.reduce((s, x) => s + x, 0),
            pc = k => (k ? B : A).reduce((s, q) => s + mida(q), 0) * (100 / S);
        return {
            r,
            pcs,
            trossos: [A, B].map((cares, k) => ({ cares, pc: pc(k) })),
            d: Math.max(...pcs.map(v => Math.abs(v[0] - 50))),
        };
    }
    /** La recta de direcció n que parteix la figura sencera per la meitat (bisecció: l'àrea creix amb c). */
    function exacta(fig, n) {
        const T = fig.parts.reduce((s, q) => s + mida(q), 0);
        let a = -100,
            b = 100;
        for (let i = 0; i < 60; i++) {
            const c = (a + b) / 2;
            if (fig.parts.reduce((s, q) => s + mida(retalla(q, n, c)), 0) < T / 2) a = c;
            else b = c;
        }
        return { n, c: (a + b) / 2 };
    }
    /* per sota d'això, la desviació és només l'error de l'aritmètica de coma flotant */
    const EXACTE = 1e-6;
    /** 100 punts pel tall exacte i 10 menys per cada unitat de desviació. Un tall que no és exacte mai no en fa 100. */
    const punts = d => (d < EXACTE ? 100 : Math.max(0, Math.min(99, Math.round(100 - 10 * d))));

    const rect = (x, y, w, h) => [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
    ];
    const cercle = (x, y, r) =>
        Array.from({ length: 72 }, (_, i) => [
            x + r * Math.cos((i * Math.PI) / 36),
            y + r * Math.sin((i * Math.PI) / 36),
        ]);
    const una = (p, f = []) => [{ p, f }];
    /** Centra la figura al tauler, a coordenades enteres. */
    function centra(F) {
        const V = F.parts.flatMap(q => q.p),
            X = V.map(v => v[0]),
            Y = V.map(v => v[1]);
        const dx = Math.round((AMPLE - Math.min(...X) - Math.max(...X)) / 2),
            dy = Math.round((ALT - Math.min(...Y) - Math.max(...Y)) / 2),
            m = v => [v[0] + dx, v[1] + dy];
        return {
            ...F,
            parts: F.parts.map(q => ({ p: q.p.map(m), f: q.f.map(h => h.map(m)) })),
            claus: (F.claus || []).map(m),
        };
    }
    /** Cada família torna una figura; claus són els punts per on passa el tall exacte (un si n'hi ha infinits, dos si n'hi ha un). */
    const FAMILIES = {
        paral(d) {
            const b = d.entre(7, 12),
                h = d.entre(7, 11),
                s = d.entre(2, 6) * d.tria([1, -1]);
            return {
                parts: una([
                    [0, h],
                    [b, h],
                    [b + s, 0],
                    [s, 0],
                ]),
                claus: [[(b + s) / 2, h / 2]],
            };
        },
        triangle(d) {
            for (;;) {
                const v = [
                        [0, d.entre(6, 11)],
                        [d.entre(12, 18), d.entre(5, 11)],
                        [d.entre(3, 14), 0],
                    ],
                    A = Math.abs(area(v));
                if (A < 45) continue;
                const i = d(3),
                    [a, b, c] = [v[i], v[(i + 1) % 3], v[(i + 2) % 3]];
                return { parts: una(v), claus: [a, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]] };
            }
        },
        trapezi(d) {
            const B = d.entre(13, 18),
                b = d.entre(4, 8),
                h = d.entre(7, 11),
                o = d.entre(0, B - b),
                g = d(2);
            const v = [
                [0, h],
                [B, h],
                [o + b, 0],
                [o, 0],
            ].map(([x, y]) => [x, g ? h - y : y]);
            return {
                parts: una(v),
                claus: [
                    [B / 2, g ? 0 : h],
                    [o + b / 2, g ? h : 0],
                ],
            };
        },
        /** Dos rectangles enganxats: l'un al costat de l'altre, a alçades diferents. */
        peces(d) {
            const w1 = d.entre(4, 7),
                h1 = d.entre(8, 12),
                w2 = d.entre(6, 11),
                h2 = d.entre(3, 6),
                y2 = d.tria([0, h1 - h2, d.entre(1, h1 - h2 - 1)]),
                m = d(2),
                X = x => (m ? w1 + w2 - x : x);
            const v = [
                [0, 0],
                [w1, 0],
            ];
            if (y2 > 0) v.push([w1, y2]);
            v.push([w1 + w2, y2], [w1 + w2, y2 + h2]);
            if (y2 + h2 < h1) v.push([w1, y2 + h2], [w1, h1]);
            else v.push([w1, h1]);
            v.push([0, h1]);
            const net = v.filter((p, i) => !i || p[0] !== v[i - 1][0] || p[1] !== v[i - 1][1]);
            return {
                parts: una(net.map(([x, y]) => [X(x), y])),
                claus: [
                    [X(w1 / 2), h1 / 2],
                    [X(w1 + w2 / 2), y2 + h2 / 2],
                ],
            };
        },
        forat(d) {
            const w = d.entre(13, 19),
                h = d.entre(8, 12),
                rodo = d(2),
                a = rodo ? d.entre(2, 3) : d.entre(2, 5),
                b = rodo ? a : d.entre(2, 5);
            for (;;) {
                const x = d.entre(1, w - 1 - a * (rodo ? 2 : 1)),
                    y = d.entre(1, h - 1 - b * (rodo ? 2 : 1)),
                    c = rodo ? [x + a, y + a] : [x + a / 2, y + b / 2];
                if (y + b * (rodo ? 2 : 1) > h - 1 || Math.hypot(c[0] - w / 2, c[1] - h / 2) < 2.5) continue;
                return {
                    parts: una(rect(0, 0, w, h), [rodo ? cercle(c[0], c[1], a) : rect(x, y, a, b)]),
                    claus: [[w / 2, h / 2], c],
                };
            }
        },
        /** Dos rectangles iguals desplaçats: té centre de simetria. */
        zeta(d) {
            const w = d.entre(7, 12),
                h = d.entre(4, 6),
                s = d.entre(2, w - 2),
                m = d(2),
                X = x => (m ? w + s - x : x);
            const v = [
                [0, 0],
                [w, 0],
                [w, h],
                [w + s, h],
                [w + s, 2 * h],
                [s, 2 * h],
                [s, h],
                [0, h],
            ];
            return { parts: una(v.map(([x, y]) => [X(x), y])), claus: [[(w + s) / 2, h]] };
        },
        /** Dues figures separades, cada una amb centre de simetria. Un sol tall per a totes dues. */
        dues(d) {
            const w = d.entre(5, 9),
                h = d.entre(5, 9),
                r = d.entre(2, 4),
                y1 = d.entre(0, 11 - h),
                y2 = d.entre(0, 11 - 2 * r),
                s = d.entre(2, 4),
                m = d(2),
                k = d(2) ? d.entre(1, 3) : 0,
                W = w + k + s + 2 * r,
                X = x => (m ? W - x : x);
            const A = [
                [0, y1 + h],
                [w, y1 + h],
                [w + k, y1],
                [k, y1],
            ].map(([x, y]) => [X(x), y]);
            return {
                parts: [...una(A), ...una(cercle(X(w + k + s + r), y2 + r, r))],
                claus: [
                    [X((w + k) / 2), y1 + h / 2],
                    [X(w + k + s + r), y2 + r],
                ],
            };
        },
        /** Irregular: cap drecera. */
        lliure(d) {
            for (;;) {
                const n = d.entre(5, 8),
                    v = [];
                for (let i = 0; i < n; i++) {
                    const a = (2 * Math.PI * (i + 0.15 + 0.7 * (d(1000) / 1000))) / n,
                        r = 3.4 + d(1000) / 280;
                    v.push([Math.round(11 + 1.45 * r * Math.cos(a)), Math.round(7 + 0.95 * r * Math.sin(a))]);
                }
                if (new Set(v.map(String)).size < n || !simple(v) || Math.abs(area(v)) < 50) continue;
                return { parts: una(v), claus: [] };
            }
        },
    };
    const orient = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    /** Cap costat en toca un altre que no sigui veí, i cap vèrtex és pla. */
    function simple(v) {
        const n = v.length;
        for (let i = 0; i < n; i++) {
            const a = v[i],
                b = v[(i + 1) % n];
            if (!orient(a, b, v[(i + 2) % n])) return false;
            for (let j = i + 2; j < n; j++) {
                if (!i && j === n - 1) continue;
                const c = v[j],
                    e = v[(j + 1) % n];
                if (orient(a, b, c) * orient(a, b, e) <= 0 && orient(c, e, a) * orient(c, e, b) <= 0) return false;
            }
        }
        return true;
    }
    function figura(d, familia) {
        for (;;) {
            const F = centra(FAMILIES[familia](d)),
                V = F.parts.flatMap(q => q.p);
            if (
                V.every(([x, y]) => x >= 1 && x <= AMPLE - 1 && y >= 1 && y <= ALT - 1) &&
                F.parts.reduce((t, q) => t + mida(q), 0) >= 45
            )
                return { ...F, familia };
        }
    }
    /** Les cinc figures del repte del dia, de més senzilla a més enrevessada. */
    const delDia = d => [
        figura(d, 'paral'),
        figura(d, d.tria(['triangle', 'trapezi'])),
        figura(d, 'peces'),
        figura(d, d.tria(['forat', 'zeta'])),
        figura(d, 'dues'),
    ];
    return {
        AMPLE,
        ALT,
        FAMILIES: Object.keys(FAMILIES),
        area,
        mida,
        mig,
        retalla,
        centre,
        dins,
        lloc,
        recta,
        talla,
        exacta,
        EXACTE,
        punts,
        figura,
        delDia,
        simple,
    };
});
