#!/usr/bin/env python3
"""Offline icon sheet slicing, formal Q95 conversion, historical trials and visual QA. No repo/manifest edits."""
import argparse, hashlib, json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps, ImageChops, features

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def path_new(p):
 p=Path(p)
 if p.exists():raise ValueError(f"Output already exists: {p}")
 return p
def borders(im):
 a=im.getchannel("A") if im.mode=="RGBA" else None
 if a is not None:
  bbox=a.point(lambda v:255 if v>=8 else 0).getbbox()
  if bbox is None:return {"alpha_bbox":None,"alpha_edge_pixels":0,"alpha_zero":im.width*im.height}
  edges=[a.crop((0,0,im.width,1)),a.crop((0,im.height-1,im.width,im.height)),a.crop((0,0,1,im.height)),a.crop((im.width-1,0,im.width,im.height))]
  return {"alpha_bbox":bbox,"alpha_edge_pixels":sum(sum(e.histogram()[8:]) for e in edges),"alpha_zero":a.histogram()[0],"alpha_partial":sum(a.histogram()[1:255]),"alpha_full":a.histogram()[255]}
 # Opaque icon: edge statistics only, cannot infer subject semantic crop from pixels.
 return {"opaque":True,"edge_check":"visual examination required"}
def save_unique(im,p,**kw): im.save(path_new(p),**kw)
def split(args):
 src=Path(args.source); im=Image.open(src);im.load()
 if im.format!="PNG" or im.width!=im.height:raise ValueError("Use original decoded square PNG")
 if args.grid not in (2,3) or args.size!=(512 if args.grid==2 else 256):raise ValueError("Only 2×2/512 or 3×3/256")
 n=args.grid;target=args.size
 if args.boxes:
  boxes=json.loads(Path(args.boxes).read_text());assert len(boxes)==n*n
 else:
  edges=[round(i*im.width/n) for i in range(n+1)]
  boxes=[(edges[c],edges[r],edges[c+1],edges[r+1]) for r in range(n) for c in range(n)]
 for i,b in enumerate(boxes):
  l,t,rr,bb=b
  if not all(isinstance(v,int) for v in b) or not(0<=l<rr<=im.width and 0<=t<bb<=im.height):raise ValueError("Bad boxes")
  for old in boxes[:i]:
   if max(l,old[0])<min(rr,old[2]) and max(t,old[1])<min(bb,old[3]):raise ValueError("Overlapping crops")
 out=Path(args.output);out.mkdir(parents=True,exist_ok=False)
 records=[]
 for i,b in enumerate(boxes,1):
  raw=im.crop(tuple(b));raw=raw.convert("RGBA" if args.grid==2 else "RGB")
  if args.grid==2 and (raw.getchannel("A").getextrema()[0]!=0):
   raise ValueError(f"Trophy cell {i} lacks true transparent background")
  # Retain full crop, no distortion; unequal crop geometry uses contain & matching corner fill.
  fitted=ImageOps.contain(raw,(target,target),Image.Resampling.LANCZOS)
  fill=(0,0,0,0) if args.grid==2 else raw.getpixel((0,0))
  normalized=Image.new(raw.mode,(target,target),fill)
  normalized.paste(fitted,((target-fitted.width)//2,(target-fitted.height)//2))
  p=out/f"{i:02}.png";save_unique(normalized,p)
  records.append({"cell":i,"crop":b,"raw_size":raw.size,"target_size":normalized.size,"border":borders(raw),"normalized_sha256":sha(p),"normalized_bytes":p.stat().st_size})
 # Draw a labeled view of exact crop boxes; this is evidence, not an edited formal image.
 marked=im.convert("RGBA");bg=Image.new("RGBA",marked.size,(42,48,65,255));bg.alpha_composite(marked);d=ImageDraw.Draw(bg)
 for i,b in enumerate(boxes,1): d.rectangle(tuple(b),outline="yellow",width=2);d.text((b[0]+5,b[1]+5),str(i),fill="yellow")
 save_unique(bg.convert("RGB"),out/"crop-review.jpg",quality=95)
 (out/"split.json").write_text(json.dumps({"source_sha256":sha(src),"source_size":im.size,"source_mode":im.mode,"grid":n,"manual_boxes":bool(args.boxes),"cells":records,"note":"Visual review of source and crop boundaries required; no automatic semantic approval."},indent=2))
def compare(args):
 inp=Path(args.input);out=Path(args.output);out.mkdir(parents=True,exist_ok=False)
 pgs=sorted(inp.glob("[0-9][0-9].png"));assert len(pgs) in (4,9)
 qualities=(95,) if args.cmd=="convert" else (85,90,95)
 labels=("PNG",)+tuple(str(q) for q in qualities)
 results=[];allimgs={}
 for p in pgs:
  im=Image.open(p);im.load();target=im.width
  if im.size!=(target,target) or target not in (256,512):raise ValueError("Wrong normalized dimensions")
  allimgs[(p.stem,"PNG")]=im
  for q in qualities:
   d=out/f"q{q}";d.mkdir(exist_ok=True);dst=d/f"{p.stem}.webp"
   save_unique(im,dst,format="WEBP",lossless=False,quality=q,method=6,alpha_quality=100,exact=True)
   got=Image.open(dst);got.load()
   assert got.format=="WEBP" and got.size==im.size
   alpha_equal=(im.mode!="RGBA" or (got.mode=="RGBA" and ImageChops.difference(im.getchannel("A"),got.getchannel("A")).getbbox() is None))
   if not alpha_equal:raise ValueError("Alpha changed")
   allimgs[(p.stem,str(q))]=got
   # Error relative to original uncompressed resized source. Alpha-composite on dark and light to avoid invisible RGB.
   errs={}
   for bg in (16,240):
    def blend(x):
     z=Image.new("RGBA",im.size,(bg,bg,bg,255));z.alpha_composite(x.convert("RGBA"));return z.convert("RGB")
    diff=ImageChops.difference(blend(im),blend(got));h=diff.histogram()
    mse=sum((i%256)**2*c for i,c in enumerate(h))/(target*target*3)
    errs[str(bg)]=round(mse,4)
   results.append({"cell":p.stem,"quality":q,"bytes":dst.stat().st_size,"sha256":sha(dst),"dimensions":list(got.size),"alpha_identical":alpha_equal,"mse_dark_light":errs})
 # One sheet per exact display size; source and selected qualities across, cells down; paired light/dark ground for alpha.
 sizes=(256,128,64,32) if target==256 else (512,256,128)
 for size in sizes:
  for bg in (["#191d28"] if target==256 else ["#191d28","#e9e5d9"]):
   w=size+12;h=size+22;canvas=Image.new("RGB",(len(labels)*w,len(pgs)*h+24),bg);d=ImageDraw.Draw(canvas)
   for col,label in enumerate(labels):d.text((col*w+6,5),label,fill="#a5aaae")
   for row,p in enumerate(pgs):
    for col,label in enumerate(labels):
     im=allimgs[(p.stem,label)].convert("RGBA").resize((size,size),Image.Resampling.LANCZOS)
     canvas.paste(im,(col*w+6,row*h+24),im);d.text((col*w+6,row*h+size+25),p.stem,fill="#9098a0")
   save_unique(canvas,out/f"{size}-{'dark' if bg[1:3]=='19' else 'light'}.png")
 sums={}
 for q in qualities:
  x=[r["bytes"] for r in results if r["quality"]==q]
  sums[str(q)]={"count":len(x),"total_bytes":sum(x),"mean_bytes":round(sum(x)/len(x),2),"min_bytes":min(x),"max_bytes":max(x),"projected_360_bytes":round(sum(x)/len(x)*360) if len(pgs)==9 else None}
 (out/"metrics.json").write_text(json.dumps({"source_png_bytes":sum(p.stat().st_size for p in pgs),"pillow":Image.__version__,"libwebp":features.version("webp"),"parameters":{"lossless":False,"method":6,"alpha_quality":100,"exact":True},"rows":results,"totals":sums,"note":"Visual review at each exact display size required; MSE is supplemental only."},indent=2))
def main():
 p=argparse.ArgumentParser(description=__doc__);sp=p.add_subparsers(dest="cmd",required=True)
 s=sp.add_parser("split");s.add_argument("source");s.add_argument("--grid",type=int,required=True);s.add_argument("--size",type=int,required=True);s.add_argument("--boxes",help="optional JSON list of nonoverlapping crop boxes [l,t,r,b]");s.add_argument("--output",required=True);s.set_defaults(fn=split)
 c=sp.add_parser("compare");c.add_argument("input");c.add_argument("--output",required=True);c.set_defaults(fn=compare)
 f=sp.add_parser("convert",help="Formal Q95 only; produce q95/ and visual QA sheets");f.add_argument("input");f.add_argument("--output",required=True);f.set_defaults(fn=compare)
 a=p.parse_args();a.fn(a)
if __name__=="__main__":main()
