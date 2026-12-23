#!/usr/bin/env python3
# The side view's art from PixelLab (pixellab.ai): characters, their animations, and the strips the game loads.
# The API token is not in this repository: the session's network proxy adds it to requests for api.pixellab.ai, so the
# Authorization header here carries a placeholder. Files are fetched through the API's own zip export (its file host is
# not reachable from the build machine).
#
#   python3 tools/pixellab.py balance
#   python3 tools/pixellab.py character <name> "<description>" [size] [detail] -> creates it, records its id in assets/side/pixellab.json
#   python3 tools/pixellab.py animate <name> <anim> "<action>" [frames] [mode] -> a side-view animation (east; west is the mirror);
#        action 'template:<id>' with mode skeleton-v3 poses the character (steadier); frames held to assets/side/palette.json.
#        For swings: describe the whole body in three beats, 10-13 frames, mode pixminimax (docs/side.md, the recipe)
#   python3 tools/pixellab.py pull <name>                                      -> downloads every animation and packs strips:
#        assets/side/<name>/<anim>.png (frames left to right) + assets/side/<name>/sprite.json
#   python3 tools/pixellab.py image <file> "<description>" <w> <h> [alpha]     -> assets/side/<file>.png (backgrounds, props)
#   python3 tools/pixellab.py tileset <file> "<material>" "<top layer>"        -> assets/side/<file>/ (32px side-scroller tiles)
#   python3 tools/pixellab.py unbg <file>                                      -> clears a flat backdrop the image came with
#   python3 tools/pixellab.py sfx <out.wav> "<description>" [seconds]           -> a sound effect (PixelLab's sound tool), saved as WAV
#   python3 tools/pixellab.py song <out-prefix> "<style>" [seconds] [bpm]        -> two takes of a piece of music: <out-prefix>_1.mp3, _2.mp3
#   python3 tools/pixellab.py normals <folder> [anim ...]                      -> a normal map (lite, 0.1 generation) for each strip:
#        assets/side/<folder>/<anim>_n.png, and "n": 1 on the strip in sprite.json, so the game lights it by its shape
import json, os, sys, time, io, zipfile, urllib.request, urllib.error
API = 'https://api.pixellab.ai/v2'
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..'))
OUT = os.path.join(ROOT, 'assets', 'side'); BOOK = os.environ.get('PIXELLAB_BOOK') or os.path.join(OUT, 'pixellab.json')   # PIXELLAB_BOOK: a book of its own, for several runs at once

def call(method, path, body=None, raw=False):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer from-proxy', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=180) as r: data = r.read()
    return data if raw else json.loads(data)
def book():
    try: return json.load(open(BOOK))
    except Exception: return {}
def save_book(b): os.makedirs(OUT, exist_ok=True); json.dump(b, open(BOOK, 'w'), indent=1)
def wait(job, what):
    while True:
        j = call('GET', f'/background-jobs/{job}')
        if j['status'] in ('completed', 'failed', 'cancelled'):
            print(what, j['status']); return j
        print(what, j['status'], round((j.get('last_response') or {}).get('progress') or 0, 2)); time.sleep(8)

def fetch(url, out):
    # (the file host turns away Python's own name for itself: 403. A plain client name is let through)
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'climb-build/1.0'}), timeout=180) as r: open(out, 'wb').write(r.read())
def said(fn):   # a refusal printed with what the server said, not only its code
    try: return fn()
    except urllib.error.HTTPError as e: print('HTTP', e.code, e.read()[:800].decode('utf8', 'replace')); raise SystemExit(1)
def sfx(out, prompt, seconds=1.5):
    r = said(lambda: call('POST', '/sound-effects', { 'prompt': prompt, 'seconds': float(seconds), 'name': os.path.basename(out) }))
    sid = (r.get('sound_effect') or {}).get('id'); print('sfx', os.path.basename(out), 'quoted', r.get('quoted_generations'), 'generations')
    for _ in range(90):
        j = said(lambda: call('GET', f'/sound-effects/{sid}'))
        if j['status'] == 'completed': fetch(j['audio_url'], out); print('saved', out, j.get('duration_ms'), 'ms'); return out
        if j['status'] in ('failed', 'cancelled'): print('failed', j.get('error')); return None
        time.sleep(4)
def song(prefix, style, seconds=None, bpm=None):
    body = { 'style': style, 'instrumental': True, 'name': os.path.basename(prefix) }
    if seconds: body['length_s'] = float(seconds)
    if bpm: body['bpm'] = int(bpm)
    r = said(lambda: call('POST', '/music', body)); print('song', os.path.basename(prefix), json.dumps({k: v for k, v in r.items() if k != 'usage'})[:600])
    return r
def songget(sid, out):
    for _ in range(40):
        j = said(lambda: call('GET', f'/music/{sid}'))
        if j['status'] == 'completed': fetch(j['audio_url'], out); print('saved', out, {k: j.get(k) for k in ('duration_s', 'loop_start_s', 'loop_end_s')}); return j
        if j['status'] in ('failed', 'cancelled'): print('failed', j.get('error')); return None
        time.sleep(10)
def character(name, desc, size=128, detail='highly detailed'):
    # never onto a folder that is there already: build 69 drew the Houses' moth over Ordric (both 'px_moth'). FORCE=1 to mean it
    if os.path.isdir(os.path.join(OUT, name)) and not os.environ.get('FORCE'): sys.exit(f'assets/side/{name} exists already: choose another name, or set FORCE=1 to draw over it')
    r = call('POST', '/create-character-v3', {'description': desc, 'image_size': {'width': size, 'height': size}, 'view': 'side', 'no_background': True,
                                              'outline': 'single color black outline', 'detail': detail})
    b = book(); b[name] = {'id': r['character_id'], 'description': desc, 'anims': {}}; save_book(b)
    wait(r['background_job_id'], 'character ' + name)
PALETTE = json.load(open(os.path.join(OUT, 'palette.json')))['colors'] if os.path.exists(os.path.join(OUT, 'palette.json')) else None
def animate(name, anim, action, frames=8, mode='v3'):
    """mode v3 / pixminimax: drawn from the action text; skeleton-v3 with a template id (action 'template:<id>'): the
    character posed and moved, which keeps it steadier. Every frame held to the palette."""
    b = book(); c = b[name]
    body = {'character_id': c['id'], 'mode': mode, 'animation_name': anim, 'directions': ['east']}
    if action.startswith('template:'): body['template_animation_id'] = action[9:]
    else: body['action_description'] = action
    if mode in ('v3', 'pixminimax') or (mode == 'skeleton-v3' and 'action_description' in body): body['frame_count'] = int(frames)
    if PALETTE and mode != 'template': body['target_palette'] = {'colors': PALETTE, 'name': 'Endesga 32'}
    # START=<png>: the strip begins from this picture, not the character's standing one (a move that starts in the air;
    # or him stood further over on the canvas, so a long reach is not cut off by its edge)
    if os.environ.get('START'):
        import base64; body['custom_start_frame'] = {'type': 'base64', 'base64': base64.b64encode(open(os.environ['START'], 'rb').read()).decode(), 'format': 'png'}
    r = call('POST', '/characters/animations', body)
    c['anims'][anim] = {'action': action, 'frames': int(frames), 'group': r.get('animation_group_id')}; save_book(b)
    for j in r['background_job_ids']: wait(j, f'{name} {anim}')
PPU_PULL = int(os.environ.get('PPU', '16'))
def snap(im):
    """every opaque pixel to its nearest palette colour (and alpha to all or nothing)"""
    if not PALETTE: return im
    pal = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in PALETTE]; px = im.load(); cache = {}
    for y in range(im.height):
        for x in range(im.width):
            r, g, b_, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            k = (r, g, b_)
            if k not in cache: cache[k] = min(pal, key=lambda p: (p[0] - r) ** 2 * 3 + (p[1] - g) ** 2 * 4 + (p[2] - b_) ** 2 * 2)
            px[x, y] = cache[k] + (255,)
    return im
def pull(name):
    from PIL import Image
    b = book(); c = b[name]
    z = zipfile.ZipFile(io.BytesIO(call('GET', f"/characters/{c['id']}/zip", raw=True)))
    groups = {}
    for n in z.namelist():
        parts = n.split('/')
        if len(parts) >= 5 and parts[1] == 'animations' and parts[3] == 'east' and n.endswith('.png'): groups.setdefault(parts[2], []).append(n)
        if n.endswith('rotations/east.png'): groups.setdefault('stand', []).append(n)
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True); meta = {'name': name, 'ppu': PPU_PULL, 'anims': {}}   # pixels to a world unit it is drawn for
    # an animation's folder in the export is its name, or, for a template, the template's own (running-6-frames ->
    # 'running'): give it back the name it was asked for
    ALIAS = {'breathing_idle': 'breathing-idle', 'taking_a_punch': 'taking-punch'}
    def named(f):
        if f in c['anims']: return f
        f2 = ALIAS.get(f, f.replace('_', '-'))
        for an, info in c['anims'].items():
            act = info.get('action', '')
            if act.startswith('template:') and (act[9:].startswith(f) or act[9:] == f2): return an
        return f
    groups = {named(f): v for f, v in groups.items()}
    for anim, files in groups.items():
        frames = [snap(Image.open(io.BytesIO(z.read(f))).convert('RGBA')) for f in sorted(files)]
        w = max(f.width for f in frames); h = max(f.height for f in frames)
        strip = Image.new('RGBA', (w * len(frames), h))
        for i, f in enumerate(frames): strip.paste(f, (i * w + (w - f.width) // 2, h - f.height))
        strip.save(os.path.join(d, anim + '.png'))
        # where the body is in the frame: its feet (the lowest painted row over every frame) and its middle (the
        # first frame's painted columns), so animations on different canvases line up
        bb = [f.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for f in frames]
        foot = max(b_[3] for b_ in bb if b_) + (h - frames[0].height)
        b0 = bb[0] or (0, 0, w, h); cx = (b0[0] + b0[2]) / 2 + (w - frames[0].width) / 2
        # and where the last frame stands (a climb is placed by where it ends)
        bl = bb[-1] or b0; footLast = bl[3] + (h - frames[-1].height); cxLast = (bl[0] + bl[2]) / 2 + (w - frames[-1].width) / 2
        meta['anims'][anim] = {'frames': len(frames), 'w': w, 'h': h, 'foot': foot, 'cx': cx, 'footLast': footLast, 'cxLast': cxLast}
        print(name, anim, len(frames), 'frames', w, 'x', h)
    mark_normals(d, meta)
    json.dump(meta, open(os.path.join(d, 'sprite.json'), 'w'), indent=1)

def find_b64(o):
    """the first base64 image anywhere in a response"""
    if isinstance(o, dict):
        if isinstance(o.get('base64'), str) and len(o['base64']) > 100: return o['base64']
        for v in o.values():
            r = find_b64(v)
            if r: return r
    if isinstance(o, list):
        for v in o:
            r = find_b64(v)
            if r: return r
    return None
def image(fname, desc, w, h, alpha=False):
    import base64
    r = call('POST', '/create-image-pixflux-background', {'description': desc, 'image_size': {'width': int(w), 'height': int(h)}, 'no_background': bool(alpha), 'view': 'side', 'detail': 'highly detailed', 'shading': 'detailed shading'})
    if r.get('background_job_id'): r = wait(r['background_job_id'], 'image ' + fname)
    b = find_b64(r)
    if not b: print('no image in', json.dumps(r)[:600]); return
    path = os.path.join(OUT, fname + '.png'); os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'wb').write(base64.b64decode(b.split(',')[-1])); print('wrote', path, r.get('usage'))
def mark_normals(d, meta):
    """a strip whose normal map is there says so (the game loads it then)"""
    for a, A in meta['anims'].items():
        if os.path.exists(os.path.join(d, a + '_n.png')): A['n'] = 1
        else: A.pop('n', None)
def normals(folder, anims=None, kind='character'):
    """normal maps for a sprite's strips (or a folder of single pictures), each planned once and carried through its frames"""
    import base64
    d = os.path.join(OUT, folder); sp = os.path.join(d, 'sprite.json'); meta = json.load(open(sp)) if os.path.exists(sp) else None
    names = anims or (list(meta['anims']) if meta else [f[:-4] for f in sorted(os.listdir(d)) if f.endswith('.png') and not f.endswith('_n.png')])
    for a in names:
        src = os.path.join(d, a + '.png')
        if not os.path.exists(src): print('missing', src); continue
        frames = meta['anims'][a]['frames'] if meta and a in meta['anims'] else 1
        r = call('POST', '/normal-map', {'image': {'type': 'base64', 'base64': base64.b64encode(open(src, 'rb').read()).decode(), 'format': 'png'}, 'frames': frames, 'kind': kind, 'mode': 'lite'})
        j = wait(r['background_job_id'], 'normals ' + a)
        img = (j.get('last_response') or {}).get('image'); b = img['base64'] if isinstance(img, dict) else img
        if b: open(os.path.join(d, a + '_n.png'), 'wb').write(base64.b64decode(b.split(',')[-1]))
        time.sleep(2.5)   # the service turns requests away that come too close together
    if meta: mark_normals(d, meta); json.dump(meta, open(sp, 'w'), indent=1)
def unbg(fname, tol=26):
    """an image asked for without a background sometimes comes on a flat one: flood it away from the border"""
    from PIL import Image
    path = os.path.join(OUT, fname + '.png'); im = Image.open(path).convert('RGBA'); px = im.load(); w, h = im.size
    seen = set(); stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    ref = [px[x, y] for x, y in stack if px[x, y][3] > 0]
    if not ref: print('already clear', fname); return
    bg = max(set(ref), key=ref.count)
    near = lambda c: c[3] == 0 or sum(abs(c[i] - bg[i]) for i in range(3)) <= tol
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h) or not near(px[x, y]): continue
        seen.add((x, y)); px[x, y] = (0, 0, 0, 0); stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    im.save(path); print('cleared', len(seen), 'pixels of', bg, 'from', fname)
def tileset(fname, lower, top):
    import base64
    r = call('POST', '/create-tileset-sidescroller', {'lower_description': lower, 'transition_description': top, 'tile_size': {'width': 32, 'height': 32}, 'transition_size': 0.25 if top else 0.0, 'detail': 'highly detailed'})
    print(json.dumps(r)[:400])
    tid = r.get('tileset_id') or r.get('id')
    if r.get('background_job_id'): wait(r['background_job_id'], 'tileset ' + fname)
    t = call('GET', f'/tilesets-sidescroller/{tid}')
    d = os.path.join(OUT, fname); os.makedirs(d, exist_ok=True); json.dump(t, open(os.path.join(d, 'tileset.json'), 'w'))
    n = 0
    def walk(o, path):
        nonlocal n
        if isinstance(o, dict):
            if isinstance(o.get('base64'), str) and len(o['base64']) > 100:
                open(os.path.join(d, f'tile_{n:02d}.png'), 'wb').write(base64.b64decode(o['base64'].split(',')[-1])); n += 1; return
            for k, v in o.items(): walk(v, path + [k])
        elif isinstance(o, list):
            for i, v in enumerate(o): walk(v, path + [i])
    walk(t, []); print('tiles', n)

if __name__ == '__main__':
    cmd, *a = sys.argv[1:]
    if cmd == 'balance': print(call('GET', '/balance'))
    elif cmd == 'character': character(a[0], a[1], int(a[2]) if len(a) > 2 else 128, a[3] if len(a) > 3 else 'highly detailed')
    elif cmd == 'animate': animate(a[0], a[1], a[2], a[3] if len(a) > 3 else 8, a[4] if len(a) > 4 else 'v3')
    elif cmd == 'pull': pull(a[0])
    elif cmd == 'sfx': sfx(a[0], a[1], float(a[2]) if len(a) > 2 else 1.5)
    elif cmd == 'song': song(a[0], a[1], a[2] if len(a) > 2 else None, a[3] if len(a) > 3 else None)
    elif cmd == 'songget': songget(a[0], a[1])
    elif cmd == 'image': image(a[0], a[1], a[2], a[3], len(a) > 4 and a[4] == 'alpha')
    elif cmd == 'unbg': unbg(a[0])
    elif cmd == 'normals': normals(a[0], a[1:] or None, 'object' if a[0] in ('warden', 'colossus', 'toll', 'wyrm', 'thunderhead', 'mother', 'fallen', 'props') else 'character')
    elif cmd == 'tileset': tileset(a[0], a[1], a[2] if len(a) > 2 else '')
