/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/palanca.js
 * ROL: Pantalla de «La palanca»: contra la màquina o entre dues o tres persones.
 *      El compte exacte no surt mai fins que la barra cau: s'ha de portar al cap.
 * DEPENDÈNCIES: Jocs, MotorPalanca, Textos
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorPalanca,
        T = Textos.palanca;
    const FOSC = '#2a1c00',
        COL = ['#2447b8', '#c51f2d', '#0a7a46'],
        GRIS = '#8c7434';
    let E,
        d,
        mode,
        e,
        sel,
        vista,
        ang,
        cau,
        fase,
        comenca_ = 0;

    const maq = () => mode === 'maquina',
        nivell = () => J.llegeix('palanca:nivell', 1),
        inclina = m => (Math.max(-1, Math.min(1, m / e.limit)) * 8.5 * Math.PI) / 180;
    /** Contra la màquina, el lloc 0 de l'estat és qui comença; qui(t) diu quin equip és. */
    const qui = t => (maq() ? (t + comenca_) % 2 : (t + comenca_) % e.persones);

    function marcador() {
        const p = Array(e.persones);
        e.punts.forEach((x, t) => (p[qui(t)] = x));
        const torn = fase === 'fi' ? -1 : qui(e.torn);
        if (maq())
            J.marca(
                J.el('span', { class: 'equip' + (torn === 0 ? ' viu' : '') }, T.tu, ' ', J.num(p[0])),
                J.el('span', { class: 'equip' + (torn === 1 ? ' viu' : '') }, T.maquina, ' ', J.num(p[1])),
                J.el('small', {}, T.nivell(nivell()))
            );
        else J.equips(p, torn);
    }
    function demana() {
        fase = 'juga';
        marcador();
        const t = qui(e.torn);
        if (maq() && t === 1) {
            fase = 'pensa';
            J.accions();
            J.diu(T.pensa);
            J.espera(750, () => {
                const j = M.maquina(e, nivell(), d);
                posa(j.k, j.w);
            });
            return;
        }
        sel = 0;
        /* la regla, només al primer torn de cadascú */
        const primer = e.pesos[e.torn].length === (e.persones === 2 ? 5 : 3);
        J.diu(
            (!maq() ? T.triaEquip(J.EQUIPS[t].nom) : primer ? T.tria : T.torn) + (primer ? ' ' + T.regla(e.limit) : '')
        );
        botons();
    }
    function botons() {
        if (fase === 'fi') return J.accions(J.boto(Textos.comu.altra, nova, { class: 'ple' }));
        J.accions(
            e.pesos[e.torn].map(w =>
                J.boto(
                    String(w),
                    () => {
                        sel = w;
                        botons();
                        E.dibuixa();
                    },
                    { 'class': 'pes e' + qui(e.torn), 'aria-label': T.pes(w), 'aria-pressed': String(sel === w) }
                )
            )
        );
    }
    function nova() {
        e = M.inici(maq() ? 2 : Number(mode), d);
        comenca_ = (comenca_ + 1) % e.persones;
        sel = 0;
        vista = -1;
        cau = 0;
        ang = inclina(e.m);
        demana();
        E.dibuixa();
    }
    function posa(k, w) {
        const t = e.torn,
            a0 = ang,
            abans = e;
        e = M.juga(e, k, w);
        sel = 0;
        vista = -1;
        fase = 'mou';
        J.accions();
        const G = geo();
        if (e.cau >= 0) {
            const s = Math.sign(e.m);
            J.diu(' ');
            E.corre(
                950,
                x => {
                    ang = a0 + ((s * 33 * Math.PI) / 180 - a0) * Math.min(1, x * 2.1) ** 2;
                    cau = Math.max(0, x * 1.45 - 0.35);
                },
                () => {
                    fase = 'fi';
                    let esq = 0,
                        dre = 0;
                    e.caselles.forEach(
                        (c, i) => c && (M.pos(i) < 0 ? (esq -= c.w * M.pos(i)) : (dre += c.w * M.pos(i)))
                    );
                    acaba(T.cau(esq, dre, e.limit), abans.punts[t]);
                }
            );
            return;
        }
        const a1 = inclina(e.m),
            x0 = G.cx + M.pos(k) * G.pas;
        E.vola(
            '+' + w * Math.abs(M.pos(k)),
            x0,
            G.y + M.pos(k) * G.pas * Math.sin(a1) - alt(G, w) - 18,
            COL[qui(t)],
            '#fff',
            34
        );
        E.corre(
            460,
            x => (ang = a0 + (a1 - a0) * (J.surt(x) + 0.2 * Math.sin(x * Math.PI * 2) * (1 - x))),
            () => {
                if (M.acabada(e)) {
                    fase = 'fi';
                    acaba(T.dreta, 0);
                } else demana();
            }
        );
    }
    function acaba(text, perduts) {
        const p = Array(e.persones);
        e.punts.forEach((x, t) => (p[qui(t)] = x));
        const c = e.cau >= 0 ? qui(e.cau) : -1;
        const t = [text];
        if (c >= 0 && perduts)
            t.push(!maq() ? T.perd(J.EQUIPS[c].El, perduts) : c ? T.perd(T.laMaquina, perduts) : T.perds(perduts));
        if (maq()) {
            if (p[0] > p[1]) {
                const n = nivell();
                t.push(T.guanyes(p[0], p[1]), n < M.NIVELLS ? T.millor : T.sostre);
                J.desa('palanca:nivell', Math.min(M.NIVELLS, n + 1));
                J.desa('palanca:perdudes', 0);
            } else {
                t.push(p[0] < p[1] ? T.guanyaMaquina(p[1], p[0]) : Textos.comu.empat(p[0]));
                /* dues derrotes seguides: la màquina baixa un nivell */
                const k = p[0] < p[1] ? J.llegeix('palanca:perdudes', 0) + 1 : 0,
                    baixa = k === 2 && nivell() > 1;
                if (baixa) {
                    J.desa('palanca:nivell', nivell() - 1);
                    t.push(T.pitjor);
                }
                J.desa('palanca:perdudes', k === 2 ? 0 : k);
            }
        } else t.push(J.resultat(p));
        J.diu(t.join(' '));
        marcador();
        botons();
        E.dibuixa();
    }
    const geo = () => {
        const { W, H } = E,
            pas = Math.min((W * 0.94) / 13, H * 0.19);
        return { W, H, pas, cx: W / 2, y: H * 0.66, b: Math.max(8, pas * 0.17) };
    };
    const prop = x => {
        const { cx, pas } = geo();
        let k = -1,
            m = 1e9;
        e.caselles.forEach((c, i) => {
            const v = Math.abs(cx + M.pos(i) * pas * Math.cos(ang) - x);
            if (!c && v < m) {
                m = v;
                k = i;
            }
        });
        return m < pas * 1.4 ? k : -1;
    };
    /** Alçada d'un pes: com més pesa, més alt. */
    const alt = (G, w) => Math.min(G.H * 0.48, G.pas * 4.6) * (0.24 + 0.15 * w);
    function bloc(g, G, k, w, color, equip, al) {
        const { pas, b, W } = G,
            a = pas * 0.88,
            h = alt(G, w);
        let x = M.pos(k) * pas,
            y = 0;
        if (cau) {
            x += Math.sign(ang) * cau * cau * W * 0.34;
            y = Math.max(0, Math.sign(ang) * x - pas * 6.6) * 1.1;
        }
        g.globalAlpha = al;
        g.fillStyle = color;
        J.rodo(g, x - a / 2, -b / 2 - h + y, a, h, pas * 0.12);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.2)';
        J.rodo(g, x - a / 2, -b / 2 - h + y, a, Math.max(4, pas * 0.12), pas * 0.12);
        g.fill();
        g.fillStyle = '#fff';
        J.lletra(g, Math.max(15, Math.min(32, pas * 0.58)), 800);
        g.fillText(w, x, -b / 2 - h / 2 + y + 1);
        if (equip >= 0 && !maq() && h > pas * 1.05) {
            g.globalAlpha = al * 0.75;
            J.pintaForma(g, equip, x, -b / 2 - pas * 0.2 + y, pas * 0.12);
        }
        g.globalAlpha = 1;
    }
    function pinta(g) {
        const G = geo(),
            { W, H, pas, y, cx, b } = G,
            terra = Math.min(H - 34, y + pas * 1.75);
        g.fillStyle = '#eda500';
        g.fillRect(0, terra, W, H - terra);
        g.fillStyle = FOSC;
        J.poli(g, [
            [cx, y],
            [cx - pas * 0.95, terra],
            [cx + pas * 0.95, terra],
        ]);
        g.fill();
        J.lletra(g, Math.max(14, Math.min(19, W * 0.03)), 600);
        if (!cau) g.fillText(T.aguanta(e.limit), cx, terra + Math.min(28, (H - terra) / 2) + 1);
        g.save();
        g.translate(cx, y);
        g.rotate(ang);
        g.fillStyle = FOSC;
        J.rodo(g, -pas * 6.6, -b / 2, pas * 13.2, b, b / 2);
        g.fill();
        J.lletra(g, Math.max(14, Math.min(22, pas * 0.42)), 700);
        e.caselles.forEach((c, k) => {
            const x = M.pos(k) * pas;
            g.fillStyle = FOSC;
            g.fillText(Math.abs(M.pos(k)), x, b * 0.5 + Math.max(12, pas * 0.34));
            if (!c) {
                g.fillStyle = '#ffc62e';
                g.beginPath();
                g.arc(x, 0, Math.max(2, b * 0.24), 0, 7);
                g.fill();
            }
        });
        e.caselles.forEach(
            (c, k) => c && bloc(g, G, k, c.w, c.qui < 0 ? GRIS : COL[qui(c.qui)], c.qui < 0 ? -1 : qui(c.qui), 1)
        );
        if (vista >= 0 && sel) bloc(g, G, vista, sel, COL[qui(e.torn)], -1, 0.5);
        g.restore();
    }
    const veu = x => {
        const v = fase === 'juga' && sel ? prop(x) : -1;
        if (v !== vista) {
            vista = v;
            E.dibuixa();
        }
    };
    function munta(m) {
        mode = m;
        d = Base.dau(J.llavor());
        E = J.escena({
            etiqueta: T.escena,
            pinta,
            baixa(x) {
                if (fase !== 'juga') return;
                if (!sel) return J.diu(T.primerPes);
                veu(x);
            },
            mou: veu,
            puja(x) {
                const k = fase === 'juga' && sel ? prop(x) : -1;
                if (k >= 0) posa(k, sel);
            },
            fora() {
                vista = -1;
                E.dibuixa();
            },
        });
        comenca_ = -1;
        nova();
    }
    function portada(g, W, H, L) {
        const pas = Math.min((W * 0.92) / 13.2, L / 5.9),
            y = L / 2 + pas,
            a = 0.1,
            b = Math.max(6, pas * 0.2);
        g.fillStyle = FOSC;
        J.poli(g, [
            [W / 2, y],
            [W / 2 - pas, y + pas * 1.7],
            [W / 2 + pas, y + pas * 1.7],
        ]);
        g.fill();
        g.save();
        g.translate(W / 2, y);
        g.rotate(a);
        J.rodo(g, -pas * 6.5, -b / 2, pas * 13, b, b / 2);
        g.fill();
        for (const [x, w, c] of [
            [-5, 4, 0],
            [-3, 2, 1],
            [-1, 5, 1],
            [2, 3, 0],
            [4, 1, 1],
            [5, 5, 0],
        ]) {
            const h = pas * (0.8 + 0.42 * w);
            g.fillStyle = COL[c];
            J.rodo(g, x * pas - pas * 0.45, -b / 2 - h, pas * 0.9, h, pas * 0.12);
            g.fill();
            J.lletra(g, pas * 0.62, 800);
            g.fillStyle = '#fff';
            g.fillText(w, x * pas, -b / 2 - h / 2);
        }
        g.restore();
    }
    J.afegeix({
        id: 'palanca',
        modes: ['maquina', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({ mode, fase, e, sel, quiJuga: qui(e.torn) }),
            lloc: k => [geo().cx + M.pos(k) * geo().pas * Math.cos(ang), geo().y - geo().pas],
        },
    });
})();
