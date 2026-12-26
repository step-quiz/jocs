/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/forat.js
 * ROL: Pantalla d'«El forat». La paret només avança quan es gira la peça. En equip,
 *      cadascú mana sobre un eix.
 * ARQUITECTURA: Projecció ortogonal obliqua feta a mà: les cares de fora de la peça
 *      s'ordenen per profunditat i la paret (el pla z = D) les separa en dos grups,
 *      les de darrere i les de davant.
 * DEPENDÈNCIES: Jocs, MotorForat, Textos
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorForat,
        T = Textos.forat;
    const COLOR = ['#c51f2d', '#0a7a46', '#2350bd'];
    let E, d, mode, p, c, fets, tots, fase, gir, va, sobren, i, parets, punts;

    const equip = () => mode === '2' || mode === '3';
    /** La fletxa dels botons: s = 1, antihorària. */
    const fletxa = s =>
        J.svg(
            'svg',
            {
                'viewBox': '0 0 24 24',
                'aria-hidden': 'true',
                'fill': 'none',
                'stroke': 'currentColor',
                'stroke-width': 2.6,
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
            },
            J.svg('path', {
                d: 'M5.2 9.2A7.6 7.6 0 1 1 4.6 14.6M4.4 4.2V9.6H9.8',
                transform: s > 0 ? null : 'matrix(-1 0 0 1 24 0)',
            })
        );
    function marcador() {
        if (mode === 'dia') J.marcaDia(T.paret(Math.min(i + 1, parets.length), parets.length), punts);
        else J.solitari(punts, 'forat' + mode);
    }
    function nova() {
        p = mode === 'dia' ? parets[i] : M.lliure(d, i);
        torna();
    }
    function torna() {
        c = p.peca;
        fets = 0;
        tots = p.girs + p.marge;
        va = 0;
        E.calla();
        gir = sobren = null;
        fase = 'juga';
        J.diu(
            [i === 0 && T.inici, p.marge ? T.val(p.girs) : T.valJust(p.girs), i === 0 && equip() && T.equip]
                .filter(Boolean)
                .join(' ')
        );
        marcador();
        botons();
        E.dibuixa();
    }
    function botons() {
        if (fase === 'juga') {
            const de = e => (!equip() ? null : mode === '3' || e < 2 ? Textos.comu.persona(e + 1) : T.totes);
            J.accions(
                T.eixos.map((nom, e) =>
                    J.el(
                        'div',
                        { 'class': 'eix e' + e, 'role': 'group', 'aria-label': T.eix(nom) },
                        J.boto(fletxa(1), () => gira(e, 1), { 'aria-label': T.gira(nom) }),
                        J.el('span', {}, nom, de(e) && J.el('small', {}, de(e))),
                        J.boto(fletxa(-1), () => gira(e, -1), { 'aria-label': T.giraReves(nom) })
                    )
                ),
                J.boto(T.ve, arriba, { class: 'ple' })
            );
        } else if (fase === 'passa' || fase === 'xoca')
            J.accions(
                mode === 'dia' && i + 1 === parets.length
                    ? J.surtDia('forat')
                    : mode === 'dia' || fase === 'passa'
                      ? J.boto(T.seguent, () => (i++, nova()), { class: 'ple' })
                      : J.boto(Textos.comu.altra, () => munta(mode), { class: 'ple' })
            );
        else J.accions();
    }
    function gira(e, s) {
        if (fase !== 'juga' || gir) return;
        gir = { e, s, t: 0 };
        const v0 = va;
        E.corre(
            340,
            t => {
                gir.t = J.suau(t);
                va = v0 + gir.t;
            },
            () => {
                c = M.gira(c, e, s);
                gir = null;
                fets++;
                va = fets;
                E.dibuixa();
                const q = tots - fets;
                if (!q) arriba();
                else J.diu(T.queden(q));
            }
        );
    }
    function arriba() {
        if (fase !== 'juga' || gir) return;
        fase = 've';
        J.accions();
        J.diu(' ');
        const t = [],
            be = M.passa(c, p.forat),
            v0 = va,
            fi = tots + (be ? 2.15 : 0.9);
        E.corre(
            be ? 900 : 520,
            x => (va = v0 + (fi - v0) * (be ? J.suau(x) : x * x)),
            () => {
                if (be) {
                    const x = M.punts(fets, p.girs);
                    punts += x;
                    fase = 'passa';
                    E.vola('+' + x, E.W * 0.42, E.H * 0.34, '#fff', '#17202e', 42);
                    t.push(x === 100 ? T.just : T.passa(x, fets - p.girs));
                } else {
                    fase = 'xoca';
                    const s = M.silueta(c);
                    sobren = s.filter(q => !p.forat.includes(q));
                    t.push(T.xoca(sobren.length));
                    if (mode !== 'dia') t.push(T.total(J.num(punts)) + J.record(punts));
                }
                if (mode === 'dia' && i + 1 === parets.length) t.push(J.acabaDia('forat', punts));
                J.diu(t.join(' '));
                marcador();
                botons();
                E.dibuixa();
            }
        );
    }

    /* ---- Dibuix ---- */
    const A = -0.66,
        B = 0.36,
        ca = Math.cos(A),
        sa = Math.sin(A),
        cb = Math.cos(B),
        sb = Math.sin(B);
    const fons = (x, y, z) => y * sb + (-x * sa + z * ca) * cb;
    const camera = (s, ox, oy) => (x, y, z) => [
        ox + s * (x * ca + z * sa),
        oy - s * (y * cb - (-x * sa + z * ca) * sb),
    ];
    /** Les cares visibles de la peça, ja girades, de la més llunyana a la més propera. */
    function cares(peca, g) {
        const cub = peca.map(q => q.map(v => v / 2)),
            dins = new Set(cub.map(q => q.join())),
            o = [];
        let rot = q => q;
        if (g) {
            const a = (g.t * g.s * Math.PI) / 2,
                k = Math.cos(a),
                q = Math.sin(a);
            rot =
                g.e === 0
                    ? v => [v[0], v[1] * k - v[2] * q, v[1] * q + v[2] * k]
                    : g.e === 1
                      ? v => [v[0] * k + v[2] * q, v[1], -v[0] * q + v[2] * k]
                      : v => [v[0] * k - v[1] * q, v[0] * q + v[1] * k, v[2]];
        }
        for (const q of cub)
            for (let e = 0; e < 3; e++)
                for (const s of [1, -1]) {
                    const n = [0, 0, 0];
                    n[e] = s;
                    if (dins.has(q.map((v, j) => v + n[j]).join())) continue;
                    const u = (e + 1) % 3,
                        w = (e + 2) % 3,
                        v = [
                            [1, 1],
                            [1, -1],
                            [-1, -1],
                            [-1, 1],
                        ].map(([a, b]) => {
                            const r = q.map((x, j) => x + n[j] / 2);
                            r[u] += a / 2;
                            r[w] += b / 2;
                            return rot(r);
                        }),
                        m = rot(n);
                    if (fons(...m) <= 1e-6) continue;
                    o.push({
                        v,
                        f: v.reduce((t, r) => t + fons(...r), 0),
                        z: v.reduce((t, r) => t + r[2], 0) / 4,
                        l: 0.6 + 0.4 * Math.max(0, m[1]) + 0.24 * Math.max(0, m[2]),
                    });
                }
        return o.sort((a, b) => a.f - b.f);
    }
    function pintaCares(g, pj, L, s) {
        for (const f of L) {
            J.poli(
                g,
                f.v.map(q => pj(...q))
            );
            const l = Math.min(1, f.l);
            g.fillStyle = `rgb(${[255, 186, 20].map(x => Math.round(x * l)).join()})`;
            g.fill();
            g.strokeStyle = '#573800';
            g.lineWidth = Math.max(1, s * 0.05);
            g.lineJoin = 'round';
            g.stroke();
        }
    }
    function paret(g, pj, D, forat, X, Y) {
        const gr = 0.55,
            Q = forat.map(t => t.split(',').map(v => v / 2)),
            hi = new Set(Q.map(q => q.join())),
            quad = v =>
                J.poli(
                    g,
                    v.map(q => pj(...q))
                ),
            vores = [];
        /* contorn del forat: els costats de cada quadre que no toquen cap altre quadre, encadenats */
        for (const [x, y] of Q)
            for (const [dx, dy] of [
                [1, 0],
                [0, 1],
                [-1, 0],
                [0, -1],
            ])
                if (!hi.has([x + dx, y + dy].join()))
                    vores.push({
                        a: [x + dx / 2 + dy / 2, y + dy / 2 - dx / 2],
                        b: [x + dx / 2 - dy / 2, y + dy / 2 + dx / 2],
                        n: [-dx, -dy, 0],
                    });
        for (const v of vores)
            if (fons(...v.n) > 0) {
                quad([
                    [...v.a, D],
                    [...v.b, D],
                    [...v.b, D - gr],
                    [...v.a, D - gr],
                ]);
                g.fillStyle = g.strokeStyle = v.n[1] ? '#6d7a90' : '#465068';
                g.fill();
                g.lineWidth = 1;
                g.stroke();
            }
        quad([
            [X, -Y, D],
            [X, -Y, D - gr],
            [X, Y, D - gr],
            [X, Y, D],
        ]);
        g.fillStyle = '#39425a';
        g.fill();
        quad([
            [-X, Y, D],
            [X, Y, D],
            [X, Y, D - gr],
            [-X, Y, D - gr],
        ]);
        g.fillStyle = '#5a6681';
        g.fill();
        g.beginPath();
        const anell = v => {
            v.forEach((q, k) => {
                const [a, b] = pj(q[0], q[1], D);
                k ? g.lineTo(a, b) : g.moveTo(a, b);
            });
            g.closePath();
        };
        anell([
            [-X, -Y],
            [X, -Y],
            [X, Y],
            [-X, Y],
        ]);
        const pend = vores.slice();
        while (pend.length) {
            const l = [pend.shift()];
            for (;;) {
                const f = l[l.length - 1].b,
                    k = pend.findIndex(v => v.a[0] === f[0] && v.a[1] === f[1]);
                if (k < 0) break;
                l.push(pend.splice(k, 1)[0]);
            }
            anell(l.map(v => v.a));
        }
        g.fillStyle = '#232a3b';
        g.fill('evenodd');
    }
    function pinta(g, W, H) {
        const PAS = 1.45,
            z0 = -3.2,
            passos = tots,
            D = z0 - (passos - va) * PAS,
            dreta = 2.5 - sa * (PAS * passos - z0),
            s = Math.min(W / (dreta + 5), H / (passos > 4 ? 10 : 8.9)),
            ox = (W - (dreta - 4) * s) / 2,
            oy = H * 0.66,
            pj = camera(s, ox, oy),
            terra = -2.9;
        /* terra: una ratlla per cada gir que queda */
        for (let k = 0; k <= passos; k++) {
            const z = z0 - k * PAS;
            g.strokeStyle = k >= passos - va - 0.01 ? 'rgba(23,32,46,.18)' : '#17202e';
            g.lineWidth = Math.max(2, s * 0.06);
            g.beginPath();
            g.moveTo(...pj(-2.7, terra, z));
            g.lineTo(...pj(2.7, terra, z));
            g.stroke();
        }
        const F = cares(c, gir),
            h = [0, 1, 2].map(e => Math.max(...c.map(q => Math.abs(q[e]))) / 2 + 0.55),
            barra = (a, b, col, w) => {
                g.strokeStyle = col;
                g.lineWidth = w;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(...pj(...a));
                g.lineTo(...pj(...b));
                g.stroke();
            },
            punt = (e, v) => [0, 1, 2].map(k => (k === e ? v : 0)),
            gruix = Math.max(3, s * 0.14);
        const viu = fase === 'juga';
        pintaCares(
            g,
            pj,
            F.filter(f => f.z < D),
            s
        );
        paret(g, pj, D, p.forat, 2.8, 2.8);
        if (sobren)
            for (const t of sobren) {
                const [x, y] = t.split(',').map(v => v / 2);
                J.poli(
                    g,
                    [
                        [x - 0.5, y - 0.5, D],
                        [x + 0.5, y - 0.5, D],
                        [x + 0.5, y + 0.5, D],
                        [x - 0.5, y + 0.5, D],
                    ].map(q => pj(...q))
                );
                g.fillStyle = '#ff5747';
                g.fill();
            }
        if (viu) COLOR.forEach((col, e) => barra(punt(e, -h[e] - 0.75), punt(e, h[e] + 1.15), col, gruix));
        pintaCares(
            g,
            pj,
            F.filter(f => f.z >= D),
            s
        );
        if (viu)
            COLOR.forEach((col, e) => {
                /* la meitat de l'eix que surt cap a la càmera, la bola de la punta i la fletxa del gir ↺ */
                barra(punt(e, h[e]), punt(e, h[e] + 1.15), col, gruix);
                g.fillStyle = col;
                g.beginPath();
                g.arc(...pj(...punt(e, h[e] + 1.15)), Math.max(5, s * 0.2), 0, 7);
                g.fill();
                const R = 0.5,
                    u = (e + 1) % 3,
                    w = (e + 2) % 3,
                    q = a => {
                        const v = punt(e, h[e] + 0.6);
                        v[u] = R * Math.cos(a);
                        v[w] = R * Math.sin(a);
                        return pj(...v);
                    };
                g.lineWidth = Math.max(2, s * 0.075);
                g.beginPath();
                for (let a = 0.3; a < 5.2; a += 0.2) a === 0.3 ? g.moveTo(...q(a)) : g.lineTo(...q(a));
                g.stroke();
                const f1 = q(5.2),
                    f0 = q(4.7),
                    an = Math.atan2(f1[1] - f0[1], f1[0] - f0[0]),
                    m = Math.max(5, s * 0.24);
                J.poli(g, [
                    [f1[0] + m * Math.cos(an), f1[1] + m * Math.sin(an)],
                    [f1[0] + m * 0.8 * Math.cos(an + 2.2), f1[1] + m * 0.8 * Math.sin(an + 2.2)],
                    [f1[0] + m * 0.8 * Math.cos(an - 2.2), f1[1] + m * 0.8 * Math.sin(an - 2.2)],
                ]);
                g.fill();
            });
    }
    function munta(m) {
        mode = m;
        d = m === 'dia' ? J.dauDia('forat') : Base.dau(J.llavor());
        parets = m === 'dia' ? M.delDia(d) : [];
        i = punts = 0;
        J.nouRecord('forat' + mode);
        E = J.escena({ etiqueta: T.escena, pinta: (g, W, H) => p && pinta(g, W, H) });
        nova();
    }
    function portada(g, W, H, L) {
        const s = Math.min(W / 11, L / 8.2),
            pj = camera(s, W / 2 - s * 1.75, L * 0.5 + s * 1.75),
            peca = M.LLISTES[5][7];
        paret(g, pj, -4.6, ['-1,1', '-1,-1', '1,-1'], 2.7, 2.7);
        pintaCares(g, pj, cares(peca), s);
    }
    J.afegeix({
        id: 'forat',
        modes: ['lliure', 'dia', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({ mode, fase, i, fets, tots, girs: p.girs, punts }),
            cami: () => M.mapa(c).get(p.forat.join(' ')).cami,
        },
    });
})();
