#!/usr/bin/env python3
"""
PROJECTE: jocs (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Juga sol partides senceres dels sis jocs, en tots els modes, amb la CSP de
     _headers, i comprova que no hi ha errors, que res no surt de la pantalla, que els
     punts quadren i que el repte del dia es desa. Fa captures.
     No és a tests/run-all.js: necessita Playwright i Chrome, i triga 3 minuts.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py CARPETA [ample alt] [tactil] [llavor=7]
"""
import re, sys, pathlib
from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/jocs"); OUT.mkdir(parents=True, exist_ok=True)
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1366, 650)
TACTIL = "tactil" in sys.argv
LLAVOR = next((a[7:] for a in sys.argv if a.startswith("llavor=")), "7")
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
TIPUS = {".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2"}

def serveix(r):
    f = ARREL / (re.sub(r"[?#].*", "", r.request.url.split("jocs.test", 1)[1]).lstrip("/") or "index.html")
    r.fulfill(status=200, body=f.read_bytes(), headers={"content-type": TIPUS.get(f.suffix, "text/plain"), "content-security-policy": CSP}) if f.exists() else r.fulfill(status=404, body="")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    c = b.new_context(viewport={"width": W, "height": H}, has_touch=TACTIL, is_mobile=TACTIL)
    c.add_init_script("Object.defineProperty(window,'claude',{value:Object.freeze({complete(){}}),writable:false,configurable:false})")  # el visor de claude.ai ja fa servir aquest nom
    c.route("**/*", lambda r: serveix(r) if "jocs.test" in r.request.url else r.abort())
    pg = c.new_page(); errors = []
    pg.on("pageerror", lambda e: errors.append(str(e))); pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
    n = [0]
    P = lambda j, q: pg.evaluate(f"(()=>{{const x=Jocs.llista.find(j=>j.id==='{j}').proves;return x.{q}}})()")
    E = lambda j: P(j, "estat()")
    def diu(): linies(); return pg.locator("#diu").inner_text()
    def foto(nom): linies(); n[0] += 1; pg.screenshot(path=str(OUT / f"{n[0]:02d}-{nom}.png"))
    def obre(h):
        pg.goto(f"http://jocs.test/index.html?llavor={LLAVOR}#" + h); pg.wait_for_timeout(350)
    def mode(t): pg.locator("#modes button").filter(has_text=t).first.click(); pg.wait_for_timeout(250)
    def boto(t): pg.locator("#accions button", has_text=t).first.click()
    def hi_ha(t): return pg.locator("#accions button", has_text=t).count() > 0
    def caixa(): return pg.locator("#tauler canvas").bounding_box()
    def toca(x, y):
        r = caixa(); (pg.touchscreen.tap if TACTIL else pg.mouse.click)(r["x"] + x, r["y"] + y)
    dits = c.new_cdp_session(pg) if TACTIL else None
    def arrossega(a, z):
        r = caixa()
        if TACTIL:
            """Un dit de debò: si touch-action no estigués bé, el navegador mouria la pàgina i el joc rebria pointercancel."""
            pt = lambda t: [{"x": r["x"] + a[0] + (z[0] - a[0]) * t, "y": r["y"] + a[1] + (z[1] - a[1]) * t}]
            dits.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": pt(0)})
            for k in range(1, 6): dits.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pt(k / 5)})
            dits.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); return
        pg.mouse.move(r["x"] + a[0], r["y"] + a[1]); pg.mouse.down(); pg.mouse.move(r["x"] + (a[0] + z[0]) / 2, r["y"] + (a[1] + z[1]) / 2); pg.mouse.move(r["x"] + z[0], r["y"] + z[1]); pg.mouse.up()
    def espera(j, cond, ms=9000):
        """La CSP no deixa fer servir wait_for_function: es pregunta cada 40 ms."""
        for _ in range(ms // 40):
            if pg.evaluate(f"(()=>{{const e=Jocs.llista.find(j=>j.id==='{j}').proves.estat();return {cond}}})()"): return
            pg.wait_for_timeout(40)
        foto("ENCALLAT"); raise AssertionError((j, cond, E(j), diu(), errors))
    llargs = {}
    def linies():
        """Missatges que ocupen més línies de les reservades: farien moure el tauler."""
        t = pg.evaluate("(()=>{const d=document.querySelector('#diu');return d&&d.offsetHeight?[d.textContent,d.offsetHeight-parseFloat(getComputedStyle(d).minHeight)]:null})()")
        if t and t[1] > 1: llargs[t[0]] = round(t[1])
    def cap():
        m = pg.evaluate("[document.documentElement.scrollWidth-document.documentElement.clientWidth,document.documentElement.scrollHeight-innerHeight,document.querySelector('#accions').getBoundingClientRect().bottom-innerHeight]")
        assert m[0] <= 0 and m[1] <= 1 and m[2] <= 1, ("surt de la pantalla", m)

    # ---------- Talla i tria
    def talla(exacte, k=0):
        pg.wait_for_timeout(90); e = E("talla"); cl = e["claus"]
        aX = lambda v: pg.evaluate(f"Jocs.llista.find(j=>j.id==='talla').proves.aX([{v[0]},{v[1]}])")
        W_, H_ = caixa()["width"], caixa()["height"]
        if exacte and cl:
            a = cl[0]; z = cl[1] if len(cl) > 1 else [a[0] + 3, a[1] - 1]
            u = [z[0] - a[0], z[1] - a[1]]; q = 1 if len(cl) > 1 else 2
            A, B = aX(a), aX([a[0] + q * u[0], a[1] + q * u[1]])
        elif e["familia"] == "dues": A, B = aX([cl[0][0], cl[0][1] + .5]), aX(cl[1])
        else: A, B = [W_ * (.36 + .05 * (k % 3)), 9], [W_ * (.66 - .06 * (k % 4)), H_ - 9]
        arrossega(A, B); pg.wait_for_timeout(60)
        if not hi_ha("Talla") or pg.locator("#accions .ple").is_disabled(): arrossega([W_ / 2, 9], [W_ / 2, H_ - 9]); pg.wait_for_timeout(60)
        return pg.locator("#accions .ple")
    obre("talla"); foto("talla-inici"); cap()
    for i in range(8):
        t = talla(i % 2 == 1, i)
        if i == 0: foto("talla-recta")
        t.click(); espera("talla", "e.fase==='fet'"); pg.wait_for_timeout(250)
        if i in (0, 1, 6): foto(f"talla-figura{i+1}")
        if i % 2 == 1 and E("talla")["claus"]: assert "Tall exacte" in diu(), (diu(), E("talla"))
        if i == 0:
            boto("Una pista"); print("pista:", diu())
            for q in (1, 2):
                if hi_ha("Torna-hi"): boto("Torna-hi"); talla(False, q).click(); espera("talla", "e.fase==='fet'")
            if hi_ha("Ensenya"): boto("Ensenya"); pg.wait_for_timeout(100); foto("talla-clau")
        boto("Figura següent") if i < 7 else boto("Acaba la partida")
    print("talla lliure:", diu())
    mode("Repte del dia")
    for i in range(5): talla(i != 2, i).click(); espera("talla", "e.fase==='fet'"); (boto("Figura següent") if i < 4 else None)
    foto("talla-dia"); print("talla dia:", diu()); assert "Repte acabat" in diu()
    for m, q in (("2 persones", 1), ("3 persones", 2)):
        mode(m)
        for i in range(6):
            for k in range(q):
                if k: arrossega([9, caixa()["height"] * .5], [caixa()["width"] - 9, caixa()["height"] * .52]); pg.wait_for_timeout(60)  # el segon tall, atravessat
                else: talla(False, i)
                pg.locator("#accions .ple").click(); espera("talla", f"e.trossos.length==={k+2}&&e.fase!=='mira'"); pg.wait_for_timeout(330)
            if i == 0: foto("talla-tria-" + m[0])
            for k in range(q): espera("talla", "e.fase==='tria'"); T = [x for x in E("talla")["trossos"] if x["amo"] < 0]; toca(*T[0]["c"]); pg.wait_for_timeout(80)
            espera("talla", "e.fase==='fet'")
            if i in (0, 5): foto(f"talla-equip-{m[0]}-{i+1}")
            if i < 5: boto("Figura següent")
        print("talla", m, diu(), E("talla")["acum"]); assert abs(sum(E("talla")["acum"]) - 600) < 1e-6

    # ---------- La palanca
    obre("palanca"); foto("palanca-inici"); cap()
    def juga_palanca(bona=True):
        q = pg.evaluate("""b=>{const e=Jocs.llista.find(j=>j.id==='palanca').proves.estat().e,S=MotorPalanca.segures(e),J=MotorPalanca.jugades(e);const v=(b&&S.length?S.sort((x,y)=>y.v-x.v):J.sort((x,y)=>Math.abs(y.m)-Math.abs(x.m)))[0];return [v.k,v.w]}""", bona)
        pg.locator(".pes", has_text=str(q[1])).first.click(); x, y = P("palanca", f"lloc({q[0]})"); r = caixa()
        if not TACTIL: pg.mouse.move(r["x"] + x, r["y"] + y)
        toca(x, y)
    k = 0
    while E("palanca")["fase"] != "fi":
        espera("palanca", "e.fase==='juga'||e.fase==='fi'")
        if E("palanca")["fase"] == "fi": break
        juga_palanca(); k += 1
        if k == 3: espera("palanca", "e.fase==='juga'||e.fase==='fi'"); foto("palanca-mig")
        pg.wait_for_timeout(120)
    foto("palanca-fi"); print("palanca:", diu())
    mode("3 persones"); juga_palanca(); espera("palanca", "e.fase==='juga'"); juga_palanca(); espera("palanca", "e.fase==='juga'"); foto("palanca-3")
    for _ in range(9):
        if E("palanca")["fase"] == "fi": break
        juga_palanca(False); espera("palanca", "e.fase==='juga'||e.fase==='fi'")
    foto("palanca-cau"); print("palanca 3:", diu())

    # ---------- El forat
    obre("forat"); foto("forat-inici"); cap()
    def paret(be=True):
        if be:
            for e, s in P("forat", "cami()"): pg.locator(".eix").nth(e).locator("button").nth(0 if s > 0 else 1).click(); pg.wait_for_timeout(430)
        if E("forat")["fase"] == "juga": boto("Que vingui!")
        espera("forat", "e.fase==='passa'||e.fase==='xoca'"); pg.wait_for_timeout(120)
    for i in range(9):
        if i == 6: foto("forat-6")
        paret(); assert E("forat")["fase"] == "passa", E("forat")
        if i == 0: foto("forat-passa")
        boto("Paret següent"); pg.wait_for_timeout(60)
    paret(False); foto("forat-xoca"); print("forat:", diu())
    mode("Repte del dia")
    for i in range(5): paret(i != 3); (boto("Paret següent") if i < 4 else None)
    print("forat dia:", diu()); assert "350" in diu() or "400" in diu(), diu()
    mode("3 persones"); foto("forat-3")

    # ---------- Rajoles
    obre("rajoles"); foto("rajoles-inici"); cap()
    TRIA = """()=>{const pr=Jocs.llista.find(j=>j.id==='rajoles').proves,e=pr.estat();if(e.fase!=='juga')return null;let m=null;const t=e.t;for(const l of pr.llocs()){const u=t.map(f=>f.slice());for(let j=0;j<l.h;j++)for(let i=0;i<l.w;i++)u[l.y+j][l.x+i]=1;let L=0;const fs=[],cs=[];for(let k=0;k<8;k++){if(u[k].every(Boolean))fs.push(k);if(u.every(f=>f[k]))cs.push(k)}L=fs.length+cs.length;for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(fs.includes(y)||cs.includes(x))u[y][x]=0;let v=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++)for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const z=(u[y+b]||[])[x+a];if(!u[y][x]&&z!==0)v++;}const n=6*L-v-.6*u.flat().reduce((a,b)=>a+b,0);if(!m||n>m.n)m={n,...l}}return m&&{...m,G:pr.geo()}}"""
    def rajola():
        q = pg.evaluate(TRIA)
        if not q: return False
        G = q["G"]; X = lambda i, j: (G["x0"] + (i + .5) * G["c"], G["y0"] + (j + .5) * G["c"]); arrossega(X(q["x"], q["y"]), X(q["x"] + q["w"] - 1, q["y"] + q["h"] - 1)); espera("rajoles", "e.fase!=='buida'"); return True
    k = 0
    while k < 60 and rajola():
        k += 1
        if k == 7: foto("rajoles-mig")
    foto("rajoles-fi"); print("rajoles:", k, diu())
    mode("Repte del dia")
    while rajola(): pass
    foto("rajoles-dia"); print("rajoles dia:", diu())
    mode("3 persones")
    for _ in range(5): rajola()
    foto("rajoles-3")

    # ---------- Avui no entres
    obre("porta"); pg.wait_for_timeout(700); foto("porta-inici"); cap()
    def decideix(be=True):
        espera("porta", "e.fase==='decideix'||e.fase==='fi'")
        if E("porta")["fase"] == "fi": return False
        if pg.locator(".normes button").count():
            for i, v in enumerate(P("porta", "votsBons()")): pg.locator(".normes li").nth(i).locator("button").nth(0 if (v if be or i else not v) else 1).click()
        else: boto("Passa" if P("porta", "bo()") == be else "Avui no entres")
        return True
    for k in range(12):
        decideix(); pg.wait_for_timeout(60)
        if k == 10: espera("porta", "e.fase==='decideix'"); pg.wait_for_timeout(650); foto("porta-nit3")
    decideix(False); pg.wait_for_timeout(700); foto("porta-error"); print("porta error:", diu()); boto("Continua"); decideix(False); pg.wait_for_timeout(100); print("porta error:", diu()); boto("Continua"); decideix(False); pg.wait_for_timeout(100); boto("Continua"); pg.wait_for_timeout(100); foto("porta-fi"); print("porta:", diu()); assert E("porta")["fase"] == "fi"
    mode("Repte del dia")
    for k in range(25):
        decideix(k % 9 != 4); pg.wait_for_timeout(50)
        if hi_ha("Continua"): boto("Continua")
    espera("porta", "e.fase==='fi'"); print("porta dia:", diu())
    mode("3 persones"); pg.wait_for_timeout(700); foto("porta-3"); decideix(); espera("porta", "e.k===1||e.n===1"); decideix(False); pg.wait_for_timeout(300); foto("porta-3-error"); print("porta 3:", diu())

    # ---------- Plega i forada
    obre("plega"); foto("plega-inici"); cap()
    def fes(plecs, cops, final="Desplega"):
        for e in plecs:
            espera("plega", "e.fase==='fa'||e.fase==='prepara'")
            a = pg.evaluate("""([n,c,s])=>{const A=Jocs.llista.find(j=>j.id==='plega').proves.anses();const a=A.find(a=>a.n[0]===n[0]&&a.n[1]===n[1]&&a.c===c&&a.s===s);return a&&[a.x,a.y]}""", [e["n"], e["c"], e["s"]]); assert a, (e, E("plega")); toca(*a); pg.wait_for_timeout(520)
        for q in cops: toca(*pg.evaluate("q=>Jocs.llista.find(j=>j.id==='plega').proves.lloc(q)", q)); pg.wait_for_timeout(40)
        if final: boto(final)
    for i in range(7):
        s = P("plega", "solucio()")
        if i == 4: fes(s["plecs"], s["cops"], None); foto("plega-plegat"); boto("Desplega"); pg.wait_for_timeout(200); foto("plega-obrint")
        else: fes(s["plecs"], s["cops"])
        espera("plega", "e.fase==='be'||e.fase==='falla'"); assert E("plega")["fase"] == "be", E("plega")
        if i in (0, 5): pg.wait_for_timeout(150); foto(f"plega-be{i+1}")
        boto("Un altre model"); pg.wait_for_timeout(60)
    fes([], [[2, 2]]); espera("plega", "e.fase==='falla'"); foto("plega-falla"); print("plega falla:", diu()); boto("Ensenya"); espera("plega", "e.fase==='clau'", 15000); foto("plega-clau"); boto("Un altre model")
    for k in range(4): fes([], [[2, 2]]); espera("plega", "e.fase==='falla'"); (boto("Torna-hi") if k < 3 else None)
    print("plega:", diu(), E("plega")["punts"])
    mode("Repte del dia")
    for i in range(5):
        s = P("plega", "solucio()"); fes(s["plecs"], s["cops"]); espera("plega", "e.fase==='be'"); boto("Un altre model" if i < 4 else "Acaba")
    print("plega dia:", diu()); assert "500" in diu()
    mode("2 persones"); foto("plega-prepara")
    for r in range(4):
        fes([{"n": [1, 0], "c": 4, "s": 1}, {"n": [0, 1], "c": 4, "s": 1}], [[5, 6], [6, 6]][: 1 + r % 2], "Ja està"); espera("plega", "e.fase==='fa'")
        if r == 0: foto("plega-equip")
        if r == 2:
            for k in range(3): fes([], [[1, 1]]); espera("plega", "e.fase==='falla'"); boto("Torna-hi" if k < 2 else "Continua")
        else: s = P("plega", "solucio()"); fes(s["plecs"], s["cops"]); espera("plega", "e.fase==='be'"); boto("Següent" if r < 3 else "Acaba")
    foto("plega-equip-fi"); print("plega 2:", diu(), E("plega")["acum"])

    # ---------- Portada
    obre(""); pg.wait_for_timeout(300); foto("portada"); t = pg.locator("#dia-total").inner_text(); print("portada:", t.replace("\n", " | ")); assert "per jugar" not in pg.locator("#dia-llista").inner_text()
    ample = pg.evaluate("document.documentElement.scrollWidth-innerWidth"); assert ample <= 0, ample
    print("MISSATGES LLARGS:", llargs); print("ERRORS:", errors); b.close(); sys.exit(1 if errors else 0)
