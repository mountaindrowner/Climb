#!/usr/bin/env python3
# The test page in one file: python3 docs/hero-test/build.py -> docs/hero-test/hero-test.html
import os, re, json, base64
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/../../assets/side/mask_tall_c/'; A = json.load(open(D + 'sprite.json'))['anims']
b = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
own = {'idle': 'idle', 'run': 'run', 'slam': 'atk_slam_v3'}
pics = {k: b(D + f + '.png') for k, f in own.items()} | {'s_' + f[:-4]: b(f'{H}/smooth/{f}') for f in sorted(os.listdir(H + '/smooth'))}
strips = {k: {'w': A[f]['w'], 'h': A[f]['h'], 'n': A[f]['frames'], 'cx': A[f]['cx'], 'foot': A[f]['foot']} for k, f in own.items()}
js = lambda f: re.sub(r'^import .*$', '', open(f'{H}/{f}').read(), flags=re.M).replace('export ', '')
t = open(H + '/page.html').read()
for k, v in (('/*DATA*/', f'const PICS = {json.dumps(pics)}, STRIPS = {json.dumps(strips)};'), ('/*RIG*/', js('../../src/side/rig.js') + js('hero-rig.js')), ('/*SHOW*/', js('show.js'))): t = t.replace(k, v)
open(H + '/hero-test.html', 'w').write(t); print('hero-test.html', len(t) // 1024, 'KB')
