#!/usr/bin/env python3
"""The Geode's body, in pieces (phase 21). Run: python3 tools/geode-parts.py [folder]. The rig that puts them together and
moves it is src/side/geode-rig.js. Written to src/side/geode-marks.js: where each piece's joint is on its picture, how
much bigger than first drawn the bearer's pieces are, and how each plate lies when it has come off.
It was the guild's bearer: the great one of the glimmers' kind, a rock crab, which went ahead of the shift with the
lampstone on its back. The lampstone took to growing, and grew round it: a ball of crystal in a rind of rock, eight
tiles across, which it wears as a hermit crab wears a shell. Its head, its two claws and its four walking legs come out
of the door in the front of it, and go in when it rolls. The guild's iron is still on it: the collar, the band on its
claw, the boss at its side with a bar that turns freely on it, a check on a chain, the rope the shift held, and on a
crook before its eyes its own lamp, which went out long ago and which it is still following.
The ball's pieces are drawn on one sheet and cut out of it, so that they fit: eight plates round the rim (two of them the
lid at its back, one the door in its front), five scutes on its side, the crystal under each at five lights, a crown of
six blades under the lid, and the two halves it ends as. The bearer's pieces are plates in the glimmer's manner (class
Art): flat tones, each plate with a lit lip where it faces the light and a dark one where it does not."""
import os, sys, random, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paint import *
from PIL import ImageDraw
RAMPS.update({k: [H(c) for c in v.split()] for k, v in dict(
    rind='#181425 #262b44 #3a4466 #5a6988 #8b9bb4', frind='#181425 #181425 #262b44 #3a4466 #3a4466',
    shell='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', fshell='#181425 #262b44 #3a4466 #3a4466 #5a6988',
    steel='#262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc', rust='#3e2731 #733e39 #733e39 #be4a2f #d77643',
    brass='#733e39 #b86f50 #feae34 #fee761 #ffffff', hemp='#733e39 #b86f50 #e4a672 #ead4aa #ffffff', hide='#3e2731 #733e39 #b86f50 #c28569 #e4a672').items()})
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs', 'phase21-art', 'geode')
os.makedirs(OUT, exist_ok=True); SIZE = {}; MARK = {}
for f in os.listdir(OUT):
    if f.endswith('.png'): os.remove(os.path.join(OUT, f))
def out(name, im, mark=None):
    im.save(os.path.join(OUT, name + '.png')); SIZE[name] = im.size
    if mark: MARK[name] = [round(mark[0], 1), round(mark[1], 1)]
R = random.Random
def _ok(ins, x, y):
    try: return ins(x, y)
    except IndexError: return False
def put(px, ins, x, y, c):
    if _ok(ins, x, y): px[x, y] = H(c) + (255,)
def one(name, p, mark=None, **k): k.setdefault('facet', 0); out(name, p.paint(**k), mark)
def rivets(pts, hi='#c0cbdc', lo='#181425'):
    def f(px, ins):
        for x, y in pts: put(px, ins, x, y, hi); put(px, ins, x + 1, y + 1, lo)
    return f
def smear(Q, n, w, h, cols, lo=1, hi=3):
    def f(px, ins):
        for _ in range(n):
            x, y, c = Q.randrange(w), Q.randrange(h), Q.choice(cols)
            for k in range(Q.randint(lo, hi)): put(px, ins, x, y + k, c)
    return f
RUST = ('#be4a2f', '#733e39', '#733e39')
def rows(name, rs, pal, mark=None):
    im = Image.new('RGBA', (max(map(len, rs)), len(rs)), (0, 0, 0, 0)); q = im.load()
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal: q[x, y] = H(pal[ch]) + (255,)
    out(name, im, mark); return im
def edge(im, col=INK):   # an ink line round what is there
    q = im.load(); w, h = im.size; M = {(x, y) for y in range(h) for x in range(w) if q[x, y][3]}
    for x, y in M:
        if any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = col + (255,)
    return im

# ---- crystal: a prism is three faces along it and a point. Five lights: 0 out, 4 all white
CR = [tuple(H(c) for c in t) for t in (
    ('#181425', '#262b44', '#3a4466', '#5a6988', '#8b9bb4'), ('#181425', '#124e89', '#124e89', '#0099db', '#2ce8f5'),
    ('#124e89', '#0099db', '#0099db', '#2ce8f5', '#ffffff'), ('#0099db', '#2ce8f5', '#2ce8f5', '#ffffff', '#ffffff'),
    ('#2ce8f5', '#ffffff', '#ffffff', '#ffffff', '#ffffff'))]   # (its line, its dark face, its body, its lit face, its glint)
SUN = (0.36, -0.93)
def prism(im, x0, y0, x1, y1, w, lvl, tip=None, clip=None, line=True):
    q = im.load(); W, Hh = im.size; dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; ux, uy = dx / L, dy / L; nx, ny = -uy, ux; T = tip or min(L * .6, 2.3 * w + 1)
    lit = 1 if nx * SUN[0] + ny * SUN[1] > 0 else -1; ol, sh, bd, lt, gl = CR[lvl]; M = {}
    for y in range(max(0, int(min(y0, y1) - w - 2)), min(Hh, int(max(y0, y1) + w + 3))):
        for x in range(max(0, int(min(x0, x1) - w - 2)), min(W, int(max(x0, x1) + w + 3))):
            if clip and not clip(x, y): continue
            px_, py_ = x + .5 - x0, y + .5 - y0; u = px_ * ux + py_ * uy; v = px_ * nx + py_ * ny
            if u < -.2 or u > L: continue
            hw = w * (.8 + .2 * min(1, u / 3)) if u < L - T else w * (L - u) / T
            if abs(v) > hw: continue
            s = v * lit / max(w, .01)   # 1 on the lit edge, -1 on the dark
            if u > L - T: c = gl if s > -.15 else lt if u > L - T * .45 else bd
            else: c = lt if s > .3 else gl if s > .12 and w >= 2.6 and lvl else bd if s > -.4 else sh
            M[x, y] = c
    for (x, y), c in M.items():
        if line and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): c = ol
        q[x, y] = c + (255,)
    return im

# ---- the ball. Everything of it is painted where it sits, about the middle of an 88 x 88 sheet, and cut out; its mark is
# the ball's middle on its picture, so the rig turns it about that. Angles go anticlockwise from the front, y up
C0 = 44; RO = 32; RIN = 19; SC = 21.5
pol = lambda r, a, c=C0: (c + r * math.cos(math.radians(a)), c - r * math.sin(math.radians(a)))
ang = lambda x, y: math.degrees(math.atan2(C0 - y - .5, x + .5 - C0)) % 360
rad = lambda x, y: math.hypot(x + .5 - C0, y + .5 - C0)
within = lambda a, a0, a1: (a - a0) % 360 <= (a1 - a0) % 360
def place(name, im):
    b = im.getbbox(); out(name, im.crop(b), (C0 - b[0], C0 - b[1])); return im
ROCK = [H(c) for c in '#181425 #262b44 #3a4466 #5a6988 #8b9bb4 #c0cbdc'.split()]
def plate(pts, body, seed, holes=(), n=88, wear=0):
    """a plate of rock, flat-shaded as the Vein's rock is: one tone, a lit lip where its edge faces up, a dark one where it
    faces down, a line round it. body: 1 dark, 2, 3 light. Returns the picture and what is inside it"""
    Q = R(seed); msk = Image.new('L', (n, n), 0); d = ImageDraw.Draw(msk); d.polygon([(x, y) for x, y in pts], fill=255)
    for h in holes: d.polygon(h, fill=0)
    m = msk.load(); im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); q = im.load(); E = [(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))] + [(h[i], h[(i + 1) % len(h)]) for h in holes for i in range(len(h))]
    ins = lambda x, y: 0 <= x < n and 0 <= y < n and m[x, y] > 0
    for y in range(n):
        for x in range(n):
            if not m[x, y]: continue
            if not (ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1)): q[x, y] = ROCK[0] + (255,); continue
            best = 9e9; lit = 0
            for (x0, y0), (x1, y1) in E:
                dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy or 1; t = max(0, min(1, ((x + .5 - x0) * dx + (y + .5 - y0) * dy) / L2)); ex, ey = x0 + dx * t, y0 + dy * t; dd = math.hypot(x + .5 - ex, y + .5 - ey)
                if dd < best: best = dd; L = math.sqrt(L2); nx, ny = (ex - x - .5) / (dd or 1), (ey - y - .5) / (dd or 1); lit = nx * SUN[0] + ny * SUN[1]
            k = body
            if best < 2.6 and lit > .35: k = body + (2 if best < 1.9 and lit > .8 and body > 1 else 1)
            elif best < 3.2 and lit < -.3: k = body - 1
            q[x, y] = ROCK[max(1, min(5, k))] + (255,)
    return im, ins, Q
def dash(im, ins, pts, col, skip=0, Q=None):
    q = im.load()
    for x, y in pts:
        x, y = int(x), int(y)
        if ins(x, y) and ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1) and not (Q and Q.random() < skip) and q[x, y][:3] != ROCK[0]: q[x, y] = col + (255,)
def arcpts(r, a0, a1, wob=.5, ph=0): return [pol(r + math.sin(a * .21 + ph) * wob, a) for a in [a0 + i * .8 for i in range(int((a1 - a0) / .8) + 1)]]
def pits(im, ins, Q, n, a0, a1, r0, r1, body):
    for _ in range(n):
        x, y = map(int, pol(Q.uniform(r0, r1), Q.uniform(a0, a1))); dash(im, ins, [(x, y)], ROCK[max(0, body - 2)]); dash(im, ins, [(x + 1, y + 1)], ROCK[min(5, body + 1)])
def fleck(im, ins, Q, n, a0, a1, r0, r1):
    for _ in range(n):
        x, y = map(int, pol(Q.uniform(r0, r1), Q.uniform(a0, a1))); dash(im, ins, [(x, y)], H('#2ce8f5')); dash(im, ins, [(x, y + 1)], H('#0099db'))
def tone(a): return 3 if 25 < a % 360 < 140 else 1 if 200 < a % 360 < 340 else 2   # the top of it is in the light, the underside is not
# the rim: eight plates of rock round it, a gap between each. Inside each, the pale band a geode has, and crystal teeth
RIMS = [(-67.5, 0), (-22.5, 1), (22.5, 2), (67.5, 3), (112.5, 4), (157.5, 5), (202.5, 6), (247.5, 7)]
HW = 20.4
def only(im, poly):   # what of a picture is inside a shape, with a line round it
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste(im, (0, 0), m); return edge(o)
def rim(name, a, seed, broke=0, hw=HW, peak=0):   # broke: 1 what is left of it, 2 the part that went
    Q0 = R(seed); a0, a1 = a - hw, a + hw; n = 10
    outer = [pol(RO + Q0.uniform(-.8, .9) + (peak if i < 3 else 0), a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    inner = [pol(RIN + Q0.uniform(-.3, .3), a1 - (a1 - a0) * i / n) for i in range(n + 1)]
    hole = [pol(RO + 4, a0 + 15), pol(RO + 4, a1 + 2), pol(RIN - 7, a1 + 2), pol(RIN - 7, a0 + 24), pol(RIN + 2, a0 + 27), pol(RIN + 8, a0 + 17)]
    body = tone(a); im, ins, Q = plate(outer + inner, body, seed, [hole] if broke == 1 else [])
    dash(im, ins, arcpts(RO - 4.2, a0 + 3, a1 - 3, .6, seed), ROCK[body - 1], .22, Q); dash(im, ins, arcpts(RO - 8.4, a0 + 5, a1 - 6, .5, seed * 2), ROCK[body - 1], .5, Q)
    pits(im, ins, Q, 2, a0 + 4, a1 - 4, RIN + 5, RO - 3, body); fleck(im, ins, Q, 1 + (seed % 2), a0 + 5, a1 - 5, RIN + 5, RO - 3)
    q = im.load()
    for y in range(88):   # white, then grey: the skin between rock and crystal
        for x in range(88):
            if ins(x, y) and q[x, y][:3] != ROCK[0]:
                r = rad(x, y)
                if r < RIN + 2.2: q[x, y] = H('#c0cbdc') + (255,)
                elif r < RIN + 3.2: q[x, y] = ROCK[3 if body < 3 else 2] + (255,)
    t = a0 + 3
    while t < a1 - 2:   # teeth, inward
        ln = Q.uniform(2.5, 5.5); b = pol(RIN + 1, t); e = pol(RIN - ln, t + Q.uniform(-4, 4))
        if broke != 1 or not within(t, a0 + 13, a1 + 3): prism(im, b[0], b[1], e[0], e[1], Q.uniform(1.1, 1.7), 2, line=False)
        t += Q.uniform(4.5, 7.5)
    return place(name, only(im, hole) if broke == 2 else im)
for a, i in RIMS: rim(f'rim{i}', a, 300 + i * 7, peak=1.6 if i == 1 else 0)
rim('rim6x', 202.5, 342, broke=1); rim('rim6y', 202.5, 342, broke=2)   # from half: what is left of the plate that went, and what went
# the near side: five scutes about the boss, and the light between them
SCU = [(-18, 54), (54, 126), (126, 198), (198, 270), (270, 342)]
def scute(name, k, seed, broke=0, cracked=False):
    Q0 = R(seed); a0, a1 = SCU[k]; g = 1.0; e = lambda r, a, s: (pol(r, a)[0] - s * g * math.sin(math.radians(a)), pol(r, a)[1] - s * g * math.cos(math.radians(a)))
    n = 8; pts = [e(8.8, a0, 1), e(15 + Q0.uniform(-1, 1), a0 + Q0.uniform(-2, 2), 1)] + [pol(SC + Q0.uniform(-.5, .5), a0 + 3.5 + (a1 - a0 - 7) * i / n) for i in range(n + 1)] + [e(15 + Q0.uniform(-1, 1), a1 + Q0.uniform(-2, 2), -1), e(8.8, a1, -1), pol(8.2, (a0 + a1) / 2)]
    m = (a0 + a1) / 2; hole = [pol(SC + 3, a0 + 22), pol(SC + 3, a1 + 3), pol(6, a1 + 3), pol(12, m + 8), pol(15, m - 12), pol(20, a0 + 30)]
    body = 2 if k in (0, 1, 2) else 1; im, ins, Q = plate(pts, body, seed, [hole] if broke == 1 else [])
    dash(im, ins, arcpts(SC - 4, a0 + 6, a1 - 6, .7, seed), ROCK[body - 1], .25, Q); dash(im, ins, arcpts(14.5, a0 + 9, a1 - 9, .6, seed * 3), ROCK[body - 1], .45, Q)
    pits(im, ins, Q, 3, a0 + 6, a1 - 6, 11, SC - 3, body); fleck(im, ins, Q, 1, a0 + 8, a1 - 8, 11, SC - 3)
    if k in (0, 2):   # where a pick has been taken to it
        for da in (-10, 9): x, y = pol(12.5, m + da); dash(im, ins, [(x + i * (.8 if da < 0 else -.7), y - i) for i in range(6)], ROCK[4])
    if cracked:
        x, y = pol(SC - 1, m + 6); pts2 = []
        for i in range(15): pts2.append((x, y)); x += (C0 - x) / 13 + Q.uniform(-.8, .8); y += (C0 - y) / 13 + Q.uniform(-.8, .8)
        dash(im, ins, pts2, H('#2ce8f5')); dash(im, ins, [(x + 1, y) for x, y in pts2], ROCK[0])
    return place(name, only(im, hole) if broke == 2 else im)
for k in range(5): scute(f'scute{k}', k, 400 + k * 11)
scute('scute2x', 2, 422, broke=1); scute('scute2y', 2, 422, broke=2); scute('scute1x', 1, 411, cracked=True)

# ---- what is in it: eight parts of the crystal, each at five lights, so the light can go round
HOLLOW = ['#181425', '#181425', '#124e89', '#124e89', '#0099db']
def sector(k, lvl):
    Q = R(500 + k * 13); a0 = k * 45 - 22.5 - 90 + 22.5; a0 = RIMS[k][0] - 22.5; a1 = a0 + 45; im = Image.new('RGBA', (88, 88), (0, 0, 0, 0)); q = im.load()
    clip = lambda x, y: rad(x, y) < 28.6 and within(ang(x, y), a0 - .6, a1 + .6)
    for y in range(88):
        for x in range(88):
            if clip(x, y) and rad(x, y) > 3: q[x, y] = H(HOLLOW[lvl] if (x + y) % 2 or lvl != 3 else '#0099db') + (255,)
    ps = [(a0 + 45 * (i + .5) / 3 + Q.uniform(-5, 5), Q.uniform(4, 8), Q.uniform(13, 19), Q.uniform(2, 2.8), -1) for i in range(3)] + [(a0 + 45 * (i + .5) / 3 + Q.uniform(-4, 4), Q.uniform(4, 7), Q.uniform(23, 28.5), Q.uniform(3.4, 5), 0) for i in range(3)]
    for a, r0, r1, w, d in ps:
        b = pol(r0, a + Q.uniform(-8, 8)); e = pol(r1, a); prism(im, b[0], b[1], e[0], e[1], w, max(0, min(4, lvl + d)) if lvl else 0, clip=clip, line=lvl < 4)
    return place(f'core{k}_{lvl}', im)
for k in range(8):
    for lvl in range(5): sector(k, lvl)
# the crown: six long ones, which come out of the front of it when the lid is up. Each stands, its foot at the bottom of its picture
BLADES = [(24, 3.4), (33, 4.2), (40, 5), (36, 4.6), (30, 4), (23, 3.4)]
def blade(i, lvl):
    ln, w = BLADES[i]; Q = R(600 + i * 5); W = int(w * 2 + 13); im = Image.new('RGBA', (W, ln + 2), (0, 0, 0, 0)); cx = W / 2; by = ln + 1
    s = 1 if i % 2 else -1
    prism(im, cx - s * 2.5, by, cx - s * (w + 4.5), by - ln * Q.uniform(.4, .52), w * .5, max(0, lvl - 1) if lvl < 4 else 4)        # a twin, leaning out
    prism(im, cx + s * 2, by, cx + s * (w + 2.5), by - ln * Q.uniform(.26, .34), w * .42, max(0, lvl - 1) if lvl < 4 else 4)
    prism(im, cx, by, cx + Q.uniform(-.6, .6), 1, w, lvl, tip=w * 2.6)
    out(f'blade{i}_{lvl}', im, (cx, by))
for i in range(6):
    for lvl in range(5): blade(i, lvl)
# studs: what has come through the rind. Three kinds, five lights. And the needles of the flare
for i, (ln, w) in enumerate(((5, 1.7), (4, 1.5), (6, 1.9))):
    for lvl in range(5):
        im = Image.new('RGBA', (9, ln + 2), (0, 0, 0, 0)); prism(im, 3, ln + 1, 2.2, ln * .45, w * .6, max(0, lvl - 1) if lvl < 4 else 4); prism(im, 5, ln + 1, 5.3, 1, w, lvl); out(f'stud{i}_{lvl}', im, (4.5, ln + 1))
for lvl in (3, 4):
    im = Image.new('RGBA', (7, 30), (0, 0, 0, 0)); prism(im, 3.5, 30, 3.5, 0, 2.2, lvl, tip=12); out(f'spine{lvl}', im, (3.5, 30))

# ---- the guild's iron on it: the boss at its side, with a glass to see the stone by; the girth; a pick somebody left in it
def boss(r, a, x, y):
    if r > 7.4: return None
    if r < 3.3: return '#181425'
    k = (a / (2 * math.pi) * 6) % 1
    if 5 < r < 6.6 and abs(k - .5) < .16: return '#c0cbdc' if r < 5.8 else '#262b44'
    return '#3a4466' if r > 6.4 else '#8b9bb4' if (y < 6 and r > 4.6) else '#5a6988' if y < 9 else '#3a4466'
def disc(name, n, f, ink=True, mark=None):
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); q = im.load(); c = (n - 1) / 2; M = {}
    for y in range(n):
        for x in range(n):
            v = f(math.hypot(x - c, y - c), math.atan2(y - c, x - c), x, y)
            if v: M[x, y] = v
    for (x, y), v in M.items(): q[x, y] = (INK if ink and any((x + a, y + b) not in M for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else H(v)) + (255,)
    out(name, im, mark or (n / 2, n / 2)); return im
im = disc('hub', 17, boss); q = im.load()
for x, y, c in ((4, 10, '#be4a2f'), (5, 11, '#733e39'), (11, 12, '#733e39'), (12, 4, '#be4a2f')): q[x, y] = H(c) + (255,)
im.save(os.path.join(OUT, 'hub.png'))
for lvl, pal in enumerate((('#262b44', '#3a4466', '#5a6988'), ('#124e89', '#0099db', '#2ce8f5'), ('#0099db', '#2ce8f5', '#ffffff'), ('#2ce8f5', '#ffffff', '#ffffff'), ('#ffffff', '#ffffff', '#ffffff'))):
    disc(f'lens{lvl}', 7, lambda r, a, x, y, p=pal: None if r > 3.3 else p[2] if (x < 3 and y < 3 and r < 2.6) else p[1] if r < 2.4 else p[0], ink=False)
rows('ring', ['.kkkkk.', 'ksssssk'.replace(' ', ''), 'ks...sk', 'ks...sk', 'ks...dk', 'kdsssdk', '.kkkkk.'], {'k': '#181425', 's': '#8b9bb4', 'd': '#3a4466'}, (3.5, 1))
def strap(name, ln, seed, end=0):   # iron, riveted, rusted; it lies along +x from its mark
    Q = R(seed); p = Piece(ln + 2, 7, seed).slab([(0, 1), (ln, 1)] + ([(ln + 2, 3.5)] if end else []) + [(ln, 6), (0, 6)], 2, 'steel')
    p.do(rivets([(x, 3) for x in range(4, ln - 1, 7)])).do(smear(Q, ln // 3, ln, 6, RUST, 1, 2))
    one(name, p, (0, 3.5))
# the bar: it turns on the boss, so it stays level however the stone rolls: before it, the crook and the lamp; behind, the rope
strap('bar', 27, 810)
rows('lchain', ['ks', 'sk', 'ks'], {'k': '#181425', 's': '#8b9bb4'}, (1, 0))
LAMP = ['...sss...', '..sk.ks..', '..sssss..', '.kSSSSSk.', 'kSSsssSSk', '.sgGGGgs.', '.sGwwwGs.', '.sGwWwGs.', '.sGwWwGs.', '.sGwwwGs.', '.sgGGGgs.', 'kSSsssSSk', '.kSSSSSk.', '...kkk...']   # its own lamp: out, and lit
rows('lantern0', LAMP, {'k': '#181425', 's': '#5a6988', 'S': '#8b9bb4', 'g': '#181425', 'G': '#262b44', 'w': '#262b44', 'W': '#3a4466'}, (4.5, 0))
rows('lantern1', LAMP, {'k': '#181425', 's': '#b86f50', 'S': '#feae34', 'g': '#feae34', 'G': '#fee761', 'w': '#ffffff', 'W': '#ffffff'}, (4.5, 0))
im = Image.new('RGBA', (15, 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im)   # a pick: the head broken off short in it, a stump of its helve
d.line([(1, 10), (9, 4)], fill=H('#b86f50'), width=2); d.line([(1, 9), (8, 4)], fill=H('#e4a672'), width=1); d.polygon([(7, 1), (12, 2), (14, 6), (11, 5), (9, 7), (7, 5)], fill=H('#5a6988')); d.line([(8, 2), (12, 3)], fill=H('#c0cbdc')); d.point([(12, 5), (9, 5)], fill=H('#be4a2f'))
out('pick', edge(im), (12, 6))

# ---- the bearer: the great one of the glimmers' kind, and they are rock crabs with the vein on their backs. The stone is
# its shell. Out of the door of it come its head, its eyes on their stalks, a great claw and a small one, and four legs.
# The same slate as the glimmers, and drawn as they are: plates, each with a lit lip and a dark one, one laid over another.
# What is nearer is lighter: its far legs, then its head, then its near legs, then its great claw
CS = 1.2   # how much bigger than it is written here everything of the bearer is drawn (the rig has the same number, from the marks)
FARC = {H(a): H(b) for a, b in (('#c0cbdc', '#5a6988'), ('#8b9bb4', '#5a6988'), ('#5a6988', '#3a4466'), ('#3a4466', '#262b44'), ('#ffffff', '#8b9bb4'), ('#2ce8f5', '#0099db'), ('#0099db', '#124e89'), ('#be4a2f', '#733e39'), ('#733e39', '#3e2731'))}
def farim(im):   # the same, on its far side: a step darker
    o = im.copy(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = q[x, y]
            if a and (r, g, b) in FARC: q[x, y] = FARC[(r, g, b)] + (255,)
    return o
def ell(cx, cy, rx, ry, rot=0, a0=0, a1=360, n=26, bump=None):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); o = []
    for i in range(n if a1 - a0 >= 360 else n + 1):
        d = a0 + (a1 - a0) * i / n; t = math.radians(d); k = bump(d) if bump else 1; x, y = rx * k * math.cos(t), -ry * k * math.sin(t); o.append((cx + x * c + y * s, cy - x * s + y * c))
    return o
def cap(a, ra, b, rb, n=7):   # a length of limb, round at both ends
    th = math.atan2(b[1] - a[1], b[0] - a[0])
    return [(a[0] + ra * math.cos(th + math.pi / 2 + math.pi * i / n), a[1] + ra * math.sin(th + math.pi / 2 + math.pi * i / n)) for i in range(n + 1)] + [(b[0] + rb * math.cos(th - math.pi / 2 + math.pi * i / n), b[1] + rb * math.sin(th - math.pi / 2 + math.pi * i / n)) for i in range(n + 1)]
def stroke(pts, r0, r1=None):   # a bent rod, as one shape
    r1 = r0 if r1 is None else r1; n = len(pts); A, B = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; r = r0 + (r1 - r0) * i / (n - 1)
        A.append((x - dy / d * r, y + dx / d * r)); B.append((x + dy / d * r, y - dx / d * r))
    return A + B[::-1]
class Art:
    """a picture made of plates. Everything is given at the size it was first drawn, and painted k times that"""
    def __init__(s, w, h, sun=SUN, k=CS): s.k, s.sun = k, sun; s.w, s.h = int(math.ceil(w * k)) + 1, int(math.ceil(h * k)) + 1; s.im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); s.q = s.im.load()
    def at(s, x, y): return int((x + .5) * s.k), int((y + .5) * s.k)
    def plate(s, pts, body, lip=2.3, low=2.4, top=1.4):
        pts = [(x * s.k, y * s.k) for x, y in pts]; m = Image.new('L', (s.w, s.h), 0); ImageDraw.Draw(m).polygon(pts, fill=255); mm = m.load(); E = [(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))]
        ins = lambda x, y: 0 <= x < s.w and 0 <= y < s.h and mm[x, y] > 0
        for y in range(s.h):
            for x in range(s.w):
                if not mm[x, y]: continue
                if not (ins(x - 1, y) and ins(x + 1, y) and ins(x, y - 1) and ins(x, y + 1)): s.q[x, y] = ROCK[0] + (255,); continue
                best = 9e9; lit = 0
                for (x0, y0), (x1, y1) in E:
                    dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy or 1; t = max(0, min(1, ((x + .5 - x0) * dx + (y + .5 - y0) * dy) / L2)); ex, ey = x0 + dx * t, y0 + dy * t; dd = math.hypot(x + .5 - ex, y + .5 - ey)
                    if dd < best: best = dd; lit = ((ex - x - .5) * s.sun[0] + (ey - y - .5) * s.sun[1]) / (dd or 1)
                k = body
                if best < lip and lit > .3: k = body + (2 if best < top and lit > .72 else 1)
                elif best < low and lit < -.3: k = body - 1
                s.q[x, y] = ROCK[max(1, min(5, k))] + (255,)
        return s
    def oval(s, cx, cy, rx, ry, body, rot=0, **k): return s.plate(ell(cx, cy, rx, ry, rot), body, **k)
    def limb(s, a, ra, b, rb, body, **k): return s.plate(cap(a, ra, b, rb), body, **k)
    def raw(s, x, y, c, any=False):   # one dot, where it is painted. c: a colour, or one of the slates (0 the line, 1 to 5)
        if 0 <= x < s.w and 0 <= y < s.h and (any or s.q[x, y][3]): s.q[x, y] = (ROCK[c] if isinstance(c, int) else H(c)) + (255,)
    def px(s, pts, c, any=False):
        for x, y in pts: s.raw(*s.at(x, y), c, any)
        return s
    def line(s, pts, c):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            (x0, y0), (x1, y1) = s.at(x0, y0), s.at(x1, y1); n = max(abs(x1 - x0), abs(y1 - y0)) or 1
            for i in range(n + 1): s.raw(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)
        return s
    def pit(s, *pts, body=3):
        for x, y in pts: x, y = s.at(x, y); s.raw(x, y, body - 2); s.raw(x + 1, y + 1, body + 1)
        return s
    def knob(s, *pts, body=3):
        for x, y in pts: x, y = s.at(x, y); s.raw(x, y, min(5, body + 2)); s.raw(x, y + 1, body - 1)
        return s
    def rivet(s, *pts):
        for x, y in pts: x, y = s.at(x, y); s.raw(x, y, '#ffffff'); s.raw(x + 1, y + 1, 0)
        return s
    def spine(s, *pts, c=5):   # (y, side): a point on its edge at that height, and one more out of it. side 1 its right, -1 its left
        for y, d in pts:
            y = s.at(0, y)[1]; xs = [x for x in range(s.w) if s.q[x, y][3]]
            if xs: x = max(xs) if d > 0 else min(xs); s.raw(x, y, c, True); s.raw(x + d, y, c, True)
        return s
    def hair(s, *pts): return s.spine(*pts, c=2)
    def saw(s, xs, y0, d, c=5):   # the edge of a claw: a pale point at each, where it is first met going d from y0
        for x in xs:
            x, y = s.at(x, y0)
            while 0 <= y < s.h and not s.q[x, y][3]: y += d
            if 0 <= y < s.h: s.raw(x, y, c)
        return s
    def gem(s, x0, y0, x1, y1, w, lvl): k = s.k; prism(s.im, x0 * k, y0 * k, x1 * k, y1 * k, w * k, lvl); return s
    def mk(s, m): return (m[0] * s.k, m[1] * s.k)
    def save(s, name, mark): out(name, s.im, s.mk(mark)); return s
    def both(s, name, mark): out(name, s.im, s.mk(mark)); out(name + '_far', farim(s.im), s.mk(mark)); return s
    def dark(s, name, mark): out(name, farim(s.im), s.mk(mark)); return s
CROOK = [(2.5, 26.5), (3, 18), (4.2, 10.5), (7.5, 5.2), (13, 2.6), (19.5, 2.8), (24.5, 4.6), (27.5, 7)]   # up from the bar's end, and over
def crook():   # the guild's iron: a post up from the end of the bar, and over, and the lamp hangs from the end of it
    a = Art(31, 30, k=1.15); a.plate(stroke(CROOK, 2, 1.7), 4, lip=1.7, low=1.6)
    a.plate([(.6, 21), (4.6, 21), (4.8, 24), (.4, 24)], 5).rivet((2, 22))                                                     # the collar it is shipped in
    a.px([(3, 15), (4, 9), (9, 4), (17, 2), (23, 4)], '#be4a2f').px([(3, 16), (5, 8), (18, 3), (24, 5)], '#733e39')
    a.px([(27, 9), (28, 9), (26, 10), (28, 10), (27, 11)], 4, any=True).px([(27, 10)], 0, any=True)                            # the eye at its end
    a.save('crook', (2.5, 26.5))
crook()
LIMB = (.88, -.47)   # a limb is drawn hanging, and is seen held out forward: so the light is on the side of it that will be uppermost
NARROW = dict(lip=1.5, low=1.6, top=0)
def head():
    a = Art(30, 21)
    a.plate([(7, 11.5), (19, 12), (24, 14.4), (21.6, 18), (11, 19.4), (6, 17)], 1)                                              # its cheek
    a.plate([(3, 14.6), (2.4, 8.4), (4.4, 4.6), (8, 2.4), (13, 1.5), (17.6, 2.6), (21.6, 5.2), (25.4, 8.2), (29.4, 11), (25.6, 13), (20, 13.4), (12, 13.8), (6, 15)], 2)   # the dome of it, down to a point between its eyes
    a.line([(14, 3), (15, 6), (16, 9), (16, 12)], 1).line([(15, 3), (16, 6), (17, 9)], 3)                                       # the groove across it
    a.pit((8, 7), (10, 10), (12, 5), (20, 8), (22, 10), (19, 11), body=2).line([(18, 4), (20, 6)], 0).line([(19, 4), (20, 5)], 4)   # pits, and an old cut
    a.pit((10, 15), (15, 16), (19, 15), body=2).px([(21, 14), (22, 14), (22, 15), (23, 15)], '#733e39').px([(21, 15), (22, 16)], '#3e2731')   # its mouth, under
    a.plate([(2, 4.8), (6.2, 3), (6.8, 16.2), (2.4, 15.6)], 4).rivet((4, 5), (4, 9), (4, 13)).px([(5, 7), (3, 11), (5, 11)], '#be4a2f').px([(5, 8), (3, 12), (4, 15)], '#733e39')   # the guild's iron on it
    return a.save('shield', (5, 11))
head()
def trunk():
    a = Art(18, 17); a.oval(5.4, 8.5, 4.8, 7.2, 1).oval(9, 8.5, 4.8, 7.8, 2).oval(12.6, 8.5, 4.6, 7.4, 2).dark('trunk', (9, 8.5))
trunk()
# its eyes: white, as a glimmer's are, with a lid of shell. Shut, half, open, wide; a pupil, and a small one for when it is afraid
E_ = {'k': '#181425', 'W': '#ffffff', 'w': '#c0cbdc', '5': '#c0cbdc', '4': '#8b9bb4', '3': '#5a6988', '2': '#3a4466', '1': '#262b44', 'c': '#2ce8f5', 'b': '#0099db', 'r': '#733e39'}
rows('eye0', ['...kkk...', '.kk444kk.', '.k43333k.', 'k4333333k', 'k3333332k', 'k3222222k', '.k22222k.', '.kk222kk.', '...kkk...'], E_, (4.5, 4.5))
rows('eye1', ['...kkk...', '.kk444kk.', '.k43333k.', 'k3333332k', 'kkkkkkkkk', 'kWWWWWWwk', '.kWWWWwk.', '.kkwwwkk.', '...kkk...'], E_, (4.5, 4.5))
rows('eye2', ['...kkk...', '.kk444kk.', '.k33332k.', 'kWWWWWWWk', 'kWWWWWWWk', 'kWWWWWWwk', '.kWWWWwk.', '.kkwwwkk.', '...kkk...'], E_, (4.5, 4.5))
rows('eye3', ['...kkk...', '.kkWWWkk.', '.kWWWWWk.', 'kWWWWWWWk', 'kWWWWWWWk', 'kWWWWWWwk', '.kWWWWwk.', '.kkwwwkk.', '...kkk...'], E_, (4.5, 4.5))
rows('pupil', ['kkk', 'kkk', 'kkk'], E_, (1.5, 1.5)); rows('pupil1', ['kk', 'kk'], E_, (1, 1))
for n, rs, mk in (('stalkA', ['.kkkk.', 'k3445k', 'k3445k', 'k3445k', 'k2334k', 'k3445k', 'k3445k', 'k3445k', 'k2334k', 'k3445k', '.kkkk.'], (3, 9.5)), ('stalkB', ['.kkkk.', 'k2334k', 'k3445k', 'k3445k', 'k3445k', 'k2334k', 'k3445k', 'k3445k', 'k3445k', '.kkkk.'], (3, 8.5))):   # a stalk stands on its joint: two lengths of it
    im = rows(n, rs, E_, mk); out(n + '_far', farim(im), mk)
rows('maxi', ['.kkk..', 'k445k.', 'k345k.', 'k345k.', 'k334kk', '.k334k', '.k234k', '..k23k', '..k2k.', '...k..'], E_, (2.5, 1))
# its great claw: an arm with the guild's iron on it, the hand with its lower finger, the finger that shuts on it
def claw():
    a = Art(13, 20, LIMB)
    a.limb((6.5, 4.5), 3.9, (6.5, 10.5), 4.3, 3, **NARROW).oval(6.5, 14.8, 5.5, 4.5, 3)
    a.pit((5, 13), (8, 16)).knob((9, 13)).spine((13, 1), (16, 1)).hair((13, -1), (16, -1))
    a.plate([(2, 5.6), (11, 5.6), (11.4, 9.4), (1.6, 9.4)], 4).rivet((4, 7), (8, 7)).px([(6, 8), (10, 8)], '#be4a2f').px([(3, 8)], '#733e39')
    a.save('arm', (6.5, 4.5))
    a = Art(31, 24)
    a.plate([(13, 13.6), (19, 13.8), (24, 13), (27.6, 11.4), (30.6, 8.6), (30.8, 11.6), (28.4, 16), (24, 19.6), (18, 21.6), (12, 21)], 3)   # its lower finger: it turns up at the end
    a.plate(ell(11.6, 13.2, 10, 8.4, rot=-8, n=40, bump=lambda d: 1 + (.1 * max(0, math.sin(math.radians(d - 40) * 6)) if 40 < d < 160 else 0)), 4)   # the hand of it, knobbed along the top
    a.plate([(2, 9), (6.4, 6.4), (8.6, 9), (8.6, 17), (5.6, 20.6), (1.6, 17)], 3)                                                # the plate over its wrist
    a.pit((11, 12), (15, 16), (12, 18), (17, 11), body=4).pit((5, 12), (4, 16)).knob((10, 8), (14, 8), (18, 14))
    a.line([(13, 9), (14, 10), (14, 11), (16, 13)], '#2ce8f5').px([(13, 10), (15, 11), (15, 13)], '#0099db').px([(14, 10)], '#ffffff')   # the vein has got into it
    a.saw((21, 23, 25, 27), 5, 1).px([(29, 11), (29, 12), (28, 13), (29, 10)], 5).px([(30, 9)], '#ffffff', any=True)                       # the edge it bites with, and its pale point
    a.gem(8.5, 8.5, 5.2, 1.2, 1.7, 2).gem(11, 7.5, 12, 2.6, 1.3, 3)                                                              # and grows on it
    a.save('palm', (4.5, 13))
    a = Art(21, 14)
    a.plate([(1, 5), (3.6, 2), (8, .8), (12.6, 1.4), (16.6, 3.6), (19.4, 7.4), (20.4, 12.2), (19, 12.8), (16.8, 9.2), (13.6, 7), (10, 6.6), (6, 8), (3, 10.6), (1, 9)], 4)
    a.knob((6, 3), (10, 2)).pit((14, 4), body=4).saw((9, 11, 13, 15), 13, -1).px([(18, 9), (19, 10), (19, 11)], 5).px([(19, 12)], '#ffffff', any=True)
    a.save('thumb', (3.5, 6))
claw()
# and its small one, on the far side
def nip():
    a = Art(9, 14, LIMB); a.limb((4.5, 3.5), 2.9, (4.5, 10.4), 3.2, 3, **NARROW).pit((4, 8)).dark('arm_far', (4.5, 3.5))
    a = Art(17, 12); a.plate([(7, 6.6), (11, 6.2), (15.8, 5), (16.4, 6.4), (12, 9.2), (7, 10.4)], 3).oval(5.8, 6, 5.2, 4.8, 3).pit((5, 6)).knob((7, 3)).saw((10, 12, 14), 2, 1).dark('nip', (2.5, 6))
    a = Art(11, 7); a.plate([(1, 2.6), (3, 1), (7, 1.2), (10.6, 4.8), (9.6, 5.8), (6.6, 4.2), (3, 5.4), (1, 4.6)], 3).dark('nipthumb', (2.5, 3))
nip()
# its feelers: three joints and a bead of crystal
rows('feel1', ['.kk.', 'k45k', 'k34k', 'k45k', 'k34k', 'k45k', 'k34k', 'k45k', 'k34k', 'k45k', 'k34k', 'k45k', '.kk.'], E_, (2, 1))
rows('feel2', ['.kk.', 'k34k', 'k4k.', 'k4k.', 'k3k.', 'k4k.', 'k4k.', 'k3k.', 'k4k.', 'k4k.', 'k3k.', '.k..'], E_, (1.5, 1)); rows('feel3', ['.k.', 'k4k', 'k3k', 'k4k', 'k3k', 'k4k', 'k3k', 'k4k', 'k3k', 'k3k', '.k.'], E_, (1.5, 1))
for lvl, pal in enumerate((('#3a4466', '#5a6988'), ('#0099db', '#2ce8f5'), ('#2ce8f5', '#ffffff'))): rows(f'bead{lvl}', ['.a.', 'aba', '.a.'], {'a': pal[0], 'b': pal[1]}, (1.5, 1.5))
# its legs: a joint and three lengths, the last a spike it stands on. One more of each, turned over, for a leg that goes back
def legs():
    a = Art(9, 9); a.oval(4.5, 4.5, 4, 4, 2).px([(4, 4)], 4).both('coxa', (4.5, 4.5))
    a = Art(12, 21, LIMB); a.limb((6, 4.4), 4.2, (6, 14.4), 3.6, 3, **NARROW).oval(6, 16.2, 4.4, 3.6, 3, **NARROW)
    a.line([(4, 6), (4, 13)], 2).pit((7, 8), (8, 12)).knob((7, 16)).spine((8, 1), (12, 1)).both('femur', (6, 4.4))
    a = Art(10, 23, LIMB); a.limb((5, 3.8), 3.5, (5, 19), 2.5, 3, **NARROW).plate([(1.2, 3.4), (8.8, 3.4), (8.6, 6.6), (1.4, 6.6)], 3, **NARROW)
    a.line([(4, 8), (4, 18)], 2).pit((6, 10), (6, 15)).spine((10, 1), (15, 1)).both('tibia', (5, 3.8))
    a = Art(9, 15, LIMB); a.plate([(1, 1), (8, 1), (8.4, 4), (7.6, 7.4), (6.2, 11), (5, 14.4), (3.8, 14.4), (3.2, 11), (2, 7.4), (.6, 4)], 3, **NARROW).line([(4, 9), (4, 13)], 5).line([(5, 9), (5, 11)], 5).line([(4, 12), (4, 13)], '#ffffff').both('toe', (4.5, 2.5))
    for n in ('femur', 'tibia', 'toe'):
        for s in ('', '_far'):
            im = Image.open(os.path.join(OUT, n + s + '.png')); out(n + '_b' + s, im.transpose(Image.FLIP_LEFT_RIGHT), (im.width - MARK[n][0], MARK[n][1]))
legs()
# the door it comes out of: what is seen in it when the plate has slid up
def den():
    im = Image.new('RGBA', (88, 88), (0, 0, 0, 0)); q = im.load(); Q = R(950)
    for y in range(88):
        for x in range(88):
            if 14 < rad(x, y) < 31.4 and within(ang(x, y), 313, 2): q[x, y] = H('#181425') + (255,)
    for a, da in ((-42, 8), (-36, 7), (-5, -8), (-10, -7)):
        b = pol(Q.uniform(21, 29), a); e = pol(Q.uniform(21, 29), a + da); prism(im, b[0], b[1], e[0], e[1], 1.5, 1, line=False)
    return place('den', im)
den()

# ---- what hangs from the boss: a brass check with the guild's lamp on it, and the rope the shift held, with its hand-loops
rows('link', ['ks', 'sk', 'ks', 'sk'], {'k': '#181425', 's': '#8b9bb4'}, (1, 0))
def check():
    p = Piece(9, 11, 750).ball(4.5, 6, 4.2, 4.6, 'brass', flat=.5)
    def f(px, ins):
        for y, r in enumerate(('.kkk.', 'k...k', 'kkkkk', '.k.k.', '.kkk.')):
            for x, c in enumerate(r):
                if c == 'k': put(px, ins, 2 + x, 4 + y, '#733e39')
        put(px, ins, 4, 1, '#181425')
    return p.do(f)
one('tag', check(), (4.5, 1), ramp={'brass': 'brass'})
RP = {'k': '#181425', 'H': '#e4a672', 'h': '#b86f50', 'e': '#733e39', 'w': '#ead4aa'}   # hemp: a length of it has no end to it, so that lengths laid one after another are one rope
rows('rope', ['kHhk', 'kHhk', 'khek', 'kwhk', 'kHhk', 'khek', 'kHhk', 'kHhk'], RP, (2, .5))
rows('loop', ['...kHhk...', '..kHhhek..', '.kHhkkhek.', 'kHhk..khek', 'kHhk..khek', 'kHhk..khek', 'kHhk..khek', '.kHhkkhek.', '..kHhhek..', '...khek...'], RP, (5, .5))   # a hand-loop spliced into it
rows('fray', ['.kHhk.', '.kHhk.', 'kHkkhk', 'kH..hk', 'H.h..h', 'h....e'], RP, (3, 0))
# glints, and chips of it
rows('glint0', ['..w..', '..w..', 'wwwww', '..w..', '..w..'], E_, (2.5, 2.5)); rows('glint1', ['.c.', 'cwc', '.c.'], E_, (1.5, 1.5))
for i, (w, h) in enumerate(((5, 7), (4, 5), (6, 9))):
    im = Image.new('RGBA', (w + 2, h + 1), (0, 0, 0, 0)); prism(im, (w + 2) / 2, h + 1, (w + 2) / 2 + .4, 0, w / 2.4, 3, tip=h * .5); out(f'chip{i}', im, ((w + 2) / 2, (h + 1) / 2))

# ---- its end: the ball in two. The front half it keeps; the other falls away behind it. Each at four lights
def sheet_of(names):
    im = Image.new('RGBA', (88, 88), (0, 0, 0, 0))
    for n in names:
        pc = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'); mx, my = MARK[n]; im.alpha_composite(pc, (int(round(C0 - mx)), int(round(C0 - my))))
    return im
def half(name, front, lvl):
    im = sheet_of([f'core{k}_{lvl}' for k in range(8)] + (['rim0', 'rim2', 'rim3'] if front else ['rim7', 'rim6x'])); q = im.load(); Q = R(970)
    cut = [C0 + (1.8 if (y // 5) % 2 else -1.8) + Q.uniform(-.9, .9) for y in range(88)]; ol, sh, bd, lt, gl = CR[lvl]
    for y in range(88):
        for x in range(88):
            if (x + .5 < cut[y]) == front: q[x, y] = (0, 0, 0, 0)
    edge(im)
    for y in range(88):   # the broken face of it, which is all crystal
        xs = [x for x in range(88) if q[x, y][3]]
        if len(xs) < 6: continue
        x0 = min(xs) if front else max(xs); d = 1 if front else -1
        if rad(x0, y) < 27: q[x0 + d, y] = gl + (255,); q[x0 + 2 * d, y] = (lt if (y // 3) % 2 else gl) + (255,); q[x0 + 3 * d, y] = (lt if (y // 2) % 3 else bd) + (255,)
    return place(name, im)
for lvl in (1, 2, 3, 4): half(f'halfF{lvl}', True, lvl); half(f'halfB{lvl}', False, lvl)

json.dump(SIZE, open(os.path.join(OUT, 'sizes.json'), 'w')); print(len(SIZE), 'pieces')
# a plate that has come off spins about its own middle (so far round the ball, so far out), and then lies down. From that
# middle, how far it reaches: on its back, on its face, and at its widest. With these none of it is ever under the floor
LOOSE = {**{f'rim{i}': (-67.5 + 45 * i, 26) for i in range(8)}, 'rim6y': (202.5, 27), **{f'scute{k}': (18 + 72 * k, 14) for k in range(5)}, 'scute2x': (162, 14), 'scute1x': (90, 14), 'scute2y': (162, 15)}
LIE = {}
for n, (a, r) in LOOSE.items():
    im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA'); q = im.load(); c, sn = math.cos(math.radians(a)), math.sin(math.radians(a)); px, py = MARK[n][0] + c * r, MARK[n][1] - sn * r; back = face = wide = 0
    for y in range(im.height):
        for x in range(im.width):
            if q[x, y][3] > 60:
                dx, dy = x + .5 - px, py - y - .5; d = dx * c + dy * sn; back = max(back, d); face = max(face, -d); wide = max(wide, math.hypot(dx, dy))
    LIE[n] = [round(back + .6, 1), round(face + .6, 1), round(wide + .6, 1)]
open(os.path.join(ROOT, 'src', 'side', 'geode-marks.js'), 'w').write("// written by tools/geode-parts.py: where each piece's joint is on its picture (for the ball's pieces, the ball's middle),\n// how much bigger than first drawn the bearer's pieces are; and how a plate that has come off lies (its back, its face, its widest)\nexport const MARK = " + json.dumps(MARK, separators=(',', ':')) + ';\nexport const CS = ' + str(CS) + ';\nexport const LIE = ' + json.dumps(LIE, separators=(',', ':')) + ';\n')
x = y = 4; row = 0; o = Image.new('RGBA', (430, 1600), H('#3a4466') + (255,))   # every piece, on one sheet
for n in SIZE:
    im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA')
    if x + im.width > 426: x = 4; y += row + 4; row = 0
    o.alpha_composite(im, (x, y)); x += im.width + 4; row = max(row, im.height)
o = o.crop((0, 0, 430, y + row + 4)); o.resize((o.width * 4, o.height * 4), 0).convert('RGB').save(os.path.join(OUT, '..', 'geode-pieces.png')); print(o.size)
