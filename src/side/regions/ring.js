// The ring (phase 21, build 142; docs/phase21-sheet.md 8): the arena of the Vein's miniboss, the Geode (src/side/geode.js).
// East of the knot, two screens by two. A gallery that goes round and comes back into itself: along the bottom, up a round
// end, back along the top, and down the other. Something has gone round it so long that the ends are worn as smooth as a pipe.
//   the way in   out of the knot's bottom gallery, along under the ring; two steps, and up through planks in its floor. It
//                goes by overhead: heard, and its light seen between the planks, before it is met
//   the ring     two galleries fourteen high with the island between them, and three guild lamps: two along the bottom, one over the middle of the top
//   the staging  the guild's own, up from the floor through a cut in the island, planked over: his short way from the one
//                gallery to the other. The Geode is too wide for it, and goes the long way
import { mark, EMPTY, ROCK, LEDGE } from '../rooms.js';
// columns and rows of the room. ends: the columns whose west edge each round end is struck from; rad: how far; mid: the row
// whose foot is the middle of the ring; foot, top: the rows he stands at; hole: the planked way in; cut: the way through the
// island; decks: the staging's planks (first column, last, row he stands at)
export const RING = { w: 80, h: 46, ends: [17, 63], rad: 15, mid: 27, foot: 12, isle: [26, 27], top: 28, way: 2, wayTop: 7, to: 27, hole: [20, 26], cut: [38, 42],
  steps: [[14, 26, 4], [22, 26, 7]], decks: [[37, 42, 16], [38, 43, 20], [37, 42, 24]], stub: [43, 44, 23], lamps: [[30, 22], [49, 22], [40, 38]] };
const D = RING;
export const isleAt = (x, y) => y >= D.isle[0] && y <= D.isle[1] && x >= D.ends[0] - 1 && x <= D.ends[1] && !(x >= D.cut[0] && x <= D.cut[1]);
export function tileOf(x, y){
  // the way in, under it
  if (y >= D.way && y < D.foot - 2 && x < D.to){ let fl = D.way; for (const [a, b, h] of D.steps) if (x >= a && x <= b) fl = h; const roof = x < D.steps[0][0] - 2 ? D.wayTop : D.foot - 3; return y >= fl && y <= roof ? EMPTY : ROCK; }
  if (y >= D.foot - 2 && y < D.foot) return x >= D.hole[0] && x <= D.hole[1] ? (y === D.foot - 1 ? LEDGE : EMPTY) : ROCK;
  if (y < D.foot || y >= D.mid + D.rad) return ROCK;
  // the ring: straight between the two ends, and round at each
  const cx = x < D.ends[0] ? D.ends[0] : x >= D.ends[1] ? D.ends[1] : null; if (cx !== null && Math.hypot(x + 0.5 - cx, y + 0.5 - D.mid) > D.rad) return ROCK;
  if (isleAt(x, y)) return ROCK; if (y === D.isle[1] && x >= D.cut[0] && x <= D.cut[1]) return LEDGE;
  if (x >= D.stub[0] && x <= D.stub[1] && y >= D.stub[2] && y < D.isle[0]) return ROCK;   // a tooth of the island, that the top of the staging is pinned to
  for (const [a, b, h] of D.decks) if (y === h - 1 && x >= a && x <= b) return LEDGE;
  return EMPTY; }
const cutAll = set => { for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) set(x, y, tileOf(x, y)); };
function ring(){
  const r = { w: D.w, h: D.h, marks: [], tiles: Array.from({ length: D.h }, () => new Array(D.w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  for (const [x, y] of D.lamps) mark(r, 'glamp', x, y);
  mark(r, 'deco', 6, D.way, { kind: 'chalk', says: 'HOLD THE ROPE. IT FOLLOWS ITS LAMP. WE LIGHT OURS WHERE WE STOP.' });
  mark(r, 'chest', 33, D.top, { holds: 'relic:geode', prize: 'geode' });
  r.title = 'THE RING'; return r;
}
export const far = { build(X){
  const kn = X.roomOf('knot'); if (!kn) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((kn.tx1 - X.X0) / 40, (kn.ty0 - X.Y0) / 23, ring, { mini: 'geode' }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));   // (as it was cut, and worn by the one thing: no lumps)
  // the way out of the knot's bottom gallery, through its east wall
  for (let x = kn.tx1 - 4; x < kn.tx1; x++){ X.set(x, kn.ty0 + 1, R); for (let y = 2; y <= D.wayTop; y++) X.set(x, kn.ty0 + y, E); if (x >= kn.tx1 - 2) X.set(x, kn.ty0 + D.wayTop + 1, R); }
} };
