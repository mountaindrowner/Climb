#!/usr/bin/env python3
# The hero's attacks in one file: python3 docs/hero-moves/build.py -> docs/hero-moves/hero-moves.html
import os, re, json, base64
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../../assets/side/'
b = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
pics, strips = {}, {}
for k in ('acolyte', 'thornback', 'squall'):
    an = json.load(open(f'{A}px_{k}/sprite.json'))['anims']
    for a in ('stand', 'walk', 'attack'): v = an[a]; pics[f'{k}_{a}'] = b(f'{A}px_{k}/{a}.png'); strips[f'{k}_{a}'] = {'w': v['w'], 'h': v['h'], 'n': v['frames'], 'cx': v['cx'], 'foot': v['foot']}
js = lambda f: re.sub(r'^import .*$', '', open(f'{H}/{f}').read(), flags=re.M).replace('export ', '')
t = open(H + '/page.html').read()
for k, v in (('/*DATA*/', f'const PICS = {json.dumps(pics)}, STRIPS = {json.dumps(strips)}, WAS = {json.dumps(b(H + "/before.png"))};'), ('/*RIG*/', js('../../src/side/rig.js') + js('hero-rig.js') + js('moves.js')), ('/*SHOW*/', js('show.js'))): t = t.replace(k, v)
open(H + '/hero-moves.html', 'w').write(t); print('hero-moves.html', len(t) // 1024, 'KB')
