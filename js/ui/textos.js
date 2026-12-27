/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que es veuen, menys els de la portada que ja són a
 *      index.html i els de les figures d'«Avui no entres» (textos-porta.js).
 *      Revisats per l'usuari frase per frase el 2026-12-26: una frase nova o canviada li ha de tornar a passar.
 * ARQUITECTURA: Textos[joc][clau] és un text o una funció que hi posa els nombres,
 *      que ja arriben escrits (1.250, 49,7) si poden tenir decimals o milers.
 *      Cada frase té la seva clau: un missatge llarg s'ajunta a la pantalla.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const plural = (n, un, molts) => (n === 1 ? `1 ${un}` : `${n} ${molts}`);
    const minuscula = t => String(t).toLowerCase();
    const plecs = n => plural(n, 'plec', 'plecs'),
        cops = n => plural(n, 'cop de punxó', 'cops de punxó'),
        forats = n => plural(n, 'forat', 'forats'),
        girs = n => plural(n, 'gir', 'girs'),
        punts = n => (String(n) === '1' ? '1 punt' : `${n} punts`);

    return {
        comu: {
            equips: [
                { nom: 'Cercle', el: 'el Cercle', El: 'El Cercle', al: 'al Cercle' },
                { nom: 'Triangle', el: 'el Triangle', El: 'El Triangle', al: 'al Triangle' },
                { nom: 'Quadrat', el: 'el Quadrat', El: 'El Quadrat', al: 'al Quadrat' },
            ],
            /* el segon és per a les pantalles estretes */
            modes: {
                lliure: ['Lliure'],
                dia: ['Repte del dia', 'Repte'],
                maquina: ['Contra la màquina', 'Màquina'],
                2: ['2 persones'],
                3: ['3 persones'],
            },
            persona: n => `Persona ${n}`,
            punts: n => (String(n) === '1' ? 'punt' : 'punts'),
            record: p => `Rècord: ${p}`,
            recordNou: abans => `És el teu rècord: abans era ${abans}.`,
            recordIgual: 'Has igualat el teu rècord.',
            recordLluny: r => `El teu rècord és ${r}.`,
            guanya: (el, p) => `Guanya ${el}, amb ${punts(p)}.`,
            empat: p => `Empat a ${punts(p)}.`,
            diaAcabat: p => `Repte acabat: ${punts(p)}.`,
            diaRepetit: (p, abans) =>
                `Has fet ${punts(p)}. Compta la primera vegada que l’has acabat avui: ${punts(abans)}.`,
            altra: 'Una altra partida',
            tornaJocs: 'Torna als jocs',
            senseRepte: 'Juga sense repte',
        },

        portada: {
            data: d => `${d}. El mateix per a tothom.`,
            perJugar: 'per jugar',
            total: punts,
            copia: 'Copia el resultat',
            copiat: 'Copiat',
            noCopiat: 'No s’ha pogut copiar',
            resum: (data, files, total) => [`Jocs, ${data}`, ...[].concat(files), `Total: ${punts(total)}`].join('\n'),
        },

        talla: {
            nom: 'Talla i tria',
            frase: 'Parteix la figura per la meitat. O fes que ho sembli.',
            escena: 'Una figura sobre una quadrícula de punts, per tallar amb una recta',
            figura: (i, n) => `Figura ${i} de ${n}`,
            inici: 'Arrossega i fes un tall que deixi dos trossos amb la mateixa àrea. Abans de tallar, pots moure’n els extrems.',
            segueix: 'Fes dos trossos amb la mateixa àrea.',
            dues: 'Un sol tall ha de partir totes dues figures per la meitat.',
            exacte: 'Tall exacte!',
            gairebe: 'Gairebé!',
            desviat: (d, p) => `T’has quedat a ${d} del 50 %: ${punts(p)}.`,
            linia: 'La línia de punts és el tall exacte amb la mateixa inclinació.',
            linies: 'Les línies de punts són els talls exactes amb les inclinacions que has provat.',
            final: (p, m) => `Partida acabada: ${punts(p)} de ${m}.`,
            /* equips */
            torn2: (qui, El) => `${qui}, talla. ${El} triarà primer.`,
            torn2Per: 'Per tant, et convé que els dos trossos tinguin la mateixa àrea.',
            torn3: qui => `${qui}, fes el primer tall. Triaràs en últim lloc.`,
            torn3Segon: qui => `${qui}, parteix un dels dos trossos.`,
            tria: qui => `${qui}, tria un tros.`,
            mateix: 'Tall exacte: tots dos trossos tenen la mateixa àrea.',
            petit: El => `Era l’altre! ${El} s’ha quedat el tros petit.`,
            gran: el => `Ben triat: ${el} s’endú el tros gran.`,
            tres: al => `El tros gran és per ${al}. Amb tres trossos iguals, cadascú hauria fet 33,3 punts.`,
            /* botons */
            talla: 'Talla',
            pista: 'Una pista',
            seguent: 'Figura següent',
            acaba: 'Acaba la partida',
            tornaHi: n => `Torna-hi (${n === 1 ? 'queda 1 tall' : `queden ${n} talls`})`,
            ensenya: 'Ensenya’m un tall exacte',
            pistes: {
                paral: 'Tots els talls exactes passen pel mateix punt: el centre. És on es tallen les dues diagonals.',
                triangle:
                    'Fes que el tall passi per un vèrtex: així els dos trossos són triangles amb la mateixa altura.',
                trapezi:
                    'Fes que el tall vagi d’una base a l’altra: així els dos trossos són trapezis amb la mateixa altura.',
                peces: 'La figura són dos rectangles enganxats. Busca un tall que els parteixi tots dos per la meitat.',
                forat: 'Busca un tall que parteixi per la meitat el rectangle i també el forat.',
                zeta: 'Si gires la figura mitja volta, queda igual. L’únic punt que no es mou és el centre, i tots els talls exactes hi passen.',
                dues: 'Cada una d’aquestes figures té un centre, i tots els talls que hi passen la parteixen per la meitat.',
                lliure: 'Calcula l’àrea de la figura amb la quadrícula de punts, i busca un tall que en deixi la meitat a cada banda.',
            },
            perques: {
                paral: 'Qualsevol recta que passi pel centre d’un paral·lelogram el parteix en dos trossos iguals.',
                triangle:
                    'La recta que va d’un vèrtex al punt mitjà del costat oposat deixa dos triangles amb la mateixa base i la mateixa altura. Per tant, tenen la mateixa àrea.',
                trapezi:
                    'La recta que uneix els punts mitjans de les bases deixa dos trapezis amb les mateixes bases i la mateixa altura. Per tant, tenen la mateixa àrea.',
                peces: 'La recta que passa pels centres dels dos rectangles els parteix tots dos per la meitat.',
                forat: 'La recta que passa pel centre del rectangle i pel centre del forat els parteix tots dos per la meitat.',
                zeta: 'La figura té centre de simetria. Qualsevol recta que hi passi la parteix en dues parts iguals.',
                dues: 'Només hi ha una recta que passa pels dos centres, i parteix totes dues figures per la meitat.',
                lliure: 'En cada direcció hi ha un únic tall exacte. En aquesta figura, s’ha de calcular.',
            },
        },

        palanca: {
            nom: 'La palanca',
            frase: 'Com més pes i més lluny, més punts. Però que no caigui.',
            escena: 'Una barra amb el suport al mig i sis caselles a cada costat',
            aguanta: L => `Aguanta una diferència de ${L} punts, com a màxim`,
            tria: 'Tria un pes i una casella.',
            triaEquip: qui => `${qui}, tria un pes i una casella.`,
            torn: 'Et toca. Tria un pes i una casella.',
            regla: L =>
                `Guanyes pes\u00a0×\u00a0distància punts. Si els punts d’un costat superen els de l’altre en més de ${L}, la barra cau i et quedes a zero.`,
            pensa: 'Juga la màquina…',
            primerPes: 'Primer tria un dels pesos de sota.',
            cau: (esq, dre, L) =>
                `Ha caigut! A l’esquerra hi ha ${punts(esq)} i a la dreta n’hi ha ${dre}, i la barra només aguanta una diferència de ${L}.`,
            dreta: 'La barra ha aguantat, i ja no queden pesos.',
            perds: p => (p === 1 ? 'Perds el teu punt.' : `Perds els teus ${p} punts.`),
            perd: (Qui, p) => (p === 1 ? `${Qui} perd el seu punt.` : `${Qui} perd els seus ${p} punts.`),
            laMaquina: 'La màquina',
            guanyes: (a, b) => `Has guanyat ${a} a ${b}.`,
            millor: 'A la pròxima partida, la màquina jugarà millor.',
            sostre: 'La màquina no sap jugar millor.',
            guanyaMaquina: (a, b) => `Guanya la màquina, ${a} a ${b}.`,
            pitjor: 'A la pròxima partida, la màquina jugarà una mica pitjor.',
            tu: 'Tu',
            maquina: 'Màquina',
            nivell: n => `nivell ${n}`,
            pes: w => `Pes ${w}`,
        },

        forat: {
            nom: 'El forat',
            frase: 'Gira la peça perquè passi pel forat. A cada gir, la paret s’acosta.',
            escena: 'Una peça de cubs davant d’una paret amb un forat',
            paret: (i, n) => `Paret ${i} de ${n}`,
            inici: 'Gira la peça perquè passi pel forat. Cada jugada t’acosta un pas a la paret.',
            val: n => `Es pot fer amb ${girs(n)}. Així val 100 punts, i per cada gir de més en perds 25.`,
            valJust: n => `Es pot fer amb ${girs(n)}, i no en tens cap de més.`,
            equip: 'Cada persona només pot tocar els seus botons.',
            queden: n =>
                n === 1
                    ? 'Et queda 1 gir abans que arribi la paret.'
                    : `Et queden ${n} girs abans que arribi la paret.`,
            just: 'Ha passat amb els girs justos: 100 punts.',
            passa: (p, n) => `Ha passat: ${p} punts. Amb ${n === 1 ? 'un gir' : `${n} girs`} menys, en valia 100.`,
            xoca: n =>
                n === 1
                    ? 'No hi passa, perquè 1 quadre de la peça xoca amb la paret.'
                    : `No hi passa, perquè ${n} quadres de la peça xoquen amb la paret.`,
            total: p => `Has fet ${punts(p)}.`,
            ve: 'Que vingui!',
            seguent: 'Paret següent',
            eixos: ['Vermell', 'Verd', 'Blau'],
            totes: 'Totes dues',
            eix: nom => `Eix ${minuscula(nom)}`,
            gira: nom => `Eix ${minuscula(nom)}: gira com marca la fletxa`,
            giraReves: nom => `Eix ${minuscula(nom)}: gira al revés de la fletxa`,
        },

        rajoles: {
            nom: 'Rajoles',
            frase: 'Et donen el nombre. El rectangle el decideixes tu.',
            escena: 'Un tauler de 8 per 8 per omplir amb rectangles',
            rajola: (i, n) => `Rajola ${i} de ${n}`,
            inici: n => `Arrossega per dibuixar un rectangle de ${n} quadres.`,
            regla: 'Cada rajola val el seu nombre. Una fila o una columna plena val 10 punts més, i dues de cop, 30.',
            toca: 'Et toca un',
            tocaEquip: qui => `${qui}, et toca un`,
            despres: n => `Després, un ${n}`,
            ocupat: 'Aquí ja hi ha una rajola.',
            mida: (w, h, s, n) => `${w} × ${h} ${s === 1 ? 'és 1 quadre' : `són ${s} quadres`}, i te’n toquen ${n}.`,
            linia: 'Una línia plena: 10 punts més.',
            linies: (k, p) => `${k} línies de cop: ${p} punts més.`,
            noHiCap: n => `El ${n} ja no hi cap.`,
            posades: k => `Has posat ${plural(k, 'rajola', 'rajoles')}.`,
            totes: k => `Has posat les ${k} rajoles.`,
            total: p => `Són ${punts(p)}.`,
        },

        porta: {
            nom: 'Avui no entres',
            frase: 'Tothom diu la veritat, però no tothom compleix les normes.',
            escena: 'La porta d’un local i una cua de figures',
            normes: 'Normes d’avui',
            nitDe: (i, n) => `Nit ${i} de ${n}`,
            errors: 'Errors',
            errorsDe: (e, n) => `Errors: ${e} de ${n}`,
            inici: 'Deixa passar només qui compleixi totes les normes. Tot el que et diuen és cert, però de vegades cal complir més propietats.',
            iniciEquip: 'Cada persona vigila una norma i diu si es compleix. Heu d’encertar-les totes.',
            marques: 'Els costats amb la mateixa marca són iguals. Un quadrat petit en un vèrtex marca un angle recte.',
            nit: 'Una altra nit.',
            nitNorma: 'Una altra nit, i una norma més.',
            entra: 'Endavant.',
            marxa: (Nom, perque) => `${Nom} se’n va. ${perque}`,
            noHavia: perque => `No havia d’entrar. ${perque}`,
            havia: diu => `Havia d’entrar. Diu: «${diu}»`,
            compleix: (norma, diu) => `«${norma}» sí que es compleix: «${diu}»`,
            noCompleix: (norma, perque) => `«${norma}» no es compleix. ${perque}`,
            final: 'Tercer error, i la nit s’acaba.',
            total: p => `Has fet ${punts(p)}.`,
            totalEquip: p => `Heu fet ${punts(p)}.`,
            passa: 'Passa',
            fora: 'Avui no entres',
            si: 'Sí',
            no: 'No',
            siLlarg: 'la compleix',
            noLlarg: 'no la compleix',
            continua: 'Continua',
        },

        plega: {
            nom: 'Plega i forada',
            frase: 'Un cop de punxó pot fer vuit forats. Depèn de com pleguis.',
            escena: 'Un full de paper per plegar i foradar, i el model que ha de quedar',
            model: 'Model',
            modelDe: (i, n) => `Model ${i} de ${n}`,
            fulls: n => `Fulls: ${n}`,
            inici: 'Toca una fletxa per plegar el paper, i un punt per foradar-lo. En desplegar-lo, ha de quedar com el model.',
            pot: (p, c) => `Es pot fer amb ${plecs(p)} i ${cops(c)}.`,
            prepara: (qui, p, c) => `${qui}, prepara un model amb ${plecs(p)} i ${cops(c)}, com a màxim.`,
            noMiris: qui => `${qui}, ara no miris.`,
            toca: qui => `${qui}, et toca.`,
            resten: (p, c) =>
                `${p + c === 1 ? 'Et queda' : 'Et queden'} ${[p && plecs(p), c && cops(c)].filter(Boolean).join(' i ')}.`,
            fet: 'Ja no et queda cap cop de punxó. Desplega el paper.',
            ordre: 'Primer plega i després forada. Per tornar a plegar, comença de nou.',
            massa: c => `Ja has fet ${cops(c)}. Per treure un forat, torna’l a tocar.`,
            be: (c, p, n) => `Fet! ${cops(c)} i ${plecs(p)} han fet ${forats(n)}.`,
            falla: (falten, sobren) =>
                `Encara no: ${[
                    falten && (falten === 1 ? 'hi falta 1 forat' : `hi falten ${falten} forats`),
                    sobren && (sobren === 1 ? 'n’hi sobra 1' : `n’hi sobren ${sobren}`),
                ]
                    .filter(Boolean)
                    .join(' i ')}.`,
            comEsFa: (p, c) => `Una manera de fer-ho, amb ${plecs(p)} i ${cops(c)}:`,
            senseFulls: p => `No queden fulls. Has fet ${punts(p)}.`,
            pelModel: El => `${El} guanya 50 punts pel model.`,
            desplega: 'Desplega',
            nou: 'Comença de nou',
            jaEsta: 'Ja està',
            tornaHi: 'Torna-hi',
            ensenya: 'Ensenya’m com es fa',
            altre: 'Un altre model',
            seguent: 'Següent',
            continua: 'Continua',
            acaba: 'Acaba',
            repeteix: 'Repeteix-ho',
        },
    };
});
