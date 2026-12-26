// The shunting yard (phase 21, build 144; docs/phase21-sheet.md 7): the arena of the Workings' miniboss, the Shift-boss
// (src/side/shiftboss.js). Past the long level's east end, where its rails go on through the wall: the yard where the guild
// sorted its carts, and sent each shift down.
//   the upper line   in off the long level, on the level: rails on a trestle, half-way over the yard, and broken off there. The
//                    yard is seen from it before it is stood in
//   the manway       a shaft beside it, boarded over, a sill out of each side of it by turns: down to the yard, and back up
//   the lower line   the yard's whole width. A length of it at the west goes down over a pit; one at the east goes up on to the
//                    spur, that ends at the buffers. Each has its lever. (The rails are shiftboss-draw.js's; what the lengths
//                    and the cart do is shiftboss.js's. In the tiles there is the floor, and the pit in it)
//   the far door     in its east wall, shut until he is done; what he leaves is behind it
import { mark, EMPTY, ROCK, LEDGE } from '../rooms.js';
// columns and rows of the room. mid: the column whose west edge is the 0 all of his is measured from; low, up: the rows he
// stands at on the two lines; the upper line's planks from way[1] + 1 to upTo; pit: its columns; sills: the manway's ([row, side])
export const YARD = { w: 114, h: 46, mid: 65, low: 8, up: 26, pit: [24, 40], bed: 1, man: [2, 9], hole: [5, 9], wall: [10, 11], east: 104, gate: [104, 105], nook: 111, upTo: 69, door: 6, sills: [[15, 'w'], [21, 'e']], roof: 41 };
const Y = YARD, px = c => (c - Y.mid) * 8;
export const LINE = { w0: px(Y.wall[1] + 1), w1: px(Y.east), pit: [px(Y.pit[0]), px(Y.pit[1] + 1)], deep: (Y.bed - Y.low) * 8, up: (Y.up - Y.low) * 8, upTo: px(Y.upTo + 1) };   // the same in pixels: x from mid, y from the lower line
const roofAt = x => Y.roof - Math.round(2.5 * Math.cos(x * 0.19) + 1.5 * Math.sin(x * 0.47)) - (x < 16 ? 16 - x >> 1 : x > 96 ? x - 96 >> 1 : 0);
export const tileOf = (x, y) => {
  // in off the long level, over the boards of the manway
  if (x < Y.wall[0] || (x <= Y.wall[1] && y >= Y.up - 1)){
    if (y >= Y.up) return y < Y.up + Y.door ? EMPTY : ROCK;
    if (x < Y.man[0]) return ROCK;
    if (y === Y.up - 1) return x >= Y.hole[0] && x <= Y.hole[1] ? LEDGE : ROCK;
    if (y < Y.low) return ROCK;
    for (const [r, s] of Y.sills) if (y === r - 1 && (s === 'w' ? x < Y.man[0] + 3 : x > Y.man[1] - 3)) return ROCK;
    return EMPTY; }
  if (x <= Y.wall[1]) return y >= Y.low && y < Y.low + Y.door ? EMPTY : ROCK;   // out of the foot of it
  if (x >= Y.east) return x <= Y.nook && y >= Y.low && y < Y.low + Y.door ? EMPTY : ROCK;
  if (y >= roofAt(x)) return ROCK;
  if (y < Y.low) return x >= Y.pit[0] && x <= Y.pit[1] && y >= Y.bed ? EMPTY : ROCK;
  return y === Y.up - 1 && x <= Y.upTo ? LEDGE : EMPTY; };
const cutAll = set => { for (let y = 0; y < Y.h; y++) for (let x = 0; x < Y.w; x++) set(x, y, tileOf(x, y)); };
function shuntingyard(){
  const r = { w: Y.w, h: Y.h, marks: [], tiles: Array.from({ length: Y.h }, () => new Array(Y.w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'deco', 4, Y.low, { kind: 'chalk', says: 'MIND THE POINTS. A CART GOES WHERE THEY SEND IT, WHOEVER IS IN IT.' });
  mark(r, 'glamp', 5, Y.low + 5); mark(r, 'glamp', 108, Y.low + 5);
  mark(r, 'torch', 3, Y.up + 4);
  mark(r, 'chest', 109, Y.low, { holds: 'relic:bosslamp', prize: 'shiftboss' });
  r.title = 'THE SHUNTING YARD'; return r;
}
export const far = { right: 3, build(X){
  const lo = X.roomOf('long'); if (!lo) return; const { EMPTY: E, ROCK: R, SLUICE } = X.tile, D = YARD;
  for (let y = 0; y < X.H; y++) for (let x = lo.tx1; x < X.W; x++) X.set(x, y, R);   // the new columns are rock
  const r = X.addRoom((lo.tx1 - X.X0) / 40, (lo.ty0 - X.Y0) / 23 - 1, shuntingyard, { mini: 'shiftboss', swept: true }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));   // (as it was cut: no lumps in it, a cart has to run here)
  // out of the long level's east end, on the level of its rails
  for (let x = lo.tx1 - 4; x < lo.tx1; x++){ X.set(x, lo.ty0 + 2, R); for (let y = 3; y < 3 + D.door; y++) X.set(x, lo.ty0 + y, E); if (x >= lo.tx1 - 2) X.set(x, lo.ty0 + 3 + D.door, R); }
  for (let x = D.gate[0]; x <= D.gate[1]; x++) for (let k = 0; k < D.door; k++) X.set(r.tx0 + x, r.ty0 + D.low + k, SLUICE);
  X.marks.push({ type: 'gate', x: r.tx0 + D.gate[0], y: r.ty0 + D.low, w: D.gate[1] - D.gate[0] + 1, h: D.door, key: 'shiftboss' });
} };
