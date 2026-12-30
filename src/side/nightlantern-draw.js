// The Night-Lantern and the dark room, drawn (nightlantern.js says what he does; nightlantern-rig.js where each piece of him is):
// the inside of the dome, ribbed, with the astronomers' seats along the back of it; the stars he throws on it, that go round
// with the globe; the light through each hole, and where it comes down; the warmth on the wall everywhere it reaches, and
// none of it in the dark; the curtain; and at the last the shutter, and the night that has been over it all this time.
// The light is made of whole pixels, in steps (`light` below): what it falls on is not blurred by it.
import { ATLAS } from './nightlantern-atlas.js';
import { makePuppet } from './puppet.js';
import { lit, MOOD } from './render.js';
import { DOME, DARK, inside, solid } from './regions/darkroom.js';
import { G } from './state.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const { wall: WALL, spring: SPRING, upto: UPTO, top: TOP } = DOME, W = 480, FL = 344, CX = W / 2, REACH = Math.PI / 6;
const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g); return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const MOON = [112, 268, 15], SLIT = [20, 178], inSlit = (x, y, k) => { const v = (y - 160) / 172; return v > 0 && x > SLIT[0] * (1 - v * 0.55) && x < lerp(SLIT[0], SLIT[1], k) * Math.sqrt(Math.max(0, 1 - v * v * 0.97)); };

// ---- light, in whole pixels: beams (from a hole, so far, thinner as it goes), glows, points, and smoke. One mesh, one go
const VERT = 'attribute vec4 a; attribute vec4 b; attribute vec3 tint; varying vec4 A; varying vec4 B; varying vec3 T; varying vec2 W; void main(){ A = a; B = b; T = tint; vec4 w = modelMatrix * vec4(position, 1.); W = w.xy * 16.; gl_Position = projectionMatrix * viewMatrix * w; }';
const FRAG = `varying vec4 A; varying vec4 B; varying vec3 T; varying vec2 W;
  float b2(vec2 p){ p = floor(p); return fract(p.x / 2. + p.y * p.y * .75); } float dith(vec2 p){ return b2(p * .5) * .25 + b2(p) + .03; }
  void main(){ float k = B.x, r = B.y, D = dith(floor(W)); vec3 c = T;
    if (B.w < .5){ float d = abs(A.y) / (1.8 + B.z * 3.), t = (1. - d) * (1.25 - .45 * A.x / r) * k; if (D > t) discard; c = d < .4 && (B.z > .1 || A.x < 14.) ? vec3(.996, .906, .38) : d < .62 ? vec3(.996, .682, .204) : vec3(.722, .435, .314); }
    else if (B.w < 1.5){ float d = length(A.xy) / r; if (d > 1. || D > (1. - d) * k) discard; }
    else { vec2 q = abs(floor(A.xy + .5)); if (q.x + q.y > r || (q.x > .5 && q.y > .5 && q.x + q.y > 2.5)) discard; c = q.x < 1.5 && q.y < 1.5 ? vec3(1.) : vec3(.996, .906, .38); }
    gl_FragColor = vec4(c, 1.); }`;
function makeLight(scene, max, z){
  const pos = new Float32Array(max * 12), a = new Float32Array(max * 16), b = new Float32Array(max * 16), tint = new Float32Array(max * 12), idx = new Uint16Array(max * 6); for (let k = 0; k < max; k++) idx.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6);
  const g = new THREE.BufferGeometry(), at = (n, v, s) => { const q = new THREE.BufferAttribute(v, s); g.setAttribute(n, q); return q; }, all = [at('position', pos, 3), at('a', a, 4), at('b', b, 4), at('tint', tint, 3)]; g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.position.z = z; scene.add(m); let n = 0; const col = new THREE.Color();
  const put = (x, y, ang, u0, u1, v0, v1, k, r, wide, kind, c) => { if (n >= max) return; const C = Math.cos(ang), S = Math.sin(ang); col.setHex(c); [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], i) => { const p = n * 12 + i * 3, q = n * 16 + i * 4; pos[p] = (x + C * u - S * v) / 16; pos[p + 1] = (y + S * u + C * v) / 16; a[q] = u; a[q + 1] = v; b[q] = k; b[q + 1] = r; b[q + 2] = wide; b[q + 3] = kind; tint[p] = col.r; tint[p + 1] = col.g; tint[p + 2] = col.b; }); n++; };
  return { m, start(){ n = 0; }, beam: (x, y, r, L, k, wide) => { const w = 2.5 + wide * 3; put(x, y, r, 0, L, -w, w, k, Math.max(1, L), wide, 0, 0xffffff); }, glow: (x, y, r, c, k) => put(x, y, 0, -r, r, -r, r, k, r, 0, 1, c), point: (x, y, r) => put(Math.round(x), Math.round(y), 0, -r - 1, r + 1, -r - 1, r + 1, 1, r, 0, 2, 0xffffff), end(ox, oy){ m.position.x = ox; m.position.y = oy; g.setDrawRange(0, n * 6); for (const q of all) q.needsUpdate = true; } }; }

export function drawNightlantern(scene, R, B){
  const { cx, floor } = B, all = [], url = 'assets/side/px_nightlantern/atlas.png';
  const own = p => { const old = p.mat; p.mat = p.m.material = new THREE.MeshBasicMaterial({ map: old.map, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }); return p; }, puppet = (n, z, u = url, a = ATLAS) => { const p = makePuppet(scene, u, a, n, z); all.push(p.m); return p; };
  const him = own(puppet(340, 0.034)), loose = own(puppet(12, 0.0345)), light = makeLight(scene, 60, 0.0331), front = makeLight(scene, 60, 0.0565), haze = makeLight(scene, 90, 0.0338); all.push(light.m, front.m, haze.m);
  const plane = (c, x, y, z, o = {}) => { const { flat, ...m0 } = o, g = new THREE.PlaneGeometry(c.width / 16, c.height / 16), m = new THREE.Mesh(g, flat ? new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.5, ...m0 }) : lit({ map: tex(c), transparent: true, alphaTest: 0.5, ...m0 })); m.position.set(cx + x / 16, floor + y / 16, z); scene.add(m); all.push(m); return m; };
  const rr = rand(11), pick = a => a[rr() * a.length | 0], HH = 362, FLOOR = 330;

  // ---- the inside of the dome: ribs and plates, a rail, brick under it, and their seats, tipped back
  const wall = canvas(W, FL, (f, g) => {
    for (let py = 0; py < FL; py++) for (let px = 0; px < W; px++){ const x = px - CX + 0.5, y = FL - py - 0.5; if (!inside(x, y)) continue; let c;
      if (y > SPRING){ const h = Math.sqrt(1 - ((y - SPRING) / UPTO) ** 2), u = clamp(x / (WALL * h), -1, 1), q = Math.asin(u) / (Math.PI / 12), row = Math.asin((y - SPRING) / UPTO) / (Math.PI / 14), k = Math.abs(q - Math.round(q)) * h * WALL * Math.PI / 12 * Math.cos(Math.asin(u)); c = k < 1.6 ? '#3a3357' : k < 2.8 ? '#0d0b15' : Math.abs(row - Math.round(row)) < 0.035 ? '#0d0b15' : (Math.floor(q) * 7 + Math.floor(row) * 5) % 4 ? '#1b1635' : '#211b3d'; }
      else { const row = Math.floor(y / 15), k = (x + 300 + row % 2 * 17) % 34; c = y % 15 < 1 || k < 1 ? '#0d0b15' : (Math.floor((x + 300 + row % 2 * 17) / 34) * 5 + row * 3) % 5 < 2 ? '#241f3d' : '#1c1734'; if (y % 15 >= 14 && k > 4 && k < 22) c = '#2f294a'; if (y > SPRING - 13) c = y > SPRING - 3 ? '#4a5578' : y > SPRING - 4 ? '#0d0b15' : y < SPRING - 11 ? '#333b5c' : '#241f3d'; }
      f(c, px, py); }
    for (let x = -200; x < 200; x += 10) f('#4a5578', CX + x, FL - SPRING + 5, 1, x % 50 ? 3 : 6);
    for (let i = 0; i < 9; i++){ const x = CX - 186 + i * 46; f('#322c4e', x, FL - SPRING + 13, 4, SPRING - 13); f('#0d0b15', x + 4, FL - SPRING + 13, 1, SPRING); }
    for (let i = 0; i < 8; i++){ const x = CX - 150 + i * 42; if (Math.abs(x - CX) > 146) continue; const s = x < CX ? 1 : -1, r = (X, Y, w, h, c) => f(c, s > 0 ? x + X : x - X - w, FL - Y, w, h); for (let k = 0; k < 24; k++) r(-9 - k * 0.55 | 0, 14 + k, 4, 1, k > 20 ? '#5a507a' : '#3a3357'); r(-9, 15, 19, 4, '#453c60'); r(-9, 15, 19, 1, '#5a507a'); r(-6, 11, 2, 11, '#3a3357'); r(6, 11, 2, 11, '#3a3357'); r(4, 24, 8, 2, '#3a3357'); r(8, 24, 2, 9, '#3a3357'); if (i % 3 === 1){ r(-2, 17, 9, 2, '#8b7a6a'); r(-1, 18, 6, 1, '#b8a68c'); } } });
  plane(wall, 0, FL / 2, 0.0104);
  // the arch of cut stone it stands in, and the way in through it; the stone lip of each step; the beam his chain is on
  const arch = canvas(W, FL + 14, (f, g) => { const H = FL + 14, D = 14, gap = (x, y) => x > WALL - 1 && y >= DOME.step[1][1] && y < DOME.step[1][1] + DARK.door * 8, near = (x, y) => { let d = 99; const a = Math.abs(x); if (y < SPRING) return a - WALL; const ax = a / WALL, ay = (y - SPRING) / UPTO, q = Math.hypot(ax, ay); d = (q - 1) * Math.hypot(a, y - SPRING) / q; return d; };
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){ const x = px - CX + 0.5, y = H - py - 0.5; if (inside(x, y) || gap(x, y) || y < DOME.step[1][1]) continue; const d = near(x, y); if (d > D || d < 0) continue; const s = y < SPRING ? Math.floor(y / 17) + 40 : Math.floor(Math.atan2(y - SPRING, x) * 13.4), e = y < SPRING ? y / 17 % 1 : (Math.atan2(y - SPRING, x) * 13.4 % 1 + 1) % 1; f(d < 1.2 || d > D - 1.2 ? INK : e < 0.07 ? INK : d < 2.6 ? '#8b9bb4' : d > D - 3 ? '#262b44' : (s * 7) % 3 ? '#3a4466' : '#4a5578', px, py); }
      { const y = H - DOME.step[1][1] - DARK.door * 8 - 7; f(INK, CX + WALL - 1, y, 25, 8); f('#5a6988', CX + WALL, y + 1, 24, 6); f('#8b9bb4', CX + WALL, y + 1, 24, 1); }
      f(INK, CX - 13, H - TOP - 6, 27, 9); f('#5a6988', CX - 12, H - TOP - 5, 25, 7); f('#8b9bb4', CX - 12, H - TOP - 5, 25, 1); });
  plane(arch, 0, (FL + 14) / 2, 0.0112);
  for (const s of [-1, 1]) DOME.step.forEach(([x, y], i) => { const x1 = i ? WALL : DOME.step[1][0], w = x1 - x + 3; plane(canvas(w, 7, f => { f(INK, 0, 0, w, 7); f('#8b9bb4', 1, 1, w - 1, 1); f('#5a6988', 1, 2, w - 1, 3); for (let k = 9; k < w; k += 15) f(INK, k, 2, 1, 3); }), s * (x - 1.5 + w / 2), y - 3.5, 0.0113).scale.x = s; });

  // ---- over the shutter: the night. Seen only through the slot of it, that he has not looked up at for a very long time
  const night = canvas(W, HH, f => { for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++){ const v = y / 175 + Math.sin(x * 0.03 + y * 0.04) * 0.05, k = v + (dith(x, y) - 0.5) * 0.36; f(k > 1.02 ? '#0099db' : k > 0.5 ? '#124e89' : k > 0.16 ? '#262b44' : INK, x, y); }
    for (let i = 0; i < 2600; i++){ const u = rr() * 1.3 - 0.1, d = (rr() + rr() + rr() - 1.5) * 44, x = CX + u * 190 | 0, y = 196 - u * 150 + d | 0, n = Math.abs(d); if (rr() < 0.8) f(n < 9 ? pick(['#8b9bb4', '#c0cbdc', '#5a6988']) : n < 24 ? pick(['#5a6988', '#3a4466', '#8b9bb4']) : '#3a4466', x, y); } for (let i = 0; i < 420; i++) f(pick(['#ffffff', '#c0cbdc', '#ead4aa', '#2ce8f5']), rr() * W | 0, rr() * 190 | 0);
    for (const [x0, y0, k] of [[44, 300, 2], [60, 226, 3], [78, 290, 2], [92, 206, 2], [136, 214, 3], [150, 240, 2], [40, 252, 2], [70, 188, 2], [120, 180, 2], [58, 268, 1], [148, 184, 1]]){ const x = CX + x0, y = FLOOR - y0; f('#8b9bb4', x - k, y, k * 2 + 1, 1); f('#8b9bb4', x, y - k, 1, k * 2 + 1); f('#ffffff', x - 1, y, 3, 1); f('#ffffff', x, y - 1, 1, 3); }
    const [mx, my, mr] = MOON; for (let v = -34; v <= 34; v++) for (let u = -34; u <= 34; u++){ const d = Math.hypot(u, v), x = CX + mx + u, y = FLOOR - my + v; if (d < mr) f(Math.hypot(u + 5, v + 3) < 4.4 || Math.hypot(u - 3, v + 7) < 2.6 || Math.hypot(u - 5, v - 3) < 3.6 || Math.hypot(u + 3, v - 8) < 2.2 || u * 0.5 - v * 0.3 < -6 ? '#c0cbdc' : '#ffffff', x, y); else if (dith(x, y) < (1 - (d - mr) / 20) * 0.7) f(d < mr + 5 ? '#8b9bb4' : '#5a6988', x, y); } });
  const slot = canvas(200, 176, () => {}), sg = slot.getContext('2d'), sky = plane(slot, 100, 160 + 88, 0.0106, { flat: true }); let slotK = -1;
  const openTo = k => { if (Math.abs(k - slotK) < 0.012 && !(k >= 1 && slotK < 1)) return; slotK = k; sg.clearRect(0, 0, 200, 176); if (k <= 0) { sky.material.map.needsUpdate = true; return; }
    for (let y = 160; y < 334; y++){ let a = 1e9, b = -1; for (let x = 0; x < 200; x++) if (inside(x, y) && inSlit(x, y, k)){ a = Math.min(a, x); b = x; } if (b < 0) continue; const py = 336 - y; sg.drawImage(night, CX + a, FLOOR - y, b - a + 1, 1, a, py, b - a + 1, 1); const f = (c, x, w) => { sg.fillStyle = c; sg.fillRect(x, py, w, 1); }; f('#8b9bb4', a - 2, 2); f('#5a6988', b + 1, 3); f(INK, b + 4, 1); if (y < 163) f('#8b9bb4', Math.max(0, a - 2), b - a + 6); } sky.material.map.needsUpdate = true; };
  const beam = plane(canvas(400, 250, (f) => { for (let y = 0; y < 250; y++) for (let x = -190; x < 170; x++){ const c = x - (y - 250) * 0.55; if (c > 20 && c < 148 && !solid(x, y)){ const e = Math.min(c - 20, 148 - c) / 16, t = Math.min(1, e) * (0.14 + 0.34 * Math.max(0, 1 - y / 80)); if (dith(x + 200, 249 - y) < t) f(y < 6 + dith(y, x + 200) * 60 ? '#5a6988' : '#3a4466', x + 200, 249 - y); } } }), 0, 125, 0.0109, { flat: true, opacity: 0, alphaTest: 0.01 });

  // ---- every star they had counted, on the wall. None by the one that is stopped
  const STARS = Array.from({ length: 460 }, () => { const a = rr() * Math.PI * 2 - Math.PI; return { a, r: 62 + Math.sqrt(rr()) * 250, k: rr() }; }).filter(s => Math.abs(s.a) > REACH * 0.94);
  const dots = own(puppet(900, 0.0108, canvas(12, 4, f => { f('#feae34', 0, 0, 3, 3); f('#d77643', 4, 0, 3, 3); f('#b86f50', 8, 0, 3, 3); }).toDataURL(), { w: 12, h: 4, at: { a: [1, 1, 1, 1], b: [5, 1, 1, 1], c: [9, 1, 1, 1] } }));
  // the warmth of it on the wall, all round but for the dark: turned with the globe, and cut to the dome
  const warm = new THREE.Mesh(new THREE.PlaneGeometry(WALL * 2 / 16, TOP / 16), new THREE.ShaderMaterial({ uniforms: { G: { value: new THREE.Vector2() }, O: { value: new THREE.Vector2(cx * 16, floor * 16) }, a: { value: 0 }, w: { value: REACH }, k: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 W; void main(){ vec4 w = modelMatrix * vec4(position, 1.); W = w.xy * 16.; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 W; uniform vec2 G; uniform vec2 O; uniform float a; uniform float w; uniform float k; float b2(vec2 p){ p = floor(p); return fract(p.x / 2. + p.y * p.y * .75); } float dith(vec2 p){ return b2(p * .5) * .25 + b2(p) + .03; }
      void main(){ vec2 q = floor(W - O) + .5, d = q - G; float x = abs(q.x); if (q.y > ${SPRING}. && x * x / ${WALL * WALL}. + (q.y - ${SPRING}.) * (q.y - ${SPRING}.) / ${UPTO * UPTO}. > 1.) discard; if (x > ${DOME.step[1][0]}. && q.y < ${DOME.step[1][1]}. || x > ${DOME.step[0][0]}. && q.y < ${DOME.step[0][1]}.) discard;
        float an = abs(mod(atan(d.y, d.x) - a + 3.14159, 6.28318) - 3.14159), r = length(d), e = clamp((an - w) * r / 7., 0., 1.); if (dith(floor(W)) > e * k * (.62 - r / 560.)) discard; gl_FragColor = vec4(r < 96. ? vec3(.451, .243, .224) : vec3(.29, .165, .2), 1.); }` })); warm.position.set(cx, floor + TOP / 32, 0.01065); scene.add(warm); all.push(warm);

  // ---- the curtain, and its rail: no light goes by it. It moves when he goes through
  const cloth = canvas(16, 16, f => { for (let i = 0; i < 4; i++){ f(['#0d0b15', '#1c1734', '#262b44', '#141021'][i], i * 4, 0, 4, 16); f(['#1c1734', '#333b5c', '#3a4466', '#1c1734'][i], i * 4 + 1, 0, 1, 16); } }), cur = puppet(40, 0.057, cloth.toDataURL(), { w: 16, h: 16, at: { a: [0, 0, 4, 12], b: [4, 0, 4, 12], c: [8, 0, 4, 12], d: [12, 0, 4, 12] } }), folds = Array.from({ length: 5 }, () => ({ a: 0, v: 0 })), CUR = [WALL + 3, DOME.step[1][1] + DARK.door * 8 - 1];
  plane(canvas(26, 4, f => { f(INK, 0, 0, 26, 4); f('#b86f50', 1, 1, 24, 2); f('#feae34', 1, 1, 24, 1); }), CUR[0] + 8, CUR[1], 0.0571);

  let clock = 0, puffs = [], quiver = 0; const D = {}, puff = (x, y, r, life, vx = 0, vy = 14, c = 0x3a4466) => { if (puffs.length < 40) puffs.push({ x, y, r, life, t: 0, vx, vy, c }); }, rnd = (a, b) => a + Math.random() * (b - a);
  B.skin = [him];
  D.hear = (type, e) => { const r = B.rig, g = r.G; if (type === 'miniGutter') for (let i = 0; i < 6; i++) puff(g.x + rnd(-16, 16), g.y + rnd(10, 40), rnd(2, 4), rnd(1, 2), rnd(-6, 6), rnd(16, 34), i % 2 ? 0x3a4466 : 0x5a6988); else if (type === 'miniLampout') for (let i = 0; i < 14; i++) puff(g.x + rnd(-10, 10), g.y + rnd(0, 40), rnd(2, 5), rnd(1.4, 3), rnd(-5, 8), rnd(12, 34), i % 2 ? 0x3a4466 : 0x5a6988); else if (type === 'miniSnuffed'){ const x = r.coneAt.x, y = r.coneAt.y; for (let i = 0; i < 7; i++) puff(x + rnd(-14, 14), y + 3, rnd(2, 5), rnd(0.6, 1.3), rnd(-34, 34), rnd(4, 18)); quiver = 0.3; } else if (type === 'miniWick') puff(r.doorAt.x, r.doorAt.y, 3, 1.4); else if (type === 'miniMoth'){ const x = (e.at.x - cx) * 16, y = (e.at.y - floor) * 16; for (let i = 0; i < 3; i++) puff(x, y, 2, 0.8, rnd(-6, 6), rnd(8, 20), 0x5a6988); } };
  D.show = v => { if (D.on !== v){ D.on = v; for (const m of all) m.visible = v; } };
  D.draw = (dt, P) => { if (D.on === false) return; clock += dt; quiver = Math.max(0, quiver - dt); const r = B.rig, g = r.G, on = B.lit, lamp = clamp((r.C.lamp - 0.3) / 1.7) * (r.lit > 0 ? 1 : 0), dead = B.st === 'dead', wide = B.wide;
    if (P && B.near(P)) { const u = B.dome, b = 1 + wide * 0.35 , l = lerp(0.62, 1, lamp) * (r.lit > 0 ? 1 : 0.6); MOOD.own = { k: 1, c: [lerp(0.79 * l * b, 0.62, u), lerp(0.71 * l * b, 0.7, u), lerp(0.7 * l * b, 0.92, u)] }; MOOD.near = Math.max(MOOD.near, 0.3); }
    // him, and all that is on the chain with him
    him.draw(r.parts, 0, cx, floor, r.f * r.side); { const k = B.flash > 0 ? 1.4 : 1; him.mat.color.setRGB(k, k, k); let n = r.parts.length; while (n && r.parts[n - 1][8] > 5.65) n--; him.body = n; }
    { const L = [], p = B.plug; if (p && B.st === 'die') L.push([p.t > 0.5 ? 'plug' : 'pluglit', p.x, p.y + 1, p.a, 7.5, 6, 1, 1]); for (const m of B.moths) L.push([(clock * 12 | 0) % 2 ? 'mothA' : 'mothB', m.x, m.y, Math.sin(m.t * 5) * 0.4, 3.5, 3, 1, 1]); loose.draw(L, 0, cx, floor, 1); }
    // the light out of each hole, and where it comes down
    light.start(); front.start(); haze.start();
    if (r.lit > 0){ const f = clamp(r.C.lamp / 2); light.glow(g.x, g.y, 84, 0x733e39, 0.42 * f); light.glow(g.x, g.y + 124, 60, 0x3e2731, 0.7 * r.lit); light.glow(g.x, g.y + 130, 34, 0x733e39, 0.55 * r.lit); }
    if (on > 0.03) for (const b of B.beams){ light.beam(b.x, b.y, b.a, b.L, on * (0.9 + 0.1 * Math.sin(clock * 17 + b.i)) * (wide > 0.05 ? 1.25 : 1), wide); const o = b.on ? front : light; o.glow(b.ex, b.ey, 10 + wide * 9, 0xbe4a2f, 0.75 * on); o.glow(b.ex, b.ey, 6 + wide * 5, 0xfeae34, 1.05 * on); if (on > 0.55) o.point(b.ex, b.ey, 4 + (Math.sin(clock * 21 + b.i * 2) > 0 ? 1 : 0)); }
    if (r.C.door > 0.4 && r.C.lamp > 0.4) front.glow(r.doorAt.x, r.doorAt.y, 20 + r.C.lamp * 4, 0xf77622, 0.32);
    if (r.smoke !== false && r.lit > 0 && Math.random() < dt * 2.2) puff(r.cage.x + rnd(-8, 8), LIPY(r) + 60, rnd(2, 3), rnd(1.6, 3), rnd(-3, 3), rnd(10, 18));
    for (const o of puffs){ o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; const u = o.t / o.life; haze.glow(o.x, o.y, o.r * (1.6 + u * 1.8), o.c, (1 - u) * 1.5); } puffs = puffs.filter(o => o.t < o.life);
    light.end(cx, floor); front.end(cx, floor); haze.end(cx, floor);
    { const U = warm.material.uniforms; U.G.value.set(g.x, g.y); U.a.value = r.half ? B.dark() : r.spin; U.w.value = (r.half ? 22.5 : 30) * Math.PI / 180; U.k.value = clamp(on + lamp * 0.12); warm.visible = U.k.value > 0.02; }
    // the stars on the wall
    if (lamp > 0){ const S = []; for (const s of STARS){ if (s.k > 0.35 + lamp * 0.65) continue; const a = r.spin + s.a, x = Math.floor(g.x + Math.cos(a) * s.r) + 0.5, y = Math.floor(g.y + Math.sin(a) * s.r) + 0.5; if (solid(x, y) || B.dome > 0.1 && inSlit(x, y, B.dome)) continue; const q = s.k < 0.16 ? 'a' : s.k < 0.55 ? 'b' : 'c'; S.push([q, x, y, 0, 0.5, 0.5, 1, 1]); if (s.k < 0.16){ const c = Math.sin(clock * 3 + s.k * 90) > 0.8 ? 'a' : 'c'; S.push([c, x - 1, y, 0, 0.5, 0.5, 1, 1], [c, x + 1, y, 0, 0.5, 0.5, 1, 1], [c, x, y - 1, 0, 0.5, 0.5, 1, 1], [c, x, y + 1, 0, 0.5, 0.5, 1, 1]); } } dots.draw(S, 0, cx, floor, 1); dots.m.visible = true; } else dots.m.visible = false;
    // the shutter, and the moon through it
    openTo(B.dome * B.dome * (3 - 2 * B.dome)); sky.visible = B.dome > 0; beam.visible = B.dome > 0.05; beam.material.opacity = clamp(B.dome * 1.1 - 0.1);
    // the curtain
    { const L = [], x = P ? (P.x - cx) * 16 : 999, y = P ? (P.y - floor) * 16 : 0, by = P && y > DOME.step[1][1] - 8 && y < CUR[1]; folds.forEach((s, i) => { const X = CUR[0] + i * 4, d = x - X, push = by && Math.abs(d) < 15 ? clamp((P.vx || 0) / 9, -1, 1) * 0.42 * (1 - Math.abs(d) / 15) - Math.sign(d || 1) * 0.12 * (1 - Math.abs(d) / 15) : 0; s.v += ((push + Math.sin(clock * 0.9 + i * 0.7) * 0.012 + Math.sin(clock * 31 + i) * 0.03 * quiver - s.a) * 60 - s.v * 7) * Math.min(0.03, dt); s.a += s.v * Math.min(0.03, dt); let px = X + 2, py = CUR[1] - 1, a = 0; for (let k = 0; k < 5; k++){ a += s.a * (0.4 + k * 0.3); L.push(['abcd'[(i * 3 + 1) % 4], px, py, a, 2, 0, 1.12, 1.03]); px += Math.sin(a) * 12; py -= Math.cos(a) * 12; } }); cur.draw(L, 0, cx, floor, 1); }
    // and what of it lights the room round it
    if (R && R.glint){ const fk = 0.94 + Math.sin(clock * 11) * 0.03 + Math.sin(clock * 6.1) * 0.03; if (r.lit > 0){ R.glint(cx + g.x / 16, floor + g.y / 16, 0xffb060, (0.42 + 0.6 * lamp + wide * 0.8) * fk, 13 + 3 * lamp, 0); R.glint(cx + r.cage.x / 16, floor + (g.y + 122) / 16, 0xffa050, 0.8 * r.lit * fk, 8, 0); R.glint(cx + r.eyeAt.x / 16, floor + r.eyeAt.y / 16, 0xffe0a0, 0.6, 5, 0); }
      if (on > 0.5 && P){ const near = B.beams.map(b => ({ b, d: Math.hypot(cx + b.ex / 16 - P.x, floor + b.ey / 16 - P.y) })).sort((a, b) => a.d - b.d).slice(0, 4); for (const { b } of near) R.glint(cx + b.ex / 16, floor + b.ey / 16, 0xff9a40, 0.8 * on, 3.6 + wide * 2, 0); }
      if (B.dome > 0){ R.glint(cx + 1, floor + 2.4, 0x9fc0ff, 1.5 * B.dome, 12, 0); R.glint(cx + 5, floor + 15, 0xb0d0ff, 1.1 * B.dome, 12, 0); } }
  };
  const LIPY = r => r.G.y + 124;
  return D;
}
