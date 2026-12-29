#!/usr/bin/env python3
"""Offline registration inspection for bounded, planar panorama derivatives.

Supply the measured center rectangle (not a guessed automatic "match").
Compare with recognizable source landmarks, and inspect all four seams.
This measures correspondence, not perceptual quality, and never changes assets.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def inspect(source, candidate, center, fov=60):
    src = Image.open(source).convert("RGB")
    dst = Image.open(candidate).convert("RGB")
    x, y, w, h = center
    if min(w, h) <= 0 or min(x, y) < 0 or x+w > dst.width or y+h > dst.height:
        raise ValueError("center must be a positive rectangle inside the panorama")
    if abs(w/h - src.width/src.height) > 0.005:
        raise ValueError("center aspect ratio differs from original; avoid stretching")
    ref = src.resize((w,h), Image.Resampling.LANCZOS)
    crop = dst.crop((x,y,x+w,y+h))
    diff = ImageChops.difference(ref, crop)
    stat = ImageStat.Stat(diff)
    mae = sum(stat.mean)/3
    rmse = math.sqrt(sum(v*v for v in stat.rms)/3)
    f = w/2/math.tan(math.radians(fov/2))
    margins = {"left":x,"right":dst.width-x-w,"up":y,"down":dst.height-y-h}
    report = {
        "source": {"path":str(source),"width":src.width,"height":src.height,
                   "bytes":source.stat().st_size,"sha256":digest(source)},
        "candidate":{"path":str(candidate),"width":dst.width,"height":dst.height,
                     "bytes":candidate.stat().st_size,"sha256":digest(candidate)},
        "center":{"x":x,"y":y,"w":w,"h":h},
        "marginsPx":margins,
        "marginsRelativeToCenter":{"left":x/w,"right":margins["right"]/w,
                                   "up":y/h,"down":margins["down"]/h},
        "maeRgb":mae,"rmseRgb":rmse,"psnrDb":20*math.log10(255/rmse) if rmse else None,
        "exactResampledCenterRgb":not diff.getbbox(),
        "illustrativePlanarOffsetAnglesDeg":{k:math.degrees(math.atan(v/f)) for k,v in margins.items()},
        "illustrativeHorizontalCenterFovDeg":fov,
        "warning":"Angles are nominal pinhole offsets, not a verified spherical camera pose. Image differences include generative redraw and encoding. Visual landmark/seam review is mandatory."
    }
    canvas=Image.new("RGB",(1200,600))
    canvas.paste(ref.resize((600,600),Image.Resampling.LANCZOS),(0,0))
    canvas.paste(crop.resize((600,600),Image.Resampling.LANCZOS),(600,0))
    return report, canvas

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path)
    p.add_argument("candidate",type=Path)
    p.add_argument("--center",nargs=4,type=int,required=True,metavar=("X","Y","W","H"))
    p.add_argument("--fov",type=float,default=60)
    p.add_argument("--report",type=Path)
    p.add_argument("--compare",type=Path)
    a=p.parse_args()
    if not 0<a.fov<180: p.error("fov must be between 0 and 180")
    report,canvas=inspect(a.source,a.candidate,a.center,a.fov)
    body=json.dumps(report,ensure_ascii=False,indent=2,allow_nan=False)+"\n"
    if a.report: a.report.write_text(body,encoding="utf-8")
    if a.compare: canvas.save(a.compare,quality=92)
    print(body,end="")
