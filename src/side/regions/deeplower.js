// The Deep's puzzles, its lower two (phase 22, build 154; docs/phase22-sheet.md): one in the Great Shaft, one in the Hollow.
// Made as the upper three are (regions/deeppuzzles.js): of what the place does already, and nobody says how.
//   the missing mark (the drop)     the guild cut a mark in the shaft's east wall every so far down, with a stroke for each: one,
//                                   two, and so on. Where the second should be a plate hangs on a peg. Struck, it swings up out
//                                   of the way: a niche, and what the camp kept in it
//   the camp's lamp (the camp)      the guild's great lamp hangs out at the head of a mast, under an iron hood. No light of his
//                                   gets in there. A rope goes from it to a cleat along the camp. In the cleft in the east wall
//                                   Echoes stand so close that nobody could pass. They keep out of a lit lamp's light
// Solved, each is a key in his save (main.js 'solved'). After a rest what is not solved is as it was: the lamp up, and out.
import { EMPTY, ROCK, SLUICE, room, mark } from '../rooms.js';
import { three, pix, mesh, INK } from './rootspuzzles.js';

// where each is, in its room's own tiles (0 is the left column, and the bottom row)
// MARK. wall: the shaft's east wall begins here; rows: where each mark's bar is, from the top (the first is under the sill of the way to the Hoistman, which is in this same wall at rows 36 to 41); miss: the one the plate is in the place of
export const MARK = { room: 'drop', wall: 32, rows: [34, 28, 22, 16], miss: 1, floor: 26, h: 6, in: [33, 37], chest: 36, turn: 0.55 };
// LAMP. cleat, mast, x: columns; up, lo: the rows the lamp hangs at; reach: how far its light goes (units); slow: how long it is on its way
//   ledge: out of the east wall, its top row; mouth: the way through the wall; crowd: where they stand; cave: the cleft
export const LAMP = { room: 'camp', cleft: 'cleft', w: 40, h: 23, cleat: 38, mast: 57, x: 55, head: 18, up: 16, lo: 7, reach: 11.8, slow: 2.4, floor: 4, ledge: [70, 77, 14], mouth: [78, 79], dh: 6, crowd: [75.4, 76.5, 77.9, 78.8, 79.8], cave: [5, 19, 12], chest: 17 };
export const KEYS = ['mark', 'camplamp'];

function cleftAt(x, y){ const D = LAMP, f = D.ledge[2] + 1;
  if (x < 4) return y >= f && y < f + D.dh ? EMPTY : ROCK;
  if (x > D.cave[1] || y > 20) return ROCK;
  if (x < 7) return y >= f ? EMPTY : ROCK;
  return y >= D.cave[2] && !(x > 17 && y > 18) && !(x === D.cave[1] && y > 16) ? EMPTY : ROCK; }
function cleft(){ const D = LAMP, r = room(1, 1); r.title = 'THE CLEFT'; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) r.tiles[y][x] = cleftAt(x, y); mark(r, 'chest', D.chest, D.cave[2], { holds: 'shards', within: 'camplamp' }); mark(r, 'glamp', 11, 19); mark(r, 'urn', 9, D.cave[2]); return r; }

const tools = X => ({
  fill: (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); },
  put: (R, type, x, y, more = {}) => { X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more }); },
});
const gate = (t, R, x, y, w, h, key) => { t.fill(R, x, y, x + w - 1, y + h - 1, SLUICE); t.put(R, 'gate', x, y, { w, h, key, puzzle: true }); };
// the Great Shaft: in the drop's east wall, at the third stage up
export const shaft = { build(X){ const dr = X.roomOf('drop'), D = MARK, t = tools(X); if (!dr) return;
  for (const y of D.rows) t.fill(dr, D.wall, y - 2, D.wall + 5, y + 1, ROCK);   // (a clean face to cut in: the wear took bites out of it)
  t.fill(dr, D.in[0], D.floor, D.in[1], D.floor + D.h - 1, EMPTY); gate(t, dr, D.wall, D.floor, 1, D.h, 'mark');
  t.put(dr, 'chest', D.chest, D.floor, { holds: 'shards', within: 'mark' }); t.put(dr, 'guildplate', D.wall - 1, D.floor, { key: 'mark' });
} };
// the Hollow: the east end of the camp, and the rock behind it
export const hollow = { build(X){ const ca = X.roomOf('camp'), D = LAMP, t = tools(X); if (!ca) return;
  const R = X.addRoom((ca.tx1 - X.X0) / 40, (ca.ty0 - X.Y0) / 23, cleft); for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) X.set(R.tx0 + x, R.ty0 + y, cleftAt(x, y));
  const [l0, l1, ly] = D.ledge; t.fill(ca, l0, ly, l1, ly, ROCK); t.fill(ca, l0 + 3, ly - 1, l1, ly - 1, ROCK); t.fill(ca, l1 - 1, ly - 2, l1, ly - 2, ROCK); t.fill(ca, l0, ly + 1, l1, ly + D.dh, EMPTY);
  gate(t, ca, D.mouth[0], ly + 1, 2, D.dh, 'camplamp');
  // the two small lamps at this end: one is gone, for the great one; the other hangs under the plank, out of the way of the ledge
  for (let k = X.marks.length - 1; k >= 0; k--){ const m = X.marks[k]; if (m.type === 'glamp' && m.y === ca.ty0 + 12){ if (m.x === ca.tx0 + 56) X.marks.splice(k, 1); else if (m.x === ca.tx0 + 72){ m.x = ca.tx0 + 64; m.y = ca.ty0 + 10; } } }
  t.put(ca, 'greatlamp', D.x, D.floor, { key: 'camplamp' }); t.put(ca, 'cleat', D.cleat, D.floor, { key: 'camplamp' });
} };

// ---- what is in them, painted
const WOOD = '#b86f50', LITE = '#d77643', DARK = '#743f39', HOT = '#feae34', IRON = '#5a6988', PALE = '#8b9bb4', WHITE = '#c0cbdc';
let TEX = null;
const PW = 48, PH = 52;   // the plate
const lampPic = (T3, on) => pix(T3, 22, 32, f => { f(INK, 9, 0, 4, 5); f(PALE, 10, 1, 2, 3); f(INK, 4, 4, 14, 4); f(on ? HOT : IRON, 5, 5, 12, 2); f(INK, 1, 7, 20, 19); f(on ? '#fff2d0' : '#262b44', 3, 9, 16, 15); if (on){ f('#fee761', 6, 11, 10, 13); f('#ffffff', 9, 13, 4, 9); } else { f('#3a4466', 4, 10, 2, 11); f('#3a4466', 7, 10, 1, 7); f(INK, 10, 20, 2, 4); }
  for (const x of [1, 10, 19]) f(INK, x, 8, 2, 17); f(on ? HOT : IRON, 1, 8, 1, 17); f(INK, 0, 25, 22, 5); f(on ? HOT : IRON, 1, 26, 20, 2); f(PALE, 1, 26, 20, 1); f(INK, 6, 29, 10, 3); f(IRON, 7, 29, 8, 2); });
const texes = T3 => TEX || (TEX = {
  // a mark cut in the wall: a long bar in from the edge, and under it a stroke for each
  marks: MARK.rows.map((_, n) => pix(T3, 40, 26, f => { const c = (x, y, w, h) => { f(INK, x, y + 1, w + 1, h); f(WHITE, x, y, w, h); f('#ffffff', x, y, w, 1); }; c(0, 1, 36, 3); c(33, 1, 3, 7); for (let k = 0; k <= n; k++) c(2 + k * 6, 9, 3, 13); })),
  plate: pix(T3, PW, PH, f => { f(INK, 0, 2, PW, PH - 4); f(INK, 2, 0, PW - 4, PH); f(IRON, 2, 2, PW - 4, PH - 4); f(PALE, 3, 2, PW - 6, 2); f(PALE, 2, 3, 2, PH - 8); f('#3a4466', PW - 4, 4, 2, PH - 7); f('#3a4466', 4, PH - 4, PW - 7, 2);
    for (const [x, y] of [[6, 6], [PW - 9, 6], [6, PH - 10], [PW - 9, PH - 10]]){ f(INK, x, y, 4, 4); f(WHITE, x + 1, y + 1, 2, 2); }
    // the guild's sign, beaten into it: a pick over a lamp
    f(INK, 14, 16, 20, 3); f(HOT, 15, 16, 18, 2); f(INK, 12, 18, 4, 3); f(HOT, 13, 18, 2, 2); f(INK, 32, 18, 4, 3); f(HOT, 33, 18, 2, 2); f(INK, 22, 14, 4, 13); f(HOT, 23, 15, 2, 11); f(INK, 18, 27, 12, 13); f(HOT, 19, 28, 10, 11); f(INK, 21, 30, 6, 7); f('#fee761', 22, 31, 4, 5);
    for (const [x, y, h] of [[9, 24, 7], [38, 30, 6], [12, 40, 3], [36, 12, 4]]) f(DARK, x, y, 2, h); }),
  peg: pix(T3, 8, 8, f => { f(INK, 1, 0, 6, 8); f(INK, 0, 1, 8, 6); f(PALE, 1, 1, 6, 6); f(WHITE, 2, 1, 3, 2); f(IRON, 3, 4, 4, 3); }),
  stores: pix(T3, 26, 22, f => { f(INK, 0, 8, 15, 14); f(WOOD, 1, 9, 13, 12); f(LITE, 1, 9, 13, 3); f(DARK, 1, 15, 13, 1); f(DARK, 7, 9, 1, 12); f(INK, 2, 0, 11, 9); f(WOOD, 3, 1, 9, 7); f(LITE, 3, 1, 9, 2); f(INK, 15, 12, 11, 10); f('#e4a672', 16, 13, 9, 8); f('#ead4aa', 16, 13, 4, 6); f(INK, 18, 10, 5, 3); f(DARK, 19, 11, 3, 1); }),
  dark: lampPic(T3, false), lit: lampPic(T3, true),
  hood: pix(T3, 34, 16, f => { for (let k = 0; k < 12; k++){ const w = 8 + Math.round(26 * Math.sqrt(k / 11)); f(INK, 17 - w / 2, k + 2, w, 2); f(k < 2 ? PALE : IRON, 18 - w / 2, k + 2, w - 2, 1); f(PALE, 19 - w / 2, k + 2, 3, 1); } f(INK, 0, 13, 34, 3); f(PALE, 1, 14, 32, 1); f(INK, 14, 0, 6, 3); f(PALE, 15, 1, 4, 1); }),
  mast: pix(T3, 10, 8, f => { f(INK, 0, 0, 10, 8); f(WOOD, 1, 0, 8, 8); f(LITE, 1, 0, 3, 8); f(DARK, 7, 0, 2, 8); f(DARK, 5, 2, 1, 4); }),
  shoe: pix(T3, 30, 14, f => { f(INK, 0, 8, 30, 6); f(WOOD, 1, 9, 28, 4); f(LITE, 1, 9, 28, 1); for (let k = 0; k < 8; k++){ f(INK, 2 + k, 7 - k, 4, 3); f(WOOD, 3 + k, 7 - k, 2, 2); f(INK, 24 - k, 7 - k, 4, 3); f(DARK, 25 - k, 7 - k, 2, 2); } }),
  arm: pix(T3, 40, 9, f => { f(INK, 0, 0, 40, 7); f(WOOD, 1, 1, 38, 5); f(LITE, 1, 1, 38, 2); f(DARK, 1, 5, 38, 1); f(INK, 30, 0, 10, 9); f(IRON, 31, 1, 8, 7); f(PALE, 31, 1, 8, 1); }),
  wheel: pix(T3, 11, 11, f => { for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++){ const d = Math.hypot(x - 5, y - 5); if (d < 5.6) f(d > 4.4 ? INK : d > 2.9 ? PALE : d > 1.6 ? IRON : INK, x, y); } }),
  cord: pix(T3, 4, 8, f => { f(INK, 0, 0, 4, 8); f('#e4a672', 1, 0, 2, 8); f(DARK, 1, 2, 2, 1); f(DARK, 1, 6, 2, 1); }),
  // the rope down to the cleat, drawn a pixel at a time so that it is as crisp as the rest
  rope: pix(T3, (LAMP.x - LAMP.cleat) * 8 + 4, (LAMP.head - LAMP.floor) * 8 - 18, f => { const W = (LAMP.x - LAMP.cleat) * 8, H = (LAMP.head - LAMP.floor) * 8 - 22; for (const [o, c, h] of [[0, INK, 4], [1, '#e4a672', 2]]) for (let x = 0; x < W; x++){ const u = x / W, y = Math.round(H * (1 - u) + Math.sin(u * Math.PI) * 5); f(o && (x % 9) < 2 ? DARK : c, x, y + o, 1, h); } }),
  // the post and its cleat: the rope is made fast across the two horns of it
  cleat: [0, 1].map(k => pix(T3, 26, 34, f => { f(INK, 7, 4, 12, 30); f(WOOD, 8, 5, 10, 28); f(LITE, 8, 5, 3, 28); f(DARK, 16, 5, 2, 28); f(INK, 6, 2, 14, 5); f(WOOD, 7, 3, 12, 3); f(INK, 2, 29, 22, 5); f(DARK, 3, 30, 20, 3); f(INK, 1, 11, 24, 7); f(PALE, 2, 12, 22, 4); f(WHITE, 2, 12, 22, 1); f(INK, 0, 9, 5, 5); f(PALE, 1, 10, 3, 4); f(INK, 21, 9, 5, 5); f(PALE, 22, 10, 3, 4);
    f('#e4a672', 9, 10, 8, 9); for (const y of [11, 13, 15, 17]) f(DARK, 9, y, 8, 1); f(INK, 8, 9, 1, 11); f(INK, 17, 9, 1, 11); if (!k){ f(INK, 9, 21, 8, 8); f('#e4a672', 10, 22, 6, 6); f(INK, 12, 23, 2, 4); } })),
  ghost: pix(T3, 14, 38, f => { f('#bfe8ff', 4, 0, 6, 6); f('#bfe8ff', 3, 6, 8, 14); f('#bfe8ff', 2, 9, 2, 10); f('#bfe8ff', 10, 9, 2, 10); f('#bfe8ff', 3, 20, 3, 16); f('#bfe8ff', 8, 20, 3, 16); f('#ffffff', 5, 1, 4, 3); f('#9fd0ff', 3, 34, 3, 3); f('#9fd0ff', 8, 34, 3, 3); }),
  halo: pix(T3, 48, 48, f => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++){ const d = Math.hypot(x - 23.5, y - 23.5) / 24; if (d < 1 && [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16 < (1 - d) * (1 - d) * 1.5) f('#ffffff', x, y); } }),
});
const place = (S, T3, tex, w, h, x, y, z, lit, more) => { const m = mesh(T3, tex, w, h, lit); if (more) Object.assign(m.material, more); m.position.set(x, y, z); S.add(m); return m; };
const struck = { guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } };
export const enemies = {
  guildplate: { ai: 'guildplate', own: true, prop: true, noAim: true, hp: 99, w: 0.8, h: 2.8, color: 0x8b9bb4, fly: false, ...struck },
  cleat: { ai: 'cleat', own: true, prop: true, noAim: true, hp: 99, w: 0.9, h: 2.0, color: 0xb86f50, fly: false, ...struck },
  greatlamp: { ai: 'greatlamp', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0xfeae34, fly: false, word: 'Caught by the Echoes' },
};
export const ai = {
  // the plate, and the marks it hangs among. The cold coming up the shaft stirs it a little on its peg
  guildplate(e, P, dt, c){
    const D = MARK, T = c.T, R = c.RULE, key = e.mk.key, ox = e.mk.x - D.wall + 1, oy = e.mk.y - D.floor, kept = R.gates.has(key), x0 = (ox + D.wall) * T, y0 = (oy + D.floor) * T; e.st = 'idle'; e.x = x0 + 0.2; e.cool = Math.max(0, (e.cool || 0) - dt);
    if (e.struck){ e.struck = false; if (!kept && e.cool <= 0){ e.cool = 0.3; c.events.push({ type: 'deep', what: 'plate', at: { x: x0, y: y0 + 1.5 } }); c.events.push({ type: 'solved', key, at: { x: x0, y: y0 + 1.5 } }); } }
    e.noHit = kept; const was = e.up == null ? (kept ? 1 : 0) : e.up; e.up = Math.max(0, Math.min(1, was + (kept ? dt / D.turn : -dt * 9))); if (kept && was < 1 && e.up >= 1) e.sw = 1; e.sw = Math.max(0, (e.sw || 0) - dt * 0.7);
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene; D.rows.forEach((y, n) => { if (n !== D.miss) place(S, T3, X.marks[n], 40, 26, x0 + 20 / 16 + 0.04, (oy + y + 0.5) * T - 3 / 16, 0.0126, c.lit); });   // (three pixels down: the first one's bar would lie along the sill over it)
      const g = e.g = new T3.Group(), m = mesh(T3, X.plate, PW, PH, c.lit); m.position.set(0, -PH / 32 + 0.25, 0); g.add(m); g.position.set(x0 + 1.5, y0 + D.h * T - 0.05, 0.0528); S.add(g); place(S, T3, X.peg, 8, 8, x0 + 1.5, y0 + D.h * T - 0.05, 0.053, c.lit); place(S, T3, X.stores, 26, 22, x0 + 1.4, y0 + 22 / 32, 0.0125, c.lit); }
    const u = e.up * e.up * (3 - 2 * e.up); e.g.rotation.z = kept ? u * 2.5 + Math.sin(e.age * 9) * 0.22 * e.sw * e.sw : 0.012 + 0.02 * Math.sin(e.age * 1.7) * Math.sin(e.age * 0.6);   // (about its peg, up and over, and it hangs there)
  },
  // the cleat. Struck, it lets the rope run, or takes it up again: the lamp does the rest
  cleat(e, P, dt, c){
    const T = c.T, L = e.L || (e.L = c.E.list.find(q => q.type === 'greatlamp')), kept = c.RULE.gates.has(e.mk.key), x = (e.mk.x + 0.5) * T; e.st = 'idle'; e.x = x; e.cool = Math.max(0, (e.cool || 0) - dt); e.q = Math.max(0, (e.q || 0) - dt * 3);
    if (e.struck){ e.struck = false; if (e.cool <= 0){ e.cool = 0.35; e.q = 1; const run = L && !kept; if (run) L.down = !L.down; c.events.push({ type: 'deep', what: run ? (L.down ? 'lower' : 'haul') : 'knock', at: { x, y: e.y + 1.3 } }); } }
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3); e.g = [0, 1].map(k => place(c.E.scene, T3, X.cleat[k], 26, 34, x, e.y + 34 / 32, 0.0418, c.lit)); }
    e.g.forEach((m, k) => { m.visible = !!(L && L.down) === !!k; m.position.x = x + Math.sin(e.age * 60) * 0.04 * e.q; });
  },
  // the great lamp, its light, and those who keep out of it
  greatlamp(e, P, dt, c){
    const D = LAMP, T = c.T, R = c.RULE, key = e.mk.key, ox = e.mk.x - D.x, oy = e.mk.y - D.floor, at = (x, y) => [(ox + x) * T, (oy + y) * T], kept = R.gates.has(key); e.st = 'idle';
    if (kept){ e.lit = true; e.down = false; if (e.k == null) e.k = 0; }
    const was = e.k || 0; e.k = Math.max(0, Math.min(1, was + (e.down ? dt : -dt) / D.slow)); const s = e.k * e.k * (3 - 2 * e.k), lx = (ox + D.x + 0.5) * T, ly = (oy + D.up + (D.lo - D.up) * s) * T, say = (what, x, y) => c.events.push({ type: 'deep', what, at: { x, y } });
    if (was < 1 && e.k === 1) say('hung', lx, ly - 0.8); if (was > 0 && e.k === 0) say('home', lx, ly + 0.9);
    // lit from the lamp he carries, and only when it is down out of its hood
    if (!e.lit && e.k > 0.93 && Math.abs(P.x - lx) < 1.5 && P.y > (oy + D.floor) * T - 0.3 && P.y < ly + 1){ e.lit = true; say('light', lx, ly - 0.3); }
    // its light: every Echo keeps out of it (regions/vein.js lampsLit), and so do these
    R.great = e.lit ? [[lx, ly, D.reach]] : null; const [mx, my] = at(D.mouth[0], D.ledge[2] + 1), off = e.lit && Math.hypot(mx - lx, my + 1.2 - ly) < D.reach; e.gone = Math.max(0, Math.min(1, (e.gone == null ? (kept ? 1 : 0) : e.gone) + (off || kept ? dt / 0.9 : -dt / 0.9)));
    if (off && !kept && e.gone >= 1){ c.events.push({ type: 'solved', key, at: { x: mx + 0.5, y: my + 1.2 } }); }
    // too close to them: they have him, and he is put back
    const [cx] = at(D.crowd[0], 0); if (e.gone < 0.5 && P.x > cx - 0.55 && P.x < mx + 1 && P.y > my - 0.4 && P.y < my + D.dh * T && !c.isRollInv(P)) c.hurt(P, 1, mx + 1, e.d.word);
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene, px = (ox + D.mast + 0.5) * T, top = (oy + D.head) * T, fy = (oy + D.floor) * T; for (let y = fy + 0.25; y < top; y += 0.5) place(S, T3, X.mast, 10, 8, px, y, 0.0121, c.lit); place(S, T3, X.shoe, 30, 14, px, fy + 14 / 32, 0.0122, c.lit); const a = place(S, T3, X.arm, 40, 9, (px + lx) / 2, top, 0.0124, c.lit); a.scale.x = -1; place(S, T3, X.wheel, 11, 11, lx, top, 0.0127, c.lit);
      const rw = (D.x - D.cleat) * 8 + 4, rh = (D.head - D.floor) * 8 - 18; place(S, T3, X.rope, rw, rh, (ox + D.cleat + 0.5) * T + rw / 32, top - rh / 32 + 0.1, 0.0119, c.lit);
      e.cord = Array.from({ length: 13 }, () => place(S, T3, X.cord, 4, 8, lx, 0, 0.0123, c.lit)); e.g = [place(S, T3, X.dark, 22, 32, lx, 0, 0.0128, c.lit), place(S, T3, X.lit, 22, 32, lx, 0, 0.0128)]; place(S, T3, X.hood, 34, 16, lx, (oy + D.up) * T + 1.05, 0.013, c.lit);
      e.halo = place(S, T3, X.halo, 96, 96, lx, 0, 0.0118, null, { color: new T3.Color(0xffd9a0), blending: T3.AdditiveBlending, alphaTest: 0, depthWrite: false, opacity: 0 });
      e.who = D.crowd.map((x, n) => { const m = place(S, T3, X.ghost, 14, 38, 0, 0, 0.0445 + [4, 1, 3, 0, 2][n] * 0.0002, null, { alphaTest: 0, depthWrite: false, opacity: 0 }); m.scale.x = n % 3 === 1 ? 1 : -1; return m; }); }
    const sw = Math.sin(e.age * 1.3) * 0.02 * (0.3 + s) + Math.sin(e.age * 5) * 0.03 * (e.k > 0 && e.k < 1 ? 1 : 0); e.g[0].visible = !e.lit; e.g[1].visible = !!e.lit; for (const m of [...e.g, e.halo]) m.position.set(lx + sw, ly, m.position.z); e.halo.material.opacity = e.lit ? 0.34 + 0.04 * Math.sin(e.age * 5) : 0;
    e.cord.forEach((m, i) => { const y = ly + 1.1 + i * 0.5; m.visible = y < (oy + D.head) * T - 0.2; m.position.set(lx + sw * 0.6, y, 0.0123); });
    if (e.lit && c.E.R && c.E.R.glint) c.E.R.glint(lx, ly, 0xffd9a0, 1.5, D.reach * 1.15, 0);
    // packed in the mouth of it, a little restless; and out of the light, back into the rock
    const near = Math.max(0, Math.min(1, 1 - (mx - P.x - 1) / 7)); e.who.forEach((m, n) => { m.position.set((ox + D.crowd[n]) * T + Math.sin(e.age * (1.1 + n * 0.23) + n * 2) * 0.07 - near * 0.12 + e.gone * 1.6, my + 1.19 + [0, 0.12, 0, 0.06, 0.12][n] + 0.03 * Math.sin(e.age * 2 + n), m.position.z); m.material.opacity = ([0.62, 0.36, 0.55, 0.32, 0.45][n] + 0.09 * Math.sin(e.age * 1.7 + n * 1.9) + near * 0.12) * (1 - e.gone); });
  },
};
