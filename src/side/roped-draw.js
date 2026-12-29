// The Roped and their bridge, drawn (roped.js says what they do; roped-rig.js where each piece of them is): three puppets
// and a rope off one picture; the bridge's own ropes, posts and torn ends; the stakes; the snow the wind brings; the hawk
// that is there the first time; and, once they are down, the knots in the rope he climbs by.
import { ATLAS } from './roped-atlas.js';
import { makePuppet } from './puppet.js';
import { lit, pixTex } from './render.js';
import { EDGE, DROP } from './roped.js';
const THREE = window.THREE, INK = '#181425';
const pix = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }, g); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export function drawRoped(scene, R, B){
  const url = 'assets/side/px_roped/atlas.png', all = [], rope = makePuppet(scene, url, ATLAS, 90, 0.0335), men = [2, 1, 0].map((k, i) => ({ c: B.C[k], p: makePuppet(scene, url, ATLAS, 80, 0.034 + i * 0.0004) }));
  const put = (map, w, h, x, y, z, o = {}) => { const { flat, ...m0 } = o, m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), flat ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5, depthWrite: false, ...m0 }) : lit({ map, transparent: true, alphaTest: 0.5, ...m0 })); m.position.set(B.cx + x / 16, B.floor + y / 16, z); scene.add(m); all.push(m); return m; };
  // ---- the bridge's own ropes, behind whoever is on it. X from 200 left of its middle to 240 right; UP over the planks
  const X0 = -204, WD = 444, UP = 62, DN = 40, wood = ['#3e2731', '#733e39', '#b86f50'], cord = ['#3e2731', '#8b6a4f', '#c9a06c'];
  const spans = [[-200, -154, 1], [-EDGE, EDGE - 1, 2], [152, 200, 3]];
  const back = pix(WD, UP + DN, f0 => { const r = rand(4171), f = (c, x, y, w = 1, h = 1) => f0(c, x - X0, UP - y - h, w, h);   // y up, from the planks' top
    const line = (pts, thick = 2) => { for (let i = 0; i + 1 < pts.length; i++){ const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let k = 0; k <= n; k++){ const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); f(INK, x - 1, y - 1, 3, thick + 2); } } for (let i = 0; i + 1 < pts.length; i++){ const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let k = 0; k <= n; k++){ const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); f(cord[(x + y) % 4 === 0 ? 0 : 1], x, y, 1, thick); if ((x + y) % 4 === 2) f(cord[2], x, y + thick - 1); } } };
    const sag = (a, b, ya, yb, s, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a + (b - a) * u, ya + (yb - ya) * u - s * 4 * u * (1 - u)]; });
    for (const [a, b, k] of spans){ const L = b - a, top = sag(a + 5, b - 5, 40, 40, L > 100 ? 15 : 4), low = sag(a + 5, b - 5, 22, 22, L > 100 ? 7 : 2), under = sag(a + 4, b - 4, -6, -6, L > 100 ? 12 : 5);
      const yAt = (P, x) => { const u = (x - P[0][0]) / (P[P.length - 1][0] - P[0][0]), i = Math.min(P.length - 2, Math.max(0, Math.floor(u * (P.length - 1)))), v = u * (P.length - 1) - i; return P[i][1] + (P[i + 1][1] - P[i][1]) * v; };
      line(under, 2); for (let x = a + 14; x < b - 10; x += 14 + Math.floor(r() * 3)){ const gone = r() < 0.18, y1 = yAt(top, x); if (!gone){ for (let y = -5; y < y1; y++) f((y & 3) ? cord[1] : cord[0], x, y); } else for (let y = y1 - 6 - r() * 8; y < y1; y++) f(cord[1], x, y); f(cord[1], x, yAt(under, x), 1, 6); if (r() < 0.5){ const h = 3 + r() * 5; f('#8fd3ff', x + 3, yAt(under, x + 3) - h, 1, h); f('#ffffff', x + 3, yAt(under, x + 3) - 1, 1, 1); } }
      line(low, 1); line(top, 2); for (let x = a + 8; x < b - 8; x++) if (r() < 0.62) f('#ffffff', x, yAt(top, x) + 2, 1, 1);
      if (k === 2){ const F = ['#a22633', '#3a6ea5', '#c0cbdc', '#e4a672', '#3e8948']; for (let x = a + 26, i = 0; x < b - 24; x += 9 + Math.floor(r() * 3), i++){ if ((x > -22 && x < 14) || r() < 0.2) continue; const y = Math.round(yAt(top, x)), h = 6 + Math.floor(r() * 3), c = F[i % 5]; f(INK, x - 1, y - h - 1, 7, h + 2); f(c, x, y - h, 5, h); f('#ffffff', x, y - 1, 5, 1); if (r() < 0.6) f(INK, x + 3, y - h, 2, 2); } }   // flags, for whoever came by here first
    }
    // the posts: one at each end of each span, the far ones let into the rock
    for (const x of [-198, -158, -EDGE + 4, EDGE - 9, 156]){ f(INK, x - 1, -9, 7, 56); f(wood[1], x, -8, 5, 54); f(wood[2], x, -8, 2, 54); f(wood[0], x + 4, -8, 1, 54); for (const y of [38, 20]){ f(INK, x - 2, y, 9, 5); f(cord[1], x - 1, y + 1, 7, 3); f(cord[2], x - 1, y + 3, 7, 1); f(cord[0], x + 1, y + 1, 1, 3); f(cord[0], x + 4, y + 1, 1, 3); } f('#ffffff', x - 1, 45, 7, 2); f('#c0e8ff', x - 1, 44, 2, 1); f('#ffffff', x + 1, 47, 3, 1); }
    // over each gap the bridge's own ropes run on, and hold it up: only its boards are gone, a few hung by one side, and the low rope parted
    const torn = (x, s) => { line([[x, 21], [x + s * 5, 14], [x + s * 7, 4]], 1); f(cord[2], x + s * 8, 0, 1, 4); f(cord[2], x + s * 6, 1, 1, 3); line([[x, -7], [x + s * 5, -15], [x + s * 7, -26]], 1); for (const [dx, dy, t] of [[4, -13, 1], [6, -23, -1]]){ const px = x + s * dx - 5; f(INK, px - 1, dy - 1, 12, 5); f(wood[1], px, dy, 10, 3); f(wood[2], px, dy + 2, 10, 1); f('#ffffff', px + (t > 0 ? 1 : 4), dy + 3, 5, 1); } f(cord[2], x + s * 7, -30, 1, 4); f(cord[1], x + s * 8, -29, 1, 3); };
    for (const [a, b] of [[-156, -EDGE + 5], [EDGE - 7, 157]]){ line(sag(a, b, -7, -7, 5), 2); line(sag(a, b, 40, 40, 5), 2); for (let x = a + 6; x < b - 5; x += 2 + Math.floor(r() * 3)) f('#ffffff', x, 42 - Math.round(20 * (x - a) / (b - a) * (1 - (x - a) / (b - a))), 1, 1); }
    torn(-155, 1); torn(-EDGE + 2, -1); torn(EDGE - 3, 1); torn(154, -1); });
  put(back, WD, UP + DN, X0 + WD / 2, (UP - DN) / 2, 0.0104);
  // ---- the first bridge, that fell: what is left of its posts and its ropes, on its planks
  const fell = pix(190, 34, f0 => { const f = (c, x, y, w = 1, h = 1) => f0(c, x, 34 - y - h, w, h), r = rand(91); for (const [x, h, l] of [[6, 21, 0], [62, 14, 3], [118, 24, -2], [176, 17, 0]]){ for (let y = 0; y < h; y++){ const q = x + Math.round(l * y / h); f(INK, q - 1, y, 6, 1); f(wood[1], q, y, 4, 1); f(wood[2], q, y, 1, 1); } f(INK, x + l - 1, h, 6, 1); f('#ffffff', x + l, h, 4, 1); }
    let py = 17; for (let x = 8; x < 178; x++){ const seg = x < 62 ? [17, 12, (x - 8) / 54] : x < 118 ? [12, 19, (x - 62) / 56] : [19, 13, (x - 118) / 58], u = seg[2], y = Math.max(1, Math.round(seg[0] + (seg[1] - seg[0]) * u - 44 * u * (1 - u))); for (let q = Math.min(y, py); q <= Math.max(y, py); q++){ f(INK, x, q - 1, 1, 4); } f(cord[x % 4 === 0 ? 0 : 1], x, y, 1, 2); if (r() < 0.4) f('#ffffff', x, y + 2, 1, 1); py = y; } });
  put(fell, 190, 34, 108, -DROP + 17, 0.0104);
  // ---- a stake at each end of the long span: what the rope goes round
  const stakeT = pix(11, 17, f => { f(INK, 3, 1, 6, 16); f('#5a6988', 4, 2, 4, 15); f('#8b9bb4', 4, 2, 1, 15); f('#c0cbdc', 4, 2, 2, 1); f('#3a4466', 7, 3, 1, 14); f(INK, 1, 1, 10, 4); f('#8b9bb4', 2, 2, 8, 2); f('#c0cbdc', 2, 2, 8, 1); f('#ffffff', 2, 0, 7, 1); f(INK, 1, 9, 10, 5); f(cord[1], 2, 10, 8, 3); f(cord[2], 2, 10, 8, 1); f(cord[0], 4, 11, 1, 2); f(cord[0], 8, 11, 1, 2); });
  for (const s of [-1, 1]) put(stakeT, 11, 17, s * (EDGE - 7), 7, 0.0331);
  // ---- the knots, once it hangs there
  const knotT = pix(15, 11, f => { f(INK, 1, 1, 13, 9); f(INK, 0, 3, 15, 5); f(cord[1], 2, 2, 11, 7); f(cord[2], 2, 2, 9, 2); f(cord[0], 2, 7, 11, 2); f(cord[0], 5, 3, 1, 5); f(cord[0], 9, 3, 1, 5); f(cord[2], 6, 4, 2, 2); f('#ffffff', 3, 1, 8, 1); });
  const knots = [0, 1].map(() => put(knotT, 15, 11, 0, 0, 0.0337)), ms = () => B.knots;
  // ---- the hawk
  const HK = {}; for (const a of ['fly', 'dive']){ const t = pixTex(`assets/side/px_harpy/${a}.png`).clone(); t.needsUpdate = true; t.repeat.set(1 / 9, 1); HK[a] = t; } const hawk = put(HK.fly, 56, 56, 0, 0, 0.04); hawk.visible = false;
  // ---- the snow on the wind: a little always; long and level before a gust, and all across the view in one
  const N = 90, pos = new Float32Array(N * 12), idx = new Uint16Array(N * 6), S = Array.from({ length: N }, (_, k) => ({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 0.8, k: Math.random() * 6 })); for (let k = 0; k < N; k++) idx.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setIndex(new THREE.BufferAttribute(idx, 1)); const snow = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); snow.frustumCulled = false; snow.position.z = 0.055; snow.renderOrder = 30; scene.add(snow);
  // ---- the rope drawn straight: white with frost, so it is told from the bridge's own; frost shaken off it before it comes up
  const lineT = pix(8, 3, f => { f(INK, 0, 0, 8, 3); f('#ffffff', 0, 1, 8, 1); f('#c0e8ff', 3, 1); f('#c0e8ff', 6, 1); }); lineT.wrapS = THREE.RepeatWrapping; const line = put(lineT, 16, 3, 0, 0, 0.0362, { flat: true }); line.visible = false;
  const frostT = pix(2, 2, f => { f('#ffffff', 0, 0, 2, 2); }), frost = Array.from({ length: 14 }, (_, k) => { const m = put(frostT, k % 3 ? 1 : 2, k % 3 ? 1 : 2, 0, 0, 0.0364, { flat: true }); m.visible = false; return m; });
  let near = 0;
  B.skin = men.map(q => q.p); B.skinOf = men;   // (what of it is its body: hits.js)
  const D = {}; D.show = v => { rope.m.visible = v; for (const q of men) q.p.m.visible = v; for (const m of all) m.visible = v; snow.visible = v; hawk.visible = line.visible = false; for (const m of frost) m.visible = false; D.on = v; };
  D.draw = (dt, P) => {
    if (D.on === false) return; const down = B.st === 'dead' || B.st === 'die';
    rope.draw(B.ropes, 0, B.cx, B.floor, 1);
    for (const { c, p } of men){ p.draw(c.world(), 0, B.cx, B.floor, 1); const f = c.flash > 0 ? 0.5 : 0; p.mat.emissive.setRGB(f * 0.9, f, f); const k = c.state === 'sat' ? Math.min(1, c.t / 4) * 0.22 : 0; p.mat.color.setRGB(1 - k * 1.2, 1 - k * 0.7, 1 - k * 0.2);
      if (R && R.glint && c.state !== 'sat' && c.C.light > 0.5 && Math.abs(P.x - B.cx) < 22){ const q = c.parts.find(o => /^(slit|lit)/.test(o[0])); if (q) R.glint(B.cx + q[1] * c.face / 16, B.floor + q[2] / 16, 0x9fe8ff, 0.12 + c.C.light * 0.2, 3.2, 0); } }
    knots.forEach((m, i) => { const k = ms()[i]; m.visible = !!k && B.pin !== null && B.C[B.pin].state === 'sat'; if (k) m.position.set(k.cx, k.cy - 0.2, 0.0337); });
    const q = B.taut, a = q && Math.min(B.C[0].X, B.C[2].X), b = q && Math.max(B.C[0].X, B.C[2].X), warn = !!q && q.st === 'warn', up = !!q && q.st === 'up';
    line.visible = up; if (up){ const w = b - a; line.scale.x = w / 16; lineT.repeat.set(w / 8, 1); line.position.set(B.cx + (a + b) / 32, B.floor + (12 + (q.t < 0.12 ? Math.round(Math.sin(q.t * 120)) : 0)) / 16, 0.0362); }
    frost.forEach((m, k) => { m.visible = warn || (up && q.t < 0.25); if (m.visible){ const u = (k * 0.618 + (q.n || 0) * 0.37) % 1, f = (q.t * 2.2 + k * 0.29) % 1; m.position.set(B.cx + (a + (b - a) * (0.06 + u * 0.88)) / 16, B.floor + Math.round(up ? 12 + q.t * 60 * (k % 2 ? 1 : -0.4) : 3 + 11 * (1 - f)) / 16, 0.0364); } });
    const K = B.hawk; hawk.visible = !!K; if (K){ const a = K.a === 'dive' ? 'dive' : 'fly'; if (hawk.material.map !== HK[a]) hawk.material.map = HK[a]; HK[a].offset.x = (a === 'dive' ? Math.min(8, Math.floor(Math.max(0, K.t - 0.6) * 10)) : Math.floor(K.t * 14) % 9) / 9; hawk.position.set(B.cx + K.x / 16, B.floor + K.y / 16 + 0.3, 0.04); }
    // the snow is in a box round him
    near = Math.min(1, Math.max(0, near + dt * (Math.abs(P.x - B.cx) < 17 && P.y > B.floor - 8 && P.y < B.floor + 14 ? 1.5 : -1.5))); snow.visible = near > 0.02; if (!snow.visible) return;
    const W = 30, Hh = 17, x0 = P.x - W / 2, y0 = B.floor - 7, flat = B.flat, blow = Math.max(0, Math.abs(B.wind) - 0.1) / 0.9, some = Math.round(N * (0.22 + 0.3 * Math.min(1, Math.abs(flat)) + 0.48 * blow));
    S.forEach((q, k) => { const vx = flat * (6 + 24 * blow) * q.v + 1.1 * q.v, vy = -(1.5 * (1 - Math.abs(flat) * 0.92)) * q.v; q.wx = q.wx == null ? x0 + q.x * W : q.wx + vx * dt; q.wy = q.wy == null ? y0 + q.y * Hh : q.wy + vy * dt; q.wx = x0 + ((((q.wx - x0) % W) + W) % W); q.wy = y0 + ((((q.wy - y0) % Hh) + Hh) % Hh);
      const on = k < some, w = on ? (1 + Math.abs(flat) * (3 + 9 * blow) * q.v) / 16 : 0, h = on ? 1 / 16 : 0, X = Math.round(q.wx * 16) / 16, Y = Math.round((q.wy + (flat ? 0 : Math.sin(q.k + q.wx) * 0.1)) * 16) / 16; pos.set([X, Y, 0, X + w, Y, 0, X + w, Y + h, 0, X, Y + h, 0], k * 12); }); sg.attributes.position.needsUpdate = true; snow.material.opacity = 0.75 * near;
  };
  return D;
}
