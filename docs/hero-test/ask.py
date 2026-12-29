#!/usr/bin/env python3
# The second hero of the test page: smoother drawings of him, asked of PixelLab (its proxy key is added on the way out).
#   python3 docs/hero-test/ask.py <name> [seed]   -> docs/hero-test/pixellab/<name>.png, a strip of 80 x 80 pictures, held to the palette
import sys, os, io, json, base64
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import pixellab as P
from PIL import Image, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(P.ROOT, 'assets', 'side', 'mask_tall_c'); N = 80
A = json.load(open(D + '/sprite.json'))['anims']
def pose(anim, f, flip=False):
    a = A[anim]; im = Image.open(f'{D}/{anim}.png').convert('RGBA').crop((f * a['w'], 0, (f + 1) * a['w'], a['h'])); o = Image.new('RGBA', (N, N)); o.alpha_composite(im, (round(40 - a['w'] / 2 - (a['cx'] - a['w'] / 2) + 2), 68 - a['foot'])); return ImageOps.mirror(o) if flip else o
b64 = lambda im: (lambda b: (im.save(b, 'PNG'), {'type': 'base64', 'base64': base64.b64encode(b.getvalue()).decode(), 'format': 'png'})[1])(io.BytesIO())
S = pose('stand', 0); WHO = 'a tall slender warrior in a white bone skull mask, dark steel armour, a long dark red cape and a curved sword in his right hand'; UP = 'standing upright, the curved sword held low in front'
def own(n, f): return Image.open(f'{H}/pixellab/{n}.png').convert('RGBA').crop((f * N, 0, (f + 1) * N, N))   # one of his new pictures, to go on from
def red(im):   # the cape drifts to orange in a long clip: back to its two reds
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] and '#%02x%02x%02x' % px[x, y][:3] in ('#be4a2f', '#d77643', '#f77622') and x < 44: px[x, y] = (0xa2, 0x26, 0x33, 255) if px[x, y][0] < 0xd0 else (0xe4, 0x3b, 0x44, 255)
    return im
ASK = {   # first picture, last picture, how many, the motion
  'idle': (S, S, 16, 'he stands breathing slowly: his chest and shoulders rise and settle once, his cape stirs, the sword dips a little and comes back; his feet do not move', UP),
  'turn': (S, ImageOps.mirror(S), 8, 'he turns around on the spot to face the other way: his shoulders lead, he passes through facing the viewer with his feet together, and his cape swings round after him', UP),
  'go': (S, None, 32, 'he breaks into a fast run to the right and keeps running at full speed: he leans forward, long strides, arms pumping, the sword always gripped in his right hand, his cape streaming out behind', UP),
  'stop': (pose('run', 1), S, 8, 'running fast, he plants his front foot and skids to a stop, leaning back, then straightens to stand; his cape swings forward past him and settles', 'in the middle of a running stride'),
  'cut': (S, S, 24, 'one heavy overhead sword chop: he bends his knees and lifts the sword high behind his head, holds it for a moment, then his whole body snaps forward into a deep lunge as the blade comes down in front, he holds the low lunge, then rises back to standing', UP),
}
if os.path.exists(H + '/pixellab/go.png'):
    R = red(own('go', 11)); ASK.update({
      'run': (R, R, 16, 'running to the right, one full running stride in slow motion: the back leg swings through and lands in front, then the other leg swings through and lands, his body rising and falling once with each step, arms swinging against the legs, his cape rippling behind; he ends exactly as he began', 'in the middle of a long running stride, the sword held up in front'),
      'halt': (R, S, 12, 'running fast, he plants his front foot and skids to a stop, leaning back, then straightens to stand still; his cape swings forward past him and settles', 'in the middle of a long running stride'),
      'turnf': (S, ImageOps.mirror(S), 8, 'he turns to face the other way by swinging his chest towards the viewer: halfway he faces the viewer squarely, his white mask with both eye holes seen from the front, feet together, his cape hidden behind him; then he carries on round to the other side', UP) })
def save(name, ims):
    ims = [P.snap(i.convert('RGBA')) for i in ims]; w, h = ims[0].size; o = Image.new('RGBA', (w * len(ims), h)); [o.paste(i, (k * w, 0)) for k, i in enumerate(ims)]; o.save(f'{H}/pixellab/{name}.png'); print(name, len(ims), 'pictures')
def pics(j): return [Image.open(io.BytesIO(base64.b64decode((i['base64'] if isinstance(i, dict) else i).split(',')[-1]))) for i in j['last_response']['images']]
if __name__ == '__main__':
    name = sys.argv[1]; a, z, n, what, how = ASK[name]
    body = {'first_frame': b64(a), 'description': what, 'frame_count': n, 'direction': 'east', 'view': 'side', 'subject_description': WHO, 'initial_pose': how, 'seed': int(sys.argv[2]) if len(sys.argv) > 2 else 0}
    if z: body['last_frame'] = b64(z)
    r = P.said(lambda: P.call('POST', '/animate-pixminimax', body)); j = P.wait(r['background_job_id'], name)
    if j['status'] == 'completed': save(name + (sys.argv[3] if len(sys.argv) > 3 else ''), pics(j)); print(name, 'used', json.dumps(j.get('usage') or r.get('usage')))
    else: print(json.dumps(j)[:600])
