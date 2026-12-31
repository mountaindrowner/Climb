// The Deep's puzzles, its upper three (phase 22, build 153; docs/phase22-sheet.md): one in the Workings, one in the Vein, one
// in the Flooded Levels. As the ones on the climb are (regions/rootspuzzles.js and the rest): worked out, not fought and not
// jumped, made of what the place does already, and nobody says how. Each is a room of its own, set in last of all.
//   which prop (off the props)      a slab of the roof hangs level on two timbers. Knock one out and it comes down at that end,
//                                   and leans. One way it is a way up into a stope; the other way it is a way up to nothing.
//                                   Another, smaller, came down long ago by the way in, and lies across the floor as they do
//   two plates (under the knot)     the guild's ore-door goes up while both its plates are down. They are too far apart for one
//                                   body. His Echo stands where he stood: so he stands on the first a while, then on the second
//   the flap (past the pockets)     two waters that rise and sink by turns, a wall between them, and a hole through the wall
//                                   under both, with a flap hung in it. The higher water holds it shut. When they are level it
//                                   stirs, and can be knocked up, and catches
// Solved, each is a key in his save (main.js 'solved'). After a rest what is not solved is as it was: the slab propped, the
// door down.
import { EMPTY, ROCK, LEDGE, SLUICE, room, mark } from '../rooms.js';
import { three, pix, mesh, INK, hash } from './rootspuzzles.js';

// where each is, in its room's own tiles (0 is the left column, and the bottom row)
// PROPS. x0, len, thick: the slab, and how thick; inset: how far in from its ends its props stand; hb: what they hold it up at.
//   low, pocket, rib: how high the roof is over it, by columns: a hollow it came out of, a rib that comes down to it, and the
//   chimney that goes up at its right end to the stope (sill: where that starts; top: its floor)
export const PROPS = { room: 'propstope', w: 80, h: 46, floor: 2, door: 6, hits: 2, warn: 0.75, fall: 0.6, x0: 27, len: 26, thick: 2, inset: 2, hb: 15, lip: [22, 14], hall: 23, pocket: [23, 35, 25], rib: [36, 42, 18], shaft: [43, 57, 36], sill: 58, top: 26, crown: 33, end: 73, chest: 69,
  old: { x0: 6, len: 12, thick: 1, inset: 2, hb: 5 } };
export const PLATES = { room: 'orehouse', w: 40, h: 23, floor: 2, roof: 9, a: [27, 29], b: [12, 14], door: 8, dw: 2, dh: 6, in: [2, 7], chest: 3, up: 12, over: 18, hole: [33, 37], step: [36, 37, 6], shaft: [22, 27], plank: 17, rise: 1.0, sink: 2.4 };   // a, b: the two plates' columns. up: the upper gallery's floor; hole: down out of it; shaft: up out of it, to the knot. rise: how long both must be down before the door is up
export const FLAP = { room: 'flapwater', w: 40, h: 23, land: 12, a: [8, 19], b: [23, 31], wall: [20, 22], bed: 1, arch: 7, lo: 8, hi: 12, roof: 20, gx: 21, chest: 36, period: 13, level: 0.17, beam: 17.5 };   // a, b: the two waters. lo, hi: the rows their tops go between. level: how near the same they must be (of the whole of it)
export const KEYS = ['slab', 'plates', 'flap'];

// ---- a slab on two props, as geometry: rows and columns. Which end is down: -1 its left, 1 its right, 0 neither; 2 both
const LEANS = new Map();
export function slabAt(D, floor, down, k = 1){   // k: how far it has come down, 0 to 1
  const L = D.len, i = D.inset, arm = L - i, max = Math.asin(Math.min(0.9, (D.hb - floor) / arm)), id = `${D.x0},${floor},${down},${k}`; if (LEANS.has(id)) return LEANS.get(id);
  let cx, cy, th; const mid = D.x0 + L / 2;
  if (down === 0){ cx = mid; cy = D.hb + D.thick; th = 0; }
  else if (down === 2){ cx = mid; cy = floor + D.thick; th = 0; }
  else { th = -down * max * k; const px = down < 0 ? D.x0 + L - i : D.x0 + i, u = down < 0 ? -(L / 2 - i) : L / 2 - i; cx = px + u * Math.cos(th) - D.thick * Math.sin(th); cy = D.hb + u * Math.sin(th) + D.thick * Math.cos(th); }
  // its top, to walk on: from its high end down to where the line of it meets the floor (what broke off it lies there, and fills the last of the way)
  const half = L / 2 * Math.cos(th), t = Math.tan(th), hi = cx + (t >= 0 ? 1 : -1) * half, hy = cy + Math.abs(t) * half, foot = t ? hi - (hy - floor) / t : hi - (t >= 0 ? 1 : -1) * 2 * half;
  const S = { cx, cy, th, tilt: t, hi, hy, foot: k === 1 ? foot : hi - 2 * half * Math.sign(t || 1), max }; S.mx = (S.hi + S.foot) / 2; S.w = Math.abs(S.hi - S.foot); S.my = hy - Math.abs(t) * S.w / 2; if (k === 0 || k === 1) LEANS.set(id, S); return S; }

function propAt(x, y){ const D = PROPS;
  if (y < D.floor || y >= D.h - 1) return ROCK;
  if (x < 2) return y < D.floor + D.door ? EMPTY : ROCK;
  if (x <= D.lip[0]) return y < D.lip[1] - (hash(x >> 1, 3) < 0.3 ? 1 : 0) && !(x < 5 && y > 10) ? EMPTY : ROCK;
  if (x <= D.pocket[1]) return y < D.pocket[2] - (x < 25 || x > 33 ? 2 : 0) - (hash(x >> 1, 5) < 0.35 ? 1 : 0) ? EMPTY : ROCK;
  if (x <= D.rib[1]) return y < D.rib[2] + (x > 38 ? 1 : 0) ? EMPTY : ROCK;
  if (x <= D.shaft[1]) return y < D.shaft[2] - (x < 45 ? 3 : 0) - (hash(x >> 1, 7) < 0.4 ? 1 : 0) ? EMPTY : ROCK;
  if (x <= D.end) return y >= D.top && y < D.crown - (hash(x >> 1, 9) < 0.35 ? 1 : 0) - (x > D.end - 2 ? 1 : 0) ? EMPTY : ROCK;
  return ROCK; }
function plateAt(x, y){ const D = PLATES;
  if (x < 2 || x > 37 || y < D.floor) return ROCK;
  if (y < D.roof){ if (x <= D.in[1]) return y < D.floor + D.dh + 1 ? EMPTY : ROCK; if (x < D.door + D.dw) return y < D.floor + D.dh ? EMPTY : ROCK; if (x >= D.step[0] && y < D.step[2]) return ROCK; return EMPTY; }
  if (y < D.up){ if (x >= D.hole[0] && x <= D.hole[1]) return EMPTY; return x >= 14 && x <= 23 && y === D.roof ? EMPTY : ROCK; }
  if (x < D.shaft[0] + 2 && y <= D.plank) return ROCK;   // (a stone in the foot of the shaft, to go up from)
  if (y < D.over) return !(x > 35 && y > D.over - 2) ? EMPTY : ROCK;
  return x >= D.shaft[0] && x <= D.shaft[1] ? EMPTY : ROCK; }
function flapAt(x, y){ const D = FLAP;
  if (y >= D.roof - (x > 34 || x < 5 ? 1 : 0) || y < D.bed) return ROCK;
  if (x >= D.wall[0] && x <= D.wall[1]) return y < D.bed + D.arch ? EMPTY : ROCK;
  if (x < D.a[0]) return y >= D.land && (x > 1 || y < D.land + 6) ? EMPTY : ROCK;
  if (x > D.b[1]) return y >= D.land && x < 38 ? EMPTY : ROCK;
  if ((x === D.a[0] || x === D.b[1]) && y < 5) return ROCK;
  return EMPTY; }
const cutAll = (D, at, set) => { for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) set(x, y, at(x, y)); };
const cut = (D, at, title) => { const r = { w: D.w, h: D.h, marks: [], tiles: Array.from({ length: D.h }, () => new Array(D.w).fill(ROCK)), title }; cutAll(D, at, (x, y, v) => { r.tiles[y][x] = v; }); return r; };
function propstope(){ const r = cut(PROPS, propAt, 'THE HANGING STOPE'), D = PROPS; mark(r, 'chest', D.chest, D.top, { holds: 'shards' }); mark(r, 'torch', 21, 8); mark(r, 'torch', D.end, D.top + 3); mark(r, 'crystal', 63, D.top); mark(r, 'urn', 24, D.floor); return r; }
function orehouse(){ const r = cut(PLATES, plateAt, 'THE ORE-HOUSE'), D = PLATES; mark(r, 'chest', D.chest, D.floor, { holds: 'shards', within: 'plates' }); mark(r, 'crystal', 6, D.floor); mark(r, 'crystal', 20, D.floor); mark(r, 'crystal', 30, D.up); mark(r, 'echo', 30, D.up); return r; }
function flapwater(){ const r = cut(FLAP, flapAt, 'THE TWO WATERS'), D = FLAP; mark(r, 'chest', D.chest, D.land, { holds: 'shards' }); mark(r, 'glamp', 4, 18); mark(r, 'glamp', 35, 18); mark(r, 'dlamp', 17, 6); mark(r, 'dlamp', 26, 6); mark(r, 'urn', 3, D.land); return r; }

const tools = X => ({
  fill: (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); },
  put: (R, type, x, y, more = {}) => { X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more }); },
  again: (R, D, at) => cutAll(D, at, (x, y, v) => X.set(R.tx0 + x, R.ty0 + y, v)),   // (as it was cut, and worn by nothing: a slab has to lie in it)
});
const gate = (t, R, x, y, w, h, key) => { t.fill(R, x, y, x + w - 1, y + h - 1, SLUICE); t.put(R, 'gate', x, y, { w, h, key, puzzle: true }); };
// the Workings: past the east end of the props
export const workings = { build(X){ const pr = X.roomOf('props'), D = PROPS, t = tools(X); if (!pr) return;
  const R = X.addRoom((pr.tx1 - X.X0) / 40, (pr.ty0 - X.Y0) / 23, propstope); t.again(R, D, propAt);
  t.fill(pr, 74, 2, 79, 1 + D.door, EMPTY); t.fill(pr, 74, 0, 79, 1, ROCK); t.fill(pr, 78, 2 + D.door, 79, 3 + D.door, ROCK);
  const S = slabAt(D, D.floor, -1), O = slabAt(D.old, D.floor, -1);
  t.put(R, 'mover', S.mx - 0.5, S.my, { kind: 'free', w: S.w, key: 'slab', look: 'own', out: true, sl: true, tilt: S.tilt });
  t.put(R, 'mover', O.mx - 0.5, O.my, { kind: 'still', w: O.w, look: 'own', sl: true, tilt: O.tilt });
  for (const [n, x] of [[-1, D.x0 + D.inset], [1, D.x0 + D.len - D.inset]]) t.put(R, 'slabprop', x, D.floor, { n, key: 'slab' });
  t.put(R, 'roofslab', D.x0 + D.len / 2, D.floor, { key: 'slab' });
} };
// the Vein: in the rock under the knot, down through the floor of its lowest gallery
export const vein = { build(X){ const kn = X.roomOf('knot'), D = PLATES, t = tools(X); if (!kn) return;
  const R = X.addRoom((kn.tx0 - X.X0) / 40, (kn.ty0 - X.Y0) / 23 - 1, orehouse); t.again(R, D, plateAt);
  for (const m of X.marks) if (m.type === 'crystal' && m.x === kn.tx0 + 24 && m.y === kn.ty0 + 2) m.x = kn.tx0 + 19;
  t.fill(kn, D.shaft[0], 0, D.shaft[1], 0, EMPTY); t.fill(kn, D.shaft[0], 1, D.shaft[1], 1, LEDGE);
  gate(t, R, D.door, D.floor, D.dw, D.dh, 'plates'); t.put(R, 'oredoor', D.door + D.dw + 1, D.floor, { key: 'plates' });
} };
// the Flooded Levels: past the last of the pockets, over the top of its water
export const flooded = { right: 1, build(X){ const po = X.roomOf('pockets'), D = FLAP, t = tools(X); if (!po) return;
  for (let y = 0; y < X.H; y++) for (let x = po.tx1; x < X.W; x++) X.set(x, y, ROCK);
  const R = X.addRoom((po.tx1 - X.X0) / 40, (po.ty0 - X.Y0) / 23, flapwater); t.again(R, D, flapAt);
  t.fill(po, 78, D.land, 79, D.land + 5, EMPTY);
  t.put(R, 'water', D.a[0], D.bed, { w: D.a[1] - D.a[0] + 1, h: D.hi - D.bed, up: D.lo - D.bed, key: 'swayA' }); t.put(R, 'water', D.b[0], D.bed, { w: D.b[1] - D.b[0] + 1, h: D.hi - D.bed, up: D.lo - D.bed, key: 'swayB' });
  t.put(R, 'water', D.wall[0], D.bed, { w: 3, h: D.arch, deep: true });
  gate(t, R, D.gx, D.bed, 1, D.arch, 'flap'); t.put(R, 'flap', D.gx - 1, D.bed + 1, { key: 'flap' });
} };

// ---- what is in them, painted
const WOOD = '#b86f50', LITE = '#d77643', DARK = '#743f39', HOT = '#feae34', IRON = '#5a6988', PALE = '#8b9bb4';
let TEX = null;
const slabPic = (T3, L, th) => pix(T3, L * 8, th * 8 + 4, (f, no) => { const W = L * 8, H = th * 8; f(INK, 0, 0, W, H); f('#3a4466', 1, 1, W - 2, H - 2);
  for (let x = 1; x < W - 1; x++){ const h = hash(x >> 2, 1), a = 1 + Math.round(h * 1.4); f('#8b9bb4', x, 1, 1, 1); f('#5a6988', x, 2, 1, a); }
  for (let k = 0; k < L * th * 0.8; k++){ const x = 2 + Math.floor(hash(k, 11) * (W - 9)), y = 3 + Math.floor(hash(k, 13) * (H - 6)), w = 2 + Math.floor(hash(k, 17) * 5); f('#5a6988', x, y, w, 1); f('#262b44', x + 1, y + 1, w, 1); }
  for (let x = 6; x < W - 8; x += 13 + Math.floor(hash(x, 5) * 19)){ let q = x; for (let y = 2; y < H; y++){ f(INK, q, y, 1, 1); q += hash(x, y) < 0.35 ? 1 : hash(x, y) > 0.72 ? -1 : 0; } }
  for (let x = 1; x < W - 1; x++){ const h = hash(x >> 1, 23), d = h < 0.35 ? 3 : h < 0.7 ? 1 : 0; if (d){ f(INK, x, H - 1, 1, d + 1); f('#262b44', x, H - 2, 1, d); } else f('#262b44', x, H - 2, 1, 1); }
  no(0, 0, 2, 1); no(W - 1, 0, 1, 2); no(0, H - 2, 1, 6); no(W - 2, H - 1, 2, 5); });
const texes = T3 => TEX || (TEX = {
  slab: slabPic(T3, PROPS.len, PROPS.thick), old: slabPic(T3, PROPS.old.len, PROPS.old.thick),
  // a timber: its trunk, in runs of a tile; the head-board under the roof; the foot, in its shoe; where it has begun to go; and what is left of it
  trunk: pix(T3, 12, 8, f => { f(INK, 0, 0, 12, 8); f(WOOD, 1, 0, 10, 8); f(LITE, 1, 0, 3, 8); f(DARK, 9, 0, 2, 8); f(DARK, 5, 1, 1, 4); f(DARK, 7, 4, 1, 4); f(HOT, 2, 2, 1, 3); }),
  head: pix(T3, 30, 7, f => { f(INK, 0, 0, 30, 7); f(WOOD, 1, 1, 28, 5); f(LITE, 1, 1, 28, 2); f(DARK, 1, 5, 28, 1); for (const x of [6, 14, 22]) f(DARK, x, 2, 4, 1); f(PALE, 3, 3, 1, 1); f(PALE, 26, 3, 1, 1); }),
  foot: pix(T3, 22, 12, f => { f(INK, 4, 0, 14, 12); f(WOOD, 5, 0, 12, 12); f(LITE, 5, 0, 3, 12); f(INK, 1, 5, 20, 7); f(IRON, 2, 6, 18, 5); f(PALE, 2, 6, 18, 1); f('#c0cbdc', 4, 8, 1, 1); f('#c0cbdc', 17, 8, 1, 1); }),
  crack: pix(T3, 12, 14, f => { for (const [x, y, w] of [[1, 3, 4], [4, 4, 3], [6, 5, 5], [2, 8, 3], [4, 7, 4], [7, 6, 2], [8, 9, 3], [5, 10, 4]]) f(INK, x, y, w, 1); f(HOT, 3, 5, 2, 1); f(HOT, 6, 8, 2, 1); f(HOT, 9, 6, 1, 2); }),
  stump: pix(T3, 22, 18, f => { f(INK, 4, 6, 14, 12); for (const [x, h] of [[4, 4], [6, 6], [8, 3], [10, 5], [12, 2], [14, 5], [16, 3]]){ f(INK, x, 6 - h, 2, h + 2); f(HOT, x, 7 - h, 1, h + 1); } f(WOOD, 5, 7, 12, 11); f(LITE, 5, 7, 3, 11); f(INK, 1, 11, 20, 7); f(IRON, 2, 12, 18, 5); f(PALE, 2, 12, 18, 1); f('#c0cbdc', 4, 14, 1, 1); f('#c0cbdc', 17, 14, 1, 1); }),
  log: pix(T3, 58, 11, f => { f(INK, 2, 0, 54, 11); f(WOOD, 3, 1, 52, 9); f(LITE, 3, 1, 52, 3); f(DARK, 3, 8, 52, 2); for (const x of [9, 21, 34, 44]) f(DARK, x, 4, 7, 1); f(INK, 0, 3, 4, 6); f(HOT, 1, 4, 3, 2); f(HOT, 1, 7, 2, 1); f(INK, 54, 2, 4, 5); f(HOT, 54, 3, 3, 1); f(HOT, 54, 5, 2, 1); }),
  rubble: pix(T3, 40, 15, f => { for (const [x, y, w, h] of [[0, 11, 7, 4], [5, 9, 9, 6], [12, 6, 10, 9], [20, 3, 11, 12], [29, 0, 11, 15], [16, 10, 8, 5]]){ f(INK, x, y, w, h); f('#3a4466', x + 1, y + 1, w - 2, h - 2); f('#8b9bb4', x + 1, y + 1, w - 3, 1); f('#5a6988', x + 1, y + 2, Math.max(1, w - 5), 1); } }),
  // a plate in the floor, up and down; the two lamps over the door, dark and lit; the ore-door
  plate: pix(T3, 24, 7, f => { f(INK, 0, 2, 24, 5); f(IRON, 1, 3, 22, 3); f(INK, 2, 0, 20, 5); f(PALE, 3, 1, 18, 3); f('#c0cbdc', 3, 1, 18, 1); for (const x of [5, 9, 13, 17]) f(IRON, x, 3, 2, 1); }),
  plateon: pix(T3, 24, 7, f => { f(INK, 0, 2, 24, 5); f(IRON, 1, 3, 22, 3); f(INK, 2, 3, 20, 3); f(HOT, 3, 4, 18, 1); }),
  eye: pix(T3, 9, 9, f => { f(INK, 1, 0, 7, 9); f(INK, 0, 1, 9, 7); f(IRON, 1, 1, 7, 7); f(INK, 2, 2, 5, 5); f('#3a4466', 3, 3, 3, 3); }),
  eyeon: pix(T3, 9, 9, f => { f(INK, 1, 0, 7, 9); f(INK, 0, 1, 9, 7); f(IRON, 1, 1, 7, 7); f(INK, 2, 2, 5, 5); f(HOT, 3, 3, 3, 3); f('#ffffff', 3, 3, 1, 1); }),
  rod: pix(T3, 8, 3, f => { f(INK, 0, 0, 8, 3); f(IRON, 0, 1, 8, 1); f(PALE, 1, 1, 2, 1); }),
  oredoor: pix(T3, PLATES.dw * 8, PLATES.dh * 8, f => { const W = PLATES.dw * 8, H = PLATES.dh * 8; f(INK, 0, 0, W, H); for (let x = 1; x < W - 1; x += 7){ f(WOOD, x, 1, 6, H - 2); f(LITE, x, 1, 2, H - 2); f(DARK, x + 5, 1, 1, H - 2); f(DARK, x + 3, 7, 1, 9); f(DARK, x + 2, 28, 1, 8); } for (const y of [4, 21, H - 10]){ f(INK, 0, y - 1, W, 7); f(IRON, 1, y, W - 2, 5); f(PALE, 1, y, W - 2, 1); for (const x of [2, W - 4]) f('#c0cbdc', x, y + 2, 2, 1); } }),
  // the flap: planks in an iron frame, hung by its top; the hook that catches it; a tide-mark; the beam, a rod of it, a float
  flap: pix(T3, 10, FLAP.arch * 8, f => { const H = FLAP.arch * 8; f(INK, 0, 0, 10, H); f(WOOD, 2, 2, 6, H - 4); f(LITE, 2, 2, 2, H - 4); for (let y = 8; y < H - 4; y += 8) f(DARK, 2, y, 6, 1); f(IRON, 1, 1, 8, 4); f(PALE, 1, 1, 8, 1); f(IRON, 1, H - 5, 8, 4); f(PALE, 1, H - 5, 8, 1); f(PALE, 1, 5, 1, H - 10); f(HOT, 4, H - 4, 2, 2); f(INK, 3, H / 2 - 3, 4, 6); f('#63c74d', 6, 12, 2, 3); f('#63c74d', 2, 30, 1, 4); }),
  hinge: pix(T3, 14, 8, f => { f(INK, 0, 0, 14, 8); f(IRON, 1, 1, 12, 6); f(PALE, 1, 1, 12, 1); f(INK, 5, 2, 4, 4); f('#c0cbdc', 6, 3, 2, 2); }),
  hook: pix(T3, 9, 10, f => { f(INK, 0, 0, 4, 9); f(PALE, 1, 0, 2, 8); f(INK, 2, 6, 7, 4); f(PALE, 2, 7, 6, 2); f(INK, 6, 3, 3, 5); f(PALE, 7, 4, 1, 4); }),
  mark: pix(T3, 16, 9, f => { f(INK, 0, 2, 16, 5); f('#ead4aa', 1, 3, 14, 3); f('#ffffff', 1, 3, 14, 1); f(INK, 6, 0, 4, 9); f('#e43b44', 7, 1, 2, 7); }),
  beam: pix(T3, 8, 10, f => { f(INK, 0, 0, 8, 10); f(WOOD, 0, 1, 8, 8); f(LITE, 0, 1, 8, 3); f(DARK, 0, 7, 8, 2); f(DARK, 2, 5, 4, 1); }),
  boss: pix(T3, 20, 20, f => { for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++){ const d = Math.hypot(x - 9.5, y - 9.5); if (d < 10) f(d > 8.6 ? INK : d > 6 ? PALE : d > 5 ? INK : d > 2.4 ? IRON : INK, x, y); } }),
  cord: pix(T3, 4, 8, f => { f(INK, 0, 0, 4, 8); f('#e4a672', 1, 0, 2, 8); f(DARK, 1, 2, 2, 1); f(DARK, 1, 6, 2, 1); }),
  float: pix(T3, 34, 20, f => { f(INK, 14, 0, 6, 5); f(PALE, 15, 1, 4, 3); f(INK, 3, 3, 28, 17); f(INK, 0, 6, 34, 11); f(WOOD, 4, 4, 26, 15); f(WOOD, 1, 7, 32, 9); f(LITE, 4, 4, 26, 4); f(DARK, 4, 15, 26, 4); for (const x of [7, 24]){ f(INK, x, 3, 4, 17); f(IRON, x + 1, 4, 2, 15); f(PALE, x + 1, 4, 1, 15); } }),
});
const place = (S, T3, tex, w, h, x, y, z, lit) => { const m = mesh(T3, tex, w, h, lit); m.position.set(x, y, z); S.add(m); return m; };
const raise = (m, x, y0, h, k) => { const q = Math.max(0.05, 1 - k); m.scale.y = q; const map = m.material.map; if (map && map.repeat && map.repeat.y !== q){ map.repeat.y = q; map.needsUpdate = true; } m.position.set(x, y0 + h - q * h / 2, 0.0125); };
const struck = { guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } };
export const enemies = {
  slabprop: { ai: 'slabprop', own: true, prop: true, noAim: true, hp: 99, w: 0.8, h: 3, color: 0xb86f50, fly: false, ...struck },
  roofslab: { ai: 'roofslab', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0x8b9bb4, fly: false, word: 'Under the roof' },
  oredoor: { ai: 'oredoor', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0x8b9bb4, fly: false },
  flap: { ai: 'flap', own: true, prop: true, noAim: true, hp: 99, w: 0.8, h: 2.2, color: 0xb86f50, fly: true, ...struck },
};
export const ai = {
  // a prop: one blow and it is cracked, and the roof over it says so; the second and it is out. (Not when it is all that holds up what he has solved)
  slabprop(e, P, dt, c){
    const D = PROPS, T = c.T, R = c.RULE, x = e.mk.x * T, kept = R.gates.has(e.mk.key), S = e.S || (e.S = c.E.list.find(q => q.type === 'roofslab' && Math.abs(q.x - e.x) < 14)); e.st = 'idle'; e.x = x; e.cool = Math.max(0, (e.cool || 0) - dt); e.q = Math.max(0, (e.q || 0) - dt * 2.6); e.hits = e.hits || 0;
    if (kept && !e.set){ e.set = true; e.out = e.mk.n < 0; } if (e.hits >= D.hits) e.out = true;
    if (e.struck){ e.struck = false; if (!e.out && e.cool <= 0){ e.cool = 0.25; e.q = 1; e.side = Math.sign(P.x - x) || 1; const held = kept || (S && S.busy); if (!held) e.hits++; const out = e.hits >= D.hits; if (out){ e.out = true; e.away = 0.001; } c.events.push({ type: 'deep', what: out ? 'snap' : held ? 'knock' : 'crack', at: { x, y: e.y + 1.4 } }); } }
    if (e.away > 0) e.away = Math.min(1, e.away + dt * 1.7); e.noHit = e.out;
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), g = e.g = new T3.Group(), up = e.up = new T3.Group(), H = (D.hb - D.floor) * T; const add = (G, t, w, h, y, z) => { const m = mesh(T3, t, w, h, c.lit); m.position.set(0, y, z); G.add(m); return m; };
      for (let y = 0.95; y < H - 0.2; y += 0.5) add(up, X.trunk, 12, 8, Math.min(y, H - 0.25), 0); add(up, X.head, 30, 7, H - 7 / 32, 0.0006); e.cr = add(up, X.crack, 12, 14, 1.35, 0.0008); e.cr.visible = false; e.ft = add(g, X.foot, 22, 12, 6 / 16, 0.0004); e.stub = add(g, X.stump, 22, 18, 9 / 16, 0.0006); e.log = add(g, X.log, 58, 11, 11 / 32, 0.0009); e.log.position.x = e.mk.n * 2.4; g.add(up); g.position.set(x, e.y, 0.0418); c.E.scene.add(g); }
    const a = e.away || 0; e.cr.visible = e.hits > 0; e.up.visible = !e.out || (a > 0 && a < 1); e.up.position.x = Math.sin(e.age * 60) * 0.05 * e.q; e.up.rotation.z = e.out ? -(e.mk.n) * a * a * 1.5 : 0; e.ft.visible = !e.out; e.stub.visible = !!e.out; e.log.visible = !!e.out && (a === 0 || a >= 1);
  },
  // the slab. It waits a breath when a prop goes, and drops dust; then it comes down
  roofslab(e, P, dt, c){
    const D = PROPS, T = c.T, R = c.RULE, key = e.mk.key, ox = e.mk.x - D.x0 - D.len / 2, oy = e.mk.y - D.floor, kept = R.gates.has(key), B = e.B || (e.B = (c.movers || []).find(m => m.key === key)); e.st = 'idle';
    const Q = e.Q || (e.Q = [-1, 1].map(n => c.E.list.find(q => q.type === 'slabprop' && q.mk.n === n && Math.abs(q.home.x - e.home.x) < 14))), out = Q.map(q => !!(q && q.out)), want = kept ? -1 : out[0] && out[1] ? 2 : out[0] ? -1 : out[1] ? 1 : 0;
    if (e.at == null) e.at = kept ? -1 : 0; if (kept && e.at !== -1 && !e.t) e.at = -1;
    if (want !== e.at && !e.t){ e.t = 0.0001; e.from = e.at; e.to = want; e.hit = false; } e.busy = !!e.t;
    const say = (what, x, y) => c.events.push({ type: 'deep', what, at: { x: (ox + x) * T, y: (oy + y) * T } }); let S, moving = false;
    if (e.t){ e.t += dt; const u = Math.max(0, Math.min(1, (e.t - D.warn) / D.fall)), k = u * u; moving = u > 0 && u < 1;
      const A = slabAt(D, D.floor, e.from, 1), Z = slabAt(D, D.floor, e.to, 1); S = e.from === 0 && e.to !== 2 ? slabAt(D, D.floor, e.to, k) : (() => { const l = (a, b) => a + (b - a) * k, th = l(A.th, Z.th), half = D.len / 2 * Math.cos(th), t = Math.tan(th), cx = l(A.cx, Z.cx), cy = l(A.cy, Z.cy); return { cx, cy, th, tilt: t, mx: cx, my: cy, w: 2 * half }; })();
      if (Math.floor(e.t * 9) !== Math.floor((e.t - dt) * 9) && u < 0.4 && c.fx && c.fx.dust){ const x = D.x0 + (e.to === 1 ? D.len - 4 : 4) + Math.random() * 6 - 3; c.fx.dust({ x: (ox + x) * T, y: (oy + D.hb) * T }, 2, 1.4); }
      // what is under it as it comes is struck by it, once
      if (moving && !e.hit && k > 0.12){ const x = P.x / T - ox, under = S.cy + S.tilt * (x - S.cx) - D.thick - 0.4; if (Math.abs(x - S.cx) < D.len / 2 * Math.cos(S.th) && P.y / T - oy < under + 1 && P.y / T - oy + P.h / T > under && c.hit(P.x - 0.3, P.y, P.x + 0.3, P.y + P.h, e.d.word, (ox + S.cx) * T)) e.hit = true; }
      if (u >= 1){ e.at = e.to; e.t = 0; e.shake = 1; say(e.at === 2 ? 'flat' : 'down', e.at === 2 ? S.cx : e.at < 0 ? D.x0 + 3 : D.x0 + D.len - 3, D.floor + 0.5); if (e.at === -1) c.events.push({ type: 'solved', key, at: { x: (ox + D.x0 + 3) * T, y: (oy + D.floor + 1) * T } }); } }
    if (!e.t) S = slabAt(D, D.floor, e.at, 1);
    if (B){ B.fx = (ox + S.mx) * T; B.fy = (oy + S.my) * T; B.w = S.w * T; B.tilt = S.tilt; }
    e.shake = Math.max(0, (e.shake || 0) - dt * 3);
    const T3 = three(); if (!T3) return;
    const pose = (m, s, th) => { const h = (th * 8 + 4) / 16 / 2; m.rotation.z = s.th; m.position.x = (ox + s.cx) * T + Math.sin(s.th) * h; m.position.y = (oy + s.cy) * T - Math.cos(s.th) * h; };
    if (!e.g){ const X = texes(T3), G = c.E.scene, O = D.old, s = slabAt(O, D.floor, -1), px = (ox + O.x0 + O.len - O.inset) * T, fy = (oy + D.floor) * T;
      e.g = place(G, T3, X.slab, D.len * 8, D.thick * 8 + 4, 0, 0, 0.0424, c.lit); e.rub = [-1, 1].map(n => { const m = place(G, T3, X.rubble, 40, 15, 0, fy + 15 / 32, 0.0428, c.lit); m.scale.x = -n; m.visible = false; return m; });
      // the one that came down before he was born: its near prop snapped, its far one standing
      const old = place(G, T3, X.old, O.len * 8, O.thick * 8 + 4, 0, 0, 0.0424, c.lit); pose(old, s, O.thick); for (let y = 0.75; y < (O.hb - D.floor) * T - 0.2; y += 0.5) place(G, T3, X.trunk, 12, 8, px, fy + y, 0.0418, c.lit); place(G, T3, X.head, 30, 7, px, fy + (O.hb - D.floor) * T - 0.16, 0.0421, c.lit).rotation.z = s.th * 0.6; place(G, T3, X.foot, 22, 12, px, fy + 6 / 16, 0.0422, c.lit); place(G, T3, X.stump, 22, 18, (ox + O.x0 + O.inset + 1.2) * T, fy + 9 / 16, 0.0416, c.lit); const r = place(G, T3, X.rubble, 40, 15, (ox + s.foot + 2.6) * T, fy + 15 / 32 - 0.12, 0.0428, c.lit); r.scale.set(1.05, 0.62, 1); }
    pose(e.g, S, D.thick); e.g.position.y += Math.sin(e.age * 70) * 0.04 * e.shake; if (e.t && e.t < D.warn) e.g.position.y -= 0.03 * Math.abs(Math.sin(e.age * 31));
    e.rub.forEach((m, k) => { const n = k ? 1 : -1; m.visible = e.at === n && !e.t; if (m.visible) m.position.x = (ox + S.foot - n * 2.4) * T; });
  },
  // the ore-door and its two plates: what stands on them, he or his Echo, holds them down
  oredoor(e, P, dt, c){
    const D = PLATES, T = c.T, R = c.RULE, key = e.mk.key, ox = e.mk.x - D.door - D.dw - 1, oy = e.mk.y - D.floor, fy = (oy + D.floor) * T, kept = R.gates.has(key); e.st = 'idle';
    const G = c.E.list.filter(q => q.type === 'echo' && q.alive !== false && q.shown), on = [D.a, D.b].map(([a, b]) => { const x0 = (ox + a) * T - 0.12, x1 = (ox + b + 1) * T + 0.12, over = (x, y) => x > x0 && x < x1 && y > fy - 0.2 && y < fy + 0.35; return over(P.x, P.y) || G.some(q => over(q.x, q.y)); });
    e.was = e.was || [false, false]; const near = Math.abs(P.x - (ox + 20) * T) < 14 && Math.abs(P.y - fy) < 9;
    on.forEach((v, k) => { if (v !== e.was[k]){ e.was[k] = v; const [a, b] = k ? D.b : D.a; if (near) c.events.push({ type: 'deep', what: v ? 'click' : 'unclick', at: { x: (ox + (a + b + 1) / 2) * T, y: fy + 0.1 } }); } });
    const both = on[0] && on[1], was = e.up || 0; e.up = Math.max(0, Math.min(1, was + (kept ? dt * 2 : both ? dt / D.rise : -dt / D.sink))); if (both && !kept && !e.told) c.events.push({ type: 'deep', what: 'rise', at: { x: (ox + D.door + 1) * T, y: fy + 1 } }); e.told = both;
    R.lift[key] = Math.floor(e.up * D.dh + 1e-6); if (!kept && e.up >= 1) c.events.push({ type: 'solved', key, at: { x: (ox + D.door + 1) * T, y: fy + 1.5 } });
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = place(S, T3, X.oredoor.clone(), D.dw * 8, D.dh * 8, 0, 0, 0.0125, c.lit); e.g.material.map.needsUpdate = true;
      e.pl = [D.a, D.b].map(([a, b]) => { const x = (ox + (a + b + 1) / 2) * T; return [place(S, T3, X.plate, 24, 7, x, fy + 2 / 32, 0.0436, c.lit), place(S, T3, X.plateon, 24, 7, x, fy + 2 / 32, 0.0436)]; });
      // from each a rod runs under the roof to the door, and to a lamp of its own over it
      const ry = (oy + D.floor + D.dh + 0.5) * T; e.eye = [0, 1].map(k => { const x = (ox + D.door + D.dw + 0.8 + k * 1.5) * T; return [place(S, T3, X.eye, 9, 9, x, ry, 0.0434, c.lit), place(S, T3, X.eyeon, 9, 9, x, ry, 0.0435)]; }); }
    raise(e.g, (ox + D.door + D.dw / 2) * T, fy, D.dh * T, e.up * 0.94); [0, 1].forEach(k => { const v = on[k] || kept; e.pl[k][0].visible = !on[k]; e.pl[k][1].visible = on[k]; e.eye[k][0].visible = !v; e.eye[k][1].visible = v; });
    if (c.E.R && c.E.R.glint) for (let k = 0; k < 2; k++) if (on[k] && Math.random() < dt * 6){ const [a, b] = k ? D.b : D.a; c.E.R.glint((ox + (a + b + 1) / 2) * T, fy + 0.3, 0xfeae34, 0.7, 4, 0.25); }
  },
  // the flap, and the beam that works the two waters. (RULE.sway: 1 his water at its highest and the far one at its lowest, -1 the other way about: level.js waterTop)
  flap(e, P, dt, c){
    const D = FLAP, T = c.T, R = c.RULE, key = e.mk.key, ox = e.mk.x - D.gx + 1, oy = e.mk.y - D.bed - 1, kept = R.gates.has(key), x = (ox + D.gx + 0.5) * T, y0 = (oy + D.bed) * T, H = D.arch * T; e.st = 'idle'; e.cool = Math.max(0, (e.cool || 0) - dt); e.q = Math.max(0, (e.q || 0) - dt * 3);
    const say = what => c.events.push({ type: 'deep', what, at: { x: x - 0.2, y: y0 + 1.4 } }), near = Math.abs(P.x - x) < 11 && Math.abs(P.y - y0) < 9;
    if (kept) R.sway = (R.sway || 0) * Math.pow(0.4, dt); else { e.clock = (e.clock == null ? D.period * 0.13 : e.clock) + dt; const s = Math.sin(e.clock / D.period * Math.PI * 2); R.sway = Math.sign(s) * Math.pow(Math.abs(s), 1.45); }   // (it hangs a moment, level, before it goes on over)
    const level = !kept && Math.abs(R.sway) < D.level; if (level && !e.was && near) say('stir'); e.was = level;
    e.x = P.x > x ? x + 0.3 : x - 0.3;   // (struck from either side)
    if (e.struck){ e.struck = false; if (!kept && e.cool <= 0){ e.cool = 0.3; e.side = P.x > x ? -1 : 1; if (level){ say('swing'); c.events.push({ type: 'solved', key, at: { x, y: y0 + 1.5 } }); } else { e.q = 1; say('thud'); } } }
    e.up = e.up == null ? (kept ? 1 : 0) : Math.max(0, Math.min(1, e.up + (kept ? dt * 1.8 : -dt * 2)));
    const T3 = three(); if (!T3) return; const wy = k => (oy + D.lo + (D.hi - D.lo) * (0.5 + (k ? -0.5 : 0.5) * R.sway)) * T, mid = [(D.a[0] + D.a[1] + 1) / 2, (D.b[0] + D.b[1] + 1) / 2].map(q => (ox + q) * T), px = (ox + (D.wall[0] + D.wall[1] + 1) / 2) * T, py = (oy + D.beam) * T;
    if (!e.g){ const X = texes(T3), S = c.E.scene, g = e.g = new T3.Group(), m = mesh(T3, X.flap, 10, D.arch * 8, c.lit); m.position.y = -H / 2; g.add(m); g.position.set(x, y0 + H, 0.0438); S.add(g); place(S, T3, X.hinge, 14, 8, x, y0 + H + 0.1, 0.0442, c.lit); place(S, T3, X.hook, 9, 10, x + 1.05, y0 + H - 0.2, 0.0441, c.lit);
      for (const q of [D.a[1] + 0.5, D.b[0] + 0.5]) place(S, T3, X.mark, 16, 9, (ox + q + (q < D.gx ? 0.7 : -0.7)) * T, (oy + (D.lo + D.hi) / 2) * T, 0.0415);
      const L = [mid[0] - px, mid[1] - px], b = e.beam = new T3.Group(); for (let q = L[0]; q <= L[1] + 0.01; q += 0.5){ const w = mesh(T3, X.beam, 8, 10, c.lit); w.position.set(q, 0, 0); b.add(w); } b.position.set(px, py, 0.0445); S.add(b); place(S, T3, X.boss, 20, 20, px, py, 0.0449, c.lit); e.L = L;
      e.fl = [0, 1].map(k => place(S, T3, X.float, 34, 20, mid[k], 0, 0.0417, c.lit)); e.cd = [0, 1].map(k => Array.from({ length: 13 }, () => place(S, T3, X.cord, 4, 8, mid[k], 0, 0.0443, c.lit))); }
    // the beam goes over with the waters; from each end a cord, to a float
    const rise = (D.hi - D.lo) / 2 * T * R.sway, a = -Math.asin(Math.max(-0.4, Math.min(0.4, rise / Math.max(-e.L[0], e.L[1])))); e.beam.rotation.z = a;
    [0, 1].forEach(k => { const ex = px + e.L[k] * Math.cos(a), ey = py + e.L[k] * Math.sin(a), f = wy(k) + 0.12 + 0.03 * Math.sin(e.age * 2 + k); e.fl[k].position.set(ex, f, 0.0417); e.cd[k].forEach((m, i) => { const y = f + 0.7 + i * 0.5; m.visible = y < ey - 0.1; m.position.set(ex, y, 0.0443); }); });
    const s = level ? Math.sin(e.age * 11) * 0.11 : Math.sin(e.age * 50) * 0.03 * e.q; e.g.rotation.z = e.up * 1.45 * (e.side == null ? 1 : 1) + (1 - e.up) * s;
  },
};
