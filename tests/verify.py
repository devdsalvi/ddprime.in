"""Static, dependency-free checks for DD PRIME redesigned routes."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from collections import Counter
import json, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
HOST='www.ddprime.in'
NEW=['/','/website-development-udaipur/','/digital-marketing-udaipur/','/seo-services-udaipur/','/gst-registration-udaipur/','/itr-filing-udaipur/','/trademark-registration-udaipur/','/portfolio/','/privacy-policy.html']
LEGACY=['/blog.html','/blog-post.html','/small-business-development-udaipur/','/admin.html']
class HTML(HTMLParser):
 def __init__(self,text):
  super().__init__();self.tags=[];self.ids=[];self.scripts=[];self.title='';self.in_title=False;self.script=None;self.feed(text)
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs);self.tags.append((tag,attrs))
  if 'id' in attrs:self.ids.append(attrs['id'])
  if tag=='title':self.in_title=True
  if tag=='script' and attrs.get('type')=='application/ld+json':self.script=''
 def handle_endtag(self,tag):
  if tag=='title':self.in_title=False
  if tag=='script' and self.script is not None:
   self.scripts.append(json.loads(self.script));self.script=None
 def handle_data(self,s):
  if self.in_title:self.title+=s
  if self.script is not None:self.script+=s
 def all(self,tag):return [a for t,a in self.tags if tag==t]
 def meta(self,key,prop='name'):return next((a.get('content') for a in self.all('meta') if a.get(prop)==key),None)
 def canonical(self):return next((a.get('href') for a in self.all('link') if a.get('rel')=='canonical'),None)
def file_for(path):
 p=ROOT/unquote(path.lstrip('/'))
 return p/'index.html' if p.is_dir() or path.endswith('/') else p
pages={}
for route in NEW+LEGACY:
 p=file_for(route);assert p.is_file(),f'missing route: {route}'
 pages[route]=HTML(p.read_text())
titles=[];descs=[]
for route in NEW:
 h=pages[route]
 assert len(h.all('h1'))==1,(route,'h1 count')
 assert h.title and h.meta('description'),(route,'title/desc')
 titles.append(h.title);descs.append(h.meta('description'))
 assert h.canonical()=='https://'+HOST+route,(route,'canonical',h.canonical())
 for prop in ['og:title','og:description','og:url','og:image','og:type']: assert h.meta(prop,'property'),(route,prop)
 assert len(h.ids)==len(set(h.ids)),(route,'duplicate IDs')
 for a in h.all('img'):assert 'alt' in a,(route,'missing alt')
 for a in h.all('label'):assert a.get('for') in h.ids,(route,'label target')
 for a in h.all('a'):
  if a.get('target')=='_blank':assert 'noopener' in a.get('rel',''),(route,'target rel')
 if route in ['/',*NEW[1:7]]:
  assert any(s.get('@type')=='FAQPage' for s in h.scripts),(route,'FAQ schema')
  assert any('LocalBusiness' in s.get('@type',[]) for s in h.scripts),(route,'business schema')
  assert len(h.all('details'))==len(next(s['mainEntity'] for s in h.scripts if s.get('@type')=='FAQPage'))
assert len(set(titles))==len(NEW) and len(set(descs))==len(NEW),'metadata uniqueness'
count=0
for route,h in pages.items():
 for tag,attrs in h.tags:
  if 'srcset' in attrs:
   for candidate in attrs['srcset'].split(','):
    source=candidate.strip().split()[0]
    assert file_for(urlsplit(source).path).is_file(),(route,'missing responsive image',source)
  for key in ('href','src'):
   if key not in attrs:continue
   u=urlsplit(attrs[key]);p=u.path
   if u.scheme in ('mailto','tel','data','javascript') or (u.netloc and u.netloc!=HOST):continue
   if not p:p=route
   elif not p.startswith('/'):p=str(Path(route).parent/p)
   target=file_for(p)
   assert target.is_file(),(route,tag,attrs[key],'missing',target)
   count+=1
   if u.fragment and target.suffix=='.html':
    test=HTML(target.read_text())
    assert unquote(u.fragment) in test.ids,(route,attrs[key],'anchor missing')
sitemap=ET.parse(ROOT/'sitemap.xml')
locs=[x.text for x in sitemap.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert len(locs)==len(set(locs))
for route in NEW+['/blog.html','/small-business-development-udaipur/']:
 assert 'https://'+HOST+route in locs,(route,'missing sitemap URL')
for route in ['/terms/','/refund/']:
 assert not file_for(route).is_file() and 'https://'+HOST+route not in locs
for loc in locs:
 assert file_for(urlsplit(loc).path).is_file(),loc
assert 'Disallow: /admin.html' in (ROOT/'robots.txt').read_text()
assert 'Sitemap: https://'+HOST+'/sitemap.xml' in (ROOT/'robots.txt').read_text()
assert len([loc for loc in locs if 'blog-post.html?slug=' in loc])>=10
assert all(h.meta('description') for h in pages.values() if h not in [pages['/admin.html']])
# Home anchor compatibility with previous homepage.
assert set(['home','services','about','why-us','faqs','contact']).issubset(pages['/'].ids)
print(f'PASS: {len(NEW)} redesigned pages; {len(LEGACY)} existing routes; {count} local href/src targets; {len(locs)} sitemap URLs; metadata, schemas, anchors, labels and placeholders.')
