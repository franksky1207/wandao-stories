from PIL import Image
import numpy as np,json,math,hashlib
from scipy.ndimage import label
from pathlib import Path
R=Path(__import__('os').environ.get('ROTATION_STUDY_INPUT', '.')); O=R/'c4'; O.mkdir(exist_ok=True)
def frames(g):
 im=Image.open(R/f'{g}-sheet.png').convert('RGBA'); a=np.array(im)[:,:,3]
 # alpha-core only for segmentation; keep original source RGBA in crop incl antialias.
 active=(a>=32).sum(axis=0)>=3
 edges=np.flatnonzero(np.r_[False,active,False][1:]!=np.r_[False,active,False][:-1]).reshape(-1,2)
 runs=[tuple(map(int,e)) for e in edges if e[1]-e[0]>12]
 # 4 known cardinal headings if the sheet passes semantic QA; 3 is not auto-counted as 4
 angles={'male':[0,90,180,270],'female':[90,180,270]}[g]
 rows=[]
 for j,((l,r),angle) in enumerate(zip(runs,angles)):
  aa=a[:,l:r]; ys,xs=np.where(aa>=32)
  top=int(ys.min());bottom=int(ys.max()+1);h=bottom-top
  # tight native crop, 12 pixels separate fringe from core. no resampling for deployed asset.
  margin=12;box=(max(0,l-margin),max(0,top-margin),min(im.width,r+margin),min(im.height,bottom+margin))
  crop=im.crop(box)
  # legs, heel/base candidate, torso-center fallback when feet obstructed (review flag)
  mask=aa>=128
  y0=top+int(.82*h);y1=top+int(.94*h)
  ly,lx=np.where(mask[y0:y1,:]); anchx=float(np.median(lx)+l)
  ty,tx=np.where(mask[top+int(.32*h):top+int(.58*h),:]);torso=float(np.median(tx)+l)
  # threshold lower row occupancy, reject isolated alpha artifacts
  robust=np.flatnonzero(mask.sum(axis=1)>=max(3,int(.008*h)))
  foot=int(robust[-1]+1)
  # source alpha low-amplitude/orphan count; never blend synthetic orientations
  core=mask.sum(); labs,compN=label(mask)
  counts=np.bincount(labs[mask]); big=sum(counts>int(.01*core))
  edge=[int((np.asarray(crop)[:,:,3]>=32)[b].sum()) for b in (0,-1)] 
  c=np.array(crop)
  sizes={}
  for q in [80,85,90,95]:
   p=O/f'{g}-{angle:03}-q{q}.webp';crop.save(p,format='WEBP',quality=q,method=6,alpha_quality=100,exact=True)
   d=np.array(Image.open(p).convert('RGBA'))
   # alpha exact and RGB error only on truly visible core; no requirement of RGB exact for lossy
   valid=c[:,:,3]>=128
   err=np.abs(c[:,:,:3].astype(np.int32)-d[:,:,:3].astype(np.int32))[valid]
   sizes[str(q)]={'bytes':p.stat().st_size,'alphaExact':bool(np.array_equal(c[:,:,3],d[:,:,3])),'coreRGBMAE':round(float(err.mean()),3)}
  # any source alpha >32 outside box? sum after segmentation excludes other cells
  rows.append({'angle':angle,'cellCoreX':[l,r],'coreY':[top,bottom],'crop':list(box),'pixelDimensions':list(crop.size),
               'bodyHeight':h,'footY':foot-box[1],'rotationX':round(anchx-box[0],2),'torsoX':round(torso-box[0],2),
               'anchorDeltaOverHeight':round(abs(torso-anchx)/h,4),'scaleToRefHeight':round(768/h,5),
               'largeConnectedComponents':int(big),'corePixels':int(core),'cropEdgeCorePixels':edge,
               'decodedBytes':crop.width*crop.height*4,'webp':sizes})
 return {'sourceSize':list(im.size),'detectedViews':len(runs),'viewRows':rows}
res={g:frames(g) for g in ['male','female']}
(O/'measure.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
# aggregate only three added derivatives, front remains existing canonical asset
for g,v in res.items():
 rr=[r for r in v['viewRows'] if r['angle']!=0]
 print(g,'views',v['detectedViews'],'height range',min(r['bodyHeight'] for r in v['viewRows']),max(r['bodyHeight'] for r in v['viewRows']))
 print('angles',[(r['angle'],r['pixelDimensions'],r['footY'],r['rotationX'],r['torsoX'],r['anchorDeltaOverHeight']) for r in v['viewRows']])
 print('three derivatives totals', {q:sum(r['webp'][str(q)]['bytes'] for r in rr) for q in [80,85,90,95]}, 'decoded',sum(r['decodedBytes'] for r in rr),'alphaExact',all(r['webp'][str(q)]['alphaExact'] for r in rr for q in [80,85,90,95]))
print('balanced 121 male/121 female extrapolation')
for q in [80,85,90,95]:
 tot=121*sum(r['webp'][str(q)]['bytes'] for v in res.values() for r in v['viewRows'] if r['angle']!=0)
 print(q,tot,round(tot/1024**2,2))
