/**
 * ============================================================================
 * PROJECTE: jocs (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: Portada, repte del dia i navegació. Adreces: #talla obre el joc i #talla-dia,
 *      el repte d'avui. Sense res, la portada.
 * DEPENDÈNCIES: Jocs, Textos i tots els jocs, carregats abans; es carrega l'últim
 * ============================================================================
 */
(function () {
    'use strict';
    const J = Jocs,
        { $, el } = J,
        T = Textos.portada,
        TITOL = document.title;
    const deId = id => J.llista.find(j => j.id === id),
        nom = j => Textos[j.id].nom,
        ambRepte = J.llista.filter(j => j.modes.includes('dia'));

    function pintaFitxes() {
        for (const cv of document.querySelectorAll('.fitxa canvas')) {
            const w = cv.clientWidth,
                h = cv.clientHeight,
                r = Math.min(window.devicePixelRatio || 1, 2);
            if (!w || !h) continue;
            cv.width = Math.round(w * r);
            cv.height = Math.round(h * r);
            const g = cv.getContext('2d');
            g.setTransform(r, 0, 0, r, 0, 0);
            deId(cv.dataset.joc).portada(g, w, h, cv.nextSibling.offsetTop);
        }
    }
    function repte() {
        const D = J.dia(),
            fets = ambRepte.filter(j => D[j.id] !== undefined),
            total = fets.reduce((s, j) => s + D[j.id], 0);
        const avui = new Intl.DateTimeFormat('ca-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(
            new Date()
        );
        $('dia-data').textContent = T.data(avui[0].toUpperCase() + avui.slice(1));
        $('dia-llista').replaceChildren(
            ...ambRepte.map(j =>
                el(
                    'li',
                    { class: 'j-' + j.id },
                    el(
                        'a',
                        { href: `#${j.id}-dia` },
                        el('i', {}),
                        nom(j),
                        D[j.id] === undefined ? el('span', {}, T.perJugar) : el('b', {}, J.num(D[j.id]))
                    )
                )
            )
        );
        $('dia-total').replaceChildren(
            ...(fets.length ? [el('b', {}, T.total(J.num(total))), J.boto(T.copia, copia)] : [])
        );
    }
    async function copia(ev) {
        const b = ev.currentTarget,
            D = J.dia(),
            jocs = ambRepte.filter(j => D[j.id] !== undefined),
            data = new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'long' }).format(new Date()),
            t = T.resum(
                data,
                jocs.map(j => `${nom(j)}: ${J.num(D[j.id])}`),
                J.num(jocs.reduce((s, j) => s + D[j.id], 0))
            );
        try {
            await navigator.clipboard.writeText(t);
            b.textContent = T.copiat;
        } catch (e) {
            b.textContent = T.noCopiat;
        }
        setTimeout(() => (b.textContent = T.copia), 1800);
    }
    function obre(j, mode) {
        J.neteja();
        $('portada').hidden = true;
        $('joc').hidden = false;
        $('joc').className = 'joc j-' + j.id;
        $('nom').textContent = nom(j);
        document.title = `${nom(j)} · ${TITOL}`;
        $('modes').replaceChildren(
            ...j.modes.map(id =>
                J.boto(
                    text(id),
                    () => {
                        const h = id === 'dia' ? j.id + '-dia' : j.id;
                        if (location.hash.slice(1) !== h) {
                            seguent = id;
                            location.hash = h;
                        } else obre(j, id);
                    },
                    { 'aria-pressed': String(id === mode) }
                )
            )
        );
        j.munta(mode);
    }
    /** El nom d'un mode. Si en té un de curt, el CSS l'ensenya a les pantalles estretes. */
    function text(id) {
        const [llarg, curt] = Textos.comu.modes[id];
        return curt ? [el('span', { class: 'llarg' }, llarg), el('span', { class: 'curt' }, curt)] : llarg;
    }
    let seguent = null;
    function ruta() {
        const [id, dia] = location.hash.slice(1).split('-'),
            j = deId(id);
        const mode = seguent;
        seguent = null;
        if (j) return obre(j, mode || (dia && ambRepte.includes(j) ? 'dia' : j.modes[0]));
        J.neteja();
        $('joc').hidden = true;
        $('portada').hidden = false;
        document.title = TITOL;
        repte();
        pintaFitxes();
    }

    $('graella').append(
        ...J.llista.map(j =>
            el(
                'a',
                { class: 'fitxa j-' + j.id, href: '#' + j.id },
                el('canvas', { 'data-joc': j.id, 'aria-hidden': 'true' }),
                el('b', {}, nom(j)),
                el('span', {}, Textos[j.id].frase)
            )
        )
    );
    window.addEventListener('hashchange', ruta);
    new ResizeObserver(() => !$('portada').hidden && pintaFitxes()).observe($('graella'));
    if (document.fonts && document.fonts.load)
        document.fonts.load('800 20px Rubik').then(
            () => !$('portada').hidden && pintaFitxes(),
            () => {}
        );
    ruta();
})();
