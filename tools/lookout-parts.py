#!/usr/bin/env python3
"""The Lookout's body, in pieces (phase 21). Run: python3 tools/lookout-parts.py [folder]. The rig that puts them
together, turns him and moves him is src/side/lookout-rig.js. All hang straight down, stand upright, or (the spyglass)
lie along to the right, as the rig turns them; he faces right. A Wright left at the masthead: yellow oilskins on a body
gone to driftwood, his legs grown together round the spindle, a spyglass where his eye was, one arm a copper pointer,
and a tail of torn copper sheet on his back that the wind has hold of."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    oil='#733e39 #b86f50 #feae34 #feae34 #fee761', foil='#3e2731 #733e39 #b86f50 #b86f50 #d77643', lining='#181425 #181425 #3e2731 #3e2731 #733e39',
    cop='#3e2731 #733e39 #be4a2f #d77643 #ead4aa', fcop='#181425 #3e2731 #733e39 #733e39 #be4a2f', verd='#193c3e #265c42 #3e8948 #3e8948 #63c74d', fverd='#181425 #193c3e #193c3e #265c42 #265c42',
    drift='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff', fdrift='#262b44 #3a4466 #5a6988 #5a6988 #8b9bb4', hemp='#733e39 #b86f50 #e4a672 #ead4aa #ffffff', brass='#733e39 #b86f50 #feae34 #fee761 #ffffff',
    beard='#5a6988 #8b9bb4 #c0cbdc #ffffff #ffffff', red='#3e2731 #a22633 #a22633 #e43b44 #f6757a', china='#5a6988 #8b9bb4 #c0cbdc #ffffff #ffffff', bole='#181425 #3e2731 #733e39 #b86f50 #e4a672').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'lookout')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
FAR = dict(oil='foil', drift='fdrift', cop='fcop', hemp='rope', brass='cop', iron='dark', verd='fverd')
def both(name, make, **k): k.setdefault('facet', 0); out(name, make().paint(**k)); out(name + '_far', make().paint(ramp=FAR, **k))
def far(name, make, **k): k.setdefault('facet', 0); out(name + '_far', make().paint(ramp=FAR, **k))
def one(name, p, **k): k.setdefault('facet', 0); out(name, p.paint(**k))
def grain(R, n, cols=('#5a6988', '#3a4466'), vert=True, lo=4, hi=12):   # the weather has opened its grain
    def f(px, ins):
        for _ in range(n):
            x, y = R.randrange(28), R.randrange(28 if not vert else 40)
            for k in range(R.randint(lo, hi)):
                a, b = (x + (k * 7 % 11 == 0), y + k) if vert else (x + k, y + (k * 7 % 11 == 0))
                if _ok(ins, a, b): px[a, b] = H(R.choice(cols)) + (255,)
    return f
def _ok(ins, x, y):
    try: return ins(x, y)
    except IndexError: return False
def grime(R, n, cols=('#d77643', '#d77643', '#b86f50', '#fee761')):   # salt, tar and years on the oilskin: short smears, down
    def f(px, ins):
        for _ in range(n):
            x, y, c = R.randrange(36), R.randrange(40), H(R.choice(cols))
            for k in range(R.randint(1, 4)):
                if _ok(ins, x, y + k): px[x, y + k] = c + (255,)
    return f
def seam(pts, col='#733e39', step=2):
    def f(px, ins):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for k in range(0, int(n) + 1, step):
                x, y = round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)
                if _ok(ins, x, y): px[x, y] = H(col) + (255,)
    return f
def green(R, amt=.5, cols=('#63c74d', '#3e8948', '#265c42')):   # verdigris, in patches, thicker at the edges
    a, b, c = R.uniform(0, 9), R.uniform(0, 9), R.uniform(.25, .4)
    def f(px, ins):
        for x in range(64):
            for y in range(64):
                if not _ok(ins, x, y): continue
                n = math.sin(x * c + a) + math.sin(y * .31 + b) + math.sin((x + y) * .19 + a * 2) * .8 + R.uniform(-.35, .35)
                if n > 1.9 - amt * 3: px[x, y] = H(cols[0 if n > 2.3 - amt * 1.5 and (x + y) % 3 == 0 else 1 if n > 2.2 - amt * 3 else 2]) + (255,)
    return f
def rivets(pts, hi='#ead4aa', lo='#3e2731'):
    def f(px, ins):
        for x, y in pts:
            if _ok(ins, x, y): px[x, y] = H(hi) + (255,)
            if _ok(ins, x + 1, y + 1): px[x + 1, y + 1] = H(lo) + (255,)
    return f
def rows(name, rs, pal):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im)
R = random.Random

# ---- what does not turn: the socket on the deck, the spindle, the four arms of the compass and their letters
one('socket', Piece(38, 15, 1).slab([(2, 9), (36, 9), (38, 15), (0, 15)], 4, 'iron').slab([(9, 1), (29, 1), (31, 10), (7, 10)], 4, 'iron', lift=2).do(rivets([(4, 11), (11, 11), (25, 11), (33, 11), (12, 4), (18, 4), (25, 4)], '#c0cbdc')).do(dots([(9, 7), (9, 8), (22, 6), (22, 7), (22, 8), (30, 12)], '#be4a2f')))
one('spindle', Piece(9, 34, 2).slab([(1, 0), (8, 0), (8, 34), (1, 34)], 3.4, 'iron').slab([(0, 13), (9, 13), (9, 16), (0, 16)], 1.6, 'iron', lift=2).do(dots([(3, 5), (3, 6), (4, 7), (5, 21), (5, 22), (5, 23), (4, 24)], '#be4a2f')))
one('race', Piece(21, 8, 3).slab([(1, 1), (20, 1), (21, 4), (19, 7), (2, 7), (0, 4)], 3, 'brass').do(seam([(2, 4), (19, 4)], '#733e39', 1)))
one('roller', Piece(4, 4, 4).ball(2, 2, 1.9, 1.9, 'china'))
one('crossbar', Piece(80, 6, 5).slab([(0, 2), (80, 2), (80, 5), (0, 5)], 1.6, 'iron').ball(24, 3.4, 2.4, 2.4, 'iron', lift=1).ball(56, 3.4, 2.4, 2.4, 'iron', lift=1).do(dots([(12, 3), (13, 3), (47, 3), (66, 3), (67, 3)], '#be4a2f')))
one('crossend', Piece(9, 12, 6).ball(4.5, 6, 4, 5.4, 'iron').do(dots([(4, 6), (4, 5)], '#5a6988')))
for n, rs in dict(N=['XX...XX', 'XXX..XX', 'XXXX.XX', 'XX.XXXX', 'XX..XXX', 'XX...XX', 'XX...XX'], E=['XXXXXX', 'XX....', 'XX....', 'XXXXX.', 'XX....', 'XX....', 'XXXXXX'], S=['.XXXXX', 'XX....', 'XX....', '.XXXX.', '....XX', '....XX', 'XXXXX.'], W=['XX...XX', 'XX...XX', 'XX...XX', 'XX.X.XX', 'XXXXXXX', 'XXX.XXX', 'XX...XX']).items():
    w, h = len(rs[0]) + 3, len(rs) + 4; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = im.load(); on = {(x + 1, y + 3) for y, r in enumerate(rs) for x, c in enumerate(r) if c == 'X'} | {(w // 2 - 1, 1), (w // 2 - 1, 2)}
    for x, y in on:
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                if 0 <= x + a < w and 0 <= y + b < h and (x + a, y + b) not in on: q[x + a, y + b] = INK + (255,)
    for x, y in on: q[x, y] = H('#8b9bb4' if (x, y - 1) not in on else '#be4a2f' if (x * 7 + y * 5) % 11 == 0 else '#5a6988') + (255,)
    out('letter' + n, im)

# ---- where his legs were: two that have grown round each other and round the spindle, boots and all, and the iron on them
def bole():
    p = Piece(30, 40, 10)
    for k in range(9):   # the far leg, round behind; then the near one, across
        t = k / 8; p.limb((15 + 6.5 * math.cos(t * 4.4 + .4), 3 + t * 27), 6.4 - t * 2, (15 + 6.5 * math.cos((t + .125) * 4.4 + .4), 3 + (t + .125) * 27), 6.2 - t * 2, 'far', lift=-2)
    for k in range(9):
        t = k / 8; p.limb((15 - 6.5 * math.cos(t * 4.2 + .3), 3 + t * 28), 6.8 - t * 2.2, (15 - 6.5 * math.cos((t + .125) * 4.2 + .3), 3 + (t + .125) * 28), 6.6 - t * 2.2, 'bole', lift=1.5)
    p.slab([(4, 21), (26, 18), (26, 22), (4, 25)], 2, 'iron', lift=5)
    return p.do(grain(R(4), 26, ('#3e2731', '#733e39', '#b86f50'))).do(rivets([(8, 22), (15, 21), (22, 20)], '#c0cbdc')).do(moss(R(6), .15, 2, 0))
one('bole', bole(), ramp=dict(far='farwood'))
one('boot', Piece(13, 19, 11).slab([(3, 0), (11, 1), (11, 9), (12, 14), (8, 19), (4, 17), (2, 9)], 4, 'iron').slab([(2, 0), (12, 0), (12, 4), (2, 4)], 2, 'sack', lift=2).do(grain(R(7), 6, ('#3a4466', '#5a6988'))), bias=-.1)
one('boot_far', Piece(12, 17, 12).slab([(2, 0), (9, 0), (10, 9), (7, 16), (4, 15), (1, 8)], 4, 'iron'), bias=-.35)
one('knot', Piece(9, 9, 13).ball(4.5, 4.5, 4, 4, 'bole').ball(4.5, 4.5, 2, 2.2, 'dark', lift=3))
# ---- the coat. The skirt is six panels of two joints each; its lining shows between them
def cloth(name, w, h, seed, ragged, mat='oil', cut=.5, far=False):
    Q = R(seed); foot = [(w - .5, h - 5 * ragged)] + [(w * (1 - k / 5), h - (Q.uniform(3, 9) if k % 2 else Q.uniform(0, 2.4)) * ragged) for k in range(1, 5)] + [(.5, h - 4 * ragged)]
    p = Piece(w, h, seed).slab([(1, 0), (w - 1, 0), (w - .3, h * .45)] + foot + [(.3, h * .45)], 4, mat).do(grime(Q, w * h // 26)).do(seam([(2, 2), (2, h - 9)], '#b86f50' if mat == 'oil' else '#3e2731', 2))
    im = p.paint(facet=0, ramp=FAR if far else None); c = int(h * cut); out(name + 'a', im.crop((0, 0, w, c + 1))); out(name + 'b', im.crop((0, c - 1, w, h)))
for k, (w, h) in enumerate(((14, 30), (12, 25), (15, 33), (12, 27))): cloth(f'skirt{k}', w, h, 20 + k, 1)
for k, (w, h) in enumerate(((13, 28), (14, 32))): cloth(f'lining{k}', w, h, 26 + k, 1, 'lining')
def chest():
    p = Piece(36, 40, 30).slab([(9, 2), (24, 0), (31, 8), (32, 22), (29, 39), (7, 39), (4, 25), (3, 10)], 11, 'oil').slab([(18, 2), (24, 1), (27, 20), (26, 39), (21, 39), (22, 20)], 3, 'oil', lift=2)
    p.slab([(3, 13), (7, 11), (31, 25), (31, 29), (27, 28), (4, 17)], 2.4, 'sack', lift=6)   # the strap that holds the tail on him
    def tear(px, ins):   # torn open at the breast: ribs of driftwood, and copper wound round them
        T = {}
        for y, (a, b) in enumerate(((13, 15), (12, 17), (11, 18), (10, 18), (10, 19), (10, 19), (11, 19), (10, 18), (11, 18), (12, 17), (13, 16))):
            for x in range(a, b + 1): T[x, y + 23] = 1
        for (x, y) in T:
            r = (y - 23) % 4; px[x, y] = H('#181425' if r in (0, 3) else '#8b9bb4' if r == 1 else '#5a6988') + (255,)
            if (x + 1, y) not in T or (x, y + 1) not in T: px[x, y] = H('#fee761') + (255,)
            elif (x - 1, y) not in T or (x, y - 1) not in T: px[x, y] = H('#3e2731') + (255,)
    Q = R(31)
    return p.do(grime(Q, 60)).do(seam([(22, 3), (24, 20), (23, 38)], '#733e39', 1)).do(rivets([(25, 8), (26, 16), (26, 32)], '#ead4aa')).do(rivets([(9, 16), (15, 19), (28, 26)], '#feae34')).do(tear).do(seam([(6, 30), (6, 36), (10, 36)], '#733e39', 2))
one('chest', chest())
rows('coil', ['..1221..', '.133331.', '12344321', '13444431', '13444431', '12344321', '.133331.', '..1221..'], {'1': '#0099db', '2': '#2ce8f5', '3': '#2ce8f5', '4': '#ffffff'})
one('patch', Piece(10, 9, 32).slab([(1, 1), (9, 0), (10, 8), (0, 9)], 2, 'red').do(seam([(1, 1), (9, 1), (9, 7), (1, 7), (1, 1)], '#ead4aa', 2)))
one('toggle', Piece(8, 4, 33).limb((1.6, 2), 1.5, (6.4, 2), 1.5, 'hemp'))
one('belt', Piece(32, 8, 34).slab([(0, 1), (32, 0), (32, 6), (0, 7)], 2.6, 'sack').slab([(19, 0), (27, 0), (27, 7), (19, 7)], 2, 'brass', lift=3).do(dots([(22, 3), (23, 3), (24, 3), (22, 4), (23, 4), (24, 4)], '#3e2731')))
one('collar', Piece(29, 15, 35).slab([(2, 5), (9, 2), (20, 1), (27, 0), (28, 6), (25, 13), (13, 15), (3, 13), (0, 9)], 5, 'oil').do(seam([(4, 12), (13, 13), (24, 11)], '#733e39', 2)).do(grime(R(36), 16)))
one('collarback', Piece(23, 13, 37).slab([(1, 1), (22, 0), (22, 12), (2, 13)], 4, 'lining'))
one('neck', Piece(13, 15, 38).limb((6.5, 1), 5, (6.5, 14), 5.6, 'drift').do(grain(R(38), 14)), bias=-.25)
# what hangs from the belt: a coil of copper wire, a storm-glass, a hook, a whistle
def ring():
    p = Piece(17, 18, 40)
    for k in range(16):
        a, b = k * math.pi / 8, (k + 1) * math.pi / 8; p.limb((8.5 + 5.9 * math.cos(a), 9.5 + 6 * math.sin(a)), 2.3, (8.5 + 5.9 * math.cos(b), 9.5 + 6 * math.sin(b)), 2.3, 'cop')
    return p.do(lambda px, ins: [px.__setitem__((x, y), H('#733e39') + (255,)) for x in range(17) for y in range(18) if _ok(ins, x, y) and int(math.atan2(y - 9.5, x - 8.5) * 9) % 3 == 0])
one('wirecoil', ring())
one('glass', Piece(9, 16, 41).slab([(3, 0), (6, 0), (6, 4), (8, 7), (8, 14), (6, 16), (3, 16), (1, 14), (1, 7), (3, 4)], 3, 'china').slab([(2, 0), (7, 0), (7, 3), (2, 3)], 1.6, 'brass', lift=2)
    .do(lambda px, ins: [px.__setitem__((x, y), H('#ffffff' if x == 2 else '#2ce8f5' if (x * 5 + y * 3) % 7 < 2 else '#0099db' if y > 9 else '#124e89') + (255,)) for x in range(9) for y in range(5, 16) if _ok(ins, x, y)]))
one('hook', Piece(8, 15, 42).limb((4, 0), 1.2, (4, 9), 1.2, 'iron').limb((4, 9), 1.3, (5.6, 12.4), 1.2, 'iron').limb((5.6, 12.4), 1.2, (2, 13), 1.2, 'iron').limb((2, 13), 1.2, (1.4, 10), .9, 'iron'), bias=.2)
one('whistle', Piece(8, 12, 43).limb((4, 0), .8, (4, 4), .8, 'hemp').slab([(2, 4), (7, 4), (7, 8), (5, 11), (2, 11)], 2, 'brass', lift=1).do(dots([(4, 7), (5, 7)], '#181425')))

# ---- his back: a bracket, a boom, the sheets of the tail; a red tell-tale; and the little wind-gauge over it all
one('bracket', Piece(15, 25, 50).slab([(3, 1), (12, 1), (13, 24), (2, 24)], 3, 'iron').ball(7.5, 8, 5, 5, 'iron', lift=3).ball(7.5, 8, 2, 2, 'brass', lift=6).do(rivets([(5, 18), (10, 18), (5, 22), (10, 22)], '#c0cbdc')).do(dots([(4, 14), (4, 15), (11, 20)], '#be4a2f')))
one('boom', Piece(8, 46, 51).slab([(2, 0), (6, 0), (6, 46), (2, 46)], 2, 'iron').slab([(1, 8), (7, 8), (7, 11), (1, 11)], 1.6, 'brass', lift=2).slab([(1, 24), (7, 24), (7, 27), (1, 27)], 1.6, 'brass', lift=2).ball(4, 43, 3, 3, 'brass', lift=1))
def sheet(k, w, h):
    Q = R(60 + k); L = [(w * .32, 0), (w * .68, 0), (w - 1, h * .35), (w, h * .72)]; L += [(w * (1 - j / 5), h - (Q.uniform(4, 10) if j % 2 else Q.uniform(0, 2))) for j in range(1, 5)] + [(0, h * .7), (1, h * .35)]
    p = Piece(w, h, 60 + k).slab(L, 5, 'cop'); a = Q.uniform(.35, .65)
    if k % 2 == 0: p.cut([(w * a, h * .5), (w * a + 3, h * .56), (w * a + 1, h * .66), (w * a - 2, h * .6)])
    p.do(green(Q, .62)).do(seam([(w // 2, 3), (w // 2, h - 9)], '#733e39', 1)).do(rivets([(w // 2 - 3, 6), (w // 2 + 2, 6), (w // 2 - 4, h // 2), (w // 2 + 3, h // 2)]))
    p.do(crack(Q, w * .25, h * .6, int(h * .3), .1, 1, '#193c3e', None))
    def rim(px, ins):   # where it has torn, bright copper
        for x in range(w):
            y = max((y for y in range(h) if px[x, y][3]), default=-1)
            if y > h * .55:
                for d in (1, 2):
                    if y - d > 0 and px[x, y - d][3]: px[x, y - d] = H(('#ead4aa', '#d77643')[d - 1]) + (255,)
    return p.do(rim)
for k, (w, h) in enumerate(((15, 34), (17, 41), (18, 45), (17, 40), (14, 31))): one(f'sheet{k}', sheet(k, w, h))
for k in range(4): one(f'tell{k}', Piece(12, 8 - k, 70 + k).slab([(0, 0), (12, .6), (12, 7 - k), (0, 7.6 - k)] if k < 3 else [(0, 0), (11, 0), (6, 2.4), (12, 4.6), (0, 4.6)], 2, 'red'), outline=k == 9)
one('gaugepost', Piece(5, 22, 74).slab([(1.4, 0), (3.6, 0), (3.6, 22), (1.4, 22)], 1.1, 'iron').ball(2.5, 2, 1.9, 1.9, 'brass', lift=1), bias=.35)
one('gaugearm', Piece(12, 3, 75).limb((0, 1.5), .9, (12, 1.5), .9, 'iron', lift=1), outline=False, bias=.5)
one('cup', Piece(8, 8, 76).ball(4, 4, 3.6, 3.6, 'brass').do(lambda px, ins: [px.__setitem__((x, y), H('#733e39') + (255,)) for x in range(4, 8) for y in range(8) if ((x - 5.4) / 1.6) ** 2 + ((y - 3.8) / 2.4) ** 2 < 1]))
one('cupback', Piece(8, 8, 77).ball(4, 4, 3.6, 3.6, 'brass'))

# ---- his head. Driftwood, with a nose and one cheek; the brow, the lids, the jaw and the beard are their own
def skull():
    p = Piece(26, 26, 80).slab([(4, 4), (12, 1), (20, 3), (22, 9), (21, 15), (19, 20), (12, 24), (6, 21), (2, 13)], 8, 'drift').slab([(17, 11), (22, 11), (25, 16), (24, 18), (18, 17)], 3, 'drift', lift=2).ball(10, 15, 4, 3, 'drift', lift=4)
    def sock(px, ins):
        for x in range(11, 21):
            for y in range(5, 14):
                if ((x - 15.6) / 4.7) ** 2 + ((y - 9.4) / 4) ** 2 < 1 and _ok(ins, x, y): px[x, y] = INK + (255,)
    return p.do(grain(R(81), 34, ('#5a6988', '#8b9bb4', '#3a4466'), False, 3, 8)).do(sock).do(crack(R(3), 8, 3, 10, -.3, 1, '#3a4466', None)).do(moss(R(12), 0, 1, 0))
one('skull', skull())
one('jaw', Piece(18, 10, 82).slab([(1, 0), (16, 1), (17, 5), (12, 9), (5, 8), (0, 4)], 4, 'drift').do(dots([(7, 1), (10, 1), (13, 1), (7, 2), (10, 2), (13, 2)], '#3a4466')).do(grain(R(83), 8, vert=False)))
rows('mouthdark', ['.111111111.', '11111111111', '1121121121.', '.1111111111', '..1111111..'], {'1': '#181425', '2': '#c0cbdc'})
one('brow', Piece(15, 6, 84).slab([(0, 2), (8, 0), (14, 2), (13, 5), (2, 6)], 2.5, 'drift').do(dots([(3, 3), (6, 2), (9, 2), (11, 3)], '#5a6988')))
one('ear', Piece(8, 10, 85).ball(4, 5, 3.4, 4.4, 'drift').do(dots([(4, 4), (4, 5), (4, 6), (3, 5)], '#3a4466')))
for k, (w, h) in enumerate(((7, 22), (9, 30), (8, 27), (8, 20))):   # the beard: rope he has picked apart, waiting
    p = Piece(w, h, 86 + k).slab([(1, 0), (w - 1, 0), (w - .5, h * .6), (w * .6, h), (w * .4, h * .8), (.5, h * .66)], 2.4, 'beard').do(lambda px, ins, w=w, h=h: [px.__setitem__((x, y), H('#8b9bb4') + (255,)) for x in range(w) for y in range(h) if _ok(ins, x, y) and (x + y) % 4 == 0])
    im = p.paint(facet=0); out(f'beard{k}a', im.crop((0, 0, w, h // 2 + 1))); out(f'beard{k}b', im.crop((0, h // 2 - 1, w, h)))
one('tash', Piece(15, 7, 90).slab([(1, 1), (8, 0), (14, 3), (12, 5), (7, 4), (2, 6)], 2.4, 'beard').do(dots([(3, 3), (6, 2), (9, 3), (11, 3)], '#8b9bb4')))
# the sou'wester: a crown in gores, a short brim turned up in front, and the long one down his back
one('hat', Piece(30, 18, 91).slab([(2, 16), (3, 8), (9, 2), (17, 0), (24, 4), (28, 11), (28, 17)], 8, 'oil').do(seam([(16, 1), (11, 8), (9, 16)], '#d77643', 1)).do(seam([(16, 1), (20, 8), (21, 16)], '#d77643', 1)).do(grime(R(92), 22)).do(seam([(3, 15), (27, 15)], '#733e39', 1)))
one('brimfront', Piece(17, 9, 93).slab([(0, 2), (9, 2), (16, 0), (16, 4), (10, 8), (0, 8)], 3, 'oil').do(seam([(2, 6), (10, 6), (14, 3)], '#d77643', 2)))
im = Piece(19, 25, 94).slab([(4, 0), (17, 0), (18, 8), (13, 18), (8, 25), (4, 19), (0, 12), (1, 4)], 5, 'oil').do(seam([(6, 2), (4, 11), (9, 21)], '#d77643', 2)).do(grime(R(95), 14)).paint(facet=0); out('brimbacka', im.crop((0, 0, 19, 13))); out('brimbackb', im.crop((0, 11, 19, 25)))
one('hatunder', Piece(30, 7, 96).slab([(0, 0), (29, 0), (27, 6), (3, 7)], 3, 'lining'))
one('button', Piece(6, 5, 97).ball(3, 2.6, 2.6, 2.2, 'brass'))
one('chincord', Piece(3, 17, 98).slab([(0, 0), (3, 0), (3, 17), (0, 17)], 1.3, 'sack'), outline=False)
# ---- the spyglass, screwed in where the eye was: three draws, each in the next, the great glass at the end
def tube(name, w, h, seed, bands, mat='cop'):
    p = Piece(w, h, seed).slab([(0, .5), (w, .5), (w, h - .5), (0, h - .5)], h * .5, mat)
    for a, b in bands: p.slab([(a, 0), (b, 0), (b, h), (a, h)], 2, 'brass', lift=3)
    one(name, p.do(green(R(seed), .2)))
tube('tubea', 13, 9, 100, ((0, 3), (10, 13))); tube('tubeb', 15, 12, 101, ((12, 15),)); tube('tubec', 16, 16, 102, ((0, 2), (11, 16)))
one('eyecup', Piece(9, 13, 103).slab([(0, 2), (6, 0), (9, 2), (9, 11), (6, 13), (0, 11)], 3, 'iron').do(rivets([(3, 3), (3, 9)], '#c0cbdc')))
one('bell', Piece(9, 22, 104).slab([(0, 4), (6, 0), (9, 0), (9, 22), (6, 22), (0, 18)], 3, 'brass').do(green(R(105), .12)))
one('focus', Piece(6, 6, 107).ball(3, 3, 2.7, 2.7, 'brass').do(dots([(3, 2), (3, 3), (3, 4), (2, 3)], '#733e39')))
def glass(name, deep, mid, hi, slit):   # the great glass, side on: a bulge of light; `slit`: how much of it the shutter leaves
    im = Image.new('RGBA', (8, 20), (0, 0, 0, 0)); q = im.load()
    for y in range(20):
        v = (y - 9.5) / 9.8; r = 7.2 * math.sqrt(max(0, 1 - v * v))
        for x in range(8):
            if x < r:
                k = abs(v) < slit; edge = x + 1 >= r; q[x, y] = H((hi if abs(v) < slit * .45 and x < r - 1 else mid) if k else ('#5a6988' if edge or abs(v) < slit + .12 else '#262b44')) + (255,)
                if k and edge: q[x, y] = H(deep if abs(v) > slit * .5 else mid) + (255,)
    if slit > .5: q[2, 4] = q[2, 5] = q[3, 4] = H('#ffffff') + (255,)
    out(name, im)
for k, s in enumerate((.95, .62, .34, .13)): glass(f'calm{k}', '#124e89', '#0099db', '#2ce8f5', s); glass(f'keen{k}', '#f77622', '#feae34', '#fee761', s)
glass('dead', '#262b44', '#3a4466', '#3a4466', .95)
# ---- the far arm: his own still, and the hand he shades the glass with
both('shoulder', lambda: Piece(18, 17, 110).ball(9, 8, 8, 7.4, 'oil').do(seam([(3, 12), (9, 14), (15, 12)], '#733e39', 2)).do(grime(R(111), 8)))
both('uparm', lambda: Piece(13, 25, 112).limb((6.5, 5), 5.6, (6.5, 20), 4.8, 'oil').do(seam([(4, 3), (4, 21)], '#d77643', 2)).do(grime(R(113), 10)))
far('forearm', lambda: Piece(12, 26, 114).limb((6, 4), 4.8, (6, 20), 3.6, 'oil').slab([(1, 15), (11, 15), (12, 21), (0, 21)], 3, 'oil', lift=2).limb((6, 21), 2.6, (6, 25), 2.4, 'drift'))
both('cuff', lambda: Piece(15, 14, 115).slab([(3, 0), (12, 0), (15, 11), (12, 10), (9, 14), (6, 10), (3, 13), (0, 10)], 4, 'oil').do(grime(R(116), 6)))
far('palm', lambda: Piece(10, 10, 117).slab([(2, 0), (8, 0), (9, 6), (7, 9), (2, 9), (0, 5)], 4, 'drift').do(grain(R(118), 4)))
far('finger', lambda: Piece(5, 10, 119).limb((2.5, 2), 1.9, (2.5, 7.5), 1.5, 'drift')); far('tip', lambda: Piece(5, 10, 120).limb((2.5, 2), 1.7, (2.5, 8), .9, 'drift'))
# ---- the near arm: a sleeve torn off at the elbow, and from there copper: rod, winding, china, and the great arrow
one('elbow', Piece(13, 13, 130).ball(6.5, 6.5, 5.6, 5.6, 'iron').ball(6.5, 6.5, 2.4, 2.4, 'brass', lift=4))
one('rod', Piece(7, 56, 131).slab([(1.4, 0), (5.6, 0), (5.6, 56), (1.4, 56)], 2.1, 'cop').do(green(R(132), .2)))
one('winding', Piece(10, 15, 133).slab([(1, 0), (9, 0), (10, 7), (9, 15), (1, 15), (0, 7)], 4, 'cop').do(lambda px, ins: [px.__setitem__((x, y), H('#733e39' if (y + x // 4) % 3 == 0 else '#ead4aa' if (y + x // 4) % 3 == 1 and x in (3, 4) else '#d77643') + (255,)) for x in range(10) for y in range(15) if _ok(ins, x, y)]))
one('china', Piece(13, 7, 134).slab([(3, 0), (10, 0), (13, 5), (11, 7), (2, 7), (0, 5)], 3, 'china'))
def arrow():
    p = Piece(27, 33, 135).slab([(9.5, 0), (17.5, 0), (17, 11), (26, 7), (13.5, 33), (1, 7), (10, 11)], 5, 'cop').slab([(12, 1), (15, 1), (14.2, 27), (12.8, 27)], 1.6, 'brass', lift=3)
    return p.do(green(R(136), .16)).do(rivets([(6, 12), (20, 12), (9, 17), (17, 17)]))
one('arrow', arrow())
one('prong', Piece(5, 17, 137).limb((2.5, 1.5), 1.5, (2.5, 9), 1.3, 'iron').limb((2.5, 9), 1.3, (2.5, 16), .7, 'brass', lift=1))
one('hinge', Piece(9, 9, 138).ball(4.5, 4.5, 3.8, 3.8, 'iron').do(dots([(4, 4)], '#c0cbdc')))
rows('wire', ['1221'], {'1': '#733e39', '2': '#d77643'})
# ---- what runs over him when he is live: thin forks of light, three ways round, for the breast, the arm and the tail
def fork(name, w, h, seed):
    Q = R(seed); im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = im.load()
    def go(x, y, n, lean, col):
        for _ in range(n):
            if 0 <= int(x) < w and 0 <= int(y) < h: q[int(x), int(y)] = H(col) + (255,)
            x += Q.choice((-1, 0, 0, 1)) * .9 + lean; y += 1
            if n > 8 and Q.random() < .16: go(x, y, n // 3, Q.choice((-.8, .8)), '#2ce8f5')
    go(w * .5, 0, h, 0, '#ffffff'); 
    for x in range(w):
        for y in range(h):
            if q[x, y][:3] == H('#ffffff'):
                for a in (-1, 1):
                    if 0 <= x + a < w and not q[x + a, y][3] and Q.random() < .5: q[x + a, y] = H('#2ce8f5') + (255,)
    out(name, im)
for k in range(3): fork(f'live{k}', 15, 34, 140 + k)
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
x = y = 4; row = 0; o = Image.new('RGBA', (330, 700), H('#3a4466') + (255,))
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png'))
    if x + im.width > 326: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 330, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'lookout-pieces.png')); print(o.size)
