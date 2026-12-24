#!/usr/bin/env python3
"""The Roped's bodies, in pieces (phase 21): three climbers on one rope, rimed over. Run: python3 tools/roped-parts.py
[folder]. The rig that puts them together, and the rope, is src/side/roped-rig.js. All hang straight down or stand
upright, as the rig turns them; they face right.
  0 the Lead: long and thin, slit goggles of bone over a face of ice, an ice axe
  1 the Middle: broad and low, and on his back a pack taller than he is
  2 the Last: bent double, a fin of ice grown out of his back, his face gone in it; he has the iron stake"""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    ice='#124e89 #5a6988 #8b9bb4 #c0cbdc #ffffff', icedk='#181425 #124e89 #3a4466 #5a6988 #8b9bb4', deep='#181425 #124e89 #124e89 #0099db #2ce8f5',
    coat0='#181425 #3e2731 #733e39 #be4a2f #d77643', fcoat0='#181425 #181425 #3e2731 #3e2731 #733e39',
    coat1='#181425 #193c3e #265c42 #265c42 #3e8948', fcoat1='#181425 #181425 #193c3e #193c3e #265c42',
    coat2='#181425 #262b44 #124e89 #124e89 #0099db', fcoat2='#181425 #181425 #262b44 #262b44 #124e89',
    fur='#3e2731 #733e39 #b86f50 #ead4aa #ffffff', ffur='#181425 #3e2731 #733e39 #b86f50 #b86f50', bone='#733e39 #b86f50 #e4a672 #ead4aa #ffffff',
    leather='#181425 #3e2731 #733e39 #b86f50 #b86f50', fleather='#181425 #181425 #3e2731 #3e2731 #733e39', canvas='#3e2731 #733e39 #b86f50 #e4a672 #ead4aa', steel='#262b44 #3a4466 #5a6988 #8b9bb4 #ffffff', fsteel='#181425 #262b44 #3a4466 #3a4466 #5a6988').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'roped')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
FAR = dict(coat0='fcoat0', coat1='fcoat1', coat2='fcoat2', fur='ffur', leather='fleather', steel='fsteel', stone='icedk', bone='ffur', rope='wood')
NEAR = dict(stone='ice')
def rime(R, amount=.6, deep=4, drip=.25, far=False, long=6):   # frost on what faces up, thickest in the hollows, and run down from there
    c = [H(k) for k in (('#8b9bb4', '#5a6988', '#3a4466') if far else ('#ffffff', '#c0cbdc', '#8b9bb4'))]; ph = R.uniform(0, 9)
    def f(px, inside):
        for x in range(200):
            y = next((y for y in range(200) if _in(inside, x, y)), None)
            if y is None: continue
            n = math.sin(x * .55 + ph) + math.sin(x * .23 + ph * 2)
            if n > 1.3 - amount * 2.4:
                d = 1 + int((n + 2) / 4 * deep) + R.randint(0, 1)
                if R.random() < drip: d += R.randint(2, long)
                for k in range(d):
                    if _in(inside, x, y + k): px[x, y + k] = c[min(2, k * 3 // max(1, d))] + (255,)
    return f
def _in(inside, x, y):
    try: return inside(x, y)
    except IndexError: return False
def flecks(R, n, w, h, cols=('#c0cbdc', '#8b9bb4')):
    def f(px, inside):
        for _ in range(n):
            x, y = R.randrange(w), R.randrange(h)
            if _in(inside, x, y):
                px[x, y] = H(R.choice(cols)) + (255,)
                if _in(inside, x + 1, y) and R.random() < .5: px[x + 1, y] = H(cols[-1]) + (255,)
    return f
def folds(R, w, h, n, sl=.35, top=.25):   # where cloth has creased and frozen so: a dark line, a lit one before it
    L = [(R.uniform(0, w), R.uniform(top * h, h), R.randint(5, max(6, h // 2)), R.uniform(-sl, sl)) for _ in range(n)]
    def f(px, inside):
        for x, y, k, s in L:
            for i in range(k):
                a, b = int(x + s * i), int(y - i)
                if _in(inside, a, b):
                    c = px[a, b][:3]
                    for r in RAMPS.values():
                        if c in r[1:]:
                            px[a, b] = r[max(0, r.index(c) - 1)] + (255,)
                            if _in(inside, a - 1, b) and px[a - 1, b][:3] in r[:4]: px[a - 1, b] = r[r.index(px[a - 1, b][:3]) + 1] + (255,)
                            break
    return f
def glint(pts, col='#ffffff'): return dots(pts, col)
def both(name, make, seed=1, amt=.5, deep=3, drip=.2, **k):   # near, and far (darker, its frost dull)
    k.setdefault('facet', 0); p = make(); out(name, p.do(rime(random.Random(seed), amt, deep, drip)).do(flecks(random.Random(seed + 5), p.w * p.h // 60, p.w, p.h)).paint(ramp=NEAR, **k))
    out(name + '_far', make().do(rime(random.Random(seed), amt, deep, drip, True)).paint(ramp=FAR, **k))
def one(name, make, seed=1, amt=.5, deep=3, drip=.2, fl=60, **k):
    k.setdefault('facet', 0); p = make(); p.do(rime(random.Random(seed), amt, deep, drip))
    if fl: p.do(flecks(random.Random(seed + 5), p.w * p.h // fl, p.w, p.h))
    out(name, p.paint(ramp=NEAR, **k))
def ice(name, w, h, shapes, seed, facet=6, rough=.9, light=()):   # solid ice: facets, a blue deep in it, hard lights
    p = Piece(w, h, seed)
    for s in shapes: getattr(p, s[0])(*s[1:-1], **s[-1])
    def deep(px, ins, R=random.Random(seed)):
        for _ in range(w * h // 70):
            x, y = R.randrange(w), R.randrange(h)
            for k in range(R.randint(2, 5)):
                if _in(ins, x + k // 2, y + k): px[x + k // 2, y + k] = H(R.choice(('#0099db', '#8b9bb4', '#2ce8f5'))) + (255,)
    out(name, p.do(deep).do(dots(light, '#ffffff')).paint(ramp=NEAR, facet=facet, rough=rough))

# ---- the legs. Bound in strips to the knee, a boot with a frame of iron teeth strapped under it
def thigh(k, w, h, r): return lambda: Piece(w, h, 10 + k).limb((w / 2, r), r, (w / 2, h - r), r * .8, f'coat{k}')
def shin(k, w, h, r): return lambda: Piece(w, h, 20 + k).limb((w / 2, r), r, (w / 2, h - r), r * .82, 'fur').slab([(0, h * .3), (w, h * .22), (w, h * .36), (0, h * .44)], 2, 'leather', lift=2).slab([(0, h * .62), (w, h * .54), (w, h * .68), (0, h * .76)], 2, 'leather', lift=2)
def boot(k, w, h):
    return lambda: Piece(w, h, 30 + k).slab([(2, 0), (w * .52, 0), (w * .6, h * .34), (w - 3, h * .44), (w - 1, h - 4), (1, h - 4)], 4, 'leather').slab([(0, h - 5), (w, h - 5), (w, h - 3), (0, h - 3)], 1.4, 'steel', lift=4) \
        .slab([(1, h - 3), (4, h - 3), (2, h)], 1, 'steel', lift=3).slab([(w * .34, h - 3), (w * .34 + 3, h - 3), (w * .34 + 1, h)], 1, 'steel', lift=3).slab([(w * .64, h - 3), (w * .64 + 3, h - 3), (w * .64 + 1, h)], 1, 'steel', lift=3).slab([(w - 4, h - 4), (w, h - 3), (w, h)], 1, 'steel', lift=3).slab([(w * .1, h * .3), (w * .56, h * .26), (w * .58, h * .4), (w * .1, h * .46)], 2, 'steel', lift=3)
for k, (tw, th, tr, sw, sh, sr, bw, bh) in enumerate(((11, 25, 4.8, 10, 25, 4.2, 19, 12), (15, 24, 7, 13, 22, 6, 21, 13), (13, 25, 6, 11, 24, 5, 19, 12))):
    both(f'thigh{k}', thigh(k, tw, th, tr), 40 + k, .5); both(f'shin{k}', shin(k, sw, sh, sr), 44 + k, .3); both(f'boot{k}', boot(k, bw, bh), 48 + k, .75, 2, .1)
# ---- the arms: a sleeve in two, a cuff of fur, a mitt with its thumb apart
for k, (w, h, r, fh) in enumerate(((10, 24, 4.4, 26), (14, 23, 6.4, 23), (12, 26, 5.4, 27))):
    both(f'uparm{k}', lambda: Piece(w, h, 50 + k).ball(w / 2, r + .5, r + .4, r, f'coat{k}').limb((w / 2, r), r * .95, (w / 2, h - r), r * .75, f'coat{k}'), 60 + k, .8, 4, .3)
    both(f'forearm{k}', lambda: Piece(w, fh, 54 + k).limb((w / 2, r), r * .8, (w / 2, fh - 6), r * .72, f'coat{k}').slab([(0, fh - 8), (w, fh - 8), (w, fh - 1), (0, fh - 1)], 3, 'fur', lift=2), 64 + k, .5, 3)
    both(f'mitt{k}', lambda: Piece(w + 1, w + 2, 58 + k).ball((w + 1) / 2, w * .52, w * .45, w * .52, 'leather').limb((w * .6, w * .4), 1.9, (w * .95, w * .62), 1.5, 'leather', lift=3), 68 + k, .5, 2)
# ---- the Lead: a long coat, belted high; a hood with a peak the wind has pulled out and frozen
one('coat0', lambda: Piece(22, 34, 70).slab([(6, 0), (15, 0), (19, 7), (19, 20), (17, 33), (4, 33), (3, 18), (2, 7)], 7, 'coat0').slab([(12, 2), (15, 2), (16, 33), (12, 33)], 2, 'fur', lift=3).do(folds(random.Random(7), 22, 34, 7)), 70, .7, 4, .3)
one('hood0', lambda: Piece(31, 27, 71).ball(17, 13, 10, 11.5, 'coat0').slab([(16, 2), (8, 4), (0, 1), (5, 9), (10, 14)], 4, 'coat0', lift=1).slab([(20, 3), (27, 6), (29, 14), (26, 22), (19, 25), (22, 14)], 4, 'fur', lift=4), 71, .9, 5, .3)
KEY = dict(k=INK, w=H('#ffffff'), c=H('#c0cbdc'), g=H('#8b9bb4'), s=H('#5a6988'), b=H('#124e89'), B=H('#0099db'), d=H('#262b44'))
def drawn(name, rows):
    im = Image.new('RGBA', (max(map(len, rows)), len(rows)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.': q[x, y] = KEY[ch] + (255,)
    out(name, im)
drawn('face0', ['..kkkkkkkk....', '.kgwwwccccck..', '.kgcwccccccck.', 'kggccccccccck.', 'kggccccccccck.', 'kgsccgkkcckkk.', 'kgsccgbbccbbck', 'kggcccccccwcck', 'kggcccccccccgk', '.kgcccBccccgkk', '.kggccBcccgkk.', '.ksggcccccck..'])
drawn('jaw0', ['.ksbbbbbbbk..', '.ksgkbbbbkk..', '..kggcccccck.', '..ksgcccwcgk.', '...ksggccgk..', '....kkkkkk...'])
def goggles(px, ins):
    for x in range(7, 14): px[x, 4] = INK + (255,)
one('goggles', lambda: Piece(16, 9, 73).slab([(1, 2), (6, 0), (14, 0), (15, 4), (13, 8), (6, 8), (1, 6)], 3, 'bone').do(goggles), 73, .3, 1, 0, 0)
out('strap', Piece(12, 5, 74).slab([(0, 1), (12, 0), (12, 3), (0, 4)], 2, 'leather').paint(facet=0))
ice('beard0', 13, 15, [('slab', [(0, 0), (12, 0), (12, 5), (10, 9), (9, 5), (7, 14), (5, 7), (3, 11), (2, 5), (0, 6)], 2.4, 'stone', {})], 75, 4)
# ---- the Middle: a barrel of furs, a low hood, small lights far back in it, and a beard of ice to his belt
one('coat1', lambda: Piece(36, 33, 80).ball(18, 17, 16.5, 16, 'coat1').slab([(6, 21), (31, 21), (33, 32), (4, 32)], 5, 'fur', lift=1).slab([(17, 3), (22, 3), (25, 23), (20, 23)], 2.4, 'leather', lift=8).do(folds(random.Random(8), 36, 33, 11)), 80, .8, 5, .3)
one('hood1', lambda: Piece(28, 24, 81).ball(12, 12, 11, 11, 'coat1').slab([(12, 1), (21, 2), (26, 8), (26, 17), (20, 23), (13, 22), (17, 12)], 5, 'fur', lift=4), 81, .95, 5, .35)
def deephood(px, ins):
    for x in range(14):
        for y in range(16):
            if ((x - 7) / 6.2) ** 2 + ((y - 7.5) / 7.4) ** 2 < 1: px[x, y] = INK + (255,)
im = Image.new('RGBA', (14, 16), (0, 0, 0, 0)); deephood(im.load(), None); out('dark1', im)
ice('beard1', 21, 27, [('slab', [(1, 0), (18, 0), (20, 7), (18, 14), (16, 9), (14, 21), (12, 13), (10, 26), (8, 14), (6, 20), (4, 10), (2, 14), (0, 6)], 3.4, 'stone', {})], 82, 5)
ice('brow1', 15, 6, [('slab', [(0, 1), (9, 0), (15, 3), (13, 6), (2, 5)], 2.4, 'stone', {})], 83, 4)
# the pack, piece by piece: a frame, the sack, a flap, a bedroll across the top, a pan, a pair of boots, a coil, a lamp
one('sack', lambda: Piece(33, 45, 84).slab([(4, 2), (27, 0), (32, 9), (32, 40), (25, 44), (6, 44), (0, 36), (1, 11)], 9, 'canvas').slab([(3, 28), (24, 28), (23, 40), (5, 40)], 4, 'canvas', lift=3).slab([(9, 0), (12, 0), (12, 44), (9, 44)], 2, 'leather', lift=5).slab([(22, 0), (25, 0), (25, 44), (22, 44)], 2, 'leather', lift=5).do(folds(random.Random(6), 33, 45, 14, .8)), 84, .6, 4, .3)
one('flap', lambda: Piece(35, 15, 85).slab([(3, 0), (30, 0), (34, 7), (30, 13), (24, 11), (17, 14), (9, 11), (2, 13), (0, 6)], 4, 'leather'), 85, .9, 5, .4)
one('roll', lambda: Piece(41, 14, 86).limb((7, 7), 6.4, (34, 7), 6.4, 'coat2').slab([(11, 0), (14, 0), (14, 14), (11, 14)], 2, 'leather', lift=3).slab([(27, 0), (30, 0), (30, 14), (27, 14)], 2, 'leather', lift=3).ball(35, 7, 5, 5.6, 'coat2', lift=3).ball(35, 7, 2.6, 3, 'dark', lift=6), 86, .9, 4, .4)
one('pan', lambda: Piece(17, 24, 87).limb((8.5, 1), 1.6, (8.5, 10), 1.6, 'steel').ball(8.5, 15.5, 8, 8, 'steel').ball(8.5, 15.5, 5.4, 5.4, 'dark', lift=3), 87, .4, 2, .2)
one('spare', lambda: Piece(15, 19, 88).limb((8, 0), .9, (6, 6), .9, 'rope').slab([(2, 5), (9, 5), (10, 11), (14, 13), (14, 18), (1, 18)], 3.4, 'leather', lift=1), 88, .5, 2)
def coil():
    im = Image.new('RGBA', (23, 27), (0, 0, 0, 0)); q = im.load(); rp = RAMPS['rope']
    for x in range(23):
        for y in range(27):
            d = math.hypot((x - 11) / 10.6, (y - 13) / 12.8)
            if .5 < d < 1:
                r = (d - .5) / .5 * 4; k = r % 1; c = INK if d > .955 or d < .54 or k < .2 else rp[max(0, min(4, int(1.6 + (1 - y / 27) * 2.4 + (.8 if .4 < k < .7 else 0) - (1.2 if (x + y) % 4 == 0 else 0))))]; q[x, y] = c + (255,)
    for x in range(23):
        y = next((y for y in range(27) if q[x, y][3]), None)
        if y is not None and x % 5 != 1:
            for k in range(1, 3 + (x * 7 % 3)): q[x, y + k] = H('#ffffff' if k < 3 else '#c0cbdc') + (255,)
    return im
out('coil', coil())
one('lamp', lambda: Piece(12, 19, 89).limb((6, 0), .9, (6, 4), .9, 'steel').slab([(2, 4), (10, 4), (11, 7), (1, 7)], 2, 'steel').slab([(2, 7), (10, 7), (10, 15), (2, 15)], 2, 'dark').slab([(1, 15), (11, 15), (10, 18), (2, 18)], 2, 'steel').do(dots([(5, 11), (6, 11), (5, 12), (6, 12), (5, 10), (6, 13)], '#0099db')), 89, .8, 2, .3)
one('poles', lambda: Piece(9, 60, 90).slab([(1, 2), (4, 0), (4, 60), (1, 60)], 1.6, 'wood').slab([(5, 6), (8, 5), (8, 60), (5, 60)], 1.6, 'wood').slab([(0, 30), (9, 30), (9, 35), (0, 35)], 2, 'rope', lift=2), 90, .6, 3, 0, 0, grain=2)
# ---- the Last: a coat half swallowed. Out of his back the ice has grown a fin, three plates and their spines
one('coat2', lambda: Piece(26, 33, 100).slab([(7, 0), (18, 0), (24, 8), (24, 22), (21, 32), (4, 32), (2, 20), (2, 8)], 8, 'coat2').slab([(2, 24), (24, 24), (22, 32), (4, 32)], 3, 'fur', lift=2).do(folds(random.Random(9), 26, 33, 8)), 100, .7, 5, .4)
one('hood2', lambda: Piece(26, 24, 101).ball(11, 12, 10, 11, 'coat2').slab([(13, 1), (20, 3), (24, 9), (24, 17), (18, 23), (12, 21), (16, 12)], 4, 'fur', lift=3), 101, .9, 5, .4)
drawn('face2', ['....kkkkkkkk.....', '..kkgwwwwcccck...', '.kgwwwwcccccccgk.', '.kgwwcccccccccgk.', 'kgwccccccccccccgk', 'kgccgkkkkccgkkkgk', 'kgcckbbbbkckbbbgk', 'ksccgbbbbkckbbbkk', 'ksgccgkkkcccgkkk.', '.ksgccccgkkccggk.', '.ksgcBcccgkcccgk.', '..ksgBccccccccgk.', '..kksgkwkwkwkwkk.'])
drawn('jaw2', ['.kkbbbbbbbbbk', '.ksgkwkwkwkgk', '.ksgcccccccgk', '..kssgccccgk.', '...kkkkkkkk..'])
ice('fin0', 27, 45, [('slab', [(9, 44), (3, 30), (0, 8), (7, 18), (11, 0), (16, 17), (22, 9), (24, 30), (26, 44)], 6, 'stone', {})], 103, 8, 1.1)
ice('fin1', 25, 37, [('slab', [(8, 36), (0, 12), (8, 18), (8, 0), (15, 14), (22, 10), (24, 36)], 5, 'stone', {})], 104, 7, 1.1)
ice('fin2', 21, 27, [('slab', [(6, 26), (0, 6), (8, 12), (12, 0), (16, 12), (20, 26)], 5, 'stone', {})], 105, 6, 1.1)
# ---- the harness each is tied by, and what hangs from it
for k, w in enumerate((21, 37, 26)):
    one(f'belt{k}', lambda: Piece(w, 7, 110 + k).slab([(0, 1), (w, 0), (w, 6), (0, 7)], 3, 'leather').slab([(w * .62, 0), (w * .8, 0), (w * .8, 7), (w * .62, 7)], 2, 'steel', lift=3), 110 + k, .3, 1, 0, 0)
one('ring', lambda: Piece(9, 9, 113).ball(4.5, 4.5, 4.2, 4.2, 'steel'), 113, .2, 1, 0, 0)
im = Image.open(os.path.join(OUT, 'ring.png')); q = im.load()
for x in range(3, 6):
    for y in range(3, 6): q[x, y] = (0, 0, 0, 0)
out('ring', im)
one('knot', lambda: Piece(10, 9, 114).ball(3.4, 4.5, 3.2, 3.6, 'rope').ball(6.6, 4.5, 3, 3.8, 'rope', lift=1), 114, .5, 1, 0, 0)
one('pegs', lambda: Piece(12, 14, 115).limb((6, 0), .9, (6, 3), .9, 'rope').slab([(1, 3), (3.6, 3), (2.4, 13)], 1.4, 'steel').slab([(5, 3), (7.6, 3), (6.2, 14)], 1.4, 'steel', lift=1).slab([(9, 3), (11.6, 3), (10, 12)], 1.4, 'steel'), 115, .3, 1, 0, 0)
# ---- hems, and the tails of three scarves: what the wind has
for k, (w, h) in enumerate(((11, 24), (15, 14), (13, 18))):
    for j in range(3):
        W2 = w - (j == 1); im = Piece(W2, h, 120 + k * 3 + j).slab([(1, 0), (W2 - 1, 0), (W2, h * .6), (W2 * .8, h - 2), (W2 * .55, h - 6), (W2 * .35, h), (W2 * .1, h - 4), (0, h * .5)], 4, f'coat{k}').do(flecks(random.Random(130 + k * 3 + j), 5, W2, h)).paint(facet=0, ramp=NEAR); px = im.load()
        for x in range(W2):   # the hem has frozen where it was wet
            y = next((y for y in range(h - 1, -1, -1) if px[x, y][3]), None)
            if y: 
                for d in range(1, 3 + (x * 5 + j) % 3):
                    if y - d > 0 and px[x, y - d][3]: px[x, y - d] = H('#ffffff' if d == 1 else '#c0cbdc' if d == 2 else '#8b9bb4') + (255,)
        out(f'hem{k}{j}', im)
RAMPS.update(scarf0=RAMPS['coat2'], scarf1=[H(c) for c in '#3e2731 #a22633 #a22633 #e43b44 #f77622'.split()], scarf2=RAMPS['canvas'])
for k in range(3):
    im = Piece(8, 40, 140 + k).slab([(1, 0), (7, 0), (8, 20), (7, 34), (5, 39), (4, 33), (2, 38), (0, 20)], 3, f'scarf{k}').do(flecks(random.Random(143 + k), 9, 8, 40)).paint(facet=0)
    for j, (a, b) in enumerate(((0, 14), (13, 27), (26, 40))): out(f'scarf{k}{"abc"[j]}', im.crop((0, a, 8, b)))
    one(f'wrap{k}', lambda: Piece(18 + (k == 1) * 6, 9, 146 + k).slab([(1, 2), (9, 0), (17 + (k == 1) * 6, 2), (16 + (k == 1) * 6, 8), (8, 9), (0, 7)], 4, f'scarf{k}'), 146 + k, .5, 2)
# ---- icicles, four lengths; a plate of ice for each place they break from
for k, (w, h) in enumerate(((4, 7), (4, 10), (5, 14), (6, 19))):
    ice(f'cicle{k}', w, h, [('slab', [(0, 0), (w, 0), (w * .75, h * .5), (w * .5, h), (w * .25, h * .55)], 1.8, 'stone', {})], 150 + k, 0)
ice('platea', 17, 15, [('slab', [(3, 1), (12, 0), (16, 6), (14, 13), (7, 14), (1, 10), (0, 4)], 4, 'stone', {})], 160)
ice('plateb', 21, 19, [('slab', [(4, 1), (14, 0), (20, 7), (19, 15), (11, 18), (3, 16), (0, 7)], 5, 'stone', {})], 161)
ice('platec', 13, 20, [('slab', [(3, 0), (10, 1), (12, 9), (10, 19), (6, 15), (3, 18), (0, 8)], 4, 'stone', {})], 162)
ice('plated', 15, 11, [('slab', [(2, 2), (8, 0), (14, 3), (13, 9), (6, 10), (0, 7)], 3, 'stone', {})], 163)
for k in range(3): ice(f'shard{k}', 6 + k, 6 + k, [('slab', [(1, 1), (4 + k, 0), (5 + k, 4), (2, 5 + k)], 2, 'stone', {})], 166 + k, 0)
# ---- the light that is left in each: three strengths of it
for k, rows in enumerate((['.1.', '121', '.1.'], ['.11.', '1231', '1321', '.11.'], ['..1..', '.121.', '12321', '.121.', '..1..'])):
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.': q[x, y] = H({'1': '#0099db', '2': '#2ce8f5', '3': '#ffffff'}[ch]) + (255,)
    out(f'lit{k}', im)
for k, rows in enumerate((['11111'], ['122221'], ['1233321'])):
    im = Image.new('RGBA', (len(rows[0]), 1), (0, 0, 0, 0)); q = im.load()
    for x, ch in enumerate(rows[0]): q[x, 0] = H({'1': '#0099db', '2': '#2ce8f5', '3': '#ffffff'}[ch]) + (255,)
    out(f'slit{k}', im)
# ---- what they carry: the axe (a haft in ash, a pick and an adze); the stake (iron, a ring at its head)
one('haft', lambda: Piece(6, 44, 170).slab([(1, 0), (5, 0), (5, 44), (1, 44)], 2, 'wood').slab([(0, 27), (6, 27), (6, 38), (0, 38)], 2, 'leather', lift=2).slab([(1, 41), (5, 41), (3, 44)], 1.6, 'steel', lift=2), 170, 0, 1, 0, 0, grain=2)
one('axe', lambda: Piece(38, 15, 171).slab([(16, 2), (24, 3), (32, 7), (37, 14), (29, 10), (22, 9), (15, 9)], 3, 'steel').slab([(17, 2), (17, 9), (7, 9), (1, 12), (0, 3), (8, 3)], 3, 'steel').slab([(13, 0), (20, 0), (20, 11), (13, 11)], 2.4, 'steel', lift=2), 171, .5, 2, .3, 0)
one('stake', lambda: Piece(8, 58, 172).slab([(1, 0), (7, 0), (7, 46), (4, 58), (1, 46)], 2.6, 'steel').slab([(0, 18), (8, 18), (8, 27), (0, 27)], 2, 'leather', lift=2), 172, .4, 2, 0, 0)
one('head', lambda: Piece(14, 8, 173).slab([(1, 1), (13, 0), (14, 6), (0, 7)], 3, 'steel'), 173, .7, 2, .2, 0)
one('eyering', lambda: Piece(13, 13, 174).ball(6.5, 6.5, 6.2, 6.2, 'steel'), 174, .3, 2, 0, 0)
im = Image.open(os.path.join(OUT, 'eyering.png')); q = im.load()
for x in range(13):
    for y in range(13):
        d = math.hypot(x - 6, y - 6)
        if d < 3: q[x, y] = (0, 0, 0, 0)
        elif d < 3.9: q[x, y] = INK + (255,)
out('eyering', im)
# ---- the rope: a length of it, stiff with rime; and the same with ice hung on it
def rope(name, seed, frost):
    R = random.Random(seed); im = Image.new('RGBA', (11, 5), (0, 0, 0, 0)); q = im.load(); rp = RAMPS['rope']
    for x in range(11):
        for y in range(5): q[x, y] = (INK if y in (0, 4) else rp[(3 if y == 1 else 2 if y == 2 else 1) - (1 if (x + y) % 3 == 0 else 0)]) + (255,)
        if R.random() < frost: q[x, 1] = H('#ffffff') + (255,); q[x, 0] = H('#8b9bb4') + (255,)
    out(name, im)
rope('rope0', 1, .35); rope('rope1', 2, .8); rope('rope2', 3, .55)
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
x = y = 4; row = 0; o = Image.new('RGBA', (330, 700), H('#3a4466') + (255,))
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png'))
    if x + im.width > 326: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 330, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'roped-pieces.png')); print(o.size)
