// The Lookout and his deck, drawn (lookout.js says what he does; lookout-rig.js where each piece of him is): one puppet
// off one picture; four masts and what is under the planks; the rail; a chain on each mast; the storm's cloud over it
// all, and what comes down out of it; the light his glass throws; and, over in the crossing, the mast that comes down.
import { T, LEVEL } from './level.js';
import { ATLAS } from './lookout-atlas.js';
import { makePuppet } from './puppet.js';
import { lit } from './render.js';
import { DECK, MAST, SPARS } from './regions/lookdeck.js';
const THREE = window.THREE, INK = '#181425', B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const sheet = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }, g); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
// a few small pictures and colours on one sheet, and as many of them as wanted drawn in one go
const COLS = ['#ffffff', '#2ce8f5', '#0099db', '#fee761', '#feae34', '#f77622', '#be4a2f', '#8b9bb4', INK, '#5a6988'], CELL = { link0: [0, 8, 6, 6], link1: [8, 8, 4, 6], bob: [16, 8, 11, 10], hot0: [32, 8, 6, 6], hot1: [40, 8, 4, 6], hotbob: [48, 8, 11, 10], hook: [0, 20, 16, 7] };
const small = () => sheet(64, 32, f => { COLS.forEach((c, i) => f(c, i * 6, 0, 6, 6));
  for (const [x, a, b] of [[0, '#8b9bb4', '#5a6988'], [32, '#ffffff', '#2ce8f5']]){ f(INK, x, 8, 6, 6); f(a, x + 1, 9, 1, 4); f(b, x + 4, 9, 1, 4); f(a, x + 2, 9, 2, 1); f(INK, x + 8, 8, 4, 6); f(a, x + 9, 9, 2, 4); }
  for (const [x, a, b, c] of [[16, '#d77643', '#be4a2f', '#3e8948'], [48, '#ffffff', '#2ce8f5', '#fee761']]){ f(INK, x + 1, 8, 9, 10); f(INK, x, 10, 11, 7); f(b, x + 1, 10, 9, 7); f(a, x + 1, 10, 4, 6); f(b, x + 2, 9, 7, 1); f(c, x + 6, 14, 4, 2); f('#ead4aa', x + 2, 11, 1, 2); }
  f(INK, 0, 20, 16, 5); f('#8b9bb4', 1, 21, 14, 1); f('#5a6988', 1, 22, 14, 2); f(INK, 6, 24, 5, 3); f('#8b9bb4', 7, 24, 3, 2); });
function quads(scene, tex, max, z){
  const pos = new Float32Array(max * 12), uv = new Float32Array(max * 8), idx = new Uint16Array(max * 6); for (let k = 0; k < max; k++) idx.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.position.z = z; scene.add(m); let n = 0;
  const quad = (u, v, w, h, C) => { if (n >= max) return; const U = [u, u + w, u + w, u], V = [v + h, v + h, v, v]; for (let k = 0; k < 4; k++){ pos[n * 12 + k * 3] = C[k][0]; pos[n * 12 + k * 3 + 1] = C[k][1]; uv[n * 8 + k * 2] = U[k] / 64; uv[n * 8 + k * 2 + 1] = 1 - V[k] / 32; } n++; };
  return { m, start(){ n = 0; }, end(){ g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; },
    put(name, x, y, r = 0){ const [u, v, w, h] = CELL[name], c = Math.cos(r), s = Math.sin(r), q = (a, b) => [x + a * c - b * s, y + a * s + b * c]; quad(u, v, w, h, [q(-w / 2, 1 - h), q(w / 2, 1 - h), q(w / 2, 1), q(-w / 2, 1)]); },
    box(col, x, y, w, h){ quad(col * 6 + 2, 2, 1, 1, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); },
    line(P, col, wd){ for (let i = 1; i < P.length; i++){ const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * wd / 2, ny = (bx - ax) / L * wd / 2, ex = (bx - ax) / L * wd * 0.3, ey = (by - ay) / L * wd * 0.3; quad(col * 6 + 2, 2, 1, 1, [[ax + nx - ex, ay + ny - ey], [ax - nx - ex, ay - ny - ey], [bx - nx + ex, by - ny + ey], [bx + nx + ex, by + ny + ey]]); } } };
}
export function drawLookout(scene, R, B){
  const all = [], { cx, floor } = B, man = makePuppet(scene, 'assets/side/px_lookout/atlas.png', ATLAS, 160, 0.034);
  const put = (map, w, h, x, y, z, o = {}) => { const { flat, ...m0 } = o, m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), flat ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5, depthWrite: false, ...m0 }) : lit({ map, transparent: true, alphaTest: 0.5, ...m0 })); m.position.set(cx + x / 16, floor + y / 16, z); scene.add(m); all.push(m); return m; };
  const L = Math.round((B.x0 - cx) * 16), W = Math.round((B.x1 - B.x0) * 16), foot = -(DECK.floor - DECK.under) * 8;
  // ---- the masts: tarred timber, iron rings, going up into the cloud and down to the rock under it all; a yard on each for its chain
  const MH = 300, mastT = seed => sheet(28, MH, f => { const r = rand(seed); f(INK, 8, 0, 12, MH); f('#3e2731', 9, 0, 10, MH); f('#733e39', 10, 0, 4, MH); f('#b86f50', 11, 0, 1, MH); for (let k = 0; k < 40; k++) f(r() < 0.5 ? '#3e2731' : '#b86f50', 10 + r() * 5, r() * MH, 1, 5 + r() * 14);
    for (let y = 14; y < MH; y += 38){ f(INK, 7, y - 1, 14, 7); f('#5a6988', 8, y, 12, 5); f('#8b9bb4', 8, y, 12, 1); f('#3a4466', 8, y + 4, 12, 1); f(INK, 12, y + 2, 1, 1); if (r() < 0.6) f('#be4a2f', 15, y + 5, 2, 3 + r() * 6); } });
  DECK.masts.forEach((m, i) => { const x = m + Math.sign(m) * 10; put(mastT(100 + i * 37), 28, MH, x, foot + MH / 2, 0.0102, { color: 0xc8c8dc }); });
  // under the planks: the great mast he stands on, braces from each mast to the beam, wreckage of the works hung there
  const UH = -foot, under = sheet(W, UH, f => { const r = rand(515), mid = -L, line = (ax, ay, bx, by, t, c) => { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = 0; k <= n; k++) f(c, ax + (bx - ax) * k / n, ay + (by - ay) * k / n, t, t); };
    f(INK, 0, 5, W, 12); f('#3e2731', 0, 6, W, 10); f('#733e39', 0, 6, W, 3); f('#b86f50', 0, 6, W, 1); for (let x = 6; x < W; x += 30){ f(INK, x, 5, 8, 12); f('#5a6988', x + 1, 6, 6, 10); f('#8b9bb4', x + 1, 6, 6, 1); f(INK, x + 3, 9, 1, 1); f(INK, x + 3, 13, 1, 1); }
    f(INK, mid - 11, 5, 22, UH); f('#3e2731', mid - 10, 6, 20, UH); f('#733e39', mid - 8, 6, 8, UH); f('#b86f50', mid - 6, 6, 2, UH); for (let y = 24; y < UH; y += 26){ f(INK, mid - 13, y, 26, 8); f('#5a6988', mid - 12, y + 1, 24, 6); f('#8b9bb4', mid - 12, y + 1, 24, 1); }
    for (const m of [...DECK.masts.map(m => m + Math.sign(m) * 10), 0]) for (const s of [-1, 1]){ const x = mid + m; line(x + s * 6, 50, x + s * 38, 15, 5, INK); line(x + s * 6 + 1, 50, x + s * 38 + 1, 15, 3, '#733e39'); line(x + s * 6 + 1, 50, x + s * 38 + 1, 15, 1, '#b86f50'); }
    for (let x = 18; x < W; x += 26 + r() * 40){ const l = 8 + r() * 40; for (let y = 16; y < 16 + l; y += 4){ f(INK, x - 1, y, 4, 4); f('#5a6988', x, y + 1, 2, 2); } if (r() < 0.5){ f(INK, x - 2, 16 + l, 6, 7); f('#3a4466', x - 1, 17 + l, 4, 5); } } }); put(under, W, UH, L + W / 2, -UH / 2, 0.0103, { color: 0xb4b4cc });
  // ---- the rail, behind: posts, two bars, and what is lashed to it: rope, a lantern gone out, a bucket, a board with a hand on it
  const RH = 38, rail = sheet(W, RH, f => { const r = rand(88), y = h => RH - h; for (let x = 8; x < W - 6; x += 41){ f(INK, x - 2, y(28), 6, 28); f('#3a4466', x - 1, y(27), 4, 27); f('#5a6988', x - 1, y(27), 1, 27); f(INK, x - 3, y(30), 8, 4); f('#8b9bb4', x - 2, y(29), 6, 1); f('#5a6988', x - 2, y(28), 6, 1); }
    for (const h of [25, 13]){ const gone = h === 13 ? [150, 214] : [330, 352]; for (const [a, b] of [[0, gone[0]], [gone[1], W]]){ f(INK, a, y(h + 1), b - a, 4); f('#5a6988', a, y(h), b - a, 1); f('#262b44', a, y(h - 1), b - a, 1); } }
    for (const x of [62, 300, 420]){ for (let k = 0; k < 5; k++){ f(INK, x + k * 3, y(27), 4, 13 - (k % 2) * 2); f(k % 2 ? '#c9a06c' : '#8b6a4f', x + 1 + k * 3, y(26), 2, 11 - (k % 2) * 2); } }
    f(INK, 118, y(23), 10, 15); f('#3a4466', 119, y(22), 8, 13); f('#262b44', 121, y(19), 4, 7); f('#8b9bb4', 119, y(22), 8, 1); f(INK, 121, y(26), 4, 3);
    f(INK, 372, y(36), 33, 14); f('#733e39', 373, y(35), 31, 12); f('#b86f50', 373, y(35), 31, 1); f('#ead4aa', 378, y(30), 12, 3); f('#ead4aa', 388, y(32), 4, 7); f('#ead4aa', 392, y(31), 4, 5); f('#ead4aa', 396, y(30), 3, 3);   // (a board: an arrow, for whoever kept the watch before)
    f(INK, 230, y(13), 14, 13); f('#5a6988', 231, y(12), 12, 11); f('#8b9bb4', 231, y(12), 12, 1); f('#3a4466', 239, y(11), 4, 10); }); put(rail, W, RH, L + W / 2, RH / 2 - 1, 0.0106, { color: 0xd8d8ea });
  // ---- the storm over it: two banks of cloud, each dark, and lit when the lightning is in it
  const bank = (w, h, base, cols, n, lo, hi, seed) => sheet(w, h, f => { const r = rand(seed); for (let k = 0; k < cols.length; k++){ const S = Array.from({ length: n }, (_, i) => [(i + r()) * w / n, lo + r() * (hi - lo) - k * lo * 0.3, Math.sin(i * 2.4) * 9]); f(cols[k], 0, 0, w, base - k * 5); for (const [x, q, b] of S) for (const X of [x - w, x, x + w]) for (let y = -q * 0.5; y < q; y++){ const e = Math.sqrt(Math.max(0, 1 - (y / q) ** 2)) * q * 1.5; f(cols[k], X - e, base + y * 0.6 - k * 6 + b, Math.round(e * 2), 1); } } });
  const CW = 576, back = [bank(CW, 128, 58, ['#241f38', '#1e1a30'], 9, 26, 46, 5), bank(CW, 128, 58, ['#8b9bb4', '#5a6988'], 9, 26, 46, 5)], fore = [bank(CW, 96, 40, ['#1a1629', '#141020'], 9, 26, 44, 9), bank(CW, 96, 40, ['#5a6988', '#3a4466'], 9, 26, 44, 9)]; for (const t of [...back, ...fore]) t.wrapS = THREE.RepeatWrapping;
  const cl0 = put(back[0], CW, 128, 0, 178, 0.0101, { flat: true }), cl1 = put(fore[0], W + 24, 96, L + W / 2 - 4, 190, 0.052, { flat: true }); back.concat(fore).forEach((t, i) => { if (i > 1) t.repeat.x = (W + 24) / CW; });
  // ---- his light: a cone, thinned out as it goes
  const cone = [0, 1].map(k => sheet(150, 60, f => { for (let x = 0; x < 150; x++){ const h = 4 + x * 0.17; for (let y = -h; y <= h; y++){ const d = B4[((y + 60) & 3) * 4 + (x & 3)] / 16; if (d < 0.42 * (1 - x / 150) + (Math.abs(Math.abs(y) - h) < 1 ? 0.12 * (1 - x / 150) : 0)) f(k ? '#fee761' : '#2ce8f5', x, 30 + y); } } })), beam = new THREE.Group(), ray = put(cone[0], 150, 60, 0, 0, 0, { flat: true, opacity: 0.75 }); scene.remove(ray); ray.position.set(75 / 16, 0, 0); beam.add(ray); beam.position.z = 0.0338; scene.add(beam);
  // ---- chains; and light that comes and goes
  const tex = small(), chains = quads(scene, tex, 120, 0.0332), arcs = quads(scene, tex, 900, 0.056); for (const q of [chains, arcs]){ q.m.scale.setScalar(1 / 16); q.m.position.x = cx; q.m.position.y = floor; }
  // ---- what blows over the deck before he has seen anyone
  const toys = {}; for (const [k, a, w] of [['spark', 'idle', 32], ['nimbus', 'float', 60]]){ const t = new THREE.TextureLoader().load(`assets/side/px_${k}/${a}.png`); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.repeat.set(1 / 9, 1); toys[k] = { t, m: put(t, w, w, 0, 0, 0.04) }; }
  // ---- the mast that comes down in the crossing, with him: from the old deck to the last plank
  const cr = LEVEL.rooms.find(r => r.name === 'crossing'), [ax, ay] = MAST.foot, [bx, by] = MAST.head, ML = Math.round(Math.hypot(bx - ax, by - ay) * 8), pole = sheet(16, ML, f => { const r = rand(71); f(INK, 3, 0, 10, ML); f('#3e2731', 4, 1, 8, ML); f('#733e39', 5, 1, 3, ML); f('#b86f50', 5, 1, 1, ML); for (let k = 0; k < 60; k++) f(r() < 0.6 ? '#3e2731' : '#b86f50', 5 + r() * 5, r() * ML, 1, 4 + r() * 12); for (let y = 10; y < ML; y += 34){ f(INK, 2, y, 12, 6); f('#5a6988', 3, y + 1, 10, 4); f('#8b9bb4', 3, y + 1, 10, 1); } f('#e4a672', 4, 0, 3, 3); f('#c9a06c', 9, 0, 2, 5); });
  const sparT = sheet(30, 14, f => { f(INK, 0, 2, 30, 7); f('#733e39', 1, 3, 28, 5); f('#b86f50', 1, 3, 28, 2); f('#e4a672', 3, 3, 9, 1); f(INK, 1, 3, 2, 5); f(INK, 27, 3, 2, 5); }), rope = sheet(12, 14, f => { f(INK, 1, 1, 10, 12); f('#c9a06c', 2, 2, 8, 10); for (const y of [4, 7, 10]) f('#8b6a4f', 2, y, 8, 1); f(INK, 8, 12, 2, 2); });
  const down = [], world = (m, x, y) => { m.position.x = (cr.tx0 + x) * T; m.position.y = (cr.ty0 + y) * T; down.push(m); return m; }; world(put(pole, 16, ML, 0, 0, 0.0331), (ax + bx) / 2, (ay + by) / 2).rotation.z = -Math.atan2(bx - ax, by - ay);
  for (const [x, y] of SPARS){ const at = ax + (bx - ax) * (y - ay) / (by - ay); world(put(sparT, 30, 14, 0, 0, 0.0333), x, y - 5 / 8); world(put(rope, 12, 14, 0, 0, 0.0334), at, y - 6 / 8); }

  const bolts = []; let sky = 0, wx = 0, clock = 0; const hot = [];
  const jag = (x0, y0, x1, y1, w, n) => { const P = [[x0, y0]]; for (let k = 1; k < n; k++){ const u = k / n; P.push([x0 + (x1 - x0) * u + rnd(-w, w) * (1 - u * 0.6), y0 + (y1 - y0) * u + rnd(-3, 3)]); } P.push([x1, y1]); return P; };
  B.skin = [man];   // (what of it is its body: hits.js)
  const D = { bolt(x, y, big){ const x0 = x + rnd(-34, 34), P = jag(x0, 188, x, y, 11, 15), F = []; for (let i = 3; i < P.length - 2; i++) if (Math.random() < 0.4){ let [a, b] = P[i]; const q = [[a, b]], s = pick([-1, 1]); for (let k = 0; k < rnd(2, 5); k++){ a += s * rnd(3, 11); b -= rnd(4, 11); q.push([a, b]); } F.push(q); } bolts.push({ P, F, t: 0, big }); sky = 0.34; if (y < 3) hot.push({ x, t: 0 }); if (R && R.glint) R.glint(cx + x / 16, floor + y / 16 + 1.5, 0xdff0ff, 1.3, 9, 0.25); } };
  D.show = v => { if (D.on === v) return; man.m.visible = beam.visible = chains.m.visible = arcs.m.visible = v; for (const m of all) m.visible = v; D.on = v; };
  D.draw = (dt, P) => {
    if (D.on === false) return; const r = B.rig, f = B.flash > 0 ? 0.6 : 0; clock += dt; man.draw(r.parts, 0, cx, floor, 1);
    const struck = B.mode === 'live' && r.t > 0.6 && r.t < 0.95, blink = struck && Math.sin(r.t * 90) > 0; man.mat.emissive.setRGB(f, f, f); if (blink) man.mat.color.setRGB(0.05, 0.05, 0.1); else man.mat.color.setRGB(1.5, 1.42, 1.36);   // (yellow oilskin: it shows, in the dark)
    // the storm goes over; now and then it is lit from inside
    sky = Math.max(0, sky - dt); if (Math.random() < dt * 0.14) sky = Math.max(sky, 0.1); const on = sky > 0.24 || (sky > 0.08 && sky < 0.16) ? 1 : 0; wx += dt * (10 + r.wind * 60); cl0.material.map = back[on]; cl1.material.map = fore[on]; back[on].offset.x = (wx * 0.5 / CW) % 1; fore[on].offset.x = (wx / CW) % 1;
    // his light
    const e = r.eye, lit1 = e && e.k > 0.05; beam.visible = !!lit1; if (lit1){ ray.material.map = cone[e.keen ? 1 : 0]; beam.position.set(cx + e.x / 16, floor + e.y / 16, 0.0338); beam.rotation.z = e.r; ray.scale.y = 0.16 + e.wide * 0.95; ray.material.opacity = 0.35 + 0.45 * Math.min(1, e.k); if (R && R.glint && Math.abs(P.x - cx) < 22) R.glint(cx + e.x / 16, floor + e.y / 16, e.keen ? 0xfee761 : 0x2ce8f5, 0.35, 4, 0); }
    // the chains
    chains.start(); for (const c of B.chains){ const h = c.hot > 0 && (c.hot > 1 || Math.sin(clock * 30) > 0) ? 'hot' : ''; chains.put('hook', c.m + Math.sign(c.m) * 4, 109); c.links.forEach(([x, y, a], i) => chains.put(h && Math.random() < 0.7 ? 'hot' + (i % 2) : 'link' + (i % 2), x, y, a)); chains.put(h ? 'hotbob' : 'bob', c.end.x, c.end.y, c.end.a); } chains.end();
    // ---- light
    arcs.start(); const spark = (x, y, w, h) => arcs.line(jag(x, y, x + w, y + h, 4, 4), Math.random() < 0.6 ? 1 : 0, 1);
    for (const c of B.chains) if (c.hot > 0 && Math.random() < 0.25 + c.hot * 0.06){ const q = pick(c.links); if (q) spark(q[0] - 6, q[1], 12, rnd(-14, 14)); }
    const warn = B.mode === 'point' ? 1.15 : B.mode === 'twin' ? 1.35 : 0, ch = Math.max(r.C.prong - 0.3, 0);
    if (ch > 0 && r.prongs && Math.random() < ch * 1.2){ const [a, b] = r.prongs, m = r.tip; arcs.line([[a.x, a.y], [(a.x + m.x) / 2 + rnd(-4, 4), (a.y + m.y) / 2 + rnd(-4, 4)], [m.x, m.y], [(b.x + m.x) / 2 + rnd(-4, 4), (b.y + m.y) / 2 + rnd(-4, 4)], [b.x, b.y]], pick([0, 1, 3]), 1); }
    // where it will come down: once he is settled on it, the planks spark there, the iron at his feet with them, and from half where his tail is
    const place = (x, half, u) => { const h = half * 16; arcs.box(8, x - h, 0, h * 2, 2); arcs.box(Math.sin(clock * 34) > 0 ? 3 : 0, x - h, 0, h * 2, 1); for (const s of [-1, 1]) arcs.box(3, x + s * h - (s > 0 ? 2 : 0), 0, 2, 3 + u * 6); for (let k = 0; k < 2 + u * 5; k++) if (Math.random() < 0.7) arcs.box(pick([0, 1, 3]), x + rnd(-h, h), rnd(1, 5 + u * 16), 1, 1 + (Math.random() * 3 | 0)); };
    if (warn && B.locked && r.t < warn && B.aim){ const u = Math.min(1, (r.t - 0.5) / (warn - 0.5)); if (B.aim.c){ if (Math.random() < 0.8) spark(B.aim.c.end.x - 8, B.aim.c.end.y - 4, 16, rnd(-8, 10)); place(B.aim.x, 1.45, u); } else if (!B.aim.toy) place(B.aim.x, 1.45, u); if (warn > 1.2) place(r.tailEnd.x, 1.6, u); if (!B.aim.toy) for (let k = 0; k < 3; k++) if (Math.random() < 0.3 + u) spark(rnd(-44, 30), 18, rnd(8, 20), rnd(-14, 8)); }
    if (B.mode === 'live' && r.t < 0.6) for (let k = 0; k < 3; k++) if (Math.random() < 0.3 + r.t) spark(rnd(-44, 30), 18, rnd(8, 20), rnd(-14, 8));
    for (const h of B.hz) if (h.feet && h.t < 0.3) for (let k = 0; k < 5; k++) spark(rnd(-46, 26), rnd(4, 24), rnd(10, 24), rnd(-10, 10));
    for (const b of bolts){ b.t += dt; if (b.t < 0.3 && !(b.t > 0.1 && b.t < 0.15)){ const late = b.t > 0.15, w = b.big ? 1.7 : 1; for (const q of b.F) arcs.line(q, late ? 2 : 1, 1); arcs.line(b.P, late ? 2 : 1, (late ? 3 : 7) * w); arcs.line(b.P, 0, (late ? 1 : 3) * w); } } while (bolts.length && bolts[0].t > 0.3) bolts.shift();
    for (const h of hot){ h.t += dt; if (h.t < 2.2){ arcs.box(8, h.x - 8, 0, 16, 2); arcs.box(h.t < 0.5 ? 0 : h.t < 1 ? 3 : h.t < 1.6 ? 5 : 6, h.x - 5, 0, 10, 1); } } while (hot.length && hot[0].t > 2.2) hot.shift();
    arcs.end();
    for (const k in toys){ const q = B.toy && B.toy.kind === k ? B.toy : null, y = toys[k]; y.m.visible = !!q; if (q){ y.t.offset.x = (Math.floor(clock * 12) % 9) / 9; y.m.position.set(cx + q.x / 16, floor + q.y / 16, 0.04); } }
    const gone = B.st === 'dead'; for (const m of down) m.visible = gone;
  };
  return D;
}
