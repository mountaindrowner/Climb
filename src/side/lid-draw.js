// The Lid and the great dome, drawn (lid.js says what it does; lid-rig.js where each piece of it is; regions/dome.js the room):
// one puppet off one picture, in two halves with what it holds between them; the dome, a guild level that drowned in a night,
// timber and pipe and rails, one way in the air and another under the water; the water itself, whose top is a line that every
// blow goes out along; the three lamps on their posts, and their light going up through it; bubbles, ink, and what is thrown up.
import { ATLAS } from './lid-atlas.js';
import { makePuppet } from './puppet.js';
import { MOOD } from './render.js';
import { DOME, tileOf, wide } from './regions/dome.js';
import { DEEP, BANK, LEDGE, LAMPY } from './lid.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], HOT = /^ring\d_[2-4]|^heart|^eye|^pupil|^pin|^slit|^lamp[12]/;
const dith = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g); return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const W = DOME.w * 8, H = DOME.h * 8, OX = W / 2, WY = H - DOME.top * 8, FL = H - DOME.foot * 8;   // in the room's picture: its middle, the water's top, the bottom
const IRON = ['#8b9bb4', '#5a6988', '#be4a2f'], SPARK = ['#ffffff', '#fee761', '#feae34'], WATER = ['#ffffff', '#2ce8f5', '#0099db'], FLESH = ['#f6757a', '#b55088', '#ead4aa'], LEAF = ['#ffffff', '#d8ffb0', '#63c74d'];

export function drawLid(scene, R, B){
  const { cx, top } = B, all = [], url = 'assets/side/px_lid/atlas.png';
  const plain = p => { const old = p.mat; p.mat = p.m.material = new THREE.MeshBasicMaterial({ map: old.map, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }); all.push(p.m); return p; };   // (the levels are dark, and what is in them is seen by their lamps, in the last pass)
  const under = plain(makePuppet(scene, url, ATLAS, 260, 0.034)), over = plain(makePuppet(scene, url, ATLAS, 260, 0.0375));
  { const im = new Image(); im.onload = () => { const hot = tex(canvas(ATLAS.w, ATLAS.h, (f, g) => { for (const n in ATLAS.at) if (HOT.test(n)){ const [x, y, w, h] = ATLAS.at[n]; g.drawImage(im, x, y, w, h, x, y, w, h); } })); for (const it of [under, over]){ it.mat.onBeforeCompile = sh => { sh.uniforms.hotT = { value: hot }; sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D hotT;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= 1.0 + 0.7 * step(0.5, texture2D(hotT, vUv).a);'); }; it.mat.customProgramCacheKey = () => 'lid'; it.mat.needsUpdate = true; } }; im.src = url; }
  const plane = (c, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), new THREE.MeshBasicMaterial({ map: c.isTexture ? c : tex(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, ...o })); m.position.set(cx + x / 16, top + y / 16, z); scene.add(m); all.push(m); return m; };
  const soft = (c, w, h, x, y, z, o = {}) => plane(c, w, h, x, y, z, { alphaTest: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...o });
  // ---- the dome behind: courses of rock, the level's timber, the guild's pipe across it. In the air, and under the water
  const back = canvas(W, H, (f, g) => { const paint = wet => { const c = wet ? ['#0b2230', '#0f2b3a', '#14394a', '#1f5a6a', '#081821'] : ['#141324', '#1a192c', '#232640', '#30365a', '#0d0c18'], r = rand(23); f(c[0], 0, 0, W, H);
      for (let y = 0, n = 0; y < H; y += 13, n++){ let x = -((n * 41) % 60); while (x < W){ const w = 30 + (r() * 48 | 0), t = r(); f(t < 0.4 ? c[0] : t < 0.85 ? c[1] : c[2], x, y, w - 1, 12); if (t > 0.5) f(c[3], x + 1, y, w - 3, 1); if (t > 0.75) f(c[4], x + 5 + (r() * 9 | 0), y + 4 + (r() * 4 | 0), 6 + (r() * 10 | 0), 1); f(c[4], x, y + 12, w, 1); x += w; } }
      const T = wet ? ['#122630', '#1d3843', '#2b4d55'] : ['#2a1c26', '#4c2b33', '#733e39'];
      for (const x0 of [OX - 146, OX + 137]) for (let y = 40; y < FL; y++){ f(c[4], x0 - 1, y); f(T[2], x0, y, 2); f(T[1], x0 + 2, y, 4); f(T[0], x0 + 6, y, 3); f(c[4], x0 + 9, y); if ((y * 7 + x0) % 23 < 6) f(T[0], x0 + 3 + (y % 3 === 0 ? 1 : 0), y); }
      for (let x = OX - 180; x < OX + 180; x++){ f(T[2], x, 66, 1, 2); f(T[1], x, 68, 1, 5); f(T[0], x, 73, 1, 2); f(c[4], x, 75); if (x % 31 < 9) f(T[0], x, 70); }
      for (const [s, x0] of [[1, OX - 137], [-1, OX + 136]]) for (let i = 0; i < 22; i++){ f(T[1], x0 + s * i, 97 - i, 2, 3); f(T[2], x0 + s * i, 97 - i, 2, 1); }
      const P = wet ? ['#2f7380', '#1d4c5b', '#102c38'] : ['#4a5578', '#2b3150', '#1a1c30']; for (let x = 0; x < W; x++){ f(P[0], x, 108); f(P[1], x, 109, 1, 3); f(P[2], x, 112, 1, 2); if (x % 74 < 5){ f(P[0], x, 106, 1, 2); f(P[1], x, 108, 1, 8); } }
      if (wet) for (let y = WY; y < H; y++) for (let x = 0; x < W; x++) if (dith(x, y) < (y - WY) / 150 * 0.5 - 0.1) f(c[4], x, y); };
    paint(false); const dry = document.createElement('canvas'); dry.width = W; dry.height = H; dry.getContext('2d').drawImage(g.canvas, 0, 0); paint(true); g.drawImage(dry, 0, 0, W, WY, 0, 0, W, WY);
    // on the bottom: the level's rails, and silt over them
    for (let x = OX - 190; x < OX + 190; x++){ if (x % 14 < 8) f('#2b4d55', x, FL - 1); f(x % 40 < 3 ? '#14394a' : '#3f7f96', x, FL - 3); f('#1b4557', x, FL - 2); }
    for (let c = 0; c < DOME.w; c++) for (let q = 0; q < DOME.h; q++) if (tileOf(c, q) === 1) g.clearRect(c * 8, H - 8 - q * 8, 8, 8); });
  plane(back, W, H, 0, WY - H / 2, 0.0104, { color: 0xd0d4e0 });
  // ---- the lamps, on posts from the bottom; and their light, going up
  const post = tex(canvas(24, 48, f => { f('#081320', 1, 3, 3, 45); f('#3f7f96', 2, 4, 1, 43); f('#081320', 1, 2, 11, 3); f('#3f7f96', 2, 3, 9, 1); f('#081320', 0, 45, 6, 3); f('#2b4d55', 1, 46, 4, 1); const px = (c, a, b, w, h) => f(c, 5 + a, 5 + b, w, h); px(INK, 4, 0, 2, 4); px(INK, 1, 3, 8, 2); px('#3e8948', 2, 3, 6, 1); px(INK, 1, 5, 8, 9); px('#63c74d', 2, 6, 6, 7); px('#d8ffb0', 4, 8, 2, 4); px('#a8f070', 3, 9, 4, 2); px(INK, 2, 14, 6, 2); px('#3e8948', 3, 14, 4, 1); }));
  const lit = tex(canvas(6, 7, f => { f('#ffffff', 0, 0, 6, 7); f('#d8ffb0', 0, 6, 6, 1); f('#d8ffb0', 0, 0); f('#d8ffb0', 5, 0); }));
  const disc = (n, c, k, cut = 999) => tex(canvas(n, n, f => { for (let y = 0; y < Math.min(n, n / 2 + cut); y++) for (let x = 0; x < n; x++){ const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (d < 1 && dith(x, y) < (1 - d) * k) f(c, x, y); } }));
  // (light that lies over light: in flat steps, since two of the other kind make a grid between them)
  const haze = (n, c, k, cut = 999) => tex(canvas(n, n, (f, g) => { g.fillStyle = c; for (let y = 0; y < Math.min(n, n / 2 + cut); y++) for (let x = 0; x < n; x++){ const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2), v = Math.floor((1 - d) * (1 - d) * 9 + (dith(x, y) - 0.5) * 0.8) / 9; if (v > 0){ g.globalAlpha = Math.min(1, v * k); g.fillRect(x, y, 1, 1); } } g.globalAlpha = 1; }));
  const shaft = tex(canvas(120, 112, f => { for (let s = -1; s <= 1; s++) for (let d = 0; d < 112; d++){ const w = 2 + d * 0.1, x0 = 60 + s * 0.34 * d; for (let x = -w | 0; x <= w; x++) if (dith(x0 + x | 0, 111 - d) < 0.42 * (1 - d / 112)) f('#63c74d', x0 + x | 0, 111 - d); } }));
  const low = LAMPY - DEEP + 1, small = disc(72, '#3e8948', 0.7, low), wideT = haze(176, '#63c74d', 0.8, low), gold = haze(168, '#d77643', 0.6), hearty = disc(72, '#a22633', 0.55), upT = disc(56, '#3e8948', 0.8);
  const posts = B.lamps.map(L => { plane(post, 24, 48, L.x + 2, DEEP - 2 + 24, 0.0128, { color: 0xffffff }); return { lit: plane(lit, 6, 7, L.x, LAMPY + 1.5, 0.0129), near: soft(small, 72, 72, L.x, L.y, 0.0127), far: soft(wideT, 176, 176, L.x, L.y, 0.01265), shaft: soft(shaft, 120, 112, L.x, L.y + 62, 0.0126) }; });
  const heart = soft(hearty, 72, 72, 0, 0, 0.0336), pools = Array.from({ length: 5 }, () => soft(gold, 168, 168, 0, 0, 0.0132)), rise = Array.from({ length: 5 }, () => soft(upT, 56, 56, 0, 0, 0.0341));
  // ---- the water: a body of it, wherever its top is now, over all that is in it; and the line of its top
  const COL = 4, X0 = -BANK, N = BANK * 2 / COL, rows = DOME.top - DOME.foot, q0 = N + rows, wpos = new Float32Array(q0 * 12), wuv = new Float32Array(q0 * 8), idx = []; const quad = (P, U, n, a, b, c, d) => { P.set([a, b, 0, c, b, 0, c, d, 0, a, d, 0], n * 12); if (U) U.set([a / 2, b / 2, c / 2, b / 2, c / 2, d / 2, a / 2, d / 2], n * 8); };
  for (let k = 0; k < Math.max(q0, N * 2); k++) idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  for (let y = 0; y < rows; y++){ const w = wide(DOME.foot + y) / 2, b = (y - rows) / 2; quad(wpos, wuv, N + y, -w, b, w, y === rows - 1 ? b : b + 0.5); }
  const sheet = tex(canvas(32, 32, f => { f('#0c3040', 0, 0, 32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++){ const b = B4[(y & 3) * 4 + (x & 3)]; if (b < 3) f('#125060', x, y); else if (b > 13 && (x + y * 3) % 7 === 0) f('#1f7a8a', x, y); } })); sheet.wrapS = sheet.wrapT = THREE.RepeatWrapping;
  const geo = (P, U, n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(idx.slice(0, n * 6)); return g; }, mesh = (g, z, o) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o })); m.frustumCulled = false; m.position.set(cx, top, z); scene.add(m); all.push(m); return m; };
  const body = mesh(geo(wpos, wuv, q0), 0.071, { map: sheet, opacity: 0.4 });
  const lpos = new Float32Array(N * 2 * 12), lcol = new Float32Array(N * 2 * 12), line = mesh(geo(lpos, null, N * 2), 0.0722, { vertexColors: true }); line.geometry.setAttribute('color', new THREE.BufferAttribute(lcol, 3));
  const RGB = {}, rgb = c => RGB[c] || (RGB[c] = (k => [k.r, k.g, k.b])(new THREE.Color(c)));
  // ---- small things: squares, in one go. Bubbles go up and are gone at the top; drops fall back; ink spreads and thins
  const MAX = 420, bpos = new Float32Array(MAX * 12), bcol = new Float32Array(MAX * 12), bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bpos, 3)); bg.setAttribute('color', new THREE.BufferAttribute(bcol, 3)); { const ix = []; for (let k = 0; k < MAX; k++) ix.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); bg.setIndex(ix); }
  const dots = mesh(bg, 0.0726, { vertexColors: true }); let bits = [];
  const add = o => { if (bits.length < MAX) bits.push({ t: 0, life: 1, g: 380, s: 1, ...o }); }, some = (n, f) => { for (let i = 0; i < n; i++) add(f(i)); }, bub = (x, y, n, w = 6) => some(n, () => ({ k: 'b', x: x + rnd(-w, w), y: y + rnd(-w, w), s: Math.random() < 0.3 ? 2 : 1, vy: rnd(22, 58), vx: 0, ph: rnd(0, 6), life: 9, c: Math.random() < 0.3 ? '#ffffff' : '#7fd8ea' }));
  const splash = (x, n, v = 120, w = 8) => some(n, i => ({ x: x + rnd(-w, w), y: 2, vx: rnd(-60, 60), vy: rnd(v * 0.3, v), c: pick(WATER), s: 1 + (i % 3 === 0 ? 1 : 0), life: rnd(0.4, 0.9) })), ink = (x, y, n, w) => some(n, () => ({ k: 'i', x: x + rnd(-w, w), y: y + rnd(-w * 0.6, w * 0.6), vx: rnd(-34, 34), vy: rnd(-14, 12), s: rnd(2, 5) | 0, c: pick(['#181425', '#262b44', '#262b44']), life: rnd(0.8, 1.9) }));
  const silt = (x, n, w) => some(n, () => ({ k: 'i', x: x + rnd(-w, w), y: DEEP + rnd(1, 4), vx: rnd(-16, 16), vy: rnd(2, 10), s: rnd(2, 4) | 0, c: pick(['#262b44', '#3a4466']), life: rnd(1, 2.4) }));
  B.skin = [under, over];   // (what of it is its body: hits.js)
  const D = { bits: () => bits };
  D.hear = (type, e) => { if (D.on === false || !e.at) return; const x = (e.at.x - cx) * 16, y = (e.at.y - top) * 16, r = B.rig;
    if (type === 'miniCreak'){ if (e.drip) for (const o of [-40, -20, 0, 20, 40]) some(5, () => ({ x: x + o + rnd(-8, 8), y: y + 8, vx: rnd(-6, 6), vy: rnd(-10, 6), c: pick(WATER), life: rnd(0.4, 0.9) })); else bub(x, y - 6, 4, 26); }
    else if (type === 'miniClank'){ if (e.wet) bub(x, y + 6, 10, 40); else { some(8, i => ({ x: x + (i % 2 ? 42 : -42), y: y + 6, vx: (i % 2 ? 1 : -1) * rnd(10, 90), vy: rnd(10, 90), c: pick(SPARK), life: rnd(0.15, 0.4) })); splash(x - 46, 6, 70); splash(x + 46, 6, 70); } }
    else if (type === 'miniIron'){ if (y > 0){ some(22, () => ({ x: x + rnd(-8, 8), y: y + 6, vx: rnd(-150, 150), vy: rnd(10, 150), c: pick(SPARK), life: rnd(0.15, 0.5) })); splash(x - 48, 8, 90); splash(x + 48, 8, 90); } else bub(x, y, 8, 8); }
    else if (type === 'miniSoft') bub(x, y, 6, 6);
    else if (type === 'miniSend'){ for (const k in r.aim){ const q = r.arms[k].pts; if (q) bub(q[4].x, q[4].y, 5); } }
    else if (type === 'miniArrive') bub(x, y, 14, 9); else if (type === 'miniHeld') bub(x, y, 16, 12);
    else if (type === 'miniFlash'){ some(26, () => ({ x, y, vx: rnd(-110, 110), vy: rnd(-90, 110), c: pick(LEAF), g: 30, life: rnd(0.3, 0.8), wet: 1 })); bub(x, y, 10); }
    else if (type === 'miniRelit') some(6, () => ({ x, y, vx: rnd(-20, 20), vy: rnd(0, 30), c: pick(LEAF), g: 0, life: 0.6, wet: 1 }));
    else if (type === 'miniFlinch' || type === 'miniLap') splash(x, 14, 80, 14);
    else if (type === 'miniInk'){ some(18, () => ({ x: x + rnd(-6, 6), y, vx: rnd(-90, 90), vy: y > 0 ? rnd(0, 130) : rnd(-90, 60), c: pick(FLESH), g: y > 0 ? 380 : 40, life: rnd(0.3, 0.7), wet: y > 0 ? 0 : 1 })); ink(x, y, 16, 14); bub(x, y, 10, 10); }
    else if (type === 'miniUnchain'){ some(30, i => ({ x: x + (i % 2 ? 40 : -42), y: 4, vx: rnd(-130, 130), vy: rnd(20, 190), c: pick(IRON), s: 1 + i % 2, life: rnd(0.4, 1) })); splash(-60, 16, 150, 40); splash(60, 16, 150, 40); }
    else if (type === 'miniUnder'){ for (let q = -120; q <= 120; q += 20) splash(q, 7, e.up ? 150 : 100, 12); bub(x, -20, 40, 60); }
    else if (type === 'miniPulse') bub(x, y, 10, 24); else if (type === 'miniBubble') bub(x, y, 16, 8);
    else if (type === 'miniBreach') splash(x, 24, 170, 8);
    else if (type === 'miniSmack') some(14, () => ({ x: x + rnd(-10, 10), y: LEDGE + 1, vx: rnd(-80, 80), vy: rnd(10, 90), c: pick([...WATER, '#3a4466', '#5a6988']), life: rnd(0.2, 0.6) }));
    else if (type === 'miniLetoff') bub(x, y, 4, 3); else if (type === 'miniBob') splash(x, 7, 50, 3); else if (type === 'miniSinks') silt(x, 8, 8); else if (type === 'miniThump') silt(x, 60, 80); };
  // ---- the one that comes up before him (the game's own)
  const load = (u, n) => { const t = new THREE.TextureLoader().load(u); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.repeat.set(1 / n, 1); return t; }, sup = load('assets/side/px_sunk/attack.png', 9), swalk = load('assets/side/px_sunk/walk.png', 9), sunk = plane(sup, 92, 92, 0, 0, 0.0358); sunk.visible = false;
  let clock = 0, first = true;
  D.show = v => { if (D.on !== v){ D.on = v; for (const m of all) m.visible = v; sunk.visible = false; } };
  D.draw = (dt, P) => { if (D.on === false) return; clock += dt; MOOD.near = Math.max(MOOD.near, 0.8); const r = B.rig, C = r.C, wave = x => Math.round(r.wave(x));
    { const a = [], b = []; for (const q of r.parts) (q[8] < 2.6 ? a : b).push(q); under.draw(a, 0, cx, top, 1); over.draw(b, 0, cx, top, 1); const k = B.flash > 0 ? 2 : 1; under.mat.color.setRGB(k, k, k); over.mat.color.setRGB(k, k, k); }
    // the water's top
    for (let k = 0; k < N; k++){ const x = X0 + k * COL, y = wave(x + COL / 2) / 16, a = x / 16, b = (x + COL) / 16; quad(wpos, wuv, k, a, -0.5, b, y); const s = Math.sin(x * 0.3 + clock * 3) + Math.sin(x * 0.11 - clock * 2), c = rgb(s > 0.9 ? '#ffffff' : s > -0.4 ? '#2ce8f5' : '#0099db'), d = rgb(s > 0.2 ? '#0099db' : '#124e89'); quad(lpos, null, k * 2, a, y - 1 / 16, b, y); quad(lpos, null, k * 2 + 1, a, y - 2 / 16, b, y - 1 / 16); for (let v = 0; v < 4; v++){ lcol.set(c, k * 24 + v * 3); lcol.set(d, k * 24 + 12 + v * 3); } }
    body.geometry.attributes.position.needsUpdate = body.geometry.attributes.uv.needsUpdate = true; line.geometry.attributes.position.needsUpdate = line.geometry.attributes.color.needsUpdate = true; sheet.offset.y = Math.floor(clock * 1.5) / 32;
    // the lamps
    B.lamps.forEach((L, i) => { const q = posts[i], k = L.flare > 0 ? Math.min(1, L.flare / 1.2) : 0, tired = L.cool > 0 && !k ? 0.45 : 1; q.lit.visible = k > 0.25; q.near.material.opacity = (0.75 + 0.1 * Math.sin(clock * 2.2 + i)) * tired; q.far.visible = k > 0; q.far.material.opacity = k; q.shaft.material.opacity = (0.34 + 0.06 * Math.sin(clock * 0.9 + i * 2)) * tired + k * 0.6; q.shaft.rotation.z = Math.sin(clock * 0.5 + i) * 0.04; });
    const h = r.heartAt, hk = C.glow > 1.6 ? clamp((C.glow - 1) * 0.35 * h.open) : 0; heart.visible = hk > 0.02; heart.position.x = cx + h.x / 16; heart.position.y = top + h.y / 16; heart.material.opacity = hk;
    // what it let go: lamps going up, green; and at the top, gold
    const gone = r.loose.filter(b => b.n === 'lamp'); for (let i = 0; i < 5; i++){ const b = gone[i], p = pools[i], u = rise[i]; p.visible = !!(b && b.top); u.visible = !!(b && !b.top && b.t > 0.5); if (b){ p.position.x = u.position.x = cx + b.x / 16; p.position.y = u.position.y = top + (b.y - 6) / 16; p.material.opacity = 0.85 + 0.06 * Math.sin(clock * 6 + i * 2); } }
    // the Sunk
    { const S = B.sunk; sunk.visible = !!S; if (S){ const upr = S.st !== 'down', k = upr ? (S.st === 'up' ? 2 + (S.t * 5 | 0) % 2 : 8) : Math.max(0, 2 - (S.t * 4 | 0)); if (sunk.material.map !== (upr ? sup : swalk)){ sunk.material.map = upr ? sup : swalk; } sunk.material.map.offset.x = k / 9; sunk.scale.x = -1; sunk.rotation.z = S.st === 'up' ? 0.9 : upr ? 0.9 - Math.sin(clock * 9) * 0.12 : 0; sunk.position.x = cx + S.x / 16; sunk.position.y = top + (S.y + (upr ? 20 : 33)) / 16; } }
    // bubbles, ink, drops
    if (dt > 0){ if (Math.random() < dt * 3) bub(rnd(-120, 120), DEEP + 4, 1); if (Math.random() < dt * 1.4) add({ x: rnd(-120, 120), y: 92, vx: 0, vy: 0, c: '#2ce8f5', life: 2 });
      for (const o of bits){ o.t += dt; if (o.k === 'b'){ o.y += o.vy * dt; o.x += Math.sin(o.t * 6 + o.ph) * 8 * dt; if (o.y > r.wave(o.x) - 1) o.t = 99; continue; } if (o.k === 'i'){ o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 0.97; continue; }
        o.vy -= o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.wet){ o.vx *= 0.96; o.vy *= 0.96; } else if (o.y < 0 && o.vy < 0 && Math.abs(o.x) < BANK){ if (o.y > -8 && Math.random() < 0.4 && r.rings.length < 9) r.ring(o.x, 0.7); o.t = 99; } else if (o.y < LEDGE && Math.abs(o.x) > BANK && o.vy < 0){ o.y = LEDGE; o.vy *= -0.3; o.vx *= 0.5; } } bits = bits.filter(o => o.t < o.life); }
    let n = 0; for (const o of bits){ if (n >= MAX) break; const u = o.t / o.life, s = o.k === 'i' ? Math.max(1, Math.round(o.s * (u < 0.3 ? 0.6 + u * 1.4 : 1 - (u - 0.3)))) : o.s, x = Math.round(o.x) / 16, y = Math.round(o.y) / 16; quad(bpos, null, n, x, y, x + s / 16, y + s / 16); const c = rgb(o.c); for (let v = 0; v < 4; v++) bcol.set(c, n * 12 + v * 3); n++; } bg.setDrawRange(0, n * 6); bg.attributes.position.needsUpdate = bg.attributes.color.needsUpdate = true;
    // its light, and the dome's
    if (R && R.glint){ const g = (x, y, c, p, q) => R.glint(cx + x / 16, top + y / 16, c, p, q, 0), done = gone.filter(b => b.top);
      B.lamps.forEach(L => { const k = L.flare > 0 ? Math.min(1, L.flare / 1.2) : 0; g(L.x, L.y, k ? 0xb8ffb0 : 0x7fe8b0, (L.cool > 0 && !k ? 0.6 : 0.95) + k * 1.1, 8.5 + k * 4); });
      if (done.length) for (const b of done.filter((_, i) => i % 2 === 0)) g(b.x, b.y + 6, 0xffc070, 1.25, 11.5); else { g(-90, 46, 0x8fb0e0, 0.85, 10.5); g(90, 46, 0x8fb0e0, 0.85, 10.5); }
      g(r.x, r.y - 26, C.ring > 2.4 ? 0x9fd8ff : 0xb0a8e0, 1.15 + 0.14 * C.ring + hk * 0.5, 10.5); } };
  return D;
}
