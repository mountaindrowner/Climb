#!/usr/bin/env python3
"""The Precentor's body, in pieces (phase 21). Run: python3 tools/precentor-parts.py [folder]. The rig that puts them
together and moves them is src/side/precentor-rig.js. All hang straight down or stand upright, as the rig turns them; he
faces right. A great cracked bell on two thin legs, a bone mask on a long neck out of its crown, and the staff."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    bell='#3e2731 #733e39 #b86f50 #e4a672 #ead4aa', belldk='#181425 #3e2731 #733e39 #733e39 #b86f50', bone='#733e39 #b86f50 #e4a672 #ead4aa #ffffff',
    fbone='#3e2731 #3e2731 #733e39 #b86f50 #b86f50', plum='#181425 #3e2731 #68386c #68386c #b55088', fplum='#181425 #181425 #3e2731 #3e2731 #68386c', wax='#b86f50 #e4a672 #ead4aa #ead4aa #ffffff').items()})
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'precentor')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
FAR = dict(bone='fbone', plum='fplum', bell='belldk', wood='farwood', rope='wood')
def both(name, make, **k): out(name, make().paint(**k)); out(name + '_far', make().paint(ramp=FAR, **k))
GREEN = ('#63c74d', '#3e8948', '#265c42', '#193c3e')

# ---- the bell. Its profile, row by row, lit as a turned thing: a bright band left of the middle of what faces the light
BW, BH = 64, 50
def half(y):   # half its width at a row
    t = y / (BH - 1)
    if t < .16: return 8 + 9.5 * math.sqrt(1 - (1 - t / .16) ** 2)
    if t < .6: return 17.5 + (t - .16) / .44 * 2
    return 19.5 + 12.6 * ((t - .6) / .4) ** 1.9
BANDS = {7: 1, 8: 2, 9: -1, 12: 1, 13: -1, 21: 1, 22: -1, 30: 1, 31: -1, 38: 1, 39: 2, 40: -1, 45: 1, 46: -1}   # the mouldings: a lit lip, a dark one under it
def bell():
    im = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); px = im.load(); R = random.Random(11); rp = RAMPS['bell']; c = BW / 2
    for y in range(BH):
        h = half(y)
        for x in range(BW):
            u = (x + .5 - c) / h
            if abs(u) >= 1: continue
            v = 4.15 - abs(u - .2) * 2.9 - (.8 if u < -.7 else 0) + (.7 if u > .86 else 0) - (y / BH) * .35; b = BANDS.get(y, 0); v += b * .8
            if 34 < y < 38: v -= .4
            v += (R.random() - .5) * .55; k = max(0, min(4, int(v))); px[x, y] = rp[k] + (255,)
            if abs(u) > 1 - 1.15 / h or y == 0 or y == BH - 1: px[x, y] = INK + (255,)
    ins = lambda x, y: 0 < x < BW - 1 and 0 < y < BH - 1 and all(px[a, b][3] for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)))
    # the words round its waist, worn past reading: raised, so lit above and dark below
    x = 14
    while x < 52:
        w = R.choice((1, 2, 3))
        for a in range(w):
            for y in range(24, 29):
                if ins(x + a, y) and R.random() < .72 and (a in (0, w - 1) or y in (24, 28)): px[x + a, y] = H('#733e39') + (255,)
        if ins(x, 23): px[x, 23] = H('#ead4aa') + (255,)
        x += w + 1 + (R.random() < .25) * 2
    # verdigris: thick where water sat (under each band, along the lip) and run down from there
    for y0, amt in ((9, .5), (13, .35), (22, .3), (31, .35), (40, .8), (46, .9)):
        for x in range(BW):
            n = math.sin(x * .41 + y0) + math.sin(x * .19 + y0 * 1.7)
            if n > 1.25 - amt * 1.5:
                for k in range(1 + int(R.random() * 3) + (R.random() < .16) * R.randint(3, 9)):
                    if ins(x, y0 + k): px[x, y0 + k] = H(GREEN[min(3, k // 2 + (x < 20))]) + (255,)
    for x in range(BW):
        for y in (BH - 2, BH - 3):
            if ins(x, y) and R.random() < .7: px[x, y] = H(GREEN[1 + (x < 26)]) + (255,)
    # the crack: from the lip nearly to the words, forked
    CR = []; x = 25.0
    for y in range(BH - 1, 13, -1):
        CR.append((int(x), y)); x += R.choice((-1, -1, 0, 0, 0, 1)) * .9 + (-.1)
        if y == 34: fx = x
    x = fx
    for y in range(34, 26, -1): x += R.choice((1, 1, 0)); CR.append((int(x), y))
    for (x, y) in CR:
        for a in ((0, 1) if y > 33 else (0,)):
            if px[x + a, y][3]: px[x + a, y] = INK + (255,)
        if ins(x - 1, y) and R.random() < .75: px[x - 1, y] = H('#ead4aa') + (255,)
    out('bell', im)
    g = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); q = g.load()   # what shows in the crack when he sounds
    for (x, y) in CR:
        q[x, y] = H('#ffffff' if y > 38 else '#fee761') + (255,)
        for a in (-1, 1, 2 if y > 33 else 1):
            if ins(x + a, y) and not q[x + a, y][3]: q[x + a, y] = H('#feae34' if y > 26 else '#f77622') + (255,)
    out('crackglow', g)
bell()
m = Image.new('RGBA', (58, 9), (0, 0, 0, 0)); q = m.load()   # the mouth of the bell, seen a little from under
for x in range(58):
    for y in range(9):
        d = ((x - 28.5) / 29) ** 2 + ((y - 4) / 4.6) ** 2
        if d < 1: q[x, y] = (H('#3e2731') if d > .72 and y > 4 else INK) + (255,)
out('inside', m)
out('crown', Piece(28, 15, 3).limb((5, 14), 2.6, (7, 5), 2.6, 'bell').limb((7, 5), 2.6, (14, 3), 2.8, 'bell').limb((14, 3), 2.8, (21, 5), 2.6, 'bell').limb((21, 5), 2.6, (23, 14), 2.6, 'bell').limb((14, 14), 2.8, (14, 4), 2.4, 'bell', lift=2)
    .do(dots([(6, 4), (7, 3), (13, 2), (20, 4), (21, 5), (5, 8), (22, 9)], '#3e8948')).paint(facet=0))
out('clapper', Piece(16, 38, 4).limb((8, 2), 2, (8, 26), 1.7, 'iron').ball(8, 29, 6.6, 6.4, 'iron', lift=3).ball(8, 35, 2.2, 2.4, 'iron', lift=4).paint(facet=0))
# ---- legs: long, thin, bare bone and wrappings, a big flat foot
both('thigh', lambda: Piece(13, 24, 5).limb((6.5, 4), 4.4, (6.5, 18), 3.2, 'bone').ball(6.5, 19, 4, 3.8, 'bone', lift=2).slab([(2, 8), (11, 7), (11, 12), (2, 14)], 3, 'plum', lift=3), facet=0)
both('shin', lambda: Piece(12, 24, 6).limb((6, 4), 3.7, (6, 19), 2.5, 'bone').limb((4, 6), 2, (4, 13), 1.4, 'bone', lift=1).slab([(2, 12), (10, 11), (10, 17), (2, 18)], 2.5, 'rope', lift=3), facet=0)
both('foot', lambda: Piece(25, 10, 7).slab([(1, 4), (6, 1), (12, 2), (22, 6), (24, 9), (1, 9)], 4, 'bone').limb((14, 5), 1.4, (23, 7.6), 1.3, 'bone', lift=3).limb((12, 6.4), 1.3, (20, 8), 1.1, 'bone', lift=3), facet=0)
# ---- arms: longer than they should be, in wide sleeves that hang from the elbow
both('uparm', lambda: Piece(12, 33, 8).ball(6, 5, 5, 4.6, 'bone').limb((6, 6), 3.2, (6, 27), 2.5, 'bone').limb((8, 9), 1.5, (7.6, 22), 1.1, 'bone', lift=1).slab([(2, 10), (10, 9), (10, 14), (2, 15)], 2.5, 'plum', lift=3), facet=0)
both('forearm', lambda: Piece(11, 34, 9).limb((5.5, 4), 3.3, (5.5, 29), 2.3, 'bone').limb((3.6, 7), 1.7, (3.8, 24), 1.2, 'bone', lift=1).slab([(2, 22), (9, 21), (9, 27), (2, 28)], 2.5, 'rope', lift=3), facet=0)
def sleeve():
    return Piece(14, 22, 10).slab([(3, 0), (11, 0), (13, 11), (12, 21), (9, 17), (6, 21), (3, 16), (1, 19), (0, 10)], 4, 'plum').do(dots([(x, 12 + (x % 3 == 0)) for x in range(2, 12)], '#feae34'))
both('sleeve', sleeve, facet=0)
both('palm', lambda: Piece(10, 11, 11).slab([(2, 0), (8, 0), (9, 6), (7, 10), (2, 10), (0, 5)], 4, 'bone'), facet=0)
both('finger', lambda: Piece(5, 10, 12).limb((2.5, 2), 1.9, (2.5, 7.5), 1.5, 'bone'), facet=0)
both('tip', lambda: Piece(5, 10, 13).limb((2.5, 2), 1.7, (2.5, 8), .9, 'bone'), facet=0)
# ---- the neck, the hood, the mask. The brow, the lids, the mouth and the chin are their own, so the mask has a face
out('neck', Piece(14, 9, 14).ball(8, 4.5, 4.4, 3.9, 'bone').slab([(0, 5), (5, 2), (6, 7), (1, 8)], 2, 'bone', lift=2).paint(facet=0, ramp=dict(bone='rope'), bias=-.28))
# behind the mask a wheel of little bells, as a church once rang them: a rim, six spokes, and a bell at the end of each
def wheel():
    im = Image.new('RGBA', (37, 37), (0, 0, 0, 0)); px = im.load(); rp = RAMPS['bell']
    for x in range(37):
        for y in range(37):
            a, b = x - 18, y - 18; d = math.hypot(a, b); t = math.atan2(b, a); sp = min(abs((t - k * math.pi / 3 + math.pi) % (2 * math.pi) - math.pi) for k in range(6)) * d
            if 13.6 < d < 18.3: px[x, y] = (INK if d < 14.4 or d > 17.4 else rp[max(0, min(4, int(2.2 - b * .13 + a * .05)))]) + (255,)
            elif d <= 13.6 and (sp < 1.7 or d < 4): px[x, y] = (INK if sp > .8 and d >= 3 else rp[2 if b > 0 else 3]) + (255,)
    for x, y in ((4, 26), (5, 27), (6, 28), (26, 31), (27, 30), (33, 21), (2, 15), (10, 4), (11, 3)): px[x, y] = H('#3e8948') + (255,)
    return im
out('wheel', wheel())
out('crotal', Piece(7, 9, 15).limb((3.5, 0), .8, (3.5, 2), .8, 'iron').ball(3.5, 5.3, 3.1, 3.2, 'bell').do(lambda px, ins: [px.__setitem__(q, INK + (255,)) for q in ((3, 6), (2, 6), (4, 6))]).paint(facet=0, outline=False))
out('back', Piece(16, 28, 16).slab([(8, 1), (14, 3), (15, 26), (8, 26), (2, 19), (1, 8)], 5, 'dark').slab([(1, 11), (15, 9), (15, 12), (1, 14)], 2, 'rope', lift=4).paint(facet=0))
def mask():
    p = Piece(28, 34, 17).slab([(4, 5), (11, 1), (19, 2), (24, 7), (23, 12), (27, 19), (23, 21), (24, 29), (18, 33), (9, 29), (4, 19), (2, 10)], 7, 'bone')
    def face(px, ins):
        for x in range(12, 20):
            for y in range(8, 16):
                if ((x - 15.5) / 4) ** 2 + ((y - 11.7) / 3.7) ** 2 < 1 and ins(x, y): px[x, y] = INK + (255,)
        for x, y in ((14, 17), (14, 18), (13, 19), (13, 20), (13, 21), (12, 22), (12, 23), (12, 24)): px[x, y] = H('#f77622' if y % 2 else '#feae34') + (255,)   # a line of gilt from the eye
        for x, y in ((7, 5), (8, 4), (9, 4), (10, 3), (11, 3), (5, 8), (4, 10)): px[x, y] = H('#feae34') + (255,)
    return p.do(face).do(crack(random.Random(5), 9, 6, 12, -.25, 1, '#733e39', None))
out('mask', mask().paint(facet=0))
out('brow', Piece(13, 6, 18).slab([(1, 2), (7, 0), (12, 2), (11, 5), (2, 5)], 2.5, 'bone').paint(facet=0))
out('mouth', Piece(10, 11, 19).ball(5, 5.5, 4.8, 5.3, 'rope').do(lambda px, ins: [px.__setitem__((x, y), INK + (255,)) for x in range(10) for y in range(11) if ((x - 4.7) / 3.2) ** 2 + ((y - 5) / 3.7) ** 2 < 1]).paint(facet=0))
out('chin', Piece(17, 9, 20).slab([(1, 0), (15, 0), (14, 5), (9, 8), (3, 6)], 3, 'bone').paint(facet=0))
out('collar', Piece(20, 10, 21).slab([(1, 4), (6, 1), (14, 1), (19, 4), (16, 9), (4, 9)], 4, 'plum').do(dots([(x, 7) for x in range(4, 17)], '#feae34')).paint(facet=0))
stripv = Piece(10, 30, 24).slab([(1, 0), (9, 0), (10, 14), (9, 26), (6, 22), (4, 29), (1, 24), (0, 12)], 4, 'plum').paint(facet=0); out('veila', stripv.crop((0, 0, 10, 16))); out('veilb', stripv.crop((0, 14, 10, 30)))
# ---- cloth: the stole's two ends (three joints each) and the hem under the bell
def strip(name, w, h, n, seed, mat='plum', cross=True):
    p = Piece(w, h, seed).slab([(0, 0), (w, 0), (w, h - 4), (w * .5, h), (0, h - 3)], 3, mat); im = p.paint(facet=0); px = im.load()
    if cross:
        for y in range(6, h - 5, 13):
            for a, b in ((0, 0), (0, 1), (0, 2), (0, 3), (-1, 1), (1, 1)): px[w // 2 + a, y + b] = H('#feae34') + (255,)
        for x in range(1, w - 1): px[x, h - 6] = H('#f77622') + (255,)
    s = h // n
    for k in range(n): out(f'{name}{"abc"[k]}', im.crop((0, max(0, k * s - 1), w, h if k == n - 1 else (k + 1) * s + 1)))
strip('stole0', 8, 36, 3, 22)
for k, (w, h) in enumerate(((13, 20), (11, 15), (15, 24), (12, 18))):
    p = Piece(w, h, 30 + k).slab([(0, 0), (w, 0), (w - .5, h * .5), (w - 1, h - 4), (w * .62, h - 8), (w * .5, h), (w * .36, h - 6), (1, h - 2), (.5, h * .45)], 4, 'plum'); im = p.paint(facet=0); c = h // 2
    out(f'hem{k}a', im.crop((0, 0, w, c + 1))); out(f'hem{k}b', im.crop((0, c - 1, w, h)))
# ---- on his shoulders: candles, burnt to three lengths, and their wax run down the bronze
for k, h in enumerate((13, 8, 10)):
    def wax(px, ins, h=h): px[3, 1] = INK + (255,)
    out(f'candle{k}', Piece(8, h + 4, 40 + k).slab([(2, 1), (6, 1), (6, h), (2, h)], 2, 'wax').slab([(0, h - 1), (8, h - 2), (7, h + 3), (5, h + 1), (3, h + 4), (1, h + 1)], 2, 'wax', lift=1).do(wax).paint(facet=0, outline=False))
for k, rows in enumerate((['..1..', '.12..', '.121.', '12321', '12321', '.131.'], ['...1.', '..21.', '.121.', '12321', '12321', '.131.'], ['..1..', '..1..', '.121.', '.1321', '12321', '.131.'])):
    f = Image.new('RGBA', (5, 6), (0, 0, 0, 0)); q = f.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.': q[x, y] = H({'1': '#f77622', '2': '#feae34', '3': '#fee761'}[ch]) + (255,)
    out(f'flame{k}', f)
for k in range(2):   # tallies of the hours, on strings from the lip
    out(f'tally{k}', Piece(8, 17, 50 + k).limb((4, 0), .9, (4, 7), .9, 'rope').slab([(1, 6), (7, 6), (7, 16), (1, 15)], 2, 'wood', lift=1).do(dots([(2, 9), (3, 9), (4, 9), (2, 11), (3, 11), (4, 11), (5, 11), (2, 13), (3, 13)][:9 - k * 4], '#ead4aa')).paint(facet=0, outline=True))
# ---- the staff: a pole in two, a crook, the little bell in the crook, a shoe that has been knocked on stone for years
def pole(seed): return Piece(7, 40, seed).slab([(1, 0), (6, 0), (6, 40), (1, 40)], 2.6, 'wood').paint(facet=0, grain=2)
out('pole', pole(60)); out('pole2', pole(61))
out('grip', Piece(9, 15, 62).slab([(1, 0), (8, 0), (8, 14), (1, 14)], 3, 'rope').paint(facet=0))
out('knob', Piece(11, 9, 63).ball(5.5, 4.5, 5, 4, 'bell').do(dots([(3, 3), (4, 6), (7, 6)], '#3e8948')).paint(facet=0))
out('crook', Piece(30, 32, 64).limb((8, 31), 2.8, (7, 17), 2.7, 'bell').limb((7, 17), 2.7, (9, 8), 2.6, 'bell', lift=.2).limb((9, 8), 2.6, (16, 4), 2.5, 'bell', lift=.4).limb((16, 4), 2.5, (23, 7), 2.3, 'bell', lift=.6).limb((23, 7), 2.3, (25, 13), 2, 'bell', lift=.8).limb((25, 13), 2, (21, 16), 1.6, 'bell', lift=1)
    .ball(4, 11, 2, 2, 'bell').ball(13, 1.8, 1.7, 1.7, 'bell').ball(25, 4, 1.7, 1.7, 'bell').do(dots([(6, 20), (7, 24), (6, 25), (8, 8), (15, 3), (16, 3), (22, 6), (24, 10)], '#3e8948')).paint(facet=0))
out('smallbell', Piece(13, 13, 65).slab([(4, 1), (9, 1), (10, 7), (12, 11), (1, 11), (3, 7)], 4, 'bell').do(dots([(3, 9), (4, 9), (8, 9)], '#3e8948')).paint(facet=0))
out('bead', Piece(5, 5, 66).ball(2.5, 2.5, 2.2, 2.2, 'iron').paint(facet=0))
out('shoe', Piece(10, 11, 67).slab([(1, 0), (9, 0), (8, 8), (6, 11), (4, 11), (2, 8)], 3, 'iron').paint(facet=0))
# ---- his four: the acolytes who strike when his staff comes down. Hooded, girt with rope, a bell-hammer each; every
# piece twice, in cloth and in stone, for what they are when no beat comes (src/side/acolyte-rig.js puts them together)
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(habit='#181425 #3e2731 #733e39 #733e39 #a22633', hood='#3e2731 #733e39 #a22633 #a22633 #e43b44', flesh='#3e2731 #b86f50 #e4a672 #ead4aa #ead4aa', steel='#262b44 #3a4466 #5a6988 #8b9bb4 #ffffff').items()})
CUT = dict(habit='far', hood='iron', flesh='iron', rope='far', wood='far', steel='iron', bell='far', dark='dark')
def mate(name, make, **k):
    k.setdefault('facet', 0); out('ac_' + name, make().paint(**k)); p = make(); im = p.paint(ramp=CUT, **k); q = im.load(); R = random.Random(len(name) * 7)
    G = {H(a): H(b) for a, b in (('#feae34', '#8b9bb4'), ('#a22633', '#5a6988'), ('#b86f50', '#3a4466'), ('#3e2731', '#262b44'), ('#733e39', '#3a4466'), ('#e43b44', '#5a6988'))}
    for x in range(im.width):
        for y in range(im.height):
            if q[x, y][3] and q[x, y][:3] in G: q[x, y] = G[q[x, y][:3]] + (255,)
    for _ in range(im.width * im.height // 26):   # lichen and lime on what has stood a long time
        x, y = R.randrange(im.width), R.randrange(im.height)
        if q[x, y][3] and q[x, y][:3] != INK: q[x, y] = H(R.choice(('#8b9bb4', '#3e8948', '#265c42', '#262b44'))) + (255,)
    out('st_' + name, im)
mate('robe', lambda: Piece(19, 21, 80).slab([(5, 0), (14, 0), (17, 9), (18, 21), (1, 21), (2, 9)], 7, 'habit').slab([(8, 2), (12, 2), (13, 20), (8, 20)], 3, 'hood', lift=1.6))
for k, (w, h) in enumerate(((10, 17), (12, 18), (10, 17))): mate(f'skirt{k}', lambda w=w, h=h, k=k: Piece(w, h, 81 + k).slab([(1, 0), (w - 1, 0), (w, h - 3), (w * .7, h - 1), (w * .5, h - 4), (w * .3, h), (0, h - 2)], 4, 'habit'))
mate('front', lambda: Piece(8, 22, 84).slab([(1, 0), (7, 0), (7, 18), (4, 22), (1, 18)], 3, 'hood').do(dots([(4, 13), (4, 14), (4, 15), (4, 16), (3, 14), (5, 14)], '#feae34')))
mate('girdle', lambda: Piece(18, 5, 85).slab([(0, 0), (18, 0), (18, 5), (0, 5)], 2.4, 'rope'))
mate('cord', lambda: Piece(4, 15, 86).limb((2, 0), 1.3, (2, 11), 1.2, 'rope').ball(2, 12.6, 1.9, 2, 'rope', lift=1))
mate('cape', lambda: Piece(24, 12, 87).slab([(7, 0), (17, 0), (22, 5), (24, 10), (18, 9), (15, 12), (11, 9), (6, 12), (3, 9), (0, 11), (2, 5)], 5, 'habit').do(dots([(x, 8 - (x in (3, 4, 20, 21))) for x in range(3, 22)], '#a22633')))
def hood():
    p = Piece(21, 21, 88).ball(9.5, 9.5, 8.6, 8.8, 'hood').slab([(8, 1), (15, 2), (19, 7), (18, 12), (14, 19), (5, 19), (1, 14), (3, 6)], 6, 'hood', lift=1)
    def dark(px, ins):
        for x in range(12, 19):
            for y in range(6, 18):
                if ((x - 16.4) / 4.2) ** 2 + ((y - 11.6) / 5.4) ** 2 < 1 and px[x, y][3]: px[x, y] = INK + (255,)
    return p.do(dark)
mate('hood', hood)
mate('tail', lambda: Piece(8, 14, 89).slab([(0, 0), (7, 0), (7, 6), (3, 13), (1, 9)], 3, 'hood'))
mate('jaw', lambda: Piece(7, 7, 90).slab([(1, 0), (6, 1), (6, 4), (3, 6), (0, 4)], 2.4, 'flesh', lift=0), bias=-.3)
mate('uparm', lambda: Piece(10, 14, 91).ball(5, 4, 4.4, 4, 'habit').limb((5, 4), 4, (5, 10), 3.6, 'habit'))
mate('sleeve', lambda: Piece(12, 14, 92).slab([(3, 0), (9, 0), (11, 8), (12, 12), (8, 11), (5, 14), (1, 11)], 4, 'habit').do(dots([(x, 10) for x in range(2, 11)], '#a22633')))
mate('hand', lambda: Piece(7, 7, 93).ball(3.5, 3.5, 3, 3, 'flesh').do(dots([(2, 4), (4, 4)], '#b86f50')))
mate('shoe', lambda: Piece(12, 6, 94).slab([(1, 1), (6, 0), (11, 3), (12, 6), (1, 6)], 3, 'flesh').do(dots([(4, 2), (4, 3), (7, 2), (7, 3)], '#3e2731')))
mate('haft', lambda: Piece(5, 38, 95).slab([(1, 0), (4, 0), (4, 38), (1, 38)], 1.8, 'wood').slab([(0, 9), (5, 9), (5, 15), (0, 15)], 2, 'rope', lift=2), grain=2)
mate('mace', lambda: Piece(21, 15, 96).slab([(2, 2), (19, 2), (20, 7), (19, 13), (2, 13), (1, 7)], 5, 'steel').slab([(0, 1), (4, 0), (4, 15), (0, 14)], 2, 'steel', lift=3).slab([(17, 0), (21, 1), (21, 14), (17, 15)], 2, 'steel', lift=3).ball(10.5, 7.5, 3, 3, 'bell', lift=5))
mate('count', lambda: Piece(6, 8, 97).slab([(2, 0), (4, 0), (6, 7), (0, 7)], 2, 'bell'))
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
x = y = 4; row = 0; o = Image.new('RGBA', (300, 470), H('#3a4466') + (255,))
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png'))
    if x + im.width > 296: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 300, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'precentor-pieces.png')); print(o.size)
