import subprocess, io
import json, numpy as np, colorsys, math, hashlib, sys
from pathlib import Path
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, label, maximum_filter
root=Path('/tmp/wandao'); out=Path('/tmp/cloth_masks')
dat=json.load(open(out/'base-index.json'))
bodies=[a for a in dat['assets'] if a['kind']=='body']
# Per outfit, visually chosen changing fabric hue. Existing accepted masks stay.
group_family={
'01-f':'purple','01-m':'blue','02-f':'rust','02-m':'teal','03-f':'purple','03-m':'teal','04-f':'red','04-m':'teal','05-f':'purple','05-m':'blue','06-f':'red','06-m':'olive','07-f':'olive','07-m':'purple','08-f':'charcoal','08-m':'olive','09-f':'teal','09-m':'charcoal','10-f':'teal','10-m':'purple','11-f':'rust','11-m':'apron','12-f':'red','12-m':'trousers','13-f':'purple','13-m':'blue','body-alt-a-f':'trousers','body-alt-a-m':'trousers','body-alt-c-f':'blue','body-alt-c-m':'blue','body-alt-r-f':'blue','body-alt-r-m':'blue','body-alt-s-f':'purple','body-alt-s-m':'purple','body-alt-t-f':'charcoal','body-alt-t-m':'charcoal','body-alt-w-f':'workcloth','body-alt-w-m':'workcloth',
}
palette={'trousers':['#536e90','#4c765b','#65538c'],'workcloth':['#8a4b59','#65538c','#967042'],'charcoal':['#86534f','#38766a','#76608d'],'blue':['#86534f','#38766a','#967042'],'purple':['#346f68','#87663c','#3c688a'],'teal':['#8a4b59','#65538c','#967042'],'red':['#356e70','#625085','#4d703e'],'rust':['#426f68','#65578a','#446a94'],'apron':['#87544e','#536e90','#4c765b'],'olive':['#886078','#3c6e8d','#3b7a6e']}
# Original approved color values are supersets for previous use.
def mask_for(a, im, family):
 rgb=im[:,:,:3].astype(float)/255; alpha=im[:,:,3]/255
 r,g,b=rgb.transpose(2,0,1);mx=rgb.max(axis=2);mn=rgb.min(axis=2); chrom=mx-mn; lum=.2126*r+.7152*g+.0722*b
 h=np.zeros_like(mx);den=np.maximum(chrom,1e-9)
 h=np.where(mx==r,((g-b)/den)%6,h);h=np.where(mx==g,(b-r)/den+2,h);h=np.where(mx==b,(r-g)/den+4,h);h=(h/6)%1
 sat=chrom/np.maximum(mx,.001)
 yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]]; yy=yy/im.shape[0]; xx=xx/im.shape[1]
 if family=='trousers':
  if a['id'].startswith('12-m'):
   sel=(yy>.06)&(yy<.51)&(r-g<.048)&(b>g-.095)&(chrom<.175)&(lum>.035)&(lum<.42)
  else:
   sel=(yy>.42)&(yy<.78)&(r>g-.01)&(r-g<.105)&(chrom<.20)&(lum>.045)&(lum<.31)
 elif family=='workcloth':
  sel=(yy>.10)&(yy<.73)&(r-g<.060)&(b>g-.095)&(chrom<.16)&(lum>.065)&(lum<.42)
 elif family=='charcoal':
  sel=(b>g-.025)&(r-g<.055)&(lum<.31)&(lum>.035)&(yy>.10)&(yy<.65)
 elif family=='blue':
  sel=(b>g+.006)&(b>r-.008)&(r<g+.038)&(chrom>.023)&(sat>.085)&(lum<.65)
 elif family=='purple':
  sel=(h>.70)&(h<.995)&(b>g+.020)&(r>g+.018)&(chrom>.035)&(sat>.13)&(lum<.68)
 elif family=='teal':
  sel=(g>r-.025)&(b>g-.060)&(r-b<.026)&(chrom>.024)&(sat>.10)&(lum<.52)
 elif family=='red' or family=='rust':
  sel=((h<(.058 if family=='red' else .071))|(h>.91))&(r>g+.045)&(chrom>.06)&(sat>.25)&(lum<(.57 if family=='red' else .48))&(g<r*.78)
  # Limit 11-f coat to avoid hands/skin at elbow and neck by chromatic gates.
  if a['id'].startswith('02-f'):
   sel &= (yy>.29)&(yy<.72)
  if a['id'].startswith('11-f'):
   sel &= (yy>.06)&(yy<.73)
 elif family=='olive':
  sel=(h>.060)&(h<.38)&(g>r-.040)&(g>b+.018)&(chrom>.025)&(sat>.13)&(lum<.43)
 elif family=='apron':
  # The grey-blue apron is selected only within its torso-to-hem band.
  sel=(abs(r-g)<.045)&(b>g-.028)&(b>r-.040)&(lum<.54)&(lum>.075)&(yy>.16)&(yy<.72)
 else: raise ValueError(family)
 # Exclude collar skin and shoes, maintain isolated fabric edges, avoid lower metallic boots.
 sel &= (yy>.05)&(yy<.78)&(alpha>.5)
 labs,num=label(sel);cnt=np.bincount(labs.ravel());keep=cnt>=max(14,im.shape[0]*im.shape[1]*0.00009);keep[0]=False
 sel=keep[labs]
 # Antialias only inward, preserving transparent pixels and neighboring unmasked details.
 w=gaussian_filter(sel.astype(float),.65)
 w=np.where(sel,np.minimum(1,w*1.24),0)
 return np.rint(w*255).astype(np.uint8)

def tint(im, mask, he):
 x=im[:,:,:3]/255
 y=np.sum(x*np.array([.2126,.7152,.0722]),axis=-1)
 target=np.array([int(he[i:i+2],16)/255 for i in (1,3,5)])
 vv=target-np.sum(target*np.array([.2126,.7152,.0722]))
 mag=.8*np.clip(y/.24,.35,1)
 for c in vv:
  if c>0:mag=np.minimum(mag,(1-y)/c)
  elif c<0:mag=np.minimum(mag,y/-c)
 z=mask/255;res=im.copy()
 res[:,:,:3]=np.rint(np.clip(x*(1-z[:,:,None])+(y[:,:,None]+vv*mag[:,:,None])*z[:,:,None],0,1)*255).astype(np.uint8)
 return res

patch={}; summary=[]; new_assets=[]; images=[]
for a in bodies:
 id=a['id']; group=id.rsplit('-',1)[0]; f=group_family[group]
 src=np.array(Image.open(root/a['path']).convert('RGBA'))
 if a.get('maskPath'):
  mask=np.array(Image.open(io.BytesIO(subprocess.check_output(['git','-C',str(root),'show','a9ba2d6b25d7c00a209b4fe76452f05942a2ac89:'+a['maskPath']]))).convert('L'));path=a['maskPath']
 else:
  mask=mask_for(a,src,f);path=f'assets/contest/masks/{id}-fabric-v2.png'
 before=mask.copy()
 skin_path=root/f'assets/contest/masks/{id}-skin.png'
 if '--skin-safe' in sys.argv and skin_path.exists():
  sm=np.array(Image.open(skin_path).convert('L')); mask=np.minimum(mask,255-sm).astype(np.uint8)
 if a.get('maskPath') and not np.array_equal(before,mask):
  path=f'assets/contest/masks/{id}-fabric-v2.png'
 if ('--apply' in sys.argv and (not a.get('maskPath') or path!=a['maskPath'])):
  mp=root/path;Image.fromarray(mask).save(mp,optimize=True)
  new_assets.append({'id':id+'-fabric-v2-mask','kind':'mask','path':path,'width':a['width'],'height':a['height'],'bytes':mp.stat().st_size,'sha256':hashlib.sha256(mp.read_bytes()).hexdigest(),'grade':'B','variant':'derived','role':'fabric','targetId':id})
 # group shared colors (retaining any previous approved list)
 cols=list(dict.fromkeys((a.get('approvedColors') or [])+palette[f]))
 patch[id]={'maskPath':path,'approvedColors':cols,'colorAlgorithm':'luma-chroma-v1'}
 changes=[]
 for col in cols:
  new=tint(src,mask,col);d=abs(new[:,:,:3].astype(float)-src[:,:,:3]);changes.append({'color':col,'meanRgbDeltaMasked':round(float(np.mean(d[mask>128])),2) if np.any(mask>128) else 0,'changedPixels':int(np.sum(np.max(d,axis=2)>4)),'outsideMaskMaxDelta':int(d[mask==0].max(initial=0))})
 summary.append({'id':id,'family':f,'oldMask':bool(a.get('maskPath')),'maskPixels':int(np.sum(mask>128)),'maskFraction':round(float(np.sum(mask>128)/np.sum(src[:,:,3]>128)),3),'changes':changes})
 cover=src.copy(); mm=mask/255;cover[:,:,:3]=np.rint(src[:,:,:3]*(1-mm[:,:,None]*.6)+np.array([240,35,215])*mm[:,:,None]*.6)
 variants=[src,cover]+[tint(src,mask,col) for col in cols]
 images.append((id,cols,variants))
# 8 bodies per sheet each with original, pink overlay and 3+ swatches
for pg in range(math.ceil(len(images)/8)):
 batch=images[pg*8:pg*8+8]; cell=140; hh=200; cols=7
 sheet=Image.new('RGB',(cols*cell,len(batch)*hh),'#dfdfdc');d=ImageDraw.Draw(sheet)
 for row,(id,colors,variants) in enumerate(batch):
  for i,img in enumerate(variants):
   x=i*cell;y=row*hh
   pix=Image.fromarray(img);pix.thumbnail((cell-8,hh-23));sheet.paste(pix,(x+(cell-pix.width)//2,y+22),pix)
   d.text((x+3,y+2),id if i==0 else ('MASK' if i==1 else colors[i-2]),fill='#151a21')
 sheet.save(out/f'review-{pg:02d}.jpg',quality=93)
json.dump(summary,open(out/'summary.json','w'),indent=2,ensure_ascii=False)
json.dump({'updates':[dict(id=k,**v) for k,v in patch.items()],'masks':new_assets},open(out/'patch.json','w'),indent=2,ensure_ascii=False)
print('bodies',len(images),'new',len(new_assets),'low coverage',[(x['id'],x['family'],x['maskFraction']) for x in summary if x['maskFraction']<.04])
print('low mean delta',[(x['id'],y['color'],y['meanRgbDeltaMasked']) for x in summary for y in x['changes'] if y['meanRgbDeltaMasked']<6])
