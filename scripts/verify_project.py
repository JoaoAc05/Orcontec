"""Dependency-free verification of static links and generated mesh metadata."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json, math, re
import xml.etree.ElementTree as ET
from configure_seo import PAGES, ARTICLE_DATES, ARTICLE_IMAGES, SITEMAP_NS

ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/"dist"
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.refs=[];self.meta={};self.canonical=None;self.h1=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.add(a["id"])
        if tag=="h1":self.h1+=1
        if tag=="meta":
            key=a.get("property") or a.get("name")
            if key:self.meta[key]=a.get("content")
        if tag=="link" and a.get("rel")=="canonical":self.canonical=a.get("href")
        if "srcset" in a:
            for candidate in a["srcset"].split(","):
                self.refs.append(candidate.strip().split()[0])
            assert a.get("sizes"),a["srcset"]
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
assert set(pages)==set(PAGES),pages.keys()
base=pages["index.html"].canonical
assert base and base.endswith("/"),base
for name,doc in pages.items():
    source=(DIST/name).read_text("utf-8")
    assert doc.h1==1,(name,doc.h1)
    assert doc.meta.get("description"),name
    assert doc.canonical==base+PAGES[name][0],(name,doc.canonical)
    assert doc.meta.get("og:url")==doc.canonical,name
    share=doc.meta.get("og:image")
    assert share and share.startswith(base) and (DIST/share[len(base):]).is_file(),(name,share)
    blocks=re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>',source)
    assert len(blocks)==1,name
    graph=json.loads(blocks[0])["@graph"]
    org=next(node for node in graph if node["@type"]=="AccountingService")
    assert org["logo"].startswith(base) and (DIST/org["logo"][len(base):]).is_file(),name
    if name in ARTICLE_DATES:
        article=next(node for node in graph if node["@type"]=="Article")
        assert article["datePublished"]==ARTICLE_DATES[name],name
        assert article["image"]==[base+ARTICLE_IMAGES[name][0]],name
        assert doc.meta.get("article:published_time")==ARTICLE_DATES[name],name
        assert doc.meta.get("og:type")=="article",name
        assert name in pages["index.html"].refs,name
        assert "index.html#noticias" in doc.refs,name
        assert any(node["@type"]=="BreadcrumbList" for node in graph),name
if (DIST/"sitemap.xml").exists():
    entries={elem.text for elem in ET.parse(DIST/"sitemap.xml").findall(f".//{{{SITEMAP_NS}}}loc")}
    expected={base+path for path,_ in PAGES.values()}
    if (DIST/"cartilha-trabalhista-2020.pdf").is_file():expected.add(base+"cartilha-trabalhista-2020.pdf")
    assert entries==expected,(entries,expected)
    assert f"Sitemap: {base}sitemap.xml" in (DIST/"robots.txt").read_text("utf-8")
else:
    assert all(doc.meta.get("robots")=="noindex, follow" for doc in pages.values())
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
