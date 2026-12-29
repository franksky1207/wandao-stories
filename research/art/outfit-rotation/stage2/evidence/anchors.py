from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
R=Path(__import__('os').environ.get('ROTATION_STUDY_INPUT', '.')); O=R/'c4'
m=json.load(open(O/'measure-fast.json'))
rows=[]
W=240; H=450
out=Image.new('RGB',(4*W,2*H),'#e4e1dc')
for j,(g,v) in enumerate(m.items()):
 src=Image.open(R/f'{g}-sheet.png').convert('RGBA'); a=np.array(src)[:,:,3]
 entries=[]
 # preserve canonical original front for both genders; optional generated front diagnostics only
 fsrc=Image.open(R/f'{g}.png').convert('RGBA')
 fa=np.array(fsrc)[:,:,3]; yy,xx=np.where(fa>=32); t,b,l,r=int(yy.min()),int(yy.max()+1),int(xx.min()),int(xx.max()+1)
 h=b-t; bx=(max(0,l-12),max(0,t-12),min(fsrc.width,r+12),min(fsrc.height,b+12))
 mask=fa[t+int(.82*h):t+int(.94*h),l:r]>=128
 ax=float(np.median([(p[0]+p[-1])/2+l-bx[0] for row in mask if len(p:=np.flatnonzero(row))>0]))
 ffoot=np.flatnonzero((fa>=128).sum(axis=1)>=max(3,int(.008*h)))[-1]+1-bx[1]
 entries.append({'angle':0,'source':'canonical front','crop':bx,'footY':int(ffoot),'bodyHeight':h,'rotationX':ax,'image':fsrc.crop(bx)})
 for e in v['viewRows']:
  l,r=e['cellCoreX'];t,b=e['coreY']; h=b-t
  mask=a[t+int(.82*h):t+int(.94*h),l:r]>=128
  ax=float(np.median([(p[0]+p[-1])/2+l-e['crop'][0] for row in mask if len(p:=np.flatnonzero(row))>0]))
  e['proposedRotationX']=ax;e['anchorTorsoDelta']=round(abs(ax-e['torsoX'])/h,4)
  e['qaFlag']=e['anchorTorsoDelta']>.03
  if e['angle']!=0:
   entries.append({**e,'source':'generated sheet','rotationX':ax,'image':src.crop(tuple(e['crop']))})
 for k,e in enumerate(entries):
  scaling=340/e['bodyHeight'];im=e['image'];im=im.resize((round(im.width*scaling),round(im.height*scaling)),Image.Resampling.LANCZOS)
  img=Image.new('RGBA',(W,H),'#e4e1dc');d=ImageDraw.Draw(img)
  d.line((120,24,120,386),fill='#b12433',width=2);d.line((6,386,234,386),fill='#2c7489',width=2)
  x=round(120-e['rotationX']*scaling); y=round(386-e['footY']*scaling)
  img.alpha_composite(im,(x,y));d=ImageDraw.Draw(img);d.text((8,415),f'{g} {e["angle"]}° {e["source"]}',fill='black')
  out.paste(img,(k*W,j*H))
  if e['angle']!=0:rows.append({'gender':g,'angle':e['angle'],'rotationX':e['rotationX'],'qaFlag':e['qaFlag'],'anchorTorsoDelta':e['anchorTorsoDelta']})
out.save(O/'aligned-views.jpg',quality=90)
(O/'anchors.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(rows)
