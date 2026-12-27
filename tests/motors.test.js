/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: tests/motors.test.js
 * ROL: Proves de les regles dels sis jocs, sense navegador.
 * ÚS: node tests/motors.test.js
 * ============================================================================
 */
'use strict';
const m = n => require('../js/motor/' + n + '.js');
const Base = m('base'),
    T = m('talla'),
    P = m('palanca'),
    F = m('forat'),
    R = m('rajoles'),
    G = m('plega'),
    D = m('porta'),
    X = require('../js/ui/textos-porta.js');
const { suite, ok, finish } = require('./harness');
const prop = (a, b, e = 1e-9) => Math.abs(a - b) < e;

suite('Base');
{
    const a = Base.dau('x'),
        b = Base.dau('x');
    ok(
        'la mateixa llavor dona el mateix',
        Array.from({ length: 50 }, () => a(100)).join() === Array.from({ length: 50 }, () => b(100)).join()
    );
    const d = Base.dau('dau'),
        c = Array(6).fill(0);
    for (let i = 0; i < 60000; i++) c[d(6)]++;
    ok(
        'el dau és equilibrat',
        c.every(x => Math.abs(x - 10000) < 450),
        c.join()
    );
    ok('dates seguides, partides diferents', Base.dau('2026-12-26talla')(1e6) !== Base.dau('2026-12-27talla')(1e6));
    ok('data local', Base.avui(new Date(2026, 0, 5, 0, 30)) === '2026-01-05');
}

suite('Talla i tria');
{
    const mitja = v => v.every(x => Number.isInteger(2 * x));
    for (const f of T.FAMILIES) {
        const d = Base.dau('t' + f);
        let pit = 0,
            dins = true,
            mitjos = true,
            min = 1e9;
        for (let i = 0; i < 700; i++) {
            const g = T.figura(d, f),
                A = g.parts.reduce((s, q) => s + T.mida(q), 0);
            min = Math.min(min, A);
            dins = dins && g.parts.every(q => q.p.every(([x, y]) => x >= 1 && x <= 23 && y >= 1 && y <= 13));
            if (f !== 'lliure') {
                mitjos = mitjos && g.claus.every(mitja);
                const rs =
                    g.claus.length === 2
                        ? [T.recta(...g.claus)]
                        : [
                              [1, 0],
                              [0, 1],
                              [2, 3],
                              [-5, 2],
                          ].map(u => T.recta(g.claus[0], [g.claus[0][0] + u[0], g.claus[0][1] + u[1]]));
                for (const r of rs) {
                    const t = T.talla(g, r);
                    pit = Math.max(pit, t ? t.d : 99);
                }
            }
            const n = [Math.cos(i), Math.sin(i)],
                e = T.exacta(g, n),
                t = T.talla(g, e);
            if (t) {
                const s = t.trossos[0].pc;
                if (!prop(s, 50, 1e-6)) pit = 99;
            }
        }
        ok(f + ': el tall per les claus és exacte (o la bisecció el troba)', pit < 1e-6, 'pitjor ' + pit);
        ok(f + ': cap a dins del tauler', dins);
        ok(f + ': claus a mig quadret', mitjos);
        ok(f + ': prou gran', min >= 45, min);
    }
    const q = T.figura(Base.dau(3), 'paral'),
        t = T.talla(q, T.recta([0, 5], [24, 6]));
    ok('els dos trossos sumen 100', !t || prop(t.trossos[0].pc + t.trossos[1].pc, 100, 1e-9));
    ok('una recta que no toca la figura no talla', T.talla(q, T.recta([0, 0], [24, 0])) === null);
    ok('punts', T.punts(0) === 100 && T.punts(0.4) === 96 && T.punts(12) === 0);
    ok(
        'el triangle pel baricentre, paral·lel a un costat, deixa 4/9',
        (() => {
            const g = {
                    parts: [
                        {
                            p: [
                                [0, 0],
                                [12, 0],
                                [3, 9],
                            ],
                            f: [],
                        },
                    ],
                },
                u = T.talla(g, T.recta([0, 3], [5, 3]));
            return prop(Math.min(u.trossos[0].pc, u.trossos[1].pc), 400 / 9, 1e-9);
        })()
    );
    ok('delDia: cinc figures', T.delDia(Base.dau('2026-12-26')).length === 5);
}

suite('La palanca');
{
    const d = Base.dau('p');
    let cauSense = 0,
        bo = true;
    const g = [0, 0, 0];
    for (let i = 0; i < 400; i++) {
        let e = P.inici(2, d);
        const jocs = [];
        while (!P.acabada(e)) {
            const S = P.segures(e),
                j = P.maquina(e, 1 + d(3), d);
            if (S.length && Math.abs(j.m) > e.limit) cauSense++;
            const f = P.juga(e, j.k, j.w);
            if (f.m !== e.m + j.w * P.pos(j.k)) bo = false;
            e = f;
        }
        if (e.cau >= 0 && e.punts[e.cau] !== 0) bo = false;
        if (e.m !== e.caselles.reduce((s, c, k) => s + (c ? c.w * P.pos(k) : 0), 0)) bo = false;
    }
    ok('la màquina no fa caure la barra si té una jugada segura', !cauSense, cauSense);
    ok('el moment i els punts quadren', bo);
    for (let i = 0; i < 240; i++) {
        let e = P.inici(2, d);
        while (!P.acabada(e)) {
            const j = P.maquina(e, 4, d);
            e = P.juga(e, j.k, j.w);
        }
        const w = P.guanyen(e);
        g[w.length > 1 ? 2 : w[0]]++;
    }
    console.log(
        `   nivell 4 contra nivell 4 amb pes gris: guanya qui comença ${g[0]}, qui segueix ${g[1]}, empat ${g[2]}`
    );
    ok('ningú no guanya més del 70 %', Math.max(g[0], g[1]) < 168, g.join());
    for (let alt = 2; alt <= P.NIVELLS; alt++) {
        const n = [0, 0],
            N = alt < 5 ? 200 : 100;
        for (let i = 0; i < N; i++) {
            let e = P.inici(2, d);
            while (!P.acabada(e)) {
                const j = P.maquina(e, e.torn === i % 2 ? alt : alt - 1, d);
                e = P.juga(e, j.k, j.w);
            }
            const w = P.guanyen(e);
            if (w.length === 1) n[w[0] === i % 2 ? 0 : 1]++;
        }
        console.log(`   nivell ${alt} contra nivell ${alt - 1}: ${n.join(' a ')}`);
        ok(`el nivell ${alt} juga millor que el ${alt - 1}`, n[0] > 1.25 * n[1], n.join(' a '));
    }
}

suite('El forat');
{
    ok(
        'gir positiu: antihorari vist des de la punta de l’eix',
        F.gira([[0, 2, 0]], 0, 1)[0].join() === '0,0,2' &&
            F.gira([[0, 0, 2]], 1, 1)[0].join() === '2,0,0' &&
            F.gira([[2, 0, 0]], 2, 1)[0].join() === '0,2,0'
    );
    let mx = 0,
        bo = true,
        n = 0;
    for (const L of Object.values(F.LLISTES))
        for (const c of L) {
            n++;
            for (const [t, v] of F.mapa(c)) {
                mx = Math.max(mx, v.n);
                let q = c;
                for (const [e, s] of v.cami) q = F.gira(q, e, s);
                if (F.silueta(q).join(' ') !== t || v.cami.length !== v.n) bo = false;
            }
            if (new Set(c.map(String)).size !== c.length) bo = false;
        }
    ok(`cap silueta demana més de 3 girs (${n} peces)`, mx === 3, mx);
    ok('els camins hi porten', bo);
    const d = Base.dau('f');
    let e = true;
    for (let i = 0; i < 300; i++) {
        const p = F.lliure(d, i % 12),
            v = F.mapa(p.peca).get(p.forat.join(' '));
        if (!v || v.n !== p.girs || F.passa(p.peca, p.forat)) e = false;
    }
    ok('cada paret demana els girs que diu', e);
    ok('punts', F.punts(2, 2) === 100 && F.punts(4, 2) === 50);
}

suite('Rajoles');
{
    let t = R.buit();
    let r = R.posa(t, { x: 0, y: 0, w: 8, h: 2 }, 16, 1);
    ok('dues files de cop: 16 + 30', r.punts === 46 && r.files.length === 2 && r.net.flat().every(c => !c));
    r = R.posa(t, { x: 0, y: 0, w: 4, h: 4 }, 16, 1);
    ok('sense línies', r.punts === 16 && r.net.flat().filter(Boolean).length === 16);
    ok('l’11 i el 13 no hi caben mai', !R.llocs(t, 11).length && !R.llocs(t, 13).length);
    ok(
        'tots els nombres del joc hi caben',
        R.NOMBRES.every(n => R.llocs(t, n).length)
    );
    ok(
        'el 7 només pot ser una tira',
        R.llocs(t, 7).every(l => l.w === 1 || l.h === 1)
    );
}

suite('Plega i forada');
{
    const d = Base.dau('g');
    let e1 = true,
        e2 = true,
        e3 = true,
        e4 = true,
        cnt = {};
    for (let i = 0; i < 400; i++) {
        const [p, c] = [
                [1, 1],
                [2, 1],
                [1, 2],
                [2, 2],
                [3, 1],
                [3, 2],
                [2, 3],
            ][i % 7],
            M = G.model(d, p, c),
            s = G.resol(M.forats);
        cnt[p + '' + c] = (cnt[p + '' + c] || 0) + M.forats.length;
        if (G.clau(G.obre(s.plecs, s.cops)) !== G.clau(M.forats)) e1 = false;
        if (s.plecs.length !== p || s.cops.length !== c) e2 = false;
        if (!M.forats.every(q => q.every(v => Number.isInteger(v) && v >= 1 && v <= 7))) e3 = false;
        /* comprovació independent: cap paper amb menys plecs no ho fa amb els mateixos cops */
        for (const q of G.PAPERS)
            if (q.plecs.length < p) {
                const falten = new Set(M.forats.map(z => G.clau([z])));
                let k = 0,
                    va = true;
                while (va && falten.size) {
                    const z = [...falten][0].split(',').map(Number);
                    k++;
                    for (const w of G.obre(q.plecs, [G.cau(q.plecs, z)])) va = falten.delete(G.clau([w])) && va;
                }
                if (va && k <= c) e4 = false;
            }
    }
    ok('la solució fa el model', e1);
    ok('plecs i cops justos', e2);
    ok('forats a punts enters de dins', e3);
    ok('amb menys plecs no es pot', e4);
    let e5 = true;
    for (let i = 0; i < 300; i++) {
        let p = G.sencer();
        const a = [d(100), d(100), d(100)];
        const area = [64, 32, 16, 8];
        for (let k = 0; k < 3; k++) {
            const A = G.anses(p);
            p = G.plega(p, A[a[k] % A.length]);
            if (!prop(Math.abs(T.area(p.regio)), area[k + 1])) e5 = false;
        }
        for (const q of G.llocs(p)) {
            const O = G.obre(p.plecs, [q]);
            if (8 % O.length || !O.every(z => G.clau([G.cau(p.plecs, z)]) === G.clau([q]))) e5 = false;
        }
        if (G.anses(p).length) e5 = false;
    }
    ok('cada plec fa la meitat i cada òrbita divideix 8', e5);
    ok('punts', G.punts(1) === 100 && G.punts(4) === 25);
}

suite('Avui no entres');
{
    const q = D.FIG,
        V = {},
        s2 = D.FIGURES;
    /* taula escrita a mà, independent del codi: qui compleix cada norma */
    const Q4 =
            'quadrat quadratCanto rectangle rectangleInclinat rombe romboide trapeziIsosceles trapeziRectangle estel irregular fletxa',
        RECT = 'quadrat quadratCanto rectangle rectangleInclinat',
        PAR = RECT + ' rombe romboide',
        TRI = 'equilater isosceles rectangleIsosceles rectangleEscale obtusangle',
        REC = RECT + ' trapeziRectangle rectangleIsosceles rectangleEscale',
        IG = 'quadrat quadratCanto rombe equilater pentagon hexagon hexagonEstirat';
    const TOTS = Object.keys(s2),
        menys = (a, b) =>
            a
                .split(' ')
                .filter(x => !b.split(' ').includes(x))
                .join(' '),
        ALL = TOTS.join(' ');
    Object.assign(V, {
        quadrilaters: Q4,
        rectangles: RECT,
        rombes: 'quadrat quadratCanto rombe',
        quadrats: 'quadrat quadratCanto',
        paralelograms: PAR,
        isosceles: 'equilater isosceles rectangleIsosceles',
        regulars: 'quadrat quadratCanto equilater pentagon hexagon',
        algunRecte: REC,
        costatsIguals: IG,
        algunParalel: PAR + ' trapeziIsosceles trapeziRectangle hexagon hexagonEstirat',
        algunEix:
            'quadrat quadratCanto rectangle rectangleInclinat rombe trapeziIsosceles estel fletxa equilater isosceles rectangleIsosceles pentagon hexagon hexagonEstirat cercle',
        capObtus: RECT + ' equilater isosceles rectangleIsosceles rectangleEscale',
        capParalelogram: menys(ALL, PAR),
        siQuatreRecte: menys(ALL, menys(Q4, REC)),
        siCostatsAngles: menys(ALL, 'rombe hexagonEstirat'),
        quatreORecte: Q4 + ' rectangleIsosceles rectangleEscale',
    });
    for (const [id, v] of Object.entries(V)) {
        const o = TOTS.filter(x => D.serveix(id, x) && D.compleix({ id }, x))
                .sort()
                .join(' '),
            esp = v
                .split(' ')
                .filter(x => D.serveix(id, x))
                .sort()
                .join(' ');
        ok('norma ' + id, o === esp, `\n    surt ${o}\n    toca ${esp}`);
    }
    ok(
        'totes les normes de figures són a la taula',
        Object.keys(D.NORMES)
            .filter(i => D.NORMES[i].de === 'figures')
            .every(i => V[i])
    );
    /* cada frase d'una figura, comprovada amb la geometria */
    const v = id => s2[id],
        dg = id => {
            const p = v(id),
                a = [p[2][0] - p[0][0], p[2][1] - p[0][1]],
                b = [p[3][0] - p[1][0], p[3][1] - p[1][1]];
            return {
                ig: prop(Math.hypot(...a), Math.hypot(...b), 1e-6),
                perp: prop(a[0] * b[0] + a[1] * b[1], 0, 1e-6),
            };
        };
    const pr = [
        [/diagonals són iguals/, i => dg(i).ig],
        [/diagonals són perpendiculars/, i => dg(i).perp],
        [
            /quatre angles rectes|angles fan 90°|angles (són|continuen sent) (rectes|els de sempre)/,
            i => q[i].rectes === 4,
        ],
        [/quatre costats iguals/, i => q[i].n === 4 && q[i].costatsIguals],
        [/tres costats iguals/, i => q[i].n === 3 && q[i].costatsIguals],
        [/sis costats iguals/, i => q[i].n === 6 && q[i].costatsIguals],
        [/quatre eixos/, i => q[i].eixos === 4],
        [/cinc eixos/, i => q[i].eixos === 5],
        [/un eix de/, i => q[i].eixos === 1],
        [/infinits eixos/, i => q[i].eixos === Infinity],
        [/paral·lels dos a dos/, i => q[i].n === 4 && q[i].paral === 2],
        [/dos costats paral·lels/, i => q[i].paral >= 1],
        [/costats oposats paral·lels/, i => q[i].n === 6 && q[i].paral === 3],
        [
            /angles oposats són iguals/,
            i => prop(q[i].angles[0], q[i].angles[2], 1e-6) && prop(q[i].angles[1], q[i].angles[3], 1e-6),
        ],
        [/dos angles rectes/, i => q[i].rectes === 2],
        [/un angle recte i dos costats/, i => q[i].rectes === 1 && q[i].parella],
        [/sumen 360°/, i => q[i].n === 4],
        [/sumen 180°/, i => q[i].n === 3],
        [/quatre costats\. Compta/, i => q[i].n === 4],
        [/No tinc dos costats iguals/, i => !q[i].parella],
        [
            /dues parelles/,
            i => prop(q[i].costats[0], q[i].costats[3], 1e-6) && prop(q[i].costats[1], q[i].costats[2], 1e-6),
        ],
        [/angles fan 60°/, i => q[i].angles.every(a => prop(a, 60, 1e-6))],
        [/fan 108°/, i => q[i].angles.every(a => prop(a, 108, 1e-6))],
        [/fan 120°/, i => q[i].angles.every(a => prop(a, 120, 1e-6))],
        [/^Tinc dos costats iguals/, i => q[i].parella],
        [/meitat d’un quadrat/, i => q[i].rectes === 1 && q[i].parella],
        [/meitat d’un rectangle|triangle rectangle/, i => q[i].n === 3 && q[i].rectes === 1],
        [/trapezi rectangle/, i => q[i].rectes === 2 && q[i].paral === 1],
        [/cap angle obtús/, i => !q[i].obtus],
        [/vaig de cantó, i què/, i => i === 'quadratCanto'],
    ];
    for (const [id, F_] of Object.entries(X.DIU))
        for (const f of F_) {
            const c = pr.filter(([re]) => re.test(f));
            ok(
                `«${f}» és cert per a ${id} i s'ha comprovat`,
                c.length && c.every(([, g]) => g(id)),
                c.length + ' comprovacions'
            );
        }
    ok(
        'totes les figures parlen i tenen nom',
        TOTS.every(i => X.DIU[i] && X.NOM[i])
    );
    ok(
        'totes les normes tenen rètol, sí i no',
        Object.keys(D.NORMES).every(i => X.NORMA[i] && X.SI[i] && X.NO[i])
    );
    /* frases de nombres: es reinterpreten i es comproven */
    let bo = true;
    for (let n = 1; n <= 100; n++)
        for (const f of X.diuNombre(n)) {
            let c, r;
            if ((c = f.match(/^Soc (\d+) · (\d+)\.$/))) r = c[1] * c[2] === n && +c[1] > 1 && +c[2] > 1;
            else if ((c = f.match(/^Acabo en (\d)/))) r = n % 10 === +c[1];
            else if ((c = f.match(/sumen (\d+)/))) r = [...String(n)].reduce((s, x) => s + +x, 0) === +c[1];
            else if (/^No soc múltiple/.test(f)) r = n % 2 && n % 3 && n % 5;
            else if (/^Soc senar/.test(f)) r = n % 2 === 1;
            else if (/^Soc parell/.test(f)) r = n % 2 === 0;
            else r = n < 3;
            if (!r) {
                bo = false;
                console.log(n, f);
            }
        }
    ok('les frases dels nombres són certes', bo);
    /* el perquè sempre existeix, no diu undefined ni NaN, i les igualtats que escriu són certes */
    let txt = true,
        llarg = 0;
    const mira = (s, n) => {
        if (/undefined|NaN|null|\[object/.test(s) || !/\.$/.test(s)) {
            txt = false;
            console.log('   text dolent:', s);
        }
        llarg = Math.max(llarg, s.split(/\s+/).length);
        for (const c of s.matchAll(/(?:Soc|És|soc) (\d+) · ([\d.]+)/g))
            if (c[1] * c[2] !== n) {
                txt = false;
                console.log('   igualtat falsa:', n, s);
            }
        for (const c of s.matchAll(/^(\d+) és (\d+) · (\d+)/g))
            if (+c[1] !== c[2] * c[3]) {
                txt = false;
                console.log('   igualtat falsa', s);
            }
    };
    for (const [id, N] of Object.entries(D.NORMES))
        for (const k of N.ks || [undefined])
            for (const x of N.de === 'figures'
                ? TOTS.filter(i => D.serveix(id, i))
                : Array.from({ length: 100 }, (_, i) => i + 1)) {
                const z = { id, k };
                mira(D.compleix(z, x) ? X.si(z, x) : X.no(z, x), x);
            }
    ok('tots els perquès estan ben escrits', txt);
    /* Els perquès són certs: cada afirmació es reconeix pel text i es comprova amb la geometria. */
    const NUM = { un: 1, dos: 2, tres: 3, quatre: 4, cinc: 5, sis: 6 };
    const t = '(?:té|tinc)',
        si_ = '(?<!no )' + t + ' ',
        no_ = 'no ' + t + ' ';
    const AF = [
        [si_ + 'quatre costats', f => f.n === 4],
        [no_ + 'quatre costats', f => f.n !== 4],
        [no_ + 'cap costat|no és un polígon', f => f.n === 0],
        [no_ + 'cap angle recte|ni cap angle recte', f => f.rectes === 0],
        ['només té dos angles rectes', f => f.rectes === 2],
        [si_ + 'els quatre angles rectes|costats iguals i els quatre angles rectes', f => f.rectes === 4],
        ['ni els quatre angles rectes', f => f.rectes !== 4],
        [si_ + 'els quatre costats iguals', f => f.n === 4 && f.costatsIguals],
        [no_ + 'els quatre costats iguals', f => f.n === 4 && !f.costatsIguals],
        [si_ + 'tots els costats iguals', f => f.n > 0 && f.costatsIguals],
        [no_ + 'tots els costats iguals', f => f.n > 0 && !f.costatsIguals],
        [no_ + 'tots els angles iguals|ni tots els angles iguals', f => f.n > 0 && !f.anglesIguals],
        [si_ + 'tots els angles iguals|iguals i tots els angles iguals', f => f.n > 0 && f.anglesIguals],
        ['només té una parella de costats|' + si_ + 'una parella de costats', f => f.paral === 1],
        [si_ + 'més d’una parella', f => f.paral > 1],
        [no_ + 'cap parella de costats|' + no_ + 'dos costats paral', f => f.n > 0 && f.paral === 0],
        [si_ + 'els costats paral·lels dos a dos', f => f.n === 4 && f.paral === 2],
        [no_ + 'els costats paral·lels dos a dos', f => f.n === 4 && f.paral !== 2],
        ['(?<!no )(?:soc|és) un paral·lelogram', f => f.n === 4 && f.paral === 2],
        ['no soc un paral·lelogram', f => !(f.n === 4 && f.paral === 2)],
        ['soc un rectangle', f => f.n === 4 && f.rectes === 4],
        ['soc un rombe', f => f.n === 4 && f.costatsIguals],
        ['soc un quadrat', f => f.n === 4 && f.rectes === 4 && f.costatsIguals],
        [si_ + 'dos costats iguals', f => f.parella],
        [no_ + 'dos costats iguals', f => !f.parella],
        ['el tercer també ho és', f => f.n === 3 && f.costatsIguals],
        ['no és un triangle', f => f.n !== 3],
        [no_ + 'cap eix de simetria', f => f.eixos === 0],
        [si_ + 'centre de simetria', f => f.centre],
        [si_ + 'infinits eixos', f => f.eixos === Infinity],
        [si_ + 'algun angle de més de 90°', f => f.obtus],
        [no_ + 'cap angle de més de 90°', f => f.n > 0 && f.angles.every(x => x < 90 + 1e-6)],
        ['algun angle recte', f => f.rectes > 0],
        ['totes dues condicions', f => f.n === 4 && f.rectes > 0],
        ['un vèrtex em queda cap endins', f => f.angles.some(x => x > 180)],
    ].map(([re, g]) => [new RegExp(re, 'i'), g]);
    let quants = 0;
    const dubtosos = [];
    for (const [id, N] of Object.entries(D.NORMES).filter(([, N]) => N.de === 'figures'))
        for (const x of TOTS.filter(i => D.serveix(id, i))) {
            const f = D.FIG[x],
                frase = D.compleix({ id }, x) ? X.si({ id }, x) : X.no({ id }, x),
                m = AF.filter(([re]) => re.test(frase)),
                comptats = [
                    ...frase.matchAll(
                        /(?<!només )(?:Tinc) (un|dos|tres|quatre|cinc|sis) (eix(?:os)?|angles? rectes?)/g
                    ),
                ];
            quants++;
            if (
                !(m.length || comptats.length) ||
                !m.every(([, g]) => g(f)) ||
                !comptats.every(c => NUM[c[1]] === (c[2][0] === 'e' ? f.eixos : f.rectes))
            )
                dubtosos.push(`${id}/${x}: ${frase}`);
        }
    ok(`${quants} perquès de figures, tots certs`, !dubtosos.length, dubtosos.slice(0, 6).join(' | '));
    const llistat = z => z.split(/, | i /).join();
    const AN = [
        [/divideixes per (\d+),? el residu és (\d+)/, (n, k, r) => n % k === +r],
        [/^Si divideixes (\d+) per (\d+), el residu és (\d+)/, (n, k, m, r) => +m === n && k % n === +r],
        [
            /^Entre el (\d+) i el (\d+) no hi ha/,
            (n, a, b) => a < n && n < b && Math.sqrt(a) + 1 === Math.sqrt(b) && Number.isInteger(Math.sqrt(a)),
        ],
        [/^Té (\d+) divisors/, (n, k) => D.divisors(n).length === +k],
        [/^Té \d+ divisors: (.+)\.$/, (n, z) => llistat(z) === D.divisors(n).join()],
        [/^Els meus divisors són (.+)\.$/, (n, z) => llistat(z) === D.divisors(n).join()],
        [/^No és múltiple de 2 ni de 3/, n => n % 2 && n % 3],
        [/^No és múltiple de 2\.|^No soc parell/, n => n % 2 === 1],
        [/^Només tinc dos divisors/, n => D.divisors(n).length === 2],
        [/únic nombre primer que és parell/, n => n === 2],
        [/^Només té un divisor|^El nombre 1 no és primer/, n => n === 1],
        [/no és divisible per 4/, n => n % 4 !== 0],
        [/^Soc múltiple de tots dos/, n => n % 6 === 0],
        [/^Soc múltiple de (\d)/, (n, k) => n % k === 0 && n % 6],
        [/^És més gran que (\d+)/, (n, k) => n > k],
        [/^(?:És|Soc) parell/, n => n % 2 === 0],
        [/(?:Soc|soc|És) (\d+) · (\d+)/, (n, a, b) => a * b === n],
        [/^(\d+) és (\d+) · (\d+)/, (n, k, a, b) => +a === n && a * b === +k],
    ];
    const mals = [];
    quants = 0;
    for (const [id, N] of Object.entries(D.NORMES).filter(([, N]) => N.de === 'nombres'))
        for (const k of N.ks || [undefined])
            for (let n = 1; n <= 100; n++) {
                const z = { id, k },
                    frase = D.compleix(z, n) ? X.si(z, n) : X.no(z, n),
                    m = AN.map(([re, g]) => [frase.match(re), g]).filter(([c]) => c);
                quants++;
                if (!m.length || !m.every(([c, g]) => g(n, ...c.slice(1)))) mals.push(`${id} ${k} ${n}: ${frase}`);
            }
    ok(`${quants} perquès de nombres, tots certs`, !mals.length, mals.slice(0, 6).join(' | '));
    console.log('   el perquè més llarg té', llarg, 'paraules');
    const d = Base.dau('porta');
    let n = 0,
        malament = 0,
        ent = 0,
        tot = 0;
    const us = {};
    for (let i = 0; i < 250; i++)
        for (const w of D.delDia(d)) {
            n++;
            const e = w.cua.filter(x => D.entra(w.normes, x)).length;
            ent += e;
            tot += w.cua.length;
            w.normes.forEach(z => (us[z.id] = (us[z.id] || 0) + 1));
            if (w.cua.length !== 5 || new Set(w.cua).size !== 5 || e < 1 || e > 4 || !D.bones(w.de, w.normes))
                malament++;
        }
    ok(`${n} nits ben fetes`, !malament, malament);
    console.log(
        '   entren',
        Math.round((100 * ent) / tot) + ' %; normes fetes servir:',
        Object.keys(us).length,
        'de',
        Object.keys(D.NORMES).length
    );
    ok('totes les normes surten algun dia', Object.keys(us).length === Object.keys(D.NORMES).length);
}
finish('REGLES DELS JOCS');
