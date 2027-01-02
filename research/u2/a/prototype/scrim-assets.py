"""U2 A: local mask stress test against actual formal assets (not in-game projection or glyph sampling).
Requires Python, NumPy, Pillow. Usage: python scrim-assets.py /path/to/wandao /path/to/output.json
"""
import json,sys
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
import numpy as np
repo=Path(sys.argv[1]); out=Path(sys.argv[2])
idx=json.loads((repo/'assets/backgrounds/scene-index.json').read_text())
assets=[('scene', x['id'], x['path']) for x in idx['scenes']]
assets += [('map','radial','assets/main-city/maps/radial-formal.webp')]+[('map',x['id'],x['path']) for x in json.loads((repo/'assets/academies/index.json').read_text())['rows'] if x['kind']=='academy-map']
views=[(1280,900),(1440,900),(390,844),(320,720),(844,390),(1024,360)]
def linear(x):
 x=np.asarray(x,dtype=float)/255
 return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def lum(x):return np.sum(linear(x)*[.2126,.7152,.0722],axis=-1)
def rgb(s):return np.asarray(bytes.fromhex(s.lstrip('#')) and list(bytes.fromhex(s.lstrip('#'))),dtype=float)
fg=rgb('f4eddf'); secondary=rgb('c2cad0'); base=rgb('17212c')
alpha_levels=[0,.15,.3,.45,.60,.68,.72,.75,.80,.85,.90,.95,1.0]
target=4.5
def rects(w,h):
 # Fixed-scale sample text surfaces; actual HUD varies by state, these are probes, not a layout claim.
 # Same rectangles for each strategy; include bright top and dark/bright bottom stress.
 return [(8,8,min(w-8,248),min(h-8,56)),(8,max(60,h-112),min(w-8,440),h-20)]
all_rows=[]; thumbs={};total=len(assets)*len(views)*2
for t,i,p in assets:
 with Image.open(repo/p) as im:
  im=im.convert('RGB')
  # exact dimensions being evaluated; fit (crop) not sphere/actual camera. No source writes.
  small=im.copy();small.thumbnail((210,210))
  for w,h in views:
   sample=ImageOps.fit(small,(min(w,300),round(h*min(w,300)/w)),Image.Resampling.BILINEAR)
   sw,sh=sample.size;x=np.asarray(sample,dtype=np.float32)
   for k,(x1,y1,x2,y2) in enumerate(rects(w,h)):
    X1,X2=round(sw*x1/w),round(sw*x2/w);Y1,Y2=round(sh*y1/h),round(sh*y2/h);pixels=x[Y1:Y2,X1:X2].reshape(-1,3)
    scores=[]
    for a in alpha_levels:
     l=lum(pixels*(1-a)+base*a)
     cr1=(np.maximum(lum(fg),l)+.05)/(np.minimum(lum(fg),l)+.05)
     cr2=(np.maximum(lum(secondary),l)+.05)/(np.minimum(lum(secondary),l)+.05)
     score=np.minimum(cr1,cr2)
     scores.append((float(score.min()),float((score<target).mean())))
    ix=next((j for j,r in enumerate(scores) if r[0]>=target),None)
    all_rows.append({'kind':t,'id':i,'path':p,'viewport':[w,h],'probe':k,'frac':(x2-x1)*(y2-y1)/(w*h),'minAlpha':None if ix is None else alpha_levels[ix],'bareBelow':scores[0][1],'contrast72Below':scores[alpha_levels.index(.72)][1],'contrast85Below':scores[alpha_levels.index(.85)][1],'contrast90Below':scores[alpha_levels.index(.90)][1], 'contrast72Min':scores[alpha_levels.index(.72)][0], 'contrast85Min':scores[alpha_levels.index(.85)][0], 'contrast90Min':scores[alpha_levels.index(.90)][0]})
# Static actual assets, each probe equally weighted; ratios are weighted by probe area per viewport only for dye proxy.
for a in ('all','scene','map'):
 r=[x for x in all_rows if a=='all' or x['kind']==a]
 print(a,len(r),'any below bare',sum(x['bareBelow']>0 for x in r),'72%',sum(x['contrast72Below']>0 for x in r),'85%',sum(x['contrast85Below']>0 for x in r),'90%',sum(x['contrast90Below']>0 for x in r),'max al',max(x['minAlpha'] for x in r))
def avg(xs):return sum(xs)/len(xs)
# One static mask level per image+viewport+probe; no per-frame modulation.
# contrast algebra uses sRGB blend as browser's common alpha approximation, not actual rendered text pixels.
summaries={}
for a in ('all','scene','map'):
 r=[x for x in all_rows if a=='all' or x['kind']==a]
 summaries[a]={'probes':len(r),'assets':len(set(x['id'] for x in r)),'bare_probes_below':sum(x['bareBelow']>0 for x in r),'72_probes_below':sum(x['contrast72Below']>0 for x in r),'85_probes_below':sum(x['contrast85Below']>0 for x in r),'90_probes_below':sum(x['contrast90Below']>0 for x in r),'max_required':max(x['minAlpha'] for x in r),'mean_required':avg([x['minAlpha'] for x in r]),'level_counts':{str(k):sum(x['minAlpha']==k for x in r) for k in alpha_levels},'avg_local_90_dye':avg([x['frac']*.90 for x in r])*2,'avg_local_static_required_dye':avg([x['frac']*x['minAlpha'] for x in r])*2,'min_contrast_at_90':min(x['contrast90Min'] for x in r)}
keys=[k for k in all_rows[0] if k not in ('kind','path')]
asset_lookup={x['id']:{'kind':x['kind'],'path':x['path']} for x in all_rows}
out.write_text(json.dumps({'method':'161 actual original map/scene files, 6 viewports, 2 fixed text probe rects; low-resolution cropped fit, static source unlike formal camera/pano; analysis of hypothetical text backgrounds, not text pixels','target':target,'foreground':['#f4eddf','#c2cad0'],'scrim':'#17212c','levels':alpha_levels,'summary':summaries,'assets':asset_lookup,'rowColumns':keys,'rows':[[x[k] for k in keys] for x in all_rows]},ensure_ascii=False,separators=(',',':'))+'\n')
