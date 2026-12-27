/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/talla.js
 * ROL: Pantalla de «Talla i tria». Una persona: acostar-se al 50 %. Dues o tres:
 *      una talla (un tall, o dos si són tres) i les altres trien primer.
 * ARQUITECTURA: Els trossos porten les seves cares en unitats del tauler i un
 *      desplaçament. Els extrems del tall s'imanten als mitjos quadrets i es poden
 *      arrossegar fins que es prem «Talla».
 * DEPENDÈNCIES: Jocs, MotorTalla, Textos
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorTalla,
        T = Textos.talla;
    const CREMA = '#fff1dc',
        OMBRA = '#8d2413',
        FOSC = '#2b0b05',
        COL = ['#2447b8', '#ffd23f', '#2b0b05'],
        TXT = ['#fff', FOSC, CREMA];
    const RONDES = 6,
        TALLS = 3;
    let E,
        d,
        mode,
        fig,
        trossos,
        A,
        B,
        agafa,
        fase,
        tall,
        exactes,
        ensenya,
        gran,
        intents,
        millor,
        total,
        i,
        figs,
        punts,
        acum,
        qui,
        ordre,
        ronda;

    /* L'escala depèn de la figura, perquè en un mòbil també es vegi gran; el tauler ocupa tot el canvas */
    const esc = () => Math.min(E.W / (gran[0] + 2.4), E.H / (gran[1] + 2.4)),
        aX = p => [(p[0] - M.AMPLE / 2) * esc() + E.W / 2, (p[1] - M.ALT / 2) * esc() + E.H / 2],
        deX = (x, y) => [(x - E.W / 2) / esc() + M.AMPLE / 2, (y - E.H / 2) / esc() + M.ALT / 2];
    /** Al mig quadret més proper, sense sortir de la pantalla. */
    const iman = p => {
        const [x0, y0] = deX(0, 0),
            [x1, y1] = deX(E.W, E.H),
            f = (v, a, b) =>
                Math.max(Math.ceil(2 * a + 0.4) / 2, Math.min(Math.floor(2 * b - 0.4) / 2, Math.round(2 * v) / 2));
        return [f(p[0], x0, x1), f(p[1], y0, y1)];
    };
    const sols = () => mode === 'lliure' || mode === 'dia';

    function posa(f) {
        cancelAnimationFrame(E.raf);
        fig = f;
        gran = [0, 1].map(k => {
            const v = f.parts.flatMap(q => q.p).map(p => p[k]);
            return Math.max(...v) - Math.min(...v);
        });
        trossos = [{ cares: f.parts, off: [0, 0], pc: 100, amo: -1 }];
        A = B = agafa = tall = null;
        ensenya = false;
        E.calla();
        fase = 'tall';
    }
    /** Quin tros es partiria ara: { k, t } o null. */
    function candidat() {
        if (!A || !B) return null;
        const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        let o = null;
        trossos.forEach((t, k) => {
            const u = p => [p[0] - t.off[0], p[1] - t.off[1]],
                r = M.talla({ parts: t.cares }, M.recta(u(A), u(B)));
            if (!r) return;
            const c = M.centre(t.cares[0]),
                dist = dinsTros(t, m) ? 0 : Math.hypot(c[0] + t.off[0] - m[0], c[1] + t.off[1] - m[1]);
            if (!o || dist < o.dist) o = { k, r, dist };
        });
        return o;
    }
    /* els forats no compten: tocar-los també tria el tros */
    const dinsTros = (t, p) =>
        t.cares.some(q => q.p.length > 2 && M.dins({ p: q.p, f: [] }, [p[0] - t.off[0], p[1] - t.off[1]]));

    function botons() {
        if (fase === 'tall') {
            const mes = mode === 'lliure' && intents > 0;
            J.accions(
                J.boto(T.talla, fesTall, { class: 'ple', disabled: !candidat() }),
                mes && J.boto(T.pista, pista),
                mes && J.boto(T.seguent, seguent)
            );
        } else if (fase === 'fet') {
            if (mode === 'lliure') {
                const pot = intents < TALLS && millor < 100;
                J.accions(
                    pot &&
                        J.boto(T.tornaHi(TALLS - intents), () => (posa(fig), diuInici(), botons(), E.dibuixa()), {
                            class: 'ple',
                        }),
                    pot && J.boto(T.pista, pista),
                    J.boto(i + 1 < figs.length ? T.seguent : T.acaba, seguent, pot ? {} : { class: 'ple' }),
                    !pot && millor < 100 && J.boto(T.ensenya, mostra)
                );
            } else if (mode === 'dia')
                J.accions(i + 1 < figs.length ? J.boto(T.seguent, seguent, { class: 'ple' }) : J.surtDia('talla'));
            else
                J.accions(
                    ronda < RONDES
                        ? J.boto(T.seguent, seguent, { class: 'ple' })
                        : J.boto(Textos.comu.altra, () => comenca(mode), { class: 'ple' })
                );
        } else if (fase === 'clau')
            J.accions(J.boto(i + 1 < figs.length ? T.seguent : T.acaba, seguent, { class: 'ple' }));
        else if (fase === 'fi') J.accions(J.boto(Textos.comu.altra, () => comenca(mode), { class: 'ple' }));
        else J.accions();
    }
    /** Decimals perquè una desviació molt petita no sembli un tall exacte: 49,97 i no 50,0. */
    const decimals = d => (d < M.EXACTE ? 1 : Math.max(1, Math.ceil(-Math.log10(d))));
    const pista = () => J.diu(T.pistes[fig.familia]);
    function diuInici() {
        const nom = J.EQUIPS[qui].nom,
            on = T.figura(ronda, RONDES) + '. ';
        if (sols()) J.diu(fig.familia === 'dues' ? T.dues : i === 0 ? T.inici : T.segueix);
        else if (mode === '2') J.diu(on + T.torn2(nom, J.EQUIPS[ordre[0]].El) + (ronda === 1 ? ' ' + T.torn2Per : ''));
        else J.diu(trossos.length === 1 ? on + T.torn3(nom) : T.torn3Segon(nom));
    }
    function mostra() {
        posa(fig);
        fase = 'clau';
        ensenya = true;
        const c = fig.claus;
        tall = {
            r:
                c.length === 2
                    ? M.recta(c[0], c[1])
                    : c.length
                      ? M.recta(c[0], [c[0][0] + 3, c[0][1] - 1])
                      : M.exacta(fig, [0.8, -0.6]),
        };
        J.diu(T.perques[fig.familia]);
        botons();
        E.dibuixa();
    }
    function marcador() {
        if (mode === 'lliure') {
            J.solitari(total, 'talla');
            J.$('marca').prepend(J.el('small', {}, T.figura(i + 1, figs.length)));
        } else if (mode === 'dia') J.marcaDia(T.figura(Math.min(i + 1, figs.length), figs.length), punts);
        else J.equips(acum, fase === 'tria' ? ordre[0] : fase === 'tall' ? qui : -1, 1);
    }
    function seguent() {
        if (mode === 'dia') i++;
        if (!sols()) {
            ronda++;
            qui = (qui + 1) % acum.length;
        }
        if (mode === 'lliure') {
            if (i + 1 === figs.length) {
                fase = 'fi';
                J.diu(T.final(J.num(total), J.num(100 * figs.length)) + J.record(total));
                marcador();
                return botons();
            }
            i++;
        }
        prepara();
    }
    function prepara() {
        intents = 0;
        millor = 0;
        exactes = [];
        if (mode === 'dia') posa(figs[i]);
        else if (mode === 'lliure') posa(M.figura(d, figs[i]));
        else {
            posa(M.figura(d, 'lliure'));
            ordre = acum.map((_, k) => (qui + 1 + k) % acum.length);
        }
        diuInici();
        marcador();
        botons();
        E.dibuixa();
    }
    function comenca(m) {
        mode = m;
        d = m === 'dia' ? J.dauDia('talla') : Base.dau(J.llavor());
        figs = m === 'dia' ? M.delDia(d) : ['paral', 'triangle', 'peces', 'zeta', 'trapezi', 'forat', 'dues', 'lliure'];
        J.nouRecord('talla');
        i = punts = total = qui = 0;
        ronda = 1;
        acum = Array(m === '3' ? 3 : 2).fill(0);
        prepara();
    }
    function fesTall() {
        const o = candidat();
        if (!o) return;
        const t = trossos[o.k],
            n = o.r.r.n;
        tall = { r: o.r.r, d: o.r.d, pcs: o.r.pcs };
        const nous = o.r.trossos.map((x, k) => ({
            cares: x.cares,
            llocs: x.cares.map(q => (q.p.length > 2 ? M.lloc(q) : null)),
            pc: (t.pc * x.pc) / 100,
            pcs: o.r.pcs.map(v => v[k]),
            amo: -1,
            off0: t.off,
            dir: [n[0] * (k ? 1 : -1), n[1] * (k ? 1 : -1)],
            off: t.off,
        }));
        trossos.splice(o.k, 1, ...nous);
        intents++;
        A = B = null;
        const falta = mode === '3' && trossos.length === 2;
        fase = falta ? 'tall' : sols() ? 'mira' : 'tria';
        J.accions();
        const SEP = 0.5;
        const separa = s => nous.forEach(x => (x.off = [x.off0[0] + x.dir[0] * s, x.off0[1] + x.dir[1] * s]));
        E.corre(
            280,
            x => separa(SEP * J.surt(x)),
            () => {
                if (!sols()) {
                    if (fase === 'tria') J.diu(T.tria(J.EQUIPS[ordre[0]].nom));
                    else diuInici();
                    marcador();
                    botons();
                    return;
                }
                /* els trossos es tornen a ajuntar i surt, puntejat, el tall exacte amb la mateixa inclinació */
                J.espera(620, () =>
                    E.corre(
                        260,
                        x => separa(SEP * (1 - J.suau(x))),
                        () => {
                            const dv = tall.d,
                                p = M.punts(dv),
                                exacte = dv < M.EXACTE;
                            if (!exacte && fig.parts.length === 1) exactes.push(M.exacta(fig, tall.r.n));
                            else if (!exacte && mode === 'dia') exactes.push(M.recta(...fig.claus));
                            fase = 'fet';
                            tall.punts = exacte || mode === 'dia';
                            const c = [E.W / 2, E.H * 0.2],
                                guany = mode === 'dia' ? p : Math.max(0, p - millor);
                            if (guany) E.vola('+' + guany, c[0], c[1], '#fff', FOSC, 38);
                            const diu = exacte
                                ? [T.exacte]
                                : [dv < 1 && T.gairebe, T.desviat(J.num(dv, decimals(dv)), p)];
                            if (mode === 'dia') {
                                punts += p;
                                diu.push(T.perques[fig.familia]);
                            } else {
                                total += Math.max(0, p - millor);
                                millor = Math.max(millor, p);
                                if (exacte) diu.push(T.perques[fig.familia]);
                                else if (exactes.length) diu.push(exactes.length > 1 ? T.linies : T.linia);
                            }
                            if (mode === 'dia' && i + 1 === figs.length) diu.push(J.acabaDia('talla', punts));
                            J.diu(diu.filter(Boolean).join(' '));
                            marcador();
                            botons();
                            E.dibuixa();
                        }
                    )
                );
            }
        );
    }
    function escull(p) {
        const lliures = trossos.map((t, k) => k).filter(k => trossos[k].amo < 0),
            k = lliures.find(z => dinsTros(trossos[z], p));
        if (k === undefined) return;
        trossos[k].amo = ordre.shift();
        if (ordre.length > 1) {
            J.diu(T.tria(J.EQUIPS[ordre[0]].nom));
            marcador();
            E.dibuixa();
            return;
        }
        trossos.find(t => t.amo < 0).amo = ordre.shift();
        fase = 'fet';
        trossos.forEach(t => (acum[t.amo] += t.pc));
        const primer = trossos[k].amo === qui ? null : trossos.slice().sort((a, b) => b.pc - a.pc);
        let t = '';
        if (mode === '2' && primer) {
            const jo = J.EQUIPS[1 - qui];
            t =
                Math.abs(primer[0].pc - primer[1].pc) < M.EXACTE
                    ? T.mateix
                    : primer[0].amo === qui
                      ? T.petit(jo.El)
                      : T.gran(jo.el);
        } else if (primer) t = T.tres(J.EQUIPS[primer[0].amo].al);
        if (ronda === RONDES) t += ' ' + J.resultat(acum, 1);
        J.diu(t);
        marcador();
        botons();
        E.dibuixa();
    }

    function pinta(g, W, H) {
        const s = esc();
        /* punts del tauler */
        const punts_ = (off, color, r) => {
            g.fillStyle = color;
            const [x0, y0] = deX(0, 0),
                [x1, y1] = deX(W, H);
            for (let x = Math.floor(x0); x <= x1 + 1; x++)
                for (let y = Math.floor(y0); y <= y1 + 1; y++) {
                    const [a, b] = aX([x + off[0], y + off[1]]);
                    g.fillRect(a - r, b - r, 2 * r, 2 * r);
                }
        };
        punts_([0, 0], 'rgba(43,11,5,.34)', Math.max(1, s * 0.045));
        const cami = (t, dx, dy) => {
            g.beginPath();
            for (const q of t.cares)
                for (const v of [q.p, ...q.f]) {
                    if (v.length < 3) continue;
                    v.forEach((p, k) => {
                        const [a, b] = aX([p[0] + t.off[0], p[1] + t.off[1]]);
                        k ? g.lineTo(a + dx, b + dy) : g.moveTo(a + dx, b + dy);
                    });
                    g.closePath();
                }
        };
        const cand = fase === 'tall' ? candidat() : null;
        trossos.forEach(t => {
            cami(t, 0, Math.max(4, s * 0.24));
            g.fillStyle = OMBRA;
            g.fill('evenodd');
        });
        trossos.forEach((t, k) => {
            cami(t, 0, 0);
            g.fillStyle = t.amo >= 0 ? COL[t.amo] : cand && trossos.length > 1 && cand.k !== k ? '#e5c9ad' : CREMA;
            g.fill('evenodd');
            g.save();
            g.clip('evenodd');
            punts_(t.off, t.amo >= 0 ? 'rgba(255,255,255,.22)' : 'rgba(150,96,58,.42)', Math.max(1, s * 0.05));
            g.restore();
        });
        const recta = (r, color, guio, ample) => {
            const c = [r.n[0] * r.c, r.n[1] * r.c],
                u = [-r.n[1] * 60, r.n[0] * 60];
            g.strokeStyle = color;
            g.lineWidth = ample;
            g.setLineDash(guio);
            g.beginPath();
            g.moveTo(...aX([c[0] - u[0], c[1] - u[1]]));
            g.lineTo(...aX([c[0] + u[0], c[1] + u[1]]));
            g.stroke();
            g.setLineDash([]);
        };
        /* els talls exactes de tots els intents: si la figura té centre, es veu que hi passen tots */
        if (sols() && fase !== 'tall')
            exactes.forEach((r, k) => recta(r, k + 1 < exactes.length ? 'rgba(36,71,184,.6)' : '#2447b8', [3, 7], 4));
        if ((fase === 'fet' && sols()) || ensenya) recta(tall.r, FOSC, [], ensenya ? 3 : 2.5);
        if (ensenya || (fase === 'fet' && sols() && tall.punts))
            for (const c of fig.claus) {
                g.fillStyle = FOSC;
                g.beginPath();
                g.arc(...aX(c), 7, 0, 7);
                g.fill();
            }
        /* quant fa cada tros */
        const mida = Math.max(17, Math.min(40, s * 1.25));
        if (fase === 'mira' || fase === 'fet')
            trossos.forEach(t => {
                if (t.amo < 0 && !sols()) return;
                t.cares.forEach((q, j) => {
                    if (q.p.length < 3) return;
                    const [x, y] = aX([t.llocs[j][0] + t.off[0], t.llocs[j][1] + t.off[1]]),
                        pc = t.pcs && t.cares.length > 1 ? t.pcs[j] : t.pc,
                        v = J.num(pc, mode === '3' ? 1 : decimals(Math.abs(pc - 50))) + (sols() ? ' %' : '');
                    J.lletra(g, mida, 800);
                    g.lineWidth = 6;
                    g.lineJoin = 'round';
                    g.strokeStyle = t.amo >= 0 ? COL[t.amo] : CREMA;
                    g.fillStyle = t.amo >= 0 ? TXT[t.amo] : FOSC;
                    g.strokeText(v, x, y);
                    g.fillText(v, x, y);
                });
            });
        else if (fase === 'tria')
            trossos.forEach(t => {
                const [x, y] = aX([t.llocs[0][0] + t.off[0], t.llocs[0][1] + t.off[1]]);
                g.fillStyle = t.amo >= 0 ? TXT[t.amo] : FOSC;
                if (t.amo >= 0) J.pintaForma(g, t.amo, x, y, mida * 0.42);
                else {
                    J.lletra(g, mida, 800);
                    g.fillText('?', x, y);
                }
            });
        /* el tall que s'està traçant */
        if (A && B) {
            const [a, b] = [aX(A), aX(B)];
            if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 2) recta(M.recta(A, B), FOSC, [10, 7], 2.5);
            for (const p of [a, b]) {
                g.beginPath();
                g.arc(p[0], p[1], 13, 0, 7);
                g.fillStyle = FOSC;
                g.fill();
                g.beginPath();
                g.arc(p[0], p[1], 5, 0, 7);
                g.fillStyle = '#fff';
                g.fill();
            }
        }
    }
    const prop_ = (p, x, y) => p && Math.hypot(aX(p)[0] - x, aX(p)[1] - y) < 34;
    let valid = false;
    const revisa = () => {
        const v = !!candidat();
        if (v !== valid || !document.querySelector('#accions .ple')) {
            valid = v;
            botons();
        }
    };
    function munta(m) {
        E = J.escena({
            etiqueta: T.escena,
            pinta,
            baixa(x, y) {
                const p = deX(x, y);
                if (fase === 'tria') return escull(p);
                if (fase === 'fet' && mode === 'lliure' && intents < TALLS && millor < 100) {
                    posa(fig);
                    diuInici();
                    valid = true;
                }
                if (fase !== 'tall') return;
                if (prop_(B, x, y)) agafa = 'B';
                else if (prop_(A, x, y)) agafa = 'A';
                else {
                    A = B = iman(p);
                    agafa = 'B';
                }
                revisa();
                E.dibuixa();
            },
            mou(x, y, dins) {
                if (!dins || !agafa || fase !== 'tall') return;
                const p = iman(deX(x, y));
                if (agafa === 'A') A = p;
                else B = p;
                revisa();
                E.dibuixa();
            },
            puja() {
                agafa = null;
                if (A && B && Math.hypot(A[0] - B[0], A[1] - B[1]) < 1) A = B = null;
                if (fase === 'tall') revisa();
                E.dibuixa();
            },
            fora() {
                agafa = null;
            },
        });
        valid = false;
        comenca(m);
    }
    function portada(g, W, H, L) {
        const s = Math.min(W / 23, L / 13),
            X = p => [W / 2 + (p[0] - 12) * s, L * 0.54 + (p[1] - 6) * s],
            F = {
                parts: [
                    {
                        p: [
                            [4, 11],
                            [15, 11],
                            [20, 1],
                            [9, 1],
                        ],
                        f: [],
                    },
                ],
            },
            r = M.recta([12.6, -1], [10.9, 13]),
            t = M.talla(F, r);
        t.trossos.forEach((q, k) => {
            const o = [r.n[0] * (k ? 0.45 : -0.45), r.n[1] * (k ? 0.45 : -0.45)],
                v = q.cares[0].p.map(p => X([p[0] + o[0], p[1] + o[1]]));
            J.poli(
                g,
                v.map(p => [p[0], p[1] + s * 0.5])
            );
            g.fillStyle = OMBRA;
            g.fill();
            J.poli(g, v);
            g.fillStyle = CREMA;
            g.fill();
            const c = X(M.centre(q.cares[0]).map((z, j) => z + o[j]));
            J.lletra(g, s * 2.1, 800);
            g.fillStyle = FOSC;
            g.fillText(J.num(q.pc, 1), c[0], c[1]);
        });
    }
    J.afegeix({
        id: 'talla',
        modes: ['lliure', 'dia', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({
                mode,
                fase,
                A,
                B,
                i,
                ronda,
                qui,
                ordre,
                acum,
                punts,
                total,
                trossos: trossos.map(t => ({
                    pc: t.pc,
                    amo: t.amo,
                    c: t.llocs && aX([t.llocs[0][0] + t.off[0], t.llocs[0][1] + t.off[1]]),
                })),
                claus: fig.claus,
                familia: fig.familia,
            }),
            aX: p => aX(p),
        },
    });
})();
