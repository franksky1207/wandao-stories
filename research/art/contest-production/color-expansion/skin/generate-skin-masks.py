import json, pathlib, hashlib, numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
import os
ROOT=pathlib.Path(os.environ.get('WAND_ROOT',str(pathlib.Path(__file__).resolve().parents[5]))); OUT=pathlib.Path(os.environ.get('SKIN_EVIDENCE_OUT','/tmp/skin-evidence')); OUT.mkdir(parents=True,exist_ok=True)
IDX=json.load(open(ROOT/'assets/contest/index.json'))['assets']
# Regions in normalized 0..100 native image space, independently inspected.
# Body anchor/neck, limbs; each tuple bounds a specific exposed-skin region.
# Neck additionally segmented from actual neck anchor.
B={
'01-f-action':'2,42,17,53 76,12,99,24 22,57,52,72',
'01-f-neutral':'3,41,19,53 85,41,99,53 24,57,69,73',
'01-m-action':'2,40,18,54 78,16,99,29',
'01-m-neutral':'3,40,24,53 85,40,99,53',
'02-f-action':'10,27,40,33 65,10,99,22',
'02-f-finish':'0,30,14,54 66,12,99,24',
'02-f-neutral':'0,30,20,53 77,31,100,54',
'02-m-action':'0,22,12,30 25,20,43,30 62,12,73,21 83,8,99,21',
'02-m-finish':'8,27,20,34 0,44,9,57 65,12,76,18 84,10,99,22',
'02-m-neutral':'4,28,21,36 5,45,24,54 73,29,84,37 86,45,99,53',
'03-f-action':'47,14,99,24 62,33,76,52',
'03-f-neutral':'0,29,23,51 83,32,99,51',
'03-m-action':'43,14,99,24 67,32,85,53',
'03-m-neutral':'3,31,23,55 79,32,99,54',
'04-f-action':'0,33,17,53 67,13,99,27',
'04-f-neutral':'0,33,24,53 86,33,99,50',
'04-m-action':'3,32,19,53 65,17,99,32',
'04-m-neutral':'4,34,25,53 81,34,99,53',
'05-f-action':'21,24,45,34 77,7,98,23',
'05-f-neutral':'0,43,19,55 85,41,99,52',
'05-m-action':'22,32,47,42 80,12,99,31',
'05-m-neutral':'4,43,25,57 82,42,99,56',
'06-f-action':'1,37,17,53 76,12,99,26',
'06-f-neutral':'0,36,18,53 82,36,99,53',
'06-m-action':'2,38,19,56 73,16,99,29',
'06-m-neutral':'2,38,24,56 84,38,99,56',
'07-f-action':'0,39,17,53 76,11,99,22',
'07-f-neutral':'1,39,22,53 82,39,99,52',
'07-m-action':'2,44,20,58 78,16,99,28',
'07-m-neutral':'3,44,23,57 84,44,99,56',
'08-f-action':'42,14,89,25 62,24,99,34',
'08-f-neutral':'0,32,21,52 81,32,99,52',
'08-m-action':'41,17,99,30 67,34,83,54',
'08-m-neutral':'2,33,24,55 80,33,99,55',
'09-f-action':'44,12,91,23 61,25,99,35',
'09-f-neutral':'1,30,20,52 82,30,99,52',
'09-m-action':'25,18,80,29 59,28,99,40',
'09-m-neutral':'2,31,24,56 82,31,99,55',
'10-f-action':'14,22,54,30 66,18,99,31',
'10-f-finish':'11,21,46,28 59,6,99,20',
'10-f-neutral':'5,22,27,48 80,23,99,48',
'10-m-action':'15,13,58,29 76,11,92,29',
'10-m-finish':'0,35,16,51 76,0,99,14',
'10-m-neutral':'8,34,24,52 82,34,99,52',
'11-f-action':'51,13,99,25 63,31,87,42',
'11-f-neutral':'0,30,24,54 82,30,99,52',
'11-m-action':'39,18,87,33 63,28,99,42',
'11-m-neutral':'3,31,24,57 81,32,99,54',
'12-f-action':'33,29,78,40 70,29,99,39',
'12-f-finish':'52,22,83,40 74,23,99,37',
'12-f-neutral':'0,27,23,48 78,27,99,48',
'12-m-action':'18,30,65,42 71,29,99,42',
'12-m-finish':'32,29,76,42 73,26,99,39',
'12-m-neutral':'4,29,26,53 81,29,99,53',
'13-f-action':'43,13,99,27 63,34,78,53',
'13-f-neutral':'0,31,20,53 82,31,99,53',
'13-m-action':'48,15,99,28 61,32,78,53',
'13-m-neutral':'2,31,24,55 82,31,99,53',
'body-alt-a-f-action':'11,24,24,31 65,8,80,16 88,5,99,16 23,24,38,29',
'body-alt-a-f-finish':'6,32,17,39 3,48,14,53 66,30,77,35 93,35,99,39',
'body-alt-a-f-neutral':'4,35,20,42 1,46,20,56 73,34,88,43 82,46,98,55',
'body-alt-a-m-action':'3,25,13,31 25,23,35,31 63,9,75,18 86,4,99,13',
'body-alt-a-m-finish':'8,36,20,43 2,50,14,56 69,35,80,42 91,47,99,54',
'body-alt-a-m-neutral':'7,35,23,43 9,51,19,54 78,35,92,43 91,49,99,54',
'body-alt-c-f-action':'26,9,63,27 80,8,95,30',
'body-alt-c-f-finish':'14,17,43,28 67,10,99,24',
'body-alt-c-f-neutral':'0,30,20,52 82,31,99,53',
'body-alt-c-m-action':'32,13,76,28 78,9,99,27',
'body-alt-c-m-finish':'13,24,41,33 66,6,99,22',
'body-alt-c-m-neutral':'2,33,24,56 81,33,99,55',
'body-alt-r-f-action':'18,29,48,40 58,28,87,39',
'body-alt-r-f-finish':'39,26,68,40 68,26,99,39',
'body-alt-r-f-neutral':'2,28,24,52 80,28,99,52',
'body-alt-r-m-action':'20,29,59,47 72,30,93,46',
'body-alt-r-m-finish':'44,30,68,45 78,28,99,44',
'body-alt-r-m-neutral':'6,31,22,38 2,45,23,56 79,31,94,39 87,44,99,55',
'body-alt-s-f-action':'32,13,64,28 66,19,99,33',
'body-alt-s-f-neutral':'3,32,23,52 83,32,99,52',
'body-alt-s-m-action':'35,14,66,29 67,23,99,38',
'body-alt-s-m-neutral':'2,31,22,53 83,31,99,54',
'body-alt-t-f-action':'23,27,47,36 68,11,99,28',
'body-alt-t-f-neutral':'9,35,28,55 84,34,99,52',
'body-alt-t-m-action':'21,29,48,39 68,13,99,31',
'body-alt-t-m-neutral':'3,34,24,55 81,34,99,55',
'body-alt-w-f-action':'32,20,62,30 56,30,73,38',
'body-alt-w-f-neutral':'4,29,22,43 69,29,85,44',
'body-alt-w-m-action':'30,20,59,32 64,30,78,41',
'body-alt-w-m-neutral':'5,31,21,43 78,31,94,44',
}
# Head face/neck silhouettes pulled from visual contact sheets (not color-only flood fill).
H={
'opp-f-01':[(42,45),(59,41),(70,31),(73,22),(79,34),(84,49),(86,60),(81,72),(76,78),(70,82),(69,96),(66,98),(43,98),(35,94),(38,81),(44,79),(45,67),(40,60)],
'opp-f-02':[(24,49),(30,43),(38,42),(43,37),(48,30),(56,30),(58,27),(69,25),(78,30),(80,38),(87,45),(86,65),(81,77),(72,84),(70,96),(66,99),(39,98),(35,94),(37,83),(37,76),(34,68),(27,63),(23,57)],
'opp-f-03':[(33,56),(40,43),(49,32),(59,23),(64,26),(69,27),(72,22),(80,28),(84,41),(89,55),(89,64),(84,75),(78,83),(70,84),(70,97),(68,99),(38,98),(35,94),(38,78),(36,70)],
'opp-f-04':[(29,50),(36,41),(46,43),(58,31),(61,24),(68,22),(77,24),(84,37),(85,48),(88,53),(85,66),(80,76),(72,83),(70,97),(66,99),(36,98),(32,94),(36,79),(33,72),(28,65),(25,57)],
'opp-f-05':[(20,48),(29,47),(38,46),(46,35),(54,26),(61,23),(73,23),(80,30),(85,43),(88,59),(82,71),(75,80),(69,82),(67,95),(60,99),(38,99),(33,96),(35,79),(31,72),(23,64),(19,57)],
'opp-f-06':[(14,46),(22,45),(31,49),(38,48),(46,41),(51,33),(54,36),(57,43),(66,42),(69,33),(77,41),(86,42),(86,61),(81,72),(74,79),(71,94),(65,97),(39,97),(31,94),(33,77),(31,66),(22,59),(15,56)],
'opp-m-01':[(30,47),(36,46),(43,49),(50,43),(58,39),(62,24),(69,27),(75,32),(80,43),(85,49),(83,64),(80,72),(73,82),(71,95),(65,99),(39,98),(34,95),(35,79),(29,71),(26,61),(26,53)],
'opp-m-02':[(27,47),(35,48),(39,41),(43,47),(49,44),(58,29),(65,31),(68,43),(75,28),(81,35),(84,45),(85,56),(80,72),(73,82),(70,96),(64,99),(39,98),(34,95),(36,80),(30,70),(25,62),(24,53)],
'opp-m-03':[(21,49),(27,49),(32,54),(38,53),(51,45),(60,37),(65,30),(73,30),(79,30),(83,41),(86,55),(84,68),(79,78),(72,84),(70,97),(65,99),(33,98),(27,94),(30,78),(27,67),(21,61),(19,55)],
'opp-m-04':[(16,47),(26,45),(33,47),(42,46),(50,38),(58,30),(65,28),(75,32),(85,40),(88,48),(88,65),(85,75),(78,83),(76,96),(70,99),(38,98),(34,95),(34,80),(29,70),(21,63),(15,55)],
'opp-m-05':[(19,45),(27,44),(33,47),(40,40),(50,34),(58,30),(67,30),(76,28),(84,31),(89,40),(92,53),(89,66),(86,75),(80,82),(78,95),(70,99),(39,99),(30,95),(33,80),(30,71),(24,65),(19,55)],
'opp-m-06':[(23,44),(29,43),(37,44),(44,43),(52,35),(61,27),(68,24),(76,26),(80,34),(85,42),(87,52),(84,67),(78,76),(73,82),(72,86),(65,90),(41,89),(33,85),(36,74),(32,67),(25,60),(22,52)],
}
# eye+lip feature masks independent of generic colour thresholds (x,y,rx,ry).
# overlaps lip/eye/brow intentionally exclude their pixels, not neighboring cheek.
eyes={
'opp-f-01':[(57,48,11,3.0),(78,48,8,2.9),(68,69,10,3.4)],
'opp-f-02':[(53,48,12,3),(77,49,9,3),(65,68,15,5)],
'opp-f-03':[(57,48,10,3),(80,48,8,2.7),(69,68,11,3.4)],
'opp-f-04':[(53,48,11,3),(78,48,8,2.8),(65,68,11,3.1)],
'opp-f-05':[(52,48,12,3),(76,47,9,3),(68,68,10,3)],
'opp-f-06':[(49,48,12,3),(77,46,10,3),(68,68,10,3)],
'opp-m-01':[(54,49,11,3),(77,49,8,2.5),(68,70,10,2.6)],
'opp-m-02':[(56,49,11,3),(79,48,8,2.5),(68,70,11,2.8)],
'opp-m-03':[(55,49,11,3),(78,48,8,2.4),(68,71,10,2.5)],
'opp-m-04':[(55,49,11,3),(81,49,9,2.5),(69,69,10,2.5)],
'opp-m-05':[(55,48,12,3),(81,47,9,3),(70,67,12,3)],
'opp-m-06':[(57,43,11,3),(79,43,9,2.5),(70,63,11,3)],
}
targets={'0.92':[231,188,155],'0.78':[194,142,105],'0.64':[145,96,72]}
def pxy(xy,w,h): return [(round(x*w/100),round(y*h/100)) for x,y in xy]
def src(a): return np.array(Image.open(ROOT/a['path']).convert('RGBA'))
def masks(a):
 ar=src(a); h,w=ar.shape[:2]; R,G,Bl,A=(ar[:,:,i].astype(float) for i in range(4))
 uid=a['id']; roi=Image.new('L',(w,h)); dr=ImageDraw.Draw(roi)
 if uid in H:
  dr.polygon(pxy(H[uid],w,h),fill=255)
  # Hair review supplied a separately inspected silhouette; complement fills cheek and neck
  # margins that manual ROI could truncate. Restrict to lower portion and preserve face features.
  hm=np.array(Image.open(ROOT/f'assets/contest/masks/{uid}-hair.png').convert('L'))
  arroi=np.array(roi)>0
  ygrid=np.arange(h)[:,None]/h
  arroi=arroi | ((hm<18)&(ygrid>.225)&(A>16))
  roi=Image.fromarray(arroi.astype('uint8')*255)
  # Exclude eyes and lips precisely via pixel color rather than broad rectangular holes.
  feature=Image.new('L',(w,h)); fd=ImageDraw.Draw(feature)
  for x,y,rx,ry in eyes[uid]:
   fd.ellipse([round((x-rx)*w/100),round((y-ry)*h/100),round((x+rx)*w/100),round((y+ry)*h/100)],fill=255)
 else:
  x,y=a['anchor']['neck']; nw=a['anchor']['neckWidth']
  # Narrow neck column and tapered visible V-area (collar is never part of skin).
  ext=.090
  if uid.startswith(('12-m-','body-alt-a-','body-alt-r-','body-alt-s-')): ext=.125
  dr.polygon([(round((x-nw*.51)*w),0),(round((x+nw*.51)*w),0),(round((x+nw*.48)*w),round(h*.04)),(round((x+nw*.24)*w),round(h*ext)),(round((x-nw*.11)*w),round(h*ext)),(round((x-nw*.46)*w),round(h*.04))],fill=255)
  for raw in B[uid].split():
   x0,y0,x1,y1=map(float,raw.split(','));dr.rectangle([round(x0*w/100),round(y0*h/100),round(x1*w/100),round(y1*h/100)],fill=255)
 # skin-specific warm chroma; more conservative for hands/skin around decorations.
 red=R-G; yellow=G-Bl
 sat=(R-Bl)/np.maximum(R,1)
 # most skin high-lightness, warm R/G spacing; smooth boundaries. Exclude metal (yellow dominated), deep clothing, grey.
 weak=(R>94)&(G>56)&(Bl>34)&(red>7)&(yellow>3)&(red>=yellow*.8)&(sat<.61)&(G/R.clip(1)>.50)
 strong=(R>138)&(G>81)&(Bl>50)&(red>14)&(yellow>5)&(red>=yellow*.96)&(sat<.60)
 sel=strong | (weak & ndi.binary_dilation(strong,iterations=2))
 # for faces lower threshold retains shadowed skin around perimeter, still exclude strong yellow and dark hair.
 if uid in H:
  sel=(R>86)&(G>48)&(Bl>30)&(red>6)&(yellow>0)&(red>=yellow*.50)&(sat<.64)&(G/R.clip(1)>.47)
  ff=np.asarray(feature)>0
  # Retain colored skin in the vicinity, but suppress dark/gray/very red eye/lip features.
  sel &= ~(ff & ((R<113)|(yellow<4)|(red>65)|(red>yellow*3.0)))
  # Disjoint channels: hair regions own the blending transition, skin only outside.
  sel &= hm<64
 sel &= (np.asarray(roi)>0)&(A>16)
 if uid.startswith(('body-alt-a-','body-alt-w-','body-alt-r-m-','02-m-')):
  sel &= (R>145)&(red>14)&(red>=yellow*.98)

 # Remove microscopic islands, close internal holes only on body regions, never indiscriminately fill eyes.
 labs,n=ndi.label(sel)
 sizes=np.bincount(labs.ravel()); keep=sizes>=max(8,round(w*h*.00012));keep[0]=False
 sel=keep[labs]
 if uid not in H:
  closed=ndi.binary_closing(sel,iterations=1)
  holes=ndi.binary_fill_holes(closed)&(A>16)&(np.asarray(roi)>0)
  # Only fill tiny missed islands; metal/cloth islands remain excluded.
  add=holes&~sel;labs,n=ndi.label(add);ss=np.bincount(labs.ravel());k=(ss<=max(10,round(w*h*.00011)));k[0]=False
  sel|=k[labs]
 mask=np.asarray(Image.fromarray(sel.astype(np.uint8)*255).filter(ImageFilter.GaussianBlur(.65))).copy()
 mask[A<=16]=0
 if uid in H:
  mask[hm>32]=0
  mask=np.minimum(mask,255-hm)
 # medium skin color from strong-mask pixels; per-source normalization aligns faces, arms, neck tones.
 core=ar[mask>200,:3]
 base=np.clip(np.median(core,axis=0),50,245).astype(int).tolist()
 return ar,mask,base
def recolor(ar,mask,base,target):
 q=ar[:,:,:3].astype(float); b=np.array(base); t=np.array(target)
 z=np.where(q<=b,q*t/b,t+(q-b)*(255-t)/(255-b)); m=mask[:,:,None]/255
 out=ar.copy();out[:,:,:3]=np.clip(np.rint(q+(z-q)*m),0,255).astype('uint8'); return out
def main():
 changes={}; mas=[]; report=[]; proofs=[]
 for a in sorted([a for a in IDX if a['kind']=='body' or a['id'] in H],key=lambda a:a['id']):
  uid=a['id']; ar,mask,base=masks(a)
  if (mask>128).sum()<100: print('SMALL',uid,(mask>128).sum())
  out=ROOT/f'assets/contest/masks/{uid}-skin.png'; Image.fromarray(mask,'L').save(out,optimize=True)
  changes[uid]={'skinMaskPath':str(out.relative_to(ROOT)), 'approvedSkinGains':[.92,.78,.64], 'skinBaseRGB':base,'skinToneTargets':targets,'skinAlgorithm':'tone-mask-v2',('skinCompatibleHeadIds' if a['kind']=='body' else 'skinCompatibleBodyIds'):[b['id'] for b in IDX if b.get('gender')==a['gender'] and (b['id'] in H if a['kind']=='body' else b['kind']=='body')]}
  mas.append({'id':uid+'-skin-mask','kind':'mask','gender':a['gender'],'variant':a['variant'],'grade':'B','path':str(out.relative_to(ROOT)),'width':a['width'],'height':a['height'],'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size,'targetId':uid,'channel':'skin'})
  p=ar.copy(); p[:,:,:3]=(p[:,:,:3].astype(float)*(.70)+np.array([0,220,255])*.30).astype('uint8'); p[mask<128]=ar[mask<128]
  variants=[ar,p]+[recolor(ar,mask,base,t) for t in targets.values()]
  proofs.append((uid,variants))
  report.append({'id':uid,'skinPixels':int((mask>128).sum()),'opaquePixels':int((ar[:,:,3]>16).sum()),'base':base,'maskSha256':mas[-1]['sha256'],'changedPixels':[int(np.any(v[:,:,:3]!=ar[:,:,:3],axis=2).sum()) for v in variants[2:]]})
 json.dump({'changes':changes,'maskAssets':mas,'evidence':report},open(OUT/'skin-patch.json','w'),ensure_ascii=False,indent=2)
 def sheets(items,prefix):
  for i in range(0,len(items),8):
   group=items[i:i+8]; grid=Image.new('RGB',(5*190,len(group)*226),(180,187,193)); d=ImageDraw.Draw(grid)
   # each sprite variant row, eight rows in sheet
   for j,(uid,vs) in enumerate(group):
    for k,v in enumerate(vs):
     im=Image.fromarray(v); im.thumbnail((184,200)); x=k*190+(190-im.width)//2;y=j*226+20+(200-im.height)//2;grid.paste(im,(x,y),im);d.text((k*190+4,j*226+2),uid if k==0 else ['','mask','light','middle','deep'][k],fill='black')
   grid.save(OUT/f'{prefix}-{i//8}.jpg',quality=88)
 sheets([p for p in proofs if p[0] in H],'head-proof')
 sheets([p for p in proofs if p[0] not in H],'body-proof')
 print(len(changes),sum(m['bytes'] for m in mas))
if __name__=='__main__': main()
