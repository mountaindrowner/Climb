// The Hoistman and his winding-shaft, drawn (hoistman.js says what he does; hoistman-rig.js where each piece of him is, and of
// the kibble): one puppet off one picture, his heart and eye alight of themselves; the far side of the kibble behind whoever
// is in it and the near side before them; the shaft lined with logs; his planks and the strut under them; the light from the
// top, and the wet coming down through it; the light of him on the logs, with the bars of the drum turning in it; and the
// board, that says how many he let down and how many he has had back.
import { ATLAS } from './hoistman-atlas.js';
import { makePuppet } from './puppet.js';
import { MOOD } from './render.js';
import { SHAFT, EDGE, WALL, WATER, BANK, openAt } from './regions/windingshaft.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], HOT = /^heart|^eye|^pupil|^kiblit|^gullet/;
const dith = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g); return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const F3 = { D: '110101101101110', O: '111101101101111', W: '101101101111101', N: '111101101101101', U: '101101101101111', P: '111101111100100', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111' };
const BOARD = [-86, 104], LAMPS = [[-60, 96], [94, 112], [94, 10], [-70, -60]];

export function drawHoistman(scene, R, B){
  const { cx, floor } = B, all = [], url = 'assets/side/px_hoistman/atlas.png', puppet = (u, a, n, z, keep = all) => { const p = makePuppet(scene, u, a, n, z), old = p.mat; p.mat = p.m.material = new THREE.MeshBasicMaterial({ map: old.map, transparent: old.transparent, alphaTest: old.alphaTest, side: THREE.DoubleSide }); keep.push(p.m); return p; };
  // (the Shaft is dark, and what is in it is seen by its lamps, in the last pass: render.js. So none of this is lit twice)
  const him = puppet(url, ATLAS, 300, 0.034), back = puppet(url, ATLAS, 4, 0.0334), near = puppet(url, ATLAS, 6, 0.0535);
  { const im = new Image(); im.onload = () => { const c = canvas(ATLAS.w, ATLAS.h, (f, g) => { for (const n in ATLAS.at) if (HOT.test(n)){ const [x, y, w, h] = ATLAS.at[n]; g.drawImage(im, x, y, w, h, x, y, w, h); } }), hot = tex(c); for (const p of [him, near]){ p.mat.onBeforeCompile = sh => { sh.uniforms.hotT = { value: hot }; sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D hotT;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 1.0 + 0.7 * step(0.5, texture2D(hotT, vUv).a);'); }; p.mat.customProgramCacheKey = () => 'hoist'; p.mat.needsUpdate = true; } }; im.src = url; }
  const plane = (c, w, h, x, y, z, o = {}, keep = all) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), new THREE.MeshBasicMaterial({ map: c.isTexture ? c : tex(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, ...o })); m.position.set(cx + x / 16, floor + y / 16, z); scene.add(m); keep.push(m); return m; };
  const soft = (c, w, h, x, y, z, o = {}) => plane(c, w, h, x, y, z, { alphaTest: 0, depthWrite: false, ...o });
  // ---- the shaft: logs laid end over end and pinned at the corners, as the guild lined it; a post where two bays meet; moss; the wet
  const X0 = -SHAFT.mid * 8, W = WALL - X0, TOP = (SHAFT.roof + 1 - SHAFT.stage) * 8, BOT = (SHAFT.bed - SHAFT.stage) * 8, HH = TOP - BOT, X = x => x - X0, Y = y => TOP - y;
  const wall = canvas(W, HH, (f, g) => { const r = rand(5), P = ['#262b44', '#333b5c', '#4a5578', '#8b9bb4', INK]; f(P[0], 0, 0, W, HH);
    for (let y = -4, n = 0; y < HH; y += 13, n++){ let x = -((n * 41) % 70); while (x < W){ const w = 74 + (r() * 30 | 0), t = r(); f(t < 0.5 ? P[1] : P[0], x, y, w - 1, 12); f(P[2], x + 1, y + 1, w - 3, 1); if (t > 0.3) f(P[2], x + 3, y + 2, (w - 8) * r() | 0, 1); f(P[4], x, y + 11, w, 2); f(P[4], x + w - 1, y, 1, 12); for (let i = 0; i < 3; i++) f(P[4], x + 4 + r() * (w - 26), y + 4 + (r() * 5 | 0), 8 + (r() * 16 | 0), 1); if (t > 0.8){ f(P[2], x + w / 2, y + 4, 3, 3); f(P[4], x + w / 2 + 1, y + 5); } x += w; } }
    for (const q of [X(-108), X(98)]){ f(P[4], q - 6, 0, 13, HH); f(P[1], q - 5, 0, 11, HH); f(P[2], q - 4, 0, 2, HH); for (let y = 7; y < HH; y += 26) f(P[4], q + 1, y, 2, 2); }
    for (let i = 0; i < 60; i++){ const x = r() * W | 0, y = (r() * (HH / 13) | 0) * 13 - 3, n = 3 + r() * 9 | 0; for (let k = 0; k < n; k++) f(i % 3 ? '#265c42' : '#3e8948', x + k, y, 1, 1 + (r() * 4 | 0)); } for (let i = 0; i < 12; i++){ const x = r() * W | 0; for (let y = r() * 60 | 0; y < HH; y++) if (r() < 0.14) f(P[3], x, y); }
    // it goes down into the dark, under the water
    for (let y = Y(WATER); y < HH; y++) for (let x = 0; x < W; x++) if (dith(x, y) < 0.25 + (y - Y(WATER)) * 0.012) f('#0b0912', x, y);
    for (let c = 0; c < SHAFT.wall; c++) for (let q = SHAFT.bed; q <= SHAFT.roof; q++) if (!openAt(c, q)) g.clearRect(c * 8, (SHAFT.roof - q) * 8, 8, 8); });
  plane(wall, W, HH, X0 + W / 2, (TOP + BOT) / 2, 0.0104, { color: 0x9a9ab0 });
  // the light from the top of it: a long way up, and grey
  { const w = 150, h = TOP - WATER, c = canvas(w, h, f => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const u = (x - w / 2) / (40 + y * 0.12), k = (1 - Math.abs(u)) * (1 - y / (h * 1.1)) * 0.5; if (dith(x, y) < k) f(k > 0.3 ? '#c0cbdc' : '#8b9bb4', x, y); } }); soft(c, w, h, 94, (TOP + WATER) / 2, 0.0106, { opacity: 0.3 }); }
  // ---- his planks, on a joist, and the strut that holds them to the rock; what else he has
  { const w = EDGE - X0 + 2, h = 64, c = canvas(w, h, f => { const r = rand(21), Fy = 10, E2 = EDGE - X0; for (let i = 0; i < 38; i++){ const x = E2 - 8 - i, y = Fy + 14 + i; f(INK, x - 6, y - 1, 13, 3); f('#3e2731', x - 5, y, 11, 1); f('#733e39', x - 4, y, 4, 1); }
      f(INK, E2 - 42, Fy + 7, 42, 10); f('#3e2731', E2 - 41, Fy + 8, 40, 8); f('#733e39', E2 - 41, Fy + 8, 40, 2);
      for (let x = 0; x < E2; x += 21){ const q = Math.min(20, E2 - x); f(INK, x, Fy - 1, q + 1, 9); f('#733e39', x, Fy, q, 7); f('#b86f50', x, Fy, q, 1); f('#b86f50', x + 2, Fy + 1, q * r() | 0, 1); f('#3e2731', x, Fy + 5, q, 2); f('#3e2731', x + 4 + r() * 6, Fy + 3, 6, 1); f('#c0cbdc', x + 2, Fy + 2); f('#c0cbdc', x + q - 3, Fy + 2); } f('#8b9bb4', E2 - 4, Fy - 1, 5, 10); f('#5a6988', E2 - 3, Fy + 1, 3, 7); });
    plane(c, w, h, X0 + w / 2, 10 - h / 2, 0.0125, { color: 0xb4b0b4 }); }
  { const c = canvas(32, 27, f => { for (let i = 0; i < 4; i++){ const o = i % 2; f(INK, 1 - o + 1, 21 - i * 5, 28 + o * 2, 6); f('#b86f50', 2 - o + 1, 22 - i * 5, 26 + o * 2, 4); for (let x = 0; x < 26; x += 4) f('#e4a672', 3 + x + i % 3, 22 - i * 5, 2, 2); } }); plane(c, 32, 27, -66, 13.5, 0.0127, { color: 0xb4b0b4 }); }
  // the board: down, and up. Each is painted by hand, and one of them has never been painted again
  const board = [0, 1].map(up => plane(canvas(46, 42, f => { const word = (s, x, y, c, k) => { for (const ch of s){ const m = F3[ch]; for (let i = 0; i < 15; i++) if (m[i] === '1') f(c, x + (i % 3) * k, y + (i / 3 | 0) * k, k, k); x += k * 4; } }; f(INK, 0, 0, 46, 42); f('#733e39', 1, 1, 44, 40); f('#b86f50', 1, 1, 44, 1); f('#3e2731', 3, 3, 40, 36); f(INK, 3, 20, 40, 1); word('DOWN', 5, 7, '#c0cbdc', 1); word('12', 27, 7, '#ffffff', 2); word('UP', 5, 25, '#c0cbdc', 1); word(up ? '1' : '0', 31, 25, up ? '#fee761' : '#ffffff', 2); }), 46, 42, BOARD[0], BOARD[1], 0.0127, { color: up ? 0xffffff : 0xd8d4dc }));
  // ---- the light of him on the logs, and the bars of the drum turning in it; his eye's; the kibble's lamp's
  const cold = canvas(160, 160, f => { for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++){ const a = x - 79.5, b = y - 79.5, d = Math.hypot(a, b); if (d < 22 || d > 78) continue; const bar = Math.abs(Math.sin(Math.atan2(b, a) * 3)) < 0.26 ? 0.2 : 1; if (dith(x, y) < (1 - d / 78) * bar * 0.9) f('#2ce8f5', x, y); } }), glow = soft(cold, 160, 160, 0, 60, 0.0129, { blending: THREE.AdditiveBlending });
  const halo = (n, c) => canvas(n, n, f => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (d < 1 && dith(x, y) < (1 - d) * 0.6) f(c, x, y); } }), eye = soft(halo(58, '#0099db'), 58, 58, 0, 100, 0.0345, { blending: THREE.AdditiveBlending }), lamp = soft(halo(52, '#feae34'), 52, 52, 0, 0, 0.0538, { blending: THREE.AdditiveBlending });
  const ring = soft(canvas(96, 96, f => { for (let a = 0; a < 6.283; a += 0.012) f('#fee761', 48 + Math.cos(a) * 46, 48 + Math.sin(a) * 46); }), 96, 96, 0, 0, 0.0539, { blending: THREE.AdditiveBlending });
  const wet = puppet(canvas(4, 4, f => f('#8fd3ff', 0, 0, 4, 4)).toDataURL(), { w: 4, h: 4, at: { dot: [0, 0, 4, 4] } }, 60, 0.0128);

  let clock = 0, drops = [], rings = [], ding = 0; const D = {}; B.skin = [him];   // (what of it is its body: hits.js)
  D.fresh = () => {};
  D.ding = () => { ding = 1; }; D.ring = (x, big) => { rings.push({ x, t: 0, s: big ? 1 : 0.4 }); };
  D.show = v => { if (D.on !== v){ D.on = v; for (const m of all) m.visible = v; } };
  D.draw = (dt, P) => { if (D.on === false) return; clock += dt; const r = B.rig, x = cx + r.wx / 16, s = r.f * r.side, inn = B.rides || (Math.abs(P.x - B.deck.fx) < 1.1 && P.y > B.deck.fy - 0.1 && P.y < B.deck.fy + 1.5 && !P.grounded); MOOD.near = 1;
    const A = [], C = [], N = []; for (const q of r.parts){ const o = [q[0], q[1] - r.x, q[2], q[3], q[4], q[5], q[6], q[7]]; if (q[8] < 0) A.push(o); else if (inn && /^kib/.test(q[0])) N.push(o); else C.push(o); }
    back.draw(A, 0, x, floor, s); him.draw(C, 0, x, floor, s); near.draw(N, 0, x, floor, s); { const k = B.flash > 0 ? 2.2 : 1; him.mat.color.setRGB(k, k, k); }
    board[0].visible = !B.one; board[1].visible = !!B.one;
    const h = r.heartAt, k = clamp(h.k * 0.42, 0, 1.2); glow.visible = k > 0.05; glow.position.set(cx + h.x / 16, floor + h.y / 16, 0.0129); glow.rotation.z = -r.spin; glow.material.opacity = Math.min(1, k * 0.75);
    const e = r.eyeAt; eye.visible = e.k > 0.5; eye.position.set(cx + e.x / 16, floor + e.y / 16, 0.0345); eye.material.opacity = 0.2 * e.k;
    lamp.visible = r.lit > 0.5; if (lamp.visible) lamp.position.set(cx + r.lampAt.x / 16, floor + r.lampAt.y / 16, 0.0538), lamp.material.opacity = 0.75 + 0.1 * Math.sin(clock * 9);
    ding = Math.max(0, ding - dt * 1.1); ring.visible = ding > 0.01; if (ring.visible){ const b = r.bellAt, z = 0.3 + (1 - ding) * 1.5; ring.position.set(cx + b.x / 16, floor + (b.y - 10) / 16, 0.0539); ring.scale.set(z, z, 1); ring.material.opacity = ding; }
    // the wet, all the way down; and the rings it makes
    if (drops.length < 26 && Math.random() < dt * 9) drops.push({ x: EDGE + 6 + Math.random() * (WALL - EDGE - 12), y: TOP - 4, v: 0 }); const L = []; for (const d of drops){ d.v += 300 * dt; d.y -= d.v * dt; L.push(['dot', d.x, d.y, 0, 0, 0, 0.25, 0.5 + d.v / 300]); if (d.y < WATER){ d.dead = 1; rings.push({ x: d.x, t: 0.25, s: 0.3 }); } } drops = drops.filter(d => !d.dead);
    for (const o of rings){ o.t += dt; const w = (6 + o.t * 58) * o.s; for (const q of [-1, 1]) if (Math.abs(o.x + q * w - 92) < 74) L.push(['dot', o.x + q * w - 2, WATER + 1, 0, 0, 0, Math.max(0.5, 1.6 - o.t * 1.3), 0.25]); } rings = rings.filter(o => o.t < (o.s > 0.5 ? 1.2 : 0.7)); wet.draw(L, 0, cx, floor, 1);
    if (R && R.glint){ for (const [a, b] of LAMPS) R.glint(cx + a / 16, floor + b / 16, 0xc8d4ff, 0.75, 13, 0); if (h.k > 0.3) R.glint(cx + h.x / 16, floor + h.y / 16, 0x7fe8ff, 0.4 + 0.32 * h.k, 9 + h.k * 2, 0); if (e.k > 0.5) R.glint(cx + e.x / 16, floor + e.y / 16, 0x9fe8ff, 0.3 * e.k, 7, 0); if (r.lit > 0.5) R.glint(cx + r.lampAt.x / 16, floor + r.lampAt.y / 16, 0xffc070, 1.3, 9, 0); }
  };
  return D;
}
