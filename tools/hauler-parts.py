#!/usr/bin/env python3
"""The Hauler's body, in pieces (phase 21). Run: python3 tools/hauler-parts.py [folder]. The rig that puts them together and moves
them is hauler-rig.js. All are drawn hanging straight down or lying flat, as the rig turns them; he faces right."""
import os, sys, random, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'phase21-art', 'hauler')
os.makedirs(OUT, exist_ok=True); SIZE = {}
def out(name, im): im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
R = random.Random(5)
FAR = dict(stone='far', wood='farwood', sack='wood', rope='wood')
def both(name, make, **k):   # the near one, and the far one in his own shadow
    out(name, make().paint(**k)); p = make(); p.post = [f for f in p.post if getattr(f, 'far', True)]; out(name + '_far', p.paint(ramp=FAR, **k))

# ---- legs: thick, worn, one stone at each joint
both('thigh', lambda: Piece(22, 32, 3).limb((11, 9), 9.5, (11, 23), 7).ball(11, 25, 6.5, 5.5, lift=2).do(crack(random.Random(1), 8, 8, 12, .1, 1)))
both('shin', lambda: Piece(20, 28, 4).limb((10, 6), 6.5, (10, 21), 6).ball(12.5, 6, 6, 5.5, lift=3).slab([(4, 14), (17, 14), (18, 25), (3, 25)], 5, lift=1).do(moss(random.Random(3), .3, 3)))
both('foot', lambda: Piece(28, 13, 5).slab([(2, 5), (8, 1), (16, 2), (25, 7), (27, 12), (1, 12)], 5).ball(23, 9.5, 3.6, 3, lift=3).ball(18, 9.5, 3.4, 3.2, lift=2.4).do(moss(random.Random(8), .35, 2, 0, 0, 14)), facet=7)
# ---- trunk
out('pelvis', Piece(38, 24, 6).ball(19, 11, 17, 10).ball(9, 13, 8, 8, lift=1).do(crack(random.Random(2), 20, 5, 12, .4, 1)).paint())
out('belly', Piece(40, 30, 7).ball(20, 15, 18, 14).slab([(6, 12), (33, 10), (34, 18), (7, 21)], 4, lift=8).do(crack(random.Random(4), 24, 3, 18, -.2, 1)).do(lime(random.Random(3), [12, 13, 27])).paint())
out('chest', Piece(64, 50, 8).ball(29, 25, 28, 21, rot=-14).ball(17, 24, 15, 17, lift=5).ball(44, 28, 14, 15, lift=4).slab([(10, 6), (30, 2), (46, 8), (44, 18), (12, 20)], 6, lift=10)
    .do(crack(random.Random(5), 30, 20, 22, -.3, 1)).do(crack(random.Random(6), 14, 16, 14, .5, .8)).do(moss(random.Random(4), .75, 6, .35)).do(lime(random.Random(9), [21, 22, 36, 48])).paint(facet=11))
for k, (a, b) in enumerate(((13, 1), (9, 2), (7, 3))):   # the ridge of his back: three plates that open and shut as he bends
    out(f'plate{k}', Piece(22, 16, 20 + k).slab([(1, 9), (6, 2), (15, 1), (21, 8), (16, 15), (4, 14)], 5).do(moss(random.Random(b), .8, 4, .4)).paint(facet=8))
# ---- arms
both('uparm', lambda: Piece(22, 34, 9).limb((11, 9), 9, (11, 25), 6.5).do(crack(random.Random(7), 12, 8, 14, -.1, 1)))
both('forearm', lambda: Piece(24, 34, 10).ball(12, 7, 7, 6.5, lift=1).limb((12, 9), 7.5, (12, 26), 8.5).do(crack(random.Random(8), 14, 10, 14, .1, 1)))
both('wrap', lambda: Piece(22, 14, 11).slab([(2, 2), (20, 1), (21, 12), (1, 13)], 5, 'rope'), facet=0)
def shoulder():
    return Piece(34, 30, 12).ball(17, 15, 15.5, 13).slab([(4, 12), (12, 3), (24, 4), (30, 14), (18, 19)], 5, lift=9).do(crack(random.Random(9), 20, 12, 14, .2, 1)).do(moss(random.Random(6), .8, 6, .4)).do(lime(random.Random(2), [9, 25]))
both('shoulder', shoulder, facet=10)
both('palm', lambda: Piece(20, 18, 13).slab([(4, 1), (15, 1), (19, 8), (17, 16), (4, 17), (1, 8)], 6), facet=7)
both('finger', lambda: Piece(8, 12, 14).limb((4, 3.5), 3.4, (4, 8.5), 2.9), facet=5)
both('tip', lambda: Piece(8, 11, 15).limb((4, 3.5), 3.1, (4, 7.5), 2.2), facet=5)
# ---- the head: a skull of the well's stone in a sack hood. The jaw, the brow and the lids are their own pieces, so he has a face
out('skull', Piece(30, 30, 16).ball(14, 13, 13, 12).slab([(14, 8), (27, 9), (28, 16), (25, 20), (14, 21)], 5, lift=5).ball(26, 14, 3, 3.6, lift=9)
    .do(lambda px, ins: [px.__setitem__((x, y), INK + (255,)) for x in range(18, 25) for y in range(10, 15) if ins(x, y)]).do(crack(random.Random(3), 10, 4, 16, .2, 1)).paint(facet=7))
out('brow', Piece(16, 8, 17).slab([(1, 3), (8, 1), (15, 3), (14, 7), (3, 7)], 3).paint(facet=5))
out('jaw', Piece(24, 15, 18).slab([(2, 2), (8, 5), (21, 4), (23, 9), (18, 14), (7, 13), (1, 8)], 5).do(dots([(12, 5), (15, 5), (18, 5), (12, 6), (15, 6), (18, 6)], '#ead4aa')).do(moss(random.Random(9), -.2, 2)).do(lime(random.Random(4), [16, 20])).paint(facet=6))
out('mouth', Piece(20, 12, 19).ball(10, 6, 9.5, 5.5, 'dark').paint(facet=0))
out('hood', Piece(44, 42, 21).ball(20, 19, 19, 18, 'sack').ball(13, 25, 13, 14, 'sack', lift=3).slab([(20, 1), (33, 4), (37, 11), (30, 12), (20, 9)], 4, 'sack', lift=10)
    .cut([(29, 12), (44, 11), (44, 42), (26, 42), (25, 30), (24, 20)]).cut([(2, 42), (6, 37), (9, 42), (14, 38), (18, 42), (22, 37), (26, 42)]).paint(facet=0))
out('hoodback', Piece(40, 34, 22).ball(20, 16, 19, 15, 'dark').paint(facet=0))
out('cowl', Piece(46, 22, 23).slab([(3, 6), (16, 1), (34, 2), (44, 9), (38, 17), (22, 20), (6, 16)], 6, 'sack').cut([(8, 22), (12, 16), (16, 22)]).cut([(24, 22), (28, 17), (33, 22)]).paint(facet=0))
for k, (w, h) in enumerate(((13, 26), (11, 21), (14, 30), (10, 18))):   # rags: hood tail and what is left of a kilt, each in two joints
    p = Piece(w, h, 30 + k).slab([(1, 0), (w - 1, 0), (w - .5, h * .5), (w - 2, h - 5), (w * .62, h - 9), (w * .5, h - 1), (w * .38, h - 7), (2, h - 3), (.5, h * .45)], 4, 'sack'); im = p.paint(facet=0); c = h // 2
    out(f'rag{k}a', im.crop((0, 0, w, c + 1))); out(f'rag{k}b', im.crop((0, c - 1, w, h)))
out('belt', Piece(42, 11, 24).slab([(1, 3), (40, 1), (41, 7), (2, 10)], 4, 'rope').ball(30, 5.5, 5, 5, 'rope', lift=4).paint(facet=0))
# ---- the yoke: a beam in three, so it bends with its load; roots out of his shoulders have closed over it
def beam(w, seed, end):
    p = Piece(w, 13, seed).slab([(0, 2), (w, 2), (w, 11), (0, 11)] if not end else [(0, 2), (w - 5, 3), (w - 1, 6), (w - 5, 10), (0, 11)], 4.5, 'wood')
    if end: p.slab([(w - 16, 1), (w - 11, 1), (w - 11, 12), (w - 16, 12)], 3, 'iron', lift=3)
    return p.do(moss(random.Random(seed), .45, 3, .3)).paint(facet=0, grain=1)
out('beam', beam(66, 40, 0)); out('beamend', beam(50, 41, 1))
out('pad', Piece(34, 12, 25).slab([(2, 3), (32, 1), (33, 9), (18, 11), (1, 10)], 5, 'sack').paint(facet=0))
for k in range(4): out(f'root{k}', Piece(14, 26, 50 + k).limb((3 + k % 2 * 7, 23), 3.6, (6, 14), 2.9, 'root').limb((6, 14), 2.9, (8, 7), 2.3, 'root', lift=1).limb((8, 7), 2.3, (11 - k % 2 * 8, 9 + k % 3), 1.5, 'root', lift=2).do(moss(random.Random(k), .1, 3)).paint(facet=0))
for k, (w, h) in enumerate(((5, 15), (4, 11), (6, 19))):   # moss and lime hanging off him
    p = Piece(w, h, 60 + k).slab([(0, 0), (w, 0), (w - 1, h * .5), (w / 2, h), (1, h * .6)], 2, 'moss'); out(f'hang{k}', p.paint(facet=0, outline=False, bias=.15))
out('spike', Piece(5, 13, 70).slab([(0, 0), (5, 0), (2.6, 13), (2.2, 13)], 2, 'stone').paint(facet=0, outline=False, bias=.5))
# ---- a bucket: back rim, water, staves and hoops in front, a bail to hang it by
def bucket():
    p = Piece(38, 34, 26).slab([(1, 4), (37, 4), (33, 33), (5, 33)], 9, 'wood')
    for y, c in ((9, 1), (24, 4)): p.slab([(c * .5, y), (38 - c * .5, y), (38 - c * .7, y + 4), (c * .7, y + 4)], 2.5, 'iron', lift=8)
    def staves(px, ins):
        for a, b in ((7, 9.5), (13, 14.2), (19, 19), (25, 23.8), (31, 28.5)):
            for y in range(4, 33):
                x = round(a + (b - a) * (y - 4) / 29)
                if ins(x, y) and not (9 <= y < 13 or 24 <= y < 28): px[x, y] = H('#3e2731') + (255,)
        for x in range(4, 36, 6):
            for y in (10, 25):
                if ins(x, y): px[x, y] = H('#c0cbdc') + (255,)
    return p.do(staves).do(moss(random.Random(12), .25, 5, .5)).do(dots([(8, 14), (8, 15), (8, 16), (28, 14), (28, 15), (28, 16), (28, 17), (28, 18)], '#0099db'))
both('bucket', bucket, facet=0, grain=2)
out('bucketback', Piece(38, 9, 27).ball(19, 4.5, 18.5, 4.2, 'dark').paint(facet=0))
w = Image.new('RGBA', (34, 6), (0, 0, 0, 0)); px = w.load()
for x in range(34):
    for y in range(6):
        if ((x - 16.5) / 17) ** 2 + ((y - 2.5) / 3.2) ** 2 < 1: px[x, y] = H('#2ce8f5' if y == 0 else '#0099db' if y < 3 else '#124e89') + (255,)
for x in (9, 10, 11, 20, 21): px[x, 2] = H('#ffffff') + (255,)
out('water', w)
out('bail', Piece(36, 20, 28).limb((3, 19), 1.8, (18, 3), 1.8, 'iron').limb((33, 19), 1.8, (18, 3), 1.8, 'iron').ball(18, 3, 3, 3, 'iron', lift=1).paint(facet=0))
out('rope', Piece(5, 13, 29).slab([(0, 0), (5, 0), (5, 13), (0, 13)], 2.5, 'rope').paint(facet=0, outline=False))
out('knot', Piece(11, 10, 31).ball(5.5, 5, 5, 4.6, 'rope').paint(facet=0))
json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
if __name__ == '__main__':   # all of them, laid out to look at
    names = list(SIZE); x = y = 4; row = 0; o = Image.new('RGBA', (330, 330), H('#3a4466') + (255,))
    for n in names:
        im = Image.open(os.path.join(OUT, n + '.png')); 
        if x + im.width > 326: x = 4; y += row + 4; row = 0
        o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
    o = o.crop((0, 0, 330, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'hauler-pieces.png')); print(o.size)
