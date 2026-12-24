#!/usr/bin/env python3
"""The Topiary's body, in pieces (phase 21). Run: python3 tools/topiary-parts.py [folder]. The rig that puts them together,
grows it, cuts it back and moves it is src/side/topiary-rig.js. The gardeners' hound: a frame of iron wire with a yew
planted in a pot in its ribs, their shears for its jaws, and hooks for its claws; and over that whatever it has clipped,
in clumps. It comes in four sizes, and nothing is stretched to make them: the frame is painted at each (0 to 3), and the
clumps of leaf at eight widths. It faces right; legs hang straight down, the neck stands up, the tail runs down."""
import os, sys, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    wire='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', fwire='#181425 #262b44 #262b44 #3a4466 #5a6988', rust='#3e2731 #733e39 #be4a2f #d77643 #e4a672', frust='#181425 #3e2731 #3e2731 #733e39 #733e39',
    steel='#3a4466 #5a6988 #8b9bb4 #c0cbdc #ffffff', brass='#733e39 #b86f50 #feae34 #fee761 #ffffff', clay='#733e39 #be4a2f #d77643 #e4a672 #ead4aa', slate='#181425 #262b44 #3a4466 #5a6988 #8b9bb4', hemp='#733e39 #b86f50 #e4a672 #ead4aa #ffffff',
    lash='#3e2731 #733e39 #b86f50 #e4a672 #ead4aa').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'topiary')
os.makedirs(OUT, exist_ok=True); FAR = dict(wire='fwire', rust='frust', steel='wire', hemp='lash', brass='rust')
for f in os.listdir(OUT):
    if f.endswith('.png'): os.remove(os.path.join(OUT, f))
def out(name, im): im.save(os.path.join(OUT, name + '.png'))
def one(name, p, **k): k.setdefault('facet', 0); out(name, p.paint(**k))
def both(name, make, **k): one(name, make(), **k); one(name + '_far', make(), ramp=FAR, **k)
S = [1, 1.5, 2.15, 3]; SH = [1, 1.4, 1.85, 2.4]      # how big the frame is at each size, and its head (topiary-rig.js has the same)

# ---- leaf. A clump is a ball of yew: small leaves lying over each other, each lit on its top and dark under
LEAF = [['#193c3e', '#265c42', '#3e8948', '#63c74d', '#63c74d'], ['#193c3e', '#193c3e', '#265c42', '#3e8948', '#63c74d'], ['#181425', '#193c3e', '#193c3e', '#265c42', '#265c42']]
WIDE = [4, 5, 6, 8, 10, 12, 14, 17]
def clump(r, seed, tone, back=False, sprig=False):
    R = random.Random(seed * 977 + r); n = r * 2 + 6; im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); px = im.load(); c = n / 2; a = [R.uniform(0, 6.3) for _ in range(3)]
    edge = lambda th: r * (1 + .07 * math.sin(3 * th + a[0]) + .06 * math.sin(5 * th + a[1])) + (.8 if math.sin(th * max(5, r * 1.1) + a[2]) > .15 else -.5)
    cell = 2.6 if r < 7 else 3.1; pts = [(gx + R.uniform(-1, 1), gy + R.uniform(-1, 1), R.uniform(-.26, .26)) for gy in [k * cell for k in range(int(n / cell) + 2)] for gx in [k * cell for k in range(int(n / cell) + 2)]]
    ins = lambda x, y: math.hypot(x + .5 - c, y + .5 - c) < edge(math.atan2(y + .5 - c, x + .5 - c)) + (1.1 if back else 0)
    for y in range(n):
        for x in range(n):
            if not ins(x, y): continue
            if back: px[x, y] = INK + (255,); continue
            u, v = (x + .5 - c) / r, (y + .5 - c) / r; z = math.sqrt(max(0, 1 - min(1, u * u + v * v))); near = sorted(((x - p[0]) ** 2 + (y - p[1]) ** 2, i) for i, p in enumerate(pts))[:2]; p = pts[near[0][1]]
            l = -.62 * v + .2 * u + .5 * z + p[2]; l += .2 if y < p[1] - .4 else -.1; k = 0 if l < -.12 else 1 if l < .24 else 2 if l < .66 else 3 if l < 1.0 else 4
            if near[1][0] - near[0][0] < 1.1 and y > p[1]: k = max(0, k - 1)
            px[x, y] = H(LEAF[tone][k]) + (255,)
    return im
for i, r in enumerate(WIDE):
    out(f'back{i}', clump(r, 1, 0, back=True)); out(f'back{i}b', clump(r, 2, 0, back=True))
    for t in range(3): out(f'leaf{t}{i}', clump(r, 1, t)); out(f'leaf{t}{i}b', clump(r, 2, t))
# a shoot nobody has clipped, and a thorned one: they stand up from their foot (bottom middle)
def shoot(h, seed, thorn=False):
    R = random.Random(seed); im = Image.new('RGBA', (15, h + 3), (0, 0, 0, 0)); px = im.load(); x = 7.0; P = []
    def dot(a, b, c):
        if 0 <= a < 15 and 0 <= b < h + 3: px[int(a), int(b)] = H(c) + (255,)
    for k in range(h): P.append((x, h + 1 - k)); x += math.sin(k * .45 + seed) * .34
    leaves = []
    for q in range(3, h, 3): s = 1 if (q // 3) % 2 else -1; leaves.append((P[q][0], P[q][1], s))
    for a, b, s in leaves:
        for (dx, dy) in ((1, -1), (2, -1), (3, -2), (1, 0), (2, -2), (2, 0), (3, -1), (4, -3)) if not thorn else ((1, -1), (2, -1), (1, 0)): dot(a + s * dx, b + dy, '#181425')
    for a, b in P: dot(a - 1, b, '#181425'); dot(a + 1, b, '#181425')
    for a, b in P: dot(a, b, '#733e39' if thorn else '#265c42')
    for a, b, s in leaves:
        if thorn: dot(a + s, b - 1, '#e4a672')
        else:
            for (dx, dy, c) in ((1, -1, '#3e8948'), (2, -1, '#3e8948'), (2, -2, '#63c74d'), (3, -2, '#63c74d')): dot(a + s * dx, b + dy, c)
    dot(P[-1][0], P[-1][1] - 1, '#63c74d' if not thorn else '#be4a2f'); return im
for i, h in enumerate((8, 12, 17)): out(f'shoot{i}', shoot(h, i + 3)); out(f'thorn{i}', shoot(h, i + 8, True))
# a rose, opening; and what is left of one
for i, (r, cols) in enumerate(((2, '#a22633 #e43b44 #f6757a'), (3, '#b55088 #f6757a #ffffff'), (4, '#b55088 #f6757a #ffffff'))):
    n = r * 2 + 3; im = Image.new('RGBA', (n, n)); px = im.load(); c = cols.split()
    for y in range(n):
        for x in range(n):
            u, v = x - n // 2, y - n // 2; d = math.hypot(u, v)
            if d < r + .9: px[x, y] = INK + (255,)
            if d < r + .1: px[x, y] = H(c[0] if v > r * .35 else c[1] if (abs(math.sin(math.atan2(v, u) * 2.5 + d)) > .45) else c[2]) + (255,)
    px[n // 2, n // 2] = H('#fee761' if i else c[2]) + (255,); out(f'rose{i}', im)

# ---- the frame, at each size: two rods lashed side by side, a ring at each joint
def strut(L, r, lash=2, bow=0):
    L = round(L); w = round(r * 6 + 8) | 1; c = w / 2; p = Piece(w, L + 8, 3); m = L / 2 + 4
    p.limb((c + r * .9, 4), r * .8, (c + r * .9 + bow, m), r * .8, 'rust').limb((c + r * .9 + bow, m), r * .8, (c + r * .3, L + 4), r * .7, 'rust')
    p.limb((c - r * .8, 4), r, (c - r * .8 + bow, m), r, 'wire', .4).limb((c - r * .8 + bow, m), r, (c - r * .2, L + 4), r * .85, 'wire', .4)
    for k in range(lash): y = 4 + L * (k + .8) / (lash + .4); p.limb((c - r * 2 + bow * .8, y + .5), max(1, r * .62), (c + r * 2 + bow * .8, y - .5), max(1, r * .62), 'hemp', 1.4)
    p.ball(c, 4, r * 1.75, mat='wire', lift=2); return p
def ring(r): p = Piece(round(r * 2 + 4), round(r * 2 + 4)); c = p.w / 2; return p.ball(c, c, r, mat='wire').ball(c, c, max(1, r * .45), mat='brass', lift=2)
for n in range(4):
    s, h = S[n], SH[n]; r = [1.35, 1.6, 2, 2.5][n]
    for name, L, bow in (('femur', 13, 1), ('tibia', 13, -1), ('hock', 9, 0), ('humerus', 12, -1), ('radius', 13, 1), ('pastern', 5, 0)): both(f'{name}{n}', lambda: strut(L * s, r, (0 if L < 13 or not n else 1) if n < 2 else 1 if L < 10 else 2, bow * s * .7))
    both(f'ring{n}', lambda: ring(r * (1.3 if not n else 1.7)))
    # the foot: three pruning hooks
    def paw():
        w = round(11 * s + 5); q = Piece(w, round(6 * s + 6)); y = 3 + 1.6 * s
        for k in (2, 1, 0): x = 3 + s * (2 + k * 1.75); q.limb((x - 1.6 * s, y - 1 * s), 1.25 * s ** .8, (x + .9 * s, y + .1 * s), 1.25 * s ** .8, 'wire', 3 - k); q.limb((x + .9 * s, y + .2 * s), 1.1 * s ** .8, (x + 1.7 * s, y + 2.9 * s), .8 * s ** .3, 'steel', 3 - k)
        return q.ball(3 + 1.4 * s, y - .3 * s, 1.9 * s ** .8, mat='rust', lift=4)
    both(f'paw{n}', paw)
    # the ribs: hoops of wire seen from the side, bowed, on a spine and a keel; open between, so that what is in them shows
    w, hh = round(23 * s + 6), round(19 * s + 6); q = Piece(w, hh); t = max(1, r * .72); cx, cy = w / 2, hh / 2
    for k in range(5): x = cx + (k - 2) * 4.7 * s; e = 1 - abs(k - 2.3) * .13; q.limb((x - .6 * s, cy - 8 * s * e), t, (x + 1.4 * s, cy), t, 'wire').limb((x + 1.4 * s, cy), t, (x - .8 * s, cy + 8 * s * e), t, 'wire')
    q.limb((3 + r, cy - 6.6 * s), r, (cx, cy - 8.4 * s), r, 'rust', 1).limb((cx, cy - 8.4 * s), r, (w - 3 - r, cy - 7 * s), r, 'rust', 1).limb((5 + r, cy + 5.6 * s), t, (cx, cy + 8 * s), t, 'rust', 1).limb((cx, cy + 8 * s), t, (w - 4 - r, cy + 6.4 * s), t, 'rust', 1)
    one(f'ribs{n}', q); q = Piece(w, hh)
    for k in range(4): x = cx + (k - 1.5) * 5 * s; q.limb((x + .6 * s, cy - 8 * s), t, (x - 1.4 * s, cy), t, 'fwire').limb((x - 1.4 * s, cy), t, (x + .8 * s, cy + 7.4 * s), t, 'fwire')
    one(f'ribsback{n}', q)
    # the loin: a spring; and the hips, a hoop
    L = round(15 * s); q = Piece(L + 6, round(7 * s + 6)); c = q.h / 2
    q.limb((3 + r, c), r, (L + 3 - r, c), r, 'rust')
    for k in range(round(4 + n)): x = 4 + (k + .5) * L / (4 + n); q.limb((x - 1.2, c - 2.6 * s), t, (x + 1.2, c + 2.6 * s), t, 'wire', 2)
    one(f'loin{n}', q); q = Piece(round(13 * s + 6), round(14 * s + 6)); cx, cy = q.w / 2, q.h / 2; P = [(cx + math.cos(a) * 5.6 * s, cy + math.sin(a) * 6 * s) for a in [k * math.pi / 5 for k in range(10)]]
    for a, b in zip(P, P[1:] + P[:1]): q.limb(a, t, b, t, 'wire')
    q.limb((cx - 5 * s, cy - 2 * s), t, (cx + 5 * s, cy + 1 * s), t, 'rust', 1); one(f'hips{n}', q)
    # the neck: a coil that stands up
    L = round(13 * s); q = Piece(round(9 * s + 6), L + 6); c = q.w / 2; q.limb((c, 3 + r), r, (c, L + 3 - r), r, 'rust')
    for k in range(4 + n): y = 4 + (k + .5) * L / (4 + n); a = (3.4 - 1 * (1 - k / (3 + n))) * s; q.limb((c - a, y + .8), t, (c + a, y - .8), t, 'wire', 2)
    one(f'neck{n}', q)
    # a joint of the tail
    q = Piece(round(r * 3 + 6), round(8 * s + 6)); c = q.w / 2; q.limb((c, 3 + r), r, (c, 8 * s + 2), r * .7, 'wire').ball(c, 3 + r, r * 1.3, mat='rust', lift=1); one(f'tail{n}', q)

    # ---- the head. A cage for a skull; the shears, bolted through it: one blade is the muzzle and one the jaw, and both have been filed to teeth
    w, hh = round(17 * h + 8), round(14 * h + 8); q = Piece(w, hh); X, Y = 4 + 7 * h, 4 + 7 * h; P = [(X + math.cos(a) * 6.2 * h, Y + math.sin(a) * 5.6 * h) for a in [k * math.pi / 6 for k in range(12)]]; t = max(1, r * .75)
    for a, b in zip(P, P[1:] + P[:1]): q.limb(a, t, b, t, 'wire')
    q.limb((X - 5 * h, Y - 1 * h), t, (X + 5 * h, Y + 1.6 * h), t, 'rust', 1).limb((X - 1 * h, Y - 5 * h), t, (X + 1 * h, Y + 5 * h), t, 'wire', .5).limb((X + 4 * h, Y - 3.6 * h), t, (X + 9 * h, Y - .6 * h), t, 'wire', 1); one(f'skull{n}', q)
    def blade(up):
        L = 16 * h; w, hh = round(L + 8), round(6.6 * h + 7); q = Piece(w, hh, 5); y = hh - 4 if up else 4; d = -1 if up else 1; T = [(3, y)]; m = [5, 6, 7, 8][n]; x0 = 5 * h
        for k in range(m): a = x0 + (L - x0 - 1) * k / m; b = x0 + (L - x0 - 1) * (k + 1) / m; T += ([(3 + a, y)] if k == 0 else []) + [(3 + (a + b) / 2 + .3, y - d * [1.6, 2, 2.4, 2.8][n]), (3 + b, y)]
        q.slab(T + [(3 + L, y + d * .6), (3 + L * .8, y + d * 3.2 * h), (3 + L * .35, y + d * 4.6 * h), (3, y + d * 3.6 * h)], bevel=2.6 * h ** .6, mat='steel')
        R = random.Random(n * 3 + up)
        def rusty(px, ins):
            for _ in range(round(16 * h)):
                x, yy = 3 + R.random() ** 1.6 * L * .8, y + d * (R.random() ** .7) * 4.4 * h
                for k in range(R.randint(1, 3)):
                    try:
                        if ins(int(x + k), int(yy)): px[int(x + k), int(yy)] = H(R.choice(('#be4a2f', '#733e39', '#b86f50', '#8b9bb4'))) + (255,)
                    except IndexError: pass
        return q.do(rusty)
    one(f'bladeup{n}', blade(True)); one(f'bladelow{n}', blade(False))
    q = Piece(round(4.4 * h + 5), round(4.4 * h + 5)); c = q.w / 2; q.ball(c, c, 2.2 * h ** .9, mat='brass'); one(f'bolt{n}', q.do(dots([(int(c) + k, int(c)) for k in (-1, 0, 1)], '#733e39')))
    # the shears' handles, that lie back along its neck: ash wood, worn
    q = Piece(round(13 * h + 6), round(4 * h + 6)); c = q.h / 2; q.limb((3 + 1.4 * h, c), 1.3 * h ** .8, (12.4 * h + 2, c), 1.0 * h ** .8, 'wood').limb((9.6 * h, c), 1.5 * h ** .8, (12.4 * h + 2, c), 1.3 * h ** .8, 'rust', 1); one(f'handle{n}', q, grain=1)
    # an ear: a cone of yew, clipped to a point, standing on its foot
    for f in (0, 1):
        w, hh = round(6.4 * h + 5), round(11 * h + 5); im = Image.new('RGBA', (w, hh)); px = im.load(); R = random.Random(n + 5); c = w / 2
        wid = lambda y: (3.0 * h) * min(1, (y - 1) / (hh * .72)) * (1 if y < hh - 4 else .8) + (.5 if (y // 2) % 2 else 0)
        for y in range(hh):
            for x in range(w):
                u = x + .5 - c
                if abs(u) < wid(y) + 1.1 and y > 0: px[x, y] = INK + (255,)
                if abs(u) < wid(y) and 1 < y < hh - 1: l = .62 + u / (3 * h) * .5 - y / hh * .35 + R.uniform(-.2, .2); px[x, y] = H(('#f6757a' if l > .4 else '#b55088') if (not f and abs(u + .3 * h) < wid(y) * .34 and y > hh * .36 and n > 1) else LEAF[2 if f else 0][0 if l < .1 else 1 if l < .3 else 2 if l < .62 else 3]) + (255,)
        out(f'ear{n}' + ('_far' if f else ''), im)
    # a pane of old glass for an eye: as it looks, and as it looks at you
    for nm, cols in (('calm', '#193c3e #0099db #2ce8f5 #ffffff'), ('hot', '#a22633 #f77622 #fee761 #ffffff')):
        e = [2, 2.6, 3.3, 4.2][n]; k = round(e * 2 + 3) | 1; im = Image.new('RGBA', (k, k)); px = im.load(); cs = cols.split(); c = k // 2
        for y in range(k):
            for x in range(k):
                d = math.hypot(x - c, y - c)
                if d < e + .9: px[x, y] = INK + (255,)
                if d < e: px[x, y] = H(cs[0] if d > e - 1 and y > c else cs[1] if d > e * .55 else cs[2]) + (255,)
        px[c + 1, c - 1] = H(cs[3]) + (255,); out(f'eye{nm}{n}', im)
    im = clump(max(3, round(3.4 * h)), 4, 1); k = im.height // 2; im = im.crop((0, 0, im.width, k + 1)); px = im.load()
    for x in range(im.width):
        if px[x, k][3]: px[x, k] = INK + (255,)
    out(f'lid{n}', im)

# ---- what is the same at every size: the pot, and the yew in it; the collar; the tag; a chain it broke; twine; ivy
for i in (0, 1):
    q = Piece(19, 20, 4); q.slab([(3, 6), (16, 6), (13.6, 17), (5.4, 17)], bevel=5, mat='clay').slab([(2, 3), (17, 3), (17, 7.4), (2, 7.4)], bevel=2.4, mat='clay', lift=2)
    q.do(dots([(5, 10), (6, 10), (8, 11), (12, 10), (13, 10), (10, 11)], '#ead4aa')); R = random.Random(9)
    if i: q.do(crack(R, 11, 4, 12, -.35, 1.1, '#181425', None)).do(dots([(10, 7), (10, 9), (9, 11), (9, 12), (8, 14), (11, 5)], '#63c74d')).do(dots([(10, 8), (9, 10), (8, 13)], '#fee761'))
    one(f'pot{i}', q)
for i in range(3):   # roots, out of its foot
    q = Piece(8, 14 + i * 3); q.limb((4, 3), 1.3, (3 + i, 7 + i), 1.1, 'root').limb((3 + i, 7 + i), 1.1, (4 - i * .5, 11 + i * 3), .8, 'root'); one(f'root{i}', q, bias=.25)
for i in range(3):   # the light in it, that beats
    r = 4 + i * 2; im = Image.new('RGBA', (r * 2 + 1, r * 2 + 1)); px = im.load()
    for y in range(r * 2 + 1):
        for x in range(r * 2 + 1):
            d = math.hypot(x - r, y - r) / r
            if d < 1 and (d < .45 or (x + y) % 2 == 0): px[x, y] = H('#ffffff' if d < .2 else '#fee761' if d < .5 else '#63c74d') + (255,)
    out(f'sap{i}', im)
for n in range(4):
    s = S[n]; w = round(10 * s + 6); q = Piece(w, round(4 * s ** .7 + 6)); c = q.h / 2; q.limb((4, c + .8), 1.5 * s ** .6, (w - 4, c - .8), 1.5 * s ** .6, 'slate'); pts = [(round(5 + k * (w - 10) / (3 + n)), round(c)) for k in range(4 + n)]; one(f'collar{n}', q.do(dots(pts, '#feae34')))
q = Piece(11, 17); q.slab([(2.5, 5), (5.5, 2.5), (8.5, 5), (8.5, 14.5), (2.5, 14.5)], bevel=2, mat='hemp'); one('tag', q.do(dots([(5, 5)], '#181425')).do(dots([(4, 8), (5, 8), (6, 8), (4, 10), (5, 10), (6, 10), (4, 12), (5, 12)], '#733e39')))
for i in range(2): q = Piece(8 if not i else 6, 9); c = q.w / 2; q.ball(c, 4.5, 3 if not i else 1.9, 3.4, 'rust'); one(f'link{i}', q.cut([(c - .9, 3.4), (c + .9, 3.4), (c + .9, 5.8), (c - .9, 5.8)]) if not i else q)
for i in range(3):   # ivy, hanging: a joint of it
    im = Image.new('RGBA', (9, 9)); px = im.load(); s = 1 if i % 2 else -1
    for y in range(9): px[4, y] = H('#265c42') + (255,)
    for (x, y, c) in ((1, 2, '#181425'), (2, 2, '#3e8948'), (3, 2, '#63c74d'), (1, 3, '#3e8948'), (2, 3, '#63c74d'), (3, 3, '#3e8948'), (2, 4, '#3e8948'), (2, 5, '#181425'), (1, 4, '#181425'), (0, 3, '#181425'), (3, 1, '#181425'), (2, 1, '#181425'), (3, 4, '#265c42')):
        px[4 + s * (4 - x), min(8, y + i)] = H(c) + (255,)
    out(f'ivy{i}', im)

# ---- a sheet of them all, to look at
fs = sorted(f for f in os.listdir(OUT) if f.endswith('.png')); W, x, y, row = 520, 4, 4, 0; ims = sorted(((f, Image.open(os.path.join(OUT, f))) for f in fs), key=lambda q: -q[1].height); pos = []
for f, im in ims:
    if x + im.width + 4 > W: x, y, row = 4, y + row + 4, 0
    pos.append((im, x, y)); x += im.width + 4; row = max(row, im.height)
sh = Image.new('RGB', (W, y + row + 4), (58, 68, 102))
for im, a, b in pos: sh.paste(im, (a, b), im)
sh.resize((sh.width * 2, sh.height * 2), 0).save(os.path.join(OUT, '..', 'topiary-pieces.png')); print(len(fs), 'pieces', sh.size)
