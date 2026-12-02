#!/usr/bin/env python3
"""Slice a UI atlas into 9-slice-ready PNGs + manifest.
usage: build_ui_atlas.py uiAtlas.png [extra.png:name ...] [--out assets] [--scale 0.5]
New atlas elements are found automatically (named ui-N unless listed in NAMES)."""
import sys, json, argparse
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# name by (centre x, centre y) region; kind decides slice ratio / styling
NAMES = {  # name: (kind, x, y) any point inside the element in the atlas
    "btn-long":(  "raised", 300,  90), "btn-square":("raised", 690,  95),
    "pip":     ("raised", 855,  95), "bar-v":     ("raised", 960, 190),
    "btn-wide":("raised", 450, 280), "btn-med":   ("raised", 450, 455),
    "fade":    ("fade",   280, 600), "checkmark": ("icon",   780, 650),
    "well-h":  ("inset",  330, 705), "well-box":  ("inset",  190, 890),
    "well-v":  ("inset",  980, 700), "frame":     ("frame",  660, 890),
}
RATIO = {"raised": .40, "inset": .30, "frame": .28, "fade": .30, "panel": .20}

def trim(img, mask, pad=0):
    ys, xs = np.where(mask)
    box = (xs.min()-pad, ys.min()-pad, xs.max()+1+pad, ys.max()+1+pad)
    return img.crop(box)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("atlas"); ap.add_argument("extra", nargs="*")
    ap.add_argument("--out", default="assets"); ap.add_argument("--scale", type=float, default=.5)
    a = ap.parse_args()
    out = Path(a.out) / "ui"; out.mkdir(parents=True, exist_ok=True)
    manifest, n = {}, 0

    def emit(name, kind, im):
        nonlocal n
        w, h = im.size
        s = 0 if kind == "icon" else max(2, round(min(w, h) * RATIO[kind]))
        im.save(out / f"{name}.png", optimize=True)
        manifest[name] = {"file": f"{name}.png", "w": w, "h": h, "kind": kind,
                          "slice": [] if kind == "icon" else [s, s, s, s]}

    img = Image.open(a.atlas).convert("RGBA"); arr = np.array(img); al = arr[..., 3]
    s = a.scale
    def scaled(im): return im.resize((max(1, round(im.width*s)), max(1, round(im.height*s))), Image.LANCZOS)

    claimed = np.zeros(al.shape, bool)
    # pass 1: solid (raised / frame / icon) objects, baked shadow removed
    solid = ndi.binary_closing(al >= 200, iterations=3)
    lab, cnt = ndi.label(solid)
    # pass 2: faint objects (insets / fade) with the solid ones masked out
    for i in range(1, cnt + 1):
        claimed |= ndi.binary_dilation(lab == i, iterations=40)
    faint, fcnt = ndi.label(ndi.binary_closing((al >= 18) & ~claimed, iterations=6))
    comps = [(lab, i) for i in range(1, cnt+1)] + [(faint, i) for i in range(1, fcnt+1)]
    for L, i in comps:
        m = L == i
        if m.sum() < 600: continue
        ys, xs = np.where(m)
        hit = [k for k, (kind, x, y) in NAMES.items() if m[y, x] or (L is faint and
               xs.min() <= x <= xs.max() and ys.min() <= y <= ys.max())]
        # prefer exact point-in-mask match for solid; bbox containment for faint
        name = hit[0] if hit else None
        kind = NAMES[name][0] if name else ("raised" if L is lab else "inset")
        if not name: n += 1; name = f"ui-{n}"
        keep = ndi.binary_dilation(m, iterations=2) if L is lab else ndi.binary_dilation(m, iterations=8)
        crop = arr.copy()
        if L is lab: crop[..., 3] = np.where(keep, crop[..., 3], 0)   # strip baked shadow
        emit(name, kind, scaled(trim(Image.fromarray(crop), keep)))

    for e in a.extra:   # extra single-slab images, e.g. windowHSmallVMed.png:panel-med
        path, _, name = e.partition(":")
        im = Image.open(path).convert("RGBA"); ar = np.array(im)
        solid = ndi.binary_fill_holes(ar[..., 3] >= 235)
        ar[..., 3] = np.where(ndi.binary_dilation(solid, iterations=2), ar[..., 3], 0)
        emit(name or Path(path).stem, "panel", scaled(trim(Image.fromarray(ar), solid)))

    # slices are stored in OUTPUT pixels; image sizes are output pixels too
    (Path(a.out) / "ui-manifest.json").write_text(json.dumps(manifest, indent=1))
    (Path(a.out) / "ui-manifest.js").write_text("window.UI9_MANIFEST=" + json.dumps(manifest) + ";")
    for k, v in sorted(manifest.items()): print(f"{k:11s}{v['kind']:7s}{v['w']:4d}x{v['h']:<4d}slice {v['slice'][:1]}")

main()
