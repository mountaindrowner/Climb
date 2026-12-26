#!/usr/bin/env python3
"""The Night-Lantern, in pieces (phase 21). Run: python3 tools/nightlantern-parts.py [folder]. The rig that puts them together
and moves him is src/side/nightlantern-rig.js. All hang straight down from their joint, or stand; he faces right.
On clouded nights the astronomers lit their sky indoors: a globe with a hole in it for every star they had counted, and a lamp
in it, under a dark dome. He turned it for them. The night the star fell they gave him a piece of lead, and he stopped its hole.
Nobody has told him that the clouds have gone, so he has not stopped turning it. He hangs in the cage of it, behind the globe, with
two arms for the wheel and two for the lamp; he wears the moon, because there has to be one; and what he has burned to keep the lamp
in has run down over all of it."""
import os, sys, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    plum='#181425 #3e2731 #68386c #68386c #b55088', fplum='#181425 #181425 #3e2731 #3e2731 #68386c', lining='#181425 #124e89 #124e89 #0099db #2ce8f5', flining='#181425 #262b44 #262b44 #124e89 #124e89',
    enamel='#181425 #262b44 #124e89 #124e89 #0099db', gilt='#733e39 #b86f50 #feae34 #fee761 #ffffff', fgilt='#181425 #3e2731 #733e39 #b86f50 #d77643', old='#3e2731 #733e39 #b86f50 #d77643 #feae34',
    silver='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff', fsilver='#181425 #262b44 #3a4466 #5a6988 #8b9bb4', lead='#181425 #262b44 #3a4466 #5a6988 #8b9bb4', wax='#b86f50 #e4a672 #ead4aa #ead4aa #ffffff', fwax='#3e2731 #733e39 #b86f50 #c28569 #e4a672',
    linen='#5a6988 #8b9bb4 #c0cbdc #c0cbdc #ffffff', flinen='#181425 #3a4466 #5a6988 #5a6988 #8b9bb4', bone='#733e39 #c28569 #e4a672 #ead4aa #ffffff', fbone='#181425 #3e2731 #733e39 #b86f50 #c28569', hide='#3e2731 #733e39 #b86f50 #c28569 #e4a672', fhide='#181425 #3e2731 #3e2731 #733e39 #b86f50',
    page='#b86f50 #e4a672 #ead4aa #ead4aa #ffffff', ink='#181425 #181425 #262b44 #262b44 #3a4466').items()})
FAR = dict(plum='fplum', lining='flining', gilt='fgilt', old='fgilt', silver='fsilver', wax='fwax', linen='flinen', bone='fbone', hide='fhide')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'nightlantern')
os.makedirs(OUT, exist_ok=True); R = random.Random; N = [0]
def out(name, im): im.save(os.path.join(OUT, name + '.png')); N[0] += 1
def _ok(ins, x, y):
    try: return ins(x, y)
    except IndexError: return False
def put(px, ins, x, y, c):
    if _ok(ins, x, y): px[x, y] = H(c) + (255,)
def one(name, p, **k): k.setdefault('facet', 0); out(name, p.paint(**k))
def both(name, make, **k): k.setdefault('facet', 0); out(name, make().paint(**k)); out(name + '_far', make().paint(ramp=FAR, **k))
def seam(pts, col='#181425', step=1):
    def f(px, ins):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for k in range(0, int(n) + 1, step): put(px, ins, round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n), col)
    return f
def smear(Q, n, w, h, cols, lo=1, hi=4):
    def f(px, ins):
        for _ in range(n):
            x, y, c = Q.randrange(w), Q.randrange(h), Q.choice(cols)
            for k in range(Q.randint(lo, hi)): put(px, ins, x, y + k, c)
    return f
def star(px, ins, x, y, k, col='#c0cbdc', hi='#ffffff'):   # 0 a point, 1 a small cross, 2 a star with four long arms
    put(px, ins, x, y, hi if k else col)
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        for i in range(1, k + 1): put(px, ins, x + a * i, y + b * i, col if i == 1 else '#8b9bb4')
def stars(Q, n, w, h, big=.2, x0=2, y0=2, far=False):   # sewn on the cloth in silver thread, some of them joined
    def f(px, ins):
        P = []
        for _ in range(n):
            x, y = Q.randrange(x0, max(x0 + 1, w - 2)), Q.randrange(y0, max(y0 + 1, h - 2))
            if all(math.hypot(x - a, y - b) > 5 for a, b in P): P.append((x, y))
        if not far:
            for (a, b), (c, d) in zip(P, P[1:]):
                L = math.hypot(c - a, d - b)
                if L < 16:
                    for k in range(2, int(L) - 1, 2): put(px, ins, round(a + (c - a) * k / L), round(b + (d - b) * k / L), '#8b9bb4')
        for i, (x, y) in enumerate(P): star(px, ins, x, y, 0 if far else 1 if Q.random() < big else 0, '#5a6988' if far else '#c0cbdc', '#8b9bb4' if far else '#ffffff')
    return f
VERD = ('#3e8948', '#265c42', '#265c42'); SOOT = ('#181425', '#181425', '#3e2731')
def rows(name, rs, pal):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im)
def disc(name, n, f, ink=True):   # f(r, angle, x, y) -> a colour, or nothing
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); q = im.load(); c = (n - 1) / 2; M = {}
    for y in range(n):
        for x in range(n):
            v = f(math.hypot(x - c, y - c), math.atan2(y - c, x - c), x, y)
            if v: M[x, y] = v
    for (x, y), v in M.items(): q[x, y] = (INK if ink and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else H(v)) + (255,)
    out(name, im)

# ---- the cage of it: a chain, a smoke-bell with candle-ends all round its lip, two long rods, and what has run down
rows('link', ['.kkkk.', 'kgwwgk', 'kwkkgk', 'kwkkgk', 'kwkkgk', 'kgggsk', '.kkkk.'], {'k': '#181425', 'g': '#b86f50', 'w': '#feae34', 's': '#733e39'}); rows('link2', ['.kk.', 'kwgk', 'kwgk', 'kwgk', 'kgsk', 'kgsk', '.kk.'], {'k': '#181425', 'g': '#b86f50', 'w': '#feae34', 's': '#733e39'})
def bell():
    p = Piece(78, 35, 10).slab([(39, 0), (47, 3), (52, 9), (64, 15), (73, 24), (77, 31), (1, 31), (5, 24), (14, 15), (26, 9), (31, 3)], 13, 'old').slab([(0, 28), (78, 28), (77, 34), (1, 34)], 2.2, 'gilt', lift=8).slab([(26, 8), (52, 8), (54, 12), (24, 12)], 2, 'gilt', lift=10)
    def ribs(px, ins):
        for k in range(-3, 4):
            for y in range(12, 28):
                x = round(39 + k * (3.6 + (y - 8) * .46)); put(px, ins, x, y, '#733e39'); put(px, ins, x + 1, y, '#feae34' if k < 2 else '#d77643')
        for k in range(-3, 3):   # a star cut in each gore: the lamp's own light comes up through it
            x = round(39 + (k + .5) * (3.6 + 12 * .46 + 1)); star(px, ins, x + 1, 21, 1, '#3e2731', '#181425')
    return p.do(smear(R(11), 26, 76, 27, VERD + ('#733e39',), 1, 5)).do(ribs).do(dots([(x, 31) for x in range(5, 76, 6)], '#733e39'))
one('bell', bell()); one('eye', Piece(17, 18, 12).ball(8.5, 8.5, 8, 8, 'gilt', flat=.5).cut([(5, 5), (12, 5), (12, 12), (5, 12)]))
one('rod', Piece(6, 31, 13).slab([(1, 0), (5, 0), (5, 31), (1, 31)], 2.2, 'old').do(smear(R(14), 5, 6, 30, VERD + ('#733e39',)))); one('knop', Piece(10, 10, 15).ball(5, 5, 4.6, 4.2, 'gilt'))
for i, (w, h) in enumerate(((7, 10), (8, 14), (7, 7))): one(f'cand{i}', Piece(w, h, 16 + i).slab([(1, 1), (w - 1, 1), (w - .6, h), (.4, h)], 2.6, 'wax').do(dots([(w // 2, 0), (w // 2, 1)], '#181425')))
FL = {'r': '#be4a2f', 'o': '#f77622', 'y': '#feae34', 'l': '#fee761', 'w': '#ffffff'}
rows('fl0', ['..o..', '..o..', '.oyo.', '.oyo.', 'oylyo', 'oywyo', '.owo.'], FL); rows('fl1', ['.o...', '.oo..', '.oyo.', 'oyyo.', 'oylyo', 'oywyo', '.owo.'], FL); rows('fl2', ['...o.', '..oo.', '.oyo.', '.oyyo', 'oylyo', 'oywyo', '.owo.'], FL); rows('smk', ['.k.', 'k..', '.k.', '..k', '.k.'], {'k': '#5a6988'})
def drip(name, w, h, seed):   # it has run down, and stopped, and run down over that
    Q = R(seed); p = Piece(w, h, seed); n = max(2, w // 5)
    for i in range(n):
        x = (i + .5) * w / n; L = Q.uniform(.45, 1) * h - 3; p.limb((x, 1), w / n * .75, (x + Q.uniform(-.6, .6), L), 1.3, 'wax').ball(x, L, 1.7, 2.2, 'wax', lift=1)
    one(name, p.do(smear(Q, w // 2, w, h, ('#e4a672', '#ffffff'), 1, 5)))
drip('wax0', 16, 13, 20); drip('wax1', 22, 19, 21); drip('wax2', 13, 24, 22); drip('wax3', 28, 16, 23); drip('wax4', 9, 17, 24); rows('drop', ['.w.', '.w.', 'wyw', 'wyo', '.o.'], {'w': '#ffffff', 'y': '#ead4aa', 'o': '#e4a672'})
for i, (n, c) in enumerate(((9, 'fgilt'), (11, 'lining'), (13, 'gilt'), (8, 'silver'), (12, 'bone'))):   # little worlds, on wires, off the lip
    p = Piece(n, n, 30 + i).ball(n / 2, n / 2, n / 2 - .3, n / 2 - .3, c); one(f'world{i}', p.do(seam([(1, n // 2), (n - 2, n // 2 - 1)], '#733e39' if i in (0, 2) else '#3a4466')) if i != 3 else p)
disc('band', 21, lambda r, a, x, y: None if not 7.8 < math.hypot((x - 10), (y - 10) * 3.4) < 10.4 else '#feae34' if y >= 10 else '#b86f50'); rows('wire', ['k', 'g', 'k', 'g', 'k', 'g', 'k', 'g'], {'k': '#3a4466', 'g': '#8b9bb4'})

# ---- the globe. The ball of it stands still in its own light; the sky on it goes round
GR = 34
def ball():
    p = Piece(70, 70, 40).ball(35, 35, 34.4, 34.4, 'enamel')
    def shade(px, ins):
        for y in range(70):
            for x in range(70):
                d = math.hypot(x - 35, y - 35)
                if d < 33.5 and d > 26 and (x + y) % 2 and x > 30 and y > 30: put(px, ins, x, y, '#181425')
        for x, y in ((20, 13), (21, 12), (22, 12), (23, 11), (19, 14), (18, 16)): put(px, ins, x, y, '#ffffff')
        for x, y in ((24, 11), (25, 10), (18, 17), (17, 19), (20, 14)): put(px, ins, x, y, '#2ce8f5')
    return p.do(shade)
one('globe', ball())
Q = R(41); CON = []   # what is engraved on it, in gilt: five figures and the lines between
for k in range(6):
    a = k * math.pi / 3 + .3; P = [(35 + math.cos(a + Q.uniform(-.34, .34)) * r, 35 + math.sin(a + Q.uniform(-.34, .34)) * r) for r in (14, 19, 24, 28)]; CON.append(P)
def sky(name, lit):   # lit: 0 the lamp is out; 1 low; 2 as it burns; 3 flaring
    im = Image.new('RGBA', (70, 70), (0, 0, 0, 0)); q = im.load()
    def dot(x, y, c):
        if math.hypot(x - 34.5, y - 34.5) < 32: q[int(x), int(y)] = H(c) + (255,)
    for k in range(6):   # the gores it is made in
        a = k * math.pi / 3
        for r in range(9, 32): dot(35 + math.cos(a) * r, 35 + math.sin(a) * r, '#b86f50' if r % 4 else '#feae34')
    for r in (10.5, 26):
        for i in range(int(r * 6.4)):
            a = i / (r * 6.4) * 2 * math.pi
            if i % 3: dot(35 + math.cos(a) * r, 35 + math.sin(a) * r, '#733e39' if r > 20 else '#b86f50')
    A, B, C = (('#262b44', '#181425', None), ('#733e39', '#f77622', None), ('#feae34', '#fee761', '#f77622'), ('#fee761', '#ffffff', '#feae34'))[lit]
    for P in CON:
        for (a, b), (c, d) in zip(P, P[1:]):
            L = math.hypot(c - a, d - b)
            for t in range(1, int(L), 2): dot(a + (c - a) * t / L, b + (d - b) * t / L, '#5a6988' if lit < 3 else '#8b9bb4')
        for i, (x, y) in enumerate(P):
            dot(x, y, B)
            for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1)): dot(x + u, y + v, A)
            if C and i % 2: [dot(x + u, y + v, C) for u, v in ((2, 0), (-2, 0), (0, 2), (0, -2))]
    out(name, im)
for l in range(4): sky(f'sky{l}', l)
def ring(name, r0, r1, f): disc(name, int(r1 * 2) + 3, lambda r, a, x, y: None if not r0 < r < r1 else f(r, a, x, y))
def lit(a): return (math.cos(a + 2.1) + 1) / 2   # which side of a ring has the light on it
def tick(n, w): return lambda a, r: abs(a / (2 * math.pi / n) - round(a / (2 * math.pi / n))) * (2 * math.pi / n) * r < w
t72, t12 = tick(72, .5), tick(12, .9)
ring('merid', 35.5, 42.5, lambda r, a, x, y: '#181425' if 38 < r < 41 and t72(a, r) and not t12(a, r) else '#733e39' if t12(a, r) and r > 37.6 else '#ffffff' if r > 41 and lit(a) > .9 else '#fee761' if lit(a) > .72 else '#feae34' if lit(a) > .38 else '#b86f50')   # it hangs, and does not turn: the degrees are on it
ring('wheel', 47, 52, lambda r, a, x, y: '#e4a672' if r > 50.4 and lit(a) > .5 else '#3e2731' if t12(a + math.pi / 12, r) else '#b86f50' if lit(a) > .4 else '#733e39')   # oak, worn where he takes hold
ring('eclip', 19.5, 23, lambda r, a, x, y: '#ffffff' if t12(a, r) else '#c0cbdc' if lit(a) > .5 else '#8b9bb4')   # silver, and it goes the other way
one('spoke', Piece(7, 14, 43).slab([(1, 0), (6, 0), (5, 14), (2, 14)], 2, 'gilt')); one('grip', Piece(8, 15, 44).slab([(2, 0), (6, 0), (6, 4), (2, 4)], 1.4, 'gilt').limb((4, 5), 2.6, (4, 11), 3.3, 'hide', lift=1).do(dots([(3, 7), (3, 10)], '#ead4aa')))
disc('hub', 19, lambda r, a, x, y: None if r > 6.6 + 2.4 * abs(math.cos(a * 4)) else '#ffffff' if r < 1.2 else '#733e39' if 2.6 < r < 3.6 else '#fee761' if lit(a) > .55 else '#feae34' if lit(a) > .25 else '#b86f50')
rows('sun', ['...y...', '.y.l.y.', '..lll..', 'yllwlly', '..lll..', '.y.l.y.', '...y...'], {'y': '#feae34', 'l': '#fee761', 'w': '#ffffff'}); rows('luna', ['.www.', 'wwg..', 'wg...', 'wwg..', '.www.'], {'w': '#ffffff', 'g': '#8b9bb4'})
for g, (a, b, c) in enumerate((('#181425', '#262b44', '#262b44'), ('#733e39', '#be4a2f', '#f77622'), ('#f77622', '#feae34', '#fee761'), ('#feae34', '#fee761', '#ffffff'))):   # the mouth of a star, at the rim: a short brass throat, and the light in it
    p = Piece(13, 13, 45).slab([(2, 0), (11, 0), (12.6, 11), (.4, 11)], 2.4, 'gilt').slab([(0, 9), (13, 9), (13, 13), (0, 13)], 1.6, 'old', lift=2)
    one(f'port{g}', p.do(lambda px, ins, P=(a, b, c): [put(px, ins, x, y, P[2] if abs(x - 6) < 1 + (y - 3) * .1 else P[1] if abs(x - 6) < 2 + (y - 3) * .14 else P[0]) for y in range(3, 12) for x in range(3, 10)]).do(lambda px, ins, P=(a, b, c): [px.__setitem__((x, 12), H(P[2] if abs(x - 6) < 2 else P[1]) + (255,)) for x in range(3, 10)]))
one('lead', Piece(17, 14, 46).slab([(3, 0), (14, 0), (15, 7), (2, 7)], 2.2, 'gilt').slab([(1, 5), (16, 4), (17, 10), (13, 13), (5, 14), (0, 10)], 4.4, 'lead', lift=3).do(seam([(4, 8), (8, 10), (12, 8)], '#8b9bb4')).do(dots([(6, 7), (11, 11), (13, 6)], '#c0cbdc')).do(seam([(3, 11), (6, 12)], '#181425')))   # beaten in with the heel of a hand
one('plug', Piece(15, 12, 47).slab([(1, 4), (4, 0), (11, 0), (14, 4), (13, 9), (8, 12), (2, 9)], 4.4, 'lead').do(seam([(4, 4), (8, 6), (11, 4)], '#c0cbdc')).do(dots([(5, 3), (9, 9)], '#ffffff')))
one('pluglit', Piece(15, 12, 47).slab([(1, 4), (4, 0), (11, 0), (14, 4), (13, 9), (8, 12), (2, 9)], 4.4, 'lead').do(seam([(4, 4), (8, 6), (11, 4)], '#c0cbdc')).do(dots([(5, 3), (9, 9)], '#ffffff')), ramp=dict(lead='silver'))   # held up to the moon
one('frame', Piece(27, 27, 48).slab([(3, 0), (24, 0), (26, 26), (1, 26)], 3, 'gilt').cut([(7, 5), (20, 5), (21, 22), (6, 22)]).do(dots([(4, 3), (22, 3), (3, 13), (23, 13), (3, 23), (23, 23)], '#733e39')))
def door():
    p = Piece(17, 20, 49).slab([(1, 0), (16, 0), (16.6, 19), (.4, 19)], 2.8, 'old').ball(13.4, 10, 2, 2, 'gilt', lift=3)
    return p.do(lambda px, ins: star(px, ins, 7, 9, 2, '#fee761', '#ffffff')).do(seam([(3, 3), (13, 3)], '#feae34')).do(seam([(3, 16), (13, 16)], '#733e39'))
one('door', door()); one('dooredge', Piece(6, 20, 50).slab([(1, 0), (5, 0), (5, 20), (1, 20)], 1.6, 'gilt'))
for g, P in enumerate((('#181425', '#181425', '#262b44', '#262b44'), ('#3e2731', '#733e39', '#be4a2f', '#f77622'), ('#be4a2f', '#f77622', '#feae34', '#ffffff'), ('#feae34', '#fee761', '#ffffff', '#ffffff'))):   # through the little door: the lamp
    im = Image.new('RGBA', (15, 19), (0, 0, 0, 0)); q = im.load()
    for y in range(19):
        for x in range(15):
            d = math.hypot((x - 7) * 1.5, y - 10 + (0 if y > 10 else (10 - y) * .3)); q[x, y] = H(P[3] if d < 3 else P[2] if d < 5.4 else P[1] if d < 8 or (d < 9.4 and (x + y) % 2) else P[0]) + (255,)
    for y in range(12, 19): q[7, y] = H('#181425') + (255,)
    out(f'heart{g}', im)

# ---- him. A gown the colour of the hour after sunset, with the sky sewn on it, and he has been in it since
def two(name, im, cut): w, h = im.size; out(name + 'a', im.crop((0, 0, w, cut + 1))); out(name + 'b', im.crop((0, cut - 1, w, h)))
def gown(name, w, h, seed, far=False, lined=0, n=3, mat='plum', top=.7):   # a length of it in n joints, frayed at the foot
    Q = R(seed); foot = [(w * (1 - k / 6), h - (Q.uniform(5, 13) if k % 2 else Q.uniform(0, 3))) for k in range(7)]; t = w * (1 - top) / 2; p = Piece(w, h, seed).slab([(t, 0), (w - t, 0), (w, h * .45)] + foot + [(0, h * .45)], 5, mat)
    if lined: p.slab([(w - t - 1, 2), (w, h * .45), (w - 1, h - 9), (w - 5, h - 14), (w - 4, h * .4)] if lined > 0 else [(t + 1, 2), (4, h * .4), (5, h - 14), (1, h - 9), (0, h * .45)], 2, 'lining', lift=3)
    for x in (w * .3, w * .62): p.do(seam([(x, 4), (x + Q.uniform(-2, 2), h * .5), (x + Q.uniform(-3, 3), h - 12)], '#3e2731' if not far else '#181425'))
    p.do(stars(Q, int(w * h / 95), w, h - 8, .25, far=far)).do(smear(Q, w // 3, w, h, ('#3e2731',), 2, 6)); im = p.paint(facet=0, ramp=FAR if far else None); c = h / n
    for i in range(n): out(f'{name}{i}', im.crop((0, max(0, round(i * c) - 1), w, min(h, round((i + 1) * c) + 1))))
gown('gownN', 34, 84, 60, lined=1); gown('gownM', 30, 96, 61); gown('gownB', 32, 90, 62, lined=-1); gown('gownF', 34, 80, 63, far=True, lined=1); gown('gownG', 30, 92, 64, far=True); gown('sash', 13, 66, 65, mat='lining', top=1)
def trunk():
    p = Piece(52, 54, 66).slab([(12, 2), (28, 0), (41, 6), (48, 18), (47, 38), (44, 54), (10, 54), (4, 38), (2, 20)], 15, 'plum').slab([(33, 2), (41, 6), (48, 18), (47, 38), (44, 54), (37, 54), (40, 36), (40, 18)], 3, 'lining', lift=5)
    p.do(seam([(14, 8), (10, 24), (14, 50)], '#3e2731')).do(seam([(24, 10), (22, 28), (25, 52)], '#3e2731')).do(seam([(33, 12), (33, 30), (32, 52)], '#3e2731'))
    return p.do(stars(R(67), 24, 39, 52, .3)).do(dots([(35, 16), (36, 24), (36, 32), (35, 40)], '#fee761')).do(dots([(36, 16), (37, 24), (37, 32), (36, 40)], '#b86f50'))
one('trunk', trunk()); one('trunkfar', Piece(34, 48, 68).slab([(6, 2), (24, 0), (32, 16), (30, 48), (4, 48), (0, 20)], 10, 'plum').do(stars(R(69), 9, 32, 46, .2, far=True)), ramp=FAR)
def ruff(name, n, w, h, seed, far=False):   # the astronomers' collar: linen, starched once
    Q = R(seed); p = Piece(w, h, seed)
    for i in range(n): x = (i + .5) * w / n; p.ball(x, h / 2 + math.sin(i * 1.7) * 1.1, w / n * .8, h / 2 - .6, 'linen', rot=(i - n / 2) * 4, lift=i % 2 * 1.5)
    one(name, p.do(smear(Q, 9, w, h, ('#5a6988', '#8b9bb4', '#e4a672'), 1, 3)), ramp=FAR if far else None)
ruff('ruff', 8, 42, 15, 70); ruff('rufffar', 6, 34, 13, 71, True); 
both('cape', lambda: Piece(32, 24, 73).slab([(4, 5), (12, 0), (24, 1), (31, 9), (29, 21), (24, 17), (19, 23), (13, 18), (7, 24), (1, 16)], 7, 'plum').slab([(1, 14), (7, 21), (13, 15), (19, 20), (24, 14), (30, 18), (29, 22), (24, 18), (19, 24), (13, 19), (7, 24), (0, 18)], 1.6, 'gilt', lift=4).do(lambda px, ins: [star(px, ins, 10, 8, 1), star(px, ins, 20, 6, 2), star(px, ins, 24, 12, 0)]))
both('uparm', lambda: Piece(17, 41, 74).limb((8.5, 7), 6.6, (8.5, 35), 4.8, 'plum').do(seam([(4, 10), (11, 14)], '#3e2731')).do(seam([(5, 20), (12, 18)], '#3e2731')).do(seam([(5, 29), (11, 31)], '#3e2731')).do(stars(R(75), 7, 15, 38, .2)))
both('forearm', lambda: Piece(15, 41, 76).limb((7.5, 5), 5, (7.5, 35), 3.4, 'plum').slab([(2, 30), (13, 30), (12, 38), (3, 38)], 2.4, 'linen', lift=3).do(seam([(4, 9), (10, 12)], '#3e2731')).do(seam([(4, 20), (10, 18)], '#3e2731')).do(stars(R(77), 5, 13, 28, .1)))
both('cuff', lambda: Piece(18, 32, 78).slab([(3, 0), (14, 0), (17, 14), (16, 27), (12, 24), (9, 32), (6, 25), (2, 28), (0, 12)], 4, 'plum').slab([(12, 2), (17, 14), (16, 27), (13, 24), (13, 12)], 2, 'lining', lift=3).do(stars(R(79), 7, 13, 26, .3)))
both('elbowp', lambda: Piece(12, 12, 80).ball(6, 6, 5.6, 5.4, 'hide', flat=.7).do(seam([(2, 5), (9, 5)], '#ead4aa', 2)))
both('palm', lambda: Piece(14, 15, 81).slab([(4, 0), (10, 0), (13, 8), (11, 14), (3, 14), (1, 8)], 4.4, 'bone').do(seam([(4, 6), (4, 11)], '#733e39')).do(seam([(7, 6), (7, 11)], '#733e39')).do(dots([(10, 7), (10, 9)], '#733e39')))
both('finger', lambda: Piece(6, 13, 82).limb((3, 2.6), 2.4, (3, 10), 1.9, 'bone').do(dots([(3, 9), (2, 9)], '#733e39'))); both('tip', lambda: Piece(5, 12, 83).limb((2.5, 2.2), 2, (2.5, 9.4), 1.3, 'bone').do(dots([(2, 9), (2, 10)], '#ffffff')))
both('thigh', lambda: Piece(15, 40, 84).limb((7.5, 6), 5.6, (7.5, 34), 4, 'linen').do(lambda px, ins: [put(px, ins, x, y, '#68386c') for y in range(3, 40) if y % 8 < 3 for x in range(15)]))
both('shin', lambda: Piece(13, 44, 85).limb((6.5, 5), 4.8, (6.5, 12), 4.6, 'linen').limb((6.5, 12), 4.6, (6.5, 39), 2.6, 'linen').do(lambda px, ins: [put(px, ins, x, y, '#68386c') for y in range(3, 44) if y % 8 < 3 for x in range(13)]))
both('shoe', lambda: Piece(30, 15, 86).slab([(2, 0), (11, 0), (14, 6), (23, 7), (29, 2), (28, 9), (22, 13), (3, 14), (0, 8)], 4, 'lining').slab([(1, 0), (12, 0), (12, 3), (1, 4)], 1.6, 'gilt', lift=3).do(lambda px, ins: star(px, ins, 9, 8, 1)))

# ---- the neck, and the moon he wears. It is silver, and thin, and it was made for a stage
for i in range(5):
    w = 17 - i * .9; W = math.ceil(w); one(f'neck{i}', Piece(W, 11, 90 + i).slab([(1, 1), (w - 1, 0), (w, 6), (w - 1, 10), (1, 11), (0, 5)], 4, 'linen').do(seam([(2, 4), (W - 3, 2)], '#5a6988')).do(seam([(2, 8), (W - 3, 6)], '#5a6988')))
def moon():
    M = 60; p = Piece(44, M, 100); c, r = 27.5, 29.4; pts = []
    for k in range(25): a = math.radians(-68 - k * (224 / 24)); pts.append((c + math.cos(a) * r, 30 + math.sin(a) * r))
    # the face is the inside of the crescent: brow, the deep of the eye, the long nose, the lip. The chin is its own piece
    pts += [(33, 50), (29, 47), (31, 43), (29, 40.5), (32, 39), (30.5, 37), (40, 34.5), (41.5, 32), (35, 25), (30, 21), (28, 18.5), (31, 14), (33, 9)]
    p.slab(pts, 8, 'silver')
    def eng(px, ins):
        for k in range(17):   # rays engraved round the back of it
            a = math.radians(100 + k * 10)
            for q in range(23, 28): put(px, ins, round(c + math.cos(a) * q), round(30 + math.sin(a) * q), '#5a6988' if q % 2 else '#8b9bb4')
        for x, y, q in ((9, 20, 2.6), (7, 33, 1.8), (14, 43, 2.8), (17, 11, 2), (13, 28, 1.4)):
            for v in range(-3, 4):
                for u in range(-3, 4):
                    d = math.hypot(u, v)
                    if d < q: put(px, ins, x + u, y + v, '#5a6988' if u + v < 0 else '#8b9bb4')
                    elif d < q + .8 and u + v > 0: put(px, ins, x + u, y + v, '#ffffff')
        for x, y in ((35, 27), (36, 28), (37, 29), (38, 30), (39, 31), (34, 26)): put(px, ins, x, y, '#ffffff')
        for x, y in ((33, 36), (34, 35), (35, 35), (36, 34)): put(px, ins, x, y, '#5a6988')
        put(px, ins, 36, 33, '#181425'); put(px, ins, 37, 33, '#181425')
        for x, y in ((21, 37), (22, 38), (23, 40), (23, 42), (22, 44)): put(px, ins, x, y, '#5a6988')   # the fold by the mouth
        for x, y in ((25, 41), (27, 41), (26, 41), (28, 41)): put(px, ins, x, y, '#3a4466')
    return p.do(smear(R(101), 18, 26, 58, ('#8b9bb4', '#5a6988'), 1, 4)).do(eng)
def jaw():   # his jaw is the foot of the moon, sawn off and hung again on a pin: he has had to speak
    im = moon().paint(facet=0); q = im.load(); lo = Image.new('RGBA', im.size, (0, 0, 0, 0)); l = lo.load(); J = lambda x, y: y > 41 and x > 15 - (y - 41) * .15
    for y in range(im.height):
        for x in range(im.width):
            if q[x, y][3] and J(x, y): l[x, y] = q[x, y]; q[x, y] = (0, 0, 0, 0)
    for k, m in ((im, q), (lo, l)):
        E = [(x, y) for y in range(im.height) for x in range(im.width) if m[x, y][3] and any(0 <= x + a < im.width and 0 <= y + b < im.height and not m[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in E: m[x, y] = INK + (255,)
    out('moon', im); out('jaw', lo.crop((10, 40, 44, 60)))
jaw()
one('mouthin', Piece(16, 12, 104).slab([(0, 0), (15, 0), (14, 11), (2, 11)], 3, 'ink'))
one('browm', Piece(21, 9, 105).slab([(0, 5), (6, 1), (15, 0), (20, 4), (18, 8), (10, 5), (1, 8)], 3, 'silver').do(seam([(3, 5), (10, 2), (17, 4)], '#ffffff')))
def eye(name, k):   # k: 0 out, 1 low, 2 as he looks, 3 wide with it
    pal = (('#181425', '#262b44', '#262b44'), ('#181425', '#124e89', '#0099db'), ('#124e89', '#0099db', '#2ce8f5'), ('#0099db', '#2ce8f5', '#ffffff'))[k]; disc(name, 15, lambda r, a, x, y: None if r > 7.2 else '#181425' if r > 5.8 else pal[0] if r > 4.4 else pal[1] if r > 2.4 else pal[2], ink=False)
for k in range(4): eye(f'eyeb{k}', k)
rows('pup', ['.kk.', 'kwkk', 'kkkk', '.kk.'], {'k': '#181425', 'w': '#ffffff'}); rows('pups', ['kk', 'kk'], {'k': '#181425'}); rows('star', ['...w...', '...w...', '..www..', 'wwwwwww', '..www..', '...w...', '...w...'], {'w': '#ffffff'})
def lid(name, c, up=True):
    im = Image.new('RGBA', (15, 15), (0, 0, 0, 0)); q = im.load()
    for y in range(15):
        for x in range(15):
            e = c + (x - 7) * .12 - y if up else y - c
            if math.hypot(x - 7, y - 7) < 7.3 and e >= 0: q[x, y] = H('#181425' if e < 1 else '#ffffff' if e < 2 else '#c0cbdc' if e < 5 else '#8b9bb4') + (255,)
    out(name, im)
for k, c in enumerate((4, 6, 8, 11)): lid(f'lid{k + 1}', c)
lid('lidlow', 10, False)
rows('tear', ['..k', '.k.', 'k..', '.k.', '..k', '.k.', 'k..', 'k..', '.k.'], {'k': '#181425'})
CAPW = (30, 26, 21, 17, 13)   # the night-cap, in five, and the weight that keeps it straight down
for i, w in enumerate(CAPW): p = Piece(w, 19, 110 + i).slab([(0, 0), (w, 0), (w - 2, 18), (2, 18)], 6, 'plum').do(seam([(w * .35, 2), (w * .42, 17)], '#3e2731')).do(stars(R(111 + i), 4, w, 17, .5)); one(f'cap{i}', p.do(smear(R(115 + i), 3, w, 17, ('#3e2731',), 2, 5)))
one('capband', Piece(37, 11, 120).slab([(1, 4), (12, 0), (28, 0), (36, 4), (35, 9), (24, 7), (11, 8), (2, 11)], 3, 'lining').do(dots([(6, 5), (12, 3), (18, 3), (24, 3), (30, 4)], '#ffffff'))); one('bob', Piece(12, 19, 121).ball(6, 4, 3.2, 3, 'gilt').slab([(1, 7), (11, 7), (10, 12), (6, 19), (2, 12)], 3.4, 'gilt', lift=1))

# ---- what he keeps the lamp with. The trimmers: scissors, with a box on the blade for the end of the wick
one('trimA', Piece(17, 62, 130).ball(6, 6, 5.6, 5.6, 'silver', flat=.5).cut([(4, 4), (8, 4), (8, 8), (4, 8)]).limb((8, 10), 2, (10, 26), 2.4, 'silver', lift=1).slab([(8, 25), (13, 25), (13, 44), (10.4, 61), (8.6, 44)], 2, 'silver', lift=2).do(seam([(12, 28), (12, 46), (11, 56)], '#ffffff')).do(smear(R(131), 9, 15, 58, SOOT)))
one('trimB', Piece(19, 60, 132).ball(12, 6, 5.6, 5.6, 'silver', flat=.5).cut([(10, 4), (14, 4), (14, 8), (10, 8)]).limb((10, 10), 2, (8, 26), 2.4, 'silver', lift=1).slab([(5, 25), (10, 25), (9.6, 44), (8, 59), (5, 44)], 2, 'silver', lift=2).slab([(0, 30), (8, 29), (8, 43), (0, 42)], 2.4, 'old', lift=5).do(dots([(2, 32), (6, 32), (2, 40), (6, 40)], '#fee761')).do(smear(R(133), 9, 15, 58, SOOT)))
one('screw', Piece(7, 7, 134).ball(3.5, 3.5, 3.2, 3.2, 'gilt'))
# and the pole, with a taper at the end of it to light with, and a cone to put out with
one('pole', Piece(7, 52, 135).slab([(1.4, 0), (5.6, 0), (5.6, 52), (1.4, 52)], 2.2, 'hide').do(seam([(1, 12), (5, 12), (1, 14), (5, 14)], '#feae34'))); one('fork', Piece(23, 20, 136).limb((4, 2), 2.2, (4, 12), 2, 'gilt').limb((4, 7), 2, (17, 9), 1.8, 'gilt').slab([(1, 11), (7, 11), (6, 20), (2, 20)], 1.6, 'gilt', lift=1))
one('cone', Piece(13, 15, 137).slab([(5, 0), (8, 0), (13, 14), (0, 14)], 4, 'old').slab([(0, 11), (13, 11), (13, 15), (0, 15)], 1.4, 'gilt', lift=3)); one('taper', Piece(5, 14, 138).slab([(1, 0), (4, 0), (4, 14), (1, 14)], 1.6, 'wax'))

# ---- about his belt and on his back
one('hglass', Piece(15, 23, 140).slab([(1, 0), (14, 0), (14, 4), (1, 4)], 1.8, 'hide').slab([(1, 19), (14, 19), (14, 23), (1, 23)], 1.8, 'hide').slab([(3, 4), (12, 4), (8, 11.5), (12, 19), (3, 19), (7, 11.5)], 3, 'silver').do(lambda px, ins: [put(px, ins, x, y, '#feae34') for y in (15, 16, 17, 18) for x in range(5, 11)] + [put(px, ins, 7, y, '#fee761') for y in range(9, 15)]))
one('tome', Piece(19, 23, 141).slab([(1, 1), (17, 0), (18, 21), (2, 22)], 3, 'lining').slab([(15, 1), (18, 1), (18, 21), (15, 21)], 1, 'page', lift=2).do(lambda px, ins: star(px, ins, 8, 10, 2, '#fee761', '#ffffff')).do(seam([(4, 3), (13, 3)], '#feae34')).do(seam([(4, 19), (13, 19)], '#feae34')))
one('quad', Piece(24, 23, 142).slab([(1, 0), (5, 0), (22, 16), (20, 20), (11, 22), (1, 21)], 2.4, 'gilt').cut([(5, 6), (15, 15), (5, 17)]).do(dots([(4, 19), (7, 19), (10, 20), (13, 19), (16, 18), (18, 17)], '#733e39'))); one('candles', Piece(17, 24, 143).slab([(1, 4), (5, 4), (5, 24), (1, 24)], 2, 'wax').slab([(6, 2), (10, 2), (10, 23), (6, 23)], 2, 'wax', lift=1).slab([(11, 5), (16, 5), (16, 24), (11, 24)], 2, 'wax').slab([(0, 11), (17, 11), (17, 14), (0, 14)], 1.4, 'lining', lift=4).do(dots([(3, 5), (8, 3), (13, 6)], '#181425')))
rows('keys', ['..kkkk..', '.kgwwgk.', '.kg..gk.', '.kggggk.', '..kkkk..', '..ks.ks.', '..ks..ks', '.ks...ks', '.kss..ks', '.ks..kss', '.kss..k.', '..k.....'], {'k': '#181425', 'g': '#feae34', 'w': '#fee761', 's': '#b86f50'}); one('inkh', Piece(13, 17, 144).slab([(3, 3), (10, 3), (12, 9), (6, 17), (4, 9)], 3.4, 'ink').slab([(2, 1), (11, 1), (11, 5), (2, 5)], 1.6, 'gilt', lift=2))
def chart(w, h, seed, col): return Piece(w, h, seed).slab([(1, 2), (w - 1, 2), (w - 1, h - 2), (1, h - 2)], 4, 'page').ball(w / 2, 3, w / 2 - .4, 2.6, 'page', lift=2).slab([(0, h * .5), (w, h * .5), (w, h * .5 + 3), (0, h * .5 + 3)], 1.4, col, lift=4).do(dots([(w // 2, 3), (w // 2 - 1, 2)], '#733e39'))
one('chart0', chart(10, 44, 145, 'lining')); one('chart1', chart(9, 36, 146, 'plum')); one('chart2', chart(11, 50, 147, 'gilt'))
one('belt', Piece(46, 11, 148).slab([(1, 1), (45, 0), (46, 9), (2, 11)], 3.4, 'hide').slab([(29, 0), (39, 0), (39, 11), (29, 11)], 2, 'gilt', lift=3).do(dots([(6, 5), (12, 5), (18, 5), (24, 5)], '#fee761')))
rows('bead', ['.kk.', 'kwgk', 'kgbk', '.kk.'], {'k': '#181425', 'g': '#c0cbdc', 'w': '#ffffff', 'b': '#8b9bb4'}); rows('mothA', ['k.....k', 'gk...kg', 'wgk.kgw', '.wgkgw.', '..gkg..', '.wgkgw.', '.g.k.g.'], {'k': '#5a6988', 'g': '#8b9bb4', 'w': '#ead4aa'}); rows('mothB', ['..k.k..', '..gkg..', '..wkw..', '..gkg..', '...k...'], {'k': '#5a6988', 'g': '#8b9bb4', 'w': '#ead4aa'})
print(N[0], 'pictures')
