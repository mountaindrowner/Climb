// The dark room (phase 21, build 146; docs/phase21-sheet.md 6): the arena of the Firmament's miniboss, the Night-Lantern
// (src/side/nightlantern.js). West of the gnomon, off its half-way floor: a dome with no window, where the astronomers sat on
// clouded nights and had their sky brought round for them indoors.
//   the way in   through the gnomon's west wall, on the level; and at the end of it a curtain. No light goes by the curtain, so
//                from behind it all of the room can be seen and nothing in it reaches him
//   the steps    two of them, up each side; the upper one is the curtain's sill
//   the floor    long and level, their seats along the back of it, tipped back to look up
// Set in after every other room, so a save's rooms keep their order.
import { mark, EMPTY, ROCK } from '../rooms.js';
// columns and rows of the room. mid: the column whose west edge is the 0 all of his is measured from; low: the row he stands at on
// the floor; sill: the row of the curtain's; way: the first column of the way in; door: how many rows high it is; lead: the column he lets the lead fall at
export const DARK = { w: 80, h: 46, mid: 48, low: 4, sill: 14, way: 75, door: 8, lead: 54 };
// the same in pixels, x from the middle, y from the floor. wall: how far out it is; over spring it goes over, upto more; step: how far out each begins, and how high it is
export const DOME = { wall: 216, spring: 150, upto: 184, step: [[152, 40], [184, 80]], top: 330, lead: (DARK.lead + 0.5 - DARK.mid) * 8 };
const O = DOME, D = DARK;
export const inside = (x, y) => { const a = Math.abs(x); return a < O.wall && (y < O.spring || (a / O.wall) ** 2 + ((y - O.spring) / O.upto) ** 2 < 1); };
// is there anything there that light does not go through. (The curtain is one)
export const solid = (x, y) => { const a = Math.abs(x); return y < 0 || a > O.step[0][0] && y < O.step[0][1] || a > O.step[1][0] && y < O.step[1][1] || !inside(x, y); };
export const under = x => { const a = Math.abs(x); return a > O.step[1][0] ? O.step[1][1] : a > O.step[0][0] ? O.step[0][1] : 0; };
// (any tile the dome goes through is open; the arch of cut stone drawn round it hides the corners: nightlantern-draw.js)
export const tileOf = (x, y) => {
  if (x >= D.way) return y >= D.sill && y < D.sill + D.door ? EMPTY : ROCK;
  const X = (x - D.mid) * 8 + 4, Y = (y - D.low) * 8 + 4; if (y >= D.h - 1) return ROCK;
  return [[0, 0], [-3.9, -3.9], [3.9, -3.9], [-3.9, 3.9], [3.9, 3.9]].some(([a, b]) => !solid(X + a, Y + b)) ? EMPTY : ROCK; };
const cutAll = set => { for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) set(x, y, tileOf(x, y)); };
function darkroom(){
  const r = { w: D.w, h: D.h, marks: [], tiles: Array.from({ length: D.h }, () => new Array(D.w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  mark(r, 'deco', 78, D.sill, { kind: 'ringplate', says: 'FOR CLOUDED NIGHTS. KEEP THE CURTAIN SHUT.' });
  mark(r, 'chest', D.lead, D.low, { holds: 'relic:leadstar', prize: 'nightlantern', look: 'lead' });   // (items.js: not there at all until he lets it fall)
  r.title = 'THE DARK ROOM'; return r;
}
// the curtain, for what looks for him from outside it (the gnomon's lenses): is this place on it
let HUNG = null;
export const cloth = (x, y) => !!HUNG && Math.abs(x - (HUNG.tx0 + D.way + 0.6) / 2) < 0.35 && y > (HUNG.ty0 + D.sill) / 2 && y < (HUNG.ty0 + D.sill + D.door) / 2;
export const far = { build(X){
  const gn = X.roomOf('gnomon'); if (!gn) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((gn.tx0 - X.X0) / 40 - 2, (gn.ty0 - X.Y0) / 23, darkroom, { mini: 'nightlantern', swept: true }); cutAll((x, y, v) => X.set(r.tx0 + x, r.ty0 + y, v));   // (as it was cut: no lumps in it)
  HUNG = r;
  for (let x = 0; x <= 1; x++) for (let y = 0; y < D.door; y++) X.set(gn.tx0 + x, gn.ty0 + D.sill + y, E);   // through the gnomon's west wall, at its half-way floor
} };
