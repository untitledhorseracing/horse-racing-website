#!/usr/bin/env python3
"""Clay UI asset builder: turns raw clay art into 9-slice-ready PNGs.

  build_clay.py atlas  uiAtlas.png            [--names names.json] [--scale .5] [--out assets/ui]
  build_clay.py single window.png NAME        [--scale .4]          # one raised piece (slab, button)
  build_clay.py frame  window_Menus.png NAME  [--scale .4] [--slice l,t,r,b]   # window with recessed floor
  build_clay.py floor  window_Menus.png NAME  --patch x0,y0,x1,y1 [--scale .4] [--boost 1.6]

Needs: pip install pillow numpy scipy.  All art is expected to be grey; colour comes from CSS."""
import argparse, json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# atlas elements: name -> (kind, x, y) where (x, y) is any pixel inside the element.
# Elements not listed are still exported (auto-named ui-N), so new art is never lost.
DEFAULT_NAMES = {
    "btn-long": ("raised", 300, 90), "btn-square": ("raised", 690, 95),
    "pip": ("raised", 855, 95), "bar-v": ("raised", 960, 190),
    "btn-wide": ("raised", 450, 280), "btn-med": ("raised", 450, 455),
    "fade": ("fade", 280, 600), "checkmark": ("icon", 780, 650),
    "well-h": ("inset", 330, 705), "well-box": ("inset", 190, 890),
    "well-v": ("inset", 980, 700), "frame": ("frame", 412, 890),
}
RATIO = {"raised": .40, "inset": .30, "frame": .28, "fade": .30, "panel": .20, "icon": 0}

def load(p): return np.array(Image.open(p).convert("RGBA"))
def solid_of(a): return ndi.binary_opening(ndi.binary_fill_holes(a[..., 3] >= 200), iterations=2)
def strip_shadow(a, solid):
    a = a.copy(); a[..., 3] = np.where(ndi.binary_dilation(solid, iterations=1), a[..., 3], 0); return a
def bbox(m): ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def scaled(im, s): return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
def save(im, out, name):
    out.mkdir(parents=True, exist_ok=True); im.save(out / f"{name}.png", optimize=True); return im

def report(name, kind, im, slice_=None):
    s = slice_ if slice_ is not None else (0 if kind == "icon" else max(2, round(min(im.size) * RATIO[kind])))
    if kind == "icon": print(f"{name:12s}{kind:7s}{im.width:4d}x{im.height:<4d} icon (no slice)")
    else:
        w = round(s * .55) if kind != "frame" else round(s * .87)
        print(f"{name:12s}{kind:7s}{im.width:4d}x{im.height:<4d} --clay-slice:{s}{' fill' if kind not in ('frame',) else ''};  --clay-bw:~{w}px")
    return {"file": f"{name}.png", "w": im.width, "h": im.height, "kind": kind, "slice": s}

def cmd_atlas(a):
    out = Path(a.out); arr = load(a.atlas); al = arr[..., 3]
    names = json.loads(Path(a.names).read_text()) if a.names else DEFAULT_NAMES
    manifest, n = {}, 0
    solid, cnt = ndi.label(ndi.binary_closing(al >= 200, iterations=3))
    claimed = np.zeros(al.shape, bool)
    for i in range(1, cnt + 1): claimed |= ndi.binary_dilation(solid == i, iterations=40)
    faint, fcnt = ndi.label(ndi.binary_closing((al >= 18) & ~claimed, iterations=6))
    for L, cnt_, solid_pass in ((solid, cnt, True), (faint, fcnt, False)):
        for i in range(1, cnt_ + 1):
            m = L == i
            if m.sum() < 600: continue
            x0, y0, x1, y1 = bbox(m)
            hit = [k for k, (_, x, y) in names.items() if (m[y, x] if solid_pass else (x0 <= x < x1 and y0 <= y < y1))]
            name = hit[0] if hit else None
            kind = names[name][0] if name else ("raised" if solid_pass else "inset")
            if not name: n += 1; name = f"ui-{n}"
            keep = ndi.binary_dilation(m, iterations=2 if solid_pass else 8)
            c = arr.copy()
            if solid_pass: c[..., 3] = np.where(keep, c[..., 3], 0)       # remove baked shadow
            im = scaled(Image.fromarray(c).crop(bbox(keep)), a.scale); save(im, out, name)
            manifest[name] = report(name, kind, im)
    (out / "ui-manifest.json").write_text(json.dumps(manifest, indent=1))

def cmd_single(a):
    arr = load(a.image); s = solid_of(arr); arr = strip_shadow(arr, s)
    im = scaled(Image.fromarray(arr).crop(bbox(s)), a.scale); save(im, Path(a.out), a.name); report(a.name, "panel", im)

def cmd_frame(a):
    """Window with raised rim + recessed floor -> compact 9-slice (corners + blended edges + smooth floor)."""
    arr = load(a.image); s = solid_of(arr); src = strip_shadow(arr, s).astype(float)
    L, T, R, B = bbox(s); bw, bh = R - L, B - T
    sl, st, sr, sb = [int(v) for v in a.slice.split(",")] if a.slice else (round(.143 * bw), round(.17 * bh), round(.143 * bw), round(.17 * bh))
    E = 24; W, H = sl + E + sr, st + E + sb; out = np.zeros((H, W, 4))
    blk = lambda x0, y0, x1, y1: src[y0:y1, x0:x1]
    tx = np.linspace(0, 1, E)[None, :, None]; ty = np.linspace(0, 1, E)[:, None, None]
    out[:st, :sl] = blk(L, T, L + sl, T + st);            out[:st, sl + E:] = blk(R - sr, T, R, T + st)
    out[st + E:, :sl] = blk(L, B - sb, L + sl, B);        out[st + E:, sl + E:] = blk(R - sr, B - sb, R, B)
    # edges: cross-fade so each end continues its own corner (hides the baked-in lighting gradient)
    out[:st, sl:sl + E] = (1 - tx) * blk(L + sl, T, L + sl + E, T + st) + tx * blk(R - sr - E, T, R - sr, T + st)
    out[st + E:, sl:sl + E] = (1 - tx) * blk(L + sl, B - sb, L + sl + E, B) + tx * blk(R - sr - E, B - sb, R - sr, B)
    out[st:st + E, :sl] = (1 - ty) * blk(L, T + st, L + sl, T + st + E) + ty * blk(L, B - sb - E, L + sl, B - sb)
    out[st:st + E, sl + E:] = (1 - ty) * blk(R - sr, T + st, R, T + st + E) + ty * blk(R - sr, B - sb - E, R, B - sb)
    fl = lambda x, y: src[y:y + 20, x:x + 20, :3].reshape(-1, 3).mean(0)
    c00, c10, c01, c11 = fl(L + sl, T + st), fl(R - sr - 20, T + st), fl(L + sl, B - sb - 20), fl(R - sr - 20, B - sb - 20)
    u = np.linspace(0, 1, E)[None, :, None]; v = np.linspace(0, 1, E)[:, None, None]
    cen = (1 - v) * ((1 - u) * c00 + u * c10) + v * ((1 - u) * c01 + u * c11)
    out[st:st + E, sl:sl + E, :3] = cen; out[st:st + E, sl:sl + E, 3] = 255
    im = scaled(Image.fromarray(out.clip(0, 255).astype("uint8")), a.scale); save(im, Path(a.out), a.name)
    t, r, b, l = [round(x * a.scale) for x in (st, sr, sb, sl)]
    print(f"{a.name}: {im.width}x{im.height}  --clay-slice: {t} {r} {b} {l}  (no 'fill'; pair with a floor tile)")

def cmd_floor(a):
    """Seamless, lighting-flattened grain tile from a clean patch of the recessed floor."""
    g = np.array(Image.open(a.image).convert("L")).astype(float)
    x0, y0, x1, y1 = [int(v) for v in a.patch.split(",")]; p = g[y0:y1, x0:x1]; h, w = p.shape
    low = ndi.gaussian_filter(p, 20, mode="reflect"); r = np.clip(p.mean() + (p - low) * a.boost, 0, 255)
    W = (np.sin(np.linspace(0, np.pi, h)) ** 2)[:, None] * (np.sin(np.linspace(0, np.pi, w)) ** 2)[None, :]
    t = r * W + np.roll(r, (h // 2, w // 2), (0, 1)) * (1 - W); t += r.mean() - t.mean()   # seamless cross-fade
    im = Image.fromarray(np.clip(t, 0, 255).astype("uint8"), "L").convert("RGB")
    im = scaled(im, a.scale); save(im, Path(a.out), a.name); print(f"{a.name}: {im.width}x{im.height} seamless tile")

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    def add(n, fn, name=True, scale=.4, **kw):
        p = sp.add_parser(n); p.add_argument("image" if n != "atlas" else "atlas")
        if name: p.add_argument("name")
        p.add_argument("--scale", type=float, default=scale); p.add_argument("--out", default="assets/ui"); p.set_defaults(fn=fn); return p
    p = add("atlas", cmd_atlas, name=False, scale=.5); p.add_argument("--names")
    add("single", cmd_single)
    p = add("frame", cmd_frame); p.add_argument("--slice")
    p = add("floor", cmd_floor); p.add_argument("--patch", required=True); p.add_argument("--boost", type=float, default=1.6)
    a = ap.parse_args(); a.fn(a)
main()
