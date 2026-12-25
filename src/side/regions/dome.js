// The great dome (phase 21, build 143; docs/phase21-sheet.md 9): the arena of the Flooded Levels' miniboss, the Lid
// (src/side/lid.js). Over the pockets, two screens by two: one wide dome of trapped air over deep water, and the Lid on the water.
//   the flue    the way in: up the inside of the pockets' first wall, from under the water there, always flooded. He swims
//               under that wall to go anywhere, and past the foot of the flue. It comes out in the corner of the dome's floor,
//               so the first he sees of the Lid is what hangs under it
//   the water   nineteen deep, wider below than it is at its top
//   the ledges  one each side, a step over the water, and air enough to stand
//   the lamps   three of the guild's, on posts on the bottom, still burning green (the dome's own: lid-draw.js; he can strike them)
import { mark, EMPTY, ROCK } from '../rooms.js';
// columns and rows of the room. mid: the column whose west edge is the middle; foot: the row he stands at on the bottom; top: the
// row the water's top is at the foot of; ledge: the row he stands at up there; half: how far the open water goes each side; out: how
// far the ledges go; roof: the first row that is rock again; flue: its columns; wall: the pockets' wall it goes up in, made wide
// enough; lamps: where each is, in pixels from the middle, and how high over the bottom; chest: the column it stands at
export const DOME = { w: 80, h: 46, mid: 40, foot: 8, top: 27, ledge: 28, half: 17, out: 27, roof: 41, flue: [21, 24], wall: [19, 26], under: 10, lamps: [-104, 14, 118], lampY: 30, chest: 65 };
const D = DOME;
// how far out from the middle the rock is, at each row
export function wide(y){
  if (y < D.foot || y >= D.roof) return 0;
  if (y >= D.ledge) return Math.round(D.out - Math.max(0, y - D.ledge - 6) ** 1.7 * 0.62);
  const d = D.top - y; return d <= 2 ? D.half : Math.min(D.half + 8, D.half + Math.round((d - 2) * 0.8 + Math.sin(y * 1.7) * 0.7)); }
export function tileOf(x, y){ if (y < D.foot) return x >= D.flue[0] && x <= D.flue[1] ? EMPTY : ROCK; const w = wide(y); return x >= D.mid - w && x < D.mid + w ? EMPTY : ROCK; }
const cutAll = set => { for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) set(x, y, tileOf(x, y)); };
function dome(){
  const r = { w: D.w, h: D.h, marks: [], tiles: Array.from({ length: D.h }, () => new Array(D.w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'water', D.mid - D.half - 9, D.foot, { w: (D.half + 9) * 2, h: D.top - D.foot, deep: true, own: true }); mark(r, 'water', D.flue[0], 0, { w: D.flue[1] - D.flue[0] + 1, h: D.foot, deep: true });   // (own: the dome draws it, with waves on it)
  mark(r, 'dlamp', D.flue[1], 3, { by: 'lid' }); mark(r, 'deco', D.mid - D.out + 2, D.ledge, { kind: 'chalk', says: 'WE CUT THROUGH IT TO GET DOWN. THEN WE HUNG A DOOR ON IT.' });
  mark(r, 'chest', D.chest, D.ledge, { holds: 'relic:shiftslamp', prize: 'lid' });
  r.title = 'THE GREAT DOME'; return r;
}
export const far = { build(X){
  const po = X.roomOf('pockets'); if (!po) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((po.tx0 - X.X0) / 40, (po.ty1 - X.Y0) / 23, dome, { mini: 'lid' }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));   // (as it is: no lumps in it)
  // the pockets' first wall, made thick, and the flue up the inside of it, from under the water
  for (let y = D.under; y < 23; y++) for (let x = D.wall[0]; x <= D.wall[1]; x++) X.set(po.tx0 + x, po.ty0 + y, x >= D.flue[0] && x <= D.flue[1] ? E : R);
  for (const m of X.marks) if (m.type === 'dlamp' && m.x >= po.tx0 && m.x < po.tx1 && m.y >= po.ty0 && m.y < po.ty1) m.by = 'lid';   // (its lamps turn gold when the Lid has let go)
  X.marks.push({ type: 'water', x: po.tx0 + D.flue[0], y: po.ty0 + 12, w: D.flue[1] - D.flue[0] + 1, h: 11, deep: true }, { type: 'dlamp', x: po.tx0 + D.flue[0], y: po.ty0 + 17, by: 'lid' });
} };
