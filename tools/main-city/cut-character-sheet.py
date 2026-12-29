#!/usr/bin/env python3
"""Cut a validated RGBA 4x4 chibi sheet into foot-aligned transparent frames.
Run: python tools/main-city/cut-character-sheet.py INPUT.png male --repo .
Row ordering down/up/left/right; columns idle/walk A/passing/walk B.
Optional --bounds JSON specifies 16 [left,top,right,bottom] cells for sheets
whose generator places sprites slightly off the regular cell grid.
"""
from PIL import Image
import argparse, json, pathlib, math

p=argparse.ArgumentParser()
p.add_argument('input')
p.add_argument('gender',choices=['male','female'])
p.add_argument('--repo',default='.')
p.add_argument('--bounds',type=pathlib.Path)
p.add_argument('--size',type=int,default=128)
a=p.parse_args()
src=Image.open(a.input).convert('RGBA')
if src.getchannel('A').getextrema()[0]==255:
    raise ValueError('Source must carry genuine transparency; do not silently erase background')
w,h=src.size
bounds=json.loads(a.bounds.read_text()) if a.bounds else [[round(x*w/4),round(y*h/4),round((x+1)*w/4),round((y+1)*h/4)] for y in range(4) for x in range(4)]
assert len(bounds)==16
cuts=[]
for i,box in enumerate(bounds):
    im=src.crop(tuple(box)); alpha=im.getchannel('A')
    # Remove isolated near-zero alpha dust only; preserve original soft edges.
    bb=alpha.point(lambda n:255 if n>=48 else 0).getbbox()
    if bb is None:raise ValueError(f'empty frame {i}')
    if bb[0]<2 or bb[1]<2 or bb[2]>im.width-2 or bb[3]>im.height-2:
        raise ValueError(f'frame {i} touches cell edge: {bb} of {im.size}; inspect source and adjust boundaries')
    cuts.append(im.crop(bb))
s=a.size; foot=(s//2,s-8)
# A common scale across frames, never normalize each pose to a different height.
ratio=min((s-16)/max(c.height for c in cuts),(s-8)/max(c.width for c in cuts))
directory=pathlib.Path(a.repo)/'assets/main-city/characters'
directory.mkdir(parents=True,exist_ok=True)
frames={}
for y,d in enumerate(('down','up','left','right')):
    paths=[]
    for x in range(4):
        i=y*4+x;im=cuts[i];im=im.resize((max(1,round(im.width*ratio)),max(1,round(im.height*ratio))),Image.Resampling.LANCZOS)
        out=Image.new('RGBA',(s,s))
        out.alpha_composite(im,(foot[0]-im.width//2,foot[1]-im.height))
        path=directory/f'{a.gender}-{d}-{x}.webp';out.save(path,'WEBP',quality=95,method=6,alpha_quality=100,exact=True)
        paths.append(str(path.relative_to(pathlib.Path(a.repo))))
    frames[d]={'idle':[paths[0]],'walk':[paths[1],paths[2],paths[3],paths[2]]}
result={'label':'男主角' if a.gender=='male' else '女主角','frames':frames,'width':s,'height':s,'footX':foot[0],'footY':foot[1]}
(directory/f'{a.gender}-index.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'source':src.size,'ratio':ratio,'boundingBoxes':[[i,c.size] for i,c in enumerate(cuts)],'index':result},ensure_ascii=False))
