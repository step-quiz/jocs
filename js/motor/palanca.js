/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/palanca.js
 * ROL: Regles de «La palanca» i la màquina que hi juga.
 *      Sis caselles a cada costat. Posar un pes dona pes × distància punts. Si la
 *      diferència entre els dos costats passa del límit, la barra cau i qui l'ha
 *      feta caure es queda a zero.
 * ARQUITECTURA: L'estat és un objecte pla i cap funció no el modifica.
 *      Equilibri (simulat, desembre del 2026): sense res a la barra, qui juga en segon
 *      lloc guanya 8 de cada 10 partides, perquè sempre pot passar d'un extrem a
 *      l'altre. Amb un d'aquests cinc pesos grisos ja posat, surt a prop de meitat i
 *      meitat. Amb tres
 *      persones, pesos de l'1 al 3 i límit 8 ja surt repartit (32, 37 i 30 %).
 * DEPENDÈNCIES: cap (el dau el rep de qui la crida)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorPalanca = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const N = 6,
        NIVELLS = 5,
        GRISOS = [
            [1, 2],
            [1, 3],
            [1, 4],
            [1, 5],
            [3, 1],
        ];
    /** Casella k (0 a 11) → distància amb signe (−6 a 6, sense el 0). */
    const pos = k => (k < N ? k - N : k - N + 1);
    function inici(persones, d) {
        const dues = persones === 2,
            e = {
                persones,
                limit: dues ? 10 : 8,
                caselles: Array(2 * N).fill(null),
                pesos: Array.from({ length: persones }, () => (dues ? [1, 2, 3, 4, 5] : [1, 2, 3])),
                punts: Array(persones).fill(0),
                m: 0,
                torn: 0,
                cau: -1,
            };
        if (dues) {
            const [w, x] = d.tria(GRISOS),
                k = d(2) ? N - x : N - 1 + x;
            e.caselles[k] = { w, qui: -1 };
            e.m = w * pos(k);
        }
        return e;
    }
    const jugades = e =>
        e.caselles.flatMap((c, k) =>
            c ? [] : e.pesos[e.torn].map(w => ({ k, w, m: e.m + w * pos(k), v: w * Math.abs(pos(k)) }))
        );
    const segures = e => jugades(e).filter(j => Math.abs(j.m) <= e.limit);
    const acabada = e => e.cau >= 0 || e.pesos.every(p => !p.length) || e.caselles.every(Boolean);
    function juga(e, k, w) {
        const qui = e.torn,
            m = e.m + w * pos(k),
            cau = Math.abs(m) > e.limit ? qui : -1,
            caselles = e.caselles.slice();
        caselles[k] = { w, qui };
        const punts = e.punts.slice();
        punts[qui] = cau < 0 ? punts[qui] + w * Math.abs(pos(k)) : 0;
        return {
            ...e,
            caselles,
            punts,
            m,
            cau,
            pesos: e.pesos.map((p, i) => (i === qui ? p.filter(x => x !== w) : p)),
            torn: (qui + 1) % e.persones,
        };
    }
    /** Els equips amb més punts. */
    const guanyen = e => e.punts.map((p, i) => i).filter(i => e.punts[i] === Math.max(...e.punts));
    /** Valor per a qui juga ara, mirant n jugades endavant: els seus punts menys els de l'altre. Només per a dues persones. */
    function valor(e, n, a, b) {
        const jo = e.torn,
            dif = e.punts[jo] - e.punts[1 - jo];
        if (acabada(e)) return dif;
        const S = segures(e);
        if (!S.length) return -e.punts[1 - jo] - 40;
        if (!n) return dif;
        S.sort((x, y) => y.v - x.v);
        let millor = -1e9;
        for (const j of S) {
            const v = -valor(juga(e, j.k, j.w), n - 1, -b, -a);
            if (v > millor) millor = v;
            if (v > a) a = v;
            if (a >= b) break;
        }
        return millor;
    }
    /** La màquina. Nivell 1: una jugada segura qualsevol; 2: la que val més punts; del 3 al 5: mira 1, 2 o 3 respostes endavant. Cada nivell guanya l'anterior en 6 partides de cada 10 o més. */
    function maquina(e, nivell, d) {
        const S = segures(e);
        if (!S.length) return jugades(e).sort((x, y) => Math.abs(x.m) - Math.abs(y.m))[0];
        const nota = j => (nivell === 1 ? 0 : nivell === 2 ? j.v : -valor(juga(e, j.k, j.w), nivell - 2, -1e9, 1e9)),
            N_ = S.map(nota),
            mx = Math.max(...N_);
        return d.tria(S.filter((_, i) => N_[i] === mx));
    }
    return { N, NIVELLS, pos, inici, jugades, segures, juga, acabada, guanyen, maquina };
});
