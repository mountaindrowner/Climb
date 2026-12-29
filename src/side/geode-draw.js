// The Geode and its ring, drawn (geode.js says what it does; geode-rig.js where each piece of it is; geode-loop.js how the way
// round goes): one puppet off one picture, its crystal alight of itself, and turned with the floor it is on when it is on an
// end; the galleries, cut in long courses, with the vein through them; the ends, worn to a shine; the staging and what holds
// up the island; the lamps' chains; its light on the rock; and the small ones that lived in the crystal.
import { ATLAS } from './geode-atlas.js';
import { MARK } from './geode-marks.js';
import { RAD } from './geode-rig.js';
import { makePuppet } from './puppet.js';
import { MOOD } from './render.js';
import { RING, tileOf } from './regions/ring.js';
import { HALF, ROUND, MIDY, TOPY, place, wrap } from './geode-loop.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], HOT = /^core|^blade|^stud|^lens|^spine|^bead|^half|^lantern1|^glint|^pupil/, ROPE = /^rope|^loop|^fray/, BAR = /^bar$|^crook|^lchain|^lantern/;
const dith = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g); return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };

const VEINS = [[-210, 122], [-70, 60], [-70, 190], [70, 60], [70, 190], [210, 122]];   // (the picture holds twelve lights in all, and his is one of them: three of these at a time)

export function drawGeode(scene, R, B){
  const { cx, floor } = B, all = [], url = 'assets/side/px_geode/atlas.png';
  const plain = (p, keep = all) => { const old = p.mat; p.mat = p.m.material = new THREE.MeshBasicMaterial({ map: old.map, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }); keep.push(p.m); return p; };   // (the Vein is dark, and what is in it is seen by its lamps, in the last pass)
  const it = plain(makePuppet(scene, url, ATLAS, 330, 0.034));
  { const im = new Image(); im.onload = () => { const hot = tex(canvas(ATLAS.w, ATLAS.h, (f, g) => { for (const n in ATLAS.at) if (HOT.test(n)){ const [x, y, w, h] = ATLAS.at[n]; g.drawImage(im, x, y, w, h, x, y, w, h); } })); it.mat.onBeforeCompile = sh => { sh.uniforms.hotT = { value: hot }; sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D hotT;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 1.0 + 0.6 * step(0.5, texture2D(hotT, vUv).a);'); }; it.mat.customProgramCacheKey = () => 'geode'; it.mat.needsUpdate = true; }; im.src = url; }
  const plane = (c, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), new THREE.MeshBasicMaterial({ map: c.isTexture ? c : tex(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, ...o })); m.position.set(cx + x / 16, floor + y / 16, z); scene.add(m); all.push(m); return m; };
  const soft = (c, w, h, x, y, z, o = {}) => plane(c, w, h, x, y, z, { alphaTest: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...o });
  // ---- the rock behind: long courses, as it was cut, and the vein through them
  const W = RING.w * 8, H = RING.h * 8, OX = W / 2, Y = y => H - 1 - (y + RING.foot * 8);
  const back = canvas(W, H, (f, g) => { const r = rand(71), P = ['#161527', '#1d1c33', '#262b44', '#333b5c']; f(P[0], 0, 0, W, H);   // (the way in, under it, keeps the Vein's own wall)
   
    for (let y = -3, n = 0; y < H; y += 15, n++){ let x = -((n * 37) % 80); while (x < W){ const w = 46 + r() * 78 | 0, t = r(); f(t < 0.55 ? P[1] : P[0], x, y, w - 1, 14); f(P[2], x + 1, y, w - 3, 1); if (t < 0.35) f(P[3], x + 4 + r() * 20, y, w * 0.3, 1); f(INK, x, y + 14, w, 1); f(INK, x + w - 1, y, 1, 15); for (let i = 0; i < 2; i++) f(INK, x + 6 + r() * (w - 20), y + 4 + (r() * 7 | 0), 5 + r() * 14, 1); x += w; } }
    // the vein: it wanders, and forks
    const vein = (x, y, a, n, k) => { for (let i = 0; i < n; i++){ a += (r() - 0.5) * 0.7; x += Math.cos(a) * 2; y += Math.sin(a) * 2; const c = r(); f(c < 0.12 && k ? '#2ce8f5' : c < 0.55 ? '#0099db' : '#124e89', x, y, k ? 2 : 1, 1); if (r() < 0.3) f('#124e89', x + (r() * 5 - 2), y + (r() * 5 - 2)); if (k && r() < 0.02) vein(x, y, a + (r() < 0.5 ? 0.9 : -0.9), 14 + r() * 30, 0); } };
    vein(20, Y(40), -0.3, 170, 1); vein(250, Y(190), 0.4, 130, 1); vein(620, Y(150), 2.8, 130, 1); vein(400, Y(6), -0.7, 90, 1); vein(120, Y(215), 0.2, 120, 1); vein(560, Y(30), -2.4, 60, 1); vein(300, Y(86), -0.2, 100, 1);
    // where the ball has gone by for so long, a band of the wall is rubbed: darker, and its courses gone
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const X = x - OX, YY = H - 1 - y - RING.foot * 8, d = Math.abs(X) <= HALF ? (YY < 112 ? Math.abs(YY - RAD) : Math.abs(YY - TOPY - RAD)) : Math.abs(Math.hypot(Math.abs(X) - HALF, YY - MIDY) - (ROUND - RAD)); if (d < 13 && dith(x, y) < 0.62 - d * 0.035) f(d < 5 ? '#262b44' : '#1d1c33', x, y); }
    for (let c = 0; c < RING.w; c++) for (let q = 0; q < RING.h; q++) if (q < RING.foot - 1 || tileOf(c, q) === 1) g.clearRect(c * 8, H - 8 - q * 8, 8, 8); });
  plane(back, W, H, 0, H / 2 - RING.foot * 8, 0.0104, { color: 0xc8c8dc });
  // ---- timber: what the guild propped the island with, and the staging up through it
  { const h = 112, c = canvas(W, h, f => { const r = rand(9), post = (x, w, y0, y1, dark) => { f(INK, x - 1, h - y1, w + 2, y1 - y0); f(dark ? '#3e2731' : '#5b3138', x, h - y1, w, y1 - y0); f(dark ? '#4c2b33' : '#733e39', x, h - y1, 1, y1 - y0); for (let y = y0 + 5; y < y1; y += 9 + r() * 12) f('#2a1c26', x + 1 + r() * (w - 2), h - y, 1, 4); };
      for (const X of [-150, 150]){ const x = OX + X; post(x - 4, 9, 0, 108, 1); f(INK, x - 17, 0, 35, 7); f('#4c2b33', x - 16, 1, 33, 5); f('#5b3138', x - 16, 1, 33, 1); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) f('#3e2731', x + s * (4 + i), 18 - i, 2, 2); }
      const px = q => q * 8; for (const [a, b, y] of RING.decks){ const top = (y - RING.foot) * 8 - 8; for (const x of [px(a) + 2, px(b) + 2]) post(x, 4, 0, top, 0); }
      const [a, b] = RING.decks[0]; for (let i = 0; i < 24; i++){ f('#4c2b33', px(a) + 6 + i * 1.5, h - 2 - i, 3, 1); f('#4c2b33', px(b) + 1 - i * 1.5, h - 2 - i, 3, 1); } });
    plane(c, W, h, 0, h / 2, 0.0112, { color: 0xc8c0c8 }); }
  // ---- the ends, worn to a shine; and the two noses of the island, rounded by it
  { const c = canvas(W, H, f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const X = x - OX, YY = H - 1 - y - RING.foot * 8; if (Math.abs(X) < HALF - 6) continue; const d = Math.hypot(Math.max(0, Math.abs(X) - HALF), YY - MIDY) - ROUND; if (d >= 0 && d < 15){ if (d < 1) f(YY < MIDY ? '#c0cbdc' : '#8b9bb4', x, y); else if (d < 3) f(YY < MIDY ? '#8b9bb4' : '#5a6988', x, y); else if (d < 6) f('#3a4466', x, y); else if (d < 9 || dith(x, y) > (d - 9) / 6) f(d < 8 ? '#262b44' : '#1d1c33', x, y); }
      const e = Math.hypot(Math.abs(X) - (Math.abs(X) > HALF ? HALF : Math.abs(X)), YY - MIDY); if (Math.abs(X) >= HALF - 6 && e < 8) f(YY - MIDY > 5 ? '#c0cbdc' : YY - MIDY > 3 ? '#8b9bb4' : e > 7 ? INK : '#3a4466', x, y); } });
    plane(c, W, H, 0, H / 2 - RING.foot * 8, 0.0126, { color: 0xc4c8d8 }); }
  // the shine goes on along both floors
  { const c = canvas(W, 3, f => { const r = rand(33); for (let x = 0; x < W; x++){ f('#8b9bb4', x, 0); f('#5a6988', x, 1); if (r() < 0.05) f('#ffffff', x, 0, 3, 1); if (r() < 0.3) f('#3a4466', x, 2); } }); const t = tex(c), cut = [[RING.hole[0], RING.hole[1], 0], [RING.cut[0], RING.cut[1], 1]];
    for (const [a, b, up] of cut) for (const [p, q] of [[RING.ends[0], a], [b + 1, RING.ends[1]]]){ const w = (q - p) * 8, u = t.clone(); u.needsUpdate = true; u.repeat.x = w / W; plane(u, w, 3, p * 8 - OX + w / 2, (up ? TOPY : 0) - 1.5, 0.0127, { color: 0xc4c8d8 }); } }
  // the boards: of the staging, over the cut in the island, and over the way in
  for (const [a, b, y, thick] of [...RING.decks.map(([a, b, y]) => [a, b, y - 1, 0]), [RING.cut[0], RING.cut[1], RING.top - 1, 1], [RING.hole[0], RING.hole[1], RING.foot - 1, 1]]){ const w = (b - a + 1) * 8, c = canvas(w + 2, 10, f => { const r = rand(a * 31 + y), n = Math.round(w / 14); f(INK, 0, 0, w + 2, 8); for (let i = 0; i < n; i++){ const x = 1 + Math.round(i * w / n), q = Math.round((i + 1) * w / n) - Math.round(i * w / n) - 1; f('#733e39', x, 1, q, 5); f('#b86f50', x, 1, q, 1); if (r() < 0.6) f('#e4a672', x + 1, 1, q * r() | 0, 1); f('#3e2731', x, 5, q, 1); f('#3e2731', x + 2 + r() * 4, 3, 4, 1); f('#c0cbdc', x + 1, 3); } if (thick){ f('#5a6988', 0, 0, 3, 8); f('#5a6988', w - 1, 0, 3, 8); } });
    plane(c, w + 2, 10, a * 8 - OX + w / 2, (y + 1 - RING.foot) * 8 - 5, 0.0129, { color: 0xd8d0d8 }); }
  // the lamps hang on chains, off the island and off the roof
  { const c = canvas(12, 33, f => { f(INK, 0, 0, 12, 4); f('#5a6988', 1, 0, 10, 3); for (let y = 3; y < 33; y += 4){ f(INK, 4, y, 4, 4); f('#8b9bb4', 5, y, 2, 3); f(INK, 5, y + 1, 1, 1); } }), t = tex(c); for (const L of B.lamps) plane(t, 12, 33, L.x, L.y + 24, 0.0128, { color: 0xb8b8c8 }); }
  // ---- its light on the rock; its flare; its own lamp's
  const disc = (n, c, k) => canvas(n, n, f => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (d < 1 && dith(x, y) < (1 - d) * k) f(c, x, y); } });
  const glow = soft(disc(200, '#0099db', 0.62), 200, 200, 0, 0, 0.0131), burst = soft(disc(240, '#2ce8f5', 0.9), 240, 240, 0, 0, 0.0342), lamp = soft(disc(64, '#feae34', 0.7), 64, 64, 0, 0, 0.0336), pool = B.lamps.map(L => soft(disc(180, '#b86f50', 0.42), 180, 180, L.x, L.y - 26, 0.0132));
  // the small ones that lived in the crystal (the game's own)
  const load = u => { const t = new THREE.TextureLoader().load(u); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }, small = Array.from({ length: 5 }, () => { const t = load('assets/side/px_glimmer_c/walk.png'); t.repeat.set(1 / 7, 1); const m = plane(t, 68, 68, 0, 0, 0.036); m.visible = false; return { m, t }; });

  let clock = 0; const D = {}; B.skin = [it];   // (what of it is its body: hits.js)
  // where a piece is, with the floor it is on tipped. Its rope lies along the way it has come
  const turn = q => { const [n, x, y, r, ax, ay, sx, sy] = q, rig = B.rig, p0 = B.p, k = BAR.test(n) ? B.swivel : 1, by = rig.B.y; let p = p0, dx = x - rig.x, yy = by + (y - by) * k, rr = BAR.test(n) && !/^l/.test(n) ? r * k : r;
    if (ROPE.test(n) && (p0.end || rig.move === 'roll')){ p = place(wrap(B.c + B.dir * dx * p0.scale), B.dir); dx = 0; }
    const c = Math.cos(p.tilt), s = Math.sin(p.tilt), a = dx * p.f, b = yy - RAD; return [n, p.x + c * a - s * b, p.y + s * a + c * b, p.tilt + p.f * rr, ax, ay, sx * p.f, sy * (Math.abs(k) < 0.15 ? 0.15 : k)]; };
  D.show = v => { if (D.on !== v){ D.on = v; for (const m of all) m.visible = v; for (const q of small) q.m.visible = false; } };
  D.draw = (dt, P) => { if (D.on === false) return; clock += dt; MOOD.near = Math.max(MOOD.near, 0.8); const r = B.rig, p = B.p, out = [];
    for (const b of B.litter){ const m = MARK[b.n]; if (m) out.push([b.n, b.x, b.y, b.r, m[0] + b.ox, m[1] - b.oy, b.f, 1]); }
    for (const q of r.parts) out.push(turn(q)); it.draw(out, 0, cx, floor, 1); { const k = B.flash > 0 ? 2.2 : 1; it.mat.color.setRGB(k, k, k); }
    const lv = r.lit.reduce((a, b) => a + b, 0) / 32, open = r.C.rise > 0.4 && !r.broken ? 1 : 0, f = B.lit > 0 ? B.lit / 0.34 : 0, whole = r.broken ? 0.35 : 1;
    glow.position.x = cx + p.x / 16; glow.position.y = floor + p.y / 16; glow.material.opacity = clamp((0.35 + lv * 0.6 + open * 0.2) * whole); burst.visible = f > 0; burst.position.x = glow.position.x; burst.position.y = glow.position.y; burst.material.opacity = f * 0.8;
    const L = B.put(r.lampAt); lamp.visible = r.C.lamp > 0.5; if (lamp.visible){ lamp.position.x = cx + L.x / 16; lamp.position.y = floor + L.y / 16; lamp.material.opacity = 0.8 + 0.08 * Math.sin(clock * 9); }
    B.lamps.forEach((l, i) => { pool[i].visible = B.isLit(l); });
    small.forEach(({ m, t }, i) => { const g = B.glims[i]; m.visible = !!g; if (!g) return; const w = Math.sign(g.vx) || 1; m.position.x = cx + g.x / 16; m.position.y = floor + g.y / 16 + 0.78; m.scale.set(0.62 * w, 0.62, 1); t.offset.x = Math.floor(clock * 12) % 7 / 7; });
    if (R && R.glint){ if (B.inside(P)) for (const [a, b] of VEINS.map(q => [q, Math.hypot(cx + q[0] / 16 - (P.x + B.x) / 2, (floor + q[1] / 16 - P.y) * 1.3)]).sort((u, v) => u[1] - v[1]).slice(0, 3).map(q => q[0])) R.glint(cx + a / 16, floor + b / 16, 0x8fb8ea, 1.05, 12.5, 0);   // (the vein's own light: dim, and enough to see it by, right across the ring)
      R.glint(cx + p.x / 16, floor + p.y / 16, 0x6fd8ff, (0.75 + lv * 0.5 + open * 0.25 + f) * whole, 7.5 + open * 1.5 + f * 6, 0); if (r.C.lamp > 0.5) R.glint(cx + L.x / 16, floor + L.y / 16, 0xffc070, 0.7, 8, 0); }
  };
  return D;
}
