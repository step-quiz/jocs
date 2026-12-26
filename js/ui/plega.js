/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/plega.js
 * ROL: Pantalla de «Plega i forada». Estires una ansa i el paper es dobla; toques i
 *      el foradem; en desplegar-lo ha de quedar com el model. En equip, una persona
 *      prepara el model i l'altra el fa.
 * ARQUITECTURA: El paper és blau per davant i blanc per darrere; un cop plegat sempre
 *      es veu blanc. Un pas de l'animació és { ansa, t, obre }: la meitat que es mou
 *      gira 180° al voltant de l'eix.
 * DEPENDÈNCIES: Jocs, MotorPlega, Textos
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorPlega,
        T = Textos.plega;
    const BLAU = '#2c4fc4',
        BLANC = '#fffdf8',
        FONS = '#ffc9d6',
        FOSC = '#331022',
        FULLS = 5;
    let E, d, mode, model, models, paper, cops, pas, vist, fase, i, intents, punts, fulls, acum, ronda, prepara, seq;

    const equip = () => mode === '2' || mode === '3';
    const resol = () => (prepara + 1) % acum.length;
    const nom = q => J.EQUIPS[q].nom;
    /* equips: com a màxim, el model porta aquests cops, i qui el resol té aquests intents */
    const COPS = 2,
        INTENTS = 3;

    function net() {
        E.calla();
        paper = M.sencer();
        cops = [];
        pas = vist = null;
        seq = null;
    }
    function marcador() {
        if (mode === 'dia') J.marcaDia(T.modelDe(Math.min(i + 1, models.length), models.length), punts);
        else if (mode === 'lliure') {
            J.solitari(punts, 'plega');
            J.$('marca').prepend(J.el('small', {}, T.fulls(fulls)));
        } else J.equips(acum, fase === 'prepara' ? prepara : fase === 'fi' ? -1 : resol());
    }
    const limits = () => (fase === 'prepara' ? { plecs: M.MAX, cops: COPS } : model);
    const queden = () => ({ plecs: limits().plecs - paper.plecs.length, cops: limits().cops - cops.length });
    function botons() {
        if (fase === 'prepara') {
            const H = M.obre(paper.plecs, cops);
            return J.accions(
                J.boto(T.jaEsta, guarda, { class: 'ple', disabled: H.length < 2 }),
                J.boto(T.nou, reinicia)
            );
        }
        const altra = () => J.boto(Textos.comu.altra, () => munta(mode), { class: 'ple' }),
            segueix = text => J.boto(acabat() ? T.acaba : text, seguent, { class: 'ple' }),
            sense = mode === 'lliure' && !fulls;
        if (fase === 'fa')
            return J.accions(
                J.boto(T.desplega, desplega, { class: 'ple', disabled: !cops.length }),
                J.boto(T.nou, reinicia)
            );
        /* mentre es pot tornar a provar, la solució només s'ofereix en una partida lliure */
        if (fase === 'falla')
            return J.accions(
                potTornar()
                    ? J.boto(T.tornaHi, torna, { class: 'ple' })
                    : sense
                      ? altra()
                      : J.boto(T.continua, seguent, { class: 'ple' }),
                (mode === 'lliure' || !potTornar()) && J.boto(T.ensenya, ensenya)
            );
        if (fase === 'be') return J.accions(segueix(equip() ? T.seguent : T.altre));
        if (fase === 'clau') return J.accions(sense ? altra() : segueix(T.altre), J.boto(T.repeteix, ensenya));
        if (fase === 'fi') return J.accions(mode === 'dia' ? J.surtDia('plega') : altra());
        J.accions();
    }
    const potTornar = () => (mode === 'lliure' ? fulls > 0 : intents < (equip() ? INTENTS : M.INTENTS));
    const acabat = () => (mode === 'dia' ? i + 1 >= models.length : equip() ? ronda >= 2 * acum.length : false);
    function explica() {
        const q = queden();
        if (fase === 'prepara') return J.diu(T.prepara(nom(prepara), M.MAX, COPS) + ' ' + T.noMiris(nom(resol())));
        if (!paper.plecs.length && !cops.length) {
            const abans = equip() ? T.toca(nom(resol())) : i === 0 && intents === 0 ? T.inici : '';
            J.diu((abans ? abans + ' ' : '') + T.pot(model.plecs, model.cops));
        } else J.diu(q.cops ? T.resten(cops.length ? 0 : q.plecs, q.cops) : T.fet); // després de foradar ja no es pot plegar
    }
    function reinicia() {
        net();
        botons();
        explica();
        E.dibuixa();
    }
    function comencaModel() {
        net();
        intents = 0;
        if (mode === 'dia') model = models[i];
        else if (mode === 'lliure') model = M.lliure(d, i);
        fase = equip() ? 'prepara' : 'fa';
        if (equip()) model = null;
        marcador();
        botons();
        explica();
        E.dibuixa();
    }
    function guarda() {
        const F = M.obre(paper.plecs, cops),
            r = M.resol(F);
        model = { forats: F, plecs: r.plecs.length, cops: r.cops.length };
        fase = 'fa';
        reinicia();
        marcador();
    }
    function plega(a) {
        const p = paper;
        fase = fase === 'prepara' ? 'mou-p' : 'mou';
        const cops0 = cops.slice();
        pas = { ansa: a, t: 0, regio: p.regio, nivell: p.plecs.length };
        E.corre(
            420,
            t => (pas.t = J.suau(t)),
            () => {
                pas = null;
                paper = M.plega(p, a);
                cops = cops0;
                fase = fase === 'mou-p' ? 'prepara' : 'fa';
                botons();
                explica();
                E.dibuixa();
            }
        );
    }
    /** Desfà els plecs un a un i, al final, crida fi amb els forats que han quedat. */
    function obre(fi) {
        const P = paper.plecs.slice(),
            regions = [M.sencer()];
        for (const e of P) regions.push(M.plega(regions[regions.length - 1], e));
        const un = k => {
            if (k < 0) {
                pas = null;
                paper = M.sencer();
                vist = M.obre(P, cops0);
                cops = [];
                return fi(vist);
            }
            pas = { ansa: P[k], t: 1, regio: regions[k].regio, nivell: k, forats: M.obre(P, cops0, k + 1) };
            E.corre(
                380,
                t => (pas.t = 1 - J.suau(t)),
                () => un(k - 1)
            );
        };
        const cops0 = cops.slice();
        un(P.length - 1);
    }
    function desplega() {
        if (fase !== 'fa' || !cops.length) return;
        fase = 'obre';
        J.accions();
        J.diu(' ');
        intents++;
        obre(F => {
            const toca_ = new Set(model.forats.map(p => M.clau([p]))),
                hi = new Set(F.map(p => M.clau([p]))),
                sobren = [...hi].filter(x => !toca_.has(x)).length,
                falten = [...toca_].filter(x => !hi.has(x)).length,
                G = geo();
            if (!sobren && !falten) {
                const x = M.punts(intents);
                fase = 'be';
                E.vola('+' + x, G.x + G.S / 2, G.y + G.S * 0.45, '#fff', FOSC, 46);
                if (equip()) acum[resol()] += x;
                else punts += x;
                J.diu(T.be(model.cops, model.plecs, F.length));
            } else {
                fase = 'falla';
                if (mode === 'lliure') fulls--;
                let t = T.falla(falten, sobren);
                if (!potTornar()) {
                    if (equip()) {
                        acum[prepara] += 50;
                        t += ' ' + T.pelModel(J.EQUIPS[prepara].El);
                    } else if (mode === 'lliure') t += ' ' + T.senseFulls(J.num(punts)) + J.record(punts);
                }
                J.diu(t);
            }
            marcador();
            botons();
            E.dibuixa();
        });
    }
    function torna() {
        net();
        fase = 'fa';
        botons();
        explica();
        E.dibuixa();
    }
    function seguent() {
        if (mode === 'dia' && acabat()) return fi(J.acabaDia('plega', punts));
        if (equip() && acabat()) return fi(J.resultat(acum));
        i++;
        if (equip()) {
            ronda++;
            prepara = (prepara + 1) % acum.length;
        }
        comencaModel();
    }
    function fi(text) {
        fase = 'fi';
        i++;
        J.diu(text);
        marcador();
        botons();
        E.dibuixa();
    }
    /** Fa la solució a poc a poc: plega, forada i desplega. */
    function ensenya() {
        const r = M.resol(model.forats);
        net();
        fase = 'mostra';
        J.accions();
        J.diu(T.comEsFa(r.plecs.length, r.cops.length));
        const plec = k => {
            if (k === r.plecs.length) {
                cops = r.cops.slice();
                E.dibuixa();
                return J.espera(700, () =>
                    obre(() => {
                        fase = 'clau';
                        botons();
                        E.dibuixa();
                    })
                );
            }
            const e = r.plecs[k],
                p = paper;
            pas = { ansa: e, t: 0, regio: p.regio, nivell: k };
            E.corre(
                560,
                t => (pas.t = J.suau(t)),
                () => {
                    pas = null;
                    paper = M.plega(p, e);
                    E.dibuixa();
                    J.espera(260, () => plec(k + 1));
                }
            );
        };
        E.dibuixa();
        J.espera(350, () => plec(0));
    }

    /* ---- Dibuix ---- */
    function geo() {
        const { W, H } = E,
            dret = W <= H * 1.15,
            ansa = dret ? 38 : 42;
        if (!dret) {
            const S = Math.min(H - 2 * ansa, W * 0.52),
                m = Math.min(S * 0.52, W - S - 4 * ansa - 30),
                tot = S + m + 2 * ansa + 24,
                x = (W - tot) / 2 + ansa;
            return { S, x, y: (H - S) / 2, m, mx: x + S + ansa + 24, my: (H - m) / 2 };
        }
        const m = Math.min(W * 0.32, H * 0.23),
            S = Math.min(W - 2 * ansa, H - m - 2 * ansa - 26);
        return { S, x: (W - S) / 2, y: H - S - ansa, m, mx: (W - m) / 2, my: 22 };
    }
    const aX = (G, p) => [G.x + (p[0] * G.S) / M.L, G.y + (p[1] * G.S) / M.L];
    function forats(g, X, u, P, color, vora) {
        for (const p of P) {
            const [x, y] = X(p);
            g.beginPath();
            g.arc(x, y, u * 0.33, 0, 7);
            g.fillStyle = color;
            g.fill();
            if (vora) {
                g.strokeStyle = vora;
                g.lineWidth = Math.max(1, u * 0.05);
                g.stroke();
            }
        }
    }
    function full(g, G, regio, color, punts_) {
        const v = regio.map(p => aX(G, p));
        J.poli(g, v);
        g.fillStyle = color;
        g.fill();
        g.strokeStyle = color === BLANC ? '#c9aebb' : '#1d3896';
        g.lineWidth = 1.5;
        g.lineJoin = 'round';
        g.stroke();
        if (punts_) {
            g.save();
            J.poli(g, v);
            g.clip();
            g.fillStyle = color === BLANC ? 'rgba(51,16,34,.26)' : 'rgba(255,255,255,.4)';
            for (let x = 1; x < M.L; x++)
                for (let y = 1; y < M.L; y++) {
                    const [a, b] = aX(G, [x, y]);
                    g.beginPath();
                    g.arc(a, b, Math.max(1.6, G.S * 0.0052), 0, 7);
                    g.fill();
                }
            g.restore();
        }
    }
    function pinta(g, W, H) {
        const G = geo(),
            u = G.S / M.L,
            X = p => aX(G, p);
        /* model */
        if (model || fase === 'prepara' || fase === 'mou-p') {
            const F = model ? model.forats : M.obre(paper.plecs, cops),
                Xm = p => [G.mx + (p[0] * G.m) / M.L, G.my + (p[1] * G.m) / M.L];
            J.lletra(g, 17, 700);
            g.fillStyle = FOSC;
            g.fillText(T.model, G.mx + G.m / 2, G.my - 12);
            g.fillStyle = BLAU;
            g.fillRect(G.mx, G.my, G.m, G.m);
            forats(g, Xm, G.m / M.L, F, FONS);
        }
        /* silueta del full sencer, per no perdre'n la mida */
        g.setLineDash([5, 7]);
        g.strokeStyle = 'rgba(51,16,34,.35)';
        g.lineWidth = 1.5;
        g.strokeRect(G.x, G.y, G.S, G.S);
        g.setLineDash([]);
        if (!pas) {
            const n = paper.plecs.length;
            if (n) {
                J.poli(
                    g,
                    paper.regio.map(p => [X(p)[0] + 2 + n, X(p)[1] + 3 + n])
                );
                g.fillStyle = 'rgba(51,16,34,.28)';
                g.fill();
            }
            full(g, G, paper.regio, n ? BLANC : BLAU, true);
            const F = vist || cops;
            g.save();
            J.poli(g, paper.regio.map(X));
            g.clip();
            forats(g, X, u, F, FONS, n ? '#c9aebb' : '#1d3896');
            g.restore();
            if (fase === 'falla' && vist) {
                const toca_ = new Set(model.forats.map(p => M.clau([p]))),
                    hi = new Set(vist.map(p => M.clau([p])));
                for (const p of vist)
                    if (!toca_.has(M.clau([p]))) {
                        const [x, y] = X(p),
                            r = u * 0.2;
                        g.strokeStyle = '#d3202f';
                        g.lineWidth = Math.max(3, u * 0.1);
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(x - r, y - r);
                        g.lineTo(x + r, y + r);
                        g.moveTo(x + r, y - r);
                        g.lineTo(x - r, y + r);
                        g.stroke();
                    }
                g.setLineDash([4, 4]);
                for (const p of model.forats)
                    if (!hi.has(M.clau([p]))) {
                        g.beginPath();
                        g.arc(...X(p), u * 0.33, 0, 7);
                        g.strokeStyle = '#fff';
                        g.lineWidth = Math.max(2, u * 0.07);
                        g.stroke();
                    }
                g.setLineDash([]);
            }
        } else {
            /* una meitat quieta i l'altra que gira al voltant de l'eix */
            const { ansa: a, t, regio, nivell } = pas,
                quieta = M.meitat(regio, a, a.s),
                mobil = M.meitat(regio, a, -a.s),
                k = Math.cos(Math.PI * t),
                nn = a.n[0] ** 2 + a.n[1] ** 2,
                gir = p => {
                    const h = ((1 - k) * M.cota(a, p)) / nn;
                    return [p[0] - h * a.n[0], p[1] - h * a.n[1]];
                },
                dalt = nivell ? BLANC : BLAU,
                F = pas.forats || cops,
                tots = pas.forats ? M.obre([a], pas.forats) : [];
            full(g, G, quieta, dalt, false);
            if (pas.forats) forats(g, X, u, F, FONS);
            const v = mobil.map(gir);
            J.poli(
                g,
                v.map(p => [X(p)[0] + 5 * Math.sin(Math.PI * t), X(p)[1] + 7 * Math.sin(Math.PI * t)])
            );
            g.fillStyle = 'rgba(51,16,34,.25)';
            g.fill();
            full(g, G, v, k > 0 ? dalt : BLANC, false);
            /* els forats de la meitat que es mou, aplanats com ella */
            for (const p of tots.filter(q => a.s * M.cota(a, q) < -1e-9)) {
                const L = Math.sqrt(nn),
                    ang = Math.atan2(a.n[1] / L, a.n[0] / L);
                g.beginPath();
                g.ellipse(...X(gir(p)), Math.max(0.5, u * 0.33 * Math.abs(k)), u * 0.33, ang, 0, 7);
                g.fillStyle = FONS;
                g.fill();
            }
        }
        /* eixos i anses */
        if ((fase === 'fa' || fase === 'prepara') && queden().plecs > 0) {
            for (const a of anses(G)) {
                if (a.s > 0) {
                    const P = [];
                    const R = paper.regio;
                    R.forEach((p, j) => {
                        const q = R[(j + 1) % R.length],
                            x = M.cota(a, p),
                            y = M.cota(a, q);
                        if (Math.abs(x) < 1e-9) P.push(p);
                        else if (x * y < -1e-9)
                            P.push([p[0] + ((q[0] - p[0]) * x) / (x - y), p[1] + ((q[1] - p[1]) * x) / (x - y)]);
                    });
                    g.setLineDash([6, 6]);
                    g.strokeStyle = paper.plecs.length ? 'rgba(51,16,34,.38)' : 'rgba(255,255,255,.5)';
                    g.lineWidth = 1.5;
                    g.beginPath();
                    g.moveTo(...X(P[0]));
                    g.lineTo(...X(P[1]));
                    g.stroke();
                    g.setLineDash([]);
                }
                g.beginPath();
                g.arc(a.x, a.y, 17, 0, 7);
                g.fillStyle = FOSC;
                g.fill();
                const an = Math.atan2(a.dir[1], a.dir[0]),
                    m = 8,
                    p = (z, w) => [
                        a.x + z * Math.cos(an) - w * Math.sin(an),
                        a.y + z * Math.sin(an) + w * Math.cos(an),
                    ];
                g.strokeStyle = '#fff';
                g.lineWidth = 3;
                g.lineCap = g.lineJoin = 'round';
                g.beginPath();
                g.moveTo(...p(-m, 0));
                g.lineTo(...p(m, 0));
                g.moveTo(...p(2, -6));
                g.lineTo(...p(m, 0));
                g.lineTo(...p(2, 6));
                g.stroke();
            }
        }
        void W;
        void H;
    }
    /** Les anses amb el seu lloc a la pantalla, fora del paper, i cap on estiren. */
    function anses(G) {
        return M.anses(paper).map(a => {
            const L = Math.hypot(...a.n),
                f = [(-a.s * a.n[0]) / L, (-a.s * a.n[1]) / L],
                [x, y] = aX(G, a.lloc);
            return { ...a, x: x + f[0] * 21, y: y + f[1] * 21, dir: [-f[0], -f[1]] };
        });
    }
    function toca(x, y) {
        if (fase !== 'fa' && fase !== 'prepara') return;
        const G = geo(),
            q = queden();
        if (q.plecs > 0) {
            const a = anses(G)
                .map(z => ({ z, r: Math.hypot(z.x - x, z.y - y) }))
                .sort((p, r) => p.r - r.r)[0];
            if (a && a.r < 27) return cops.length ? J.diu(T.ordre) : plega(a.z);
        }
        const p = [((x - G.x) * M.L) / G.S, ((y - G.y) * M.L) / G.S],
            l = M.llocs(paper)
                .map(z => ({ z, r: Math.hypot(z[0] - p[0], z[1] - p[1]) }))
                .sort((a, b) => a.r - b.r)[0];
        if (!l || l.r > 0.75) return;
        const j = cops.findIndex(z => z[0] === l.z[0] && z[1] === l.z[1]);
        if (j >= 0) cops.splice(j, 1);
        else if (q.cops > 0) cops.push(l.z);
        else return J.diu(T.massa(limits().cops));
        botons();
        explica();
        E.dibuixa();
    }
    function munta(m) {
        mode = m;
        d = m === 'dia' ? J.dauDia('plega') : Base.dau(J.llavor());
        models = m === 'dia' ? M.delDia(d) : [];
        i = punts = prepara = 0;
        J.nouRecord('plega');
        ronda = 1;
        fulls = FULLS;
        acum = Array(m === '3' ? 3 : 2).fill(0);
        model = null;
        E = J.escena({ etiqueta: T.escena, pinta: (g, W, H) => paper && pinta(g, W, H), baixa: toca });
        comencaModel();
    }
    function portada(g, W, H, L) {
        const S = Math.min(W * 0.62, L * 0.84),
            x = W / 2 - S / 2,
            y = L * 0.52 - S / 2,
            u = S / 8,
            X = p => [x + p[0] * u, y + p[1] * u];
        J.poli(
            g,
            [
                [0, 0],
                [8, 0],
                [8, 8],
                [0, 8],
            ].map(X)
        );
        g.fillStyle = BLAU;
        g.fill();
        forats(
            g,
            X,
            u,
            [
                [2, 2],
                [4, 4],
                [2, 6],
                [1, 4],
                [4, 7],
                [4, 1],
            ],
            FONS
        );
        /* la cantonada de baix a la dreta, a mig plegar */
        J.poli(
            g,
            [
                [8.1, -0.1],
                [8.1, 8.1],
                [-0.1, 8.1],
            ].map(X)
        );
        g.fillStyle = FONS;
        g.fill();
        J.poli(
            g,
            [
                [8.02, 0],
                [6.4, 6.4],
                [0, 8.02],
            ]
                .map(X)
                .map(p => [p[0] + 4, p[1] + 7])
        );
        g.fillStyle = 'rgba(51,16,34,.25)';
        g.fill();
        J.poli(
            g,
            [
                [8, 0],
                [6.4, 6.4],
                [0, 8],
            ].map(X)
        );
        g.fillStyle = BLANC;
        g.fill();
    }
    J.afegeix({
        id: 'plega',
        modes: ['lliure', 'dia', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({
                mode,
                fase,
                i,
                intents,
                punts,
                fulls,
                acum,
                ronda,
                plecs: paper.plecs.length,
                cops: cops.length,
                model,
            }),
            solucio: () => M.resol(model.forats),
            anses: () => anses(geo()),
            lloc: p => aX(geo(), p),
        },
    });
})();
