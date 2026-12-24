#!/usr/bin/env python3
"""The Hoistman's body, in pieces (phase 21). Run: python3 tools/hoistman-parts.py [folder]. The rig that puts them
together and moves him is src/side/hoistman-rig.js. All hang straight down from their joint, or stand; he faces right.
He was the guild's winder, and he has been at the windlass so long that he is it: a frame of wet timber on two iron legs,
the drum turning where his ribs were, with his rope wound on it over what is left of him; a neck grown out into a jib,
from leaning over to look; and for a head the block at the end of it, with the rope running over its wheel and out of its
mouth. His teeth are the brake. What hangs from them is the kibble."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    oak='#181425 #3e2731 #733e39 #b86f50 #c28569', foak='#181425 #181425 #3e2731 #3e2731 #733e39',
    steel='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', fsteel='#181425 #262b44 #3a4466 #3a4466 #5a6988',
    hemp='#733e39 #b86f50 #e4a672 #ead4aa #ffffff', fhemp='#3e2731 #733e39 #733e39 #b86f50 #c28569',
    tar='#181425 #262b44 #3e2731 #733e39 #b86f50', hide='#3e2731 #733e39 #b86f50 #c28569 #e4a672', cowl='#181425 #3e2731 #3e2731 #733e39 #b86f50',
    brass='#733e39 #b86f50 #feae34 #fee761 #ffffff', green='#193c3e #265c42 #3e8948 #b86f50 #feae34', cloth='#181425 #3e2731 #a22633 #a22633 #e43b44', coat='#181425 #193c3e #193c3e #265c42 #3e8948', tin='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'hoistman')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
FAR = dict(oak='foak', steel='fsteel', hemp='fhemp', tar='dark', hide='cowl', brass='green', cloth='sack')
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
def smear(Q, n, w, h, cols, lo=1, hi=4):
    def f(px, ins):
        for _ in range(n):
            x, y, c = Q.randrange(w), Q.randrange(h), Q.choice(cols)
            for k in range(Q.randint(lo, hi)): put(px, ins, x, y + k, c)
    return f
RUST = ('#be4a2f', '#733e39', '#733e39'); WET = ('#265c42', '#193c3e')
def grain(Q, w, h, down=True, k=.5):   # long dark lines that wander, and a knot
    def f(px, ins):
        for i in range(max(2, int((w if down else h) * k / 2))):
            a = Q.randrange(w if down else h); b = Q.randrange(h if down else w) - 6; n = Q.randint(7, 22)
            for j in range(n):
                c = a + round(math.sin((b + j) * .22 + i) * .8); x, y = (c, b + j) if down else (b + j, c)
                if _ok(ins, x, y): px[x, y] = H('#3e2731' if px[x, y][:3] not in (H('#3e2731'), INK) else '#181425') + (255,)
    return f
def lash(rows, slope=.35, cols=('#ead4aa', '#e4a672', '#b86f50', '#733e39')):   # turns of rope round a limb, in the rows given
    def f(px, ins):
        for y0, n in rows:
            for t in range(n):
                for x in range(60):
                    for k in range(4):
                        y = round(y0 + t * 4 + k - (x - 8) * slope); c = cols[(0, 1, 2, 3)[k]]
                        if k < 3 and (x + t) % 4 == 0: c = cols[min(3, k + 1)]
                        put(px, ins, x, y, c)
    return f
def rows(name, rs, pal):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im)
def disc(name, n, f, ink=True):   # a round thing that turns: f(r, a, x, y) gives a colour or nothing; an ink line round what there is
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); q = im.load(); c = (n - 1) / 2; M = {}
    for y in range(n):
        for x in range(n):
            v = f(math.hypot(x - c, y - c), math.atan2(y - c, x - c), x, y)
            if v: M[x, y] = v
    for (x, y), v in M.items(): q[x, y] = (INK if ink and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else H(v)) + (255,)
    out(name, im); return im

# ---- the drum: a wheel of oak with an iron tyre and six spokes. What is wound on it is behind, and what is behind that is him
def wheel(name, broke=(), far=False):
    Q = R(3); n = 65
    def f(r, a, x, y):
        k = a / (math.pi / 3); s = abs(k - round(k)) * (math.pi / 3) * r; i = round(k) % 6
        gone = i in broke and 11 < r < 21 + (i * 5 % 3); bit = any(abs(math.atan2(math.sin(a - b), math.cos(a - b))) < .17 for b in ((.6,) if broke else ())) and r > 25
        if bit: return None
        if r > 30.4 and r < 32: return '#5a6988' if far else ('#c0cbdc' if int(a * 9) % 7 == 0 else '#8b9bb4')
        if 24 < r <= 30.4:
            j = abs((a + math.pi / 6) / (math.pi / 3) - round((a + math.pi / 6) / (math.pi / 3))) * (math.pi / 3) * r
            if j < .7: return '#181425'
            if far: return '#3e2731'
            if r > 29: return '#3a4466'
            if j < 4 and 26 < r < 28.6: return '#c0cbdc' if abs(j - 2.4) < .6 and abs(r - 27.4) < .7 else '#5a6988'
            return '#c28569' if r > 27.8 and int(a * 7 + 50) % 3 else '#b86f50' if r > 26 else '#733e39' if (int(a * r * .7) % 6) else '#3e2731'
        if s < 3 and 5 < r <= 24 and not gone:
            if far: return '#3e2731'
            return '#3e2731' if s > 2 else '#733e39' if s > 1 or int(r) % 7 == 3 else '#b86f50'
        if r <= 8.4: return '#262b44' if far else '#3a4466' if r > 7.2 else '#5a6988' if r > 4.8 else '#181425' if max(abs(x - 32), abs(y - 32)) < 3 else '#8b9bb4'
    return disc(name, n, f)
wheel('drum'); wheel('drumbroke', (1, 4)); wheel('drum_far', far=True)
def teeth(r, a, x, y):   # the ratchet: twenty teeth, cut one way. It ticks
    k = (a / (2 * math.pi) * 20) % 1; e = 14.6 + 3.4 * k
    if r < e and r > 10.6: return '#c0cbdc' if k > .86 else '#8b9bb4' if r > 14 else '#5a6988' if r > 12 else '#3a4466'
disc('ratchet', 39, teeth)
def turns(n, r1, r0=6):   # rope on the drum, seen end on: turn over turn
    Q = R(9); J = [Q.uniform(0, 6) for _ in range(12)]
    def f(r, a, x, y):
        if r > r1 or r < r0: return None
        b = (r1 - r) / 3.4; i = int(b); u = b - i; t = math.sin(a * (r1 - i * 3.4) * .9 + J[i % 12] + u * 1.4)
        if u > .82: return '#3e2731'
        return ('#ffffff' if t > .93 and i == 0 else '#ead4aa' if t > .1 else '#e4a672') if u < .3 else ('#e4a672' if t > -.1 else '#b86f50') if u < .6 else ('#b86f50' if t > -.4 else '#733e39')
    disc(n, 59, f)
for k, r1 in enumerate((12.4, 16.4, 20.6, 24.8, 29)): turns(f'coil{k + 1}', r1)
def ribs(r, a, x, y):   # what it is all wound on: his own ribs, bent round, black with tar
    if r > 23.6: return None
    k = ((a + (r - 8) * .035) / (2 * math.pi) * 9) % 1; w = abs(k - .5) * 2 * math.pi / 9 * r
    if r > 21: return '#5a6988' if r > 22.4 and int(a * 11) % 4 else '#3a4466'
    return ('#c0cbdc' if w < .7 else '#8b9bb4' if w < 1.5 else '#3a4466') if w < 2.2 else None
disc('ribs', 49, ribs)
for k, pal in enumerate((('#181425', '#181425', '#262b44', '#262b44'), ('#181425', '#262b44', '#124e89', '#124e89'), ('#262b44', '#124e89', '#0099db', '#2ce8f5'), ('#124e89', '#0099db', '#2ce8f5', '#ffffff'), ('#0099db', '#2ce8f5', '#ffffff', '#ffffff'))):   # and what is in them
    disc(f'heart{k}', 45, lambda r, a, x, y, p=pal: None if r > 21.6 else p[3] if r < 9.4 + math.sin(a * 3) * 1 else p[2] if r < 13.4 + math.sin(a * 4 + 1) * 1.2 else p[1] if r < 17.6 + math.sin(a * 3 + 2) * 1.2 or (r < 19 and (x + y) % 2) else p[0], ink=False)
one('pawl', Piece(20, 9, 21).limb((4, 4), 3.4, (12, 4), 2.4, 'steel').slab([(10, 1), (19, 5), (18, 8), (10, 7)], 2, 'steel', lift=1).ball(4, 4, 1.8, 1.8, 'brass', lift=5))
one('hub', Piece(17, 17, 22).ball(8.5, 8.5, 8, 8, 'green', flat=.6).slab([(5, 5), (12, 5), (12, 12), (5, 12)], 2, 'steel', lift=6).do(rivets([(3, 6), (12, 3), (4, 12), (13, 11)], '#fee761', '#193c3e')))
def crank():   # iron, bent twice; a grip of beech, worn thin where his hand goes. It hangs down from the hub, the grip at its end
    p = Piece(17, 28, 23).slab([(2, 0), (10, 0), (10, 8), (2, 8)], 3, 'steel', lift=2).limb((6, 5), 2.6, (6, 20), 2.2, 'steel').limb((6, 21), 2.2, (13, 22), 2.2, 'steel').limb((11, 22), 3.2, (11, 23.4), 3.2, 'hide', lift=3)
    return p.do(smear(R(24), 6, 14, 24, RUST)).do(dots([(5, 3), (6, 3), (5, 4), (6, 4)], '#181425'))
one('crank', crank())
# the crank off the drum, with the square end that was inside it: what he hits with
one('crankout', Piece(17, 48, 127).slab([(5, 0), (12, 0), (12, 11), (5, 11)], 3, 'oak').limb((8.5, 9), 2.6, (8.5, 34), 3.4, 'steel', lift=1).slab([(3, 32), (14, 32), (15, 46), (2, 46)], 4, 'steel', lift=3).do(rivets([(5, 35), (11, 35)])).do(crack(R(128), 11, 38, 7, 0, 1, '#181425', '#c0cbdc')).do(moss(R(129), .3, 3, .3)))

# ---- the frame that was his trunk: sill, two bearers, a head-beam for shoulders. Oak, always wet; mortised, pinned, strapped
def beam(w, h, seed, iron, pins, sag=0):
    Q = R(seed); p = Piece(w, h, seed).slab([(1, 3), (6, 0), (w - 7, 1), (w - 1, 5), (w - 1, h - 3), (w - 8, h - 1), (7, h), (1, h - 4)], 5, 'oak')
    for x in iron: p.slab([(x, 0), (x + 6, 0), (x + 6, h), (x, h)], 1.8, 'steel', lift=4)
    return p.do(grain(Q, w, h, False)).do(rivets([(x + 2, y) for x in iron for y in (4, h - 5)])).do(dots(pins, '#e4a672')).do(moss(R(seed + 1), .42, 3, .2)).do(smear(Q, 6, w, h, WET))
one('yoke', beam(66, 21, 30, (9, 44), [(24, 9), (25, 9), (24, 10), (57, 9), (57, 10)])); one('sill', beam(54, 17, 31, (7, 39), [(22, 8), (23, 8), (31, 8)]))
def bearer():
    Q = R(32); p = Piece(17, 62, 32).slab([(4, 0), (13, 0), (14, 22), (16, 27), (16, 37), (13, 42), (12, 62), (4, 62), (3, 42), (1, 37), (1, 27), (4, 22)], 4, 'oak')
    for y in (6, 50): p.slab([(2, y), (15, y), (15, y + 5), (2, y + 5)], 1.8, 'steel', lift=4)
    return p.do(grain(Q, 17, 62)).do(rivets([(5, 8), (11, 8), (5, 52), (11, 52)])).do(smear(Q, 6, 17, 60, WET))
both('bearer', bearer)
one('brace', Piece(11, 34, 33).slab([(2, 0), (8, 0), (10, 34), (3, 34)], 3, 'oak').do(grain(R(34), 11, 34)).do(rivets([(5, 4), (6, 29)])), ramp=FAR)
one('strapx', Piece(9, 40, 35).slab([(1, 0), (8, 0), (8, 40), (1, 40)], 2.4, 'hide').do(rivets([(4, 6), (4, 14), (4, 22), (4, 30)], '#feae34', '#733e39')).do(seam([(2, 1), (2, 39)], '#ead4aa', 3)))

# ---- his legs: posts lashed with rope, an iron knee, an iron strut, and a shoe that bites the planks
def thigh(): Q = R(40); return Piece(19, 27, 40).slab([(4, 1), (15, 1), (15, 24), (12, 26), (6, 26), (4, 22)], 4, 'oak').do(grain(Q, 19, 27))
both('thigh', lambda: thigh().do(lash([(8, 3)]))); both('thighbare', lambda: thigh().do(crack(R(41), 9, 7, 10, .2, 1, '#181425', '#b86f50')))
both('knee', lambda: Piece(15, 14, 42).ball(7.5, 7, 6.8, 6.4, 'steel', flat=.7).ball(7.5, 7, 2.6, 2.6, 'brass', lift=5).do(smear(R(43), 8, 15, 13, RUST)))
both('shin', lambda: Piece(15, 27, 44).limb((5, 3), 2.8, (5, 24), 2.4, 'steel').limb((11, 3), 2.2, (10, 24), 2, 'steel').slab([(2, 9), (13, 9), (13, 12), (2, 12)], 1.4, 'steel', lift=3).slab([(2, 18), (13, 18), (13, 21), (2, 21)], 1.4, 'steel', lift=3).do(smear(R(45), 14, 15, 26, RUST)))
both('shoe', lambda: Piece(32, 16, 46).slab([(6, 0), (15, 0), (18, 5), (26, 7), (31, 11), (31, 15), (1, 15), (2, 9)], 5, 'steel').slab([(0, 12), (32, 12), (32, 16), (0, 16)], 1.4, 'steel', lift=3).do(rivets([(8, 9), (16, 9), (24, 11)])).do(smear(R(47), 14, 30, 14, RUST)).do(dots([(5, 15), (6, 15), (13, 15), (14, 15), (22, 15), (23, 15), (28, 15)], '#181425')))

# ---- his arms: long, for the reach; hauled so often that they are nothing but rope on a bone
def uparm(): return Piece(18, 32, 50).limb((9, 6), 7, (9, 26), 5.4, 'oak').do(grain(R(51), 18, 32))
def forearm(): return Piece(18, 33, 52).limb((9, 5), 5.6, (9, 14), 6.6, 'oak').limb((9, 14), 6.6, (9, 28), 4.6, 'oak').do(grain(R(53), 18, 33))
def cuff(p): return p.slab([(2, 21), (16, 21), (15, 29), (3, 29)], 3, 'hide', lift=3).do(seam([(4, 23), (15, 23)], '#ead4aa')).do(rivets([(5, 26), (12, 26)], '#feae34', '#733e39'))
both('uparm', lambda: uparm().do(lash([(5, 5)]))); both('uparmbare', lambda: uparm().do(crack(R(54), 9, 7, 14, 0, 1, '#181425', '#b86f50')).do(lash([(24, 1)])))
both('forearm', lambda: cuff(forearm().do(lash([(4, 4)])))); both('forearmbare', lambda: cuff(forearm().do(crack(R(55), 8, 4, 12, .1, 1, '#181425', '#b86f50'))))
def cap():   # a cleat of iron over the shoulder
    return Piece(27, 21, 56).slab([(2, 12), (5, 4), (13, 1), (21, 3), (26, 12), (24, 19), (15, 16), (4, 20)], 6, 'steel').do(rivets([(5, 13), (12, 12), (20, 13), (13, 4)])).do(smear(R(57), 12, 26, 18, RUST))
both('cap', cap)
one('palm', Piece(17, 16, 58).slab([(3, 1), (14, 1), (16, 8), (14, 14), (3, 14), (1, 8)], 5, 'tar').do(lash([(5, 1)], .1)).do(dots([(6, 11), (10, 11)], '#b86f50')))
one('finger', Piece(7, 11, 59).limb((3.5, 3), 2.9, (3.5, 7.8), 2.6, 'tar').do(dots([(2, 7), (3, 7), (4, 7)], '#e4a672')))
one('tip', Piece(7, 10, 60).limb((3.5, 2.6), 2.6, (3.5, 6.8), 2, 'hide'))
def hook():   # the far hand is a docker's hook, as long as his forearm
    p = Piece(27, 36, 61).slab([(4, 0), (13, 0), (12, 7), (5, 7)], 3, 'steel').limb((8, 6), 2.6, (8, 15), 2.7, 'steel').limb((8, 15), 2.7, (5, 23), 3.2, 'steel').limb((5, 23), 3.2, (9, 31), 3.4, 'steel').limb((9, 31), 3.4, (18, 31), 3.1, 'steel').limb((18, 31), 3.1, (23, 24), 2.4, 'steel').limb((23, 24), 2.4, (24, 17), 1, 'steel')
    return p.do(smear(R(62), 14, 26, 34, RUST)).do(rivets([(8, 3)])).do(dots([(23, 18), (23, 19), (22, 22)], '#ffffff'))
one('hook', hook()); one('hook_far', hook(), ramp=dict(steel='iron'))

# ---- the neck: nine blocks of oak bolted end to end, a roller on the back of each for the rope to run on
for i in range(9):
    w = 19 - i * .7; Q = R(70 + i)
    def vert(w=w, Q=Q, i=i):
        W = math.ceil(w) + 2; p = Piece(W, 17, 70 + i).slab([(1, 2), (w - 1, 1), (w + .6, 8), (w - 1, 15), (2, 16), (0, 9)], 4, 'oak').slab([(0, 6), (w + 1, 6), (w + 1, 10), (0, 10)], 1.6, 'steel', lift=3)
        p.do(grain(Q, W, 17)).do(rivets([(3, 7), (int(w) - 4, 7)])); return p.do(moss(R(80 + i), .3, 2, .1)) if i in (1, 2, 4) else p.do(lash([(12, 1)], .12)) if i in (0, 3, 6, 8) else p
    one(f'vert{i}', vert())
disc('roller', 11, lambda r, a, x, y: None if r > 5.3 else '#c0cbdc' if r < 1.3 else '#3a4466' if abs(math.sin(a * 1.5)) < .28 else '#8b9bb4' if r < 3.6 else '#5a6988')
one('rollarm', Piece(8, 10, 88).slab([(2, 0), (6, 0), (7, 10), (1, 10)], 2, 'steel'))
one('stay', Piece(4, 9, 89).slab([(1, 0), (3, 0), (3, 9), (1, 9)], 1, 'hemp').do(dots([(1, 2), (2, 3), (1, 6), (2, 7)], '#b86f50')))
one('shackle', Piece(9, 11, 90).ball(4.5, 6.5, 4, 4.2, 'steel').slab([(1, 0), (8, 0), (8, 3), (1, 3)], 1.4, 'steel', lift=2).cut([(3.4, 5), (5.6, 5), (5.6, 8.4), (3.4, 8.4)]))

# ---- the head: a block, two cheeks of oak with a wheel between; a strap; an eye where the pin goes; and the mouth under it
def cheek():
    p = Piece(47, 33, 91).ball(19, 15, 18.5, 14, 'oak', flat=.75).slab([(17, 2), (31, 4), (42, 11), (46, 18), (44, 22), (32, 21), (16, 26)], 6, 'oak', lift=1)
    p.slab([(5, 5), (10, 1), (14, 1), (10, 27), (5, 25)], 2, 'steel', lift=9).slab([(38, 9), (43, 12), (46, 18), (44, 22), (38, 21)], 2.6, 'steel', lift=6)
    Q = R(92); return p.do(grain(Q, 34, 30, False, .4)).do(rivets([(8, 7), (8, 21), (41, 14), (42, 18)])).do(crack(R(93), 31, 6, 10, -.5, 1, '#181425', '#c28569')).do(smear(Q, 7, 46, 30, WET)).do(smear(Q, 5, 12, 28, RUST)).do(dots([(35, 13), (36, 13), (35, 14)], '#181425'))
one('cheek', cheek()); one('cheek_far', Piece(45, 29, 94).ball(18, 13, 17, 12, 'oak').slab([(16, 2), (31, 3), (44, 12), (44, 20), (16, 22)], 5, 'oak'), ramp=FAR)
def sheave(r, a, x, y):
    if r > 11.4: return None
    k = abs(math.sin(a * 2)); return '#c0cbdc' if r > 10 else '#3a4466' if r > 8.4 else '#181425' if r > 3.4 and k > .6 and r < 7.6 else '#8b9bb4' if r > 6.6 else '#5a6988' if r > 2 else '#feae34'
disc('sheave', 25, sheave)
one('strop', Piece(12, 13, 95).ball(6, 6.5, 5.4, 5.8, 'steel', flat=.6).ball(6, 6.5, 2, 2, 'brass', lift=5))
# iron teeth, long, worn in the middle where the rope goes
rows('teethup', ['kkkkkkkkkkkkkkk', 'gwgkgwgkgwgkgwg', 'gwgkgwgkgwgkgwg', 'gwwkgw.kgwgkgww', '.w..g...gw..gw.', '.....' '.....' '.w..w'], {'k': '#181425', 'g': '#8b9bb4', 'w': '#ffffff'})
rows('teethlow', ['..w...w...w..w.', '.gw..gw..gw..gw', 'kgwkkgwkkgwkkgw', 'kggkkggkkggkkgg', 'kkkkkkkkkkkkkkk'], {'k': '#181425', 'g': '#8b9bb4', 'w': '#ffffff'})
def jaw():
    p = Piece(36, 14, 96).slab([(2, 1), (12, 3), (32, 2), (35, 5), (31, 11), (16, 13), (5, 10)], 5, 'oak').slab([(25, 1), (34, 1), (35, 6), (31, 12), (25, 12)], 2.4, 'steel', lift=4).ball(5, 5, 4, 4, 'steel', lift=4)
    return p.do(grain(R(97), 26, 13, False)).do(rivets([(5, 4), (28, 6), (31, 5)])).do(smear(R(98), 6, 35, 12, RUST + WET))
one('jaw', jaw())
one('gullet', Piece(28, 15, 99).ball(14, 7.5, 13, 6.8, 'dark'))
one('leash', Piece(5, 17, 100).limb((2.5, 1), 1.6, (2.5, 15), 1.4, 'cloth'))
disc('socket', 21, lambda r, a, x, y: None if r > 10.2 else '#5a6988' if r > 9 and a > 0 else '#c0cbdc' if r > 9 else '#8b9bb4' if r > 7.8 else '#181425')
for k, (w, m, d) in enumerate((('#5a6988', '#3a4466', '#262b44'), ('#c0cbdc', '#8b9bb4', '#5a6988'), ('#ffffff', '#c0cbdc', '#0099db'), ('#ffffff', '#2ce8f5', '#0099db'))): disc(f'eye{k}', 17, lambda r, a, x, y, c=(w, m, d): None if r > 7.8 else c[2] if r > 6.8 else c[1] if r > 5.6 else c[0], ink=False)
rows('pupil0', ['.k.', 'kkk', '.k.'], {'k': '#181425'}); rows('pupil1', ['.kk.', 'kwkk', 'kkkk', '.kk.'], {'k': '#181425', 'w': '#ffffff'}); rows('pupil2', ['.kkkk.', 'kwwkkk', 'kwkkkk', 'kkkkkk', 'kkkkkk', '.kkkk.'], {'k': '#181425', 'w': '#ffffff'}); rows('pupil3', ['..kkkk..', '.kkkkkk.', 'kkwwkkkk', 'kkwwkkkk', 'kkkkkkkk', 'kkkkkkwk', '.kkkkkk.', '..kkkk..'], {'k': '#181425', 'w': '#ffffff'})
def lid(name, up, c):   # shutters of iron, one from above and one from below, let down so far
    im = Image.new('RGBA', (17, 17), (0, 0, 0, 0)); q = im.load()
    for y in range(17):
        for x in range(17):
            r = math.hypot(x - 8, y - 8); e = c - y if up else y - c
            if r < 8.4 and e >= 0: q[x, y] = H('#181425' if e == 0 else '#c0cbdc' if e == 1 else '#8b9bb4' if e < 4 else '#5a6988') + (255,)
    out(name, im)
for k, c in enumerate((3, 6, 8, 10)): lid(f'lidup{k + 1}', True, c)
for k, c in enumerate((13, 11)): lid(f'lidlow{k + 1}', False, c)
one('brow', Piece(27, 9, 101).slab([(0, 4), (8, 1), (20, 0), (26, 4), (25, 8), (12, 6), (1, 8)], 3, 'steel').do(rivets([(5, 4), (20, 3)])).do(smear(R(102), 4, 26, 8, RUST)), bias=.1)
one('fareye', Piece(9, 12, 103).ball(4.5, 6, 4, 5.4, 'steel', flat=.5).do(lambda px, ins: [put(px, ins, x, y, '#c0cbdc') for x in range(3, 8) for y in range(3, 9)]).do(dots([(5, 5), (6, 5), (5, 6), (6, 6)], '#181425')))
# the cowl: a winder's leather, for the wet that comes down a shaft. Red at the hem
def cowl():
    p = Piece(36, 25, 104).slab([(3, 23), (0, 14), (4, 5), (13, 0), (25, 1), (33, 7), (35, 12), (26, 9), (17, 11), (12, 24)], 7, 'cowl')
    return p.do(seam([(33, 10), (26, 7), (17, 9), (14, 14), (11, 23)], '#e43b44', 1)).do(seam([(33, 9), (26, 6), (16, 8), (13, 13), (10, 22)], '#a22633', 1)).do(seam([(18, 2), (12, 7), (7, 18)], '#b86f50', 2)).do(smear(R(105), 7, 34, 22, WET + ('#181425',)))
one('cowl', cowl())
for k, (w, h) in enumerate(((15, 15), (13, 14), (11, 13))): one(f'cape{k}', Piece(w, h, 106 + k).slab([(1, 0), (w - 1, 0), (w, h * .7), (w * .7, h), (w * .4, h * .75), (1, h)], 3, 'cowl').do(seam([(1, h - 3), (w * .4, h * .75 - 2), (w * .7, h - 3), (w - 2, h * .7 - 1)], '#a22633', 1)))

# ---- what he has about him. On his back, the tally: a brass check for every one he let down. They are all still there
def board():
    p = Piece(33, 46, 110).slab([(1, 2), (31, 0), (32, 44), (2, 46)], 3, 'oak').slab([(0, 0), (33, 0), (33, 4), (0, 4)], 1.6, 'steel', lift=3).slab([(0, 41), (33, 41), (33, 45), (0, 45)], 1.6, 'steel', lift=3)
    p.do(grain(R(111), 33, 46, True, .4))
    for y in (8, 20, 31):
        p.do(seam([(3, y), (29, y)], '#181425', 1)); p.do(rivets([(6 + i * 7, y + 1) for i in range(4)], '#c0cbdc', '#181425'))
    return p.do(moss(R(112), .5, 3, .4))
one('board', board())
for k, (rs) in enumerate(([(4, 5), (5, 5), (4, 6), (5, 6)], [(3, 4), (4, 4), (5, 4), (4, 5), (4, 6), (4, 7)], [(3, 6), (4, 5), (5, 6), (6, 5)])): one(f'check{k}', Piece(9, 10, 113 + k).ball(4.5, 5.4, 4, 4, 'brass').do(dots(rs, '#733e39')))
one('checkdull', Piece(9, 10, 116).ball(4.5, 5.4, 4, 4, 'green').do(dots([(4, 5), (5, 5), (4, 6)], '#193c3e')))
def weight():   # hung out behind, to stand against the load
    p = Piece(25, 32, 117).slab([(5, 6), (20, 6), (24, 28), (22, 31), (3, 31), (1, 28)], 5, 'steel').ball(12.5, 5, 5, 4.6, 'steel', lift=1).cut([(11, 3), (14, 3), (14, 6), (11, 6)])
    n = ('k.k.kkk', 'k.k.k.k', 'kkk.k.k', '..k.k.k', '..k.kkk')
    return p.do(lambda px, ins: [put(px, ins, 9 + x, 17 + y, '#181425') for y, r in enumerate(n) for x, c in enumerate(r) if c == 'k']).do(smear(R(118), 26, 24, 31, RUST + ('#be4a2f',))).do(seam([(4, 12), (21, 12)], '#3a4466', 1))
one('weight', weight()); one('weight2', Piece(19, 24, 119).slab([(4, 5), (15, 5), (18, 21), (16, 23), (3, 23), (1, 21)], 4, 'steel').ball(9.5, 4, 4, 3.6, 'steel', lift=1).do(smear(R(120), 14, 18, 23, RUST)), ramp=dict(steel='iron'))
rows('link', ['.kkkk.', 'kgwwgk', 'kwkkgk', 'kwkkgk', 'kgggsk', '.kkkk.', '..gs..', '..gs..'], {'k': '#181425', 'g': '#8b9bb4', 'w': '#c0cbdc', 's': '#5a6988'})
one('boom', Piece(48, 13, 122).slab([(0, 2), (47, 1), (47, 10), (6, 11), (0, 8)], 4, 'oak').slab([(1, 1), (6, 1), (6, 11), (1, 9)], 1.8, 'steel', lift=3).slab([(13, 1), (18, 1), (18, 11), (13, 11)], 1.8, 'steel', lift=3).do(grain(R(123), 48, 12, False)).do(rivets([(3, 4), (15, 4), (15, 8)])).do(moss(R(121), .4, 3, .3)))
# the bell they were to ring from below, on its spring. Nobody has
def bell(): return Piece(20, 20, 124).slab([(8, 0), (12, 0), (13, 4), (15, 8), (16, 13), (19, 17), (19, 19), (1, 19), (1, 17), (4, 13), (5, 8), (7, 4)], 6, 'brass').do(seam([(5, 13), (15, 13)], '#733e39', 1)).do(smear(R(125), 8, 18, 18, ('#3e8948', '#265c42', '#3e8948')))
one('bell', bell()); one('clapper', Piece(6, 13, 126).limb((3, 1), 1, (3, 8), 1, 'steel').ball(3, 9.6, 2.6, 2.6, 'steel', lift=1)); one('spring', Piece(24, 15, 127).limb((2, 13), 1.8, (4, 5), 1.7, 'steel').limb((4, 5), 1.7, (12, 2), 1.6, 'steel').limb((12, 2), 1.6, (21, 6), 1.5, 'steel'), bias=.2)
one('cord', Piece(5, 9, 128).slab([(1, 0), (4, 0), (4, 9), (1, 9)], 1.6, 'cloth')); one('tassel', Piece(9, 13, 129).ball(4.5, 3, 3.4, 2.8, 'hemp').slab([(2, 4), (7, 4), (8, 12), (6, 10), (4, 13), (3, 10), (1, 12)], 2, 'cloth', lift=1))
# on his sill: a grease horn, an oil can, a spike, a coil of small line, a hank of hemp
one('greasehorn', Piece(24, 19, 130).limb((3, 4), 2, (8, 11), 3.4, 'tin').limb((8, 11), 3.4, (18, 12), 5, 'tin').slab([(17, 5), (22, 6), (22, 18), (16, 17)], 2, 'green', lift=3).do(seam([(9, 14), (15, 16)], '#5a6988', 1)))
one('oilcan', Piece(20, 20, 131).slab([(5, 8), (15, 8), (18, 19), (2, 19)], 4, 'tin').limb((10, 8), 1.8, (17, 1), .9, 'tin').ball(10, 7, 3, 2.4, 'brass', lift=2).do(smear(R(132), 5, 18, 18, ('#181425', '#262b44'), 2, 5)))
one('spike', Piece(7, 27, 133).slab([(1, 0), (6, 0), (6, 5), (1, 5)], 1.6, 'hide').limb((3.5, 5), 2.2, (3.5, 25), .7, 'steel', lift=1)); 
one('smalline', Piece(19, 19, 134).ball(9.5, 9.5, 9, 9, 'hemp', flat=.4).do(lambda px, ins: [put(px, ins, x, y, '#b86f50' if (x + y) % 3 else '#733e39') for x in range(19) for y in range(19) if int(math.hypot(x - 9, y - 9)) % 3 == 0]).cut([(7, 7), (12, 7), (12, 12), (7, 12)]))
def hank(): Q = R(135); p = Piece(13, 27, 135).slab([(3, 0), (10, 0), (12, 14), (11, 25), (9, 21), (7, 27), (5, 22), (2, 26), (1, 13)], 4, 'hemp'); return p.do(lambda px, ins: [put(px, ins, x, y, '#b86f50') for x in range(13) for y in range(5, 27) if (x * 2 + y // 5) % 5 == 0]).do(seam([(2, 5), (11, 5)], '#a22633', 1)).do(seam([(2, 6), (11, 6)], '#a22633', 1))
one('hank', hank())
# the guild's coat, what there is of it: green, torn off at the hip. Leather over it
def two(name, im, cut): w, h = im.size; out(name + 'a', im.crop((0, 0, w, cut + 1))); out(name + 'b', im.crop((0, cut - 1, w, h)))
def side(name, w, h, seed, mat='coat', far=False, hem='#feae34'):
    Q = R(seed); foot = [(w * (1 - k / 5), h - (Q.uniform(3, 10) if k % 2 else Q.uniform(0, 2.4))) for k in range(6)]
    two(name, Piece(w, h, seed).slab([(2, 0), (w - 2, 0), (w, h * .4)] + foot + [(0, h * .4)], 4, mat).do(seam([(3, 2), (3, h - 10)], hem, 3)).do(smear(Q, 6, w, h, ('#181425', '#193c3e'))).paint(facet=0, ramp=FAR if far else None), int(h * .5))
side('tail0', 18, 31, 140); side('tail1', 15, 27, 141); side('tail2', 19, 34, 142, far=True); side('apron0', 17, 24, 143, 'hide', hem='#ead4aa'); side('apron1', 14, 21, 144, 'hide', hem='#ead4aa'); side('rag0', 11, 26, 145, 'cloth', hem='#3e2731'); side('rag1', 9, 21, 146, 'cloth', hem='#3e2731'); side('sleeve0', 17, 18, 147); side('sleeve1', 14, 16, 148, far=True)

# ---- the rope, in lengths of eight, so that it can be seen to run; its ends, when the lashings burst; and a splice
def rope(n, pal, w=5):
    im = Image.new('RGBA', (w, 8), (0, 0, 0, 0)); q = im.load()
    for y in range(8):
        for x in range(w): k = (y + x) % 4; q[x, y] = H(pal[0] if x in (0, w - 1) else pal[1] if k == 0 else pal[3] if k == 2 else pal[2]) + (255,)
    out(n, im)
rope('rope', ('#3e2731', '#733e39', '#e4a672', '#ead4aa')); rope('ropetaut', ('#3e2731', '#b86f50', '#ead4aa', '#ffffff')); rope('thin', ('#733e39', '#b86f50', '#e4a672', '#ead4aa'), 4)
rows('fray', ['.eppr.', '.eppr.', 'e.pr.r', 'e.p.r.', '.e.p.r', 'e...p.'], {'e': '#ead4aa', 'p': '#e4a672', 'r': '#b86f50'})

# ---- the kibble: an iron bucket, big enough to stand in
def kibble():
    p = Piece(50, 32, 160).slab([(2, 2), (48, 2), (49, 12), (46, 24), (40, 31), (10, 31), (4, 24), (1, 12)], 9, 'steel')
    for y in (1, 13, 25): p.slab([(0 if y < 20 else 4, y), (50 if y < 20 else 46, y), (50 if y < 20 else 45, y + 4), (0 if y < 20 else 5, y + 4)], 2, 'steel', lift=6)
    n = ('kkk..kkk', 'k.k..k..', 'k.k..kkk', 'k.k....k', 'kkk..kkk')
    return p.do(rivets([(5 + i * 8, y + 1) for i in range(6) for y in (1, 13)])).do(smear(R(161), 46, 48, 29, RUST + ('#be4a2f',), 2, 6)).do(crack(R(162), 34, 18, 6, .5, 1, '#181425', '#c0cbdc')).do(moss(R(163), .2, 2, .5)).do(lambda px, ins: [put(px, ins, 9 + x, 19 + y, '#ead4aa') for y, r in enumerate(n) for x, c in enumerate(r) if c == 'k'])
one('kibble', kibble())
def inside(): im = Image.new('RGBA', (46, 8), (0, 0, 0, 0)); q = im.load(); [q.__setitem__((x, y), H('#3a4466' if y < 1 else '#262b44' if y < 3 else '#181425') + (255,)) for y in range(8) for x in range(46) if 0 < x < 45]; return im
out('kibback', inside())
def bail():
    p = Piece(50, 32, 164)
    pts = [(3, 31), (4, 20), (11, 9), (25, 3), (39, 9), (46, 20), (47, 31)]
    for a, b in zip(pts, pts[1:]): p.limb(a, 2, b, 2, 'steel')
    return p.ball(3.5, 28, 3.4, 3.4, 'steel', lift=2).ball(46.5, 28, 3.4, 3.4, 'steel', lift=2).do(smear(R(165), 12, 50, 30, RUST))
one('bail', bail()); one('swivel', Piece(13, 20, 166).ball(6.5, 5, 5, 4.6, 'steel').slab([(4, 8), (9, 8), (9, 13), (4, 13)], 2, 'brass', lift=1).ball(6.5, 15, 4.6, 4.4, 'steel').cut([(5, 13.6), (8, 13.6), (8, 16.4), (5, 16.4)]).cut([(5, 3.6), (8, 3.6), (8, 6), (5, 6)]))
one('kiblamp', Piece(11, 17, 167).slab([(2, 0), (9, 0), (10, 4), (1, 4)], 2, 'brass').slab([(1, 13), (10, 13), (10, 16), (1, 16)], 2, 'brass').slab([(2, 4), (9, 4), (9, 13), (2, 13)], 3, 'tin').do(lambda px, ins: [put(px, ins, x, y, '#262b44') for x in range(3, 8) for y in range(5, 12)]).do(dots([(5, 5), (5, 6), (5, 7), (5, 8), (5, 9), (5, 10), (5, 11)], '#b86f50')))
rows('kiblit', ['.aaaa.', 'aabbaa', 'abwwba', 'abwwba', 'abwwba', 'aabbaa', '.aaaa.'], {'a': '#f77622', 'b': '#feae34', 'w': '#ffffff'})
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
x = y = 4; row = 0; o = Image.new('RGBA', (430, 1400), H('#3a4466') + (255,))
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png'))
    if x + im.width > 426: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 430, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'hoistman-pieces.png')); print(o.size)
