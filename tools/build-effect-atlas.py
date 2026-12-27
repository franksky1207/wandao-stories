#!/usr/bin/env python3
"""Deterministic derivative texture pages from formal standalone WebP frames.

No source material is changed. Atlas pixels are decoded source RGBA, not a
second lossy encode; transparent 4px gutters and source frame geometry survive.
Run from any directory. --check verifies all source/frame hashes, layout, alpha,
and decoded pixel equivalence (transparent hidden RGB is immaterial).
"""
from __future__ import annotations
import argparse, hashlib, json, math, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
INDEX=ROOT/'assets/battle/effects/index.json'
DEST=ROOT/'assets/battle/effects/runtime-atlas'
PAD=4
DEFAULT_EDGE=1024
MAX_EDGE=2048

def sha(data):return hashlib.sha256(data).hexdigest()
def digest(path):return sha(path.read_bytes())
def group_key(asset):
 aid=asset['id']
 if aid.startswith('fx-global-boss-'):return 'fx-global-boss'
 if aid=='fx-global-result-ribbon':return 'fx-global-result'
 if aid.startswith('fx-global-'):return 'fx-global-common'
 return '-'.join(aid.split('-')[:2])

def contains(a,b):
 return a[0]<=b[0] and a[1]<=b[1] and a[0]+a[2]>=b[0]+b[2] and a[1]+a[3]>=b[1]+b[3]

class Page:
 def __init__(self,edge,group):
  self.edge=edge;self.free=[(0,0,edge,edge)];self.placements=[];self.groups={group}
 def candidates(self,layouts):
  for fx,fy,fw,fh in self.free:
   for cols,rows,w,h,cw,ch in layouts:
    if w<=fw and h<=fh:yield ((min(fw-w,fh-h), max(fw-w,fh-h),fw*fh-w*h,fy,fx,cols), (fx,fy,cols,rows,w,h,cw,ch))
 def add(self,asset,chosen):
  x,y,cols,rows,w,h,cw,ch=chosen
  used=(x,y,w,h)
  new=[]
  for a in self.free:
   ax,ay,aw,ah=a
   if ax>=x+w or ax+aw<=x or ay>=y+h or ay+ah<=y:
    new.append(a);continue
   if x>ax:new.append((ax,ay,x-ax,ah))
   if x+w<ax+aw:new.append((x+w,ay,ax+aw-x-w,ah))
   if y>ay:new.append((ax,ay,aw,y-ay))
   if y+h<ay+ah:new.append((ax,y+h,aw,ay+ah-y-h))
  self.free=[]
  for i,a in enumerate(new):
   if a[2] and a[3] and not any(i!=j and contains(b,a) and (a!=b or j<i) for j,b in enumerate(new)):
    self.free.append(a)
  for i,f in enumerate(asset['frames']):
   self.placements.append((f,x+(i%cols)*cw+PAD,y+(i//cols)*ch+PAD))
  self.groups.add(group_key(asset))
 def dimensions(self):
  width=max(x+f['width']+PAD for f,x,y in self.placements)
  height=max(y+f['height']+PAD for f,x,y in self.placements)
  return math.ceil(width/4)*4,math.ceil(height/4)*4

def layouts(asset,edge):
 fs=asset['frames'];n=len(fs);cw=max(f['width'] for f in fs)+PAD*2;ch=max(f['height'] for f in fs)+PAD*2
 return [(c,math.ceil(n/c),c*cw,math.ceil(n/c)*ch,cw,ch) for c in range(1,n+1) if c*cw<=edge and math.ceil(n/c)*ch<=edge]

def plan(assets):
 pages=[]
 # Group series all on one page. Keep academy-local pages unless otherwise wasted;
 # largest series first within group. Deterministic ties use formal asset IDs.
 groups={}
 for a in assets:groups.setdefault(group_key(a),[]).append(a)
 for group,aa in sorted(groups.items()):
  for a in sorted(aa,key=lambda a:(-sum((f['width']+2*PAD)*(f['height']+2*PAD) for f in a['frames']),a['id'])):
   ls=layouts(a,DEFAULT_EDGE)
   edge=DEFAULT_EDGE if ls else MAX_EDGE
   ls=ls or layouts(a,MAX_EDGE)
   if not ls:raise ValueError('series too large for supported atlas edge: '+a['id'])
   choices=[]
   # Locality/texture size first. A larger page can be filled by same academy;
   # small sprites should not force unrelated 16 MiB large texture loads.
   for i,p in enumerate(pages):
    if group not in p.groups:continue
    if p.edge<edge:continue
    ll=layouts(a,p.edge)
    for score,c in p.candidates(ll):
     # eliminate excessive fragmentation; page edge preferred over large page
     choices.append(((p.edge!=edge,*score,i),p,c))
   if choices:
    _,p,c=min(choices,key=lambda c:c[0])
   else:
    p=Page(edge,group);pages.append(p)
    _,c=min(p.candidates(ls),key=lambda q:(q[1][4]*q[1][5],*q[0]))
   p.add(a,c)
 return pages

def validate_source(frame):
 p=ROOT/frame['path']
 if not p.is_file() or p.stat().st_size!=frame['bytes'] or digest(p)!=frame['sha256']:raise ValueError('source SHA/size mismatch '+frame['path'])
 im=Image.open(p).convert('RGBA')
 if im.size!=(frame['width'],frame['height']):raise ValueError('source geometry mismatch '+frame['path'])
 return im

def encode(args):
 i,p,dest=args;w,h=p.dimensions();im=Image.new('RGBA',(w,h));frames={}
 for f,x,y in p.placements:
  src=validate_source(f)
  im.paste(src,(x,y))
  frames[f['path']]={'page':i,'x':x,'y':y,'width':src.width,'height':src.height}
 filename=f'page-{i:03}.webp';target=dest/filename
 im.save(target,'WEBP',lossless=True,method=4,exact=True)
 size=target.stat().st_size
 rec={'path':f'assets/battle/effects/runtime-atlas/{filename}','width':w,'height':h,'bytes':size,'sha256':digest(target),'decodedBytes':w*h*4,'groups':sorted(p.groups),'frames':len(frames)}
 return rec,frames

def manifest_from(pages,dest,workers):
 with ThreadPoolExecutor(max_workers=workers) as pool:
  records=list(pool.map(encode,[(i,p,dest) for i,p in enumerate(pages)]))
 idx={'schemaVersion':1,'format':'WebP lossless','gutter':PAD,'maxEdge':MAX_EDGE,'pages':[],'frames':{},'sourceCount':0,'sourcePixels':0}
 for rec,frames in records:
  idx['pages'].append(rec);idx['frames'].update(frames)
 idx['sourceCount']=len(idx['frames']);idx['sourcePixels']=sum(f['width']*f['height'] for f in idx['frames'].values())
 idx['bytes']=sum(p['bytes'] for p in idx['pages']);idx['decodedBytes']=sum(p['decodedBytes'] for p in idx['pages'])
 idx['pageCount']=len(idx['pages'])
 idx['algorithm']='academy-local deterministic maxrect, preserve complete ordered sequences, isolate normal global cues from boss and settlement assets, 1024 edge or 2048 for larger series; trim unused page edges to multiples of 4'
 return idx

def check(index,atlas):
 import numpy as np
 assets=index['assets'];expected={f['path']:f for a in assets for f in a['frames']}
 if len(expected)!=1846 or set(expected)!=set(atlas['frames']) or atlas['sourceCount']!=len(expected):raise ValueError('formal source coverage mismatch')
 for a in assets:
  pp={atlas['frames'][f['path']]['page'] for f in a['frames']}
  if len(pp)!=1:raise ValueError('sequence split '+a['id'])
 seen=set();total=0;dec=0
 for i,pg in enumerate(atlas['pages']):
  p=ROOT/pg['path']
  if p.stat().st_size!=pg['bytes'] or digest(p)!=pg['sha256']:raise ValueError('atlas page mismatch '+pg['path'])
  im=Image.open(p).convert('RGBA')
  if im.size!=(pg['width'],pg['height']) or max(im.size)>MAX_EDGE:raise ValueError('atlas page geometry mismatch')
  total+=pg['bytes'];dec+=im.width*im.height*4
  pix=np.asarray(im); occupancy=np.zeros((im.height,im.width),np.uint8)
  page_frames=0
  for path,f in atlas['frames'].items():
   if f['page']!=i:continue
   if path in seen:raise ValueError('duplicate frame')
   seen.add(path);page_frames+=1
   src=np.asarray(validate_source(expected[path]));x,y,w,h=(f[k] for k in ('x','y','width','height'))
   if x<PAD or y<PAD or x+w+PAD>im.width or y+h+PAD>im.height or src.shape[:2]!=(h,w):raise ValueError('bad atlas rect '+path)
   if np.any(occupancy[y-PAD:y+h+PAD,x-PAD:x+w+PAD]):raise ValueError('atlas padded overlap '+path)
   occupancy[y-PAD:y+h+PAD,x-PAD:x+w+PAD]=1
   dest=pix[y:y+h,x:x+w]
   if not np.array_equal(src[:,:,3],dest[:,:,3]) or not np.array_equal(src[src[:,:,3]>0],dest[src[:,:,3]>0]):raise ValueError('nontransparent pixel mismatch '+path)
   # all adjacent gutters must have zero alpha
   block=pix[y-PAD:y+h+PAD,x-PAD:x+w+PAD,3].copy();block[PAD:PAD+h,PAD:PAD+w]=0
   if block.any():raise ValueError('neighbor contamination '+path)
  if pg['frames']!=page_frames:raise ValueError('page frame count mismatch')
 if seen!=set(expected) or total!=atlas['bytes'] or dec!=atlas['decodedBytes']:raise ValueError('atlas total mismatch')
 if {p.name for p in DEST.glob('*.webp')}!={Path(p['path']).name for p in atlas['pages']}:raise ValueError('stale/unregistered atlas pages')
 return {'pageCount':len(atlas['pages']),'sourceCount':len(seen),'bytes':total,'decodedBytes':dec,'sourcePixels':atlas['sourcePixels'],'exactVisibleRGBA':len(seen),'alphaExact':len(seen),'zeroGutter':len(seen)}

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--plan',action='store_true');parser.add_argument('--workers',type=int,default=4);args=parser.parse_args()
 index=json.loads(INDEX.read_text())
 if args.check:
  print(json.dumps(check(index,index['runtimeAtlas']),ensure_ascii=False));return
 pages=plan(index['assets'])
 if args.plan:
  print(json.dumps({'pages':len(pages),'dimensions':[p.dimensions() for p in pages],'decodedBytes':sum(w*h*4 for p in pages for w,h in [p.dimensions()])}));return
 DEST.mkdir(parents=True,exist_ok=True)
 atlas=manifest_from(pages,DEST,max(1,args.workers))
 # remove only derivative pages explicitly absent from the rebuilt atlas.
 keep={Path(p['path']).name for p in atlas['pages']}
 for f in DEST.glob('page-*.webp'):
  if f.name not in keep:f.unlink()
 print(json.dumps(check(index,atlas),ensure_ascii=False))
 index['runtimeAtlas']=atlas
 INDEX.write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')

if __name__=='__main__':main()
