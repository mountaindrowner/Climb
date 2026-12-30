#!/usr/bin/env python3
# The hero's gear in one file: python3 docs/hero-gear/build.py -> docs/hero-gear/hero-gear.html
import os, re, json, base64
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../../assets/side/'
b = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
pics, strips = {}, {}
for k in ('acolyte', 'thornback', 'squall'):
    an = json.load(open(f'{A}px_{k}/sprite.json'))['anims']
    for a in ('stand', 'walk'): v = an[a]; pics[f'{k}_{a}'] = b(f'{A}px_{k}/{a}.png'); strips[f'{k}_{a}'] = {'w': v['w'], 'h': v['h'], 'n': v['frames'], 'cx': v['cx'], 'foot': v['foot']}
js = lambda f: re.sub(r'^import .*$', '', open(f'{H}/{f}').read(), flags=re.M).replace('export ', '')
t = open(H + '/page.html').read()
for k, v in (('/*DATA*/', f'const PICS = {json.dumps(pics)}, STRIPS = {json.dumps(strips)};'), ('/*RIG*/', js('../../src/side/rig.js') + js('../../src/side/hero/gear.js') + js('../../src/side/hero/hero-rig.js') + js('../../src/side/hero/shapes.js') + js('../../src/side/hero/moves.js') + js('../../src/side/hero/arts.js')), ('/*SHOW*/', js('show.js'))): t = t.replace(k, v)
open(H + '/hero-gear.html', 'w').write(t); print('hero-gear.html', len(t) // 1024, 'KB')
