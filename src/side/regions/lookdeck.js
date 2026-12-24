// The Lookout's deck (phase 21, build 138; docs/phase21-sheet.md 4): the arena of the Tempest's miniboss, the Lookout
// (src/side/lookout.js). A railed platform on the tops of four masts, east of the crossing, open to the storm: in by a
// door off the crossing's last plank, on to a landing over it, from where he is seen at work before he can be reached.
//   the crag     down from the landing in steps, and back up by them
//   the deck     long and level, planks on four masts, bolted to the rock at both ends. His spindle is in the middle
//   the masts    each with a chain on it that can be struck from the deck (lookout-draw.js draws both)
//   under it     whoever drops through the planks: the masts' feet, and blocks at either end to come back up by
// It has no gate and nothing shuts him in. What it changes: a mast comes down with him in the
// crossing's last gap, from the old deck at the bottom up to the last plank, and its spars are a way back up (SPARS): a fall
// there no longer means going round to the first of the rising air.
import { mark, EMPTY, ROCK, LEDGE } from '../rooms.js';
export const DECK = { w: 80, h: 40, land: 32, floor: 16, under: 4, lip: 6, x0: 16, x1: 76, mid: 46, roof: 38, masts: [-196, -112, 112, 196],   // land, floor, under: the rows he stands on; lip: the landing's last column; masts: pixels either side of the spindle
  steps: [[7, 9, 28], [10, 12, 24], [13, 15, 20]], blocks: [[12, 15, 8], [16, 19, 12], [69, 72, 8], [73, 76, 12]] };              // [first column, last, the row he stands on]
export const MAST = { foot: [64.4, 2], head: [69.2, 39.4] }, SPARS = [6, 10, 14, 18, 22, 26, 30, 34].map((y, n) => [MAST.foot[0] + (MAST.head[0] - MAST.foot[0]) * (y - 2) / 37.4 + (n % 2 ? 0.9 : -0.9), y]);   // in the crossing's own columns and rows: the fallen mast, and the middle and top of each spar
function lookdeck(){
  const w = DECK.w, h = DECK.h, r = { w, h, marks: [], open: true, tiles: Array.from({ length: h }, () => new Array(w).fill(ROCK)) }; cutAll((x, y, v) => { r.tiles[y][x] = v; });
  const deco = (kind, x, y, more) => mark(r, 'deco', x, y, { kind, ...more });
  deco('keepline', 4, DECK.land, { says: 'WATCH FOR IT. POINT TO WHERE IT COMES FROM.' });
  mark(r, 'chest', 74, DECK.floor, { holds: 'relic:pin', prize: 'lookout' });
  mark(r, 'torch', 1, DECK.land + 4); mark(r, 'torch', 14, DECK.floor + 9); mark(r, 'crystal', 30, DECK.under); mark(r, 'crystal', 60, DECK.under);
  r.title = 'THE LOOKOUT\'S DECK'; return r;
}
// the room as it is drawn, tile by tile: used when it is made, and again once the wear has been at it
function cutAll(set){
  const cut = (x0, y0, x1, y1, v = EMPTY) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v); };
  cut(0, DECK.land, DECK.lip, DECK.roof - 1); for (const [a, b, y] of DECK.steps) cut(a, y, b, DECK.roof - 1);
  cut(DECK.x0, DECK.floor, DECK.x1, DECK.roof - 1); cut(DECK.x0, DECK.floor - 1, DECK.x1, DECK.floor - 1, LEDGE);
  cut(12, DECK.under, DECK.x1, DECK.floor - 2); for (const [a, b, y] of DECK.blocks) cut(a, DECK.under, b, y - 1, ROCK);
}
export const far = { left: 0, right: 0, build(X){
  const cr = X.roomOf('crossing'); if (!cr) return; const { EMPTY: E, ROCK: R } = X.tile;
  const r = X.addRoom((cr.tx1 - X.X0) / 40, (cr.ty0 + 6 - X.Y0) / 23, lookdeck, { mini: 'lookout', open: true });
  // the wear has had the walls: the steps, the deck, what is over it and the way back up are as they were drawn
  cutAll((x, y, v) => { if (y < DECK.roof - 1) X.set(r.tx0 + x, r.ty0 + y, v); }); for (let x = 0; x <= DECK.lip; x++) X.set(r.tx0 + x, r.ty0 + DECK.land - 1, R); for (const [a, b, y] of DECK.steps) for (let x = a; x <= b; x++) X.set(r.tx0 + x, r.ty0 + y - 1, R); for (let x = 12; x <= DECK.x1; x++) X.set(r.tx0 + x, r.ty0 + DECK.under - 1, R);
  for (let y = 0; y < 5; y++) X.set(r.tx0 + DECK.x1 + 1, r.ty0 + DECK.floor - 1 + y, R);
  // the door: off the crossing's last plank, through its east wall
  for (let x = 1; x <= 4; x++){ X.set(r.tx0 - x, r.ty0 + DECK.land - 1, R); for (let y = 0; y < 6; y++) X.set(r.tx0 - x, r.ty0 + DECK.land + y, E); }
  SPARS.forEach(([x, y], n) => X.marks.push({ type: 'mover', kind: 'still', x: cr.tx0 + x - 0.5, y: cr.ty0 + y, w: 2.8, look: 'spar', key: 'lookout', n }));
} };
