#!/usr/bin/env python3
"""Take leftover white background and floor shadow off already-keyed pictures -- TODO 300 (weapon pictures).

    python tools/clean-art-halo.py <in dir of .webp> <out dir> [--light 140] [--band 4] [--skip name,name]

For a picture whose original render is gone (key-art.py needs it). The leftovers are light, neutral-grey pixels joined
to the transparent area, and light blobs shut in by the gun (a trigger guard):
  1. flood from the transparent area through pixels lighter than --light with no colour to speak of; the same for an
     enclosed near-white blob of 40 px or more;
     a darker shadow needs a lower --light (it must stay lighter than the gun's own edge);
  2. the --band px next to what went are un-mixed from white, so the soft rim goes dark or clear, not white;
  3. loose specks under --share of the picture go (--share 1 keeps the largest piece only).
A gun that is white itself must be named in --skip: this cannot tell it from the background.
Needs Pillow and numpy. Writes only to <out dir>.
"""
import argparse
import os

import numpy as np
from PIL import Image


def spread(m):
    g = m.copy()
    g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
    return g


def flood(seed, through):
    seen = seed & through
    while True:
        g = spread(seen) & through
        if (g == seen).all():
            return seen
        seen = g


def drop_specks(alpha, share):
    """Clear every loose piece smaller than `share` of the whole picture's solid area (1 = keep the largest only)."""
    left, pieces = alpha > 0, []
    total = left.sum()
    while left.any():
        y, x = np.argwhere(left)[0]
        s = np.zeros_like(left); s[y, x] = True
        piece = flood(s, left)
        pieces.append(piece); left &= ~piece
    if not pieces:
        return alpha
    most = max(p.sum() for p in pieces)
    for p in pieces:
        if p.sum() < most and p.sum() < share * total:
            alpha = np.where(p, 0, alpha)
    return alpha


def clean(img, light=140, band=4, bg=240.0, dark=70.0, share=0.004):
    a = np.asarray(img.convert('RGBA')).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3]
    lum, chroma = rgb.mean(-1), rgb.max(-1) - rgb.min(-1)
    clear = alpha < 10
    pale = (lum > light) & (chroma < 24) & ~clear
    gone = clear | (flood(clear | spread(clear), pale | clear) & pale)
    # Shut-in background: near-white blobs of 40 px or more, then their paler surroundings.
    white, left = (lum > 225) & (chroma < 14) & ~gone, None
    left = white.copy()
    while left.any():
        y, x = np.argwhere(left)[0]
        s = np.zeros_like(left); s[y, x] = True
        blob = flood(s, white)
        left &= ~blob
        if blob.sum() >= 40:
            gone |= flood(blob, pale)
    near = gone.copy()
    for _ in range(band):
        near = spread(near)
    rim = near & ~gone
    # observed = k*dark thing + (1-k)*white  =>  k from how light it is; only neutral pixels are touched.
    k = np.clip((bg - lum) / (bg - dark), 0, 1)
    use = rim & (chroma < 40) & (lum > dark)
    fg = np.clip((rgb - (1 - k[..., None]) * bg) / np.maximum(k[..., None], 0.15), 0, 255)
    rgb = np.where(use[..., None], fg, rgb)
    alpha = np.where(gone, 0, np.where(use, alpha * k, alpha))
    alpha[alpha < 12] = 0
    alpha = drop_specks(alpha, share)
    return Image.fromarray(np.dstack([rgb, alpha]).round().astype(np.uint8), 'RGBA')


def main():
    p = argparse.ArgumentParser()
    p.add_argument('src'); p.add_argument('dst')
    p.add_argument('--light', type=float, default=140)
    p.add_argument('--band', type=int, default=4)
    p.add_argument('--share', type=float, default=0.004)
    p.add_argument('--skip', default='')
    p.add_argument('--only', default='')
    args = p.parse_args()
    os.makedirs(args.dst, exist_ok=True)
    skip, only = (set(filter(None, v.split(','))) for v in (args.skip, args.only))
    for f in sorted(os.listdir(args.src)):
        name, ext = os.path.splitext(f)
        if ext != '.webp' or name in skip or (only and name not in only):
            continue
        clean(Image.open(os.path.join(args.src, f)), args.light, args.band, share=args.share).save(
            os.path.join(args.dst, f), 'WEBP', lossless=True)


if __name__ == '__main__':
    main()
