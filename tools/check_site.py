"""Validate public course assets and links without fetching third-party pages."""
from pathlib import Path
from urllib.parse import urlsplit,unquote
from html.parser import HTMLParser
import json,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
class Check(HTMLParser):
 def __init__(self,f):
  super().__init__();self.f=f;self.video=[];self.canon=[];self.structured=[];self.json=False;self.watch=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script':self.json=a.get('type')=='application/ld+json'
  if tag=='link' and a.get('rel')=='canonical':self.canon.append(a['href'])
  if tag=='video' and a.get('src'):self.video.append(a['src'])
  for k in ('href','poster','src'):
   link=a.get(k)
   if not link:continue
   p=urlsplit(link)
   if p.scheme:
    assert p.scheme=='https',(self.f,link)
   elif p.path:
    f=(self.f.parent/unquote(p.path)).resolve()
    assert root in f.parents and f.is_file(),(self.f,f)
    if p.path.startswith('lessons/'):self.watch.add(p.path)
 def handle_data(self,data):
  if self.json:self.structured.append(json.loads(data))
 def handle_endtag(self,tag):
  if tag=='script':self.json=False
def verify(f):
 c=Check(f);c.feed(f.read_text());c.close();assert len(c.structured)==len(c.canon)==1;return c
main=verify(root/'index.html')
assert len(main.watch)==107
tree=ET.parse(root/'sitemap.xml')
entries={x.text for x in tree.findall('{*}url/{*}loc')}
assert len(entries)==109 and main.canon[0] in entries
for f in sorted(main.watch):
 c=verify(root/f)
 assert c.canon[0] in entries
 d=c.structured[0]
 assert d['url']==c.canon[0] and d['transcript'] and d['creator']['name']=='张滚滚'
 assert len(c.video)==1 and unquote(d['contentUrl']).endswith(c.video[0][2:])
 assert c.video[0].endswith(Path(f).stem+'.mp4')
print('107 video pages and 109 sitemap entries verified')
