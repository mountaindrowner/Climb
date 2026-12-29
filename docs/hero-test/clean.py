#!/usr/bin/env python3
# PixelLab's pictures made ready for the page (pixellab/*.png -> smooth/*.png): his cape's reds held to his own two (a long
# clip drifts to orange), stray specks and glints taken off, and the pictures each move keeps, in their order
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); N = 80; os.makedirs(H + '/smooth', exist_ok=True)
KEEP = {'idle': ('idle', range(16)), 'run': ('run', range(16)), 'go': ('go', [2, 3]), 'halt': ('halt', range(1, 13)), 'turn': ('turnf', range(2, 8)),
        'cut': ('cut', [2, 3, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24])}   # the cut lands on the seventh of these
RED = {(0xbe, 0x4a, 0x2f): (0xa2, 0x26, 0x33), (0xf7, 0x76, 0x22): (0xe4, 0x3b, 0x44)}
def one(im, glints):
    px = im.load(); seen = set()
    for y in range(N):
        for x in range(N):
            if px[x, y][3] and px[x, y][:3] in RED: px[x, y] = RED[px[x, y][:3]] + (255,)
            if px[x, y][3] and (x, y) not in seen:
                st, comp = [(x, y)], []; seen.add((x, y))
                while st:
                    a, b = st.pop(); comp.append((a, b))
                    for i in (-1, 0, 1):
                        for j in (-1, 0, 1):
                            q = (a + i, b + j)
                            if 0 <= q[0] < N and 0 <= q[1] < N and q not in seen and px[q][3]: seen.add(q); st.append(q)
                if len(comp) < 6:
                    for q in comp: px[q] = (0, 0, 0, 0)
    # glints of one to three white pixels scattered over his armour come and go from picture to picture: to its plain light
    if not glints: return im
    W = {(255, 255, 255), (0xc0, 0xcb, 0xdc)}; done = set()
    for y in range(N):
        for x in range(N):
            if (x, y) in done or not px[x, y][3] or px[x, y][:3] not in W: continue
            st, comp = [(x, y)], []; done.add((x, y))
            while st:
                a, b = st.pop(); comp.append((a, b))
                for q in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= q[0] < N and 0 <= q[1] < N and q not in done and px[q][3] and px[q][:3] in W: done.add(q); st.append(q)
            if len(comp) <= 4 and max(q[0] for q in comp) <= 46:   # (his blade, further forward, keeps its white)
                for q in comp: px[q] = (0x8b, 0x9b, 0xb4, 255)
    return im
for k, (src, ids) in KEEP.items():
    im = Image.open(f'{H}/pixellab/{src}.png').convert('RGBA'); o = Image.new('RGBA', (N * len(ids), N))
    for i, f in enumerate(ids): o.paste(one(im.crop((f * N, 0, f * N + N, N)), k in ('run', 'go', 'halt')), (i * N, 0))
    o.save(f'{H}/smooth/{k}.png'); print(k, len(ids))
