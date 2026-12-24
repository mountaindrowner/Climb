#!/usr/bin/env python3
"""The Shot-firer's body, in pieces (phase 21). Run: python3 tools/shotfirer-parts.py [folder]. The rig that puts them
together and moves him is src/side/shotfirer-rig.js. All hang straight down from their joint, or stand; he faces right.
The guild's blaster, blown up so often that he is slag in the shape of a man: cracks that glow as he heats (each piece of
stone has four pictures of its own cracks, dull red to white, laid over it), a great iron helmet that he shuts down on
his collar before a blast, slow match hung lit from its brim, a keg on his back, a caged bird over it, a reel of fuse,
six sticks across his chest, and one copper rod: a rammer at one end, and jaws with the match in them at the other."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    slag='#181425 #262b44 #3a4466 #5a6988 #8b9bb4', fslag='#181425 #181425 #262b44 #3a4466 #3a4466',
    ash='#262b44 #5a6988 #8b9bb4 #c0cbdc #ead4aa',
    steel='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', fsteel='#181425 #262b44 #3a4466 #5a6988 #5a6988',
    hide='#3e2731 #733e39 #b86f50 #c28569 #e4a672', fhide='#181425 #3e2731 #733e39 #733e39 #b86f50',
    cop='#733e39 #be4a2f #d77643 #e4a672 #ead4aa', brass='#733e39 #b86f50 #feae34 #fee761 #ffffff', hemp='#733e39 #b86f50 #e4a672 #ead4aa #ffffff',
    red='#3e2731 #a22633 #e43b44 #e43b44 #f6757a', paper='#8b9bb4 #c0cbdc #ead4aa #ffffff #ffffff', stave='#3e2731 #733e39 #b86f50 #d77643 #e4a672', cloth='#181425 #3e2731 #a22633 #a22633 #e43b44', tin='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'shotfirer')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
NEAR = dict(stone='slag', far='fslag'); FAR = dict(stone='fslag', far='fslag', steel='fsteel', hide='fhide', cop='bronze', brass='cop', hemp='rope', iron='dark', cloth='sack')
R = random.Random
def _ok(ins, x, y):
    try: return ins(x, y)
    except IndexError: return False
def put(px, ins, x, y, c):
    if _ok(ins, x, y): px[x, y] = H(c) + (255,)
def one(name, p, **k): k.setdefault('facet', 0); out(name, p.paint(**k))
def both(name, make, **k): k.setdefault('facet', 0); out(name, make().paint(**k)); out(name + '_far', make().paint(ramp=FAR, **k))
def seam(pts, col='#733e39', step=2):
    def f(px, ins):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for k in range(0, int(n) + 1, step): put(px, ins, round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n), col)
    return f
def rivets(pts, hi='#c0cbdc', lo='#181425'):
    def f(px, ins):
        for x, y in pts: put(px, ins, x, y, hi); put(px, ins, x + 1, y + 1, lo)
    return f
def smear(Q, n, w, h, cols, lo=1, hi=4):   # rust, soot, burns: short, down
    def f(px, ins):
        for _ in range(n):
            x, y, c = Q.randrange(w), Q.randrange(h), Q.choice(cols)
            for k in range(Q.randint(lo, hi)): put(px, ins, x, y + k, c)
    return f
def soot(Q, amt, w, h, a=0, up=False):   # burnt darker toward the edge
    def f(px, ins):
        for x in range(w):
            for y in range(h):
                v = (h - y if up else y) / h
                if v > a and Q.random() < (v - a) * amt and _ok(ins, x, y): px[x, y] = H('#3e2731' if Q.random() < .6 else '#181425') + (255,)
    return f
HOT = [('#a22633', '#3e2731', None), ('#f77622', '#a22633', None), ('#feae34', '#f77622', '#a22633'), ('#ffffff', '#fee761', '#f77622')]
def rock(name, make, seed, cracks, far=True, facet=8, rough=.5, skin='slag'):
    """stone, and the four pictures of its cracks alight. cracks: (x, y, angle, length) each a crack begun there, which forks"""
    for suf, rp in (('', dict(stone=skin, far='fslag')), ('_far', dict(stone='fslag', far='fslag', steel='fsteel'))) if far else (('', dict(stone=skin, far='fslag')),):
        p = make(); im = p.paint(facet=facet, rough=rough, ramp=rp); px = im.load(); w, h = im.size; M = p.id >= 0; Q = R(seed); L = {}
        inside = lambda x, y: 0 < x < w - 1 and 0 < y < h - 1 and M[y, x] and M[y - 1, x] and M[y + 1, x] and M[y, x - 1] and M[y, x + 1]
        def go(x, y, a, n, d=0):
            turn = 0; f = Q.randint(4, 7)
            for k in range(int(n)):   # it runs straight a little way, then breaks aside
                X, Y = int(x), int(y)
                if inside(X, Y): L[X, Y] = min(L.get((X, Y), 9), d + (k > n * .7))
                if k % 4 == 3: turn = Q.uniform(-.7, .7)
                x += math.cos(a + turn); y += math.sin(a + turn)
                if k == f and d < 2 and n > 6: go(x, y, a + Q.choice((-1, 1)) * Q.uniform(.8, 1.2), n * .45, d + 1); f += Q.randint(6, 9)
        for x, y, a, n in cracks: go(x, y, math.radians(a), n)
        for (x, y), d in L.items():
            px[x, y] = INK + (255,)
            if inside(x + 1, y + 1) and (x + 1, y + 1) not in L and Q.random() < .22 and suf == '': px[x + 1, y + 1] = H('#8b9bb4') + (255,)
        out(name + suf, im)
        for k, (core, near, wide) in enumerate(HOT):
            o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = o.load()
            for (x, y), d in L.items():
                if k == 0 and d > 1: continue
                for a in range(-2, 3):
                    for b in range(-2, 3):
                        r = abs(a) + abs(b); X, Y = x + a, y + b
                        if (X, Y) in L or not inside(X, Y) or r == 0: continue
                        if r == 1 and k > 0 and d < 1 and (k == 3 or (X * 3 + Y) % 4 < 2): q[X, Y] = H(near) + (255,)
                        elif r == 2 and wide and d < 1 and (X + Y) % 2 == 0 and not q[X, Y][3]: q[X, Y] = H(wide) + (255,)
            for (x, y), d in L.items():
                if k == 0 and d > 1: continue
                q[x, y] = H(near if d > 1 or (d == 1 and k == 3) else core) + (255,)
            out(f'{name}{suf}_h{k + 1}', o)
def rows(name, rs, pal):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im)
E2 = {'k': '#181425', 'a': '#a22633', 'b': '#f77622', 'c': '#feae34', 'd': '#fee761', 'w': '#ffffff', 'g': '#5a6988', 'm': '#be4a2f'}

# ---- legs: short, thick; boots shod with iron, one toe-cap split
rock('thigh', lambda: Piece(24, 28, 1).ball(12, 10, 11, 9.5).limb((12, 9), 9.5, (12, 22), 7.6), 11, [(8, 5, 70, 14), (16, 8, 100, 9)])
rock('shin', lambda: Piece(22, 28, 2).ball(11, 6, 8.8, 6).limb((11, 6), 8.2, (11, 23), 7.2).slab([(3, 11), (19, 11), (18, 17), (4, 17)], 3, 'steel', lift=5), 12, [(8, 2, 80, 9), (14, 15, 110, 8)])
def boot():
    Q = R(3); p = Piece(33, 18, 3).slab([(3, 1), (17, 0), (19, 6), (28, 8), (32, 13), (32, 17), (1, 17), (1, 7)], 6, 'hide').slab([(22, 6), (28, 7), (32, 12), (32, 16), (22, 16)], 4, 'steel', lift=3).slab([(0, 14), (33, 14), (33, 18), (0, 18)], 1.6, 'steel', lift=4).slab([(3, 1), (17, 1), (18, 5), (3, 5)], 2, 'hide', lift=4)
    return p.do(seam([(6, 8), (19, 8)], '#ead4aa', 3)).do(rivets([(25, 10), (28, 13), (24, 14)])).do(smear(Q, 14, 22, 14, ('#3e2731', '#733e39'))).do(dots([(4 + i * 5, 16) for i in range(6)], '#181425'))
both('boot', boot)
rock('pelvis', lambda: Piece(44, 26, 4).ball(22, 12, 20, 11).ball(12, 15, 10, 9, lift=2).ball(32, 15, 10, 9, lift=2), 13, [(12, 6, 60, 13), (30, 9, 100, 12)], far=False)
rock('belly', lambda: Piece(54, 38, 5).ball(28, 18, 25, 17).ball(36, 20, 14, 13, lift=4), 14, [(43, 5, 105, 24), (28, 3, 80, 26), (13, 10, 70, 18)], far=False, facet=10)
def chest(): return Piece(64, 52, 6).ball(28, 26, 26, 22).ball(20, 16, 18, 14, lift=1).ball(42, 28, 17, 16, lift=3).ball(34, 13, 16, 10, lift=2)
rock('chest', chest, 15, [(46, 26, 190, 30), (46, 26, 285, 18), (46, 26, 60, 18), (46, 26, 130, 24), (16, 8, 65, 20), (24, 38, 200, 14)], far=False, facet=11)
for k, pal in enumerate(((None, '#262b44', '#3e2731'), ('#a22633', '#a22633', '#3e2731'), ('#feae34', '#f77622', '#a22633'), ('#fee761', '#feae34', '#f77622'), ('#ffffff', '#fee761', '#feae34'))):   # the hole in his breast, and the fire in it
    im = Image.new('RGBA', (17, 16), (0, 0, 0, 0)); q = im.load(); Q = R(50); ed = {}
    for y in range(16):
        for x in range(17):
            a = math.atan2(y - 8, x - 8.5); r = math.hypot((x - 8.5) / 1.05, y - 8) / (6.4 + math.sin(a * 5 + 1) * 1.1 + math.sin(a * 3) * .7)
            if r < 1.12: q[x, y] = H('#181425' if r > .9 or pal[0] is None and r > .2 else pal[2] if r > .66 else pal[1] if r > .36 else pal[0] or '#3e2731') + (255,)
    for x, y in ((4, 9), (5, 10), (9, 5), (12, 9), (7, 11), (8, 11), (11, 6)): 
        if q[x, y][3]: q[x, y] = INK + (255,)   # clinker
    out(f'hearth{k}', im)

# ---- the arms
rock('uparm', lambda: Piece(22, 27, 7).limb((11, 7), 8.4, (11, 20), 7), 16, [(8, 4, 80, 14), (14, 12, 100, 10)])
rock('forearm', lambda: Piece(24, 28, 8).ball(12, 6, 7.4, 6).limb((12, 8), 8.6, (12, 21), 8).slab([(3, 13), (21, 13), (20, 17), (4, 17)], 3, 'steel', lift=5), 17, [(8, 3, 70, 10), (14, 18, 60, 8), (8, 19, 90, 8)])
rock('palm', lambda: Piece(20, 17, 9).slab([(4, 1), (16, 1), (19, 9), (16, 15), (4, 15), (1, 8)], 6), 18, [(7, 3, 60, 9)], facet=7)
rock('finger', lambda: Piece(8, 12, 10).limb((4, 3), 3.2, (4, 8.4), 2.9), 19, [(4, 2, 90, 4)], facet=0)
rock('tip', lambda: Piece(8, 11, 11).limb((4, 3), 3, (4, 7.4), 2.3), 20, [(4, 1, 90, 3)], facet=0)
one('thimble_far', Piece(9, 10, 12).slab([(1, 1), (8, 1), (7, 8), (5, 10), (3, 10), (1, 8)], 3, 'steel').do(rivets([(3, 3), (6, 3)])), ramp=FAR)   # what he has where two fingers were
def pauldron():   # the end of a boiler, cut down
    p = Piece(38, 27, 13).slab([(2, 16), (5, 6), (14, 1), (25, 1), (33, 6), (37, 17), (36, 24), (27, 21), (12, 21), (2, 25)], 9, 'steel')
    return p.do(rivets([(6, 19), (11, 17), (17, 16), (23, 16), (29, 18), (33, 21), (19, 5), (12, 7), (27, 8)])).do(smear(R(14), 22, 38, 24, ('#be4a2f', '#733e39', '#733e39', '#3a4466'))).do(seam([(7, 13), (14, 10), (24, 10), (32, 14)], '#3a4466', 1)).do(dots([(20, 12), (21, 12), (20, 13), (21, 14), (22, 13)], '#181425'))
both('pauldron', pauldron)
both('lame', lambda: Piece(30, 13, 15).slab([(1, 2), (29, 2), (28, 10), (22, 12), (8, 12), (2, 10)], 4, 'steel').do(rivets([(5, 8), (14, 9), (24, 8)])).do(smear(R(16), 9, 30, 11, ('#be4a2f', '#733e39'))))
one('strap', Piece(9, 34, 17).slab([(1, 0), (8, 0), (8, 34), (1, 34)], 2.6, 'hide').do(rivets([(4, 6), (4, 14), (4, 22)], '#feae34', '#733e39')))

# ---- the leather: a blaster's apron, scaled with iron; its sides; what is under it
def two(name, im, cut): w, h = im.size; out(name + 'a', im.crop((0, 0, w, cut + 1))); out(name + 'b', im.crop((0, cut - 1, w, h)))
def apron():
    w, h = 32, 35; Q = R(18); foot = [(w - 1, h - 6), (26, h - 1), (23, h - 6), (18, h), (13, h - 3), (10, h - 7), (6, h - 2), (1, h - 5)]
    p = Piece(w, h, 18).slab([(3, 0), (29, 0), (31, 16)] + foot + [(1, 16)], 5, 'hide')
    def scales(px, ins):
        for r in range(3):
            for c in range(-1, 5):
                x0, y0 = c * 7 + (r % 2) * 3 + 1, 3 + r * 6
                if (r, c) in ((1, 1), (3, 3), (2, 0)): continue   # some are gone
                for y in range(7):
                    for x in range(7):
                        if (abs(x - 3) + max(0, y - 3)) > 4: continue
                        ed = abs(x - 3) + max(0, y - 3) == 4 or y == 0; put(px, ins, x0 + x, y0 + y, '#181425' if ed else '#8b9bb4' if x < 3 and y < 3 else '#be4a2f' if (x * 3 + y * 5 + r + c) % 11 == 0 else '#5a6988' if y < 5 else '#3a4466')
    return p.do(scales).do(soot(Q, 1.1, w, h, .6)).do(seam([(3, 2), (28, 2)], '#ead4aa', 3)).do(seam([(3, 25), (28, 25)], '#733e39', 1)).paint(facet=0)
two('apron', apron(), 17)
def side(name, w, h, seed, mat='hide', far=False):
    Q = R(seed); foot = [(w * (1 - k / 5), h - (Q.uniform(3, 10) if k % 2 else Q.uniform(0, 2.4))) for k in range(6)]
    two(name, Piece(w, h, seed).slab([(2, 0), (w - 2, 0), (w, h * .4)] + foot + [(0, h * .4)], 4, mat).do(soot(Q, 1.2, w, h, .5)).do(seam([(3, 2), (3, h - 10)], '#ead4aa' if mat == 'hide' else '#3e2731', 3)).paint(facet=0, ramp=FAR if far else None), int(h * .5))
side('flap0', 17, 32, 21); side('flap1', 15, 27, 22); side('flap2', 18, 34, 23, far=True); side('flap3', 14, 28, 24, far=True)
for k, (w, h) in enumerate(((11, 26), (9, 21), (12, 30))): side(f'rag{k}', w, h, 26 + k, 'cloth')
one('belt', Piece(50, 9, 30).slab([(0, 1), (50, 0), (50, 7), (0, 8)], 3, 'hide').slab([(33, 0), (43, 0), (43, 9), (33, 9)], 2, 'brass', lift=3).do(dots([(36, 4), (37, 4), (38, 4), (39, 4), (36, 5), (37, 5), (38, 5), (39, 5), (36, 3), (39, 3)], '#3e2731')).do(rivets([(6, 4), (14, 4), (22, 4)], '#feae34', '#733e39')))
def sash():   # across his breast, with a loop for each stick
    p = Piece(62, 9, 31).slab([(0, 1), (62, 1), (62, 8), (0, 8)], 3, 'hide').do(seam([(1, 2), (61, 2)], '#ead4aa', 3)); return p
one('sash', sash())
one('loop', Piece(9, 5, 32).slab([(0, 0), (9, 0), (9, 5), (0, 5)], 1.6, 'hide').do(dots([(4, 2)], '#feae34')))
def stick(): return Piece(8, 20, 33).slab([(1, 3), (7, 3), (7, 20), (1, 20)], 3, 'red').slab([(1, 9), (7, 9), (7, 14), (1, 14)], 1.4, 'paper', lift=2).slab([(1, 2), (7, 2), (7, 5), (1, 5)], 1.4, 'paper', lift=1).limb((4, 0), 1, (4, 3), 1, 'hemp', lift=3).do(dots([(3, 11), (4, 11), (3, 12)], '#a22633'))
one('stick', stick()); one('stick_far', stick(), ramp=dict(red='sack', paper='tin', hemp='rope'))

# ---- his back: the keg, its bands; the crook, the cage and who is in it; the reel
def keg():
    p = Piece(34, 42, 40).slab([(6, 1), (28, 1), (33, 12), (34, 21), (33, 30), (28, 41), (6, 41), (1, 30), (0, 21), (1, 12)], 13, 'stave')
    for y in (5, 13, 28, 36): p.slab([(1 if 10 < y < 32 else 4, y - 1.6), (33 if 10 < y < 32 else 30, y - 1.6), (33 if 10 < y < 32 else 30, y + 1.8), (1 if 10 < y < 32 else 4, y + 1.8)], 1.8, 'steel', lift=9)
    def staves(px, ins):
        for i, x in enumerate((6, 11, 17, 23, 28)):
            for y in range(42):
                if y not in (4, 5, 6, 12, 13, 14, 27, 28, 29, 35, 36, 37): put(px, ins, x + round((x - 17) * .1 * math.sin(y / 42 * math.pi)), y, '#3e2731')
    def mark(px, ins):   # the guild's lamp, burnt in
        for y, r in enumerate(('..kkk..', '.k...k.', '.kkkkk.', '..k.k..', '..kkk..', '..k.k..', '.kkkkk.', '..kkk..')):
            for x, c in enumerate(r):
                if c == 'k': put(px, ins, 14 + x, 17 + y, '#181425')
    return p.do(staves).do(mark).do(smear(R(41), 10, 34, 40, ('#be4a2f', '#733e39')))
one('keg', keg())
one('keglid', Piece(26, 7, 42).ball(13, 3.5, 12.5, 3.2, 'stave').do(seam([(4, 3), (22, 3)], '#3e2731', 1)).do(dots([(12, 2), (13, 2)], '#181425')))
one('spile', Piece(9, 6, 43).slab([(0, 1), (6, 1), (6, 5), (0, 5)], 1.6, 'brass').ball(6, 3, 2.6, 2.6, 'brass', lift=1))
one('crook', Piece(30, 34, 44).limb((4, 34), 1.7, (4, 12), 1.6, 'iron').limb((4, 12), 1.6, (8, 4), 1.6, 'iron').limb((8, 4), 1.6, (16, 2), 1.5, 'iron').limb((16, 2), 1.5, (23, 5), 1.4, 'iron').limb((23, 5), 1.4, (24, 9), 1.2, 'iron').do(dots([(4, 20), (4, 21), (5, 26), (10, 3)], '#be4a2f')), bias=.3)
def cage(front):
    im = Image.new('RGBA', (22, 31), (0, 0, 0, 0)); q = im.load()
    def dot(x, y, c):
        if 0 <= x < 22 and 0 <= y < 31: q[int(x), int(y)] = H(c) + (255,)
    def top(x): return 13 - math.sqrt(max(0, 1 - ((x - 10.5) / 10) ** 2)) * 8.4
    if not front:
        for x in range(1, 21):
            for y in range(31):
                if top(x) <= y < 27 and (x + y) % 2 == 0: dot(x, y, '#181425')
        for x in (4, 8, 13, 17):
            for y in range(int(top(x)), 27): dot(x, y, '#3a4466')
        for x in range(5, 17): dot(x, 21, '#733e39')   # the perch
    else:
        for x in (1, 6, 15, 20):
            for y in range(int(top(x)), 27): dot(x, y, '#c0cbdc' if x < 10 else '#8b9bb4')
        for x in range(1, 21):
            dot(x, round(top(x)), '#8b9bb4'); dot(x, 13, '#8b9bb4' if x < 13 else '#5a6988')
        for x in range(0, 22):
            for y, c in ((26, '#fee761'), (27, '#feae34'), (28, '#b86f50'), (29, '#181425')): dot(x, y, c)
        for y in range(0, 4): dot(10, y, '#feae34'); dot(11, y, '#b86f50')
        for x in (9, 12): dot(x, 1, '#feae34'); dot(x, 2, '#feae34')
    return im
out('cageback', cage(False)); out('cagefront', cage(True))
rows('cagedoor', ['gggggggg', 'g..g..gg', 'g..g...g', 'g..g...g', 'g..g...g', 'g..g...g', 'g..g...g', 'g..g..wg', 'g..g...g', 'g..g...g', 'g..g...g', 'gggggggg'], {'g': '#c0cbdc', 'w': '#fee761'})
B = {'w': '#ffffff', 'c': '#c0cbdc', 'k': '#181425', 'y': '#feae34', 'g': '#8b9bb4', 'p': '#ead4aa'}
rows('bird0', ['......ww..', '.....wwkw.', '.....wwwyy', '..ccwwww..', 'ccccwwwp..', 'gccccwp...', '...cww....', '....y.y...'], B)
rows('bird1', ['...........', '.....ww....', '.....wkwy..', '..cwwwwwy..', '.cccwwwp...', 'gccccwpp...', '...cwww....', '....y.y....'], B)
rows('birdtuck', ['..........', '...cwww...', '..ccwwww..', '.cccwwwwp.', '.ccgccwwp.', '.gcccgwpp.', '..ccwwp...', '....y.y...'], B)
rows('birdup', ['cc....cc......', '.cc..ccc......', '.wcc.wcc..ww..', '..wccwcc.wwkw.', '...wwwwwwwwwyy', 'cccwwwwwwwp...', 'gg..wwwwpp....', '......yy......'], B)
rows('birddown', ['..........ww..', '.........wwkw.', 'cccwwwwwwwwwyy', 'gg.wwwwwwwwp..', '...wccwccpp...', '..wccwcc......', '.wcc.cc.......', '.cc..c........'], B)
def reel():
    p = Piece(26, 26, 45).ball(13, 13, 12, 12, 'stave', flat=.35); p.ball(13, 13, 3.4, 3.4, 'brass', lift=6)
    def spokes(px, ins):
        for x in range(26):
            for y in range(26):
                a, r = math.atan2(y - 12.5, x - 12.5), math.hypot(x - 12.5, y - 12.5)
                if 4 < r < 9.6 and abs(math.sin(a * 2.5)) > .42 and _ok(ins, x, y): px[x, y] = (0, 0, 0, 0)
    return p.do(spokes).do(rivets([(13, 3), (22, 10), (18, 21), (7, 21), (3, 10)], '#c0cbdc'))
one('reel', reel())
for k, r in enumerate((10.5, 8.6, 6.6)):
    p = Piece(24, 24, 46).ball(12, 12, r, r, 'hemp', flat=.5).do(lambda px, ins: [put(px, ins, x, y, '#b86f50') for x in range(24) for y in range(24) if int(math.hypot(x - 11.5, y - 11.5) * 1.0) % 2 == 0]); one(f'coil{k}', p)
one('reelarm', Piece(9, 20, 47).slab([(2, 0), (7, 0), (8, 20), (1, 20)], 2.4, 'iron').do(rivets([(4, 3), (4, 16)])))
one('crank', Piece(6, 13, 48).limb((3, 2), 1.7, (3, 9), 1.5, 'iron').ball(3, 10.4, 2.4, 2.2, 'stave', lift=2))
# what is on his belt: a horn, the tin, a pricker, and six checks, five of them holed
one('horn', Piece(24, 19, 50).limb((3, 4), 2, (8, 11), 3.4, 'paper').limb((8, 11), 3.4, (18, 12), 5, 'paper').slab([(17, 5), (22, 6), (22, 18), (16, 17)], 2, 'brass', lift=3).ball(3, 3, 2, 2, 'brass', lift=2).do(seam([(9, 14), (15, 16)], '#8b9bb4', 1)))
one('tinbox', Piece(16, 13, 51).slab([(0, 2), (16, 2), (16, 13), (0, 13)], 3, 'tin').slab([(0, 1), (16, 1), (16, 5), (0, 5)], 1.6, 'tin', lift=2).do(lambda px, ins: [put(px, ins, x, y, '#e43b44') for x in range(4, 12) for y in range(7, 11)]).do(dots([(6, 8), (8, 8), (10, 8), (7, 9), (9, 9)], '#ffffff')).do(dots([(2, 6), (13, 7), (13, 8), (2, 10)], '#be4a2f')))
one('pricker', Piece(7, 24, 52).ball(3.5, 3, 2.8, 2.6, 'cop').limb((3.5, 5), 1.1, (3.5, 22), .7, 'cop', lift=1), bias=.25)
for k in (0, 1):
    p = Piece(9, 10, 53).ball(4.5, 5.4, 4, 4, 'brass'); p.do(dots([(4, 5), (5, 5), (4, 6), (5, 6)] if k == 0 else [(4, 4), (4, 5), (4, 6), (4, 7)], '#181425' if k == 0 else '#733e39')); one(f'check{k}', p)

# ---- the head
def skull(): return Piece(34, 32, 60).slab([(6, 4), (16, 1), (26, 3), (30, 10), (30, 18), (26, 24), (16, 28), (7, 25), (2, 15)], 9, 'stone').slab([(23, 13), (30, 13), (33, 19), (31, 22), (24, 21)], 3, 'stone', lift=3).ball(14, 20, 6, 4, lift=4)
rock('skull', skull, 61, [(9, 5, 70, 16), (15, 19, 100, 9), (27, 20, 120, 8)], far=False, facet=9, skin='ash')
rows('sockets', ['..kkkkkk.kkkk.', '.kkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', 'kkkkkkkkkkkkk.', '.kkkkkk..kkk..', '..kkkk........'], E2)
for k, rs in enumerate((['.....', '.aaa.', '.....'], ['.aaa.', 'abdba', '.aaa.'], ['.aba.', 'abdba', 'bdwdb', 'abdba', '.aba.'], ['.abba.', 'abddba', 'bdwwdb', 'bdwwdb', 'abddba', '.abba.'], ['..abba..', '.abddba.', 'abdwwdba', 'bdwwwwdb', 'bdwwwwdb', 'abdwwdba', '.abddba.', '..abba..'])): rows(f'eye{k}', rs, {**E2, 'a': '#be4a2f', 'b': '#feae34', 'd': '#fee761'})
rock('jaw', lambda: Piece(29, 15, 62).slab([(1, 1), (26, 2), (28, 7), (22, 13), (8, 13), (1, 8)], 5, 'stone'), 63, [(8, 5, 20, 9), (18, 9, 10, 6)], far=False, facet=7, skin='ash')
rows('teethup', ['ggggggggggg', 'gwgwwgwgwwg', '.w.ww.w..w.'], {'g': '#5a6988', 'w': '#c0cbdc'}); rows('teethlow', ['w.ww.w.ww', 'wgwwgwgww', 'ggggggggg'], {'g': '#5a6988', 'w': '#c0cbdc'})
for k, (a, b) in enumerate((('#181425', '#181425'), ('#3e2731', '#a22633'), ('#a22633', '#f77622'), ('#f77622', '#fee761'))):
    im = Image.new('RGBA', (18, 9), (0, 0, 0, 0)); q = im.load()
    for y in range(9):
        for x in range(18):
            d = math.hypot((x - 8.5) / 9, (y - 4) / 4.6)
            if d < 1: q[x, y] = H(b if d < .55 else a) + (255,)
    out(f'maw{k}', im)
one('brow', Piece(20, 8, 64).slab([(0, 3), (10, 0), (19, 2), (18, 7), (3, 7)], 3, 'stone'), ramp=dict(stone='ash'))
# the helmet: a dome beaten out of boiler iron, combed, dented; a brim as wide as his shoulders; plates behind
def helm():
    p = Piece(52, 32, 70).slab([(2, 31), (3, 20), (9, 9), (19, 2), (31, 1), (42, 7), (49, 18), (50, 31)], 15, 'steel').limb((8, 13), 1.6, (24, 2.4), 2, 'steel', lift=13).limb((24, 2.4), 2, (43, 10), 1.6, 'steel', lift=13)
    p.slab([(2, 26), (50, 26), (50, 31), (2, 31)], 2.4, 'steel', lift=10)
    return p.do(seam([(26, 5), (21, 14), (19, 25)], '#3a4466', 1)).do(rivets([(24, 9), (20, 16), (18, 22), (5, 28), (13, 28), (21, 28), (29, 28), (37, 28), (45, 28)])).do(smear(R(71), 34, 50, 26, ('#be4a2f', '#733e39', '#733e39', '#be4a2f'), 2, 6)).do(dots([(33, 14), (34, 13), (35, 13), (36, 14), (34, 14), (35, 15)], '#3a4466')).do(dots([(33, 16), (34, 16), (35, 16), (36, 15)], '#c0cbdc')).do(crack(R(72), 40, 9, 9, -.2, 1, '#181425', '#c0cbdc'))
one('helm', helm())
one('brim', Piece(70, 11, 73).slab([(0, 5), (8, 2), (35, 0), (62, 2), (70, 5), (68, 9), (54, 8), (35, 7), (16, 8), (2, 9)], 3.6, 'steel').do(smear(R(74), 18, 70, 9, ('#be4a2f', '#733e39', '#3a4466'), 1, 2)).do(rivets([(8, 5), (20, 4), (50, 4), (62, 5)])).do(dots([(28, 7), (29, 7), (30, 6), (29, 6)], '#181425')))
one('under', Piece(56, 9, 75).slab([(0, 0), (56, 0), (52, 7), (4, 8)], 3, 'dark'))
for k in range(3): one(f'nape{k}', Piece(18 - k * 2, 10, 76 + k).slab([(1, 0), (17 - k * 2, 1), (16 - k * 2, 8), (3, 9), (0, 6)], 3, 'steel').do(rivets([(4, 5), (11 - k, 5)])).do(smear(R(79 + k), 5, 16, 8, ('#be4a2f', '#733e39'))), bias=-.15)
def gorget():   # the collar the helmet shuts down on
    p = Piece(52, 24, 80).slab([(1, 9), (9, 3), (24, 1), (42, 2), (51, 7), (49, 18), (38, 23), (14, 23), (3, 19)], 7, 'steel').slab([(1, 7), (9, 1), (24, 0), (42, 0), (51, 5), (51, 9), (42, 5), (24, 4), (9, 6), (1, 11)], 2.4, 'steel', lift=5)
    return p.do(rivets([(7, 14), (16, 17), (26, 18), (36, 17), (45, 13)])).do(smear(R(81), 22, 50, 22, ('#be4a2f', '#733e39', '#3a4466')))
one('gorget', gorget()); one('gorgetback', Piece(46, 14, 82).slab([(1, 4), (12, 1), (34, 0), (45, 3), (44, 13), (3, 13)], 4, 'dark'))
rock('neck', lambda: Piece(24, 18, 83).limb((12, 2), 10, (12, 15), 11), 84, [(12, 2, 90, 14)], far=False)
# the lamp on his helmet: the guild's
one('lampiron', Piece(14, 20, 85).slab([(3, 0), (11, 0), (12, 4), (2, 4)], 2, 'brass').slab([(1, 15), (13, 15), (13, 19), (1, 19)], 2, 'brass').limb((7, 0), 1.2, (7, 2), 1.2, 'iron', lift=3).cut([(3, 5), (11, 5), (11, 14), (3, 14)]))
rows('lampbars', ['f...f...f'] * 11, {'f': '#b86f50'})
for k, (a, b, c) in enumerate((('#262b44', '#262b44', '#3a4466'), ('#733e39', '#be4a2f', '#feae34'), ('#be4a2f', '#feae34', '#ffffff'))): rows(f'lamp{k}', ['.aaaaaaa.', 'aaabbbaaa', 'aabbbbbaa', 'aabbcbbaa', 'abbcccbba', 'abbcccbba', 'abbcccbba', 'aabbcbbaa', 'aabbbbbaa', 'aaabbbaaa', '.aaaaaaa.'], {'a': a, 'b': b, 'c': c})
# slow match: it hangs from the brim, plaited, and its ends burn
one('cord', Piece(6, 9, 90).slab([(1, 0), (5, 0), (5, 9), (1, 9)], 1.8, 'hemp').do(lambda px, ins: [put(px, ins, x, y, '#b86f50') for x in range(6) for y in range(9) if (x + y) % 3 == 0]))
one('cordknot', Piece(8, 7, 91).ball(4, 3.5, 3.6, 3, 'hemp').do(dots([(3, 3), (4, 4), (5, 3)], '#b86f50')))
rows('coal0', ['.ggg.', 'gkakg', 'kabak', '.kak.'], {'g': '#8b9bb4', 'k': '#3e2731', 'a': '#a22633', 'b': '#f77622'}); rows('coal1', ['.gcg.', 'gbdbg', 'bdwdb', 'bdwdb', '.bdb.'], {'g': '#c0cbdc', 'c': '#ead4aa', 'b': '#f77622', 'd': '#fee761', 'w': '#ffffff'}); rows('coalout', ['.ggg.', 'gkkkg', '.kkk.'], {'g': '#5a6988', 'k': '#181425'})

# ---- the rod: copper, so that it strikes no spark. A rammer at its foot; at its head, two jaws and the match
def rod():
    p = Piece(8, 62, 92).slab([(2, 0), (6, 0), (6, 62), (2, 62)], 2, 'cop')
    for y in (8, 18, 44, 56): p.slab([(1, y), (7, y), (7, y + 3), (1, y + 3)], 1.4, 'brass', lift=2)
    p.slab([(1, 22), (7, 22), (7, 42), (1, 42)], 2, 'hide', lift=2)
    return p.do(lambda px, ins: [put(px, ins, x, y, '#733e39') for x in range(8) for y in range(22, 42) if (x + y) % 4 == 0]).do(dots([(3, 13), (4, 14), (4, 48), (3, 49), (4, 52)], '#3e8948'))
one('rod', rod())
one('rammer', Piece(15, 16, 93).slab([(4, 0), (11, 0), (14, 6), (14, 14), (12, 16), (3, 16), (1, 14), (1, 6)], 4, 'cop').do(dots([(3, 13), (4, 14), (8, 14), (11, 13), (6, 15)], '#ead4aa')).do(dots([(5, 5), (5, 6), (6, 6), (10, 8)], '#3e8948')))
one('claw', Piece(8, 15, 94).limb((2.4, 14), 1.8, (5.4, 7), 1.6, 'brass').limb((5.4, 7), 1.6, (3, 1.4), 1.2, 'brass'))
one('wind', Piece(11, 13, 95).slab([(1, 0), (10, 0), (11, 6), (10, 13), (1, 13), (0, 6)], 4, 'hemp').do(lambda px, ins: [put(px, ins, x, y, '#b86f50') for x in range(11) for y in range(13) if (y + x // 4) % 3 == 0]))
rows('fuse', ['.eeee', 'eprpr', '.kkkk'], {'e': '#ead4aa', 'p': '#e4a672', 'r': '#b86f50', 'k': '#733e39'})
rows('ash', ['.....', 'gkkgk', '.k.k.'], {'g': '#5a6988', 'k': '#262b44'})
for k, rs in enumerate((['...w...', '...d...', '..ddd..', 'wddwddw', '..ddd..', '...d...', '...w...'], ['w.....w', '.d...d.', '..ddd..', '..dwd..', '..ddd..', '.d...d.', 'w.....w'], ['.......', '..d.w..', '.wddd..', '..dwwd.', '..ddd..', '.w..d..', '.......'])): rows(f'spark{k}', rs, {'w': '#ffffff', 'd': '#fee761'})
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
x = y = 4; row = 0; o = Image.new('RGBA', (430, 1200), H('#3a4466') + (255,))
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png'))
    if '_h' in n:
        if not n.endswith('_h3'): continue
        b = Image.open(os.path.join(OUT, n[:-3] + '.png')); b.alpha_composite(im); im = b
    if x + im.width > 426: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 430, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'shotfirer-pieces.png')); print(o.size)
