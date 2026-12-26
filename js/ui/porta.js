/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/porta.js
 * ROL: Pantalla d'«Avui no entres». Arriba algú, diu una cosa certa i has de decidir
 *      si compleix totes les normes. En equip, cadascú vigila una norma.
 * ARQUITECTURA: Un SVG amb la porta, la cua i qui espera. En una pantalla ampla es veuen
 *      1000 × 420 unitats; en una d'estreta, 560 × 430, perquè la bafarada es pugui
 *      llegir (encaixa()). Els desplaçaments són atributs transform amb una transició al CSS.
 * DEPENDÈNCIES: Jocs, MotorPorta, Textos, TextosPorta
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        M = MotorPorta,
        T = TextosPorta,
        X = Textos.porta,
        { el, svg } = J;
    const ERRORS = 3,
        QUANTS = 5,
        COLORS = ['#fff1dc', '#8fd0ff', '#ffd23f', '#7fe0b0', '#ffab8f', '#d3bcff'];
    const TERRA = 344;
    let LLOC = 560,
        estret = false,
        frase = '',
        ull = null;
    let d, mode, nits, n, nit, k, punts, errors, fase, vots, caixa, qui, cua, fulla, bafarada, normes, fallen;

    const persones = () => (mode === '2' ? 2 : mode === '3' ? 3 : 0);
    const visitant = () => nit.cua[k];
    const val = () => (mode === 'dia' ? 20 : 10 * nit.normes.length);

    /** La figura o el nombre, amb cames, centrat a x = 0 i amb els peus a terra. mida: alçada. */
    function dibuixa(q, i, mida) {
        const color = COLORS[i % COLORS.length],
            gr = svg('g', {}),
            fosc = '#2a060c';
        const cames = (y, a) =>
            svg('path', {
                'd': `M${-a} ${y}v${mida * 0.17}h${-mida * 0.07}M${a} ${y}v${mida * 0.17}h${-mida * 0.07}`,
                'fill': 'none',
                'stroke': fosc,
                'stroke-width': mida * 0.042,
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
            });
        const baix = -mida * 0.17;
        if (typeof q === 'number') {
            const t = String(q),
                m = mida * (t.length > 2 ? 0.8 : 1.05);
            gr.append(
                cames(baix, mida * 0.17 * Math.min(2, t.length)),
                svg(
                    'text',
                    {
                        'x': 0,
                        'y': baix,
                        'text-anchor': 'middle',
                        'font-size': m,
                        'font-weight': 900,
                        'fill': color,
                        'font-family': 'Rubik, sans-serif',
                    },
                    t
                )
            );
            return gr;
        }
        const v = M.FIGURES[q];
        if (!v) {
            const r = mida * 0.4;
            gr.append(cames(baix - 2, mida * 0.13), svg('circle', { cx: 0, cy: baix - r, r, fill: color }));
            return gr;
        }
        const X = v.map(p => p[0]),
            Y = v.map(p => p[1]),
            w = Math.max(...X) - Math.min(...X),
            h = Math.max(...Y) - Math.min(...Y),
            s = Math.min((mida * 0.83) / h, (mida * 1.32) / w),
            cx = (Math.max(...X) + Math.min(...X)) / 2,
            y1 = Math.max(...Y),
            P = v.map(p => [(p[0] - cx) * s, (p[1] - y1) * s + baix]);
        /* les cames surten de sota la figura, a banda i banda del punt on toca a terra */
        const peu = P.filter(p => p[1] > baix - mida * 0.02),
            mx = peu.reduce((t, p) => t + p[0], 0) / peu.length,
            ampla =
                peu.length > 1
                    ? Math.min(mida * 0.17, (Math.max(...peu.map(p => p[0])) - Math.min(...peu.map(p => p[0]))) * 0.3)
                    : mida * 0.08,
            cg = cames(baix - (peu.length > 1 ? 1 : mida * 0.05), ampla);
        cg.setAttribute('transform', `translate(${mx} 0)`);
        gr.append(
            cg,
            svg('path', {
                'd': 'M' + P.map(p => p.map(z => z.toFixed(2)).join(' ')).join('L') + 'Z',
                'fill': color,
                'stroke': color,
                'stroke-width': 2,
                'stroke-linejoin': 'round',
            })
        );
        /* marques: costats iguals amb ratlletes i angles rectes amb un quadradet */
        const f = M.FIG[q],
            grups = [];
        f.costats.forEach((l, j) => {
            const g = grups.find(z => Math.abs(z.l - l) < 1e-6);
            g ? g.js.push(j) : grups.push({ l, js: [j] });
        });
        const m = P.length,
            sentit = Math.sign(P.reduce((t, p, j) => t + p[0] * P[(j + 1) % m][1] - P[(j + 1) % m][0] * p[1], 0));
        grups
            .filter(g => g.js.length > 1)
            .forEach((g, c) =>
                g.js.forEach(j => {
                    const a = P[j],
                        b = P[(j + 1) % m],
                        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
                        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
                        t = mida * 0.045;
                    for (let z = 0; z <= c; z++) {
                        const o = (z - c / 2) * mida * 0.045,
                            x = (a[0] + b[0]) / 2 + u[0] * o,
                            y = (a[1] + b[1]) / 2 + u[1] * o;
                        gr.append(
                            svg('path', {
                                'd': `M${x - u[1] * t} ${y + u[0] * t}L${x + u[1] * t} ${y - u[0] * t}`,
                                'stroke': fosc,
                                'stroke-width': mida * 0.022,
                                'stroke-linecap': 'round',
                            })
                        );
                    }
                })
            );
        f.angles.forEach((a, j) => {
            if (Math.abs(a - 90) > 1e-6) return;
            const p = P[j],
                dir = z => {
                    const q2 = P[(j + z + m) % m],
                        L = Math.hypot(q2[0] - p[0], q2[1] - p[1]);
                    return [((q2[0] - p[0]) / L) * mida * 0.095, ((q2[1] - p[1]) / L) * mida * 0.095];
                },
                [e, g] = [dir(1), dir(-1)];
            gr.append(
                svg('path', {
                    'd': `M${p[0] + e[0]} ${p[1] + e[1]}L${p[0] + e[0] + g[0]} ${p[1] + e[1] + g[1]}L${p[0] + g[0]} ${p[1] + g[1]}`,
                    'fill': 'none',
                    'stroke': fosc,
                    'stroke-width': mida * 0.02,
                })
            );
        });
        void sentit;
        return gr;
    }
    /** Text en línies de «ample» lletres com a màxim. */
    function linies(t, ample) {
        const o = [''];
        for (const p of t.split(' '))
            (o[o.length - 1] + ' ' + p).trim().length > ample
                ? o.push(p)
                : (o[o.length - 1] = (o[o.length - 1] + ' ' + p).trim());
        return o;
    }
    function diuFigura(text) {
        frase = text;
        const m = estret ? 25 : 22,
            L = linies(text, 25),
            h = L.length * m * 1.23 + 26,
            w = Math.max(...L.map(l => l.length)) * m * 0.53 + 40,
            x = estret ? 616 - w : LLOC + 70,
            y = estret ? 122 - h : 22,
            /* la punta surt de sota i baixa cap a qui parla */
            p = estret ? Math.max(30, Math.min(w - 60, LLOC - x - 14)) : 26,
            punta = estret ? 'l-14 30l-14 -30' : 'l-30 34l4 -34';
        bafarada.replaceChildren(
            svg('path', {
                d: `M${x + 14} ${y}h${w - 28}q14 0 14 14v${h - 28}q0 14 -14 14H${x + p + 26}${punta}H${x + 14}q-14 0 -14 -14v${-(h - 28)}q0 -14 14 -14z`,
                fill: '#fff',
            }),
            ...L.map((l, i) =>
                svg(
                    'text',
                    {
                        'x': x + w / 2,
                        'y': y + 12 + m * (1 + i * 1.23),
                        'text-anchor': 'middle',
                        'font-size': m,
                        'font-weight': 600,
                        'fill': '#3d0710',
                        'font-family': 'Rubik, sans-serif',
                    },
                    l
                )
            )
        );
    }
    /** Tria l'enquadrament segons l'espai i, si ha canviat, torna a col·locar-ho tot. */
    function encaixa() {
        const w = caixa.clientWidth,
            h = caixa.clientHeight;
        if (!w || !h) return;
        const e = w < h * 1.6 || w < 700;
        if (e === estret && caixa.hasAttribute('viewBox')) return;
        estret = e;
        LLOC = e ? 470 : 560;
        caixa.setAttribute('viewBox', e ? '70 -10 560 430' : '0 0 1000 420');
        if (!nit) return;
        pintaCua();
        if (fase === 'decideix') {
            mou(qui.firstChild, LLOC);
            diuFigura(frase);
        }
    }
    const mou = (e, x) => e.setAttribute('transform', `translate(${x} ${TERRA})`);

    function marcador() {
        const cors = Array.from({ length: ERRORS }, (_, i) => (i < errors ? '×' : '·')).join(' ');
        if (mode === 'dia') J.marcaDia(X.nitDe(n + 1, nits.length), punts);
        else {
            J.solitari(punts, 'porta' + mode);
            J.$('marca').prepend(el('small', { 'aria-label': X.errorsDe(errors, ERRORS) }, X.errors, ' ', cors));
        }
    }
    function pintaNormes(nova) {
        normes.replaceChildren(
            ...nit.normes.map((x, i) => {
                const li = el(
                    'li',
                    {
                        class:
                            (nova && i === nit.normes.length - 1 ? 'nova ' : '') +
                            (fallen && fallen.includes(i) ? 'falla' : ''),
                    },
                    el('span', {}, T.norma(x))
                );
                if (persones() && fase === 'decideix')
                    li.append(
                        ...[true, false].map(v =>
                            J.boto(
                                v ? X.si : X.no,
                                () => {
                                    vots[i] = v;
                                    pintaNormes();
                                    if (vots.every(z => z !== null)) decideix(vots.every(Boolean));
                                },
                                {
                                    'aria-pressed': String(vots[i] === v),
                                    'aria-label': `${Textos.comu.persona(i + 1)}: ${v ? X.siLlarg : X.noLlarg}`,
                                }
                            )
                        )
                    );
                if (persones()) li.prepend(el('small', {}, Textos.comu.persona(i + 1)));
                return li;
            })
        );
    }
    function comencaNit() {
        if (mode === 'dia') nit = nits[n];
        else if (persones()) nit = M.nit(d, n % 2 ? 'nombres' : 'figures', persones(), QUANTS);
        else {
            /* tres nits amb figures i tres amb nombres; cada nit s'hi afegeix una norma */
            const de = Math.floor(n / 3) % 2 ? 'nombres' : 'figures',
                q = (n % 3) + 1;
            nit = M.nit(d, de, q, QUANTS, q > 1 && nit ? nit.normes : []);
        }
        k = 0;
        fallen = null;
        pintaCua();
        arriba(true);
    }
    function pintaCua() {
        /* els nombres són més amples que les figures: a la cua es fan més petits perquè no es tapin */
        const nombres = nit.de === 'nombres',
            x0 = LLOC + (estret ? 160 : 190) + (nombres ? 25 : 0);
        cua.replaceChildren(
            ...nit.cua.slice(k + 1, k + 4).map((q, i) =>
                svg(
                    'g',
                    {
                        transform: `translate(${x0 + i * (nombres ? 136 : 118)} ${TERRA})`,
                        opacity: 0.55 - i * 0.12,
                    },
                    dibuixa(q, k + 1 + i, nombres ? 84 : 118)
                )
            )
        );
    }
    function arriba(nova) {
        fase = 'decideix';
        vots = nit.normes.map(() => null);
        fallen = null;
        const f = svg('g', { class: 'camina' }, dibuixa(visitant(), k, 190));
        mou(f, 1120);
        qui.replaceChildren(f);
        requestAnimationFrame(() => requestAnimationFrame(() => mou(f, LLOC)));
        diuFigura(T.diu(visitant(), d));
        pintaNormes(nova);
        marcador();
        J.diu(
            nova && n === 0
                ? (persones() ? X.iniciEquip : X.inici) + ' ' + X.marques
                : nova
                  ? nit.normes.length > 1 && !persones() && mode !== 'dia'
                      ? X.nitNorma
                      : X.nit
                  : ' '
        );
        if (persones()) J.accions();
        else
            J.accions(
                J.boto(X.passa, () => decideix(true), { class: 'ple' }),
                J.boto(X.fora, () => decideix(false))
            );
    }
    function decideix(passa) {
        if (fase !== 'decideix') return;
        fase = 'mira';
        const q = visitant(),
            N = nit.normes,
            ok = N.map(x => M.compleix(x, q)),
            entra = ok.every(Boolean),
            be = persones() ? vots.every((v, i) => v === ok[i]) : passa === entra,
            f = qui.firstChild;
        J.accions();
        /* la norma que s'explica es marca: la que no compleix o, si havia d'entrar, la que més costa de llegir */
        const dura = Math.max(0, N.length > 1 ? N.findIndex(x => /^si|O/.test(x.id)) : 0);
        fallen = be
            ? null
            : persones()
              ? N.map((_, i) => i).filter(i => vots[i] !== ok[i])
              : entra
                ? [dura]
                : N.map((_, i) => i).filter(i => !ok[i]);
        let t;
        if (be) punts += val();
        else {
            errors++;
            if (persones()) {
                const i = fallen[0];
                t = ok[i] ? X.compleix(T.norma(N[i]), T.si(N[i], q)) : X.noCompleix(T.norma(N[i]), T.no(N[i], q));
            } else if (entra) t = X.havia(T.si(N[dura], q));
            else t = X.noHavia(T.no(N[ok.indexOf(false)], q));
        }
        pintaNormes();
        marcador();
        bafarada.replaceChildren();
        if (be)
            bafarada.append(
                svg(
                    'text',
                    {
                        'x': LLOC,
                        'y': 90,
                        'text-anchor': 'middle',
                        'font-size': 46,
                        'font-weight': 800,
                        'fill': '#fff',
                        'font-family': 'Rubik, sans-serif',
                    },
                    '+' + val()
                )
            );
        const cap = passa && (!persones() || entra);
        if (cap) {
            fulla.forEach((x, i) => x.setAttribute('transform', `translate(${i ? 74 : -74} 0)`));
            mou(f, 205);
        } else mou(f, 1180);
        J.diu(
            !be
                ? t
                : cap
                  ? X.entra
                  : X.marxa(
                        T.nom(q).replace(/^./, z => z.toUpperCase()),
                        T.no(N[ok.indexOf(false)], q)
                    )
        );
        const seg = () => {
            fulla.forEach(x => x.setAttribute('transform', 'translate(0 0)'));
            if (mode !== 'dia' && errors >= ERRORS) return acaba();
            if (k + 1 < nit.cua.length) {
                k++;
                pintaCua();
                arriba();
            } else if (mode === 'dia' && n + 1 === nits.length) acaba();
            else {
                n++;
                comencaNit();
            }
        };
        if (be) J.espera(cap ? 900 : 1900, seg);
        else J.accions(J.boto(X.continua, seg, { class: 'ple' }));
    }
    function acaba() {
        fase = 'fi';
        qui.replaceChildren();
        cua.replaceChildren();
        bafarada.replaceChildren();
        J.diu(
            mode === 'dia'
                ? J.acabaDia('porta', punts)
                : X.final + ' ' + (persones() ? X.totalEquip : X.total)(J.num(punts)) + J.record(punts)
        );
        marcador();
        J.accions(mode === 'dia' ? J.surtDia('porta') : J.boto(Textos.comu.altra, () => munta(mode), { class: 'ple' }));
    }
    /** La paret, el terra i la porta. Torna també les dues fulles, que s'obren. */
    function local() {
        const f = [0, 1].map(i =>
            svg(
                'g',
                { class: 'fulla' },
                svg('rect', { x: i ? 206 : 126, y: 96, width: 78, height: 246, fill: '#f0ae38' }),
                svg('rect', { x: i ? 216 : 136, y: 108, width: 58, height: 96, fill: '#d8942a' }),
                svg('circle', { cx: i ? 218 : 192, cy: 232, r: 7, fill: '#5c0f1a' })
            )
        );
        const id = 'porta-marc';
        return {
            fulla: f,
            fons: [
                svg('rect', { x: -3000, y: TERRA - 4, width: 7000, height: 400, fill: '#5a0d19' }),
                svg('rect', { x: 108, y: 78, width: 194, height: 264, fill: '#2a060c' }),
                svg('rect', { x: 126, y: 96, width: 158, height: 246, fill: '#ffe2a6' }),
                svg('clipPath', { id }, svg('rect', { x: 126, y: 96, width: 158, height: 246 })),
                svg('g', { 'clip-path': `url(#${id})` }, f),
            ],
        };
    }
    function munta(m) {
        mode = m;
        d = m === 'dia' ? J.dauDia('porta') : Base.dau(J.llavor());
        nits = m === 'dia' ? M.delDia(d) : [];
        n = punts = errors = 0;
        J.nouRecord('porta' + mode);
        nit = null;
        const L = local();
        fulla = L.fulla;
        qui = svg('g', {});
        cua = svg('g', {});
        bafarada = svg('g', {});
        normes = el('ul', { 'class': 'normes', 'aria-label': X.normes });
        caixa = svg(
            'svg',
            { 'role': 'img', 'aria-label': X.escena, 'preserveAspectRatio': 'xMidYMax meet' },
            L.fons,
            cua,
            qui,
            bafarada
        );
        J.$('tauler').replaceChildren(el('div', { class: 'porta' }, normes, caixa));
        encaixa();
        comencaNit();
        encaixa(); // les normes ja ocupen el seu lloc
        if (ull) ull.disconnect();
        ull = new ResizeObserver(encaixa);
        ull.observe(caixa);
    }
    /** La portada és un SVG passat a canvas: es dibuixa a mà amb les mateixes formes. */
    function portada(g, W, H, L) {
        const y0 = L - 12,
            s = Math.min(W / 335, (y0 - 10) / 178),
            x0 = W / 2 - 160 * s;
        g.fillStyle = '#5a0d19';
        g.fillRect(0, y0, W, H - y0);
        g.fillStyle = '#2a060c';
        g.fillRect(x0, y0 - 172 * s, 122 * s, 172 * s);
        g.fillStyle = '#f0ae38';
        g.fillRect(x0 + 11 * s, y0 - 161 * s, 48 * s, 161 * s);
        g.fillRect(x0 + 63 * s, y0 - 161 * s, 48 * s, 161 * s);
        g.fillStyle = '#5c0f1a';
        for (const x of [50, 72]) {
            g.beginPath();
            g.arc(x0 + x * s, y0 - 74 * s, 4.5 * s, 0, 7);
            g.fill();
        }
        const cos = (v, cx, color) => {
            g.strokeStyle = '#2a060c';
            g.lineWidth = 5 * s;
            g.lineCap = g.lineJoin = 'round';
            for (const z of [-13, 13]) {
                g.beginPath();
                g.moveTo(x0 + (cx + z) * s, y0 - 22 * s);
                g.lineTo(x0 + (cx + z) * s, y0 + 6 * s);
                g.lineTo(x0 + (cx + z - 8) * s, y0 + 6 * s);
                g.stroke();
            }
            J.poli(
                g,
                v.map(([x, y]) => [x0 + (cx + x) * s, y0 + (y - 18) * s])
            );
            g.fillStyle = color;
            g.fill();
        };
        cos(
            [
                [-37, 0],
                [37, 0],
                [37, -74],
                [-37, -74],
            ],
            190,
            COLORS[0]
        );
        cos(
            [
                [0, 0],
                [30, -46],
                [0, -92],
                [-30, -46],
            ],
            285,
            COLORS[1]
        );
    }
    J.afegeix({
        id: 'porta',
        modes: ['lliure', 'dia', '2', '3'],
        munta,
        portada,
        proves: {
            estat: () => ({ mode, fase, n, k, punts, errors, visitant: nit && visitant(), normes: nit && nit.normes }),
            bo: () => M.entra(nit.normes, visitant()),
            votsBons: () => nit.normes.map(x => M.compleix(x, visitant())),
        },
    });
})();
