"""Read-only U2 experiment: compare full view vs actor-centered crop using
same official art. Not a production camera contract nor formal asset changes."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,sys,math
root=Path(sys.argv[1])
out=Path(__file__).parent.parent/'evidence'
layouts=json.loads((out/'study-layouts.json').read_text())
rows=[];vps=[390,320,844,1024,1280,1440];sizes=[374,304,324,294,834,834]
# bounding full actor approximate as renderer nominal unit; actual frame scaling read from workshop.mjs
for l in layouts:
    x,y,h=l['x'],l['y'],l['h'];actor_cy=y-h*.55
    configs=[]
    for z in (1,1.25,1.4):
        span=1/z;left=max(0,min(1-span,x-span/2));top=max(0,min(1-span,actor_cy-span/2))
        # Foot point & top of nominal bounding box. Actual alpha frames can vary.
        inside=left<=x<=left+span and top<=y-h and top+span>=y
        configs.append({'zoom':z,'normalizedCrop':[left,top,left+span,top+span],'visibleOriginalArea':span*span,'nominalActorHeightPx':[round(s*h*z,1) for s in sizes],'nominalActorVerticallyInCrop':inside})
    rows.append({'id':l['id'],'academy':l['academy'],'action':l['action'],'heightRatio':h,'configs':configs})
out.joinpath('crop-metrics.json').write_text(json.dumps({'viewports':vps,'stageEdgesPx':sizes,'rows':rows},ensure_ascii=False,indent=2))
sample=('01','02','17','20','36','40')
# Actual phase art, not synthesized new content. render frame 3 (representative),
# position exactly same x/y/nominal normalized h as existing code.
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for group in (sample[:3],sample[3:]):
    board=Image.new('RGB',(3*304+24, len(group)*(304+26)+8),'#17262e');d=ImageDraw.Draw(board)
    for i,id_ in enumerate(group):
        l=next(x for x in layouts if x['id']==id_)
        bg=Image.open(root/l['background']).convert('RGBA').resize((900,900),Image.Resampling.LANCZOS)
        # Nominal 162px action height from workshop draw (shadow omitted).
        actor=Image.open(root/'assets/study'/'male'/l['action']/'03.webp').convert('RGBA')
        scale=l['h']*900/162
        actor=actor.resize((round(actor.width*scale),round(actor.height*scale)),Image.Resampling.LANCZOS)
        bg.alpha_composite(actor,(round(l['x']*900-96*scale),round(l['y']*900-180*scale)))
        row=next(x for x in rows if x['id']==id_)
        for j,c in enumerate(row['configs']):
            crop=bg.crop(tuple(round(v*900) for v in c['normalizedCrop'])).convert('RGB').resize((304,304),Image.Resampling.LANCZOS)
            x=j*(304+8)+4;y=i*(304+26)+24;board.paste(crop,(x,y))
            label=f"{id_} / {c['zoom']:.2f}x / actor {c['nominalActorHeightPx'][1]} px"
            d.text((x,y-19),label,font=font,fill='#fff0d0')
    board.save(out/f"study-crop-{group[0]}-{group[-1]}.jpg",quality=84)
print('layouts',len(rows),'vertically fully contained',sum(all(c['nominalActorVerticallyInCrop'] for c in r['configs']) for r in rows))
