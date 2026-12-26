/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/motor/base.js
 * ROL: Atzar amb llavor i data d'avui. El repte del dia surt de la data: tothom
 *      té el mateix i no cal cap servidor.
 * ARQUITECTURA: Script clàssic, global «Base»; també es carrega des de Node.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Base = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /** FNV-1a de 32 bits: d'un text, un nombre. */
    function resum(text) {
        let h = 0x811c9dc5;
        for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
        return h || 1;
    }
    /** Generador xorshift32. d(n) és un enter de 0 a n − 1. */
    function dau(llavor) {
        let a = typeof llavor === 'number' ? llavor >>> 0 || 1 : resum(llavor);
        const seg = () => {
            a ^= a << 13;
            a >>>= 0;
            a ^= a >>> 17;
            a ^= a << 5;
            return (a >>>= 0);
        };
        for (let i = 0; i < 8; i++) seg();
        const d = n => Math.floor((seg() / 4294967296) * n);
        d.entre = (x, y) => x + d(y - x + 1);
        d.tria = v => v[d(v.length)];
        d.barreja = v => {
            const o = v.slice();
            for (let i = o.length - 1; i > 0; i--) {
                const j = d(i + 1);
                [o[i], o[j]] = [o[j], o[i]];
            }
            return o;
        };
        return d;
    }
    /** La data local, «2026-12-26». */
    function avui(t = new Date()) {
        const z = n => String(n).padStart(2, '0');
        return `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`;
    }
    return { resum, dau, avui };
});
