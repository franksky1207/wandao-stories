from PIL import Image,ImageDraw,ImageFilter,ImageFont
import numpy as np
from pathlib import Path
import json,hashlib
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
repo=Path(__file__).resolve().parents[5]; base=repo/'assets/contest/heads'; masks=repo/'assets/contest/masks'; out=Path(__file__).resolve().parent
# Anatomical exclusion outlines; normalized to each original image. Every polygon is a non-hair island.
# A small conservative dilation avoids painting facial pixels near fringe edges.
faces={
'm01': [[(74,30),(78,30),(81,32),(83,37),(84,42),(85,48),(84,54),(83,59),(82,64),(81,70),(78,77),(73,84),(71,87),(72,100),(30,100),(35,90),(35,77),(37,72),(34,69),(31,66),(27,64),(25,61),(26,57),(25,54),(26,51),(28,50),(32,50),(35,52),(36,56),(38,57),(39,60),(43,62),(44,68),(46,64),(45,60),(47,58),(50,58),(46,55),(46,51),(48,47),(54,45),(59,42),(64,41),(68,37),(71,32)]],
'm02': [[(59,28),(62,29),(65,29),(69,29),(72,28),(75,29),(77,33),(74,36),(73,40),(76,42),(80,40),(82,41),(83,46),(81,51),(82,56),(82,62),(81,70),(79,77),(74,84),(72,88),(74,100),(30,100),(32,91),(33,83),(33,73),(33,69),(29,68),(25,65),(23,61),(22,58),(24,53),(26,51),(29,51),(33,54),(34,58),(35,61),(39,64),(43,66),(43,64),(41,62),(41,59),(44,59),(47,58),(44,56),(43,53),(45,50),(46,46),(51,45),(57,43),(62,42),(65,38),(65,35),(62,32)]],
'm03': [[(67,30),(74,29),(80,30),(84,35),(84,44),(84,51),(82,56),(82,62),(81,70),(77,77),(72,84),(68,87),(70,100),(27,100),(28,88),(29,77),(28,69),(24,65),(21,63),(20,58),(20,54),(21,51),(23,48),(27,47),(30,48),(31,51),(34,52),(35,55),(38,56),(40,55),(40,57),(44,57),(47,54),(44,52),(48,49),(51,47),(55,45),(59,44),(61,43),(62,47),(61,51),(64,47),(65,44),(65,39),(66,34)]],
'm04': [[(61,29),(64,26),(68,26),(73,28),(78,28),(82,30),(85,35),(87,41),(88,48),(87,55),(86,61),(84,68),(81,74),(76,82),(73,85),(75,100),(30,100),(34,91),(34,78),(35,69),(34,64),(30,62),(27,59),(23,56),(19,51),(16,47),(16,45),(21,46),(27,48),(32,50),(35,53),(36,56),(39,59),(42,59),(43,61),(46,61),(45,58),(45,54),(46,50),(51,47),(54,44),(57,42),(59,36)]],
'm05': [[(42,35),(46,34),(48,36),(50,35),(48,32),(53,33),(56,36),(59,36),(57,32),(62,31),(68,28),(75,27),(82,28),(87,30),(89,34),(89,39),(90,44),(89,50),(88,58),(87,65),(84,72),(81,78),(76,84),(72,87),(74,100),(24,100),(26,89),(28,77),(27,69),(25,63),(22,60),(19,58),(17,55),(17,51),(19,48),(22,47),(25,48),(28,51),(30,54),(33,57),(36,55),(36,50),(36,43),(37,40),(39,37)]],
'm06': [[(63,24),(69,23),(75,24),(80,27),(83,32),(85,39),(87,46),(86,53),(86,59),(84,65),(81,72),(76,78),(72,85),(73,91),(69,94),(49,94),(39,91),(33,88),(30,85),(31,73),(32,63),(33,59),(29,58),(25,55),(23,52),(22,48),(23,45),(24,42),(28,41),(31,42),(34,45),(38,46),(40,48),(42,48),(44,47),(47,45),(51,42),(54,38),(57,32),(60,26)]],
'f01': [[(73,27),(76,28),(79,31),(82,35),(83,40),(83,44),(84,51),(83,57),(83,63),(81,68),(78,75),(74,80),(69,84),(69,91),(70,100),(35,100),(37,89),(37,82),(35,72),(31,65),(29,62),(25,59),(24,55),(25,51),(27,50),(31,51),(33,53),(35,54),(38,53),(39,50),(43,49),(46,48),(50,44),(53,43),(57,43),(59,40),(62,36),(65,35),(67,36),(70,33)]],
'f02': [[(68,26),(72,26),(77,28),(80,31),(83,37),(84,40),(84,46),(84,51),(83,58),(81,65),(78,73),(74,78),(69,84),(69,100),(33,100),(35,90),(36,78),(33,70),(29,67),(25,64),(22,60),(21,56),(21,52),(22,50),(25,49),(29,50),(32,52),(34,56),(36,57),(39,58),(43,59),(45,57),(41,57),(40,53),(41,49),(40,46),(43,43),(47,42),(50,39),(54,37),(58,36),(61,34),(63,31)]],
'f03': [[(71,25),(76,24),(80,27),(84,32),(88,37),(88,43),(89,50),(88,56),(87,63),(84,69),(80,77),(75,82),(72,86),(72,92),(74,100),(33,100),(36,92),(37,83),(38,74),(34,67),(30,63),(25,61),(23,58),(23,54),(25,50),(28,48),(31,49),(35,52),(38,50),(42,47),(46,43),(50,39),(54,35),(57,31),(60,26),(64,23),(67,23),(68,28),(68,33),(66,37),(62,41),(59,42),(63,42),(67,38),(70,32)]],
'f04': [[(59,25),(64,24),(68,24),(73,25),(77,29),(80,35),(82,40),(84,46),(86,53),(84,60),(81,66),(78,72),(75,78),(71,84),(69,88),(71,100),(31,100),(33,91),(33,83),(36,72),(34,66),(31,63),(28,62),(23,60),(20,58),(19,54),(19,51),(20,49),(23,50),(26,52),(30,52),(33,53),(37,50),(41,47),(44,46),(48,43),(52,40),(55,35),(56,30)]],
'f05': [[(61,22),(66,22),(70,22),(74,22),(77,25),(79,31),(80,36),(82,42),(84,49),(84,56),(82,63),(79,70),(76,77),(72,82),(70,88),(71,100),(32,100),(34,91),(34,80),(36,71),(35,66),(32,64),(29,64),(27,61),(23,59),(20,56),(19,52),(20,50),(23,49),(28,50),(33,51),(38,48),(42,45),(45,43),(49,39),(53,34),(55,28),(58,24)]],
'f06': [[(53,28),(56,25),(58,26),(57,30),(55,33),(53,35),(51,36)],[(61,29),(63,32),(63,36),(62,39),(60,40),(59,38)],[(74,31),(76,33),(77,36),(76,39),(73,42),(73,39)],[(58,28),(60,30),(61,34),(61,38),(64,40),(65,44),(62,47),(66,46),(69,43),(71,37),(72,30),(73,32),(74,39),(73,45),(76,41),(78,36),(79,40),(78,43),(82,43),(85,44),(87,49),(87,56),(85,63),(83,70),(79,76),(75,81),(70,85),(70,100),(32,100),(33,93),(35,84),(35,77),(36,70),(37,66),(33,64),(29,63),(25,62),(22,60),(19,58),(16,55),(15,51),(16,48),(18,46),(22,46),(26,48),(30,50),(34,49),(39,47),(43,44),(47,39),(52,34),(55,32),(57,30)]],
}
# Individual locks which cross the face: reclaim only broad, unmistakable parts.
locks={
'f02':[[(61,24),(65,22),(70,24),(71,27),(69,29),(68,28),(68,26),(65,27),(64,30),(64,33),(65,36),(62,39),(58,39),(62,36),(62,33),(60,31),(60,27)]],
'f06':[[(63,27),(65,26),(67,27),(68,35),(67,40),(66,44),(63,47),(61,48),(64,44),(65,39),(64,34)]],
'm01':[[(62,38),(66,32),(69,29),(71,31),(74,32),(73,36),(72,41),(70,45),(67,48),(66,46),(68,43),(69,39),(66,42),(64,45),(61,46)]],

'm06':[[(40,47),(43,45),(47,42),(50,40),(53,37),(52,41),(49,45),(45,48),(42,51),(39,52)],[(39,54),(42,53),(42,59),(44,66),(45,74),(48,78),(45,76),(42,73),(40,68),(39,62)]],
'f01':[[(36,53),(40,50),(42,51),(41,55),(41,59),(43,63),(46,65),(44,65),(41,63),(38,60),(36,56)]],
'f03':[[(37,64),(40,62),(40,70),(40,76),(42,80),(43,85),(41,89),(39,88),(41,84),(39,80),(37,76),(36,70)]],
'f04':[[(21,66),(26,60),(31,55),(36,53),(34,58),(30,63),(27,67),(23,72),(21,76),(21,81),(23,85),(25,90),(24,93),(24,90),(22,85),(19,80),(20,74)]],
'f05':[[(36,59),(38,58),(39,62),(39,68),(41,73),(40,77),(37,80),(34,83),(34,86),(35,89),(33,87),(32,83),(35,79),(38,75),(38,72),(37,68)]],
'f06':[[(24,65),(27,58),(30,53),(33,50),(35,50),(33,57),(30,64),(27,72),(24,79),(24,87),(26,92),(24,91),(22,86),(22,77)]]
}
colors=['#403139','#77513d','#b39663','#817b87','#646d99','#895064']
chosen={
'm01': [colors[i] for i in (0,2,4,5)],
'm02': [colors[i] for i in (0,2,4,5)],
'm03': [colors[i] for i in (1,3,4,5)],
'm04': [colors[i] for i in (1,3,4,5)],
'm05': [colors[i] for i in (0,2,4,5)],
'm06': [colors[i] for i in (0,1,3)],
'f01': [colors[i] for i in (0,2,4,5)],
'f02': [colors[i] for i in (1,3,5)],
'f03': [colors[i] for i in (1,3,4,5)],
'f04': [colors[i] for i in (0,2,4,5)],
'f05': [colors[i] for i in (0,1,2,3)],
'f06': [colors[i] for i in (0,1,3)],
}
def make(id, im):
 w,h=im.size; key=id[4:5]+id[6:8]; mask=Image.new('L',(w,h),255)
 if 'backhair' not in id:
  d=ImageDraw.Draw(mask)
  for pts in faces[key]: d.polygon([(x*w/100,y*h/100) for x,y in pts],fill=0)
  for pts in locks.get(key,[]): d.polygon([(x*w/100,y*h/100) for x,y in pts],fill=255)
  # Classify the narrow traced boundary by local RGB/chroma and spatial continuity.
  # Approximated anatomical contour supplies seeds; no global color threshold.
  hard=np.array(mask)>0; ar=np.asarray(im).astype(float)/255
  dh=distance_transform_edt(hard); ds=distance_transform_edt(~hard); sy,sx=np.indices(hard.shape)
  # Features: perceptual separation between warm skin and shaded/highlighted hair,
  # local location regularization, spatially smoothed color, not a single RGB classifier.
  rgb=ar[:,:,:3]; r,g,b=rgb.transpose(2,0,1); y=rgb@np.array([.2126,.7152,.0722])
  feat=np.stack([y*1.8,(r-g)*6.5,(g-b)*5,np.sqrt(np.clip(y,0,1)),sx/w*1.1,sy/h*1.1],2)
  near=(np.maximum(dh,ds)<=26)
  seedhair=(dh>8)&(ar[:,:,3]>.72); seedskin=(ds>8)&(ar[:,:,3]>.72)
  # Select trained seeds preferentially near boundary, with full hair exemplar coverage.
  hs=feat[seedhair & (dh<65)][::2]; ss=feat[seedskin & (ds<65)][::2]
  # confidence from kNN distance to hair/skin seed distributions
  if len(hs)>16 and len(ss)>16:
   fh=feat[near]; ah=np.mean(cKDTree(hs).query(fh,k=5)[0],axis=1); as_=np.mean(cKDTree(ss).query(fh,k=5)[0],axis=1)
   confidence=(as_-ah)/(as_+ah+1e-6)
   prior=(dh-ds)[near]/26
   posterior=(confidence*1.1+prior*.20)
   # Conservative: ambiguous pixels stay uncolored on skin side. Allow fine locks to be captured
   # only if they are strongly more hair-like, outside the eye/eyebrow-sensitive interior.
   region=np.uint8(hard)*255
   expand=np.ones_like(hard); expand[(sx/w>.43)&(sx/w<.83)&(sy/h>.38)&(sy/h<.56)]=False
   new=np.clip((posterior-.055)/.26,0,1)
   new=np.where((~hard[near])&(~expand[near]),0,new)
   region[near]=np.uint8(new*255)
   if key in ("f05","f06","m06"):
    # These blue/purple/green locks are chromatically separable from warm skin. Refine only
    # explicitly local fringe/side-lock support, away from sclera, blue irises and eyebrows.
    X=sx/w; Y=sy/h
    hue_support=(((X>.25)&(X<.49)&(Y>.36)&(Y<.88))|
                 ((X>.53)&(X<.80)&(Y<.40))|
                 ((X>.83)&(Y>.25)&(Y<.84)))
    if key=="f05":
     strength=np.clip((.10-(r-g))/.08,0,1)*np.clip((.20-(r-b))/.10,0,1)
    else:
     strength=np.clip((.19-(r-b))/.10,0,1)
    region=np.maximum(region,np.uint8(strength*hue_support*255))
    if key=="f06":
     # Warm, bright forehead skin between purple bangs is protected even inside traced silhouette.
     fringe=(X>.47)&(X<.88)&(Y>.23)&(Y<.49)
     skin_strength=np.clip((r-b-.145)/.07,0,1)*np.clip((y-.43)/.12,0,1)
     region[fringe]=np.uint8(region[fringe]*(1-skin_strength[fringe]))

   # Narrow, explicitly traced gold ringlet, which the color classifier confuses with skin.
   if key=="f02":
    detail=Image.fromarray(region.copy()); pen=ImageDraw.Draw(detail)
    pen.line([(x*w/100,y*h/100) for x,y in [(65,27),(65.5,30),(67,32),(68,33.5),(67.5,35),(65.5,36.7),(63.8,37.1),(62.7,36.3)]],fill=245,width=max(3,round(w*.015)),joint='curve')
    region=np.array(detail)
   if key=="m06":
    region[(sx/w>.50)&(sx/w<.66)&(sy/h>.405)&(sy/h<.51)]=0
    region[(sx/w>.70)&(sx/w<.87)&(sy/h>.39)&(sy/h<.51)]=0
   if key=="f06":
    # Protect both eyes below fringe; keep the locks on the outer temple.
    region[(sx/w>.44)&(sx/w<.61)&(sy/h>.45)&(sy/h<.54)]=0
    region[(sx/w>.75)&(sx/w<.88)&(sy/h>.43)&(sy/h<.54)]=0
   region=gaussian_filter(region.astype(float),.58)
   mask=Image.fromarray(np.uint8(region))
  else:
   mask=mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.65))
 # Remove all fully transparent pixels; preserve antialias on strand edges.
 a=np.array(im)[:,:,3]; m=np.array(mask); m=np.where(a>0,m,0).astype('uint8')
 return Image.fromarray(m)
def render(im,mask,hex,base):
 ar=np.array(im).astype(float)/255.; rgb=ar[:,:,:3]; z=np.asarray(mask)[:,:,None]/255.; target=np.array([int(hex[i:i+2],16) for i in (1,3,5)])/255
 coefficients=np.array([.2126,.7152,.0722])
 y=(rgb@coefficients)
 t=target@coefficients; v=target-t
 y=np.clip(y*np.clip(t/base,.62,1.35),0,1)
 mag=.8*np.clip(y/.24,.35,1)
 for c in v:
  if c>0: mag=np.minimum(mag,(1-y)/c)
  if c<0: mag=np.minimum(mag,-y/c)
 rgb[:]=rgb*(1-z)+(y[:,:,None]+mag[:,:,None]*v)*z
 return Image.fromarray(np.uint8(np.round(np.clip(ar,0,1)*255)))
records=[]; patches={}; outimgs={}
for p in sorted(base.glob('opp-*.webp')):
 id=p.stem; key=id[4:5]+id[6:8]; im=Image.open(p).convert('RGBA'); m=make(id,im)
 mp=masks/(id+'-hair.png'); m.save(mp,optimize=True)
 rgb=np.asarray(im)[:,:,:3].astype(float)/255
 region=(np.array(m)>=220)&(np.asarray(im)[:,:,3]>=220)
 med=float(np.median((rgb@np.array([.2126,.7152,.0722]))[region])); cols=chosen[key]
 rec={'id':id+'-hair-mask','path':str(mp.relative_to(repo)),'kind':'mask','gender':key[0].upper(),'variant':'opponent','grade':'B','width':im.width,'height':im.height,'sha256':hashlib.sha256(mp.read_bytes()).hexdigest(),'targetId':id,'channel':'hair','bytes':mp.stat().st_size}
 records.append(rec); patches[id]={'maskPath':rec['path'],'approvedColors':cols,'colorAlgorithm':'hair-tone-v1','colorBaseLuma':round(med,6)}
 images=[im]+[render(im,m,c,med) for c in cols]
 mrgba=Image.new('RGBA',im.size,(255,0,170,0)); mrgba.putalpha(m.point(lambda a:a//2)); images.append(Image.alpha_composite(im,mrgba))
 outimgs[id]=(images,cols)
print(len(records),sum(r['bytes'] for r in records))
(out/'hair-patch.json').write_text(json.dumps({'updates':[dict(id=id,**patch) for id,patch in patches.items()],'masks':records},ensure_ascii=False,indent=2))
for gender in ['m','f']:
 ids=[i for i in outimgs if i.startswith('opp-'+gender)]
 sheet=Image.new('RGB',(6*220,len(ids)*245),'#c5cbd0'); d=ImageDraw.Draw(sheet)
 for ri,id in enumerate(ids):
  images,cols=outimgs[id]
  for ci,(im,label) in enumerate(zip(images,['original']+cols+['mask overlay'])):
   im=im.copy(); im.thumbnail((216,220),Image.Resampling.LANCZOS)
   sheet.paste(im,(ci*220+(220-im.width)//2,ri*245+22),im); d.text((ci*220+6,ri*245+5),f'{id} {label}',fill='black')
 sheet.save(out/f'hair-proof-{gender}.jpg',quality=91)
