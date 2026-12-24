// The powder-room (phase 21, build 140; docs/phase21-sheet.md 11): the arena of the Hollow's miniboss, the Shot-firer
// (src/side/shotfirer.js). West of the circles, under the roof's foot; the west end of it is a new column of the level.
//   the door     through the circles' west wall, at their floor
//   the chamber  cut round, with drill and wedge: fifty long, its roof an arch, held up on three timber props (PROPS)
//   the ruts     one near either end, deep enough to get down in and no deeper. The blast goes out level over them
// It has no gate and nothing shuts him in. What it changes: when the Shot-firer has fallen, his last charge has gone up
// through the roof into the foot of the roof room, by the Hollow's water (WAY): the fallen rock and the timbers wedged in
// the hole are the way up, and the boards across the head of it the way down.
import { mark, EMPTY, ROCK } from '../rooms.js';
export const POWDER = { w: 80, h: 23, floor: 4, x0: 26, x1: 75, mid: 51, ruts: [[28, 32], [69, 73]], deep: 2 };   // columns and rows; mid: the column whose west edge is the middle of the floor
const P0 = POWDER, px = c => (c - P0.mid) * 8;
export const RUTS = P0.ruts.map(([a, b]) => [px(a), px(b + 1)]), RUT = P0.deep * 8, PROPS = [-132, 0, 132], RIDGES = [-110, -36, 38, 112];   // pixels either side of the middle
export const vault = x => 136 - Math.min(48, Math.round((Math.abs(x) / 200) ** 2.6 * 48));   // how high the roof is over the floor there
// the hole: its columns (in this room; 40 less, the roof room's), and what there is to stand on, [pixels from the middle, the row he stands at, how wide in tiles]
export const WAY = { cols: [65, 69], from: 19, steps: [[158, 8, 3], [137, 12, 3], [132, 16, 5], [132, 20, 5], [132, 24, 5], [132, 27, 5]] };
function powderroom(){
  const w = P0.w, h = P0.h, F = P0.floor, r = { w, h, marks: [], tiles: Array.from({ length: h }, () => new Array(w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'chest', P0.x0, F, { holds: 'relic:tin', prize: 'shotfirer' }); mark(r, 'deco', 77, F, { kind: 'chalk', says: 'SET 6. FIRED 5.' });
  mark(r, 'glamp', 30, 13); mark(r, 'glamp', 71, 13);
  for (let x = P0.x0 + 1; x < 80; x += 3) mark(r, 'keep', x, F + 3);
  r.title = 'THE POWDER-ROOM'; return r;
}
// the room as it is drawn, tile by tile: used when it is made, and again once the wear has been at it
function cutAll(set){
  const F = P0.floor; for (let x = P0.x0 - 2; x < P0.w; x++) for (let y = 0; y < P0.h; y++){ const m = px(x) + 4, rut = P0.ruts.some(([a, b]) => x >= a && x <= b);
    const open = x > P0.x1 ? y >= F && y < F + 6 : x >= P0.x0 && y >= F - (rut ? P0.deep : 0) && y < F + Math.round(vault(m) / 8); set(x, y, open ? EMPTY : ROCK); }
}
export const far = { left: 1, build(X){
  const ci = X.roomOf('circles'), ro = X.roomOf('roof'); if (!ci || !ro) return; const { EMPTY: E, ROCK: R, SLUICE } = X.tile;
  for (let y = 0; y < X.H; y++) for (let x = 0; x < ro.tx0; x++) X.set(x, y, R);   // the new column is rock, top to bottom
  const r = X.addRoom((ci.tx0 - X.X0) / 40 - 2, (ci.ty0 - X.Y0) / 23, powderroom, { mini: 'shotfirer' }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));
  for (let x = 0; x < 3; x++){ X.set(ci.tx0 + x, ci.ty0 + 3, R); for (let y = 0; y < 6; y++) X.set(ci.tx0 + x, ci.ty0 + 4 + y, E); }   // the door
  // the way his last charge opens: rock until he has fallen (a gate on his key), up through the roof room's floor
  const [a, b] = WAY.cols, top = r.ty0 + 27; for (let y = r.ty0 + WAY.from; y < top; y++) for (let x = a - 1; x <= b + 1; x++) X.set(r.tx0 + x, y, x < a || x > b ? R : SLUICE);
  for (let x = a - 1; x <= b + 1; x++) for (let y = top; y < top + 5; y++) X.set(r.tx0 + x, y, E);
  X.marks.push({ type: 'gate', x: r.tx0 + a, y: r.ty0 + WAY.from, w: b - a + 1, h: top - r.ty0 - WAY.from, key: 'shotfirer' });
  WAY.steps.forEach(([m, y, w], n) => X.marks.push({ type: 'mover', kind: 'still', x: r.tx0 + P0.mid + m / 8 - 0.5, y: r.ty0 + y, w: w * 0.5, look: 'fallen', key: 'shotfirer', n }));
} };
