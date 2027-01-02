"""U2 D: inspect actual 20 battle floors and 120 scenes; no source assets modified.
Luminance and edge ratios are proxies, not human legibility validation or art grades."""
import os,json,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
root=Path(os.getenv('WANDAO_ROOT','/tmp/wandao-skill'));out=Path(os.getenv('U2_D_OUT',Path(__file__).resolve().parent.parent/'evidence'));out.mkdir(parents=True,exist_ok=True)
art=json.loads((root/'assets/battle/battle-index.json').read_text())['assets']; scenes=json.loads((root/'assets/backgrounds/scene-index.json').read_text())['scenes']
floors=sorted((a for a in art if a['type']=='background'),key=lambda a:a['number']); assets={a['id']:a for a in art}
fontpath='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
font=ImageFont.truetype(fontpath,15,index=3);fsmall=ImageFont.truetype(fontpath,12,index=3)
def get(a,size):
    return Image.open(root/a['path']).convert('RGBA').resize(size,Image.Resampling.LANCZOS)
def sheet(rows,cols,w,h,path,sub):
    img=Image.new('RGB',(cols*w,math.ceil(len(rows)/cols)*h),'#102932');d=ImageDraw.Draw(img)
    for j,a in enumerate(rows):
        x,y=j%cols*w,j//cols*h;im=get(a,(w-6,h-28));img.paste(im,(x+3,y+3),im);d.text((x+3,y+h-23),sub(a),font=fsmall,fill='#f0e6cc')
    img.save(out/path,quality=89,method=4)
sheet(floors,5,230,257,'battle-floors.webp',lambda a:f"{a['number']:02d} | {a['stage_from']}–{a['stage_to']} {a['name']}")
sheet(scenes,9,146,171,'academy-scenes-review.webp',lambda a:f"{a['academyNumber']}-{a['sceneNumber']} {a['name']}")
def luminance(rgb):
    a=np.asarray(rgb,dtype=np.float32)/255.0;a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
    return (a*np.array([.2126,.7152,.0722])).sum(axis=-1)
def field(a,S):
    im=get(a,(S,S));im.alpha_composite(Image.new('RGBA',(S,S),(8,16,28,23)));return im
# Representative existing bodies, exact anchor and height ratio; neutral poses.
body_specs=[('battle-player-00-male',.5,.85,.18),('battle-enemy-05',.25,.45,.15),('battle-boss-39',.68,.47,.36)]
def mask_and_sprite(a,S,x,y,h):
    rect=a['visible_bbox'];scale=h*S/(rect[3]-rect[1]);size=(round(a['width']*scale),round(a['height']*scale));sprite=get(a,size)
    pos=(round(x*S-a['anchor']['x']*scale),round(y*S-a['anchor']['y']*scale))
    full=Image.new('RGBA',(S,S),(0,0,0,0));full.alpha_composite(sprite,pos);return full
def dilated(mask,r):return mask.filter(ImageFilter.MaxFilter(r*2+1))
def inner_edge(mask):
    m=np.asarray(mask)>=192
    e=np.asarray(mask.filter(ImageFilter.MinFilter(3)))<192
    return m&e
def ratio(a,b): return (np.maximum(a,b)+.05)/(np.minimum(a,b)+.05)
def outline(im,sprite,kind):
    a=sprite.getchannel('A');m=a.point(lambda x:255 if x>=128 else 0)
    if kind=='dark1':
       o=Image.new('RGBA',im.size,(14,17,25,0));o.putalpha(dilated(m,1).point(lambda x:round(x*.83)));im.alpha_composite(o)
    elif kind=='adaptiveSoft':
       # Static per-floor tone selected from central field luminance; no frame-by-frame flicker.
       lm=luminance(np.asarray(im)[:,:,:3]);q=lm[im.height//5:im.height*4//5,im.width//5:im.width*4//5].mean()
       tone=(230,218,176) if q<.22 else (11,20,28)
       o=Image.new('RGBA',im.size,(*tone,0));shadow=dilated(m,2).filter(ImageFilter.GaussianBlur(1.1)).point(lambda x:round(x*.62));o.putalpha(shadow);im.alpha_composite(o)
    elif kind=='dual2':
       o=Image.new('RGBA',im.size,(12,17,24,0));o.putalpha(dilated(m,2).point(lambda x:round(x*.9)));im.alpha_composite(o)
       o=Image.new('RGBA',im.size,(243,231,179,0));o.putalpha(dilated(m,1).point(lambda x:round(x*.62)));im.alpha_composite(o)
    im.alpha_composite(sprite)
def assess(bg,full,kind):
    # Boundary sample ratio: at true body edge vs same underlying backdrop.
    # For outline alternatives sample a union band near the body; estimate at least
    # one contrast edge within local dilated neighborhood. Not WCAG text check.
    S=bg.width; m=full.getchannel('A').point(lambda x:255 if x>=128 else 0); bandMask=(np.asarray(dilated(m,2))>0)&(np.asarray(m.filter(ImageFilter.MinFilter(3)))<255)
    c=bg.copy();outline(c,full,kind);L=luminance(np.asarray(c)[:,:,:3]);B=luminance(np.asarray(bg)[:,:,:3]);r=ratio(L,B)
    direct=inner_edge(full.getchannel('A'));edgeTest=np.asarray(Image.fromarray((r>=3).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(5)))>0
    return {'opaqueBoundaryPositions':int(direct.sum()),'contrastProxyPercent':round(float(edgeTest[direct].mean()*100),2) if direct.sum() else None}
data=[];imgs={}
for S in [320,720]:
 for a in floors:
  bg=field(a,S);L=luminance(np.asarray(bg)[:,:,:3]);inner=L[S//5:S*4//5,S//5:S*4//5];grad=np.abs(np.diff(inner,axis=0)).mean()+np.abs(np.diff(inner,axis=1)).mean()
  row={'background':a['id'],'S':S,'centerMeanLinearLuma':round(float(inner.mean()),5),'centerSpread':round(float(inner.std()),5),'gradientMean':round(float(grad),5),'bodies':{}}
  for id,x,y,h in body_specs:
   f=mask_and_sprite(assets[id],S,x,y,h);row['bodies'][id]={k:assess(bg,f,k) for k in ['base','dark1','dual2','adaptiveSoft']}
  data.append(row)
# 4 real floors (bright, dark, distinct palette) and current scene originals,
# compare composited neutral bodies unchanged vs one pixel/dual outline.
rows=[]
for a in [floors[0],floors[8],floors[18],floors[19]]:
 rows.append(a)
S=310;sheetim=Image.new('RGB',(S*4, len(rows)*(S+25)), '#102932');d=ImageDraw.Draw(sheetim)
for i,a in enumerate(rows):
 for j,k in enumerate(['base','dark1','dual2','adaptiveSoft']):
  c=field(a,S)
  for id,x,y,h in body_specs: outline(c,mask_and_sprite(assets[id],S,x,y,h),k)
  x,y=j*S,i*(S+25);sheetim.paste(c,(x,y+25));d.text((x+8,y+3),f"{a['number']:02d} / {a['name']}  {k}",font=font,fill='#eee1c3')
sheetim.save(out/'body-contrast-comparison.webp',quality=91,method=4)
summary={}
for S in [320,720]:
 for id,*_ in body_specs:
  for k in ['base','dark1','dual2','adaptiveSoft']:
   v=[a['bodies'][id][k]['contrastProxyPercent'] for a in data if a['S']==S]
   summary[f'{S}/{id}/{k}']={'mean':round(float(np.mean(v)),2),'min':min(v),'max':max(v)}
res={'scope':'20 true battle floors × 2 sizes × 3 real asset bodies × 4 treatments; static composite neutral pose, local boundary contrast proxy on same underlying background, not whole actor readability or WCAG conformance, not live renderer. 120 scene images thumbnail review not individual new art acceptance.','floorCount':len(floors),'floorBytes':sum(a['bytes'] for a in floors),'sceneCount':len(scenes),'sceneBytes':sum((root/a['path']).stat().st_size for a in scenes),'panoramaBytes':sum(a['panorama']['bytes'] for a in scenes),'summary':summary,'rows':data}
(out/'background-audit.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in res.items() if k!='rows'},ensure_ascii=False,indent=2))
