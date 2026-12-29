"""Open a built trainer in a real browser, visit every screen, and report what a student would trip over.

Usage:  python -I visual_check.py <trainer.html> <shots_dir> [--only id,id] [--width 1366 --height 768] [--dark]

Reports page errors, broken formulas, text with too little contrast, screens that scroll sideways, screens that do not fit the window,
code that is cut off, and figure labels that touch each other or leave the figure.
Answers every question, right and wrong, and checks the grading and the answered screen as well.
Writes contact sheets (sheet-1.png, ...) of every lesson screen before and after its answer, plus one picture per tab. Look at them, then delete the folder.
"""
import argparse, functools, http.server, io, math, pathlib, sys, threading
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")

a = argparse.ArgumentParser()
a.add_argument("html"); a.add_argument("shots")
a.add_argument("--only", default=""); a.add_argument("--dark", action="store_true")
a.add_argument("--width", type=int, default=1366); a.add_argument("--height", type=int, default=768)
a = a.parse_args()
page_file, shots = pathlib.Path(a.html).resolve(), pathlib.Path(a.shots)
shots.mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(page_file.parent)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
JOBS = 5  # browsers side by side; each one takes a share of the screens
only = [x for x in a.only.split(",") if x]
ANSWER = """async([id,i,ok])=>{const b=byId[id].beats[i],q=s=>document.querySelector(s),opt=q('#opts [data-k="'+(ok?0:1)+'"]');if(!isQ(b))return '';
  if(opt)opt.click();
  else if(b.num||b.gaps&&!COURSE.paper){document.querySelectorAll('#right input').forEach((x,k)=>x.value=!ok?'98765':b.gaps?x.dataset.a.split('|')[0]:b.num[k][1]);q('#go').click()}
  else if(b.order){if(!ok)return '';for(const t of b.order)[...document.querySelectorAll('#bank button')].find(x=>x.textContent===t.trim()).click();q('#go').click()}
  else{q('#go').click();return 'recall'}
  await new Promise(r=>setTimeout(r,60));return q('#say').innerText}"""


def worker(n):
    problems, tall, thumbs = [], [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": a.width, "height": a.height}, color_scheme="dark" if a.dark else "light", reduced_motion="reduce")
        pg.on("pageerror", lambda e: problems.append(f"page error: {e}"))
        pg.on("console", lambda m: problems.append(f"console: {m.text}") if m.type == "error" and "favicon" not in (m.location or {}).get("url", "") else None)
        pg.add_init_script("{const t=window.setTimeout;window.setTimeout=(f,ms,...x)=>t(f,Math.min(ms||0,15),...x)}")  # animations finish at once
        pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/{page_file.name}")
        pg.wait_for_function("document.querySelector('#v').childElementCount>0", timeout=5000)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(500)

        def look(name):
            r = pg.evaluate("""()=>({w:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight-innerHeight,
              bad:/\\bundefined\\b/.test(document.querySelector('#v').innerText)||[...document.querySelectorAll('svg text')].some(t=>/\\bNaN\\b/.test(t.textContent)),math:document.querySelectorAll('[data-mjx-error]').length,
              dim:[...document.querySelectorAll('#v button,#stage .txt,#say,#ask')].find(e=>{const L=c=>{const[r,g,b]=c.match(/[\\d.]+/g).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return.2126*r+.7152*g+.0722*b};
                if(!e.textContent.trim()||!e.offsetParent)return 0;let b=e,c;while(b&&/^(transparent|rgba\\(.*, 0\\))$/.test(c=getComputedStyle(b).backgroundColor))b=b.parentElement;const x=L(getComputedStyle(e).color),y=L(b?c:'rgb(255,255,255)');return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)<4.4})?.textContent,
              cut:[...document.querySelectorAll('#v .code,#stage .tbl')].some(e=>e.scrollWidth>e.clientWidth+2),
              lab:[...document.querySelectorAll('#stage svg.fig')].flatMap(v=>{const o=v.getBoundingClientRect(),t=[...v.querySelectorAll('text')].filter(e=>e.textContent.trim()).map(e=>[e.textContent,e.getBoundingClientRect()]),r=[];
                t.forEach(([n,q],i)=>{if(q.left<o.left-3||q.right>o.right+3||q.top<o.top-5||q.bottom>o.bottom+5)r.push('"'+n+'" leaves the figure');
                  t.slice(i+1).forEach(([m,z])=>{if(Math.min(q.right,z.right)-Math.max(q.left,z.left)>3&&Math.min(q.bottom,z.bottom)-Math.max(q.top,z.top)>7)r.push('"'+n+'" touches "'+m+'"')})});return r})})""")
            if r["w"] > 1: problems.append(f"{name}: scrolls sideways by {r['w']}px")
            if r["bad"]: problems.append(f"{name}: shows NaN or undefined")
            if r["dim"]: problems.append(f"{name}: hard to read, {r['dim'].strip()[:40]!r} has too little contrast")
            if r["math"]: problems.append(f"{name}: broken formula")
            if r["cut"] and name.startswith(("tab", "written", "mock")): problems.append(f"{name}: code cut off at the edge")
            return r

        def fit(at, name):
            r = look(name)
            if r["h"] > 4: tall.append((at, f"{name} (+{r['h']}px)"))
            if r["cut"]: tall.append((at, f"{name} (code or table cut off)"))
            if r["lab"]: tall.append((at, f"{name} (label {r['lab'][0]})"))

        if n == 0:  # the first browser takes the other tabs
            for t in ("learn", "practice", "mock", "cheat"):
                pg.evaluate("t=>{S=blank();ALL.slice(0,6).forEach(s=>S.done[s.id]=1);tab(t)}", t)
                pg.wait_for_timeout(200); look("tab " + t); pg.screenshot(path=str(shots / f"tab-{t}.png"), full_page=t != "cheat")
            for i in range(12):
                pg.evaluate("tab('practice')"); look(f"practice card {i + 1}")
            pg.evaluate("S.prac={f:'write',tr:'',ids:null};tab('practice')")
            for x in pg.evaluate("[...document.querySelectorAll('#pick option')].map(o=>o.value)"):  # every written drill, before and after Compare
                pg.select_option("#pick", x); look(f"written {x}")
                if pg.evaluate("document.querySelector('#pick').value") != x: problems.append(f"written {x}: the picker did not open it")
                if pg.evaluate("x=>!ESSAYS.find(e=>'dr:'+e.id===x).lines", x): pg.click("#go"); look(f"written {x} model answer")
            for x in pg.evaluate("MOCK.map(x=>x.id)"):
                for ph in ("sit", "mark"):
                    pg.evaluate("([x,ph])=>{mSel=x;mst(x).phase=ph;tab('mock')}", [x, ph]); look(f"mock {x} {ph}")
        else:
            todo = [(s, i) for s, k in pg.evaluate("ALL.map(s=>[s.id,s.beats.length])") if not only or s in only for i in range(k)]
            for at in range(n - 1, len(todo), JOBS - 1):
                sid, i = todo[at]; name = f"{sid} / {i + 1}"
                pg.evaluate("([id,i])=>{S.cur={id,i};tab('learn')}", [sid, i]); pg.wait_for_timeout(30)
                show = lambda: pg.evaluate("([id,i])=>{S.cur={id,i};tab('learn')}", [sid, i])
                def shoot(name):
                    im = Image.open(io.BytesIO(pg.screenshot(type="jpeg", quality=80, animations="disabled"))).convert("RGB")
                    im.thumbnail((640, 640)); ImageDraw.Draw(im).text((6, im.height - 16), name, fill=(200, 0, 120)); thumbs.append((at, im))
                fit(at, name); shoot(name)
                for ok in (0, 1):
                    show(); said = pg.evaluate(ANSWER, [sid, i, ok])
                    if not said: continue
                    if said != "recall" and ("✓" in said) != bool(ok): problems.append(f"{name}: a {'right' if ok else 'wrong'} answer is marked {said[:40]!r}")
                    fit(at, f"{name} answered{'' if ok else ' wrong'}")
                if said: shoot(name + " answered")
        b.close()
    return problems, tall, thumbs


with ThreadPoolExecutor(JOBS) as ex:
    parts = list(ex.map(worker, range(JOBS)))
problems = [x for q in parts for x in q[0]]
tall = [x for _, x in sorted(x for q in parts for x in q[1])]
thumbs = [im for _, im in sorted((x for q in parts for x in q[2]), key=lambda x: x[0])]

per = 12
for k in range(math.ceil(len(thumbs) / per)):
    part = thumbs[k * per:(k + 1) * per]; w, h = part[0].size
    s = Image.new("RGB", (3 * w + 20, math.ceil(len(part) / 3) * (h + 10)), "#888")
    for j, im in enumerate(part): s.paste(im, (j % 3 * (w + 10), j // 3 * (h + 10)))
    s.save(shots / f"sheet-{k + 1}.png")
print(f"{len(thumbs)} lesson screens, {math.ceil(len(thumbs) / per)} contact sheet(s) in {shots}")
for x in dict.fromkeys(problems): print("FAIL", x)
if tall: print(f"warn {len(tall)} screen(s) do not fit {a.width}x{a.height}: " + ", ".join(tall[:60]))
raise SystemExit(1 if problems else 0)
