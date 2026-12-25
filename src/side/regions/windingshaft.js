// The winding-shaft (phase 21, build 141; docs/phase21-sheet.md 10): the arena of the Great Shaft's miniboss, the Hoistman
// (src/side/hoistman.js). A shaft of its own, in the rock east of the drop: one screen by two.
//   the foot     in through the drop's east wall off one of the camp's stages, along under his stage, to a bank and deep water
//   his stage    over it: rock, and planks out over the shaft on a strut. Twelve rows up, and nothing to climb: the kibble
//                on his rope is the only way
//   his door     from his stage back out to the drop, two of the camp's stages higher. It is shut until he has fallen; and
//                then the kibble is a lift, and this is where it goes
import { mark, EMPTY, ROCK } from '../rooms.js';
// columns and rows of the room. mid: the column whose west edge is the 0 all of his is measured from
export const SHAFT = { w: 40, h: 46, mid: 14, bank: 13, bankTo: 15, water: 12, bed: 4, stage: 24, plank: [13, 17], wall: 35, roof: 43 };
const S = SHAFT, px = c => (c - S.mid) * 8;
export const EDGE = px(S.plank[1] + 1), WALL = px(S.wall), WATER = (S.water - S.stage) * 8, BANK = (S.bank - S.stage) * 8, BANKX = px(S.bankTo + 1);   // pixels: x from mid, y from his floor
export const DOORS = { foot: 36, stage: 45, gate: [33, 34], high: 6 };   // the drop's own rows, and columns
const roofAt = x => S.roof - Math.max(0, Math.round((9 - x) * 0.45));
export const openAt = (x, y) => {
  if (y >= S.stage) return x === 0 ? y < S.stage + 5 : x < S.wall && y <= roofAt(x);
  if (x >= S.wall || y < S.bed) return false;
  if (y === S.stage - 1) return x > S.plank[1];                    // his floor, and the planks of it
  if (x > S.bankTo) return true;
  if (y < S.bank) return false;
  return x >= S.plank[0] || y < S.bank + 5; };                     // the bank, open to the planks; and the way in to it
const cutAll = set => { for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) set(x, y, openAt(x, y) ? EMPTY : ROCK); };
function windingshaft(){
  const r = { w: S.w, h: S.h, marks: [], tiles: Array.from({ length: S.h }, () => new Array(S.w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'water', S.bankTo + 1, S.bed, { w: S.wall - S.bankTo - 1, h: S.water - S.bed });
  mark(r, 'chest', 2, S.stage, { holds: 'relic:hook', prize: 'hoistman' });
  mark(r, 'deco', 2, S.bank, { kind: 'chalk', says: 'RING THREE TIMES AND HE WILL BRING YOU UP.' });
  mark(r, 'glamp', 4, S.bank + 4); mark(r, 'glamp', 3, S.stage + 9);
  for (let y = S.bed + 1; y < S.roof; y += 3) for (let x = S.bankTo + 2; x < S.wall; x += 4) if (openAt(x, y)) mark(r, 'keep', x, y);
  for (let x = 1; x < S.plank[1]; x += 3){ mark(r, 'keep', x, S.stage + 3); if (x < S.plank[0]) mark(r, 'keep', x, S.bank + 2); }
  r.title = 'THE WINDING-SHAFT'; return r;
}
export const far = { build(X){
  const dr = X.roomOf('drop'); if (!dr) return; const { EMPTY: E, ROCK: R, SLUICE } = X.tile, D = DOORS;
  const r = X.addRoom((dr.tx0 - X.X0) / 40 + 1, (dr.ty0 - X.Y0) / 23 + 1, windingshaft, { mini: 'hoistman' }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));
  // the two doors, through the eight columns of the drop's east wall: level at the foot; two steps up to his stage
  const way = (x, y) => { X.set(dr.tx0 + x, dr.ty0 + y - 1, R); X.set(dr.tx0 + x, dr.ty0 + y - 2, R); for (let k = 0; k < D.high; k++) X.set(dr.tx0 + x, dr.ty0 + y + k, E); X.set(dr.tx0 + x, dr.ty0 + y + D.high, R); };
  for (let x = 32; x < 40; x++){ way(x, D.foot); way(x, D.stage + (x < 35 ? 0 : x < 38 ? 1 : 2)); }
  for (const y of [D.foot, D.stage]) for (let x = 29; x < 32; x++) for (let k = 0; k < 3; k++) X.set(dr.tx0 + x, dr.ty0 + y + k, E);   // (and no heap of the shaft's wear before either)
  for (let x = D.gate[0]; x <= D.gate[1]; x++) for (let k = 0; k < D.high; k++) X.set(dr.tx0 + x, dr.ty0 + D.stage + k, SLUICE);
  X.marks.push({ type: 'gate', x: dr.tx0 + D.gate[0], y: dr.ty0 + D.stage, w: D.gate[1] - D.gate[0] + 1, h: D.high, key: 'hoistman' });
} };
