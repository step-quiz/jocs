/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/rajoles.js
 * ROL: Tauler de 8 × 8 de «Rajoles». Et toca un nombre, tries un rectangle amb
 *      aquella àrea i el poses. Les files i les columnes plenes desapareixen.
 * ARQUITECTURA: El tauler és una matriu de null o { n, id }. Cap funció no el
 *      modifica. Els nombres són els que caben en un tauler de 8 × 8 fins al 16
 *      (l'11 i el 13 no hi caben).
 *      Simulat amb 20 nombres: jugant a l'atzar surten uns 90 punts; fent sempre el
 *      rectangle més quadrat, uns 200; vigilant com queda el tauler, uns 440.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.MotorRajoles = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const B = 8,
        NOMBRES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16],
        DIA = 20;
    const buit = () => Array.from({ length: B }, () => Array(B).fill(null));
    const cap = (t, r) => {
        for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (t[r.y + j][r.x + i]) return false;
        return true;
    };
    /** Tots els llocs on hi cap un rectangle d'àrea n. */
    function llocs(t, n) {
        const o = [];
        for (let h = 1; h <= B; h++) {
            const w = n / h;
            if (!Number.isInteger(w) || w > B) continue;
            for (let y = 0; y + h <= B; y++)
                for (let x = 0; x + w <= B; x++) if (cap(t, { x, y, w, h })) o.push({ x, y, w, h });
        }
        return o;
    }
    /** Hi posa la rajola. Torna el tauler abans i després de treure les línies plenes, quines són, i els punts. */
    function posa(t, r, n, id) {
        const ple = t.map(f => f.slice());
        for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) ple[r.y + j][r.x + i] = { n, id };
        const files = [],
            cols = [];
        for (let k = 0; k < B; k++) {
            if (ple[k].every(Boolean)) files.push(k);
            if (ple.every(f => f[k])) cols.push(k);
        }
        const net = ple.map((f, y) => f.map((c, x) => (files.includes(y) || cols.includes(x) ? null : c))),
            k = files.length + cols.length;
        return { ple, net, files, cols, linies: k, punts: n + punts(k) };
    }
    /** Una línia, 10 punts; dues de cop, 30; tres, 60: 10 · (1 + 2 + … + k). */
    const punts = k => 5 * k * (k + 1);
    return { B, NOMBRES, DIA, buit, cap, llocs, posa, punts };
});
