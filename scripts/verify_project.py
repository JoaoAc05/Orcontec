"""Dependency-free verification of static links and generated mesh metadata."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json, math, re

ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/"dist"
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.refs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.add(a["id"])
        for key in ("href","src"):
            if key in a:self.refs.append(a[key])

pages={}
for path in DIST.glob("*.html"):
    document=Parser();document.feed(path.read_text("utf-8"));pages[path.name]=document
for name,doc in pages.items():
    for ref in doc.refs:
        u=urlsplit(ref)
        if u.scheme or u.netloc:continue
        if not u.path and not u.fragment:continue
        path=DIST/(unquote(u.path) or name)
        assert path.is_file(),(name,ref)
        if path.suffix==".html" and u.fragment:
            assert unquote(u.fragment) in pages[path.name].ids,(name,ref)
    assert "Atendimento</a>" not in (DIST/name).read_text("utf-8")
assert len(pages)==4,pages.keys()
services=(DIST/"servicos.html").read_text("utf-8")
assert services.count('class="btn outline whatsapp-btn" href="https://wa.me/5566996649762"')==5
styles=(DIST/"styles.css").read_text("utf-8")
for url in re.findall(r"url\(([^)]+)\)",styles):
    url=url.strip("'\"")
    if not urlsplit(url).scheme:assert (DIST/urlsplit(url).path).is_file(),url
contours=json.loads((DIST/"assets/logo-contours.js").read_text("utf-8").split("window.ORCONTEC_CONTOURS=",1)[1].strip().rstrip(";"))
n=sum(len(loop)//7 for loop in contours)
for loop in contours:
    assert len(loop)%7==0 and len(loop)>=21
    assert all(math.isfinite(x) for x in loop)
    for i in range(0,len(loop),7):
        assert abs(math.hypot(loop[i+2],loop[i+3])-1)<.005
        assert all(0<=v<=1 for v in loop[i+4:i+7])
assert n*6+8<65535
print(f"OK: {len(pages)} páginas e respectivos recursos/âncoras; 5 CTAs de WhatsApp; {len(contours)} contornos, {n} pontos, {n*6+8} vértices indexados WebGL.")
