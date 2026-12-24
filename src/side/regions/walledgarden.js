// The walled garden (phase 21, build 139; docs/phase21-sheet.md 5): the arena of the Gardens' miniboss, the Topiary
// (src/side/topiary.js). West of the sundial's hall, two screens by two, under the evening sky.
//   the yard     in by a door in the hall's west wall; a stair of brick up to the top of the garden's own wall, from where the
//                hound is seen at its work before it can be reached
//   the floor    long and level, with four yews on it, clipped: an urn, a chair, a bird, a bishop (YEWS)
//   the walks    along the top of the wall behind, one from each end, and a breach between them. A brick stair up to each
// It has no gate and nothing shuts him in. What it changes: when the hound has fallen nothing clips the canopy, and the
// hedge grows up both sides of the wall across it (HEDGE): a way over without the flower.
import { mark, EMPTY, ROCK, LEDGE } from '../rooms.js';
export const WALLED = { w: 80, h: 46, floor: 2, walk: 15, roof: 42, x0: 11, x1: 61, mid: 36, land: [68, 69],   // floor, walk: the rows he stands on. x0, x1: the floor's first and last column; land: the wall he comes in over
  steps: [[8, 10, 7], [5, 7, 11], [2, 4, 15], [62, 64, 7], [65, 67, 11], [68, 69, 15], [70, 72, 11], [73, 75, 7]],   // [first column, last, the row he stands on]
  walks: [[5, 24], [49, 67]] };
export const YEWS = [{ kind: 'urn', x: -138 }, { kind: 'chair', x: -48 }, { kind: 'bird', x: 48, big: true }, { kind: 'bishop', x: 138, big: true }];   // x: pixels either side of the middle
export const HEDGE = [[11.6, 6.5], [12, 11], [20.8, 6.5], [20.2, 11]];   // in the canopy's own columns and rows: the middle and the top of each
function walledgarden(){
  const w = WALLED.w, h = WALLED.h, r = { w, h, marks: [], open: true, tiles: Array.from({ length: h }, () => new Array(w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'deco', 77, WALLED.floor, { kind: 'keepline', says: 'THE HOUND IS TO BE CLIPPED EVERY MORNING. SHUT THE GATE AFTER.' });
  mark(r, 'chest', 3, WALLED.walk, { holds: 'relic:shears', prize: 'topiary' });
  mark(r, 'torch', 77, WALLED.floor + 6); mark(r, 'torch', 2, WALLED.walk + 5);
  r.title = 'THE WALLED GARDEN'; return r;
}
// the room as it is drawn, tile by tile: used when it is made, and again once the wear has been at it
function cutAll(set){
  const cut = (x0, y0, x1, y1, v = EMPTY) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v); };
  cut(2, WALLED.floor, 77, WALLED.roof - 1); cut(78, WALLED.floor, 79, WALLED.floor + 5);
  for (const [a, b, y] of WALLED.steps) cut(a, WALLED.floor, b, y - 1, ROCK);
  for (const [a, b] of WALLED.walks) for (let x = a; x <= b; x++) if (!WALLED.steps.some(s => x >= s[0] && x <= s[1] && s[2] === WALLED.walk)) set(x, WALLED.walk - 1, LEDGE);
}
export const far = { left: 0, right: 0, build(X){
  const sd = X.roomOf('sundial'); if (!sd) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((sd.tx0 - X.X0) / 40 - 2, (sd.ty0 - X.Y0) / 23, walledgarden, { mini: 'topiary', open: true });
  // the wear has had the brick: the stairs, the floor and the air over them are as they were drawn
  cutAll((x, y, v) => { if (y < WALLED.roof - 1) X.set(r.tx0 + x, r.ty0 + y, v); }); for (let x = 0; x < WALLED.w; x++) X.set(r.tx0 + x, r.ty0 + WALLED.floor - 1, R); for (let y = WALLED.floor; y < WALLED.roof; y++) for (const x of [0, 1]) X.set(r.tx0 + x, r.ty0 + y, R); for (let y = WALLED.floor + 6; y < WALLED.roof; y++) for (const x of [78, 79]) X.set(r.tx0 + x, r.ty0 + y, R);
  // the door: through the hall's west wall, at its floor
  for (let x = 0; x <= 2; x++){ X.set(sd.tx0 + x, sd.ty0 + 1, R); for (let y = 0; y < 6; y++) X.set(sd.tx0 + x, sd.ty0 + 2 + y, E); }
  const cn = X.roomOf('canopy'); if (cn) HEDGE.forEach(([x, y], n) => X.marks.push({ type: 'mover', kind: 'still', x: cn.tx0 + x - 0.5, y: cn.ty0 + y, w: 3.6, look: 'hedge', key: 'topiary', n }));
} };
