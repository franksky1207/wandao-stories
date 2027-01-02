from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import os,json
repo=Path(os.environ.get('REPO','/tmp/wandao-skill'));out=Path(__file__).resolve().parent.parent/'evidence'
j=json.loads((out/'inventory.json').read_text())
# All existing source maps and scene originals (diagnostic thumbnail overview, not artistic reapproval)
def thumb(path,w,h):
 im=Image.open(repo/path).convert('RGB');im.thumbnail((w,h));return im
for rows,start,end,name,cols,cell in [(j['maps'],0,41,'maps-41.jpg',7,(220,168)),(j['scenes'],0,60,'scenes-01-20.jpg',12,(144,150)),(j['scenes'],60,120,'scenes-21-40.jpg',12,(144,150))]:
 selected=rows[start:end];cw,ch=cell;s=Image.new('RGB',(cols*cw,((len(selected)+cols-1)//cols)*ch),'#172b33');d=ImageDraw.Draw(s)
 for i,r in enumerate(selected):
  p=r.get('background') or r['path'];im=thumb(p,cw-4,ch-20);x=i%cols*cw;y=i//cols*ch;d.text((x+3,y+1),r['id'],fill='white');s.paste(im,(x+(cw-im.width)//2,y+18))
 s.save(out/name,quality=82)
