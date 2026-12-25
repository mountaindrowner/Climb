#!/usr/bin/env python3
"""The Shift-boss, in pieces, and his cart (phase 21). Run: python3 tools/shiftboss-parts.py [folder]. The rig that puts them
together and moves him is src/side/shiftboss-rig.js. All hang straight down from their joint, or stand; he faces right.
He called each shift down, and called it up again. The night shift went down thirty-one, and he has been calling them ever
since, up and down the line in the last cart: so long that he is what he called with. His chest is a bellows; his head is
the guild's speaking-horn, that opens like a flower; his eye is the shift's watch, and it is never yet twelve. He has all
their tags on him, thirty-one, by number. He will not say the shift is over, because they have not come up."""
import os, sys, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    navy='#181425 #262b44 #3a4466 #3a4466 #5a6988', fnavy='#181425 #181425 #262b44 #262b44 #3a4466', red='#3e2731 #a22633 #a22633 #e43b44 #e43b44', fred='#181425 #3e2731 #3e2731 #a22633 #a22633',
    brass='#733e39 #b86f50 #feae34 #fee761 #ffffff', dbrass='#3e2731 #733e39 #be4a2f #d77643 #feae34', fbrass='#181425 #3e2731 #733e39 #b86f50 #d77643', horn='#3e2731 #be4a2f #d77643 #feae34 #fee761', fhorn='#181425 #3e2731 #733e39 #be4a2f #d77643',
    hide='#3e2731 #733e39 #b86f50 #c28569 #e4a672', fhide='#181425 #3e2731 #3e2731 #733e39 #b86f50', pleat='#181425 #3e2731 #733e39 #b86f50 #e4a672', cord='#181425 #3e2731 #3e2731 #733e39 #733e39', fcord='#181425 #181425 #3e2731 #3e2731 #3e2731',
    steel='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', fsteel='#181425 #262b44 #3a4466 #3a4466 #5a6988', oak='#181425 #3e2731 #733e39 #b86f50 #c28569', foak='#181425 #181425 #3e2731 #3e2731 #733e39', ash='#733e39 #b86f50 #c28569 #e4a672 #ead4aa',
    felt='#181425 #181425 #262b44 #3a4466 #5a6988', tin='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff', green='#193c3e #265c42 #3e8948 #b86f50 #feae34', cloth='#733e39 #b86f50 #e4a672 #ead4aa #ffffff').items()})
FAR = dict(navy='fnavy', red='fred', hide='fhide', cord='fcord', steel='fsteel', brass='fbrass', horn='fhorn', oak='foak', pleat='fhide')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'shiftboss')
os.makedirs(OUT, exist_ok=True); R = random.Random; N = [0]
def out(name, im): im.save(os.path.join(OUT, name + '.png')); N[0] += 1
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
def buttons(pts):
    def f(px, ins):
        for x, y in pts: put(px, ins, x, y, '#fee761'); put(px, ins, x + 1, y, '#feae34'); put(px, ins, x, y + 1, '#feae34'); put(px, ins, x + 1, y + 1, '#733e39')
    return f
def smear(Q, n, w, h, cols, lo=1, hi=4):
    def f(px, ins):
        for _ in range(n):
            x, y, c = Q.randrange(w), Q.randrange(h), Q.choice(cols)
            for k in range(Q.randint(lo, hi)): put(px, ins, x, y + k, c)
    return f
RUST = ('#be4a2f', '#733e39', '#733e39'); SOOT = ('#181425', '#181425', '#262b44'); VERD = ('#3e8948', '#265c42')
def grain(Q, w, h, down=True, k=.5):
    def f(px, ins):
        for i in range(max(2, int((w if down else h) * k / 2))):
            a = Q.randrange(w if down else h); b = Q.randrange(h if down else w) - 6; n = Q.randint(7, 22)
            for j in range(n):
                c = a + round(math.sin((b + j) * .22 + i) * .8); x, y = (c, b + j) if down else (b + j, c)
                if _ok(ins, x, y): px[x, y] = H('#3e2731' if px[x, y][:3] not in (H('#3e2731'), INK) else '#181425') + (255,)
    return f
def rows(name, rs, pal):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im)
def disc(name, n, f, ink=True):
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); q = im.load(); c = (n - 1) / 2; M = {}
    for y in range(n):
        for x in range(n):
            v = f(math.hypot(x - c, y - c), math.atan2(y - c, x - c), x, y)
            if v: M[x, y] = v
    for (x, y), v in M.items(): q[x, y] = (INK if ink and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else H(v)) + (255,)
    out(name, im)
F3 = {'0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110',
      'N': '110101101101101', 'I': '111010010010111', 'G': '011100101101011', 'H': '101101111101101', 'T': '111010010010010', 'L': '100100100100111', 'A': '010101111101101', 'S': '011100010001110'}
def words(s, x, y, col, k=1, gap=1):
    def f(px, ins, x=x):
        for ch in s:
            for i, b in enumerate(F3.get(ch, '0' * 15)):
                if b == '1':
                    for a in range(k):
                        for c in range(k): put(px, ins, x + (i % 3) * k + a, y + (i // 3) * k + c, col)
            x += 3 * k + gap
    return f

# ---- his legs: moleskins tied under the knee, gaiters, and boots with iron on them
both('thigh', lambda: Piece(18, 25, 40).limb((9, 5), 7.6, (9, 20), 6, 'cord').do(seam([(5, 3), (5, 20)], '#181425', 2)).do(seam([(9, 2), (9, 22)], '#181425', 2)).do(seam([(13, 3), (13, 20)], '#181425', 2)))
both('knee', lambda: Piece(15, 13, 42).ball(7.5, 6.5, 6.8, 5.8, 'hide', flat=.8).do(seam([(3, 3), (11, 3)], '#ead4aa')).do(seam([(3, 9), (11, 9)], '#ead4aa')))
both('shin', lambda: Piece(15, 23, 44).limb((7.5, 4), 5.6, (7.5, 19), 5, 'hide').slab([(1, 4), (14, 4), (14, 7), (1, 7)], 1.4, 'brass', lift=5).do(rivets([(5, 10), (5, 13), (5, 16)], '#feae34', '#3e2731')).do(smear(R(45), 9, 15, 22, SOOT)))
both('boot', lambda: Piece(29, 16, 46).slab([(4, 0), (15, 0), (17, 5), (24, 7), (28, 11), (28, 15), (2, 15), (2, 7)], 5, 'hide').slab([(1, 12), (29, 12), (29, 16), (1, 16)], 1.4, 'steel', lift=3).slab([(21, 6), (26, 8), (28, 12), (20, 12)], 2, 'steel', lift=4).do(seam([(6, 3), (13, 3)], '#ead4aa')).do(seam([(7, 6), (15, 6)], '#ead4aa')).do(dots([(4, 15), (7, 15), (10, 15), (18, 15), (21, 15), (25, 15)], '#c0cbdc')))

# ---- the bellows that is his chest: a board under, a board over, and leather in folds between. What is in it shows when they part
one('belt', Piece(46, 14, 50).slab([(2, 2), (44, 1), (45, 11), (3, 13)], 4, 'hide').slab([(28, 0), (39, 0), (39, 13), (28, 13)], 2.4, 'brass', lift=4).cut([(32, 4), (35, 4), (35, 9), (32, 9)]).do(rivets([(7, 6), (13, 6), (19, 6)], '#feae34', '#3e2731')).do(seam([(4, 3), (26, 3)], '#e4a672', 3)))
one('board0', Piece(48, 10, 51).slab([(2, 1), (46, 0), (47, 6), (43, 9), (5, 9), (1, 6)], 3, 'oak').slab([(37, 0), (43, 0), (43, 9), (37, 9)], 1.6, 'brass', lift=3).slab([(5, 0), (10, 0), (10, 9), (5, 9)], 1.6, 'brass', lift=3).do(grain(R(52), 48, 10, False)))
def yoke():
    p = Piece(58, 17, 53).slab([(1, 8), (6, 2), (18, 0), (44, 0), (53, 3), (57, 9), (54, 15), (6, 16)], 5, 'oak')
    for x in (10, 40): p.slab([(x, 0), (x + 6, 0), (x + 6, 17), (x, 17)], 1.8, 'brass', lift=4)
    return p.do(grain(R(54), 58, 17, False)).do(rivets([(12, 4), (12, 12), (42, 4), (42, 12)], '#ffffff', '#733e39')).do(smear(R(55), 7, 58, 16, SOOT))
one('yoke', yoke())
WID = (36, 40, 44, 48)
for k, w in enumerate(WID):   # one fold: a ridge of leather, lit along its top, that sinks at each end; its corner shod with brass
    p = Piece(w, 11, 60 + k).slab([(4, 1), (w - 5, 1), (w - 1, 5.5), (w - 5, 10), (4, 10), (0, 5.5)], 5, 'pleat').slab([(w - 7, 1), (w - 4, 1), (w, 5.5), (w - 4, 10), (w - 7, 10)], 2, 'brass', lift=3)
    one(f'pleat{k}', p.do(seam([(5, 5), (w - 9, 5)], '#e4a672', 3)).do(smear(R(64 + k), 4, w, 9, SOOT, 1, 2)))
    one(f'pleatp{k}', Piece(w, 11, 60 + k).slab([(4, 1), (w - 5, 1), (w - 1, 5.5), (w - 5, 10), (4, 10), (0, 5.5)], 5, 'pleat').slab([(w - 7, 1), (w - 4, 1), (w, 5.5), (w - 4, 10), (w - 7, 10)], 2, 'brass', lift=3).slab([(14, 1), (24, 2), (25, 9), (13, 9)], 2, 'cord', lift=3).do(seam([(14, 2), (23, 2), (24, 8), (14, 8), (14, 2)], '#ead4aa', 2)))
for g, pal in enumerate((('#181425', '#181425', '#181425'), ('#733e39', '#3e2731', '#181425'), ('#feae34', '#f77622', '#733e39'), ('#ffffff', '#fee761', '#f77622'))):   # what he has left to call with
    im = Image.new('RGBA', (42, 12), (0, 0, 0, 0)); q = im.load()
    for y in range(12):
        for x in range(42):
            d = max(abs(x - 23) / 19, 0) + abs(y - 5.5) / 14
            if 1 < x < 41: q[x, y] = H(pal[0] if d < .5 else pal[1] if d < .85 or (d < .95 and (x + y) % 2) else pal[2]) + (255,)
    out(f'rift{g}', im)
def tear():   # from half: the third fold, burst along its length
    p = Piece(44, 13, 70).slab([(3, 2), (39, 1), (43, 6), (39, 12), (4, 11), (0, 6)], 5, 'pleat').cut([(8, 6), (13, 4), (17, 6), (22, 3), (27, 6), (33, 4), (37, 7), (32, 9), (27, 8), (21, 10), (15, 8), (11, 9)])
    return p.do(seam([(7, 4), (13, 2), (22, 1), (33, 2)], '#ead4aa', 3))
one('tear', tear())
one('buckle', Piece(8, 9, 71).slab([(0, 0), (8, 0), (8, 9), (0, 9)], 2, 'brass').cut([(3, 3), (5, 3), (5, 6), (3, 6)])); one('strap', Piece(6, 10, 72).slab([(0, 0), (6, 0), (6, 10), (0, 10)], 1.8, 'hide').do(dots([(2, 3), (2, 7)], '#181425'))); one('strapend', Piece(7, 11, 73).slab([(0, 0), (6, 0), (6, 6), (3, 11), (0, 7)], 1.8, 'hide').do(dots([(2, 2), (3, 5)], '#ead4aa')))

# ---- the guild's coat: a boss's, dark blue, brass-buttoned, lined with red. It has been slept in for two hundred years
def two(name, im, cut): w, h = im.size; out(name + 'a', im.crop((0, 0, w, cut + 1))); out(name + 'b', im.crop((0, cut - 1, w, h)))
def skirt(name, w, h, seed, far=False, lined=0, btn=False, mat='navy'):
    Q = R(seed); foot = [(w * (1 - k / 5), h - (Q.uniform(4, 9) if k % 2 else Q.uniform(0, 2))) for k in range(6)]; p = Piece(w, h, seed).slab([(1, 0), (w - 1, 0), (w, h * .4)] + foot + [(0, h * .4)], 4, mat)
    if lined: p.slab([(w - 1, 3), (w, h * .4), (w - 1, h - 4), (w - 5, h - 9), (w - 3, 6)] if lined > 0 else [(0, h * .4), (1, 3), (4, 6), (5, h - 9), (1, h - 5)], 2, 'red', lift=3)
    p.do(seam([(w // 2, 2), (w // 2 - 1, h - 9)], '#181425', 1)).do(smear(Q, 8, w, h, SOOT))
    if btn: p.do(buttons([(4, 5), (4, 12), (4, 19)]))
    two(name, p.paint(facet=0, ramp=FAR if far else None), int(h * .5))
skirt('tailback', 24, 42, 80, lined=1); skirt('tailnear', 22, 35, 81, lined=1, btn=True); skirt('tailfront', 16, 30, 82, lined=-1); skirt('tailfar', 24, 38, 83, far=True, lined=1); skirt('apron', 17, 24, 84, mat='hide'); skirt('ragr', 11, 22, 85, mat='red')
def side():   # the near side of it: it hangs from his shoulder, open, and the bellows is in front of it
    p = Piece(25, 50, 86).slab([(5, 0), (20, 2), (22, 14), (19, 30), (22, 48), (3, 49), (0, 26), (1, 8)], 6, 'navy').slab([(18, 1), (23, 3), (24, 15), (21, 30), (24, 48), (19, 48), (16, 30), (19, 14)], 2.4, 'red', lift=3)
    return p.do(buttons([(13, 9), (12, 18), (11, 27), (12, 36)])).do(seam([(7, 3), (5, 20), (6, 46)], '#181425', 1)).do(smear(R(87), 14, 24, 48, SOOT + ('#3a4466',)))
one('coatside', side())
one('coatback', Piece(30, 58, 88).slab([(12, 0), (25, 1), (29, 14), (28, 56), (4, 57), (0, 34), (3, 13)], 8, 'navy').do(seam([(12, 4), (7, 20), (8, 54)], '#181425', 1)).do(smear(R(89), 16, 28, 56, SOOT)), ramp=FAR)
one('coatfar', Piece(18, 48, 90).slab([(3, 0), (14, 2), (17, 20), (15, 47), (5, 46), (1, 20)], 5, 'navy').slab([(1, 2), (5, 1), (6, 20), (8, 46), (3, 45), (0, 20)], 2, 'red', lift=2), ramp=FAR)
one('collar', Piece(34, 25, 91).slab([(1, 24), (3, 9), (9, 1), (15, 0), (16, 9), (24, 17), (33, 19), (32, 24)], 5, 'navy').slab([(13, 1), (17, 0), (18, 9), (26, 16), (33, 18), (33, 21), (23, 20), (14, 11)], 2, 'red', lift=3).do(buttons([(7, 18)])).do(seam([(4, 12), (10, 4)], '#feae34', 2)))
one('collarfar', Piece(26, 20, 92).slab([(1, 19), (6, 8), (16, 1), (24, 0), (25, 10), (20, 19)], 4, 'navy').slab([(2, 19), (7, 9), (16, 3), (22, 3), (12, 13), (8, 19)], 2, 'red', lift=2), ramp=FAR)
both('epaul', lambda: Piece(26, 15, 93).slab([(2, 6), (8, 1), (18, 0), (25, 6), (24, 12), (13, 10), (3, 13)], 5, 'navy').slab([(3, 9), (13, 7), (24, 9), (24, 13), (13, 11), (3, 14)], 1.8, 'brass', lift=4).do(buttons([(12, 3)])))
one('fringe', Piece(5, 10, 94).slab([(0, 0), (5, 0), (4, 9), (1, 10)], 1.6, 'brass').do(seam([(2, 2), (2, 9)], '#b86f50', 1)))
both('uparm', lambda: Piece(18, 29, 95).limb((9, 6), 7, (9, 23), 5.8, 'navy').do(seam([(4, 9), (12, 12)], '#181425', 1)).do(seam([(5, 18), (13, 15)], '#181425', 1)).do(smear(R(96), 7, 18, 27, SOOT)))
both('forearm', lambda: Piece(18, 28, 97).limb((9, 5), 5.8, (9, 17), 5.6, 'navy').slab([(1, 15), (17, 15), (16, 25), (2, 25)], 4, 'red', lift=3).do(seam([(2, 15), (16, 15)], '#feae34', 1)).do(buttons([(5, 18), (10, 18)])).do(smear(R(98), 4, 18, 14, SOOT)))
both('palm', lambda: Piece(16, 14, 99).slab([(3, 0), (13, 0), (15, 7), (13, 13), (3, 13), (1, 7)], 5, 'hide').do(seam([(5, 5), (5, 10)], '#3e2731', 1)).do(seam([(9, 5), (9, 10)], '#3e2731', 1)))
both('finger', lambda: Piece(6, 10, 100).limb((3, 3), 2.6, (3, 7), 2.4, 'hide')); both('tip', lambda: Piece(6, 9, 101).limb((3, 2.6), 2.4, (3, 6), 1.9, 'hide').do(dots([(3, 6), (2, 6)], '#ead4aa')))

# ---- the thirty-one. A tag for each, by its number
for n in range(1, 32):
    s = str(n); p = Piece(11, 12, 110 + n).slab([(1, 3), (4, 0), (7, 0), (10, 3), (10, 11), (1, 11)], 2.4, 'dbrass' if n % 7 == 3 else 'brass')
    one(f'tag{n}', p.do(dots([(5, 1)], '#181425')).do(words(s, 4 if len(s) == 1 else 2, 4, '#3e2731')), bias=-.18)
rows('bead', ['.kk.', 'kgwk', 'kbgk', '.kk.'], {'k': '#3e2731', 'g': '#feae34', 'w': '#fee761', 'b': '#b86f50'})

# ---- the neck: a leather hose in five rings
for i in range(5):
    w = 24 - i * 1.6; W = math.ceil(w); one(f'neck{i}', Piece(W, 10, 145 + i).slab([(1, 2), (w - 2, 2), (w - .5, 5), (w - 2, 8), (1, 8), (0, 5)], 4, 'pleat').slab([(0, 6), (w, 6), (w, 9), (0, 9)], 1.4, 'brass' if i % 2 else 'dbrass', lift=2), bias=.05)

# ---- the head. The horn: an elbow, two lengths that slide out of one another, and a bell of seven leaves
def elbow():
    p = Piece(36, 36, 150).limb((14, 33), 9.6, (14, 20), 10.6, 'horn').ball(16, 17, 14.5, 14, 'horn', flat=.8).limb((16, 14), 10, (30, 12), 8.6, 'horn', lift=1)
    p.slab([(28, 2), (34, 3), (34, 22), (28, 23)], 2, 'brass', lift=6).slab([(2, 29), (26, 29), (26, 34), (2, 34)], 2, 'brass', lift=5)
    return p.do(rivets([(30, 6), (30, 12), (30, 18)], '#ffffff', '#733e39')).do(seam([(5, 9), (3, 17), (5, 26)], '#feae34', 1)).do(smear(R(151), 10, 34, 34, VERD + ('#733e39',), 1, 3)).do(crack(R(152), 9, 8, 7, -.4, 1, '#3e2731', '#fee761'))
one('elbow', elbow())
def tube(name, w, r0, r1, seed):
    h = int(r1 * 2) + 5; c = h / 2; p = Piece(w, h, seed).slab([(0, c - r0), (w - 4, c - r1), (w - 4, c + r1), (0, c + r0)], r0, 'horn').slab([(w - 6, c - r1 - 1.6), (w, c - r1 - 1.6), (w, c + r1 + 1.6), (w - 6, c + r1 + 1.6)], 2, 'brass', lift=4)
    one(name, p.do(smear(R(seed + 1), 5, w, h, VERD + ('#733e39',), 1, 3)))
tube('horn1', 19, 7.4, 8.6, 153); tube('horn2', 19, 8.6, 11, 155)
def leaf(w, h, seed, far=False, dent=False):   # it stands out to the right from its root; the lip rolls back
    c = w / 2; p = Piece(h, w, seed).slab([(0, c - w * .2), (h * .45, c - w * .3), (h * .8, c - w * .46), (h - 2, c - w * .46), (h, c), (h - 2, c + w * .46), (h * .8, c + w * .46), (h * .45, c + w * .3), (0, c + w * .2)], w * .4, 'horn').slab([(h - 5, c - w * .47), (h - 1, c - w * .42), (h, c), (h - 1, c + w * .42), (h - 5, c + w * .47), (h - 3.4, c)], 1.8, 'brass', lift=4)
    p.do(seam([(3, c), (h - 6, c)], '#fee761', 1)).do(seam([(3, c + 1), (h - 6, c + 1)], '#be4a2f', 1)).do(smear(R(seed + 3), 5, h, w, VERD + ('#733e39',), 1, 2))
    if dent: p.do(crack(R(seed), h * .5, 2, 9, .5, 1, '#3e2731', '#fee761'))
    return p.paint(facet=0, ramp=FAR if far else None)
out('leaf0', leaf(17, 34, 160)); out('leaf1', leaf(18, 31, 161, dent=True)); out('leaf2', leaf(18, 28, 162)); out('leaf_far', leaf(17, 32, 163, True))
for g, (a, b, c) in enumerate((('#181425', '#181425', '#262b44'), ('#3e2731', '#733e39', '#be4a2f'), ('#be4a2f', '#f77622', '#feae34'), ('#feae34', '#fee761', '#ffffff'))): disc(f'maw{g}', 31, lambda r, t, x, y, P=(a, b, c): None if r > 15 else P[2] if r < 6 else P[1] if r < 10 or (r < 11.4 and (x + y) % 2) else P[0], ink=False)
# the shift's watch, that is his eye: white enamel, twelve strokes, the last in red. Its case shuts over it
def dial(name, w, m, ink='#3a4466'):
    def f(r, a, x, y):
        if r > 9.6: return None
        if r > 8.7: return m
        k = (a + math.pi / 2) / (math.pi / 6); d = abs(k - round(k)) * math.pi / 6 * r
        if r > 6.2 and d < .75: return '#e43b44' if round(k) % 12 == 0 else ink
        return m if r > 8 and x < 8 else w
    disc(name, 21, f, ink=False)
dial('dial0', '#8b9bb4', '#5a6988'); dial('dial1', '#ffffff', '#c0cbdc'); dial('dial2', '#fee761', '#feae34', '#733e39'); dial('dial3', '#feae34', '#f77622', '#3e2731')
disc('case', 27, lambda r, a, x, y: None if r > 13.2 or r < 9 else ('#ffffff' if a < -1 and a > -2.4 else '#fee761' if a < 0 else '#b86f50') if r > 11.6 else '#feae34' if r > 10.2 else '#733e39')
one('crown', Piece(9, 11, 170).slab([(3, 5), (6, 5), (6, 11), (3, 11)], 1.4, 'brass').ball(4.5, 3.6, 4, 3.4, 'brass', lift=1).do(dots([(2, 3), (4, 3), (6, 3)], '#733e39')))
rows('mhand', ['.k.', 'kkk', '.k.', '.k.', '.k.', '.k.', '.k.', '.k.'], {'k': '#181425'}); rows('hhand', ['.k.', 'kkk', 'kkk', '.k.', '.k.'], {'k': '#181425'})
rows('pupil0', ['.k.', 'kkk', '.k.'], {'k': '#181425'}); rows('pupil1', ['.kk.', 'kwkk', 'kkkk', '.kk.'], {'k': '#181425', 'w': '#ffffff'}); rows('pupil2', ['.kkkk.', 'kwwkkk', 'kwkkkk', 'kkkkkk', 'kkkkkk', '.kkkk.'], {'k': '#181425', 'w': '#ffffff'}); rows('pupil3', ['..kkkk..', '.kkkkkk.', 'kkwwkkkk', 'kkwwkkkk', 'kkkkkkkk', 'kkkkkkwk', '.kkkkkk.', '..kkkk..'], {'k': '#181425', 'w': '#ffffff'})
def lid(name, up, c):
    im = Image.new('RGBA', (21, 21), (0, 0, 0, 0)); q = im.load()
    for y in range(21):
        for x in range(21):
            r = math.hypot(x - 10, y - 10); e = c - y if up else y - c
            if r < 10 and e >= 0: q[x, y] = H('#3e2731' if e == 0 else '#fee761' if e == 1 else '#feae34' if e < 5 else '#d77643' if e < 8 else '#b86f50') + (255,)
    out(name, im)
for k, c in enumerate((4, 7, 9, 12)): lid(f'lidup{k + 1}', True, c)
for k, c in enumerate((16, 13)): lid(f'lidlow{k + 1}', False, c)
rows('glass', ['..........k', '.........kw', '........k..', 'k......kw..', '.kk...k....', '...kkk.....', '....wkk....', '...k...kk..', '..kw.....k.', '.k.........', 'k..........'], {'k': '#3a4466', 'w': '#ffffff'})
one('brow', Piece(29, 10, 172).slab([(0, 5), (9, 1), (21, 0), (28, 4), (27, 9), (14, 6), (1, 9)], 3, 'brass').do(seam([(3, 6), (12, 3), (24, 4)], '#b86f50', 2)), bias=-.05)
def hat():   # hard felt, low in the crown, with the guild's badge
    p = Piece(42, 23, 173).slab([(7, 17), (8, 7), (14, 1), (26, 0), (33, 6), (35, 16)], 8, 'felt').slab([(6, 13), (35, 12), (36, 17), (6, 18)], 2, 'red', lift=4).slab([(0, 17), (8, 15), (34, 14), (42, 16), (41, 20), (22, 22), (2, 21)], 3, 'felt', lift=6)
    return p.ball(28, 10, 4.4, 4.6, 'brass', lift=8).do(dots([(28, 8), (28, 9), (28, 10), (27, 9), (29, 9), (28, 11), (27, 12), (29, 12)], '#733e39')).do(smear(R(174), 9, 40, 14, ('#181425', '#5a6988'), 1, 2)).do(dots([(13, 6), (14, 6), (13, 7), (18, 4)], '#181425'))
one('hat', hat())
def lamp(name, lit):   # the shift's lamp: it hangs from the lip of the horn
    p = Piece(13, 21, 175).ball(6.5, 3, 2.8, 2.6, 'brass').slab([(3, 4), (10, 4), (12, 8), (1, 8)], 2, 'brass', lift=1).slab([(1, 16), (12, 16), (12, 20), (1, 20)], 2, 'brass', lift=1).slab([(2, 8), (11, 8), (11, 16), (2, 16)], 3, 'tin')
    def f(px, ins):
        for y in range(8, 16):
            for x in range(3, 10): put(px, ins, x, y, ('#ffffff' if abs(x - 6) < 1.5 and y > 9 else '#fee761' if abs(x - 6) < 2.6 else '#feae34') if lit else '#262b44')
        for y in (8, 12, 15): put(px, ins, 6, y, '#733e39')
    one(name, p.do(f).do(dots([(6, 2)], '#181425')))
lamp('lamp0', False); lamp('lamp1', True)
one('hanger', Piece(6, 11, 177).limb((3, 1.5), 1.3, (3, 9), 1.2, 'steel'))

# ---- on his back, the signal: a post, two lenses and an arm. It shows which way the points will go
one('post', Piece(8, 50, 180).slab([(1, 0), (7, 0), (7, 50), (1, 50)], 2.6, 'steel').do(seam([(4, 2), (4, 48)], '#3a4466', 6)).do(smear(R(181), 14, 8, 48, RUST))); one('post2', Piece(6, 44, 182).slab([(1, 0), (5, 0), (5, 44), (1, 44)], 2, 'steel').do(smear(R(183), 10, 6, 42, RUST)))
one('socket', Piece(17, 22, 184).slab([(2, 1), (15, 1), (16, 20), (1, 20)], 3, 'hide').slab([(1, 4), (16, 4), (16, 8), (1, 8)], 1.6, 'brass', lift=3).slab([(1, 14), (16, 14), (16, 18), (1, 18)], 1.6, 'brass', lift=3))
def arm():   # red, a white bar near its end, and the end cut like a fish's tail
    p = Piece(43, 14, 185).slab([(0, 4), (8, 2), (42, 1), (37, 7), (42, 13), (8, 12), (0, 10)], 2.4, 'red').ball(5, 7, 4.6, 4.6, 'steel', lift=2)
    return p.do(lambda px, ins: [put(px, ins, x, y, '#ffffff' if y < 9 else '#c0cbdc') for x in range(29, 34) for y in range(1, 13)]).do(smear(R(186), 8, 38, 12, ('#a22633', '#733e39'))).do(rivets([(5, 6)]))
one('arm', arm())
def lens(name, a, b): one(name, Piece(13, 24, 187).slab([(3, 0), (10, 0), (12, 6), (12, 18), (10, 24), (3, 24), (1, 18), (1, 6)], 3, 'steel').do(lambda px, ins: [put(px, ins, x, y, ('#ffffff' if (x - 5) ** 2 + (y - c + 1) ** 2 < 2 else v)) for c, v in ((6, a), (17, b)) for y in range(c - 4, c + 5) for x in range(2, 11) if (x - 6) ** 2 + (y - c) ** 2 < 14]))
lens('lens0', '#3e2731', '#193c3e'); lens('lensr', '#e43b44', '#193c3e'); lens('lensg', '#3e2731', '#63c74d')
one('cap', Piece(12, 13, 189).ball(6, 4, 3.4, 3.6, 'brass').slab([(1, 7), (11, 7), (11, 12), (1, 12)], 2, 'steel', lift=1)); one('wire', Piece(3, 9, 190).slab([(0, 0), (3, 0), (3, 9), (0, 9)], 1, 'steel'))
skirt('flag', 13, 26, 191, mat='red')

# ---- the shovel: longer than the hero. The blade is worn bright along its edge
one('shaft', Piece(8, 58, 200).slab([(1, 0), (7, 0), (7, 58), (1, 58)], 2.8, 'ash').do(grain(R(201), 8, 58, True, .5)).do(seam([(2, 22), (6, 22), (2, 24), (6, 24), (2, 26), (6, 26)], '#733e39', 1)))
one('grip', Piece(19, 13, 202).limb((4, 4), 3.2, (15, 4), 3.2, 'ash').slab([(6, 4), (13, 4), (12, 13), (7, 13)], 2, 'steel', lift=1))
def blade():
    p = Piece(29, 37, 203).slab([(10, 0), (19, 0), (19, 9), (27, 10), (28, 25), (23, 33), (14.5, 36), (6, 33), (1, 25), (2, 10), (10, 9)], 6, 'steel').limb((14.5, 1), 4, (14.5, 15), 2.6, 'steel', lift=4)
    def edge(px, ins):
        for x in range(29):
            y = next((y for y in range(36, 0, -1) if _ok(ins, x, y)), None)
            if y and y > 20: put(px, ins, x, y, '#ffffff'); put(px, ins, x, y - 1, '#c0cbdc')
    return p.do(smear(R(204), 24, 28, 26, RUST)).do(edge).do(rivets([(14, 4)], '#ffffff', '#181425'))
one('blade', blade())

# ---- about his belt: the book he marks them off in, its pencil, his keys, a snap-tin, a can of cold tea
def book(): return Piece(17, 21, 210).slab([(1, 1), (15, 0), (16, 19), (2, 20)], 3, 'red').slab([(13, 1), (16, 1), (16, 19), (13, 19)], 1, 'cloth', lift=2).slab([(1, 1), (4, 1), (4, 20), (1, 20)], 1.6, 'hide', lift=2).do(words('31', 6, 7, '#fee761'))
one('book', book()); one('pencil', Piece(5, 13, 211).slab([(1, 0), (4, 0), (4, 9), (2.5, 13), (1, 9)], 1.4, 'red').do(dots([(2, 10), (2, 11)], '#ead4aa')))
rows('keys', ['...kkkk...', '..kgwwgk..', '..kg..gk..', '..kggggk..', '...kkkk...', '..kskksk..', '..ks.kksk.', '.ks...ks.k', '.ks...ks..', '.kss..kssk', '.ks...ks..', '.kss..kssk', '..k....k..'], {'k': '#181425', 'g': '#8b9bb4', 'w': '#c0cbdc', 's': '#8b9bb4'})
one('tin', Piece(15, 17, 212).slab([(1, 4), (4, 1), (11, 1), (14, 4), (14, 16), (1, 16)], 4, 'tin').do(seam([(2, 8), (12, 8)], '#3a4466', 1)).do(smear(R(213), 6, 14, 15, RUST)))
one('can', Piece(15, 20, 214).limb((4, 5), 1.2, (7.5, 1.4), 1.2, 'steel').limb((7.5, 1.4), 1.2, (11, 5), 1.2, 'steel').slab([(2, 5), (13, 5), (14, 18), (1, 18)], 4, 'green').do(seam([(2, 8), (13, 8)], '#feae34', 1)))

# ---- the last cart: a tub of oak in iron, with what the night shift left in it
def wheel(r, a, x, y):
    if r > 10.4: return None
    k = a / (2 * math.pi / 5); s = abs(k + .035 * r - round(k + .035 * r)) * (2 * math.pi / 5) * r
    if r > 9: return '#c0cbdc'
    if r > 7: return '#5a6988'
    if r < 2: return '#feae34'
    if r < 3.6: return '#8b9bb4'
    return '#8b9bb4' if s < .8 else '#5a6988' if s < 1.7 else '#181425'
disc('wheel', 23, wheel); disc('wheel_far', 23, lambda r, a, x, y: {'#c0cbdc': '#5a6988', '#5a6988': '#262b44', '#8b9bb4': '#3a4466', '#feae34': '#733e39'}.get(wheel(r, a, x, y), wheel(r, a, x, y)))
def tub():
    p = Piece(94, 33, 220).slab([(1, 1), (93, 1), (87, 31), (7, 31)], 4, 'oak')
    for x in (12, 43, 76): p.slab([(x, 0), (x + 7, 0), (x + 6, 33), (x + 1, 33)], 1.8, 'steel', lift=4)
    p.slab([(0, 0), (94, 0), (93.4, 5), (.6, 5)], 2, 'steel', lift=6).slab([(6, 27), (88, 27), (87, 32), (7, 32)], 2, 'steel', lift=5)
    def planks(px, ins):
        for y in (12, 20):
            for x in range(94):
                if _ok(ins, x, y) and px[x, y][:3] not in (H('#5a6988'), H('#8b9bb4'), H('#c0cbdc'), H('#3a4466')): px[x, y] = H('#181425') + (255,)
    return p.do(grain(R(221), 94, 33, False, .5)).do(planks).do(rivets([(x + 3, y) for x in (12, 43, 76) for y in (2, 9, 17, 24, 29)] + [(x, 2) for x in (4, 28, 60, 90)])).do(smear(R(222), 40, 92, 31, RUST + SOOT)).do(crack(R(223), 66, 6, 11, -.4, 1, '#181425', '#c28569'))
one('tub', tub())
def name(): return Piece(46, 14, 224).slab([(0, 0), (46, 0), (46, 14), (0, 14)], 2, 'cloth').do(words('NIGHT', 4, 2, '#181425', 2, 2)).do(smear(R(225), 12, 45, 13, ('#c28569', '#b86f50', '#e4a672'), 1, 3)).do(dots([(2, 2), (43, 2), (2, 11), (43, 11)], '#5a6988'))
one('name', name())
im = Image.new('RGBA', (90, 13), (0, 0, 0, 0)); q = im.load(); [q.__setitem__((x, y), H('#5a6988' if y == 1 else '#181425' if y == 0 or x in (0, 89) else '#3e2731' if y < 5 and x % 9 else '#181425') + (255,)) for y in range(13) for x in range(90)]; out('tubback', im)
one('sill', Piece(100, 11, 226).slab([(1, 1), (99, 1), (99, 9), (1, 9)], 3.4, 'oak').slab([(0, 0), (7, 0), (7, 11), (0, 11)], 1.8, 'steel', lift=3).slab([(93, 0), (100, 0), (100, 11), (93, 11)], 1.8, 'steel', lift=3).do(grain(R(227), 100, 11, False)).do(rivets([(3, 3), (96, 3), (24, 4), (74, 4)])))
one('buffer', Piece(15, 15, 228).slab([(0, 4), (9, 4), (9, 11), (0, 11)], 2.4, 'steel').slab([(8, 0), (13, 1), (15, 7), (13, 14), (8, 15)], 2.6, 'steel', lift=3).do(smear(R(229), 7, 15, 14, RUST)))
one('axle', Piece(17, 15, 230).slab([(1, 0), (16, 0), (14, 9), (11, 14), (6, 14), (3, 9)], 3, 'steel').ball(8.5, 8, 3.6, 3.6, 'brass', lift=4).do(smear(R(231), 6, 16, 13, RUST)))
one('shoe', Piece(9, 15, 232).slab([(0, 0), (7, 0), (9, 7), (7, 15), (0, 15)], 2.4, 'hide').do(seam([(7, 2), (7, 13)], '#181425', 1))); one('rod', Piece(4, 26, 233).slab([(0, 0), (4, 0), (4, 26), (0, 26)], 1.4, 'steel'))
one('lever', Piece(9, 47, 234).slab([(2, 10), (7, 10), (7, 47), (2, 47)], 2, 'steel').limb((4.5, 3), 3, (4.5, 11), 3, 'hide', lift=2).do(smear(R(235), 12, 9, 45, RUST))); one('quad', Piece(27, 13, 236).slab([(0, 9), (5, 2), (13.5, 0), (22, 2), (27, 9), (24, 12), (13, 6), (3, 12)], 2, 'steel').do(seam([(4, 4), (9, 2), (18, 2), (23, 4)], '#181425', 2)))
def tail(name, lit): one(name, Piece(12, 18, 237).ball(6, 2.6, 2.4, 2.2, 'steel').slab([(1, 4), (11, 4), (11, 17), (1, 17)], 2.6, 'steel', lift=1).do(lambda px, ins: [put(px, ins, x, y, ('#ffffff' if (x - 5) ** 2 + (y - 9) ** 2 < 2 else '#e43b44') if lit else '#3e2731') for y in range(6, 15) for x in range(2, 10) if (x - 5.5) ** 2 + (y - 10) ** 2 < 15]))
tail('tail1', True)
rows('link', ['.kkkk.', 'kgwwgk', 'kwkkgk', 'kwkkgk', 'kgggsk', '.kkkk.', '..gs..', '..gs..'], {'k': '#181425', 'g': '#8b9bb4', 'w': '#c0cbdc', 's': '#5a6988'}); one('coupling', Piece(13, 19, 238).limb((4, 2), 2, (4, 10), 2.2, 'steel').limb((4, 10), 2.2, (7, 15), 2.4, 'steel').limb((7, 15), 2.4, (10.6, 11), 1.8, 'steel').do(smear(R(239), 6, 12, 18, RUST)))
def helm(seed, k): return Piece(24, 15, seed).slab([(4, 11), (5, 5), (10, 1), (15, 1), (19, 5), (20, 11)], 6, k).slab([(0, 11), (24, 10), (23, 14), (1, 14)], 2, k, lift=4).slab([(18, 4), (23, 4), (23, 10), (18, 10)], 1.6, 'brass', lift=6).do(smear(R(seed + 1), 9, 22, 12, RUST + SOOT)).do(dots([(20, 6), (21, 6), (20, 7), (21, 7)], '#181425'))
one('helm0', helm(240, 'steel')); one('helm1', helm(242, 'hide')); one('helm2', helm(244, 'navy'))
def pick(): return Piece(37, 56, 246).slab([(15.5, 6), (21, 6), (21, 56), (15.5, 56)], 2.4, 'ash').limb((1, 14), 1.2, (12, 5), 2.6, 'steel', lift=2).limb((12, 5), 2.6, (25, 5), 2.8, 'steel', lift=2).limb((25, 5), 2.8, (36, 13), 1.2, 'steel', lift=2).slab([(13.6, 1), (23, 1), (23, 10), (13.6, 10)], 2.4, 'steel', lift=4).do(smear(R(247), 10, 36, 14, RUST)).do(grain(R(248), 37, 56, True, .3))
one('pick', pick()); one('haft', Piece(8, 50, 249).slab([(1, 0), (7, 0), (7, 50), (1, 50)], 2.6, 'ash').slab([(0, 0), (8, 0), (8, 5), (0, 5)], 1.6, 'steel', lift=2).do(grain(R(250), 8, 50, True, .5)))
one('coil', Piece(25, 23, 251).ball(12.5, 11.5, 12, 11, 'cloth', flat=.4).do(lambda px, ins: [put(px, ins, x, y, '#b86f50' if (x + y) % 3 else '#733e39') for x in range(25) for y in range(23) if int(math.hypot(x - 12, y - 11)) % 3 == 0]).cut([(9, 8), (16, 8), (16, 15), (9, 15)]))
one('coatroll', Piece(33, 17, 252).ball(16, 8.5, 15.5, 8, 'navy').slab([(8, 0), (12, 0), (12, 17), (8, 17)], 1.6, 'hide', lift=5).slab([(21, 0), (25, 0), (25, 17), (21, 17)], 1.6, 'hide', lift=5).do(buttons([(15, 6)])).do(smear(R(253), 7, 32, 15, SOOT)))
print(N[0], 'pictures')
