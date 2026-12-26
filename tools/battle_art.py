#!/usr/bin/env python3
"""Offline battle-art staging, diagnostics and static previews. No source writes."""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import math
import re
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, features

THRESHOLD = 8
MASK_TABLE = [0] * THRESHOLD + [255] * (256 - THRESHOLD)
SPRITE_OPTIONS = dict(lossless=False, quality=95, method=6, alpha_quality=100, exact=True)
BACKGROUND_OPTIONS = dict(lossless=False, quality=90, method=6)
ROOT = Path(__file__).resolve().parents[1]


def digest(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def emit(value):
    print(json.dumps(value, indent=2, ensure_ascii=False))


def read_json(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def safe_output(path, directory=False):
    p = Path(path).resolve()
    if p.exists():
        raise ValueError(f"Output already exists: {p}")
    if "assets" in p.parts or ROOT == p or ROOT in p.parents:
        raise ValueError(f"Output must be outside the repository and asset directories: {p}")
    if any((parent / ".git").is_file() or (parent / ".git" / "HEAD").is_file() for parent in p.parents):
        raise ValueError("Output is inside a Git worktree.")
    if not p.parent.is_dir():
        raise ValueError(f"Output parent must exist: {p.parent}")
    return p


def write_new(p, data):
    with Path(p).open("xb") as f:
        f.write(data)


def image_bytes(im, fmt, **kwargs):
    stream = io.BytesIO()
    im.save(stream, format=fmt, **kwargs)
    return stream.getvalue()


def load(p):
    with Image.open(p) as source:
        source.load()
        fmt, mode = source.format, source.mode
        has_alpha = "A" in source.getbands() or "transparency" in source.info
        im = source.convert("RGBA")
    return im, fmt, mode, has_alpha


def mask(im):
    return im.getchannel("A").point(MASK_TABLE)


def sprite_ok(im, has_alpha):
    a = im.getchannel("A")
    if not has_alpha or a.histogram()[0] == 0 or mask(im).getbbox() is None:
        raise ValueError("Expected real transparency and a nonempty alpha>=8 subject.")


def alpha_equal(im, other):
    return im.size == other.size and ImageChops.difference(im.getchannel("A"), other.getchannel("A")).getbbox() is None


def tech(p, im=None):
    if im is None:
        im, fmt, mode, has_alpha = load(p)
    else:
        _, fmt, mode, has_alpha = load(p)
    a = im.getchannel("A")
    hist = a.histogram()
    bb = mask(im).getbbox()
    margins = None if bb is None else [bb[0], bb[1], im.width-bb[2], im.height-bb[3]]
    return dict(path=str(p), format=fmt, mode=mode, width=im.width, height=im.height,
                bytes=Path(p).stat().st_size, sha256=digest(p), alpha_channel=has_alpha,
                alpha_zero=hist[0], alpha_partial=sum(hist[1:255]), alpha_1_7=sum(hist[1:8]),
                alpha_ge_8=sum(hist[8:]), raw_bbox=a.getbbox(), visible_bbox=bb,
                visible_margins=margins)


def encode(im, options):
    if not features.check("webp"):
        raise ValueError("Pillow has no WebP support.")
    data = image_bytes(im, "WEBP", **options)
    with Image.open(io.BytesIO(data)) as d:
        d.load()
        if d.format != "WEBP" or d.size != im.size:
            raise ValueError("Encoded WebP format or dimensions differ.")
        if "A" in im.getbands() and not alpha_equal(im, d.convert("RGBA")):
            raise ValueError("WebP alpha differs pixel-for-pixel.")
    return data


def empty_runs(values):
    start = None
    for i, value in enumerate(values):
        if not value and start is None:
            start = i
        elif value and start is not None:
            yield start, i
            start = None
    if start is not None:
        yield start, len(values)


def gap_cuts(binary, count, horizontal=False):
    # Project significant alpha by max resampling: do not average away sparse pixels.
    w, h = binary.size
    if horizontal:
        # Exact projection, no averaging of sparse pixels.
        occupied = [binary.crop((0, i, w, i+1)).getbbox() is not None for i in range(h)]
    else:
        occupied = [binary.crop((i, 0, i+1, h)).getbbox() is not None for i in range(w)]
    length = len(occupied)
    runs = list(empty_runs(occupied))
    results = []
    for j in range(1, count):
        center = length*j/count
        lo, hi = center-length/count*.32, center+length/count*.32
        candidates = [(a,b) for a,b in runs if a > 0 and b < length and max(a,lo)<min(b,hi)]
        if not candidates:
            raise ValueError(f"No clear alpha>=8 gap near {center:.1f}; inspect or provide safe boxes.")
        a,b = max(candidates, key=lambda r: min(r[1],hi)-max(r[0],lo))
        picked = int((max(a,lo)+min(b,hi))/2)
        if not a <= picked < b or occupied[picked]:
            raise ValueError("Invalid gap selection.")
        results.append((picked,a,b))
    if sorted({p for p,_,_ in results}) != [p for p,_,_ in results]:
        raise ValueError("Ambiguous gaps. Supply safe manual boxes.")
    return results


def overlaps(a,b):
    return min(a[2], b[2]) > max(a[0], b[0]) and min(a[3],b[3]) > max(a[1],b[1])


def layout_boxes(im, rows, cols, manual):
    binary = mask(im)
    if manual:
        boxes = read_json(manual)
        if not isinstance(boxes,list) or len(boxes) != rows*cols:
            raise ValueError("Manual boxes count must match the selected layout.")
        gaps = {"mode":"manual"}
    else:
        yg = gap_cuts(binary, rows, horizontal=True)
        ys = [0]+[g[0] for g in yg]+[im.height]
        boxes, xgs = [], []
        for i in range(rows):
            seg = binary.crop((0,ys[i],im.width,ys[i+1]))
            xg = gap_cuts(seg, cols)
            xgs.append(xg)
            xs = [0]+[g[0] for g in xg]+[im.width]
            boxes.extend([[xs[j],ys[i],xs[j+1],ys[i+1]] for j in range(cols)])
        gaps = {"mode":"alpha>=8", "y":yg, "x_by_row":xgs}
    for i,b in enumerate(boxes):
        if not isinstance(b,list) or len(b)!=4 or any(type(n) is not int for n in b):
            raise ValueError(f"Box {i+1} must contain four integer coordinates.")
        x0,y0,x1,y1=b
        if not (0 <= x0 < x1 <= im.width and 0 <= y0 < y1 <= im.height):
            raise ValueError(f"Box {i+1} is empty or outside source.")
        if any(overlaps(b,k) for k in boxes[:i]):
            raise ValueError("Manual boxes overlap.")
        local = binary.crop(b)
        bb=local.getbbox()
        if bb is None:
            raise ValueError(f"Box {i+1} has no subject.")
        # Do not silently crop a subject at an interior cut. Source-edge contact
        # is a visual warning; adding transparent margins cannot repair clipping.
        # A one-pixel gap can place the cut immediately beside a subject;
        # this is safe when the opposite adjacent source strip is wholly empty.
        contacts = [
            x0>0 and bb[0]==0 and binary.crop((x0-1,y0,x0,y1)).getbbox() is not None,
            y0>0 and bb[1]==0 and binary.crop((x0,y0-1,x1,y0)).getbbox() is not None,
            x1<im.width and bb[2]==local.width and binary.crop((x1,y0,x1+1,y1)).getbbox() is not None,
            y1<im.height and bb[3]==local.height and binary.crop((x0,y1,x1,y1+1)).getbbox() is not None,
        ]
        if any(contacts):
            raise ValueError(f"Box {i+1} touches an interior visible boundary; unsafe split.")
    if sum(binary.crop(b).histogram()[255] for b in boxes)!=binary.histogram()[255]:
        raise ValueError("Visible pixels are absent from the selected cells.")
    return boxes,gaps


def crop_sprite(im, box, margin=.02):
    cell=im.crop(box)
    bb=mask(cell).getbbox()
    if not bb:
        raise ValueError("Empty sprite.")
    l,t,r,b=bb
    pad=max(2,round((b-t)*margin))
    window=(max(0,l-pad),max(0,t-pad),min(cell.width,r+pad),min(cell.height,b+pad))
    cropped=cell.crop(window)
    final=Image.new("RGBA",(r-l+2*pad,b-t+2*pad))
    offset=(window[0]-(l-pad),window[1]-(t-pad))
    final.paste(cropped,offset)  # no alpha-mask blending: preserve original RGBA bytes
    if final.crop((offset[0],offset[1],offset[0]+cropped.width,offset[1]+cropped.height)).tobytes()!=cropped.tobytes():
        raise ValueError("Native source pixels altered.")
    if mask(final).histogram()[255]!=mask(cell).histogram()[255]:
        raise ValueError("Visible pixels lost during margin stage.")
    fin_bb=mask(final).getbbox()
    warnings=[]
    if (box[0]==0 and l==0) or (box[1]==0 and t==0) or (box[2]==im.width and r==cell.width) or (box[3]==im.height and b==cell.height):
        warnings.append("Visible source boundary contact: inspect clipping; padding cannot repair it.")
    lo=sum(cell.getchannel("A").histogram()[1:8])-sum(final.getchannel("A").histogram()[1:8])
    return final, dict(crop=list(box),source_cell_size=list(cell.size),source_visible_bbox=bb,
        native_visible_size=[r-l,b-t],source_window=list(window),offset=list(offset),
        output_visible_bbox=fin_bb,transparent_margin=pad,low_alpha_removed=lo,
        visible_rgba_preserved=True, anchor={"x":(fin_bb[0]+fin_bb[2])/2,"y":fin_bb[3]},warnings=warnings)


def cmd_split(args):
    split_layout=tuple(int(v) for v in args.layout.split("x"))
    rows,cols=split_layout
    names=args.ids or [f"{i:02d}" for i in range(1,rows*cols+1)]
    if len(names)!=rows*cols or len(set(names))!=len(names) or any(not n or n in (".","..") or Path(n).name!=n or "/" in n or "\\" in n for n in names):
        raise ValueError("Supply a unique safe identifier per cell in row-major order.")
    im,fmt,_,has_alpha=load(args.source)
    if fmt!="PNG":
        raise ValueError("Split accepts native PNG only; do not re-encode a WebP.")
    sprite_ok(im,has_alpha)
    out=safe_output(args.output,True)
    boxes,gaps=layout_boxes(im,rows,cols,args.boxes)
    # Encode all outputs and check before creating output directory.
    staged=[]
    for name,box in zip(names,boxes):
        cropped,record=crop_sprite(im,box,args.margin)
        q=encode(cropped,SPRITE_OPTIONS)
        staged.append((name,cropped,record,q))
    out.mkdir()
    records=[]
    for name,im,record,q in staged:
        png=out/(name+".png"); webp=out/(name+".webp")
        write_new(png,image_bytes(im,"PNG"));write_new(webp,q)
        rec=dict(id=name,**record,png_sha256=digest(png),alpha_identical=True,**tech(webp))
        records.append(rec)
    report=dict(source=str(args.source),source_sha256=digest(args.source),layout=args.layout,gaps=gaps,
                conversion=SPRITE_OPTIONS,candidates=records,note="Visual review required; anchor is a starting point only.")
    write_new(out/"metrics.json",json.dumps(report,indent=2,ensure_ascii=False).encode())
    emit(report)


def cmd_background(args):
    out=safe_output(args.output)
    if out.suffix.lower()!=".webp":
        raise ValueError("Use a .webp output filename.")
    im,fmt,_,_=load(args.source)
    if fmt!="PNG" or im.width!=im.height or im.getchannel("A").getextrema()!=(255,255):
        raise ValueError("Background must be opaque native square PNG.")
    data=encode(im.convert("RGB"),BACKGROUND_OPTIONS)
    write_new(out,data)
    emit(dict(source_sha256=digest(args.source),conversion=BACKGROUND_OPTIONS,**tech(out)))


def cmd_inspect(args):
    records=[tech(p) for p in args.images]
    if args.reference:
        ref=load(args.reference)[0]
        for p,r in zip(args.images,records):
            r["reference_alpha_equal"]=alpha_equal(ref,load(p)[0])
    emit(records)


def cmd_overview(args):
    out=safe_output(args.output)
    if out.suffix.lower()!=".png":
        raise ValueError("Overview output must be PNG.")
    cols=min(args.cols,len(args.images));rows=math.ceil(len(args.images)/cols)
    size=args.tile
    board=Image.new("RGB",(cols*size,rows*(2*size+24)),"#29313c")
    draw=ImageDraw.Draw(board)
    for i,p in enumerate(args.images):
        im,_,_,_=load(p)
        im.thumbnail((size-12,size-12),Image.Resampling.LANCZOS)
        x=(i%cols)*size;y=(i//cols)*(2*size+24)
        for k,color in enumerate(("#161924","#f4f0e4")):
            tile=Image.new("RGBA",(size,size),color)
            tile.alpha_composite(im,((size-im.width)//2,(size-im.height)//2))
            board.paste(tile.convert("RGB"),(x,y+k*size))
        draw.text((x+5,y+2*size+3),Path(p).stem,fill="white")
    write_new(out,image_bytes(board,"PNG"))
    emit(dict(output=str(out),size=board.size,count=len(args.images),note="Preview resized only; inspect native edges separately."))


def valid_number(v):
    return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)


def get_point(s):
    if not isinstance(s,dict) or not all(valid_number(s.get(k)) for k in ("x","y")):
        raise ValueError("Anchor must be {x,y} finite pixel coordinates.")
    return s["x"],s["y"]


def actor_pose(actor):
    im,_,_,has_alpha=load(actor["path"]);sprite_ok(im,has_alpha)
    bb=mask(im).getbbox()
    anchor=actor.get("anchor",{"x":(bb[0]+bb[2])/2,"y":bb[3]})
    ax,ay=get_point(anchor)
    if not (0<=ax<=im.width and 0<=ay<=im.height):
        raise ValueError("Anchor outside sprite canvas.")
    if type(actor.get("mirror",False)) is not bool or type(actor.get("mirror_allowed",False)) is not bool:
        raise ValueError("Mirror values must be booleans.")
    if actor.get("mirror",False) and not actor.get("mirror_allowed",False):
        raise ValueError("Mirror requested but not authorized.")
    # Cropped preview only; retain anchor outside visible bbox for floating actors.
    im=im.crop(bb)
    ax-=bb[0];ay-=bb[1]
    if actor.get("mirror"):
        im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        ax=im.width-ax
    return im,ax,ay


def cmd_compose(args):
    out=safe_output(args.output)
    if out.suffix.lower()!=".png":raise ValueError("Compose output must be PNG.")
    n=args.size
    im=load(args.background)[0]
    if im.width!=im.height:raise ValueError("Battle background should be square.")
    im=im.resize((n,n),Image.Resampling.LANCZOS)
    actors=read_json(args.actors)
    if not isinstance(actors,list) or not actors:raise ValueError("Actors JSON must be a nonempty array.")
    placements=[]
    # Draw shadows first, actor sprites sorted by ground-contact Y.
    prepared=[]
    for a in actors:
        sp,ax,ay=actor_pose(a)
        x,y,h=(a[k] for k in ("x","y","height"))
        if not all(valid_number(v) and 0<=v<=1 for v in (x,y,h)) or h<=0:
            raise ValueError("Actor x/y/height must be fractions in [0,1], height>0.")
        dh=max(1,round(n*h));dw=max(1,round(sp.width*dh/sp.height))
        sx=dw/sp.width;sy=dh/sp.height
        x,y=round(x*n),round(y*n);left=round(x-ax*sx);top=round(y-ay*sy)
        shadow=a.get("shadow",{})
        if not isinstance(shadow,dict):raise ValueError("Shadow must be an object.")
        # X-axis terms are fractions of scaled visible width; Y-axis terms of height.
        vals={k:shadow.get(k,v) for k,v in {"width":.66,"height":.12,"offset_x":0,"offset_y":0,"opacity":.35}.items()}
        if not all(valid_number(v) for v in vals.values()) or vals["width"]<0 or vals["height"]<0 or not 0<=vals["opacity"]<=1:
            raise ValueError("Invalid shadow geometry or opacity.")
        if a.get("mirror"):vals["offset_x"]=-vals["offset_x"]
        cx=round(x+dw*vals["offset_x"]);cy=round(y+dh*vals["offset_y"])
        sw=round(dw*vals["width"]);sh=round(dh*vals["height"])
        if sw>0 and sh>0 and vals["opacity"]>0:
            shade=Image.new("RGBA",(n,n));d=ImageDraw.Draw(shade)
            d.ellipse((cx-sw//2,cy-sh//2,cx+sw//2,cy+sh//2),fill=(5,8,15,round(255*vals["opacity"])))
            im.alpha_composite(shade.filter(ImageFilter.GaussianBlur(max(1,n/400))))
        bound=[left,top,left+dw,top+dh]
        record=dict(id=a.get("id",str(a["path"])),anchor=[x,y],bounds=bound,visible_px=[dw,dh],
            mirrored=a.get("mirror",False),shadow={"center":[cx,cy],"size":[sw,sh]},out_of_bounds=min(left,top)<0 or bound[2]>n or bound[3]>n)
        prepared.append((y,sp.resize((dw,dh),Image.Resampling.LANCZOS),(left,top),record))
    for _,sp,pos,record in sorted(prepared,key=lambda a:a[0]):
        im.alpha_composite(sp,pos);placements.append(record)
    write_new(out,image_bytes(im.convert("RGB"),"PNG"))
    emit(dict(output=str(out),size=n,actors=placements,warnings=[r["id"] for r in placements if r["out_of_bounds"]],
              note="Static visual comparison only; no collision, physics, runtime or game prototype."))


def expected_path(id, kind):
    if kind=="player":
        m=re.fullmatch(r"battle-player-(\d{2})(?:-(0[1-3]))?-(male|female)",id)
        if not m:
            raise ValueError("Invalid player ID.")
        academy,style,gender=m.groups()
        if academy=="00" and style is None:
            return f"assets/outfits/00/{gender}-battle.webp"
        if 1<=int(academy)<=40 and style:
            return f"assets/outfits/{academy}/{style}/{gender}-battle.webp"
        raise ValueError("Invalid initial/academy outfit ID.")
    if kind not in ("enemy","boss","background"):
        raise ValueError("Unknown battle type.")
    m=re.fullmatch(r"battle-"+kind+r"-(\d{2})",id)
    if not m or not 1<=int(m.group(1))<=(20 if kind=="background" else 40):
        raise ValueError("Invalid battle art ID.")
    directory={"enemy":"enemies","boss":"bosses","background":"backgrounds"}[kind]
    return f"assets/battle/{directory}/{m.group(1)}.webp"


def cmd_verify(args):
    root=Path(args.root).resolve()
    index=read_json(args.index);manifest=read_json(args.manifest)
    assets=index["assets"];items=manifest["items"]
    errors=[];checked=0;planned=0
    by_id={i["id"]:i for i in items};by_path={i["path"]:i for i in items}
    if len(by_id)!=len(items) or len(by_path)!=len(items):errors.append("Duplicate manifest IDs or paths.")
    seen_id=set();seen_path=set()
    for entry in assets:
        id=entry["id"];path=entry["path"];errors_here=[]
        if id in seen_id or path in seen_path:errors_here.append("Duplicate index ID/path.")
        seen_id.add(id);seen_path.add(path)
        kind=entry.get("type")
        try:
            if expected_path(id,kind)!=path:errors_here.append("ID/physical path contract differs.")
        except ValueError as exc:errors_here.append(str(exc))
        if entry.get("status") not in ("complete","planned"):errors_here.append("Unknown status.")
        if kind=="player":
            expected_front=path.replace("-battle.webp","-front.webp")
            expected_front_id=id.replace("battle-player-","outfit-")+"-front"
            if entry.get("front_path")!=expected_front or entry.get("front_id")!=expected_front_id:
                errors_here.append("Player front reference ID/path differs.")
            if by_id.get(expected_front_id,{}).get("path")!=expected_front or not (root/expected_front).is_file():
                errors_here.append("Player front source not found in manifest/worktree.")
            if entry.get("mirror_allowed") is not False:
                errors_here.append("Fixed player must not mirror.")
        p=(root/path).resolve()
        if root not in p.parents or Path(path).is_absolute():errors_here.append("Unsafe index path.")
        m=by_id.get(id)
        if entry.get("status")=="planned":
            planned+=1
            if p.exists() or m is not None or path in by_path or any(entry.get(k) is not None for k in ("width","height","bytes","sha256")):
                errors_here.append("Planned item has file/manifest or technical data.")
        else:
            checked+=1
            if m is None or by_path.get(path)!=m or m.get("path")!=path:errors_here.append("Manifest ID/path mismatch.")
            if not p.is_file() or root not in p.parents:errors_here.append("Missing or unsafe file.")
            else:
                try:
                    t=tech(p)
                    if t["format"]!="WEBP" or str(entry.get("format","")).upper()!="WEBP":errors_here.append("Index or decoded format is not WebP.")
                    for field in ("width","height","bytes","sha256"):
                        if entry.get(field)!=t[field] or m is None or m.get(field)!=t[field]:
                            errors_here.append(f"{field} differs.")
                    bg=kind=="background"
                    expected=BACKGROUND_OPTIONS if bg else SPRITE_OPTIONS
                    if m is not None:
                        if str(m.get("format","")).upper()!="WEBP":errors_here.append("Manifest format differs.")
                        if m.get("type")!="battle-"+str(kind):errors_here.append("Manifest type differs.")
                        if m.get("source")!=entry.get("source"):errors_here.append("Index and manifest source differ.")
                        for k,v in expected.items():
                            if m.get("conversion",{}).get(k)!=v or entry.get("conversion",{}).get(k)!=v:
                                errors_here.append(f"Index/manifest conversion {k} differs.")
                    if bg:
                        if t["width"]!=t["height"] or t["alpha_zero"] or t["alpha_partial"]:errors_here.append("Background not opaque square.")
                    else:
                        if not t["alpha_channel"] or not t["alpha_zero"] or not t["alpha_ge_8"]:errors_here.append("Sprite lacks real transparent subject.")
                        if list(entry.get("visible_bbox") or [])!=list(t["visible_bbox"] or []):errors_here.append("Visible bbox differs.")
                        ax,ay=get_point(entry.get("anchor"))
                        if not 0<=ax<=t["width"] or not 0<=ay<=t["height"]:errors_here.append("Anchor outside canvas.")
                        shadow=entry.get("shadow")
                        if not isinstance(shadow,dict) or not all(valid_number(shadow.get(k)) for k in ("width","height","offset_x","offset_y")) or shadow.get("width",-1)<=0 or shadow.get("height",-1)<=0:errors_here.append("Invalid shadow metadata.")
                        if type(entry.get("mirror_allowed")) is not bool:errors_here.append("mirror_allowed is not boolean.")
                        if entry.get("locomotion") not in ("ground","float"):errors_here.append("Invalid locomotion.")
                        if kind=="player" and entry.get("mirror_allowed") is not False:errors_here.append("Fixed player must not mirror.")
                except (ValueError,OSError,TypeError) as exc:
                    errors_here.append(str(exc))
        errors.extend(f"{id}: {message}" for message in errors_here)
    expected_ids={f"battle-player-00-{g}" for g in ("male","female")}
    expected_ids|={f"battle-player-{a:02d}-{s:02d}-{g}" for a in range(1,41) for s in range(1,4) for g in ("male","female")}
    expected_ids|={f"battle-{kind}-{i:02d}" for kind,count in (("enemy",40),("boss",40),("background",20)) for i in range(1,count+1)}
    if expected_ids!=seen_id:
        errors.append(f"Battle configuration set differs; missing={sorted(expected_ids-seen_id)} extra={sorted(seen_id-expected_ids)}")
    # All battle rows, whether physically in outfits or battle subdirectories,
    # must have an index row. Old non-battle records remain untouched.
    for m in items:
        if (str(m.get("type","")).startswith("battle-") or m["path"].startswith("assets/battle/") or m["path"].endswith("-battle.webp") or (args.prefix and m["path"].startswith(args.prefix.rstrip("/")+"/"))) and m["path"] not in seen_path:
            errors.append(f"Manifest battle record without index: {m['id']}")
    result=dict(index_items=len(assets),manifest_items=len(items),formal_checked=checked,planned=planned,errors=errors,
                note="Encoding settings are recorded metadata, not inferred lossy quality; alpha equality requires same-source inspect.")
    emit(result)
    if errors:raise SystemExit(2)


def main():
    p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(required=True,dest="command")
    q=sub.add_parser("split",help="Native sprite PNG grid to staged native PNG and Q95 WebP.")
    q.add_argument("source");q.add_argument("--layout",choices=("1x1","1x2","2x1","1x3","2x2"),required=True)
    q.add_argument("--ids",nargs="+");q.add_argument("--boxes");q.add_argument("--output",required=True)
    q.add_argument("--margin",type=float,default=.02);q.set_defaults(fn=cmd_split)
    q=sub.add_parser("background",help="New square opaque PNG to Q90 WebP.")
    q.add_argument("source");q.add_argument("--output",required=True);q.set_defaults(fn=cmd_background)
    q=sub.add_parser("inspect");q.add_argument("images",nargs="+");q.add_argument("--reference");q.set_defaults(fn=cmd_inspect)
    q=sub.add_parser("overview");q.add_argument("images",nargs="+");q.add_argument("--output",required=True)
    q.add_argument("--cols",type=int,default=4);q.add_argument("--tile",type=int,default=200);q.set_defaults(fn=cmd_overview)
    q=sub.add_parser("compose");q.add_argument("background");q.add_argument("--actors",required=True)
    q.add_argument("--size",type=int,choices=(360,720),default=360);q.add_argument("--output",required=True);q.set_defaults(fn=cmd_compose)
    q=sub.add_parser("verify");q.add_argument("--index",required=True);q.add_argument("--manifest",required=True)
    q.add_argument("--root",default=str(ROOT));q.add_argument("--prefix");q.set_defaults(fn=cmd_verify)
    args=p.parse_args()
    try:
        if hasattr(args,"margin") and not 0<=args.margin<=.1:raise ValueError("Margin fraction must be 0–0.1.")
        if hasattr(args,"cols") and (args.cols<=0 or not 32<=args.tile<=1024):raise ValueError("Invalid preview size or columns.")
        args.fn(args)
    except (ValueError,OSError,KeyError,TypeError) as e:
        p.exit(2,f"Error: {e}\n")


if __name__=="__main__":
    main()
