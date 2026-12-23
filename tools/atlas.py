#!/usr/bin/env python3
"""A miniboss's pieces, put on one picture (phase 21): python3 tools/atlas.py docs/phase21-art/hauler hauler
writes assets/side/px_<name>/atlas.png and src/side/<name>-atlas.js ({ w, h, at: { piece: [x, y, w, h] } }).
One picture is one thing to load, and the whole puppet is drawn in one go (src/side/puppet.js)."""
import json, os, sys
from PIL import Image
src, name = sys.argv[1], sys.argv[2]
ims = {f[:-4]: Image.open(os.path.join(src, f)).convert('RGBA') for f in sorted(os.listdir(src)) if f.endswith('.png')}
# tallest first, in rows, a clear pixel round each
W, x, y, row, at = 256, 1, 1, 0, {}
for n in sorted(ims, key=lambda n: (-ims[n].height, n)):
    w, h = ims[n].size
    if x + w + 1 > W: x, y, row = 1, y + row + 1, 0
    at[n] = [x, y, w, h]; x += w + 1; row = max(row, h)
H = 1
while H < y + row + 1: H *= 2
out = Image.new('RGBA', (W, H))
for n, (px, py, w, h) in at.items(): out.paste(ims[n], (px, py))
os.makedirs(f'assets/side/px_{name}', exist_ok=True); out.save(f'assets/side/px_{name}/atlas.png', optimize=True)
open(f'src/side/{name}-atlas.js', 'w').write(f"// written by tools/atlas.py from {src}: where each piece is on assets/side/px_{name}/atlas.png\nexport const ATLAS = " + json.dumps({'w': W, 'h': H, 'at': at}, separators=(',', ':')) + ';\n')
print(len(at), 'pieces', W, 'x', H, os.path.getsize(f'assets/side/px_{name}/atlas.png'), 'bytes')
