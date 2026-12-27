"""Create fixed actual-display comparison sheets; reads original index and never writes source."""
import hashlib,json,sys,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(sys.argv[1]); out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
rows=json.loads((root/'assets/battle/battle-index.json').read_text())['assets']; targets=[x for x in rows if x['type'] in ('enemy','boss')]; defs={'H1':[18,9,13,19,30],'H2':[18,9,13,18,27],'A':[18,9,15,24,36],'B':[18,9,15,24,40]}; ranks=['player','small','medium','large','boss'];
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14); small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
assets={};metrics=[]
for a in targets:
 p=root/a['path']; digest=hashlib.sha256(p.read_bytes()).hexdigest();assert digest==a['sha256'];im=Image.open(p);assert list(im.size)==[a['width'],a['height']]; v=a['visible_bbox']; vis=im.convert('RGBA').crop(v);assets[a['id']]=vis
 w,h=vis.size;metrics.append(dict(id=a['id'],name=a['name'],type=a['type'],size_class=a['size_class'],locomotion=a['locomotion'],aspect=w/h,sha256=digest,metrics={name:{'visible_height_pct':q[ranks.index(a['size_class'])],'visible_width_pct':w/h*q[ranks.index(a['size_class'])]} for name,q in defs.items()}))
# actual phone 360 CSS pixels, actual desktop 720; all four alternatives placed with each distinct figure. dark/light alternating rows.
for side in (360,720):
 cw=int(side*.68)+20; rh=int(side*.42)+38
 # desktop 4 figures per board, phone 8 figures per board to avoid exceedingly tall evidence screenshots.
 n=8 if side==360 else 4
 for i in range(0,len(targets),n):
  rs=targets[i:i+n]; sheet=Image.new('RGB',(cw*4,rh*len(rs)+30),'#161c25');d=ImageDraw.Draw(sheet)
  for j,name in enumerate(defs): d.text((j*cw+8,8),f'{name} | battlefield {side}px',font=font,fill='white')
  for aidx,a in enumerate(rs):
   vis=assets[a['id']]; w,h=vis.size; y=30+aidx*rh; bg='#c3c7c9' if aidx%2==0 else '#1e293b';fg='#18181b' if aidx%2==0 else '#f1f5f9';
   for j,(key,q) in enumerate(defs.items()):
    x=j*cw; d.rectangle((x+1,y+1,x+cw-2,y+rh-2),fill=bg); pct=q[ranks.index(a['size_class'])];nh=round(side*pct/100);nw=round(w/h*nh);o=vis.resize((nw,nh),Image.Resampling.LANCZOS);pos=(x+(cw-nw)//2,y+rh-22-nh);sheet.paste(o,pos,o); d.text((x+6,y+5),a['id'].replace('battle-','')+' '+a['size_class']+' '+a['locomotion'],font=small,fill=fg);d.text((x+6,y+rh-19),f'{nh}h x {nw}w px',font=small,fill=fg)
  sheet.save(out/f'atlas-{side}-{i+1:02}-{i+len(rs):02}.jpg',quality=91,subsampling=0)
(out/'all80-widths.json').write_text(json.dumps({'source_index':'assets/battle/battle-index.json','verified_source_sha_count':len(metrics),'schemes':defs,'rows':metrics},ensure_ascii=False,indent=2)+'\n')
