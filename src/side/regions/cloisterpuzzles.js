// The Cloister's three puzzles (phase 22, build 148; docs/phase22-sheet.md): one in the Cloister, one in each of its
// wings. As the first three are (regions/rootspuzzles.js): worked out, not fought and not jumped, made of what the place
// does already, and nobody says how. Set into the rooms last of all, so nothing that was there has moved.
//   the ringers' rope (the belfry)    a door into the ringers' loft, high in the tower. Every other door in the house turns
//                                     on the bell's beat; this one never does. It turns on a stroke somebody has rung, and
//                                     shuts again at the bell's own next. The bell's rope, led over a wheel, hangs before it
//   let it stand (the copying hall)   a leaf stretched in a frame across the mouth of a carrel. Nothing passes it. Struck,
//                                     it is scraped and begun again. Blotted, and left alone, it is spoiled: the novice who
//                                     writes it takes it down to burn it, and until he has hung another there is no leaf.
//                                     Across the bay another novice has a leaf under a jar that drips: he does nothing else
//   the alarm, used (the casting floor) a shutter that closes no door: when it is out it is a shelf, across the shaft up to
//                                     the founders' gallery. Its weight is slow to wind, and winds only while something
//                                     rings: a touch of iron rings for less than it needs. A long tongue hung beside a bell
//                                     that was never sent out, once it is swinging, rings it again and again
// Solved, each is a gate with a key in his save (main.js 'solved'). When the Toll has fallen the ringers' door stands open
// like every other of the house's; when the Cracked Bell has, the shelf's weight is down for good.
import { EMPTY, ROCK, SLUICE, room, mark } from '../rooms.js';
import { three, pix, mesh, INK, hash } from './rootspuzzles.js';

// where each is, in its room's own tiles
export const ROPE = { room: 'belfry', floor: 56, in: [3, 11], door: 12, dw: 2, dh: 7, sill: 17, x: 15, foot: 57, bell: 62.2, chest: 5, open: 2.8 };   // open: how long a stroke of his holds the door (the bell's own next stroke shuts it: props.js)
export const PAGE = { room: 'hall', x: 43, w: 3, floor: 1, bay: [32, 51], h: 6, in: [46, 51], chest: 49, novice: 41.2, pot: 36.9, other: 33.2, jar: 31.4, blot: 39, stay: 3, splash: 2.9 };   // stay: how long a blot has to stand before he gives the leaf up; splash: how far a blot's dive throws its ink
export const SHELF = { room: 'casting', flue: [3, 10], y: 19, x: 3, w: 4, from: 13, wind: 4.5, slide: 1.1, long: 29, tip: 9, blank: 26, loft: 'patternloft', floor: 7, in: [3, 36], top: 16, chest: 33 };   // wind: how long it has to ring before the weight is up; a touch of iron rings for 3.6 (main.js RING)
export const KEYS = ['ringers', 'leaf', 'alarm'];

// the founders' gallery: where the patterns of the bells were kept, over the casting floor
function patternloft(){
  const r = room(), S = SHELF, cut = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; };
  cut(0, 0, 39, 22, ROCK); cut(S.flue[0], 0, S.flue[1], S.top, EMPTY); cut(S.in[0], S.floor, S.in[1], S.top, EMPTY);
  const deco = (kind, x, y) => mark(r, 'deco', x, y, { kind });
  for (const [k, x, y] of [['tongues', 15, S.floor], ['moldhalf', 21, S.floor], ['moldhalf', 25, S.floor], ['ingots', 29, S.floor], ['crucible', 19, S.top], ['crucible', 27, S.top]]) deco(k, x, y);
  mark(r, 'chest', S.chest, S.floor, { holds: 'shards' }); mark(r, 'crystal', 36, S.floor); mark(r, 'torch', 13, S.floor + 5); mark(r, 'torch', 31, S.floor + 5);
  r.title = 'THE BELL-FOUNDRY'; r.gate = 'breaker'; r.look = 'foundry'; return r;
}

export const far = { left: 0, right: 0, build(X){
  const at = (R, x, y) => [R.tx0 + x, R.ty0 + y];
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => { const [a, b] = at(R, x, y); X.marks.push({ type, x: a, y: b, ...more }); };
  const gate = (R, x, y, w, h, key, more = {}) => { fill(R, x, y, x + w - 1, y + h - 1, SLUICE); put(R, 'gate', x, y, { w, h, key, puzzle: true, ...more }); };
  const inRoom = (R, m, type) => m.type === type && m.x >= R.tx0 && m.x < R.tx1 && m.y >= R.ty0 && m.y < R.ty1;
  // ---- the belfry: the loft built out of the west wall, a sill before its door, over the landing to the cloister walk
  const bf = X.roomOf('belfry'); if (bf){ const B = ROPE, f = B.floor;
    fill(bf, 2, f - 2, B.sill, f - 1, ROCK); fill(bf, 2, f, B.door + B.dw - 1, f + 8, ROCK); fill(bf, B.in[0], f, B.in[1], f + 6, EMPTY); fill(bf, B.door + B.dw, f, B.sill + 2, f + 6, EMPTY);
    gate(bf, B.door, f, B.dw, B.dh, 'ringers', { fallen: true });
    put(bf, 'bellpull', B.x, B.foot, { key: 'ringers' }); put(bf, 'chest', B.chest, f, { holds: 'shards' }); put(bf, 'crystal', B.in[1] - 1, f);
  }
  // ---- the copying hall: a carrel under the corbel at the east end of the middle bay's floor The
  // corbel is the way on through the bay and stays at the height it was: the bay's floor is a row lower instead
  const ha = X.roomOf('hall'); if (ha){ const G = PAGE, top = G.floor + G.h;
    fill(ha, G.x, top - 2, G.in[1], top - 1, EMPTY); fill(ha, G.x, top, G.in[1], top, ROCK); fill(ha, G.in[0], G.floor, G.in[1], top - 1, EMPTY);
    fill(ha, G.bay[0], G.floor, G.bay[1], G.floor, EMPTY); for (const m of X.marks) if (m.type !== 'keep' && m.x >= ha.tx0 + G.bay[0] && m.x <= ha.tx0 + G.bay[1] && m.y === ha.ty0 + G.floor + 1) m.y--;
    gate(ha, G.x, G.floor, G.w, G.h, 'leaf');
    put(ha, 'leaf', G.x + 1, G.floor, { key: 'leaf' }); put(ha, 'novice', G.novice, G.floor, { key: 'leaf' }); put(ha, 'novice', G.other, G.floor, { key: 'jar' });
    put(ha, 'chest', G.chest, G.floor, { holds: 'shards' }); put(ha, 'crystal', G.in[1], G.floor);
    for (const m of X.marks) if (inRoom(ha, m, 'blot') && Math.abs(m.x - ha.tx0 - 40) < 2) m.x = ha.tx0 + G.blot; else if (inRoom(ha, m, 'urn') && m.x === ha.tx0 + 47) m.x = ha.tx0 + 30, m.y = ha.ty0 + 14;   // (the urn that stood in the carrel is on the corbel over the other end)
  }
  // ---- the casting floor: the shaft up through its roof, over the hoist's west gallery; the shelf; the long tongue
  const cs = X.roomOf('casting'); if (cs){ const S = SHELF;
    const lo = X.addRoom((cs.tx0 - X.X0) / 40, (cs.ty0 + 23 - X.Y0) / 23, patternloft);
    for (const [R, y0, y1] of [[cs, 13, 22], [lo, 0, S.top - 1]]){ fill(R, S.flue[0], y0, S.flue[1], y1, EMPTY); fill(R, 0, y0, S.flue[0] - 1, y1, ROCK); }
    fill(cs, S.flue[1] + 1, 20, 15, 22, ROCK); fill(lo, S.flue[1] + 1, 0, S.in[1], S.floor - 1, ROCK); fill(lo, S.flue[1] + 1, S.floor, S.in[1], S.floor + 6, EMPTY);
    for (const [R, y0, y1] of [[cs, 13, 19]]) fill(R, S.flue[0], y0, S.flue[1] + 2, y1, EMPTY);
    put(cs, 'mover', S.x + S.w / 2 - 0.5, S.y, { kind: 'free', w: S.w, key: 'alarm', look: 'own', out: true });
    put(cs, 'longshelf', S.flue[0] + 4, S.from, { key: 'alarm' }); put(cs, 'longtongue', S.long, S.tip, { key: 'alarm' });
    for (let k = X.marks.length - 1; k >= 0; k--){ const m = X.marks[k]; if (inRoom(cs, m, 'deco') && m.kind === 'crucible' && m.x === cs.tx0 + 30) X.marks.splice(k, 1); }   // (the long tongue hangs where a crucible did)
  }
} };

// ---- what is in them, painted
let TEX = null;
const LEAF = [PAGE.w * 8, PAGE.h * 8];
const texes = T3 => TEX || (TEX = {
  // the bell's rope: two strands; and its end, bound in red wool where the hands go
  rope: pix(T3, 3, 8, f => { for (let y = 0; y < 8; y++){ f(INK, 0, y, 3, 1); f(y % 4 < 2 ? '#ead4aa' : '#b86f50', y % 4 < 2 ? 0 : 1, y, 2, 1); } }),
  sally: pix(T3, 7, 30, f => { f(INK, 2, 0, 3, 9); f('#ead4aa', 3, 0, 1, 8); f(INK, 1, 8, 5, 22); f(INK, 0, 10, 7, 16); for (let y = 9; y < 27; y++){ const w = y < 11 || y > 24 ? 3 : 5, c = ['#e43b44', '#a22633', '#fff2d0'][Math.floor((y + 1) / 4) % 3]; f(c, 3 - (w >> 1), y, w, 1); f(c === '#a22633' ? '#e43b44' : '#fff2d0', 3 - (w >> 1), y, 1, 1); } f('#ead4aa', 2, 27, 3, 2); }),
  // the ringers' door: the house's planks and iron, and the red wool of the rope nailed across it
  door: pix(T3, ROPE.dw * 8, ROPE.dh * 8, f => { const W = ROPE.dw * 8, H = ROPE.dh * 8; f(INK, 0, 0, W, H); for (let x = 1; x < W - 1; x += 5){ f('#733e39', x, 1, 4, H - 2); f('#b86f50', x, 1, 1, H - 2); } for (const y of [5, H - 9]){ f(INK, 0, y - 1, W, 5); f('#5a6988', 1, y, W - 2, 3); f('#8b9bb4', 1, y, W - 2, 1); f('#c0cbdc', 3, y + 1, 1, 1); f('#c0cbdc', W - 4, y + 1, 1, 1); }
    f(INK, 4, 15, 8, 17); for (let y = 16; y < 31; y++) f(['#e43b44', '#a22633', '#fff2d0'][Math.floor(y / 3) % 3], 5, y, 6, 1); f(INK, 7, 14, 2, 3); f('#ead4aa', 7, 13, 2, 2); }),
  // the frame a leaf is stretched in: dark wood, a peg at each corner
  frame: pix(T3, LEAF[0] + 4, LEAF[1], (f, no) => { const W = LEAF[0] + 4, H = LEAF[1]; f(INK, 0, 0, W, H); f('#733e39', 1, 1, W - 2, H - 2); f('#b86f50', 1, 1, W - 2, 1); f('#b86f50', 1, 1, 1, H - 2); f(INK, 3, 3, W - 6, H - 6); no(4, 4, W - 8, H - 8); for (const [x, y] of [[1, 1], [W - 4, 1], [1, H - 4], [W - 4, H - 4]]){ f(INK, x, y, 3, 3); f('#8b9bb4', x + 1, y + 1, 1, 1); } }),
  pot: pix(T3, 18, 17, f => { f(INK, 1, 4, 16, 9); f('#3a4466', 2, 5, 14, 6); f('#5a6988', 2, 5, 14, 1); f('#8b9bb4', 3, 6, 1, 4); f(INK, 0, 3, 18, 2); f('#5a6988', 1, 3, 16, 1); for (const x of [2, 8, 14]) f(INK, x, 12, 2, 5); for (let x = 3; x < 15; x += 2) f(['#f77622', '#feae34', '#e43b44'][x % 3], x, 1 + (x % 4 ? 1 : 0), 2, 2); f(INK, 3, 0, 12, 1); f('#fee761', 7, 1, 2, 1); }),
  flame: pix(T3, 12, 16, f => { for (let y = 0; y < 16; y++){ const w = Math.max(1, Math.round((1 - Math.abs(y - 11) / 12) * 9)), x = 6 - (w >> 1) + (y < 6 ? (y % 3) - 1 : 0); f(y < 5 ? '#e43b44' : '#f77622', x, y, w, 1); if (y > 6 && w > 3) f(y > 10 ? '#fee761' : '#feae34', x + 2, y, w - 4, 1); } }),
  // a jar of ink on its side, a drop at its lip
  jar: pix(T3, 13, 10, f => { f(INK, 0, 1, 10, 9); f('#5a6988', 1, 2, 8, 6); f('#8b9bb4', 1, 2, 8, 1); f('#3a4466', 1, 7, 8, 1); f(INK, 9, 2, 4, 6); f('#262b44', 10, 3, 2, 4); }),
  drop: pix(T3, 3, 5, f => { f(INK, 1, 0, 1, 5); f(INK, 0, 2, 3, 3); f('#5a6988', 1, 3, 1, 1); }),
  easel: pix(T3, 16, 30, f => { f(INK, 7, 0, 2, 30); for (let y = 6; y < 30; y++){ f(INK, 7 - Math.floor((y - 6) / 4), y, 2, 1); f(INK, 8 + Math.floor((y - 6) / 4), y, 2, 1); } f(INK, 0, 21, 16, 3); f('#b86f50', 1, 22, 14, 1); }),
  sheet: pix(T3, 14, 19, f => { f(INK, 0, 0, 14, 19); f('#fff2d0', 1, 1, 12, 17); f('#ead4aa', 1, 16, 12, 2); for (let y = 4; y < 15; y += 3) f('#b8936a', 3, y, 6 + (y % 2) * 2, 1); }),
  spoiled: pix(T3, 14, 19, f => { f(INK, 0, 0, 14, 19); f('#fff2d0', 1, 1, 12, 17); f('#ead4aa', 1, 16, 12, 2); for (let y = 4; y < 15; y += 3) f('#b8936a', 3, y, 6 + (y % 2) * 2, 1); f('#262b44', 4, 6, 7, 7); f('#262b44', 5, 5, 5, 11); f('#262b44', 3, 8, 9, 3); f('#3a4466', 6, 7, 2, 2); }),
  quill: pix(T3, 8, 10, f => { f(INK, 0, 8, 2, 2); for (let k = 0; k < 7; k++){ f(INK, k, 7 - k, 4, 3); f(k % 3 ? '#fff2d0' : '#c0cbdc', k + 1, 7 - k, 2, 2); } }),
  // the shelf: a shutter's iron, lying flat, a lip along its end
  shelf: pix(T3, 40, 8, f => { f(INK, 0, 0, 40, 8); f('#5a6988', 1, 1, 38, 2); f('#8b9bb4', 1, 1, 38, 1); f('#3a4466', 1, 3, 38, 4); for (let x = 5; x < 36; x += 7) f(INK, x, 3, 1, 4); for (let x = 2; x < 38; x += 7) f('#c0cbdc', x, 4, 1, 1); f(INK, 35, 0, 5, 8); f('#b86f50', 36, 1, 3, 6); f('#feae34', 36, 1, 3, 1); }),
  slot: pix(T3, 10, 18, f => { f(INK, 0, 0, 10, 18); f('#3a4466', 1, 1, 8, 16); f('#5a6988', 1, 1, 8, 1); f(INK, 1, 5, 9, 9); for (const y of [2, 15]) for (const x of [2, 7]) f('#c0cbdc', x, y, 1, 1); }),
  // its weight: a block of founder's iron on a chain, and the wheel the chain goes over
  weight: pix(T3, 14, 20, f => { f(INK, 5, 0, 4, 4); f('#8b9bb4', 6, 1, 2, 2); f(INK, 0, 3, 14, 17); f('#5a6988', 1, 4, 12, 15); f('#8b9bb4', 1, 4, 12, 1); f('#8b9bb4', 1, 4, 1, 15); f('#3a4466', 2, 16, 10, 2); f(INK, 4, 8, 6, 5); f('#feae34', 5, 9, 4, 3); f('#b86f50', 5, 11, 4, 1); }),
  wheel: pix(T3, 14, 14, f => { for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++){ const d = Math.hypot(x - 6.5, y - 6.5); if (d < 7) f(d > 5.8 ? INK : d > 4.4 ? '#8b9bb4' : d > 3.4 ? INK : Math.abs(x - 6.5) < 1 || Math.abs(y - 6.5) < 1 ? '#5a6988' : INK, x, y); } }),
  link: pix(T3, 4, 8, (f, no) => { f(INK, 0, 0, 4, 8); f('#8b9bb4', 1, 1, 2, 2); no(1, 0, 2, 1); f('#5a6988', 1, 5, 2, 2); }),
  // the long tongue: a clapper cast for a great bell. And the bell that was never sent out: no crack in it, and no tongue
  tongue: pix(T3, 14, 30, f => { f(INK, 5, 0, 4, 4); f('#c0cbdc', 6, 1, 2, 2); f(INK, 4, 3, 6, 17); f('#5a6988', 5, 4, 4, 15); f('#8b9bb4', 5, 4, 2, 15); f('#c0cbdc', 5, 5, 1, 10); f(INK, 0, 17, 14, 11); f(INK, 1, 16, 12, 14); f('#5a6988', 1, 18, 12, 9); f('#8b9bb4', 1, 18, 6, 6); f('#c0cbdc', 2, 19, 3, 3); f('#3a4466', 2, 26, 10, 2); f('#d77643', 3, 28, 8, 1); }),
  blank: pix(T3, 26, 30, f => { const half = y => y < 5 ? 5 + y : y < 20 ? 9 + Math.round((y - 5) * 0.1) : 11 + Math.min(1, y - 20); f(INK, 10, 0, 6, 4); f('#8b9bb4', 11, 1, 4, 2); for (let y = 3; y < 29; y++){ const h = half(y - 3); f(INK, 13 - h, y, h * 2, 1); if (y > 3) f(y > 24 ? '#8a5a3a' : '#a8713c', 14 - h, y, h * 2 - 2, 1); if (y > 5){ f('#e0a458', 15 - h, y, 2, 1); f('#733e39', 10 + h, y, 2, 1); } } f(INK, 2, 24, 22, 1); f('#e0a458', 3, 25, 9, 1); f(INK, 1, 28, 24, 2); f('#3e2731', 4, 28, 18, 1); }),
});
// a run of links between two heights
const chain = (e, k, T3, S, x, y0, y1, z, n) => { const L = e.links = e.links || {}, A = L[k] = L[k] || []; while (A.length < n){ const m = mesh(T3, texes(T3).link, 4, 8); S.add(m); A.push(m); } A.forEach((m, i) => { const y = y1 - 0.25 - i * 0.5; m.visible = y >= y0; m.position.set(x, y, z); }); };
// the great leaf: written as far as it is written, and blotted as far as it is blotted (painted afresh when either has moved)
const paintLeaf = (g, p, s) => { const [W, H] = LEAF, f = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; f('#fff2d0', 0, 0, W, H); f('#ead4aa', 0, H - 5, W, 5); f('#ead4aa', W - 3, 0, 3, H); f('#e0c090', W - 1, 0, 1, H);
  f('#e43b44', 4, 5, 5, 6); f('#fff2d0', 6, 7, 1, 2); const rows = 12, n = p * rows; for (let k = 0; k < rows; k++){ if (k > n) break; const x0 = k < 2 ? 10 : 4, full = W - 5 - x0 - Math.floor(hash(k, 5) * 4), w = Math.round(full * Math.min(1, n - k)); for (let x = 0; x < w; x++) if (hash(x, k) > 0.16) f('#8a6a52', x0 + x, 6 + k * 3); }
  if (s > 0) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const a = Math.atan2(y - 28, x - 9), d = Math.hypot((x - 9), (y - 28) * 0.8), r = (5 + 9 * Math.min(1, s)) * (0.8 + 0.28 * Math.sin(a * 5 + 1) + 0.12 * Math.sin(a * 11)); if (d < r || (s > 0.3 && x > 5 && x < 8 && y > 28 && y < 30 + 16 * s) || (s > 0.6 && x > 11 && x < 14 && y > 30 && y < 32 + 9 * s)) f(d < r - 4 ? INK : '#262b44', x, y); } };

export const NOVICE = { write: 22, scrape: 0.9, take: 0.7, walk: 1.5, burn: 1.3, hang: 0.7, drip: 9, look: 1.6 };
const struck = { guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } };
export const enemies = {
  bellpull: { ai: 'bellpull', own: true, prop: true, hp: 99, w: 0.3, h: 2.4, color: 0xe43b44, fly: false, ...struck },
  leaf: { ai: 'leaf', own: true, prop: true, noAim: true, hp: 99, w: 0.8, h: 3, color: 0xfff2d0, fly: false, ...struck },
  // a novice of the Scriptorium: he fights nobody. He has the leaf to keep
  novice: { ai: 'novice', harmless: true, hp: 99, w: 0.6, h: 1.9, color: 0x5a6988, fly: false, art: 'px_acolyte', tint: 0xe8d8c0, glow: 0x33261c },
  longshelf: { ai: 'longshelf', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0x5a6988, fly: false },
  longtongue: { ai: 'longtongue', own: true, noAim: true, prop: true, hp: 99, w: 0.45, h: 1.8, color: 0x5a6988, fly: true, word: 'Struck by iron', ...struck },
};
// a novice's walk from where he is to a place on his floor: true when he is there
const goTo = (e, x, dt, c, frac) => { const d = x - e.x; if (Math.abs(d) < 0.06) return true; e.face = Math.sign(d); e.x += Math.sign(d) * Math.min(Math.abs(d), NOVICE.walk * dt); c.anim(e, 'walk', frac % 1); return false; };
const LONG = { L: 0, w: 2.1, amp: 0.5, damp: 0.05, back: 0.9, still: 0.14 };   // the long tongue: how fast it swings, how far it is thrown, what each second and each stroke takes off it
export const ai = {
  bellpull(e, P, dt, c){
    const T = c.T, key = e.mk.key, B = ROPE, ox = e.mk.x - B.x, oy = e.mk.y - B.foot, kept = c.RULE.gates.has(key), x0 = (ox + B.door) * T, x1 = x0 + B.dw * T, y0 = (oy + B.floor) * T; e.st = 'idle';
    e.cool = Math.max(0, (e.cool || 0) - dt); e.open = Math.max(0, (e.open || 0) - dt);
    // a hand on the rope: the bell is rung now, and its beat goes on from this stroke
    if (e.struck){ e.struck = false; if (e.cool <= 0){ e.cool = 0.7; e.pull = 1; e.open = B.open; c.events.push({ type: 'pull', key, at: { x: (x0 + x1) / 2, y: y0 + 1.5 } }); } }
    const inWay = P.x + 0.4 > x0 && P.x - 0.4 < x1 && P.y < y0 + B.dh * T && P.y + (P.h || 2.4) > y0, up = c.RULE.fallen || e.open > 0 || (inWay && e.was);
    c.RULE.lift[key] = up ? B.dh : 0; e.was = up || kept;
    if (!kept && P.x < x0 - 0.1 && P.x > (ox + B.in[0]) * T - 0.5 && P.y > y0 - 0.3 && P.y < y0 + 3) c.events.push({ type: 'solved', key, at: { x: x0, y: y0 + 1.5 } });
    e.pull = Math.max(0, (e.pull || 0) - dt * 1.1); const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene; e.n = Math.round((B.bell - B.foot - 3) * T / 0.5); e.g = new T3.Group(); e.bits = []; for (let k = 0; k < e.n; k++){ const m = mesh(T3, X.rope, 3, 8, c.lit); e.g.add(m); e.bits.push(m); } e.sally = mesh(T3, X.sally, 7, 30, c.lit); e.g.add(e.sally); S.add(e.g); const hy = (oy + B.bell) * T, wh = mesh(T3, X.wheel, 14, 14, c.lit); wh.position.set(e.x + 0.4, hy, 0.0435); S.add(wh); e.wh = wh; for (let k = 0; k < 4; k++){ const m = mesh(T3, X.rope, 3, 8, c.lit); m.rotation.z = Math.PI / 2; m.position.set(e.x + 0.62 + k * 0.5, hy + 0.36, 0.0432); S.add(m); } e.dr = mesh(T3, X.door, B.dw * 8, B.dh * 8, c.lit); S.add(e.dr); }
    // the rope: it hangs, stirs a little, and leaps when it is pulled
    const hook = (oy + B.bell) * T, q = e.pull, dip = q > 0 ? -Math.sin(q * Math.PI) * 0.35 : 0, sway = Math.sin(e.age * 1.1) * 0.02 + q * Math.sin(e.age * 9) * 0.07; e.g.position.set(e.x, hook + dip, 0.044);
    e.bits.forEach((m, k) => { const u = (k + 0.5) / e.n; m.position.set(Math.sin(u * 2.2 + e.age * 2) * sway * 2 + sway * u * 3, -(k + 0.5) * 0.5, 0); }); e.sally.position.set(sway * 3.4, -(e.n * 0.5) - 15 / 16, 0.001); e.wh.rotation.z = q * 5;
    const top = B.dh * T, to = c.RULE.gates.has(key) || up ? 1 : 0; e.sw = (e.sw == null ? to : e.sw) + (to - (e.sw || 0)) * Math.min(1, dt * 12); e.dr.scale.x = Math.max(0.22, 1 - e.sw * 0.82); e.dr.position.set(x0 + B.dw * T / 2 * e.dr.scale.x, y0 + top / 2, 0.0125);   // (it opens inward, on its west side: what is seen of it then is its edge)
  },
  leaf(e, P, dt, c){
    const T = c.T, key = e.mk.key, G = PAGE, ox = e.mk.x - G.x - 1, x0 = (ox + G.x) * T, x1 = x0 + G.w * T, y0 = e.y, done = c.RULE.gates.has(key); e.st = 'idle';
    const N = e.N || (e.N = c.E.list.find(q => q.type === 'novice' && q.mk && q.mk.key === key)), near = Math.abs(P.x - e.x) < 14 && Math.abs(P.y - e.y) < 8, say = what => { if (near) c.events.push({ type: 'leaf', what, at: { x: x0 + 0.4, y: y0 + 1.6 } }); };
    if (!e.job){ e.job = 'write'; e.jt = 0; e.p = 0.35; e.s = 0; e.hung = true; } const go = j => { e.job = j; e.jt = 0; }; e.jt += dt; e.cool = Math.max(0, (e.cool || 0) - dt);
    // a blow, and a dash at it, are the same to it: a correction
    const dash = P.dashT > 0 && P.x > x0 - 0.75 && P.x < x0 && P.face > 0 && P.y < y0 + 3 && P.y + (P.h || 2.4) > y0; if (dash) e.struck = true;
    if (e.struck){ e.struck = false; if (!done && e.hung && e.cool <= 0 && (e.job === 'write' || e.job === 'see' || e.job === 'scrape')){ e.cool = 0.35; if (e.job !== 'scrape') say('scrape'); go('scrape'); } }
    // a blot has thrown itself on it
    if (!done && e.hung && (e.job === 'write' || e.job === 'see')) for (const q of c.E.list) if (q.type === 'blot' && q.alive && q.st === 'splash' && q.tm > 0.12 && q.tm < 0.4 && Math.abs(q.y - y0) < 1.2 && (q.face > 0 ? q.x < x0 + 0.2 && q.x + G.splash > x0 : false) && e.job === 'write'){ go('see'); e.s = 0.12; say('blot'); }
    const inGap = P.x + 0.42 > x0 && P.x - 0.42 < x1 && P.y < y0 + 3 && P.y + (P.h || 2.4) > y0;
    let show = null; const at = (ox + G.novice + 0.5) * T, pot = (ox + G.pot) * T + 0.9;
    if (done){ if (N){ if (goTo(N, at, dt, c, N.age * 1.1)){ N.face = -1; c.anim(N, 'stand', 0); } } e.p = Math.min(1, (e.p || 0) + dt / NOVICE.write); if (e.p >= 1) e.p = 0.5; e.s = 1; e.hung = false; }
    else if (e.job === 'write'){ e.p += dt / NOVICE.write; show = 'stand'; if (e.p >= 1){ e.p = 0.99; say('scrape'); go('scrape'); } }   // (he comes to the foot of it, and finds something)
    else if (e.job === 'scrape'){ e.p = Math.max(0, e.p - dt * 1.4); e.s = Math.max(0, e.s - dt * 1.6); show = 'attack'; if (e.jt > NOVICE.scrape && e.p <= 0 && e.s <= 0) go('write'); }
    // it is blotted, and nobody has touched it: he looks at it; and it is no good to him
    else if (e.job === 'see'){ e.s = Math.min(1, e.s + dt / G.stay); show = 'stand'; if (e.jt > G.stay){ go('take'); say('take'); } }
    else if (e.job === 'take'){ show = 'attack'; if (e.jt > NOVICE.take){ e.hung = false; e.carry = 'spoiled'; go('carry'); } }
    else if (e.job === 'carry'){ if (!N || goTo(N, pot, dt, c, N.age * 1.1)) go('burn'), say('burn'); }
    else if (e.job === 'burn'){ show = 'attack'; if (e.jt > 0.4) e.carry = ''; if (e.jt > NOVICE.burn){ e.carry = 'sheet'; go('back'); } }
    else if (e.job === 'back'){ if (!N || goTo(N, at, dt, c, N.age * 1.1)) go('hang'); }
    else if (e.job === 'hang'){ show = 'attack'; if (N) N.face = 1; if (e.jt > NOVICE.hang && !inGap){ e.hung = true; e.carry = ''; e.p = 0; e.s = 0; say('hang'); go('write'); } }
    if (N && show){ N.face = e.job === 'burn' ? -1 : 1; c.anim(N, show, show === 'attack' ? Math.min(0.5, (e.jt * 0.7) % 0.6) : 0); }
    c.RULE.lift[key] = !e.hung || done ? G.h : 0;
    if (!done && !e.hung && P.x > (ox + G.in[0]) * T + 0.2 && P.x < (ox + G.in[1] + 1) * T && Math.abs(P.y - y0) < 2) c.events.push({ type: 'solved', key, at: { x: x0 + 0.7, y: y0 + 1.6 } });
    // a blot that was put down: the ink is still on the floor, and it gathers again (it carries nothing the second time)
    if (!done) for (const q of c.E.list) if (q.type === 'blot' && !q.alive && q.dead > 7 && Math.abs(q.home.y - y0) < 0.6 && q.home.x > (ox + 29) * T && q.home.x < x0 && Math.abs(P.x - q.home.x) > 1.6){ q.alive = true; q.again = true; q.hp = q.d.hp; q.x = q.home.x; q.y = q.home.y; q.st = 'idle'; q.tm = 0; q.dead = 0; if (q.sprite) q.sprite.g.visible = true; }
    const T3 = three(); if (!T3) return; const S = c.E.scene, X = texes(T3);
    if (!e.g){ e.cv = document.createElement('canvas'); [e.cv.width, e.cv.height] = LEAF; e.tx = new T3.CanvasTexture(e.cv); e.tx.magFilter = e.tx.minFilter = T3.NearestFilter; e.tx.generateMipmaps = false;
      e.g = new T3.Group(); e.pg = mesh(T3, e.tx, LEAF[0], LEAF[1], c.lit); e.fr = mesh(T3, X.frame, LEAF[0] + 4, LEAF[1], c.lit); e.fr.position.z = 0.0002; e.g.add(e.pg); S.add(e.g); S.add(e.fr); e.qu = mesh(T3, X.quill, 8, 10); S.add(e.qu);
      const add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; }; add(mesh(T3, X.pot, 18, 17, c.lit), (ox + G.pot) * T, y0 + 8.5 / 16, 0.0285); e.fl = add(mesh(T3, X.flame, 12, 16), (ox + G.pot) * T, y0 + 1.35, 0.028); e.hd = {}; for (const k of ['sheet', 'spoiled']) e.hd[k] = add(mesh(T3, X[k], 14, 19), 0, 0, 0.0315); }
    const mark = Math.round(e.p * 60) + ':' + Math.round(e.s * 12); if (mark !== e.drawn){ e.drawn = mark; paintLeaf(e.cv.getContext('2d'), e.p, e.s); e.tx.needsUpdate = true; }
    // solved: the blotted leaf hangs on the wall on his other side, and he goes on writing it from under the blot
    e.g.visible = e.hung || done; const lx = done ? (ox + G.novice) * T - 1.15 : x0 + G.w * T / 2; e.g.position.set(lx, y0 + G.h * T / 2 + (done ? 0.2 : 0), done ? 0.0105 : 0.0125); e.fr.position.set(x0 + G.w * T / 2, y0 + G.h * T / 2, 0.0127);
    const writing = done || e.job === 'write', row = Math.min(11, Math.floor(e.p * 12)), col = (e.p * 12) % 1; e.qu.visible = writing; e.qu.position.set(lx - 0.75 + 0.3 + col * 0.95 + 0.2, y0 + G.h * T - (6 + row * 3) / 16 + 0.3 + (done ? 0.2 : 0) + Math.sin(e.age * 22) * 0.02, 0.0325);
    for (const k in e.hd){ e.hd[k].visible = e.carry === k && !!N; if (N) e.hd[k].position.set(N.x + N.face * 0.5, N.y + 1.15, 0.0315); }
    const hot = e.job === 'burn' && e.jt > 0.3 || (c.RULE.potHot || 0) > e.age; e.fl.visible = hot; e.fl.scale.set(1, 0.8 + 0.3 * Math.abs(Math.sin(e.age * 13)), 1); if (c.E.R && c.E.R.glint) c.E.R.glint((ox + G.pot) * T, y0 + 1, 0xff9040, hot ? 1.3 : 0.7, hot ? 7 : 5.5, 0);
  },
  // the novice across the bay: his leaf hangs under a jar that drips. (The other is moved by the leaf he keeps)
  novice(e, P, dt, c){
    e.st = 'work'; if (e.mk.key !== 'jar'){ return; }
    const T = c.T, G = PAGE, ox = e.mk.x - G.other, lx = (ox + G.jar) * T, pot = (ox + G.pot) * T - 0.9, home = (ox + G.other + 0.5) * T, y0 = e.home.y, near = Math.abs(P.x - e.x) < 12 && Math.abs(P.y - e.y) < 7, say = what => { if (near) c.events.push({ type: 'leaf', what, at: { x: lx, y: y0 + 1.6 } }); }, done = c.RULE.gates.has('leaf');
    if (!e.job){ e.job = 'write'; e.jt = 0; e.leaf = 'sheet'; e.drop = 0; } const go = j => { e.job = j; e.jt = 0; }; e.jt += dt; let show = 'stand'; e.carry = e.carry || '';
    if (e.job === 'write'){ e.face = -1; if (e.leaf === 'sheet' && e.jt > NOVICE.drip - 0.7) e.drop = (e.jt - NOVICE.drip + 0.7) / 0.7; if (e.leaf === 'sheet' && e.jt > NOVICE.drip){ e.drop = 0; e.leaf = 'spoiled'; say('drip'); if (!done) go('look'); } }   // (once the other has let a blot stand, so does he)
    else if (e.job === 'look'){ e.face = -1; if (e.jt > NOVICE.look) go('take'); }
    else if (e.job === 'take'){ show = 'attack'; if (e.jt > NOVICE.take){ e.leaf = ''; e.carry = 'spoiled'; go('carry'); } }
    else if (e.job === 'carry'){ show = ''; if (goTo(e, pot, dt, c, e.age * 1.1)){ go('burn'); say('burn'); } }
    else if (e.job === 'burn'){ show = 'attack'; e.face = 1; if (e.jt > 0.4) e.carry = ''; if (e.jt > NOVICE.burn){ e.carry = 'sheet'; go('back'); } }
    else if (e.job === 'back'){ show = ''; if (goTo(e, home, dt, c, e.age * 1.1)) go('hang'); }
    else if (e.job === 'hang'){ show = 'attack'; e.face = -1; if (e.jt > NOVICE.hang){ e.leaf = 'sheet'; e.carry = ''; go('write'); } }
    if (show) c.anim(e, show, show === 'attack' ? Math.min(0.5, (e.jt * 0.7) % 0.6) : 0);
    const T3 = three(); if (!T3) return; const S = c.E.scene, X = texes(T3), add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; };
    if (!e.g){ e.g = add(mesh(T3, X.easel, 16, 30, c.lit), lx, y0 + 15 / 16, 0.0275); let y = y0 + 3; for (let k = 0; k < 24; k++, y += 0.5) if (c.solidAt(lx, y)) break; e.lip = Math.floor(y / 0.5) * 0.5; add(mesh(T3, X.jar, 13, 10, c.lit), lx - 0.35, e.lip + 0.55 + 5 / 16, 0.0285); e.dp = add(mesh(T3, X.drop, 3, 5), lx, 0, 0.029); e.on = {}; e.hd = {}; for (const k of ['sheet', 'spoiled']){ e.on[k] = add(mesh(T3, X[k], 14, 19, c.lit), lx, y0 + 1.2, 0.028); e.hd[k] = add(mesh(T3, X[k], 14, 19), 0, 0, 0.0315); } e.qu = add(mesh(T3, X.quill, 8, 10), 0, 0, 0.0325); e.fl = add(mesh(T3, X.flame, 12, 16), (ox + G.pot) * T, y0 + 1.35, 0.028); }
    for (const k in e.on){ e.on[k].visible = e.leaf === k; e.hd[k].visible = e.carry === k; e.hd[k].position.set(e.x + e.face * 0.5, e.y + 1.15, 0.0315); }
    e.dp.visible = e.drop > 0; e.dp.position.y = e.lip - 0.2 - (e.lip - y0 - 1.5) * e.drop * e.drop; e.qu.visible = e.job === 'write'; e.qu.position.set(lx + 0.1 + ((e.age * 0.5) % 1) * 0.35, y0 + 1.5 - (Math.floor(e.age * 0.5) % 4) * 0.19, 0.0325); e.fl.visible = e.job === 'burn' && e.jt > 0.3; e.fl.scale.y = 0.8 + 0.3 * Math.abs(Math.sin(e.age * 13));
  },
  longshelf(e, P, dt, c){
    const T = c.T, key = e.mk.key, S0 = SHELF, B = e.B || (e.B = (c.movers || []).find(m => m.key === key)); if (!B) return; const ox = e.mk.x - S0.flue[0] - 4, oy = e.mk.y - S0.from, R = c.RULE, kept = R.gates.has(key) || R.still, ringing = R.ring > 0 && !R.still; e.st = ringing || e.wound > 0 ? 'work' : 'idle';
    // its weight goes up while something rings, and comes down when nothing does; the shelf is out when the weight is up
    if (e.wound == null){ e.wound = kept ? 1 : 0; e.out = kept ? 1 : 0; e.tick = 0; }
    if (kept || ringing) e.wound = Math.min(1, e.wound + dt / S0.wind); else e.wound = Math.max(0, e.wound - dt / 1.6);
    const to = kept || e.wound >= 1 ? 1 : e.out > 0 && (ringing || e.wound > 0.6) ? e.out : 0, was = e.out; e.out += Math.sign(to - e.out) * Math.min(Math.abs(to - e.out), dt / S0.slide);
    const near = Math.abs(P.x - e.x) < 14 && Math.abs(P.y - e.y) < 10, say = what => { if (near) c.events.push({ type: 'shelf', what, at: { x: B.cx, y: B.cy } }); };
    if (!kept){ e.tick -= dt; if (ringing && e.wound < 1 && e.tick <= 0){ e.tick = 0.45; say('wind'); } if (was === 0 && e.out > 0) say('out'); if (was < 1 && e.out >= 1) say('there'); if (was === 1 && e.out < 1) say('in'); }
    B.fx = B.cx - (1 - e.out) * (S0.w - 0.75) * T; B.fy = e.out > 0.5 ? B.cy : -99;   // (what shows of it in its slot is nothing to stand on)
    if (!kept && P.x > (ox + S0.in[0]) * T - 0.4 && P.x < (ox + S0.in[1] + 1) * T && P.y > (oy + 23 + S0.floor) * T - 0.1 && P.y < (oy + 23 + S0.top) * T && P.grounded) c.events.push({ type: 'solved', key, at: { x: B.cx, y: B.cy } });
    const T3 = three(); if (!T3) return; const S = c.E.scene, X = texes(T3), wx = (ox + S0.flue[1] + 1) * T - 0.55, top = (oy + 23 + S0.floor) * T - 0.7, wallX = (ox + S0.flue[0]) * T;
    if (!e.g){ e.g = mesh(T3, X.shelf, 40, 8, c.lit); S.add(e.g); const sl = mesh(T3, X.slot, 10, 18, c.lit); sl.position.set(wallX - 3 / 16, B.cy - 0.25, 0.0128); S.add(sl); e.wt = mesh(T3, X.weight, 14, 20, c.lit); S.add(e.wt); e.wh = mesh(T3, X.wheel, 14, 14, c.lit); e.wh.position.set(wx, top, 0.0126); S.add(e.wh); if (T3.Plane){ e.clip = new T3.Plane(new T3.Vector3(1, 0, 0), -(wallX - 2 / 16)); e.g.material.clippingPlanes = [e.clip]; } }
    e.g.position.set(B.fx + S0.w * T / 2 - 20 / 16, B.cy - 0.25, 0.046); const y = (oy + S0.from) * T + 1.6 + e.wound * 5.4; e.wt.position.set(wx, y + (ringing && !kept && e.wound < 1 ? Math.sin(e.age * 40) * 0.02 : 0), 0.0124); e.wh.rotation.z = -e.wound * 9; chain(e, 'w', T3, S, wx, y + 0.6, top - 0.2, 0.0122, 18);
  },
  longtongue(e, P, dt, c){
    const T = c.T, d = e.d, R = c.RULE, LN = 1.875; e.st = R.ring > 0 || e.moving ? 'work' : 'idle';
    if (!e.piv){ const tip = e.mk.y * T; let y = tip + LN; for (let k = 0; k < 40; k++, y += 0.5) if (c.solidAt((e.mk.x + 0.5) * T, y)) break; e.piv = { x: (e.mk.x + 0.5) * T, y: Math.floor(y / 0.5) * 0.5 }; e.L = e.piv.y - tip; e.th = 0; e.v = 0; e.cool = 0; e.grace = 0; e.bx = (e.mk.x - SHELF.long + SHELF.blank + 0.5) * T; e.lim = -Math.asin(Math.min(0.9, (e.piv.x - 0.42 - (e.bx + 0.78)) / e.L)); }
    e.cool = Math.max(0, e.cool - dt); e.grace = Math.max(0, e.grace - dt);
    const tx = e.piv.x + e.L * Math.sin(e.th), ty = e.piv.y - e.L * Math.cos(e.th), touch = P.x + 0.34 > tx - 0.42 && P.x - 0.34 < tx + 0.42 && P.y + (P.h || 2.4) > ty && P.y < ty + LN, fast = Math.abs(e.v) > 0.35;
    if (touch && e.grace <= 0){ if (fast && R.ring > 0 && !R.still){ e.grace = 1; if (!c.isRollInv(P)) c.hurt(P, 1, tx, d.word); } else if (!fast) e.struck = true; }
    // thrown: away from the bell, whichever side it was struck from, and back on to it
    if (e.struck){ e.struck = false; if (e.cool <= 0){ e.cool = 0.5; e.grace = 1; e.v = Math.max(Math.abs(e.v), LONG.amp * LONG.w); e.moving = true; e.dim = 0; c.events.push({ type: 'tongue', at: { x: tx, y: ty + 0.6 } }); } }
    if (e.moving) for (let k = 0; k < 4; k++){ const h = dt / 4; e.v += (-LONG.w * LONG.w * Math.sin(e.th) - (e.dim ? 1.2 : LONG.damp) * e.v) * h; e.th += e.v * h;
      if (e.th < e.lim && e.v < 0){ e.th = e.lim; const hard = -e.v; e.v = hard * LONG.back; if (hard > LONG.still * LONG.w){ if (!R.still) c.events.push({ type: 'ring', e, at: { x: e.bx + 0.6, y: ty + 0.6 }, big: false }); e.knock = 1; e.dim = 0; } else { e.v = 0; e.dim = 1; } }   // (too weak to sound it: it settles)
      if (Math.abs(e.v) < 0.03 && Math.abs(e.th) < 0.03){ e.moving = false; e.th = 0; e.v = 0; } }
    e.x = tx; e.y = ty + LN * 0.5; e.knock = Math.max(0, (e.knock || 0) - dt * 1.6);
    const T3 = three(); if (!T3) return; const S = c.E.scene, X = texes(T3);
    if (!e.g){ e.g = new T3.Group(); const n = Math.ceil((e.L - LN) / 0.5); for (let k = 0; k < n; k++){ const m = mesh(T3, X.link, 4, 8, c.lit); m.position.set(0, -(k + 0.5) * 0.5, 0); e.g.add(m); } e.tg = mesh(T3, X.tongue, 14, 30, c.lit); e.tg.position.set(0, -(e.L - LN / 2), 0.001); e.g.add(e.tg); e.g.position.set(e.piv.x, e.piv.y, 0.041); S.add(e.g);
      e.bl = new T3.Group(); let y = ty + 2; for (let k = 0; k < 40; k++, y += 0.5) if (c.solidAt(e.bx, y)) break; const bt = Math.floor(y / 0.5) * 0.5, by = e.piv.y - e.L * Math.cos(e.lim) + 1.15; for (let k = 0; k < Math.ceil((bt - by - 0.9) / 0.5); k++){ const m = mesh(T3, X.link, 4, 8, c.lit); m.position.set(0, -(k + 0.5) * 0.5, 0); e.bl.add(m); } const b = mesh(T3, X.blank, 26, 30, c.lit); b.position.set(0, by - bt, 0.001); e.bl.add(b); e.bl.position.set(e.bx, bt, 0.039); S.add(e.bl); }
    e.g.rotation.z = e.th; e.bl.rotation.z = -Math.sin(e.knock * 14) * e.knock * 0.05; e.tg.material.color.setHex(e.moving && R.ring > 0 ? 0xffd8b0 : 0xffffff);
  },
};
