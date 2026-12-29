// The Topiary and its garden, drawn (topiary.js says what it does; topiary-rig.js where each piece of it is): one puppet off
// one picture; the brick wall behind, with a walk along its top and a breach in it; the four yews, in the same clumps of
// leaf as the hound, that go a bite at a time; the Rot-pod it clips; and, over in the canopy, the hedge that grows when it
// has fallen.
import { T, LEVEL } from './level.js';
import { ATLAS } from './topiary-atlas.js';
import { makePuppet } from './puppet.js';
import { lit } from './render.js';
import { WIDE } from './topiary-rig.js';
import { WALLED, HEDGE } from './regions/walledgarden.js';
const THREE = window.THREE, INK = '#181425';
const sheet = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }, g); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
// what the gardeners clipped them to: [x, y, how wide (rig's WIDE), tone (0 lit, 1 plain, 2 dark)], from the ground up
export const SHAPES = {
  urn: [[-6, 12, 3, 2], [6, 12, 3, 1], [0, 14, 3, 1], [0, 23, 1, 1], [-8, 35, 4, 1], [9, 35, 4, 0], [0, 32, 5, 1], [-11, 45, 3, 1], [11, 45, 3, 0], [0, 43, 5, 0], [-14, 54, 2, 1], [-5, 55, 2, 0], [5, 55, 2, 0], [14, 54, 2, 0], [0, 64, 2, 0], [0, 71, 0, 0]],
  chair: [[-12, 12, 3, 2], [12, 12, 3, 1], [0, 13, 4, 2], [-12, 24, 4, 1], [0, 25, 4, 1], [12, 25, 3, 0], [-15, 37, 4, 1], [14, 36, 1, 0], [15, 42, 2, 0], [-15, 48, 4, 1], [-14, 60, 3, 0], [-10, 69, 2, 0], [-18, 69, 1, 1]],
  bird: [[-9, 12, 4, 2], [9, 12, 4, 1], [0, 14, 5, 2], [0, 27, 2, 1], [-7, 41, 5, 1], [6, 42, 5, 0], [-1, 49, 5, 0], [15, 50, 4, 0], [-20, 51, 4, 1], [-29, 61, 3, 1], [-21, 64, 3, 0], [20, 61, 3, 0], [-37, 71, 3, 1], [-28, 74, 2, 0], [22, 71, 3, 0], [-42, 81, 2, 0], [30, 71, 0, 0], [21, 80, 0, 0]],
  bishop: [[-10, 12, 4, 2], [10, 12, 4, 1], [0, 14, 5, 1], [0, 27, 4, 1], [-1, 37, 3, 1], [1, 46, 3, 0], [-9, 56, 2, 1], [9, 56, 2, 0], [0, 57, 4, 0], [-3, 69, 4, 1], [5, 69, 4, 0], [0, 78, 4, 0], [0, 88, 3, 0], [0, 97, 1, 0]] };
const LOW = 20;   // what is lower than this is not worth its eating, nor the cutting: it is left
const clump = (out, x, y, i, tone, b = '') => { const w = WIDE[i] + 3; out[0].push(['back' + i + b, x, y, 0, w, w, 1, 1]); out[1].push(['leaf' + tone + i + b, x, y, 0, w, w, 1, 1]); };

export function drawTopiary(scene, R, B){
  const all = [], { cx, floor } = B, url = 'assets/side/px_topiary/atlas.png', hound = makePuppet(scene, url, ATLAS, 420, 0.034), yews = makePuppet(scene, url, ATLAS, 180, 0.0165);
  const put = (map, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), lit({ map, transparent: true, alphaTest: 0.5, ...o })); m.position.set(cx + x / 16, floor + y / 16, z); scene.add(m); all.push(m); return m; };
  const col = c => (c - WALLED.mid - 0.5) * 8, L = col(2), W = col(68) - L, top = (WALLED.walk - WALLED.floor) * 8, up = 26, HH = top + up;
  // ---- the wall behind: brick, coped with stone, a pier to every eighth yard; a breach in the middle, and the low rubble of it
  const [[a0, a1], [b0, b1]] = WALLED.walks.map(([a, b]) => [col(a) - L, col(b + 1) - L]);
  const height = x => { if (x >= a1 && x < b0){ const u = Math.min(x - a1, b0 - 1 - x), s = Math.floor(u / 5); return Math.max(30 + ((x * 13 >> 4) * 7 % 11), top - 14 - s * 9 - (s * 5 % 7)); } return top - 2; };
  const wall = sheet(W, HH, (f, g) => { const r = rand(411), B0 = ['#3e2731', '#4c2b33', '#5b3138', '#733e39'];
    for (let x = 0; x < W; x++){ const h = height(x); for (let y = 0; y < h; y++){ const row = y >> 2, joint = y % 4 === 3 || (x + (row % 2) * 5) % 10 === 9; if (joint){ f('#241a28', x, HH - 1 - y); continue; } const k = ((((x + (row % 2) * 5) / 10) | 0) * 31 + row * 17) % 23; f(B0[k < 9 ? 1 : k < 17 ? 2 : k < 20 ? 3 : 0], x, HH - 1 - y); } }
    // its broken edges are ink, and the bricks at them catch the light
    for (let x = 1; x < W - 1; x++){ const h = height(x); if (x >= a1 - 1 && x <= b0){ f(INK, x, HH - h, 1, 1); f('#a35a48', x, HH - h + 1, 1, 1); if (height(x - 1) > h + 2 || height(x + 1) > h + 2) f(INK, x, HH - Math.max(height(x - 1), height(x + 1)), 1, Math.abs(Math.max(height(x - 1), height(x + 1)) - h)); } }
    for (const [p, q] of [[a0, a1], [b0, b1]]) for (let x = p + 34; x < q - 12; x += 58){ f(INK, x - 1, HH - top + 6, 16, top); f('#5b3138', x, HH - top + 6, 14, top); for (let y = 0; y < top; y += 4){ f('#241a28', x, HH - 1 - y, 14, 1); f(y % 8 ? '#733e39' : '#8a4a40', x + (y % 8 ? 0 : 7), HH - 4 - y, 6, 3); } f(INK, x - 3, HH - top + 4, 20, 6); f('#8b9bb4', x - 2, HH - top + 5, 18, 2); f('#5a6988', x - 2, HH - top + 7, 18, 2); }
    // what has grown on it: ivy, down from the walk, in long tongues
    for (const [p, q] of [[a0, a1], [b0, b1]]) for (let x = p + 6; x < q; x += 11 + r() * 26){ const l = 12 + r() * 58; for (let y = 0; y < l; y += 3){ const w = 5 - y / l * 3, sx = x + Math.sin(y * 0.16 + x) * 3; for (let k = 0; k < 3; k++) f(['#193c3e', '#265c42', '#1f4a40'][r() * 3 | 0], sx - w + r() * w * 2, HH - top + 6 + y + r() * 3, 3, 2); } }
    for (let k = 0; k < 26; k++){ const x = a1 + 8 + r() * (b0 - a1 - 20), w = 4 + r() * 7; f(INK, x, HH - 5, w + 2, 5); f(r() < 0.5 ? '#733e39' : '#5b3138', x + 1, HH - 4, w, 3); f('#a35a48', x + 1, HH - 4, w, 1); } });
  put(wall, W, HH, L + W / 2, HH / 2, 0.0104, { color: 0xb8b0c0 });
  // the stairs, at both ends, and the one in the yard: the same brick, new laid, a tread of stone on each; and the wall he comes in over
  const x9 = col(76), SW = x9 - L, st = c => { const q = WALLED.steps.find(s => c >= s[0] && c <= s[1]); return q ? (q[2] - WALLED.floor) * 8 : 0; }, stairs = sheet(SW, top, f => { const B1 = ['#5b3138', '#733e39', '#8a4a40', '#7a4238']; for (let x = 0; x < SW; x++){ const c = 2 + (x >> 3), h = st(c), l = x ? st(2 + ((x - 1) >> 3)) : h, r = x < SW - 1 ? st(2 + ((x + 1) >> 3)) : h; if (!h) continue;
      for (let y = 0; y < h; y++){ const row = y >> 2; f(y % 4 === 3 || (x + (row % 2) * 5) % 10 === 9 ? '#3e2731' : B1[(((x + (row % 2) * 5) / 10 | 0) * 31 + row * 17) % 23 % 4], x, top - 1 - y); if (y < h - 10 && (y + x) % 2 && y < 34 - (h - y) * 0.1) f('#4c2b33', x, top - 1 - y); }
      f('#8b9bb4', x, top - h, 1, 2); f('#c0cbdc', x, top - h, 1, 1); f('#5a6988', x, top - h + 2, 1, 2); f(INK, x, top - h + 4); if (x % 24 === 23) f('#5a6988', x, top - h, 1, 4); if (l < h) f(INK, x, top - h, 1, h - l); if (r < h) f(INK, x, top - h, 1, h - r); } });
  put(stairs, SW, top, L + SW / 2, top / 2, 0.0109, { color: 0xc4bcc8 });
  // the low box hedge along the foot of it, that it keeps cut to a hand's height
  const box = sheet(W, 14, f => { const r = rand(77); for (let x = 0; x < W; x++){ const h = 8 + ((x >> 3) % 9 === 4 ? 4 : 0); f(INK, x, 14 - h - 1); for (let y = 0; y < h; y++) f(r() < 0.25 ? '#265c42' : r() < 0.4 ? '#193c3e' : '#1c4a3c', x, 13 - y); f(r() < 0.6 ? '#3e8948' : '#265c42', x, 14 - h); } }); put(box, W, 14, L + W / 2, 7, 0.0108, { color: 0x9c9cb0 });
  // each yew's tub: lead, with the house's rose on it
  const tub = sheet(36, 13, f => { f(INK, 1, 0, 34, 13); f('#5a6988', 2, 1, 32, 11); f('#8b9bb4', 2, 1, 32, 2); f('#3a4466', 2, 10, 32, 2); f(INK, 2, 4, 32, 1); for (const x of [6, 28]) f('#3a4466', x, 5, 2, 5); f('#8b9bb4', 16, 5, 4, 4); f('#3a4466', 17, 6, 2, 2); }); for (const y of B.yews) put(tub, 36, 13, y.x, 6, 0.0172, { color: 0xc4c4d4 });
  // the Rot-pod
  const podT = new THREE.TextureLoader().load('assets/side/px_puff/float.png'); podT.magFilter = podT.minFilter = THREE.NearestFilter; podT.generateMipmaps = false; podT.repeat.set(1 / 9, 1); const pods = 9, pod = put(podT, 40, 40, 0, 0, 0.04);
  // ---- the hedge in the canopy: up both sides of the wall there, a step of it at each height
  const cn = LEVEL.rooms.find(r => r.name === 'canopy'), hedge = makePuppet(scene, url, ATLAS, 420, 0.0335), hx = (cn.tx0 + 16) * T, hy = (cn.ty0 + 2) * T; { const out = [[], []], r = rand(1301), rose = [];
    for (const s of [-1, 1]){ for (let y = 4; y < 112; y += 9) for (let k = 0; k < 2; k++){ const x = s * (18 + k * 9 + r() * 5); if (y > 100 && k) continue; clump(out, x, y + r() * 4, 4 + (r() * 2 | 0), s < 0 ? 1 : k ? 0 : 1, r() < 0.4 ? 'b' : ''); } }
    for (const [c, y] of HEDGE){ const x = (c - 16) * 8, t = (y - 2) * 8; for (let k = -2; k <= 2; k++) clump(out, x + k * 6.5, t - 7 + (k % 2) * 1.5, 3, k > -1 ? 0 : 1); for (let k = -1; k <= 1; k++) clump(out, x + k * 8, t - 15, 4, 2); rose.push(['rose2', x + 7, t - 6, 0, 5.5, 5.5, 1, 1], ['rose1', x - 9, t - 12, 0, 4.5, 4.5, 1, 1]); }
    for (let k = -2; k <= 2; k++) clump(out, k * 7, 112 - 2, 2, 0); hedge.draw([...out[0], ...out[1], ...rose], 0, hx, hy, 1); hedge.m.visible = false; hedge.mat.color.setRGB(1.25, 1.25, 1.2); }

  let clock = 0, dirty = true; const gone = y => { const S = SHAPES[y.kind], hi = S.filter(q => q[1] >= LOW).sort((a, b) => b[1] - a[1]), n = y.k >= 3 ? hi.length : Math.ceil(hi.length * y.k / 3); return new Set(hi.slice(0, n)); };
  const drawYews = () => { const out = [[], []]; for (const y of B.yews){ const no = gone(y), sh = y.sh > 0 ? Math.sin(clock * 60) * y.sh * 6 : 0; SHAPES[y.kind].forEach((q, j) => { if (no.has(q)) return; const u = q[1] / 90, sway = Math.sin(clock * 1.1 + y.x) * u * 0.8; clump(out, y.x + q[0] + (sh + sway) * u * 1.4, q[1], q[2], q[3], j % 3 === 1 ? 'b' : ''); }); } yews.draw([...out[0], ...out[1]], 0, cx, floor, 1); };
  B.skin = [hound];   // (what of it is its body: hits.js)
  const D = { fresh(){ dirty = true; }, fell(y, dir){ const S = SHAPES[y.kind]; for (const q of S) if (q[1] >= LOW) B.rig.loose.push({ i: q[2], tone: q[3], b: '', x: y.x + q[0], y: q[1], a: 0, vx: dir * (30 + Math.random() * 130), vy: 20 + Math.random() * 90, va: (Math.random() - 0.5) * 8, t: 0 }); } };
  D.show = (v, grown) => { if (hedge.m.visible !== grown) hedge.m.visible = grown; if (D.on === v) return; hound.m.visible = yews.m.visible = v; for (const m of all) m.visible = v; D.on = v; };
  D.draw = (dt, P) => {
    if (D.on === false) return; const r = B.rig, f = B.flash > 0 ? 0.5 : 0; clock += dt; hound.draw(r.parts, 0, cx, floor, 1); hound.body = r.parts.filter(q => q[8] < 8).length; hound.mat.emissive.setRGB(f, f, f); { const k = 1.75 - r.g * 0.13; hound.mat.color.setRGB(k, k, k * 0.96); }   // (small, it is all wire, against brick: it has to show)
    drawYews(); yews.mat.color.setRGB(0.78, 0.82, 0.84);
    const q = B.toy; pod.visible = !!q; if (q){ podT.offset.x = (Math.floor(clock * 10) % pods) / pods; pod.position.set(cx + q.x / 16, floor + q.y / 16, 0.04); }
    // the light in its pot, when it can be seen: and its eye
    if (R && R.glint && Math.abs(P.x - B.x) < 24){ if (r.size === 0 && r.heart && B.st !== 'dead') R.glint(cx + r.heart.x / 16, floor + r.heart.y / 16, 0xfeae34, 0.35 + 0.35 * Math.min(1.4, r.heart.k), 3, 0); if (r.eye && r.eye.hot && r.eye.k > 0.3) R.glint(cx + r.eye.x / 16, floor + r.eye.y / 16, 0xe43b44, 0.3, 2.4, 0); }
  };
  return D;
}
