from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from PIL import Image
import re, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
class Audit(HTMLParser):
 def __init__(self):
  super().__init__();self.ids=[];self.links=[];self.nodes=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if 'data-node-id' in a:self.nodes.append(a['data-node-id'])
  for key in ['href','src','srcset']:
   v=a.get(key,'')
   if v and not v.startswith(('http:','https:','data:','mailto:')):
    self.links.extend([part.strip().split()[0] for part in v.split(',')] if key=='srcset' else [v])
pages={}
for path in root.glob('*.html'):
 audit=Audit();audit.feed(path.read_text());pages[path.name]=audit
 assert len(audit.ids)==len(set(audit.ids)),path.name
assert len(pages['index.html'].nodes)==21 and len(set(pages['index.html'].nodes))==21
for name,audit in pages.items():
 for v in audit.links:
  u=urlsplit(v)
  target=u.path.lstrip('/') or name
  assert (root/target).is_file(),(name,v)
  if u.fragment:assert target in pages and u.fragment in pages[target].ids,(name,v)
for p in (root/'assets/images').iterdir():
 if p.suffix=='.svg':ET.parse(p)
 else:
  with Image.open(p) as img:img.verify()
for p in (root/'js').glob('*.js'):
 for name in re.findall(r"""['"]([\w-]+\.(?:png|jpg|svg|webp))['"]""",p.read_text()):
  assert (root/'assets/images'/name).is_file(), (p,name)
print(f'PASS: {len(pages)} HTML pages, {sum(len(x.ids) for x in pages.values())} unique IDs per page, Figma nodes, route paths/anchors, {len(list((root/"assets/images").iterdir()))} decoded/parsed image resources.')
