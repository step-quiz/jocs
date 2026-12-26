/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: tests/textos.test.js
 * ROL: Els textos de js/ui/textos.js: que no en falti cap, que les funcions facin bé
 *      el singular i el plural, i la tipografia. Que siguin certs no ho pot provar;
 *      els d'«Avui no entres» sí, i ho fa tests/motors.test.js.
 * ÚS: node tests/textos.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, finish } = require('./harness');
const T = require('../js/ui/textos.js');
const Talla = require('../js/motor/talla.js');
const P = require('../js/ui/textos-porta.js');

/* Cada text, amb el seu camí. Les funcions es criden amb tots els arguments iguals a n. */
const tots = n => {
    const o = [];
    const recorre = (x, cami) => {
        for (const [k, v] of Object.entries(x)) {
            const c = cami ? `${cami}.${k}` : k;
            const t = typeof v === 'function' ? v(n, n, n, n) : v;
            if (typeof t === 'string') o.push([c, t]);
            else recorre(t, c);
        }
    };
    recorre(T, '');
    return o;
};
const jocs = Object.keys(T).filter(k => T[k].frase);

suite('1. No en falta cap');
{
    ok(
        `els sis jocs tenen nom, frase i descripció (${jocs.length})`,
        jocs.length === 6 && jocs.every(j => T[j].nom && T[j].escena)
    );
    const falten = Talla.FAMILIES.filter(f => !T.talla.pistes[f] || !T.talla.perques[f]);
    ok('cada família de «Talla i tria» té pista i perquè', !falten.length, falten.join());
    ok(
        'tres equips amb les quatre formes del nom',
        T.comu.equips.length === 3 && T.comu.equips.every(e => e.nom && e.el && e.El && e.al)
    );
}

suite('2. Singular i plural');
{
    /* aquests nombres no són mai 1: el límit de la barra, els punts d'una paret, l'àrea d'una rajola… */
    const mai = ['palanca.aguanta', 'forat.passa', 'rajoles.inici', 'rajoles.linies', 'rajoles.totes'];
    const u = /(^|[^\d.,·×])1 (punts|girs|plecs|cops|forats|rajoles|quadres|talls)\b/;
    const mal = tots(1).filter(([c, t]) => !mai.includes(c) && u.test(t));
    ok('amb un 1, singular', !mal.length, mal.map(x => x.join(': ')).join(' | '));
    const sing = tots(5).filter(([, t]) =>
        /(^|[^\d.,·×])5 (punt|gir|plec|cop|forat|rajola|quadre|tall)\b(?!s)/.test(t)
    );
    ok('amb un 5, plural', !sing.length, sing.map(x => x.join(': ')).join(' | '));
    ok(
        'dos plecs i cap cop',
        T.plega.resten(2, 1) === 'Et queden 2 plecs i 1 cop de punxó.' &&
            T.plega.resten(0, 1) === 'Et queda 1 cop de punxó.'
    );
    ok(
        'falten i sobren',
        T.plega.falla(0, 1) === 'Encara no: n’hi sobra 1.' &&
            T.plega.falla(3, 2) === 'Encara no: hi falten 3 forats i n’hi sobren 2.'
    );
}

suite('3. Tipografia');
{
    const estatics = [...tots(3), ...Object.entries(P.DIU).flatMap(([k, v]) => v.map(t => [`porta.${k}`, t]))];
    const mal = estatics.filter(([, t]) => /undefined|NaN|\[object|"|  |\s[.,;:!?]|(^|\s)'|'($|\s)|\w'\w/.test(t));
    ok(
        'cap «undefined», cap espai doble i cap apòstrof ni cometa recta',
        !mal.length,
        mal.map(x => x.join(': ')).join(' | ')
    );
    const espai = estatics.filter(([, t]) => /\d%/.test(t));
    ok('un espai abans del %', !espai.length, espai.map(x => x.join(': ')).join(' | '));
}

finish('TEXTOS');
