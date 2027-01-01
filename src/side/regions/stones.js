// The great puzzle's pieces (phase 22, build 155; docs/phase22-sheet.md, "The great puzzle"): six stones. The Well's
// keepers set one wherever the water was carried to: a block of pale stone with a hollow in its top, and a hole in the
// hollow's floor, so that a little could be poured back. At the first water one long stone, a hollow in it for each of the
// others. Nobody says so, nothing is written on them, and nothing marks them. Each of the five is dry where it should not
// be, and is given water by its own place's rule:
//   the weir        an old cut through the east bank, its sluice down. Raised, the next high water spills through
//   the refectory   at the foot of the table. A server fills what is in front of whoever stands still at a place
//   the shelter     its hollow is full of ice. A fire on a shelf off the way melts it
//   the still       under a small cloud that hangs lower than the rest. To one who stands still under it, it rains
//   the head        under a dry spout, higher than the channel's mouth. The mouth shut, the water backs up to it
// Full, it stands a moment and goes down through the hole; and one hollow of the long stone fills, west to east, and
// stays full. Any order; a stone given water twice counts once (main.js 'stone'; his save: G.stones, G.stonesSeen).
import { EMPTY, ROCK, LEDGE, SLUICE } from '../rooms.js';
import { three, pix, mesh, INK } from './rootspuzzles.js';

export const KEYS = ['weir', 'refectory', 'shelter', 'still', 'head'];
// where each is, in its room's own tiles
export const LONG = { room: 'start', x: 7, y: 2 };
export const WEIR = { room: 'weir', x: 34, floor: 12, pit: [33, 12, 37, 17], lid: [33, 34], cut: [32, 16, 1, 2], wheel: [13, 19], high: 0.9 };
export const TABLE = { room: 'refectory', x: 26, y: 2, urn: 18, wait: 1.1, near: 1.05, pace: 1.15, hurry: 2.1 };
export const SHELTER = { room: 'shelter', x: 11, y: 15, fire: [22, 15], shelf: [21, 14, 23, 14], stem: [24, 14, 26, 20] };
export const STILL = { room: 'stilla', x: 48, y: 2, up: 9, wait: 2.5, ease: 0.35, near: 1.6, rain: 4.5 };   // wait: as a door of cloud; ease: how fast the cloud lets go of it once he is not under it (the Hush knock him about: the time he has stood is not lost)
export const HEAD = { room: 'head', x: 14, y: 2, spout: 9, wheel: [18, 6], run: [7, 2, 4, 1], back: 2.6 };
export const TIMES = { fill: 1.5, hold: 0.9, drain: 1.7, again: 1.1, pool: 1.6 };

const helpers = X => {
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more });
  const find = (R, type, x, y) => X.marks.find(m => m.type === type && m.x === R.tx0 + x && m.y === R.ty0 + y);
  return { fill, put, find };
};
const BUILD = {
  0(X){ const { fill, put, find } = helpers(X);
    const st = X.roomOf('start'); if (st) put(st, 'longstone', LONG.x, LONG.y);
    // the weir: a place cut down into the east bank, boards over it, level with the bank; the cut from the pond comes out
    // over the stone. The cut is high: only high water is up to it
    const we = X.roomOf('weir'); if (we){ const W = WEIR, [gx, gy, gw, gh] = W.cut;
      fill(we, ...W.pit, EMPTY); fill(we, W.lid[0], W.pit[3] + 1, W.lid[1], W.pit[3] + 1, LEDGE); fill(we, gx, gy, gx + gw - 1, gy + gh - 1, SLUICE);
      put(we, 'gate', gx, gy, { w: gw, h: gh, key: 'cut' }); put(we, 'windlass', ...W.wheel, { key: 'cut' }); put(we, 'kstone', W.x, W.floor, { key: 'weir' });
      put(we, 'deco', W.wheel[0] - 1, W.wheel[1], { kind: 'chain' }); put(we, 'deco', 22, 29, { kind: 'chainh' }); put(we, 'deco', 32, 19, { kind: 'chain' });
      const t0 = find(we, 'torch', 13, 23), t1 = find(we, 'torch', 33, 23); if (t0) t0.x = we.tx0 + 15; if (t1){ t1.x = we.tx0 + 36; t1.mount = 'wall'; t1.side = 1; delete t1.base; }   // (out of the windlass's way; and on the wall, not stood on the boards)
    } },
  1(X){ const { put, find } = helpers(X), R = X.roomOf('refectory'); if (!R) return; const u = find(R, 'urn', 26, 2); if (u) u.x = R.tx0 + TABLE.urn; put(R, 'kstone', TABLE.x, TABLE.y, { key: 'refectory' }); },
  // the shelter: a shelf of the rock that hangs from the roof, over the way down; the fire on it. (`own`: this fire melts
  // what is in the stone, and no other ice: level.js meltOf)
  2(X){ const { fill, put } = helpers(X), R = X.roomOf('shelter'); if (!R) return; const S = SHELTER; fill(R, 18, 20, S.shelf[2], 20, EMPTY); fill(R, ...S.shelf, ROCK); fill(R, ...S.stem, ROCK); put(R, 'brazier', ...S.fire, { own: true }); put(R, 'kstone', S.x, S.y, { key: 'shelter', fire: (R.tx0 + S.fire[0]) + ',' + (R.ty0 + S.fire[1]) }); },
  3(X){ const { put, find } = helpers(X), R = X.roomOf('stilla'); if (!R) return; const c = find(R, 'crystal', 50, 2); if (c) c.x = R.tx0 + 53; put(R, 'kstone', STILL.x, STILL.y, { key: 'still' }); },
  4(X){ const { put, find } = helpers(X), R = X.roomOf('head'); if (!R) return; const H = HEAD, c = find(R, 'crystal', 13, 2); if (c) c.x = R.tx0 + 2; put(R, 'wheel', ...H.wheel, { key: 'mouth', open: true, after: true }); put(R, 'flow', H.run[0], H.run[1], { w: H.run[2], h: H.run[3], dir: 'w', key: 'mouth', soft: true }); put(R, 'deco', H.run[0], H.run[1], { kind: 'drain' }); put(R, 'kstone', H.x, H.y, { key: 'head' }); },
};
export const far = { left: 0, right: 0, build(X){ const f = BUILD[X.index]; if (f) f(X); } };

// ---- painted
const P0 = { pale: '#ffffff', mid: '#c0cbdc', low: '#8b9bb4', deep: '#262b44' }, WETS = { pale: '#c0cbdc', mid: '#8b9bb4', low: '#5a6988', deep: '#262b44' };   // dry, paler than any rock round it; wet, darker
export const SIZE = { w: 26, h: 15, long: 78, tall: 20, pitch: 15 };
const BOWL = [7, 7, 6, 6, 5, 3], DEEP = BOWL.length, LESS = -3, wide = (j, half) => Math.max(1, BOWL[j] + half);   // a hollow: how wide each row of it is, either side of its middle, from the brim down
// a keepers' stone, cut across its hollows so they are seen: the far side of each in shadow, the hole at the foot of it
const block = (w, h, mids, half, C, slot = h - DEEP - 3) => (f, no) => {
  f(INK, 0, 1, w, h - 1); f(C.mid, 1, 2, w - 2, h - 3); f(C.pale, 1, 2, w - 2, 2); f(C.low, 1, h - 4, w - 2, 3); f(C.pale, 1, 2, 1, h - 5); f(C.low, w - 2, 3, 1, h - 5); no(0, 1, 1, 1); no(w - 1, 1, 1, 1);
  for (let x = 4; x < w - 3; x += 7) f(C.low, x, 6 + (x * 5) % 4, 2, 1); f(INK, 0, h - 3, w, 1); f(C.mid, 1, h - 2, w - 2, 1);   // tool marks; its foot, a course wider by a line
  for (const m of mids){ BOWL.forEach((b0, j) => { const b = wide(j, half); f(INK, m - b - 1, 1 + j, b * 2 + 2, 1); f(C.deep, m - b, 1 + j, b * 2, 1); }); f(INK, m - wide(DEEP - 1, half), 1 + DEEP, wide(DEEP - 1, half) * 2, 1); f(C.low, m - 7 - half, 1, 14 + half * 2, 1); f(INK, m - 1, DEEP, 2, slot); }
};
const poolTex = (T3, n, half) => pix(T3, 16, DEEP + 1, f => { for (let j = DEEP - n; j < DEEP; j++){ const b = wide(j, half); f(j === DEEP - n ? '#2ce8f5' : j > DEEP - 3 ? '#124e89' : '#0099db', 8 - b, j, b * 2, 1); } if (n) f('#ffffff', 8 - wide(DEEP - n, half) + 1, DEEP - n, 2, 1); });
let TEX = null;
const texes = T3 => TEX || (TEX = {
  dry: pix(T3, SIZE.w, SIZE.h, block(SIZE.w, SIZE.h, [13], 0, P0)), wet: pix(T3, SIZE.w, SIZE.h, block(SIZE.w, SIZE.h, [13], 0, WETS)),
  long: pix(T3, SIZE.long, SIZE.tall, block(SIZE.long, SIZE.tall, [0, 1, 2, 3, 4].map(k => SIZE.long / 2 + (k - 2) * SIZE.pitch), LESS, P0, 2)),
  pool: Array.from({ length: DEEP + 1 }, (_, n) => poolTex(T3, n, 0)), lpool: Array.from({ length: DEEP + 1 }, (_, n) => poolTex(T3, n, LESS)),
  ice: pix(T3, 18, 10, f => { f(INK, 5, 0, 8, 1); f(INK, 3, 1, 12, 2); f(INK, 1, 3, 16, 1); f('#ffffff', 5, 1, 7, 1); f('#8be9f5', 4, 2, 10, 1); f('#2ce8f5', 2, 3, 14, 1); BOWL.forEach((b, j) => f(j < 2 ? '#8be9f5' : j < 4 ? '#2ce8f5' : '#0099db', 9 - b, 4 + j, b * 2, 1)); for (const [x, y, h] of [[5, 2, 3], [6, 5, 2], [11, 3, 4], [12, 6, 1]]) f('#ffffff', x, y, 1, h); }),   // ice standing in it, a little over the brim
  // falling water, in three pictures; as much of it used as there is room for
  fall: [0, 1, 2].map(k => pix(T3, 5, 160, f => { for (let y = 0; y < 160; y++){ const n = (y + 160 - k * 4) % 12; f('#0099db', 1, y, 3, 1); f(n < 5 ? '#ffffff' : '#2ce8f5', 2, y, 1, 1); if (n < 3) f('#2ce8f5', 0, y, 1, 1); if (n > 7 && n < 10) f('#2ce8f5', 4, y, 1, 1); } })),
  trick: pix(T3, 2, 8, f => { f('#2ce8f5', 0, 0, 1, 8); f('#0099db', 1, 0, 1, 8); }),
  // the small cloud: pale and thin; and dark with what is in it
  cloud: [['#8b9bb4', '#c0cbdc', '#ffffff', '#ffffff'], ['#3a4466', '#5a6988', '#8b9bb4', '#c0cbdc']].map(C => pix(T3, 56, 24, f => { const B = [[9, 16, 7], [18, 12, 9], [29, 10, 10], [40, 13, 8], [48, 17, 6]], inn = (x, y, d) => y < 22 - d && B.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= (r - d) ** 2) || y >= 16 && y < 22 - d && x > 5 + d && x < 51 - d;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 56; x++) if (inn(x, y, 0)){ const edge = !inn(x - 1, y, 0) || !inn(x + 1, y, 0) || !inn(x, y - 1, 0) || !inn(x, y + 1, 0); const up = B.some(([a, b, r]) => (x - a + 2) ** 2 + (y - b + 2) ** 2 <= (r - 4) ** 2); f(edge ? INK : y > 18 ? C[0] : y > 16 && (x * 7 + y * 3) % 5 < 3 ? C[0] : up ? C[2] : C[1], x, y); } })),
  rain: [0, 1, 2].map(k => pix(T3, 5, 160, f => { for (let y = 0; y < 160; y++){ const n = (y + 160 - k * 4) % 12; if (n < 6) f(n < 2 ? '#ffffff' : n < 4 ? '#8be9f5' : '#0099db', 2, y, 1, 1); } })),
  // the head's old spout: the same as the one that runs, but worn, and a crack in it; its mouth dry
  old: pix(T3, 30, 26, f => { f(INK, 2, 0, 26, 16); f('#5a6988', 3, 1, 24, 14); f('#8b9bb4', 3, 1, 24, 2); f(INK, 7, 4, 16, 3); f('#3a4466', 8, 5, 14, 1); f(INK, 9, 10, 12, 12); f('#5a6988', 10, 11, 10, 8); f('#8b9bb4', 10, 11, 10, 1); f(INK, 11, 14, 8, 6); f('#3a4466', 12, 15, 6, 4); for (const [x, y] of [[22, 3], [23, 4], [23, 5], [24, 6], [23, 7], [24, 8]]) f(INK, x, y); f('#8b9bb4', 11, 20, 1, 2); f('#8b9bb4', 18, 20, 1, 1); }),
  plate: pix(T3, 15, 7, f => { f(INK, 0, 0, 15, 7); f('#8b9bb4', 1, 1, 13, 2); f('#5a6988', 1, 3, 13, 3); for (const x of [3, 11]) f('#c0cbdc', x, 3, 1, 1); }),
});
const place = (S, T3, tex, w, h, x, y, z, lit, more) => { const m = mesh(T3, tex, w, h, lit); if (more) Object.assign(m.material, more); m.position.set(x, y, z); S.add(m); return m; };
// water falling from y1 down toward y0: `n` (0 to 1) how far it has come
const pour = (e, k, c, T3, x, y1, y0, z, n, maps = null) => { const A = e.fl = e.fl || {}, X = texes(T3); let m = A[k];
  if (!m){ m = A[k] = place(c.E.scene, T3, X.fall[0], 5, 160, x, 0, z, null, { opacity: 0.9 }); m.maps = maps || X.fall; }
  const L = Math.max(0.01, (y1 - y0) * n), top = y1; m.visible = n > 0.01; if (!m.visible) return m;
  const g = m.geometry, u = L * 16 / 160; if (m.had !== L && g.attributes && g.attributes.uv){ m.had = L; g.attributes.uv.setXY(2, 0, 1 - u); g.attributes.uv.setXY(3, 1, 1 - u); g.attributes.uv.needsUpdate = true; }   // (cut to its length, not squashed)
  m.scale.set(1, L / 10, 1); m.position.set(x, top - L / 2, z); m.material.map = m.maps[Math.floor(e.age * 12) % 3]; return m; };

export const RIM = (SIZE.h - 1) / 16;   // how high its brim is
const still = P => P.grounded && Math.abs(P.vx) < 0.6 && !(P.dashT > 0) && !(P.roll > 0);
// what gives each its water: true while it comes down into the hollow
const WATER = {
  weir(e, P, dt, c){ const on = c.RULE.gates.has('cut') && c.breath() > WEIR.high; e.n = Math.max(0, Math.min(1, (e.n || 0) + (on ? dt / 0.5 : -dt / 0.3))); return e.n >= 1; },
  refectory(e, P, dt){ e.pour = Math.max(0, (e.pour || 0) - dt); return e.pour > 0; },   // (the server says when: below)
  shelter(e, P, dt, c, had){ const lit = c.RULE.litAll || c.RULE.lit.has(e.mk.fire); e.iced = !lit; if (e.gone == null) e.gone = had && lit; return lit && !e.gone; },   // (its own ice, once; the fire burns on)
  still(e, P, dt, c){ const S = STILL, under = Math.abs(P.x - e.x) < S.near && P.y > e.y - 0.3 && P.y < e.y + 3, set = e.set = under && still(P) ? (e.set || 0) + dt : 0, ok = set > 0.25;
    if (e.rain > 0) e.rain = ok ? Math.max(e.rain - dt, 0.6) : e.rain - dt; else { e.w = ok ? (e.w || 0) + dt : Math.max(0, (e.w || 0) - (under ? 0 : dt * S.ease)); if (e.w >= S.wait){ e.w = S.wait * 0.6; e.rain = S.rain; c.events.push({ type: 'stone', what: 'rain', at: { x: e.x, y: e.y + 3 } }); } }
    e.n = Math.max(0, Math.min(1, (e.n || 0) + (e.rain > 0 ? dt / 0.45 : -dt / 0.25))); return e.rain > 0 && e.n >= 1; },
  head(e, P, dt, c){ const shut = !c.RULE.wetAll && !c.RULE.wet.has('mouth'), was = e.b || 0; e.b = Math.max(0, Math.min(1, was + (shut ? dt / HEAD.back : -dt / 0.8))); if (was < 1 && e.b >= 1) c.events.push({ type: 'stone', what: 'spout', at: { x: e.x, y: e.y + 2 } }); e.n = Math.max(0, Math.min(1, (e.n || 0) + (e.b >= 1 ? dt / 0.4 : -dt / 0.3))); return e.n >= 1; },
};

export const enemies = {
  kstone: { ai: 'kstone', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0xc0cbdc, fly: false },
  longstone: { ai: 'longstone', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0xc0cbdc, fly: false },
};
export const ai = {
  kstone(e, P, dt, c){
    const key = e.mk.key, R = c.RULE, had = R.stones.has(key), on = WATER[key](e, P, dt, c, had); e.st = 'idle'; e.k = e.k || 0; e.ph = e.ph || 'dry'; e.pt = (e.pt || 0) + dt;
    const go = p => { e.ph = p; e.pt = 0; }, say = what => c.events.push({ type: 'stone', what, key, at: { x: e.x, y: e.y + RIM } });
    if (e.ph === 'dry'){ if (on) go('fill'); else e.k = Math.max(0, e.k - dt / 0.8); }   // (it stopped before it was full: what there is goes down the hole)
    if (e.ph === 'fill'){ e.k = Math.min(1, e.k + (on ? dt / TIMES.fill : 0)); if (!on) go('dry'); else if (e.k >= 1){ go('full'); say('full'); } }
    if (e.ph === 'full' && e.pt > TIMES.hold){ go('down'); say('down'); if (key === 'shelter') e.gone = true; }
    if (e.ph === 'down'){ e.k = Math.max(0, 1 - e.pt / TIMES.drain); if (e.k <= 0) go('spent'); }
    if (e.ph === 'spent' && !on && e.pt > TIMES.again) go('dry');   // what still comes runs through it
    const T3 = three(); if (!T3) return;
    const X = texes(T3), S = c.E.scene; if (!e.g){ const y = e.y + SIZE.h / 32; e.g = [place(S, T3, X.dry, SIZE.w, SIZE.h, e.x, y, 0.0204, c.lit), place(S, T3, X.wet, SIZE.w, SIZE.h, e.x, y, 0.0204, c.lit)]; e.pool = place(S, T3, X.pool[0], 16, DEEP + 1, e.x, e.y + (SIZE.h - 1 - (DEEP + 1) / 2) / 16, 0.0206); e.tr = place(S, T3, X.trick, 2, 7, e.x, e.y + 5.5 / 16, 0.0207); if (key === 'shelter') e.ice = place(S, T3, X.ice, 18, 10, e.x, e.y + (SIZE.h + 3 - 5) / 16, 0.0208, c.lit); }
    const wet = had || e.k > 0.2; e.g[0].visible = !wet; e.g[1].visible = wet; const n = Math.round((e.ph === 'spent' && on ? 0.16 : e.k) * DEEP); e.pool.material.map = X.pool[n]; e.pool.visible = n > 0; e.tr.visible = e.ph === 'down' || e.ph === 'spent' && on || e.ph === 'dry' && e.k > 0.05;
    if (e.ice){ const a = e.iced ? 1 : e.ph === 'fill' ? 1 - e.k : 0; e.ice.visible = a > 0.05 && !e.gone; e.ice.scale.set(1, Math.max(0.1, a), 1); e.ice.position.y = e.y + (SIZE.h - 7 + 5 * a) / 16 + 0; }
    const rim = e.y + (SIZE.h - DEEP + e.k * DEEP) / 16 - 0.1;
    if (key === 'weir') pour(e, 'a', c, T3, e.x - 0.38, e.y + (WEIR.cut[1] - WEIR.floor) * c.T + 0.15, rim, 0.0203, e.n);
    if (key === 'head'){ const H = HEAD, T = c.T, top = e.y + (H.spout - H.y) * T; if (!e.old){ e.old = place(S, T3, X.old, 30, 26, e.x, top, 0.0115, c.lit); e.lid = place(S, T3, X.plate, 15, 7, e.x + (H.run[0] - H.x) * T - 0.25, e.y + 0.2, 0.051, c.lit); }
      pour(e, 'a', c, T3, e.x, top - 0.45, rim, 0.0203, e.n); e.lid.visible = (e.b || 0) > 0; e.lid.position.y = e.y + 0.2 + Math.max(0, 0.5 - (e.b || 0) * 3) * 0.6; }
    if (key === 'still'){ const H = STILL, cy = e.y + H.up * c.T - 0.35 * Math.min(1, (e.w || 0) / H.wait) + 0.08 * Math.sin(e.age * 0.9); if (!e.cl) e.cl = X.cloud.map((t, k) => place(S, T3, t, 56, 24, e.x, cy, 0.0461 + k * 0.0001, null, { alphaTest: 0, depthWrite: false }));
      const d = e.rain > 0 ? 1 : Math.min(1, (e.w || 0) / H.wait), sx = Math.sin(e.age * 0.35) * 0.1; e.cl.forEach((m, k) => m.position.set(e.x + sx, cy, m.position.z)); e.cl[1].material.opacity = d; [-1.1, -0.72, -0.3, 0, 0.14, 0.45, 0.8, 1.15].forEach((x, k) => pour(e, 'r' + k, c, T3, e.x + x + sx, cy - 0.5 - (k * 5 % 3) * 0.12, Math.abs(x) < 0.4 ? rim : Math.abs(x) < 0.75 ? e.y + RIM : e.y, 0.0455, e.n, X.rain)); }
  },
  // the long one, on the far side of the pool he is raised from: as many of its hollows full as he has given water to. One
  // he has not seen fill waits until he is there to see it
  longstone(e, P, dt, c){
    const R = c.RULE, want = R.stones.size, near = Math.abs(P.x - e.x - 0.25) < 15 && Math.abs(P.y - e.y) < 8; e.st = 'idle';
    if (R.stonesSeen > want) R.stonesSeen = want;
    if (R.stonesSeen < want && near){ e.q = (e.q || 0) + dt; if (e.q > TIMES.pool * 0.9){ if (!e.on){ e.on = true; c.events.push({ type: 'stone', what: 'pool', at: { x: e.x + 0.25 + (R.stonesSeen - 2) * SIZE.pitch / 16, y: e.y + SIZE.tall / 16 } }); } e.k = Math.min(1, (e.k || 0) + dt / TIMES.pool); if (e.k >= 1){ R.stonesSeen++; e.k = 0; e.q = TIMES.pool * 0.4; e.on = false; c.events.push({ type: 'stone', what: 'kept', n: R.stonesSeen, at: { x: e.x, y: e.y + RIM } }); } } } else { e.q = 0; }
    const T3 = three(); if (!T3) return; const X = texes(T3), S = c.E.scene, x = e.x + 0.25;
    if (!e.g){ e.g = place(S, T3, X.long, SIZE.long, SIZE.tall, x, e.y + SIZE.tall / 32, 0.0112, c.lit); e.pools = [0, 1, 2, 3, 4].map(k => place(S, T3, X.lpool[0], 16, DEEP + 1, x + (k - 2) * SIZE.pitch / 16, e.y + (SIZE.tall - 1 - (DEEP + 1) / 2) / 16, 0.0114)); }
    e.pools.forEach((m, k) => { const n = Math.round((k < R.stonesSeen ? 1 : k === R.stonesSeen ? e.k || 0 : 0) * DEEP); m.visible = n > 0; m.material.map = X.lpool[n]; });
    if (c.E.R && c.E.R.glint && R.stonesSeen && Math.floor(e.age * 0.7) !== Math.floor((e.age - dt) * 0.7)) c.E.R.glint(x + (Math.floor(e.age) % R.stonesSeen - 2) * SIZE.pitch / 16, e.y + SIZE.tall / 16, 0xbfe8ff, 0.5, 1.6, 0.5);
  },
  // the refectory's two: up and down the table, a stop at each place, as if there were somebody at it. Where there is
  // somebody, standing still at a place, the nearer of them comes, and fills what is there; and goes on until they move.
  // (A stone stands where the next place would be.)
  server(e, P, dt, c){
    const T = c.T, A = TABLE, y0 = e.mk.y * T;
    if (!e.seats){ e.seats = c.marks.filter(m => m.type === 'deco' && m.kind === 'place' && Math.abs(m.x - e.mk.x) < 24 && m.y === e.mk.y + 2).map(m => ({ x: (m.x + 0.5) * T, y: m.y * T, k: 0 })); for (const q of c.E.list) if (q.type === 'kstone' && Math.abs(q.mk.x - e.mk.x) < 24 && q.mk.y === e.mk.y) e.seats.push({ x: q.x, y: q.y + RIM, stone: q }); e.seats.sort((a, b) => a.x - b.x); e.dir = e.mk.x % 20 < 12 ? 1 : -1; e.rest = 0; }
    const S = e.seats; if (!S.length) return; const seatOf = () => { if (!still(P) || P.y > y0 + 1.2 && Math.abs(P.y - y0 - 1) > 0.3 && Math.abs(P.y - y0 - 2) > 0.3 || P.y < y0 - 0.3) return null; let b = null; for (const s of S){ const d = Math.abs(P.x - s.x); if (d < (s.stone ? 1.5 : 0.9) && !(s.stone && P.y > y0 + 0.5) && (!b || d < Math.abs(P.x - b.x))) b = s; } return b; };
    const s = seatOf(); e.wait = s && s === e.was ? (e.wait || 0) + dt : 0; e.was = s;
    const mine = s && e.wait > A.wait && (e.at === s || !c.E.list.some(q => q !== e && q.type === 'server' && q.alive && (q.at && q.at.x === s.x || Math.abs(q.x - s.x) < Math.abs(e.x - s.x) - 0.01)));   // (one goes: the nearer, and the other leaves it to them)
    if (mine) e.at = s; else if (e.at && (!s || s !== e.at)) { e.linger = (e.linger || 0) + dt; if (e.linger > 0.5){ e.at = null; e.linger = 0; e.rest = 0.5; } } else e.linger = 0;
    let moving = false, pouring = false; const go = (x, v) => { const d = x - e.x; if (Math.abs(d) < 0.04) return true; e.face = Math.sign(d); e.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); moving = true; return false; };
    e.y = y0;
    if (e.at){ const t = e.at, side = t.stone ? -1 : e.x < t.x ? -1 : 1; if (go(t.x + side * A.near, A.hurry)){ e.face = -side; e.up = Math.min(1, (e.up || 0) + dt / 0.35); pouring = e.up >= 1; } } else {
      const turn = e.dir > 0 ? S.filter(q => !q.stone && q.x - 0.5 > e.x + 0.06)[0] : S.filter(q => !q.stone && q.x - 0.5 < e.x - 0.06).pop();
      if (e.rest > 0) e.rest -= dt; else if (!turn) { e.dir *= -1; e.rest = 0.6; } else if (go(turn.x - 0.5, A.pace)) e.rest = 1.3; }
    if (!pouring && !e.at) e.up = Math.max(0, (e.up || 0) - dt / 0.3); if (moving) e.up = 0;
    if (pouring){ e.pn = Math.min(1, (e.pn || 0) + dt / 0.3); if (e.pn >= 1){ if (e.at.stone) e.at.stone.pour = 0.12; else { const was = e.at.k; e.at.k += dt / 0.9; if (was < 1 && e.at.k >= 1 || e.at.k > 1 && Math.floor(e.at.k * 1.6) !== Math.floor(was * 1.6)) c.events.push({ type: 'stone', what: 'spill', at: { x: e.at.x, y: e.at.y } }); } } if (!e.said){ e.said = true; c.events.push({ type: 'stone', what: 'pour', at: { x: e.at.x, y: e.at.y } }); } } else { e.pn = Math.max(0, (e.pn || 0) - dt / 0.15); e.said = false; for (const q of S) q.k = Math.max(0, q.k - dt * 0.1); }
    e.st = 'idle'; e.fr = moving ? ((e.fr || 0) + dt * 1.5) % 1 : 0; c.anim(e, e.up > 0.3 ? 'attack' : 'walk', e.up > 0.3 ? (e.up < 0.7 ? 0.14 : 0.27) : e.fr);
    const T3 = three(); if (!T3) return; const t = e.at || e.last; e.last = t; if (t) pour(e, 'j', c, T3, t.x - (t.x - e.x) * 0.1, y0 + 1.72, t.stone ? t.y - 0.3 : t.y + 0.15, 0.031, e.pn || 0);
  },
};
