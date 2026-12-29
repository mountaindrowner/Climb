// The Precentor, his four and their hall, drawn (precentor.js says what they do; precentor-rig.js and acolyte-rig.js where
// each piece of them is): five puppets off one picture; the tiers of seats up the wall behind, and the screen the four go
// behind; the benches, whole and broken; his desk; the light he has.
import { T } from './level.js';
import { ATLAS } from './precentor-atlas.js';
import { makePuppet } from './puppet.js';
import { lit } from './render.js';
import { HALL } from './regions/chapterhouse.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pix = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }, g); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export function drawPrecentor(scene, R, B){
  const rig = B.rig, all = [], url = 'assets/side/px_precentor/atlas.png', P0 = makePuppet(scene, url, ATLAS), four = B.four.map(() => makePuppet(scene, url, ATLAS, 40, 0.034)), floor = B.floor;
  const put = (map, w, h, x, y, z, o = {}) => { const { flat, ...m0 } = o, M = flat ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: m0.blending ? 0 : 0.5, depthWrite: false, ...m0 }) : lit({ map, transparent: true, alphaTest: 0.5, ...m0 }), m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), M); m.position.set(x, y, z); scene.add(m); all.push(m); return m; };
  const x0 = (B.room.tx0 + HALL.lip + 1) * T, W = (HALL.east - HALL.lip) * 8, mid = x0 + W / 32;
  // ---- behind: three tiers of seats, each a step back and a step up, parted by arms, worn hollow where they sat
  const TH = 58, tiers = pix(W, TH, f => { const r = rand(77), C = [['#3a4466', '#5a6988', '#262b44'], ['#303a5c', '#4a5878', '#22263e'], ['#262b44', '#3a4466', '#1e2138']];
    for (let k = 2; k >= 0; k--){ const y = TH - 18 * (k + 1), [a, hi, lo] = C[k], x1 = k * 10; f(INK, x1, y - 1, W - x1 * 2, 19); f(a, x1 + 1, y, W - x1 * 2 - 2, 17); f(hi, x1 + 1, y, W - x1 * 2 - 2, 2); f(lo, x1 + 1, y + 5, W - x1 * 2 - 2, 1); f(lo, x1 + 1, y + 14, W - x1 * 2 - 2, 4);
      for (let x = x1 + 13 - k * 5; x < W - x1 - 8; x += 26){ f(INK, x - 1, y - 6, 6, 24); f(a, x, y - 5, 4, 22); f(hi, x, y - 5, 4, 1); f(hi, x, y - 5, 1, 20); f(lo, x + 8, y, 12, 1); f(lo, x + 10, y + 1, 8, 1);   // an arm; and beside it, a seat worn hollow
        if (r() < 0.16) f(INK, x + 6 + r() * 8, y, 6, 3); if (r() < 0.22){ const q = x + 6 + r() * 12; f('#265c42', q, y - 1, 5, 2); f('#3e8948', q + 1, y - 1, 3, 1); if (r() < 0.6) f('#265c42', q + 2, y + 1, 1, 4 + r() * 5); } if (r() < 0.13){ const q = x + 8 + r() * 8; f(INK, q - 1, y - 6, 5, 6); f('#ead4aa', q, y - 5, 3, 5); f('#e4a672', q, y - 2, 3, 2); } } } });
  put(tiers, W, TH, mid, floor + TH / 32, 0.0104);
  // ---- the screen they go behind: a low wall of stone cut into arches, a post at every sixth
  const SH = 42, UP = 8, screen = pix(W, SH, (f0, g) => { const r = rand(31), f = (c, x, y, w, h) => f0(c, x, y + UP, w, h); f(INK, 0, 10, W, 24); f('#5a6988', 0, 11, W, 4); f('#8b9bb4', 0, 11, W, 1); f('#3a4466', 0, 15, W, 19); f('#262b44', 0, 31, W, 3); f('#5a6988', 0, 30, W, 1);
    for (let x = 5; x < W - 10; x += 16){ for (let y = 17; y < 30; y++){ const h = y < 21 ? [2, 4, 5, 5][y - 17] : 5; g.clearRect(x + 5 - h, y + UP, h * 2, 1); f(INK, x + 4 - h, y, 1, 1); f(INK, x + 5 + h, y, 1, 1); } f('#5a6988', x - 2, 18, 1, 12); f('#8b9bb4', x - 2, 18, 1, 2); if (r() < 0.12){ f('#3a4466', x + 1, 26, 5, 4); f('#5a6988', x + 1, 26, 5, 1); } }
    for (let x = 47; x < W - 20; x += 96){ f(INK, x, 0, 11, 34); f('#3a4466', x + 1, 1, 9, 33); f('#5a6988', x + 1, 1, 3, 33); f('#8b9bb4', x + 1, 1, 9, 1); f('#262b44', x + 8, 3, 2, 31); f(INK, x - 1, 0, 13, 4); f('#5a6988', x, 1, 11, 2); f('#8b9bb4', x, 1, 11, 1); f(INK, x + 2, -7, 7, 7); f('#5a6988', x + 3, -6, 5, 3); f('#8b9bb4', x + 3, -6, 5, 1); f('#5a6988', x + 4, -3, 3, 3); } /* an iron cup on each, for its torch */ 
    for (let k = 0; k < 26; k++){ const x = Math.floor(r() * W); f('#265c42', x, 10, 4 + r() * 6, 2); f('#3e8948', x + 1, 10, 3, 1); if (r() < 0.5) f('#265c42', x + 2, 12, 1, 3 + r() * 7); } });
  put(screen, W, SH, mid, floor + SH / 32, 0.0162);
  // ---- his desk, at the far end: a slope on a turned foot, the book of the hours open on it, a bell to its side
  const desk = pix(40, 46, f => { f(INK, 9, 40, 22, 6); f('#5a6988', 10, 41, 20, 4); f('#8b9bb4', 10, 41, 20, 1); f(INK, 15, 18, 10, 23); f('#733e39', 16, 18, 8, 22); f('#b86f50', 16, 18, 3, 22); for (const y of [22, 30, 37]){ f(INK, 13, y, 14, 3); f('#b86f50', 14, y, 12, 2); f('#e4a672', 14, y, 6, 1); }
    f(INK, 3, 12, 34, 7); f('#733e39', 4, 13, 32, 5); f('#b86f50', 4, 13, 32, 1); f(INK, 5, 4, 30, 9); f('#ead4aa', 6, 5, 13, 7); f('#c0cbdc', 21, 5, 13, 7); f('#ffffff', 7, 5, 11, 1); for (let y = 7; y < 12; y += 2){ f('#8b9bb4', 8, y, 9, 1); f('#8b9bb4', 23, y, 7, 1); } f('#e43b44', 19, 4, 2, 13); f(INK, 0, 14, 6, 7); f('#e4a672', 1, 15, 4, 4); f('#feae34', 1, 18, 4, 1); });
  put(desk, 40, 46, (B.room.tx0 + 72) * T, floor + 23 / 16, 0.026);
  // ---- the benches: whole; and what is left
  const BW = HALL.bench.w * 8, BH = HALL.bench.up * 8 + 1, whole = pix(BW, BH, f => { f(INK, 0, 0, BW, 9); f('#5a6988', 1, 1, BW - 2, 6); f('#8b9bb4', 1, 1, BW - 2, 2); f('#c0cbdc', 4, 1, 12, 1); f('#c0cbdc', 28, 1, 9, 1); f('#3a4466', 1, 7, BW - 2, 1); f('#8b9bb4', 14, 3, 18, 1); f('#5a6988', 15, 1, 16, 1);
      for (const x of [4, BW - 14]){ f(INK, x, 9, 10, BH - 9); f('#3a4466', x + 1, 9, 8, BH - 10); f('#5a6988', x + 1, 9, 3, BH - 10); f('#262b44', x + 7, 10, 2, BH - 11); f(INK, x - 2, BH - 5, 14, 5); f('#5a6988', x - 1, BH - 4, 12, 3); f('#8b9bb4', x - 1, BH - 4, 12, 1); f('#8b9bb4', x + 3, 14, 4, 1); f('#8b9bb4', x + 4, 13, 2, 6); }
      f(INK, 14, 20, BW - 28, 5); f('#3a4466', 14, 21, BW - 28, 3); f('#5a6988', 14, 21, BW - 28, 1); f('#265c42', 34, 0, 9, 2); f('#3e8948', 35, 0, 6, 1); f('#265c42', 37, 2, 1, 6); }),
    broken = pix(BW, 15, f => { f(INK, 4, 4, 10, 11); f('#3a4466', 5, 5, 8, 10); f('#5a6988', 5, 5, 3, 10); f(INK, BW - 14, 7, 10, 8); f('#3a4466', BW - 13, 8, 8, 7); f('#5a6988', BW - 13, 8, 3, 7);
      for (let x = 10; x < 27; x++){ const y = 5 + Math.floor((x - 10) * 0.45); f(INK, x, y, 1, 6); f('#5a6988', x, y + 1, 1, 4); f('#8b9bb4', x, y + 1, 1, 1); } for (let x = 26; x < BW - 5; x++){ const y = 9 - Math.floor((x - 26) * 0.2); f(INK, x, y, 1, 6); f('#5a6988', x, y + 1, 1, 4); f('#8b9bb4', x, y + 1, 1, 1); } for (const [x, w] of [[1, 4], [22, 5], [30, 3], [44, 4]]){ f(INK, x, 11, w + 1, 4); f('#8b9bb4', x + 1, 12, w - 1, 1); f('#5a6988', x + 1, 13, w - 1, 2); } });
  const seats = B.benches.map(b => ({ b, a: put(whole, BW, BH, b.cx, b.cy - BH / 32 + 1 / 16, 0.0300), z: put(broken, BW, 15, b.cx, floor + 7.5 / 16, 0.0300), t: 0 }));
  // ---- light: his eye, the four's, his crack; smoke when his candles go
  const glow = pix(24, 24, f => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++){ const d = Math.hypot(x - 11.5, y - 11.5) / 12; if (d < 1 && B4[(y & 3) * 4 + (x & 3)] / 16 < (1 - d) * (1 - d) * 1.3) f('#ffffff', x, y); } });
  const eye = put(pix(4, 4, f => { f('#f77622', 0, 0, 4, 4); f('#feae34', 1, 0, 3, 3); f('#ffffff', 1, 1, 2, 2); }), 4, 4, 0, 0, 0.0365, { flat: true }), halo = put(glow, 24, 24, 0, 0, 0.0366, { flat: true, color: 0xf77622, blending: THREE.AdditiveBlending });
  const eyes = B.four.map(() => put(pix(2, 2, f => { f('#feae34', 0, 0, 2, 2); f('#fee761', 1, 0, 1, 1); }), 2, 2, 0, 0, 0.035, { flat: true }));
  const puffs = [], pg = new THREE.PlaneGeometry(2 / 16, 2 / 16); for (let k = 0; k < 12; k++){ const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0x8b9bb4, transparent: true, opacity: 0 })); m.visible = false; scene.add(m); puffs.push({ m, t: 9 }); }
  B.skin = [P0];   // (what of it is its body: hits.js)
  const D = { smoke(w){ const p = puffs.find(p => p.t > 1.6); if (p) Object.assign(p, { t: 0, x: w.x, y: w.y, k: Math.random() * 6 }); }, crash(b){ const s = seats.find(s => s.b === b); if (s) s.t = 0.3; } };
  D.show = v => { P0.m.visible = v; for (const q of four) q.m.visible = v; for (const m of all) m.visible = v; D.on = v; };
  const thin = s => Math.abs(s) < 0.12 ? 0.12 * (s < 0 ? -1 : 1) : s;
  D.draw = (dt, P) => {
    const by = Math.abs(P.x - B.x) < 24;
    P0.draw(rig.parts, rig.x, B.x, floor, thin(B.s)); const f = B.flash > 0 ? 0.55 : B.ringing > 0.2 ? 0.2 : 0; P0.mat.emissive.setRGB(f, f * 0.96, f * 0.88);
    const e = rig.eye; { const x = B.x + B.s * (e.x - rig.x) / 16, y = floor + e.y / 16, on = e.open > 0.08 && Math.abs(B.s) > 0.4; eye.visible = halo.visible = on; eye.position.set(x, y, 0.0365); eye.scale.y = Math.max(0.25, Math.min(1.25, e.open)); halo.position.set(x, y, 0.0366); halo.scale.setScalar(0.42 + e.glow * 0.3); halo.material.opacity = Math.min(0.75, 0.2 + e.glow * 0.4); }
    // the four: this side of the screen, or behind it: a little higher, and dark, with only their eyes to be seen by
    B.four.forEach((a, k) => { const q = four[k], b = a.back, y = floor + b * 3 / 16; q.m.position.z = b < 0.5 ? 0.034 + k * 0.0002 : 0.013 + k * 0.0002; const z = q.m.position.z; q.draw(a.parts, a.x, a.wx, y, thin(a.s)); q.m.position.z = z; const c = 1 - b * 0.5; q.mat.color.setRGB(c, c, 1 - b * 0.34);
      const E2 = eyes[k], ey = a.eye; E2.visible = !!ey && Math.abs(a.s) > 0.4 && D.on !== false; if (ey) E2.position.set(a.wx + a.s * (ey.x - a.x) / 16, y + ey.y / 16, z + 0.0001); E2.material.color.setScalar(ey ? 0.6 + ey.glow * 0.4 : 1); });
    for (const s of seats){ s.t = Math.max(0, s.t - dt); s.a.visible = !s.b.gone && D.on !== false; s.z.visible = !!s.b.gone && D.on !== false; s.z.position.x = s.b.cx + (s.t > 0 ? (Math.random() - 0.5) * 0.12 : 0); }
    if (by && R && R.glint){ const lit0 = B.st === 'dead' ? 0 : rig.C.lit; if (lit0 > 0.5) R.glint(B.x, floor + 3.6, 0xffb060, 0.38 + 0.06 * Math.sin(rig.time * 9), 7.5, 0); const c = rig.crack; if (c && c.k > 0.1) R.glint(B.x + B.s * (c.x - rig.x) / 16, floor + c.y / 16, 0xfeae34, Math.min(0.28, c.k * 0.28), 4.5, 0); if (e.open > 0.1) R.glint(eye.position.x, eye.position.y, 0xf77622, 0.3 + e.glow * 0.3, 3.5, 0); }
    if (B.st === 'dead' && R && R.glint && Math.abs(P.x - B.four[1].wx) < 24) for (const k of [0, 2]) R.glint((B.four[k].wx + B.four[k + 1].wx) / 2, floor + 3, 0x8b9bb4, 0.5, 6, 0);
    for (const p of puffs) if (p.t <= 1.6){ p.t += dt; p.y += dt * 1.1; p.m.visible = p.t <= 1.6; p.m.material.opacity = Math.max(0, 0.6 - p.t * 0.4); p.m.position.set(p.x + Math.sin(p.t * 5 + p.k) * 0.12, p.y, 0.045); }
  };
  return D;
}
