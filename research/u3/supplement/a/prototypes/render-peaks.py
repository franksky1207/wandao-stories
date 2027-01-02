"""Reconstruct static real-engine sampled coordinates with existing alpha assets, no formal rendering changes."""
import json, os
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(os.environ.get('WANDAO_ROOT','/tmp/wandao-skill'))
out=Path(__file__).resolve().parent.parent/'evidence'
base=json.loads((out/'peak-shots.json').read_text())
refs=[x for x in base if x['case']=='boss-high-5']
if (out/'near-peak-shots.json').exists():
 refs += [x for x in json.loads((out/'near-peak-shots.json').read_text()) if x['case']=='boss-high-5']
art=json.loads((root/'assets/battle/battle-index.json').read_text())['assets']
fx=json.loads((root/'assets/battle/effects/index.json').read_text())['assets']
fmap={'10A':'fx-10-A-body','14B':'fx-14-B-doll','18A':'fx-18-A-totem','20A':'fx-20-A-turret','35A':'fx-35-A-summon'}
p=next(a for a in art if a['id']=='battle-player-00-male')
files={'player':(p['path'],p['anchor']['x']/p['width'],p['anchor']['y']/p['height'],(p['visible_bbox'][3]-p['visible_bbox'][1])/p['height'],.18)}
for sid,id in fmap.items():
 f=next(a for a in fx if a['id']==id)['frames'][0]
 files[sid]=(f['path'],f['anchor']['x'],f['anchor']['y'],f['visibleBounds']['height'],.18 if sid=='35A' else .12)
size=460;H=520
canvas=Image.new('RGB',(size*len(refs),H),'#18232e');d=ImageDraw.Draw(canvas)
font=ImageFont.load_default(15)
for i,ref in enumerate(refs):
 g=Image.new('RGBA',(size,size),(30,43,52,255));bg=Image.open(root/'assets/battle/backgrounds/05.webp').convert('RGBA').resize((size,size));g=Image.blend(g,bg,.5)
 dr=ImageDraw.Draw(g)
 actors=[a for a in ref['snapshot']['actors'] if a['team']=='player' and a.get('alive') and (a['kind']=='player' or a.get('skillId') in files)]
 for a in sorted(actors,key=lambda a:a['y']):
  k='player' if a['kind']=='player' else a['skillId'];path,ax,ay,visible,h=files[k];img=Image.open(root/path).convert('RGBA')
  w,ih=img.size;nh=round(size*h/visible);nw=round(nh*w/ih)
  img=img.resize((nw,nh),Image.Resampling.LANCZOS)
  x,y=round(a['x']*size),round(a['y']*size)
  g.alpha_composite(img,(round(x-nw*ax),round(y-nh*ay)))
  dr.ellipse((x-2,y-2,x+2,y+2),fill='#fff294')
 canvas.paste(g,(i*size,32));d.text((i*size+8,6),f"{ref['policy'].replace('forward-pulse-','')} | t={ref['snapshot']['time']:.2f}s | {len(actors)-1} summons",font=font,fill='white')
 d.text((i*size+8,H-24),'Actual engine positions, existing sprites; reconstruction only',font=font,fill='white')
canvas.save(out/'peak-stage5-comparison.jpg',quality=90)
