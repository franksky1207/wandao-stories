#!/usr/bin/env python3
"""Offline NPC art diagnostics and staging. Never modifies source assets."""
from __future__ import annotations

import argparse
import hashlib
import io
import json
from itertools import combinations
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance, features

THRESHOLD = 8
DARK = (22, 25, 36, 255)
LIGHT = (244, 240, 228, 255)
WEBP_OPTIONS = dict(lossless=False, quality=95, method=6, alpha_quality=100, exact=True)


def emit(data):
    print(json.dumps(data, ensure_ascii=False, indent=2))


def load(path):
    path = Path(path)
    with Image.open(path) as source:
        source.load()  # decode; a filename extension alone is not evidence
        fmt, mode = source.format, source.mode
        has_alpha = "A" in source.getbands() or "transparency" in source.info
        image = source.convert("RGBA")
    return image, fmt, mode, has_alpha


def binary_mask(alpha):
    return alpha.point(lambda value: 255 if value >= THRESHOLD else 0)


def bbox(image):
    return binary_mask(image.getchannel("A")).getbbox()


def inspection(path):
    path = Path(path)
    im, fmt, mode, has_alpha = load(path)
    alpha = im.getchannel("A")
    hist = alpha.histogram()
    visible = bbox(im)
    raw = alpha.getbbox()
    w, h = im.size
    margin = None if not visible else [visible[0], visible[1], w-visible[2], h-visible[3]]
    warnings = []
    if not has_alpha:
        warnings.append("No original alpha/transparency channel.")
    if hist[0] == 0:
        warnings.append("No fully transparent pixels.")
    if not visible:
        warnings.append("No pixels at alpha >= 8.")
    if visible and min(margin) < .015 * max(w, h):
        warnings.append("Visible safety margin below the suggested 1.5% of the native long edge; inspect for clipping. Not a hard acceptance gate. Do not auto-crop.")
    if raw and visible and raw != visible:
        warnings.append("Low-alpha pixels extend beyond the visible bbox; this is a measurement, not a cleanup instruction.")
    if alpha.getextrema()[1] < 255:
        warnings.append("Alpha maximum below 255; inspect actual dark/light blends.")
    return dict(path=str(path), format=fmt, mode=mode, original_alpha=has_alpha,
                size=list(im.size), bytes=path.stat().st_size,
                sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                alpha_extrema=list(alpha.getextrema()), alpha_zero=hist[0],
                alpha_full=hist[255], alpha_partial=sum(hist[1:255]),
                alpha_1_to_7=sum(hist[1:THRESHOLD]), alpha_ge_8=sum(hist[THRESHOLD:]),
                raw_nonzero_bbox=raw, visible_bbox_alpha_ge_8=visible,
                visible_margins_ltrb=margin,
                visible_margin_percent_of_long_edge=None if margin is None else [round(100*n/max(w,h), 3) for n in margin],
                warnings=warnings)


def compare_alpha(a, b):
    if a.size != b.size:
        return dict(same_size=False, alpha_identical=False)
    diff = ImageChops.difference(a.getchannel("A"), b.getchannel("A"))
    hist = diff.histogram()
    return dict(same_size=True, alpha_identical=diff.getbbox() is None,
                differing_pixels=sum(hist[1:]), maximum_difference=diff.getextrema()[1],
                visible_bbox_equal=bbox(a) == bbox(b))


def output_path(raw, inputs, extension):
    path = Path(raw)
    if path.suffix.lower() != extension:
        raise ValueError(f"Output must end in {extension}.")
    if path.exists() or path.is_symlink():
        raise ValueError("Refusing to overwrite any existing output.")
    resolved = path.resolve()
    if resolved in {Path(p).resolve() for p in inputs}:
        raise ValueError("Refusing to overwrite an input.")
    # Stage diagnostics only in a separate scratch directory. Block repo outputs
    # (including a Git worktree) and staging asset paths even outside a repo.
    if any((p / ".git").is_file() or (p / ".git" / "HEAD").is_file() for p in resolved.parents):
        raise ValueError("Output must be outside a Git working tree.")
    if "assets" in resolved.parts:
        raise ValueError("Output must not be inside an assets directory.")
    if not resolved.parent.is_dir():
        raise ValueError("Create a separate scratch output directory first.")
    return resolved


def write_new(path, data):
    # Exclusive create is a last line of defense against accidental overwrite.
    with path.open("xb") as f:
        f.write(data)


def png_bytes(im):
    buffer = io.BytesIO()
    im.save(buffer, format="PNG")
    return buffer.getvalue()


def command_inspect(args):
    result = {"images": [inspection(p) for p in args.images]}
    if args.reference:
        a = load(args.reference)[0]
        result["reference"] = inspection(args.reference)
        result["alpha_comparisons"] = [
            dict(path=p, **compare_alpha(a, load(p)[0])) for p in args.images]
    emit(result)


def command_convert(args):
    path = output_path(args.output, [args.source], ".webp")
    im, fmt, _, alpha = load(args.source)
    if fmt != "PNG" or not alpha:
        raise ValueError("Only new transparent PNG sources may be encoded; never re-encode an existing WebP.")
    if not bbox(im) or not im.getchannel("A").histogram()[0]:
        raise ValueError("Source lacks a meaningful visible silhouette and fully transparent pixels.")
    buffer = io.BytesIO()
    im.save(buffer, format="WEBP", **WEBP_OPTIONS)
    buffer.seek(0)
    with Image.open(buffer) as encoded:
        encoded.load()
        if encoded.format != "WEBP" or "A" not in encoded.getbands():
            raise ValueError("Encoded output does not decode as transparent WebP.")
        comparison = compare_alpha(im, encoded.convert("RGBA"))
    if not comparison["alpha_identical"]:
        raise ValueError("Encoded alpha differs from source; output not written.")
    write_new(path, buffer.getvalue())
    emit(dict(source=inspection(args.source), output=inspection(path),
              encoding=WEBP_OPTIONS, comparison=comparison,
              pillow_webp_version=features.version("webp")))


def flat(im, bg):
    out = Image.new("RGBA", im.size, bg)
    out.alpha_composite(im)
    return out.convert("RGB")


def command_compare(args):
    path = output_path(args.output, args.images, ".png")
    images = [load(p)[0] for p in args.images]
    # Native dimensions retained, arranged left-to-right in CLI order.
    width = sum(im.width for im in images)
    height = max(im.height for im in images)
    sheet = Image.new("RGB", (width, 2*height), (127, 127, 127))
    x = 0
    for im in images:
        sheet.paste(flat(im, DARK), (x, 0))
        sheet.paste(flat(im, LIGHT), (x, height))
        x += im.width
    write_new(path, png_bytes(sheet))
    emit(dict(output=str(path), size=list(sheet.size), columns=args.images,
              rows=["dark", "light"], backgrounds=[DARK[:3], LIGHT[:3]],
              images=[inspection(p) for p in args.images],
              alpha_comparisons=[dict(path=p, **compare_alpha(images[0], im))
                                 for p, im in zip(args.images[1:], images[1:])],
              note="Native-pixel visual aid; not an automated art acceptance."))


def numeric(value, label, low, high):
    try:
        n = float(value)
    except (ValueError, TypeError):
        raise ValueError(f"{label} must be numeric.") from None
    if not low <= n <= high:
        raise ValueError(f"{label} must be between {low} and {high}.")
    return n


def actors(parsed, speaker):
    total = len(parsed)
    if total not in (1, 2):
        raise ValueError("Provide one or two --actor arguments.")
    if speaker and speaker > total:
        raise ValueError("Speaker must refer to a displayed actor.")
    result = []
    for i, values in enumerate(parsed):
        if len(values) > 5:
            raise ValueError("--actor PATH [HEIGHT CENTER_X FOOT_Y BRIGHTNESS]")
        defaults = [.55, .50 if total == 1 else (.29, .73)[i], .93,
                    .85 if speaker and i+1 != speaker else 1.0]
        vals = list(values[1:]) + defaults[len(values)-1:]
        h = numeric(vals[0], "HEIGHT", .01, 2)
        cx = numeric(vals[1], "CENTER_X", 0, 1)
        foot = numeric(vals[2], "FOOT_Y", 0, 1)
        brightness = numeric(vals[3], "BRIGHTNESS", 0, 2)
        result.append((values[0], h, cx, foot, brightness))
    return result


def place(dest, actor):
    path, h, cx, foot, brightness = actor
    im, _, _, has_alpha = load(path)
    bb = bbox(im)
    if not has_alpha or not bb:
        raise ValueError(f"Actor {path} is not a visible transparent image.")
    desired = round(dest.height*h)
    scale = desired / (bb[3] - bb[1])
    im = im.resize((max(1, round(im.width*scale)), max(1, round(im.height*scale))),
                   Image.Resampling.LANCZOS)
    bb = bbox(im)
    if not bb:
        raise ValueError(f"Actor {path} vanished during resampling.")
    if brightness != 1:
        a = im.getchannel("A")
        im = ImageEnhance.Brightness(im.convert("RGB")).enhance(brightness).convert("RGBA")
        im.putalpha(a)
    x = round(dest.width*cx - (bb[0]+bb[2])/2)
    y = round(dest.height*foot - bb[3])
    bounds = (x+bb[0], y+bb[1], x+bb[2], y+bb[3])
    clip = bounds[0] < 0 or bounds[1] < 0 or bounds[2] > dest.width or bounds[3] > dest.height
    # Pillow accepts negative offsets; clipping is a diagnostic, never a silent pass.
    dest.alpha_composite(im, (x, y))
    record = dict(path=path, height_fraction=h, center_x_fraction=cx,
                  foot_y_fraction=foot, brightness=brightness,
                  target_visible_height_px=desired, actual_visible_height_px=bb[3]-bb[1],
                  scale=scale, scaled_canvas=list(im.size), canvas_offset=[x,y],
                  visible_bounds_ltrb=bounds, out_of_bounds=clip)
    return record, binary_mask(im.getchannel("A")), (x, y)


def overlap(a, b, scene_size):
    ar, am, ap = a
    br, bm, bp = b
    aa, bb = ar["visible_bounds_ltrb"], br["visible_bounds_ltrb"]
    left, top = max(aa[0], bb[0], 0), max(aa[1], bb[1], 0)
    right, bottom = min(aa[2], bb[2], scene_size[0]), min(aa[3], bb[3], scene_size[1])
    # Report bbox overlap even when entirely outside the scene; meaningful mask
    # overlap counts only on-screen mutually visible pixels.
    bbox_overlap = (max(aa[0],bb[0]) < min(aa[2],bb[2])
                    and max(aa[1],bb[1]) < min(aa[3],bb[3]))
    count = 0
    if left < right and top < bottom:
        def cut(mask, pose):
            x,y = pose
            return mask.crop((left-x, top-y, right-x, bottom-y))
        count = ImageChops.multiply(cut(am,ap), cut(bm,bp)).histogram()[255]
    return dict(actors=[ar["path"],br["path"]], bbox_overlap=bbox_overlap,
                overlapping_visible_pixels_on_screen=count)


def command_compose(args):
    group = actors(args.actor, args.speaker)
    path = output_path(args.output, [args.background]+[a[0] for a in group], ".png")
    des = load(args.background)[0]
    placed = [place(des, actor) for actor in group]
    overlaps = [overlap(a,b,des.size) for a,b in combinations(placed,2)]
    warnings = []
    if des.width != des.height:
        warnings.append("Background is not square; vertical height is still computed from scene height.")
    if any(p[0]["out_of_bounds"] for p in placed):
        warnings.append("Visible actor bbox extends outside the scene; preview is clipped.")
    if any(o["bbox_overlap"] for o in overlaps):
        warnings.append("Actor bboxes overlap; check silhouette interaction and mask overlap.")
    write_new(path, png_bytes(des))
    emit(dict(output=str(path), background=args.background, scene_size=list(des.size),
              actors=[p[0] for p in placed], overlap=overlaps, warnings=warnings,
              note="Preview only; visual standing position, composition, and art approval need human review."))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(required=True, dest="command")
    p = sub.add_parser("inspect", help="Inspect and optionally compare decoded alpha to a reference.")
    p.add_argument("images", nargs="+")
    p.add_argument("--reference")
    p.set_defaults(fn=command_inspect)
    p = sub.add_parser("convert", help="Encode a new transparent PNG once using the adopted Q95 parameters.")
    p.add_argument("source")
    p.add_argument("--output", required=True)
    p.set_defaults(fn=command_convert)
    p = sub.add_parser("compare", help="Create native-pixel dark/light side-by-side PNG.")
    p.add_argument("images", nargs="+")
    p.add_argument("--output", required=True)
    p.set_defaults(fn=command_compare)
    p = sub.add_parser("compose", help="Make a one- or two-actor actual scene PNG.")
    p.add_argument("background")
    p.add_argument("--actor", nargs="+", action="append", required=True,
                   metavar="VALUE", help="PATH [HEIGHT CENTER_X FOOT_Y BRIGHTNESS]; repeat for a second actor.")
    p.add_argument("--speaker", type=int, choices=(1,2), help="Dim other actor to 0.85 unless explicitly overridden.")
    p.add_argument("--output", required=True)
    p.set_defaults(fn=command_compose)
    args = parser.parse_args()
    try:
        args.fn(args)
    except (ValueError, OSError) as exc:
        parser.exit(2, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
