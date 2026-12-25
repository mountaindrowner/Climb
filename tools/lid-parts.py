#!/usr/bin/env python3
"""The Lid's body, in pieces (phase 21). Run: python3 tools/lid-parts.py [folder]. The rig that puts them together and
moves it is src/side/lid-rig.js. Written to src/side/lid-marks.js: where each piece's joint is on its picture.
The deep always had a lid on it, and this is it: a soft thing, as wide as the water it lies on, that keeps the deep shut.
The guild cut through it, and bolted an iron hatch down over the hole; it grew up round the iron, and it wears it. From
above: a hatch on black water, a wheel on its top, a board on it. Under the rim: five gold eyes in a row, with the barred
pupils a squid's kin have. Either side of the iron its skin lies out on the water, seven joints a side, dark above and
pale below. Under it: eight arms, two long ones with hands, a bud of five petals with a beak and its heart in it. On its
skin and down its arms are blue rings, which light before it does anything (the small octopus that has them does the same).
In its arms it keeps what it took: the shift's lamps, a helmet, a boot, a pick, a pail."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import H, INK
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs', 'phase21-art', 'lid')
os.makedirs(OUT, exist_ok=True); SIZE = {}; MARK = {}
for f in os.listdir(OUT):
    if f.endswith('.png'): os.remove(os.path.join(OUT, f))
def out(name, im, mark): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size; MARK[name] = [round(mark[0], 1), round(mark[1], 1)]; return im
R = random.Random
K, N1, N2, S1, S2, S3, W0, WH = '#181425', '#262b44', '#3a4466', '#5a6988', '#8b9bb4', '#c0cbdc', '#ead4aa', '#ffffff'
PL, MG, PK, PE, BN = '#68386c', '#b55088', '#f6757a', '#e8b796', '#ead4aa'   # its flesh, dark to pale
def paint(w, h, f, ink=None):
    """f(x, y) at each dot's middle: a colour, or None. ink(x, y): is there a line where its edge is? (None: all round)"""
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = im.load(); M = {}
    for y in range(h):
        for x in range(w):
            c = f(x + .5, y + .5)
            if c: M[x, y] = c
    for (x, y), c in M.items():
        if (ink is None or ink(x + .5, y + .5)) and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): c = K
        q[x, y] = H(c) + (255,)
    return im
def rows(name, rs, pal, mark):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    return out(name, im, mark)
def dot(im, x, y, c, only=True):
    x, y = int(x), int(y)
    if 0 <= x < im.width and 0 <= y < im.height and (not only or (im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] != INK)): im.putpixel((x, y), H(c) + (255,))
FAR = {H(a): H(b) for a, b in ((BN, PK), (PE, MG), (PK, MG), (MG, PL), (PL, N1), (WH, PE), (S3, S1), (S2, S1), (S1, N2), (N2, N1))}
def far(im):
    o = im.copy(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            if q[x, y][3] and q[x, y][:3] in FAR: q[x, y] = FAR[q[x, y][:3]] + (255,)
    return o
def flip(im): return im.transpose(Image.FLIP_LEFT_RIGHT)
def pair(name, im, mark, dark=False):   # for its right side, and its left; and a step darker, for what is behind
    out(name + '_r', im, mark); out(name + '_l', flip(im), (im.width - mark[0], mark[1]))
    if dark: out(name + '_rf', far(im), mark); out(name + '_lf', flip(far(im)), (im.width - mark[0], mark[1]))

# ---- the guild's hatch, side on: a flange with its bolts, two courses of plate, a boss for the spindle. 92 across
def hatch():
    W, Hh = 94, 33; cx = W / 2; Q = R(11)
    def f(x, y):
        d = abs(x - cx)
        if 24 <= y < 31 and d < 45 - (1 if y < 25 or y > 30 else 0): return S3 if y < 25.6 else S1 if y < 28 else N2          # the flange
        if 21 <= y < 24 and d < 42 and (x - 5) % 9 < 5: return S2 if y < 22.5 else S1                                          # its bolts
        if 13 <= y < 24 and d < 37 - max(0, 15.5 - y) * 1.6: return S2 if y < 14.6 or d > 35.4 - max(0, 15.5 - y) * 1.6 and x < cx else S1 if y < 19 else N2
        if 5 <= y < 13 and d < 26 - max(0, 9 - y) * 2.2: return S3 if y < 6.6 else S1 if y < 10 else N2
        if 1 <= y < 5 and d < 8: return S2 if y < 2.6 else N2
    im = paint(W, Hh, f)
    for x in range(4, W - 4):   # seams between the courses
        for y in (13, 24): dot(im, x, y, N1)
    for x in (26, 47, 68):
        for y in range(15, 23): dot(im, x, y, N1); dot(im, x + 1, y, S2 if y < 17 else S1)
    for x in (37, 57):
        for y in range(7, 12): dot(im, x, y, N1); dot(im, x + 1, y, S2)
    for x0, y in ((14, 16), (14, 21), (24, 8), (24, 11)):   # rivets along each seam
        for x in range(x0 + (0 if y > 12 else 4), W - x0, 5): dot(im, x, y, S3); dot(im, x + 1, y + 1, N1)
    for _ in range(34):   # rust runs down it from the seams
        x = Q.randrange(5, W - 5); y = Q.choice((7, 14, 15, 25, 26)); c = Q.choice(('#be4a2f', '#733e39', '#733e39', '#b86f50'))
        for k in range(Q.randint(1, 6)): dot(im, x, y + k, c)
    for _ in range(26):   # and the green of the water on its foot
        x = Q.randrange(4, W - 4); dot(im, x, Q.choice((29, 28, 23, 22)), Q.choice(('#265c42', '#3e8948', '#193c3e')))
    out('hatch', im, (cx, 30))   # its joint: the middle of the rim's foot
hatch()
# the wheel on it, seen edge on; what turns is its grips, which go round: near ones, far ones
out('spindle', paint(8, 9, lambda x, y: (S3 if x < 3 else S1 if x < 5.5 else N2) if 1 < x < 7 or y < 3 else None), (4, 8))
def wheel(x, y):
    d = abs(x - 20)
    if d < 18.6 and 2 <= y < 7: return S3 if y < 3.4 else ('#be4a2f' if int(x * 1.7) % 11 < 2 else S1) if y < 5.4 else N2
    if d < 5 and y < 9: return S2 if y < 4 else N2
out('wheel', paint(40, 9, wheel), (20, 7))
rows('grip', ['.kkk.', 'ksssk', 'kswdk', 'ksddk', 'ksddk', 'ksddk', '.kkk.'], dict(k=K, s='#e43b44', w=PK, d='#a22633'), (2.5, 6)); rows('grip_f', ['.kkk.', 'ksdk.', 'ksdk.', 'kddk.', '.kk..'], dict(k=K, s='#a22633', d='#3e2731'), (2, 5))
# the board: enamel, red on white, what the guild had to say about it
F3 = dict(K='101110101', E='111110111', P='111111100', S='011010110', H='101111101', U='101101111', T='111010010'); F5 = dict(K=['101', '101', '110', '101', '101'], E=['111', '100', '110', '100', '111'], P=['111', '101', '111', '100', '100'], S=['111', '100', '111', '001', '111'], H=['101', '101', '111', '101', '101'], U=['101', '101', '101', '101', '111'], T=['111', '010', '010', '010', '010'])
im = paint(42, 11, lambda x, y: WH if y < 2 else S3 if y > 9 else S3 if x > 40 else WH); x = 3
for ch in 'KEEP SHUT':
    if ch == ' ': x += 2; continue
    for j, r in enumerate(F5[ch]):
        for i, b in enumerate(r):
            if b == '1': dot(im, x + i, 3 + j, '#a22633')
    x += 4
for x, y, c in ((2, 2, N2), (39, 2, N2), (1, 8, '#b86f50'), (2, 9, '#be4a2f'), (3, 9, '#b86f50'), (39, 8, '#b86f50'), (40, 9, '#be4a2f'), (39, 3, '#b86f50'), (39, 4, '#be4a2f'), (21, 9, '#b86f50')): dot(im, x, y, c)
out('board', im, (2.5, 2.5))
rows('lock', ['...kkkk...', '..kssssk..', '.kskkkksk.', '.ksk..ksk.', '.ksk..ksk.', 'kkkkkkkkkk', 'kyyyyyyybk', 'kyobbbbbbk', 'kybbkkbbbk', 'kybbkkbbdk', 'kybbbkbbdk', 'kybbbbbddk', '.kkkkkkkk.'], dict(k=K, s=S2, y='#feae34', o=WH, b='#b86f50', d='#733e39'), (5, 1))
rows('link', ['.kkk.', 'ksssk', 'ks.sk', 'ks.sk', 'ksdsk', '.kkk.'], dict(k=K, s=S2, d=N2), (2.5, 1)); rows('link2', ['.kk.', 'ksdk', 'ksdk', 'ksdk', 'krdk', '.kk.'], dict(k=K, s=S1, d=N2, r='#be4a2f'), (2, 1))
# what is on the end of a chain: the bolt that held it, and the piece of rock that came up with the bolt
def lump(x, y):
    if y < 8: return (S2 if x < 8 else N2) if abs(x - 8) < 2 else None
    d = math.hypot((x - 8) / 8, (y - 14) / 7) + .13 * math.sin(math.atan2(y - 14, x - 8) * 5 + 1)
    return None if d > 1 else S1 if y < 11 or (x < 6 and y < 14) else N2 if y < 17 else N1
im = paint(17, 22, lump); [dot(im, x, y, c) for x, y, c in ((5, 13, N1), (6, 14, N1), (7, 14, N1), (8, 15, N1), (10, 12, S2), (11, 12, S2), (4, 11, S2), (9, 6, '#be4a2f'), (8, 5, '#be4a2f'), (11, 17, '#265c42'), (6, 18, '#265c42'))]; out('lump', im, (8, 1))

# ---- its head: soft, under the rim; five hollows in it for the eyes, and a brow over each
EYES = [(-29, -5.5, 9), (-16, -7.5, 11), (0, -8.5, 13), (16, -7.5, 11), (29, -5.5, 9)]   # where each is, from the head's joint, and how wide
def head():
    W, Hh = 88, 46; cx = 44; top = 12; Q = R(5)   # its joint is at (44, 12)
    def half(y): u = y / Hh; return 36 + 6 * math.sin(min(1, u * 2.4) * math.pi / 2) - (max(0, y - 22) ** 1.55) * .24 + math.sin(y * .55) * .6
    def f(x, y):
        h = half(y); d = (x - cx) / h
        if abs(d) >= 1 or y > 44: return None
        for ex, ey, s in EYES:
            r = math.hypot(x - cx - ex, (y - top + ey) * 1.08)
            if r < s / 2 + 1.6: return K if r < s / 2 + .4 else N1
            if r < s / 2 + 3.2: return (PE if r < s / 2 + 2.6 else PK) if y - top < -ey - s * .18 else PL
        v = (y / Hh) + .55 * d * d - .12 * d
        c = PE if v < .1 else PK if v < .3 else MG if v < .72 else PL
        if (int(x) + int(y)) % 2 and abs(v - .3) < .05: c = PK
        if (int(x) + int(y)) % 2 and abs(v - .72) < .07: c = MG
        return c
    im = paint(W, Hh, f)
    for y0, a in ((29, .5), (34, .55), (39, .6)):   # folds under the eyes, where it breathes
        for x in range(12, 76):
            y = y0 + math.sin((x - 44) / 44 * math.pi / 2 * 1.2) ** 2 * -5 + math.sin(x * .3 + y0) * .5
            if Q.random() < .9: dot(im, x, y, PL); dot(im, x, y + 1, PK if abs(x - 40) < 20 else MG)
    for _ in range(26): x, y = Q.randrange(6, 82), Q.randrange(24, 42); dot(im, x, y, Q.choice((PL, PL, PE)))
    return im
out('head', head(), (44, 12))
def crown():   # the top of it, which the iron has kept the light off since: pale, with the ring the rim has worn in it
    def f(x, y):
        d = math.hypot((x - 36) / 35, (y - 27) / 26)
        if d >= 1 or y > 29: return None
        k = d + (y / 29 - .5) * .35 + (x - 36) / 36 * .12
        return WH if k < .28 else BN if k < .72 else PE if k < .95 else PK
    im = paint(72, 30, f)
    for x in range(6, 66):
        for y0, c in ((22, PK), (23, WH), (25, MG)): dot(im, x, y0 - ((x - 36) / 36) ** 2 * -3, c)
    for a in range(-5, 6):   # veins up it
        x, y = 36 + a * 5.6, 21
        for k in range(12 - abs(a)): dot(im, x, y - k, PK if k % 5 else PE); x -= a * .28 * (k % 2)
    out('crown', im, (36, 24))
crown()
# its eyes: gold, a bar for a pupil. 0 shut, 1 half, 2 open, 3 wide
for s in (9, 11, 13):
    for lv in range(4):
        n = s + (2 if lv == 3 else 0); c = n / 2
        def f(x, y):
            r = math.hypot(x - c, y - c)
            if r > c: return None
            if lv == 0: return PK if y < c * .75 else MG if y < c * 1.45 else PL
            if lv == 1 and y < c * .92: return PK if y < c * .5 else MG
            if r > c - 1.9: return '#f77622' if y > c else '#feae34'
            return '#feae34' if y > c * 1.35 else '#fee761'
        im = paint(n, n, f)
        if lv == 0:
            for x in range(1, n - 1): dot(im, x, c + 1.2 - ((x + .5 - c) / c) ** 2 * 2.2, K)
        if lv == 1:
            for x in range(1, n - 1): dot(im, x, c * .92 + .3, K)
        if lv >= 2: dot(im, c - s * .2, c - s * .26, WH); dot(im, c - s * .2 + 1, c - s * .26, WH)
        out(f'eye{s}_{lv}', im, (c, c))
    w = {9: 5, 11: 6, 13: 8}[s]; out(f'pupil{s}', paint(w, 3 if s > 9 else 2, lambda x, y: K, lambda x, y: False), (w / 2, 1.5 if s > 9 else 1)); out(f'slit{s}', paint(w - 1, 1, lambda x, y: K, lambda x, y: False), ((w - 1) / 2, .5))
    out(f'pin{s}', paint(max(2, w - 4), 2, lambda x, y: K, lambda x, y: False), (max(2, w - 4) / 2, 1))   # afraid, or blinded: small

# ---- its skin, lying out on the water: seven joints a side. Dark above, wet; pale and ribbed below. They lie along +x
SKIN = [17, 16, 15, 13, 11, 9, 7]; SL = 13
def skin(k):
    t0 = SKIN[k]; t1 = SKIN[k + 1] if k < 6 else 3; Q = R(40 + k); W = SL + 11; Hh = t0 + 5; cy = Hh / 2 - .5; last = k == 6
    def th(x): u = min(1, max(0, (x - 5) / SL)); return t0 + (t1 - t0) * u
    def f(x, y):
        t = th(x)
        if last and x > SL + 3: t *= max(0, 1 - ((x - SL - 3) / 6.5) ** 2) ** .5
        if t < 1: return None
        v = (y - cy) / t + .5
        if v < 0 or v > 1 or t < 1: return None
        rib = (int(x) + k) % 4 == 0
        if v < .16: return PK if (int(x) * 5 + k * 3) % 13 < 8 else PE
        if v < .3: return MG
        if v < .6: return PL if not (v > .52 and (int(x) + int(y)) % 2) else MG
        if v < .78: return MG if rib or v < .66 else PK
        return PK if rib else PE if v < .9 else BN
    im = paint(W, Hh, f, lambda x, y: 1 < x < W - 1 or last)
    for _ in range(5): x, y = Q.randrange(3, W - 2), cy - t0 * .5 + t0 * Q.uniform(.22, .5); dot(im, x, y, N1); dot(im, x + 1, y, N1)   # spots
    for _ in range(3): dot(im, Q.randrange(4, W - 3), cy - t0 * Q.uniform(.1, .25), PK)
    pair(f'skin{k}', im, (5, cy))
for k in range(7): skin(k)
def frill(i):   # the ruffle under its edge
    ph = i * 2.1; W, Hh = 20, 13
    def f(x, y):
        b = 9 + 2.6 * math.sin(x * .75 + ph); s = math.sin(x * .75 + ph + 1.2)
        if x < 1 or x > W - 1 or y > b: return None
        return WH if y > b - 1 and s > .2 else BN if y > b - 2.4 else PK if s > .3 else MG if s > -.5 else PL
    return paint(W, Hh, f, lambda x, y: y > 6)
for i in range(3): out(f'frill{i}', frill(i), (10, 1)); out(f'frill{i}_f', far(frill(i)), (10, 1))
for i, L in enumerate((13, 12, 11)):   # the long threads that trail from it
    out(f'thread{i}', paint(3, L + 1, lambda x, y: (PE if int(y) % 5 else BN) if 1 < x < 2 or (int(y) % 6 == 3 and i < 2 and x < 2) else None, lambda x, y: False), (1.5, 0))
out('threadend', paint(4, 5, lambda x, y: ('#2ce8f5' if math.hypot(x - 2, y - 2.5) > 1.2 else WH) if math.hypot(x - 2, y - 2.5) < 2 else None, lambda x, y: False), (2, 0))

# ---- its arms: eight of seven joints, and two longer ones, with hands. They hang; the suckers are on the side toward its middle
RADII = [8, 7.2, 6.3, 5.3, 4.3, 3.3, 2.3, 1.2]; AL = 12
HRAD = [6.8, 6.2, 5.7, 5.2, 4.8, 4.5, 4.3, 4.2, 4.2]; HL = 12.5
def limb(name, r0, r1, L, seed, last=False, dark=True):
    Q = R(seed); m = 2.6; ex = r0 * .85; W = int(2 * r0 + 9); Hh = int(math.ceil(L + ex + (1 if last else r1 * .85) + 1)); cx = r0 + 2.5; y0 = ex   # round at its ends, and no line round those: the next goes on from it
    SU = [(y0 + L * (i + .5) / n, 0) for n in [max(2, round(L / max(3.4, (r0 + r1) * .62)))] for i in range(n)]
    def rad(y):
        u = (y - y0) / L
        if u < 0: return math.sqrt(max(0, 1 - (u * L / ex) ** 2)) * r0
        if u > 1: e = 1 if last else r1 * .85; return math.sqrt(max(0, 1 - ((u - 1) * L / e) ** 2)) * r1
        return r0 + (r1 - r0) * u
    def f(x, y):
        r = rad(y); u = (x - cx) / max(.6, r)
        for sy, _ in SU:   # the suckers stand out from its inner side
            rr = rad(sy); sr = max(1.1, rr * .36); d = math.hypot(x - cx - rr * .86, y - sy)
            if d < sr: return (PL if d < sr * .45 and sr > 1.6 else WH if y < sy - sr * .2 else BN)
        if abs(u) >= 1 or r < .7: return None
        if u < -.62: return MG if u > -.8 else PL
        if u < -.2: return PK if u < -.34 or (int(y) % 3) else PE
        if u < .3: return MG
        if u < .62: return PL if (int(y) + int(x)) % 2 or u < .45 else MG
        return PK
    im = paint(W, Hh, f, lambda x, y: y0 - .5 <= y <= y0 + L + .5 or last and y > y0)
    for _ in range(int(r0 * .8)): dot(im, cx + Q.uniform(-.5, .2) * r0, y0 + Q.uniform(.1, .9) * L, Q.choice((PL, PL, N1)))
    out(name + '_l', im, (cx, y0)); out(name + '_r', flip(im), (W - cx, y0))
    if dark: out(name + '_lf', far(im), (cx, y0)); out(name + '_rf', flip(far(im)), (W - cx, y0))
for k in range(7): limb(f'arm{k}', RADII[k], RADII[k + 1], AL, 60 + k, k == 6)
for k in range(8): limb(f'long{k}', HRAD[k], HRAD[k + 1], HL, 80 + k, dark=False)
# the hand at the end of a long one: a pad, three fingers of two joints and a thumb, each with a hook of horn
def palm(x, y):
    d = math.hypot((x - 10) / 9, (y - 10) / 10)
    if d >= 1: return None
    return PE if d < .4 and x < 10 else PK if (x - 10) / 9 + (y - 10) / 14 < -.1 else MG if (x - 10) / 9 + (y - 10) / 12 < .7 else PL
im = paint(20, 21, palm)
for x, y in ((13, 6), (15, 10), (13, 14), (10, 17)):
    for a, b, c in ((0, 0, BN), (1, 0, BN), (0, 1, BN), (1, 1, PL)): dot(im, x + a, y + b, c)
out('palm_l', im, (10, 2)); out('palm_r', flip(im), (10, 2))
def finger(L, r0, r1, hook):
    W = 12; Hh = int(L + r0 + (8 if hook else 3)); cx = 5
    def f(x, y):
        yy = y - r0; u = yy / L
        if hook and u > .9:
            v = (yy - L * .9) / 8; c = cx + v * v * 5; w = 1.9 * (1 - v)
            return (WH if x < c else S3) if 0 <= v < 1 and abs(x - c) < w else None
        if u < 0: r = math.sqrt(max(0, 1 - (yy / r0) ** 2)) * r0
        else: r = r0 + (r1 - r0) * min(1, u)
        if u > 1.15 or abs(x - cx) >= r: return None
        s = (x - cx) / r; return PE if -.6 < s < -.1 else PK if s < .3 else MG if s < .7 else PL
    return paint(W, Hh, f, lambda x, y: y > r0 - 1)
for n, a in (('knuckle', (10, 3.8, 3.2, 0)), ('claw', (9, 3.2, 2.3, 1)), ('thumb', (9, 3.5, 2.4, 1))): im = finger(*a); out(n + '_l', im, (5, a[1])); out(n + '_r', flip(im), (7, a[1]))
# the ring of flesh its arms come out of
def collar(x, y):
    e = 9 + 2.6 * abs(math.sin((x - 2) / 58 * math.pi * 5)); d = abs(x - 31) / 30
    if d > 1 or y > e - d * 2 or y < d * d * 3: return None
    s = math.sin((x - 2) / 58 * math.pi * 5) ** 2; return PK if y < 3 + d * d * 3 else PE if s > .85 and y > 5 else MG if s > .25 else PL
out('collar', paint(62, 14, collar), (31, 4)); im = far(paint(62, 14, collar)); out('collar_f', im, (31, 4))

# ---- its rings: blue, at four lights, three sizes
RC = [(N1, PL), ('#124e89', N1), ('#0099db', '#124e89'), ('#2ce8f5', '#0099db'), (WH, '#2ce8f5')]
for i, n in enumerate((5, 7, 9)):
    for lv in range(5):
        c = n / 2; out(f'ring{i}_{lv}', paint(n, n, lambda x, y: (RC[lv][0] if math.hypot(x - c, y - c) > c - 1.7 else RC[lv][1] if math.hypot(x - c, y - c) < c - 2.4 or n < 6 else PL) if math.hypot(x - c, y - c) < c else None, lambda x, y: False), (c, c))

# ---- the bud under it: petals (their outsides; and the far ones, whose insides are seen, with teeth), a beak, its heart
def petal(L, w, inside):
    W = w + 4; cx = W / 2; Hh = L + 3
    def f(x, y):
        u = (y - 1) / L
        if u < 0 or u > 1: return None
        h = w / 2 * (math.sin(min(1, u * 1.5 + .25) * math.pi / 2) if u < .5 else math.sqrt(max(0, 1 - ((u - .5) / .5) ** 2.2))); s = (x - cx) / max(.5, h)
        if abs(s) >= 1: return None
        if inside:
            if abs(s) > .5 and int(y) % 4 < 2 and u > .16: return WH if abs(s) < .8 else BN   # teeth, down both edges
            return '#e43b44' if abs(s) < .16 else PK if abs(s) < .6 else PE
        return PE if -.6 < s < -.3 and u < .85 else PK if s < 0 else MG if s < .55 else PL
    return paint(W, Hh, f)
out('petal', petal(27, 15, 0), (9.5, 2)); out('petal_m', flip(petal(27, 15, 0)), (9.5, 2)); out('petal_in', petal(25, 15, 1), (9.5, 2)); out('petal_inf', far(petal(25, 15, 1)), (9.5, 2))
def beak(x, y):   # a half of it: horn, hooked in at its foot
    u = y / 17; h = 6.6 * math.sin(min(1, u * 1.3 + .3) * math.pi / 2) if u < .55 else 6.6 * max(0, 1 - (u - .55) / .45) ** .7; c0 = 1.2
    return None if x < c0 or x > c0 + h or y > 16.5 else S2 if x > c0 + h - 2.4 and u < .7 else N2 if x > c0 + h * .45 else N1
out('beak_r', paint(9, 18, beak), (1.5, 2)); out('beak_l', flip(paint(9, 18, beak)), (7.5, 2))
HC = [('#3e2731', '#733e39', '#a22633'), ('#a22633', '#e43b44', PK), ('#e43b44', PK, PE), (PK, PE, WH), (PE, WH, WH)]
for lv in range(5):
    out(f'heart{lv}', paint(17, 18, lambda x, y: (lambda d: None if d >= 1 else HC[lv][0] if d > .74 else HC[lv][1] if d > .4 else HC[lv][2])(math.hypot((x - 8.5) / 8, (y - 9) / 8.4)), lambda x, y: lv < 3), (8.5, 9))

# ---- the pipes it breathes by, one each side of the iron
def tube(x, y): return None if abs(x - 6) > 4.6 - (y / 16) * -.8 or y > 17 else (PK if x < 4 else MG if x < 8 else PL) if int(y) % 4 else PL
out('pipe', paint(12, 18, tube), (6, 15))
def nozzle(x, y): w = 4.4 + max(0, 5 - y) * .5; return None if abs(x - 7) > w or y > 10 else K if y < 3 and abs(x - 7) < w - 1.8 else PE if y < 3.6 else PK if x < 5 else MG if x < 9 else PL
out('nozzle', paint(14, 12, nozzle), (7, 9))

# ---- what is on it, and what it keeps
for i, (n, w) in enumerate((('barn0', 9), ('barn1', 7), ('barn2', 11))):   # barnacles; and their feathers, when they feed
    out(n, paint(w, 7, lambda x, y: None if abs(x - w / 2) > 1.6 + (y / 7) * (w / 2 - 1.4) else K if y < 2 and abs(x - w / 2) < 1 else WH if (int(x) + i) % 3 == 0 and y < 5 else S3 if x < w / 2 else S2), (w / 2, 6))
rows('feather', ['w...w...w', '.w..w..w.', 'w.w.w.w.w', '.w.www.w.', '..wwwww..', '...www...', '....w....'], dict(w=PE), (4.5, 7))
WEED = ('#193c3e', '#265c42', '#3e8948', '#63c74d')
for i, L in enumerate((10, 9, 8)):
    out(f'weed{i}', paint(6, L + 1, lambda x, y: (WEED[2] if x < 3 else WEED[1]) if abs(x - 3 - math.sin(y * .8 + i) * .9) < 1.6 - (.5 if i == 2 else 0) * y / L else None, lambda x, y: False), (3, 0))
rows('helmet', ['......kkkkk......', '....kkggggGkk....', '...kgGGgggggdk...', '..kgGggggggggdk..', '..kgggggggggddkkk', '.kggggggggggdkyyk', '.kggggggggdddkyWk', '.kdgggggddddwkyyk', 'kkkkkkkkkkkkkkkkk', 'kgGGgggggggggdddk', '.kkkkkkkkkkkkkkk.'], dict(k=K, g='#265c42', G='#3e8948', d='#193c3e', y=N2, W=S1, w='#193c3e'), (8.5, 10))
rows('boot', ['.kkkkkk....', 'kbBbbbdk...', 'kbBbbbdk...', '.kbbbdk....', '.kbBbdk....', '.kbBbdkkk..', '.kbbbbbbbk.', '.kbBbbbbbdk', '.kddddddddk', '.kkkkkkkkkk'], dict(k=K, b='#733e39', B='#b86f50', d='#3e2731'), (3.5, 1))
rows('pail', ['...kkkkk...', '..k.....k..', '.k.......k.', 'kkkkkkkkkkk', 'ksSssssssdk', '.kSssssssk.', '.kSssrssdk.', '.kSssrssdk.', '..kssssdk..', '..kkkkkkk..'], dict(k=K, s=S1, S=S2, d=N2, r='#be4a2f'), (5.5, 1))
im = Image.new('RGBA', (26, 20), (0, 0, 0, 0))
from PIL import ImageDraw
d = ImageDraw.Draw(im); d.line([(3, 17), (18, 5)], fill=H('#733e39'), width=3); d.line([(3, 16), (17, 5)], fill=H('#b86f50'), width=1); d.polygon([(11, 1), (17, 2), (22, 7), (24, 13), (21, 9), (16, 6)], fill=H(S1)); d.line([(12, 1), (17, 3), (21, 7)], fill=H(S3))
o = Image.new('RGBA', (26, 20), (0, 0, 0, 0)); px = im.load(); M = {(x, y) for y in range(20) for x in range(26) if px[x, y][3]}
for x, y in M: o.putpixel((x, y), px[x, y])
for y in range(20):
    for x in range(26):
        if (x, y) not in M and any((x + a, y + b) in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): o.putpixel((x, y), INK + (255,))
out('pick', o, (7, 13))
LAMP = ['...kkk...', '..k.k.k..', '..kkkkk..', '.kSSSSsk.', 'kkkkkkkkk', 'kskgGgksk', 'kskGWGksk', 'kskGWGksk', 'kskGWGksk', 'kskgGgksk', 'kkkkkkkkk', 'kSSSSSssk', '.kkkkkkk.']   # the shift's: out, and lit, green as they burn under the water; and gold, in the air
rows('lamp0', LAMP, dict(k=K, s=N2, S=S1, g=N1, G=N1, W=N2), (4.5, 1)); rows('lamp1', LAMP, dict(k=K, s=S1, S=S2, g='#3e8948', G='#63c74d', W=WH), (4.5, 1)); rows('lamp2', LAMP, dict(k=K, s='#b86f50', S='#feae34', g='#feae34', G='#fee761', W=WH), (4.5, 1))
rows('check', ['..kk..', '.k..k.', '.kkkk.', 'kyoyyk', 'kykkyk', 'kyykbk', 'kybkbk', '.kkkk.'], dict(k=K, y='#feae34', o=WH, b='#b86f50'), (3, 1))
rows('glint0', ['..w..', '..w..', 'wwwww', '..w..', '..w..'], dict(w=WH), (2.5, 2.5))

json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
open(os.path.join(ROOT, 'src', 'side', 'lid-marks.js'), 'w').write("// written by tools/lid-parts.py: where each piece's joint is on its picture; how thick its skin is at each joint, and its\n// joints' lengths (skin, arm, long arm); how thick its arms are; and where its eyes are on its head, and how wide\nexport const MARK = " + json.dumps(MARK, separators=(',', ':')) + ';\nexport const SKIN = ' + json.dumps(SKIN) + ', SL = ' + str(SL) + ', AL = ' + str(AL) + ', HL = ' + str(HL) + ', RADII = ' + json.dumps(RADII) + ', HRAD = ' + json.dumps(HRAD) + ', EYES = ' + json.dumps([list(e) for e in EYES]) + ';\n')
x = y = 4; row = 0; o = Image.new('RGBA', (430, 1600), H('#3a4466') + (255,))   # every piece, on one sheet
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA')
    if x + im.width > 426: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 430, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'lid-pieces.png')); print(o.size)
