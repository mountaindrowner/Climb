#!/usr/bin/env python3
# One page, all in it, to watch a miniboss's rig on (<key>-page.html is its own stage, <key>-show.js its moves, if it has them): python3 docs/phase21-art/page.py hauler Hauler  ->  hauler.html
import os, sys, re, json, base64
H = os.path.dirname(os.path.abspath(__file__)); key, cls = sys.argv[1], sys.argv[2]; name = 'The ' + (sys.argv[3] if len(sys.argv) > 3 else cls); b = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
pics = {f[:-4]: b(f'{H}/{key}/{f}') for f in sorted(os.listdir(f'{H}/{key}')) if f.endswith('.png')}; pics['HERO'] = b(H + '/../../assets/side/mask_tall_c/stand.png')
if os.path.exists(f'{H}/{key}-hero.txt'):   # his moves too, for a page where he does something: a name and a strip a line
    for l in open(f'{H}/{key}-hero.txt').read().split('\n'):
        if l.strip(): n, f = l.split(); pics['H_' + n] = b(f'{H}/../../assets/side/mask_tall_c/{f}')
js = lambda f: re.sub(r'^import .*$', '', open(f'{H}/{f}').read(), flags=re.M).replace('export ', '')
own = lambda f, d: f if os.path.exists(f'{H}/{f}') else d
t = open(f'{H}/' + own(key + '-page.html', 'page.html')).read().replace('/*PICS*/', 'const PICS = ' + json.dumps(pics) + ';').replace('/*RIG*/', js('../../src/side/rig.js') + (js('../../src/side/' + key + '-marks.js') if os.path.exists(f'{H}/../../src/side/{key}-marks.js') else '') + js('../../src/side/' + key + '-rig.js') + (js(key + '-show.js') if own(key + '-show.js', '') else '') + f'\nconst makeRig = () => new {cls}();').replace('{{NAME}}', name)
open(f'{H}/{key}.html', 'w').write(t); print(key + '.html', len(t) // 1024, 'KB', len(pics) - 1, 'pictures')
