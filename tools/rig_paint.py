#!/usr/bin/env python3
"""The painter for the minibosses' pieces (phase 21, decision 0.39): each is a puppet of many flat pieces, as the Warden
is, and every piece is made here by rule. A piece is a few solid shapes (balls, limbs, slabs) given a height; the height
is lit from above and in front and cut into the palette's bands; stone is broken into facets, wood gets its grain, cloth
its folds, rope its twist. Then an ink line round it, and moss, lime and cracks on top.
Used by tools/<name>-parts.py. Image y runs down; he faces right."""
import math, random
import numpy as np
from PIL import Image
H = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
INK = H('#181425')
RAMPS = {k: [H(c) for c in v.split()] for k, v in dict(
    stone='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', far='#181425 #262b44 #3a4466 #3a4466 #5a6988',
    wood='#3e2731 #3e2731 #733e39 #b86f50 #e4a672', farwood='#181425 #3e2731 #3e2731 #733e39 #733e39',
    sack='#181425 #3e2731 #733e39 #733e39 #b86f50', iron='#181425 #262b44 #3a4466 #5a6988 #8b9bb4',
    rope='#3e2731 #733e39 #b86f50 #e4a672 #ead4aa', moss='#193c3e #265c42 #265c42 #3e8948 #63c74d',
    dark='#181425 #181425 #181425 #262b44 #262b44', bronze='#3e2731 #733e39 #be4a2f #d77643 #feae34',
    root='#181425 #3e2731 #3e2731 #733e39 #b86f50').items()}
LIGHT = np.array([0.30, -0.78, 0.55]); LIGHT = LIGHT / np.linalg.norm(LIGHT)

class Piece:
    def __init__(s, w, h, seed=1):
        s.w, s.h, s.R = w, h, random.Random(seed); s.X, s.Y = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5)
        s.z = np.full((h, w), -1.0); s.id = np.full((h, w), -1); s.mat = np.zeros((h, w), int); s.mats = []; s.n = 0; s.post = []
    def _add(s, inside, z, mat, lift):
        if mat not in s.mats: s.mats.append(mat)
        z = np.where(inside, z + lift, -1.0); m = inside & (z > s.z); s.z[m] = z[m]; s.id[m] = s.n; s.mat[m] = s.mats.index(mat); s.n += 1; return s
    def ball(s, cx, cy, rx, ry=None, mat='stone', rot=0, lift=0, flat=1.0):
        ry = ry or rx; a = math.radians(rot); u = (s.X - cx) * math.cos(a) + (s.Y - cy) * math.sin(a); v = -(s.X - cx) * math.sin(a) + (s.Y - cy) * math.cos(a)
        d = (u / rx) ** 2 + (v / ry) ** 2; return s._add(d < 1, min(rx, ry) * flat * np.sqrt(np.clip(1 - d, 0, 1)), mat, lift)
    def limb(s, a, ra, b, rb, mat='stone', lift=0, flat=1.0):
        dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy or 1; t = np.clip(((s.X - a[0]) * dx + (s.Y - a[1]) * dy) / L, 0, 1)
        r = ra + (rb - ra) * t; d = np.hypot(s.X - a[0] - dx * t, s.Y - a[1] - dy * t) / r; return s._add(d < 1, r * flat * np.sqrt(np.clip(1 - d * d, 0, 1)), mat, lift)
    def slab(s, pts, bevel=5, mat='stone', lift=0):
        n = np.zeros((s.h, s.w), bool); D = np.full((s.h, s.w), 1e9)
        for i in range(len(pts)):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
            if y0 != y1: n ^= ((y0 > s.Y) != (y1 > s.Y)) & (s.X < x0 + (s.Y - y0) * (x1 - x0) / (y1 - y0))
            dx, dy = x1 - x0, y1 - y0; t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / (dx * dx + dy * dy), 0, 1); D = np.minimum(D, np.hypot(s.X - x0 - dx * t, s.Y - y0 - dy * t))
        k = np.clip(D / bevel, 0, 1); return s._add(n, bevel * np.sqrt(1 - (1 - k) ** 2), mat, lift)
    def cut(s, pts):   # a hole, or a ragged end
        n = np.zeros((s.h, s.w), bool)
        for i in range(len(pts)):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
            if y0 != y1: n ^= ((y0 > s.Y) != (y1 > s.Y)) & (s.X < x0 + (s.Y - y0) * (x1 - x0) / (y1 - y0))
        s.z[n] = -1; s.id[n] = -1; return s
    def do(s, f): s.post.append(f); return s        # after the paint: f(px, inside)
    def paint(s, ramp=None, facet=9, rough=0.42, grain=0, bias=0.0, outline=True, crease=True):
        ramp = ramp or {}; w, h = s.w, s.h; M = s.id >= 0; R = s.R
        z = np.where(M, s.z, 0); gy, gx = np.gradient(z); nx, ny, nz = -gx, -gy, np.full_like(z, 0.9)
        cells = None
        if facet:
            pts = [(gx0 + R.uniform(-.45, .45) * facet, gy0 + R.uniform(-.45, .45) * facet * .8) for gy0 in np.arange(0, h + facet, facet * .8) for gx0 in np.arange(0, w + facet, facet)]
            P = np.array(pts); d = (s.X[..., None] - P[:, 0]) ** 2 + ((s.Y[..., None] - P[:, 1]) * 1.15) ** 2; cells = d.argmin(-1)
            tilt = np.array([(R.uniform(-1, 1) * rough, R.uniform(-1, 1) * rough) for _ in pts]); stone = np.isin(s.mat, [i for i, m in enumerate(s.mats) if m in ('stone', 'far')])
            nx = nx + np.where(stone, tilt[cells, 0], 0); ny = ny + np.where(stone, tilt[cells, 1], 0)
        L = np.sqrt(nx * nx + ny * ny + nz * nz); sh = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / L
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); px = im.load()
        ins = lambda x, y: 0 <= x < w and 0 <= y < h and bool(M[y, x]); lev = np.zeros((h, w), int)
        for y in range(h):
            for x in range(w):
                if not M[y, x]: continue
                mat = s.mats[s.mat[y, x]]; rp = RAMPS[ramp.get(mat, mat)]; v = sh[y, x] + bias
                k = 0 if v < 0.02 else 1 if v < 0.34 else 2 if v < 0.66 else 3 if v < 0.9 else 4
                if cells is not None and mat in ('stone', 'far'):   # the edge between two facets: a crack on one side, a lit lip on the other
                    c = cells[y, x]; e = (ins(x, y - 1) and cells[y - 1, x] != c) or (ins(x - 1, y) and cells[y, x - 1] != c)
                    if e and (c * 7919 % 5) < 3: k = max(0, k - 1)
                    elif ins(x, y + 1) and cells[y + 1, x] != c and (c * 31 % 5) < 2: k = min(4, k + 1)
                if mat in ('wood', 'farwood') and grain:
                    g = math.sin((y if grain == 1 else x) * 2.1 + math.sin((x if grain == 1 else y) * 0.13) * 1.6)
                    if g > 0.86: k = max(0, k - 1)
                if mat == 'sack':
                    g = math.sin(x * 0.8 + y * 0.16 + math.sin(y * 0.2) * 1.2)
                    k = max(0, k - 1) if g > 0.6 else min(4, k + 1) if g < -0.85 and k > 1 else k
                if mat == 'rope': k = max(0, k - 2) if (x + y) % 4 == 0 else k
                if crease:   # where one mass goes behind another
                    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                        X, Y = x + a, y + b
                        if ins(X, Y) and s.id[Y, X] != s.id[y, x] and s.z[Y, X] > s.z[y, x] + 1.2: k = 0; break
                lev[y, x] = k; c = rp[k]
                if outline and not (ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1)): c = INK
                px[x, y] = c + (255,)
        inside = lambda x, y: ins(x, y) and ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1)
        for f in s.post: f(px, inside)
        return im

# ---- what goes on top
def moss(R, amount=0.6, deep=4, drip=0.2, x0=-1, x1=999):   # on what faces up
    c = [H(k) for k in ('#63c74d', '#3e8948', '#265c42')]; ph = R.uniform(0, 9)
    def f(px, inside, w=[0]):
        for x in range(max(0, x0), 400):
            if x > x1: break
            y = next((y for y in range(400) if _in(inside, x, y)), None)
            if y is None: continue
            n = math.sin(x * .37 + ph) + math.sin(x * .17 + ph * 2)
            if n > 1.3 - amount * 2:
                d = 1 + int((n + 2) / 4 * deep) + R.randint(0, 1)
                for k in range(d):
                    if _in(inside, x, y + k): px[x, y + k] = c[min(2, k * 3 // max(1, d))] + (255,)
                if R.random() < drip:
                    for k in range(d, d + R.randint(2, 7)):
                        if _in(inside, x, y + k): px[x, y + k] = c[2] + (255,)
    return f
def _in(inside, x, y):
    try: return inside(x, y)
    except IndexError: return False
def dots(pts, col):
    def f(px, inside):
        for x, y in pts:
            if _in(inside, x, y): px[x, y] = H(col) + (255,)
    return f
def crack(R, x, y, n, dx, dy, col='#262b44', lip='#8b9bb4'):
    def f(px, inside, x=x, y=y):
        for _ in range(n):
            if _in(inside, int(x), int(y)):
                px[int(x), int(y)] = H(col) + (255,)
                if lip and _in(inside, int(x) + 1, int(y)) and R.random() < .6: px[int(x) + 1, int(y)] = H(lip) + (255,)
            x += dx + R.uniform(-.7, .7); y += dy + R.uniform(-.7, .7)
    return f
def lime(R, xs, col=('#ead4aa', '#c0cbdc')):   # pale drips where water has run down him for years
    def f(px, inside):
        for x in xs:
            y = next((y for y in range(400) if _in(inside, x, y)), None)
            if y is None: continue
            for k in range(R.randint(4, 12)):
                if _in(inside, x, y + k): px[x, y + k] = H(col[k > 3]) + (255,)
    return f
