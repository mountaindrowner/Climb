// The Chapter-house (phase 21, build 136; docs/phase21-sheet.md 2): the arena of the Cloister's miniboss, the Precentor
// (src/side/precentor.js). The hall the house met in, beside its bell tower: in by a door off the tower's stair, on to a
// gallery over the hall's west end, from where he and his four are seen going round before they can be reached.
//   the hall    long, high and level. Stone benches in tiers up the wall behind, and a low screen before them: the four
//               walk down this side of it and back up the other (precentor-draw.js draws both)
//   the benches four, out on the floor: high enough to be over the hammers, and each stands until it is struck
//   the desk    his, at the far end; and over it a shelf of the vault, too high to be come to, with what he leaves on it.
//               When he has fallen his four stand under it in stone, their hammers at four heights: a stair
// It is no wing and has no gate: nothing in it is needed to climb, and nothing shuts him in.
import { mark, EMPTY, ROCK } from '../rooms.js';
import { Acolyte } from '../acolyte-rig.js';
export const HALL = { w: 80, h: 29, floor: 2, land: 8, lip: 9, east: 77, roof: 23, shelf: [68, 21], over: 26,   // land: the gallery's row; lip: its last column; shelf: its first column and its row; over: the roof there
  benches: [20, 33, 46, 59], bench: { w: 6, up: 4 }, stands: [44, 51, 57, 63] };                       // stands: where each of the four is, after
// the top of each hammer, as a place to stand: how far on from his feet, how high over the floor (in tiles)
export const step = k => { const t = Acolyte.top(k); return { x: HALL.stands[k] + t.x / 8, y: HALL.floor + t.y / 8 }; };
function chapterhouse(){
  const w = HALL.w, h = HALL.h, r = { w, h, marks: [], tiles: Array.from({ length: h }, () => new Array(w).fill(ROCK)) };
  const cut = (x0, y0, x1, y1, v = EMPTY) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; };
  cut(0, HALL.land, HALL.lip, HALL.roof - 3); cut(HALL.lip + 1, HALL.floor, HALL.east, HALL.roof); cut(HALL.stands[2], HALL.roof, HALL.east, HALL.over);
  for (const x of [27, 40, 53]){ cut(x - 3, HALL.roof, x + 3, HALL.roof, ROCK); cut(x - 1, HALL.roof - 1, x + 1, HALL.roof - 1, ROCK); }   // the vault's ribs
  cut(HALL.shelf[0], HALL.shelf[1] - 2, HALL.east, HALL.shelf[1] - 1, ROCK);
  const deco = (kind, x, y, more) => mark(r, 'deco', x, y, { kind, ...more });
  deco('keepline', 6, HALL.land, { says: 'WHEN THE STAFF COMES DOWN, ALL COME DOWN TOGETHER.' });
  mark(r, 'chest', 74, HALL.shelf[1], { holds: 'relic:pipe', prize: 'precentor' });
  HALL.benches.forEach((x, k) => mark(r, 'mover', x + HALL.bench.w / 2 - 0.5, HALL.floor + HALL.bench.up, { kind: 'still', w: HALL.bench.w, look: 'bench', n: k }));
  for (let k = 0; k < 4; k++){ const s = step(k); mark(r, 'mover', s.x, s.y, { kind: 'still', w: 2.6, look: 'hammer', key: 'precentor', n: k }); }
  for (const [x, y] of [[3, HALL.land + 6], [16, 12], [28, 12], [40, 12], [52, 12], [64, 12], [76, HALL.shelf[1] + 2]]) mark(r, 'torch', x, y, y === 12 ? { back: 0.0166 } : {});
  // (those of the hall stand on the posts of the screen: precentor-draw.js)
  mark(r, 'crystal', 12, HALL.floor); mark(r, 'crystal', 76, HALL.floor);
  r.title = 'THE CHAPTER-HOUSE'; return r;
}
export const far = { left: 0, right: 0, build(X){
  const bell = X.roomOf('belfry'); if (!bell) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((bell.tx1 - X.X0) / 40, (bell.ty0 + 46 - X.Y0) / 23, chapterhouse, { mini: 'precentor' });
  // the wear has had its way with the walls and the roof; the floors are as they were laid
  for (let x = HALL.lip + 1; x <= HALL.east; x++){ X.set(r.tx0 + x, r.ty0 + HALL.floor - 1, R); for (let y = HALL.floor; y <= HALL.floor + 13; y++) X.set(r.tx0 + x, r.ty0 + y, E); }
  for (let x = 0; x <= HALL.lip; x++){ X.set(r.tx0 + x, r.ty0 + HALL.land - 1, R); for (let y = HALL.land; y < HALL.land + 6; y++) X.set(r.tx0 + x, r.ty0 + y, E); }
  for (let x = HALL.stands[2]; x <= HALL.east; x++) for (let y = HALL.floor + 14; y < HALL.over; y++) X.set(r.tx0 + x, r.ty0 + y, E);   // (the roof is clear over the leap to the shelf)
  for (let x = HALL.shelf[0]; x <= HALL.east; x++) for (let y = -2; y < 0; y++) X.set(r.tx0 + x, r.ty0 + HALL.shelf[1] + y, R);
  for (const m of X.marks) if (m.type === 'torch' && m.mount === 'stand' && m.x > r.tx0 + HALL.lip && m.x <= r.tx0 + HALL.east && m.y >= r.ty0 && m.y < r.ty0 + HALL.h) m.base = r.ty0 + (m.y - r.ty0 > HALL.shelf[1] ? HALL.shelf[1] : HALL.floor);   // (their stands on the laid floor)
  // the door: through the tower's east wall, off the landing of its stair
  for (let x = 1; x <= 3; x++) for (let y = 0; y < 6; y++) X.set(r.tx0 - x, r.ty0 + HALL.land + y, E);
} };
