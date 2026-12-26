/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/rajoles.js
 * ROL: Pantalla de «Rajoles». Es dibuixa un rectangle arrossegant el dit; si fa
 *      l'àrea que toca i hi cap, es posa.
 * DEPENDÈNCIES: Jocs, MotorRajoles, Textos
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorRajoles,
        T = Textos.rajoles,
        B = M.B;
    const primer = n => [2, 3, 5, 7].includes(n);
    const classe = n =>
        primer(n)
            ? 't-primer'
            : [4, 9, 16].includes(n)
              ? 't-quadrat'
              : n % 2
                ? 't-senar'
                : ['t-a', 't-b', 't-c'][(n / 2) % 3];
    const COLOR = {
        't-primer': '#ff6f9c',
        't-quadrat': '#ffd23f',
        't-senar': '#7cc6ff',
        't-a': '#ff9f45',
        't-b': '#6fe0b5',
        't-c': '#c3abff',
    };
    let E, d, mode, t, peces, cua, posades, punts, torn, a, b, fase, buida;

    const equips = () => (mode === '2' ? 2 : mode === '3' ? 3 : 1);
    const ara = () => cua[0];
    function marcador() {
        if (mode === 'dia') J.marcaDia(T.rajola(Math.min(posades + 1, M.DIA), M.DIA), punts[0]);
        else if (mode === 'lliure') J.solitari(punts[0], 'rajoles');
        else J.equips(punts, fase === 'fi' ? -1 : torn);
    }
    function omple() {
        while (cua.length < 2) cua.push(d.tria(M.NOMBRES));
    }
    function demana(text) {
        fase = 'juga';
        marcador();
        const ultima = mode === 'dia' && posades === M.DIA - 1;
        J.accions(
            J.el(
                'div',
                { class: 'toca' },
                J.el('span', {}, equips() > 1 ? T.tocaEquip(J.EQUIPS[torn].nom) : T.toca),
                J.el('b', { class: classe(ara()) }, String(ara())),
                ultima ? null : J.el('span', {}, T.despres(cua[1]))
            )
        );
        J.diu(text || (posades ? ' ' : T.inici(ara()) + ' ' + T.regla));
    }
    function comenca() {
        J.nouRecord('rajoles');
        t = M.buit();
        peces = new Map();
        cua = [];
        omple();
        posades = torn = 0;
        punts = Array(equips()).fill(0);
        a = b = buida = null;
        demana();
        E.dibuixa();
    }
    const rect = () => ({
        x: Math.min(a[0], b[0]),
        y: Math.min(a[1], b[1]),
        w: Math.abs(a[0] - b[0]) + 1,
        h: Math.abs(a[1] - b[1]) + 1,
    });
    function deixa() {
        const r = rect(),
            n = ara(),
            s = r.w * r.h;
        a = b = null;
        if (!M.cap(t, r)) J.diu(T.ocupat);
        else if (s !== n) J.diu(T.mida(r.w, r.h, s, n));
        else return posa(r);
        E.dibuixa();
    }
    function posa(r) {
        const n = ara(),
            id = ++posades,
            q = M.posa(t, r, n, id);
        peces.set(id, { ...r, n, sencera: true });
        t = q.ple;
        punts[torn] += q.punts;
        cua.shift();
        omple();
        const G = geo();
        E.calla();
        E.vola(
            '+' + q.punts,
            G.x0 + (r.x + r.w / 2) * G.c,
            G.y0 + (r.y + r.h / 2) * G.c - G.c * 0.45,
            '#fff',
            '#0a211d',
            q.linies ? 40 : 28
        );
        const segueix = () => {
            torn = (torn + 1) % equips();
            const cap = M.llocs(t, ara()).length;
            if (mode === 'dia' && posades === M.DIA) return acaba(T.totes(M.DIA));
            if (!cap) return acaba(T.noHiCap(ara()) + (equips() > 1 ? '' : ' ' + T.posades(posades)));
            demana(q.linies > 1 ? T.linies(q.linies, M.punts(q.linies)) : q.linies ? T.linia : '');
            E.dibuixa();
        };
        if (!q.linies) return segueix();
        fase = 'buida';
        E.corre(
            340,
            k => (buida = { files: q.files, cols: q.cols, k }),
            () => {
                t = q.net;
                for (const f of q.ple)
                    for (const c of f)
                        if (c)
                            peces.get(c.id).sencera =
                                peces.get(c.id).sencera && q.net.flat().filter(z => z && z.id === c.id).length === c.n;
                buida = null;
                segueix();
            }
        );
    }
    function acaba(text) {
        fase = 'fi';
        J.diu(
            text +
                ' ' +
                (mode === 'dia'
                    ? J.acabaDia('rajoles', punts[0])
                    : mode === 'lliure'
                      ? T.total(J.num(punts[0])) + J.record(punts[0])
                      : J.resultat(punts))
        );
        marcador();
        J.accions(mode === 'dia' ? J.surtDia('rajoles') : J.boto(Textos.comu.altra, comenca, { class: 'ple' }));
        E.dibuixa();
    }
    const geo = () => {
        const c = Math.floor(Math.min(E.W - 24, E.H - 12) / B);
        return { c, x0: (E.W - c * B) / 2, y0: (E.H - c * B) / 2 };
    };
    const cel = (x, y, talla) => {
        const { c, x0, y0 } = geo(),
            i = Math.floor((x - x0) / c),
            j = Math.floor((y - y0) / c);
        if (!talla && (i < 0 || j < 0 || i >= B || j >= B)) return null;
        return [Math.max(0, Math.min(B - 1, i)), Math.max(0, Math.min(B - 1, j))];
    };
    function pinta(g) {
        const { c, x0, y0 } = geo();
        for (let y = 0; y < B; y++)
            for (let x = 0; x < B; x++) {
                const q = t[y][x],
                    X = x0 + x * c,
                    Y = y0 + y * c;
                g.fillStyle = '#1e4f46';
                J.rodo(g, X + 1.5, Y + 1.5, c - 3, c - 3, c * 0.13);
                g.fill();
                if (!q) continue;
                const buit = buida && (buida.files.includes(y) || buida.cols.includes(x)),
                    k = buit ? 1 - buida.k : 1,
                    vei = (dx, dy) => (t[y + dy] && t[y + dy][x + dx] && t[y + dy][x + dx].id === q.id ? 0 : 1.5);
                g.globalAlpha = k;
                g.fillStyle = buit ? '#fff' : COLOR[classe(q.n)];
                const l = vei(-1, 0),
                    r = vei(1, 0),
                    u = vei(0, -1),
                    v = vei(0, 1);
                g.fillRect(X + l, Y + u, c - l - r + (r ? 0 : 0.6), c - u - v + (v ? 0 : 0.6));
                g.globalAlpha = 1;
            }
        const vist = new Set();
        for (const f of t)
            for (const q of f) {
                if (!q || vist.has(q.id)) continue;
                vist.add(q.id);
                const p = peces.get(q.id);
                if (!p.sencera || buida) continue;
                J.lletra(g, Math.max(15, c * 0.5), 800);
                g.fillStyle = '#12241f';
                g.fillText(q.n, x0 + (p.x + p.w / 2) * c, y0 + (p.y + p.h / 2) * c + 1);
            }
        if (a && b) {
            const r = rect(),
                lliure = M.cap(t, r),
                s = r.w * r.h,
                ok = lliure && s === ara(),
                mal = !lliure || s > ara();
            g.fillStyle = ok ? '#fff' : mal ? 'rgba(255,104,88,.72)' : 'rgba(255,255,255,.42)';
            J.rodo(g, x0 + r.x * c + 1, y0 + r.y * c + 1, r.w * c - 2, r.h * c - 2, c * 0.13);
            g.fill();
            /* la mida, sobre el rectangle: el dit no la tapa */
            const text = `${r.w} × ${r.h}`,
                m = Math.max(17, Math.min(26, c * 0.46));
            J.lletra(g, m, 800);
            const w = g.measureText(text).width + 22,
                X = Math.max(4 + w / 2, Math.min(E.W - 4 - w / 2, x0 + (r.x + r.w / 2) * c)),
                Y = Math.max(m, y0 + r.y * c - m * 0.95);
            g.fillStyle = '#0a211d';
            J.rodo(g, X - w / 2, Y - m * 0.85, w, m * 1.7, 8);
            g.fill();
            g.fillStyle = '#fff';
            g.fillText(text, X, Y + 1);
        }
    }
    function munta(m) {
        mode = m;
        d = m === 'dia' ? J.dauDia('rajoles') : Base.dau(J.llavor());
        E = J.escena({
            etiqueta: T.escena,
            pinta: g => t && pinta(g),
            baixa(x, y) {
                if (fase !== 'juga') return;
                a = b = cel(x, y);
                E.dibuixa();
            },
            mou(x, y, dins) {
                if (!dins || !a) return;
                const q = cel(x, y, true);
                if (q[0] !== b[0] || q[1] !== b[1]) {
                    b = q;
                    E.dibuixa();
                }
            },
            puja() {
                if (a && fase === 'juga') deixa();
            },
            fora() {
                a = b = null;
                E.dibuixa();
            },
        });
        comenca();
    }
    function portada(g, W, H, L) {
        const c = Math.min(W / 9.2, L / 6.7),
            x0 = W / 2 - 4 * c,
            y0 = L / 2 - 3 * c;
        for (const [x, y, w, h, n] of [
            [0, 0, 4, 3, 12],
            [4, 0, 1, 5, 5],
            [5, 0, 3, 3, 9],
            [0, 3, 4, 2, 8],
            [5, 3, 3, 2, 6],
            [0, 5, 7, 1, 7],
        ]) {
            g.fillStyle = COLOR[classe(n)];
            J.rodo(g, x0 + x * c + 2, y0 + y * c + 2, w * c - 4, h * c - 4, c * 0.14);
            g.fill();
            J.lletra(g, c * 0.62, 800);
            g.fillStyle = '#12241f';
            g.fillText(n, x0 + (x + w / 2) * c, y0 + (y + h / 2) * c + 1);
        }
        g.fillStyle = '#1e4f46';
        J.rodo(g, x0 + 7 * c + 2, y0 + 5 * c + 2, c - 4, c - 4, c * 0.14);
        g.fill();
    }
    J.afegeix({
        id: 'rajoles',
        modes: ['lliure', 'dia', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({ mode, fase, ara: ara(), posades, punts, torn, t: t.map(f => f.map(q => (q ? 1 : 0))) }),
            geo: () => geo(),
            llocs: () => M.llocs(t, ara()),
        },
    });
})();
