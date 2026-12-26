/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/comu.js
 * ROL: El que comparteixen tots els jocs: crear elements, desar al navegador, els
 *      equips (cercle, triangle i quadrat), els botons de sota, els missatges, el
 *      marcador i l'escena, que és un canvas que ocupa tot el tauler.
 * ARQUITECTURA: Script clàssic, global «Jocs». Cada joc es dona d'alta amb
 *      Jocs.afegeix({ id, modes, portada, munta, proves }). munta(mode) comença una
 *      partida i portada(g, W, H, L) pinta la fitxa de la portada en els primers L
 *      píxels d'alçada; Jocs.neteja() atura la partida que hi hagués.
 *      Cap innerHTML ni cap atribut style: la CSP no els deixaria.
 * DEPENDÈNCIES: Base, Textos; els elements amb id d'index.html
 * ============================================================================
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const QUIET = matchMedia('(prefers-reduced-motion: reduce)');
    const LLETRA = 'Rubik, system-ui, sans-serif';

    function omple(e, attrs, fills) {
        Object.entries(attrs || {}).forEach(([k, v]) => {
            if (v === null || v === undefined || v === false) return;
            if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
            else e.setAttribute(k, v === true ? '' : v);
        });
        fills.flat(Infinity).forEach(f => {
            if (f !== null && f !== undefined && f !== false) e.append(f);
        });
        return e;
    }
    const el = (nom, attrs, ...fills) => omple(document.createElement(nom), attrs, fills);
    const svg = (nom, attrs, ...fills) => omple(document.createElementNS($('ns').namespaceURI, nom), attrs, fills);
    const boto = (text, onclick, mes = {}) => el('button', { type: 'button', onclick, ...mes }, text);

    /** 49.66 → «49,7»; 1250 → «1.250». */
    const num = (x, d = 0) => {
        const [a, b] = Math.abs(x).toFixed(d).split('.');
        return (
            (x < 0 && Number(x.toFixed(d)) !== 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : '')
        );
    };

    /* Memòria del navegador. Si no n'hi ha, es juga igual. */
    const memoria = {};
    const desa = (k, v) => {
        memoria[k] = v;
        try {
            localStorage.setItem('jocs:' + k, JSON.stringify(v));
        } catch (e) {
            /* només durarà mentre la pàgina sigui oberta */
        }
    };
    const llegeix = (k, altre) => {
        if (k in memoria) return memoria[k];
        /* un valor que no és del tipus que s'espera no compta */
        try {
            const v = JSON.parse(localStorage.getItem('jocs:' + k));
            return v !== null && typeof v === typeof altre ? v : altre;
        } catch (e) {
            return altre;
        }
    };

    /* Equips: una forma per a cada un, perquè el color canvia a cada joc */
    const T = Textos.comu,
        EQUIPS = T.equips;
    const FORMES = ['M8 1a7 7 0 1 0 .01 0Z', 'M8 1.2 15.4 14.6H.6Z', 'M1.6 1.6h12.8v12.8H1.6Z'];
    const forma = i =>
        svg(
            'svg',
            { 'viewBox': '0 0 16 16', 'aria-hidden': 'true' },
            svg('path', { d: FORMES[i], fill: 'currentColor' })
        );
    /** La forma de l'equip i, dibuixada en un canvas. */
    function pintaForma(g, i, x, y, r) {
        g.beginPath();
        if (i === 0) g.arc(x, y, r, 0, 7);
        else if (i === 1) {
            g.moveTo(x, y - r * 1.05);
            g.lineTo(x + r * 1.1, y + r * 0.85);
            g.lineTo(x - r * 1.1, y + r * 0.85);
            g.closePath();
        } else g.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
        g.fill();
    }

    /* Zones de la pantalla */
    /** Els mots amb guionet, com «desplegar-lo», no es parteixen al final d'una línia. */
    const junts = t =>
        typeof t === 'string' ? t.split(/(\S+-\S+)/).map((x, i) => (i % 2 ? el('span', { class: 'junt' }, x) : x)) : t;
    const diu = t => $('diu').replaceChildren(...[].concat(t).flatMap(junts));
    const accions = (...b) => $('accions').replaceChildren(...b.flat().filter(Boolean));
    const marca = (...x) => $('marca').replaceChildren(...x.flat().filter(Boolean));
    /** Marcador dels equips. torn: a qui li toca (−1, a ningú). */
    const equips = (punts, torn, d = 0) =>
        marca(
            punts.map((p, i) =>
                el(
                    'span',
                    {
                        'class': 'equip' + (i === torn ? ' viu' : ''),
                        'aria-label': `${EQUIPS[i].nom}: ${num(p, d)} ${T.punts(p)}`,
                    },
                    forma(i),
                    num(p, d)
                )
            )
        );
    /** «Guanya el Triangle, amb 31 punts.» */
    function resultat(punts, d = 0) {
        const mx = Math.max(...punts.map(p => Number(p.toFixed(d)))),
            w = punts.map((_, i) => i).filter(i => Number(punts[i].toFixed(d)) === mx);
        return w.length === 1 ? T.guanya(EQUIPS[w[0]].el, num(mx, d)) : T.empat(num(mx, d));
    }

    /* L'escena: un canvas a la mida del tauler que es redibuixa quan canvia */
    let viva = null;
    function escena({ etiqueta, pinta, baixa, mou, puja, fora }) {
        /* si l'escena no fa res amb el dit, es deixa que mogui la pàgina */
        const cv = el('canvas', { 'role': 'img', 'aria-label': etiqueta, 'class': baixa ? null : 'quieta' }),
            g = cv.getContext('2d'),
            E = { cv, g, W: 0, H: 0, raf: 0, vols: [], volen: 0 };
        $('tauler').replaceChildren(cv);
        E.dibuixa = () => {
            if (!E.W) return;
            g.clearRect(0, 0, E.W, E.H);
            pinta(g, E.W, E.H);
            const ara = performance.now();
            for (const v of E.vols) {
                const t = (ara - v.t0) / v.ms;
                if (t < 0 || t > 1) continue;
                g.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
                lletra(g, v.mida, 800);
                g.lineWidth = 6;
                g.lineJoin = 'round';
                g.strokeStyle = v.vora;
                g.fillStyle = v.color;
                const x = Math.max(40, Math.min(E.W - 40, v.x)),
                    y = Math.max(24, v.y - 44 * (1 - (1 - t) ** 3));
                g.strokeText(v.text, x, y);
                g.fillText(v.text, x, y);
                g.globalAlpha = 1;
            }
        };
        /** Anima de t = 0 a t = 1. Si se'n comença una altra o s'acaba la partida, fi no es crida. */
        E.corre = (ms, f, fi) => {
            cancelAnimationFrame(E.raf);
            if (QUIET.matches) {
                f(1);
                E.dibuixa();
                if (fi) fi();
                return;
            }
            const t0 = performance.now(),
                pas = a => {
                    const t = Math.max(0, Math.min(1, (a - t0) / ms));
                    f(t);
                    E.dibuixa();
                    if (t < 1) E.raf = requestAnimationFrame(pas);
                    else if (fi) fi();
                };
            E.raf = requestAnimationFrame(pas);
        };
        /** Un text que puja i s'esvaeix: els punts que acabes de guanyar. */
        E.vola = (text, x, y, color, vora, mida = 30) => {
            if (QUIET.matches) return;
            E.vols = E.vols.filter(v => performance.now() - v.t0 < v.ms);
            E.vols.push({ text, x, y, color, vora, mida, t0: performance.now(), ms: 1100 });
            cancelAnimationFrame(E.volen);
            const pas = () => {
                E.dibuixa();
                if (E.vols.some(v => performance.now() - v.t0 < v.ms)) E.volen = requestAnimationFrame(pas);
            };
            E.volen = requestAnimationFrame(pas);
        };
        /** Treu els punts que encara volen, quan ja es passa a una altra cosa. */
        E.calla = () => (E.vols = []);
        const mida = primera => {
            const w = cv.clientWidth,
                h = cv.clientHeight,
                r = Math.min(window.devicePixelRatio || 1, 2);
            if (!w || !h || (w === E.W && h === E.H)) return;
            E.W = w;
            E.H = h;
            cv.width = Math.round(w * r);
            cv.height = Math.round(h * r);
            g.setTransform(r, 0, 0, r, 0, 0);
            if (primera !== true) E.dibuixa(); // la primera vegada, el joc encara no té l'escena
        };
        const ull = new ResizeObserver(() => mida());
        ull.observe(cv);
        const xy = e => {
            const r = cv.getBoundingClientRect();
            return [e.clientX - r.left, e.clientY - r.top];
        };
        let dins = false;
        /* amb dos dits al tauler, només compta el primer */
        cv.addEventListener('pointerdown', e => {
            if (e.button || !e.isPrimary) return;
            dins = true;
            try {
                cv.setPointerCapture(e.pointerId);
            } catch (x) {
                /* un punter que ja no hi és */
            }
            if (baixa) baixa(...xy(e));
        });
        cv.addEventListener('pointermove', e => e.isPrimary && mou && mou(...xy(e), dins));
        cv.addEventListener('pointerup', e => {
            if (!e.isPrimary) return;
            if (dins && puja) puja(...xy(e));
            dins = false;
        });
        cv.addEventListener('pointercancel', e => {
            if (!e.isPrimary) return;
            dins = false;
            if (fora) fora();
        });
        cv.addEventListener('pointerleave', () => !dins && fora && fora());
        if (document.fonts && document.fonts.load) document.fonts.load('800 20px Rubik').then(E.dibuixa, () => {});
        E.tanca = () => {
            cancelAnimationFrame(E.raf);
            cancelAnimationFrame(E.volen);
            E.vols = [];
            ull.disconnect();
        };
        viva = E;
        mida(true);
        return E;
    }
    let esperes = [];
    /** setTimeout que s'anul·la si es deixa la partida. */
    const espera = (ms, f) => esperes.push(setTimeout(f, ms));
    function neteja() {
        if (viva) viva.tanca();
        viva = null;
        esperes.forEach(clearTimeout);
        esperes = [];
        $('tauler').replaceChildren();
        diu('');
        accions();
        marca();
    }

    /* Eines per dibuixar */
    function lletra(g, mida, pes = 700, on = 'center') {
        g.font = `${pes} ${mida}px ${LLETRA}`;
        g.textAlign = on;
        g.textBaseline = 'middle';
    }
    function rodo(g, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, w / 2, h / 2));
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.closePath();
    }
    const poli = (g, v) => {
        g.beginPath();
        v.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.closePath();
    };
    const suau = t => t * t * (3 - 2 * t);
    const surt = t => 1 - (1 - t) ** 3;

    /* El rècord d'aquest navegador es desa a mesura que es fan punts. El que hi havia en començar la partida és el que s'ha de superar. */
    let superar = 0;
    const nouRecord = clau => (superar = llegeix('record:' + clau, 0));
    const ambPunts = p => el('span', {}, num(p), ' ', el('small', {}, T.punts(p)));
    /** Punts d'una sola persona o d'un equip que juga junt. */
    function solitari(punts, clau) {
        if (punts > llegeix('record:' + clau, 0)) desa('record:' + clau, punts);
        marca(ambPunts(punts), superar ? el('small', { class: 'rec' }, T.record(num(superar))) : null);
    }
    /** La frase que toca dir quan s'acaba la partida. */
    const record = punts =>
        !superar || !punts
            ? ''
            : ' ' +
              (punts > superar
                  ? T.recordNou(num(superar))
                  : punts === superar
                    ? T.recordIgual
                    : T.recordLluny(num(superar)));

    /* Repte del dia: compta la primera vegada que s'acaba */
    const dia = () => llegeix('dia:' + Base.avui(), {});
    /** Desa els punts d'avui si encara no n'hi havia. Torna la frase final. */
    function acabaDia(id, punts) {
        const D = { ...dia() },
            abans = D[id];
        if (abans !== undefined) return T.diaRepetit(num(punts), num(abans));
        D[id] = punts;
        desa('dia:' + Base.avui(), D);
        return T.diaAcabat(num(punts));
    }

    /* index.html?llavor=7 repeteix sempre les mateixes partides: només per a les proves */
    let fixa = Number(new URLSearchParams(location.search).get('llavor'));
    /** Marcador del repte: per quina part va i els punts. */
    const marcaDia = (part, punts) => marca(el('small', {}, part), ambPunts(punts));
    const surtDia = id => [
        boto(T.tornaJocs, () => (location.hash = ''), { class: 'ple' }),
        boto(T.senseRepte, () => (location.hash = id)),
    ];
    const llista = [];
    window.Jocs = {
        dia,
        acabaDia,
        $,
        el,
        svg,
        boto,
        num,
        desa,
        llegeix,
        EQUIPS,
        forma,
        pintaForma,
        diu,
        accions,
        marca,
        equips,
        resultat,
        escena,
        espera,
        neteja,
        lletra,
        rodo,
        poli,
        suau,
        surt,
        solitari,
        record,
        nouRecord,
        marcaDia,
        surtDia,
        llista,
        afegeix: j => llista.push(j),
        llavor: () => (fixa ? fixa++ : Base.resum(Date.now() + ':' + performance.now())),
        dauDia: id => Base.dau(Base.avui() + ':' + id),
    };
})();
