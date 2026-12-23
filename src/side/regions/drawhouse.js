// The Draw-house (phase 21, build 135; docs/phase21-sheet.md 1): the arena of the Roots' miniboss, the Hauler
// (src/side/hauler.js). Under the well, and beside its foot: the vault where the Well's water was drawn before it was
// carried up. In by a hatch in the well's floor, down a flue, on to a landing over the vault's west end: from there he
// is seen walking his round before he can be reached.
//   the vault   long and low, no wider than it needs to be for two buckets on a yoke. A draw-hatch in the floor at each
//               end (level with each other), and the floor falling from both to a channel across the middle. Downhill
//               his buckets carry him on; uphill they hardly do
// It is no wing and has no gate: nothing in it is needed to climb. The hatch is open from the first; the stone of the
// flue's sides is what he comes back up by.
import { mark, EMPTY, ROCK } from '../rooms.js';
export const HOUSE = { x: 350, w: 90, h: 23, flue: [2, 5], land: 13, lip: 18, end: 6, low: 2,   // land: the landing's row; lip: its last column; end: the floor at either end; low: the channel's
  // the floor's height by column: [from this column, the row he stands at]
  floor: [[19, 6], [37, 5], [41, 4], [45, 3], [49, 2], [58, 3], [62, 4], [66, 5], [70, 6]], hatch: [25, 82], roof: 20, east: 87 };
export const heightAt = c => { let h = HOUSE.end; for (const [x, y] of HOUSE.floor) if (c >= x) h = y; return h; };
function drawhouse(){
  const w = HOUSE.w, h = HOUSE.h, r = { w, h, marks: [], tiles: Array.from({ length: h }, () => new Array(w).fill(ROCK)) }, put = (x, y, v) => { r.tiles[y][x] = v; };
  const cut = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, EMPTY); };
  // the flue, a sill of its own stone half-way up it; the landing; the vault, its roof lower over the landing's end
  cut(HOUSE.flue[0], HOUSE.land, HOUSE.flue[1], h - 1); put(HOUSE.flue[0], HOUSE.land + 5, ROCK); put(HOUSE.flue[0] + 1, HOUSE.land + 5, ROCK);
  cut(HOUSE.flue[0], HOUSE.land, HOUSE.lip, HOUSE.land + 5); put(HOUSE.flue[0], HOUSE.land + 5, ROCK); put(HOUSE.flue[0] + 1, HOUSE.land + 5, ROCK);
  for (let x = HOUSE.lip + 1; x <= HOUSE.east; x++) cut(x, heightAt(x), x, HOUSE.roof);
  // the vault's ribs: the roof springs from them, a row or two at a time, never in the way of a bucket
  for (const x of [36, 53, 70]){ for (let a = -3; a <= 3; a++) put(x + a, HOUSE.roof, ROCK); for (let a = -1; a <= 1; a++) put(x + a, HOUSE.roof - 1, ROCK); }
  const deco = (kind, x, y, more) => mark(r, 'deco', x, y, { kind, ...more });
  // on the landing: what he leaves, shut while he walks (items.js: a prize); the keepers' words
  mark(r, 'chest', 12, HOUSE.land, { holds: 'relic:pad', prize: 'hauler' }); mark(r, 'torch', 8, HOUSE.land + 4); deco('keepline', 16, HOUSE.land, { says: 'TWO ROUNDS A DAY. ONE OF US STILL WALKS THEM.' });
  deco('yokes', 39, 5); deco('trough', 62, 4); deco('yokes', 73, 6); deco('tidemark', 53, 3);
  for (const x of [22, 36, 53, 70, 86]) mark(r, 'torch', x, Math.min(heightAt(x) + 9, 14));
  mark(r, 'crystal', 47, 3); mark(r, 'crystal', 87, 6); mark(r, 'crystal', 3, HOUSE.land);
  r.title = 'THE DRAW-HOUSE'; return r;
}
export const far = { left: 0, right: 0, build(X){
  const well = X.roomOf('well'); if (!well) return; const { EMPTY: E, LEDGE: L, ROCK: R } = X.tile;
  // (its column is not a room's: it begins ten tiles inside the well's foot's own, which gives it up. seams.js wellfoot)
  const r = X.addRoom((HOUSE.x - X.X0) / 40, (well.ty0 - X.Y0) / 23 - 1, drawhouse, { mini: 'hauler' });
  // the wear has had its way with the walls and the roof; the floor he walks is swept, and the flue and the landing are as cut
  for (let x = HOUSE.lip + 1; x <= HOUSE.east; x++){ const f = heightAt(x); X.set(r.tx0 + x, r.ty0 + f - 1, R); for (let y = f; y <= f + 13; y++) X.set(r.tx0 + x, r.ty0 + y, E); }
  for (const m of X.marks) if (m.type === 'torch' && m.mount === 'stand' && m.x > r.tx0 + HOUSE.lip && m.x <= r.tx0 + HOUSE.east && m.y >= r.ty0 && m.y < r.ty0 + HOUSE.h) m.base = r.ty0 + heightAt(m.x - r.tx0);   // (their stands on the swept floor)
  for (let x = HOUSE.flue[0]; x <= HOUSE.lip; x++) X.set(r.tx0 + x, r.ty0 + HOUSE.land - 1, R);
  for (let x = HOUSE.flue[0]; x <= HOUSE.flue[1]; x++){ for (let y = HOUSE.land; y < HOUSE.h; y++) if (!(y === HOUSE.land + 5 && x < HOUSE.flue[0] + 2)) X.set(r.tx0 + x, r.ty0 + y, E); X.set(r.tx0 + x, well.ty0, E); X.set(r.tx0 + x, well.ty0 + 1, L); }
  // the well's own bucket, on its chain up the middle of the shaft between the shelves. It hangs at the bottom while the
  // Hauler carries; when he has put his down it goes again (main.js miniDead), up to the grotto's door and back
  X.marks.push({ type: 'mover', kind: 'lift', x: well.tx0 + 22.5, y: well.ty0 + 20, ay: 18, ax: 0, period: 15, ph: -0.25, key: 'hauler', look: 'bucket', w: 3.5, scoop: true });
} };
