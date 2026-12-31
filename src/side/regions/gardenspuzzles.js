// The Gardens' three puzzles (phase 22; docs/phase22-sheet.md): one in the Gardens, one in each of its wings. As the
// others are (regions/rootspuzzles.js, cloisterpuzzles.js): worked out, not fought and not jumped, made of what the place
// does already, and nobody says how. Set into the rooms last of all, so nothing that was there has moved.
//   the bud in the shade (the canopy)   blooms open in the sun. One stands under a roof light that a vine has grown over, and
//                                       is shut. The vine's end can be cut, and it grows back before the bud has opened: it
//                                       is fed by its root, on the ledge past the thorns, where the canopy's own bloom
//                                       throws him. The root cut, the vine dies, the bud opens, and it throws him as
//                                       the others do, up the light's shaft to a terrace over the garden wall
//   carried off (the sluices)           a ledge under a fall of water, its wheel on the top landing, and a keeper of its own by
//                                       the wheel who puts it back at once. It stands in a dry channel. The channel has a
//                                       wheel too, across the landing: running water carries off whatever stands in it
//   let it in (the long table)          a cupboard kept as his house is: shut while a thing is out of its place, and a cup is.
//                                       Only the Housekeeper sets a thing right, and its door to that room is barred, from
//                                       the servants' passage behind it
// Solved, each is a key in his save (main.js 'solved'). The Lock open, the keepers of the sluices have nothing left to
// keep, and the wheel is only a wheel; the Housekeeper broken, nobody keeps the cupboard.
import { EMPTY, ROCK, SLUICE, room, mark } from '../rooms.js';
import { three, pix, mesh, INK, hash } from './rootspuzzles.js';
import { texes as waterworks } from './aqueducts.js';

// where each is, in its room's own tiles
export const BUD = { room: 'canopy', x: 2, floor: 2, shaft: [0, 4], curtain: [5, 6], under: 8, top: 22, tip: 4, root: [37, 13], over: 'sundial', sill: 17, in: [33, 37], gate: 33, chest: 36,   // tip: how low the vine's end hangs; sill: the terrace, over the wall
  grow: 3, wait: 0.7, open: 5, shut: 0.6 };                                                       // grow: how long the vine takes to come back; open: how long the bud would take. It never has that long
export const CARRY = { room: 'sluices', floor: 34, wheel: 23, keeper: 26, channel: [25, 27], cock: [8, 37], shelf: 35, ledge: 38, wall: [32, 35, 37], roof: 44, lintel: 41, chest: 37, foot: 22,
  back: 0.2, run: 7, push: 7 };                                                                   // back: how long the keeper leaves its wheel turned; run: how long the channel's tank lasts
export const CUPS = { room: 'longtable', name: 'pantry', floor: 6, top: 14, in: [80, 96], door: 97, dh: 6, back: [98, 105], step: [103, 11], way: 17, bar: 98, serv: 101, cup: 85, board: [77, 3, 3], chest: 78 };
export const KEYS = ['bud', 'carried', 'servbar', 'cupboard'];

// the pantry at the end of the hall, and over it and behind it the servants' passage from the lane's stair
function pantry(){
  const r = room(), C = CUPS, o = C.in[0], cut = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; };
  cut(0, 0, 39, 22, ROCK); cut(0, C.floor, C.in[1] - o, C.top, EMPTY); cut(C.door - o, C.floor, C.back[1] - o, C.floor + C.dh - 1, EMPTY); cut(C.back[0] - o, C.floor, C.back[1] - o, C.way + 5, EMPTY); cut(0, C.way, C.back[1] - o, C.way + 5, EMPTY); cut(C.step[0] - o, C.floor, C.back[1] - o, C.step[1] - 1, ROCK);
  const deco = (kind, x, y) => mark(r, 'deco', x - o, y, { kind });
  deco('servdoor', C.serv, C.floor); deco('shutters', 90, C.floor); deco('trunk', 93, C.floor); deco('trunk', 88, C.way);
  mark(r, 'torch', 94 - o, C.floor + 5); mark(r, 'torch', 92 - o, C.way + 4); mark(r, 'crystal', C.back[1] - 1 - o, C.step[1]);
  r.title = 'THE KEEPERS\' HOUSES'; r.look = 'houses'; return r;
}

export const far = { left: 0, right: 0, build(X){
  const at = (R, x, y) => [R.tx0 + x, R.ty0 + y];
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => { const [a, b] = at(R, x, y); X.marks.push({ type, x: a, y: b, ...more }); };
  const gate = (R, x, y, w, h, key, more = {}) => { fill(R, x, y, x + w - 1, y + h - 1, SLUICE); put(R, 'gate', x, y, { w, h, key, puzzle: true, ...more }); };
  const inRoom = (R, m, type) => m.type === type && m.x >= R.tx0 && m.x < R.tx1 && m.y >= R.ty0 && m.y < R.ty1;
  // ---- the canopy: the light's shaft at its west end, hung from the roof, the way to the sundial passing under it; and the
  // terrace it comes up to, on the wall between the two rooms, looking over the sundial
  const ca = X.roomOf('canopy'), sd = X.roomOf('sundial'); if (ca && sd){ const B = BUD, y1 = B.sill + 5;
    fill(ca, B.shaft[0], B.floor, B.shaft[1], B.top, EMPTY); fill(ca, B.curtain[0], B.under, B.curtain[1], B.top, ROCK);
    fill(sd, B.in[0] - 3, B.sill, B.in[1] + 2, y1, EMPTY); fill(sd, B.in[0], B.sill - 2, B.in[1], B.sill - 1, ROCK);
    gate(sd, B.gate, B.sill, 1, 6, 'bud');
    put(ca, 'bud', B.x, B.floor, { key: 'bud' }); put(ca, 'vinetip', B.x, B.tip - 1, { key: 'bud' }); put(ca, 'vineroot', B.root[0], B.root[1], { key: 'bud' }); put(sd, 'chest', B.chest, B.sill, { holds: 'shards' });
    for (const m of X.marks) if (inRoom(ca, m, 'crystal') && m.x === ca.tx0 + 2) m.x = ca.tx0 + 9;   // (it stood where the bud is)
  }
  // ---- the sluices: over the second fall, a shelf and a ledge above it against the east wall, and a fall of water down both
  const sl = X.roomOf('sluices'); if (sl){ const C = CARRY, [a, b, z] = C.wall;
    fill(sl, 22, C.lintel, a - 1, 45, ROCK); fill(sl, 28, C.floor, a - 1, C.lintel + 1, EMPTY); fill(sl, 24, C.floor, 27, C.lintel - 1, EMPTY);
    fill(sl, a, C.floor, z, C.roof, EMPTY); fill(sl, a, C.floor, z, C.shelf - 1, ROCK); fill(sl, b, C.shelf, z, C.ledge - 1, ROCK);
    put(sl, 'flow', a, C.shelf, { w: z - a + 1, h: C.roof - C.shelf + 1, dir: 'd', key: 'overfall', until: 'carried' });
    put(sl, 'flow', C.channel[0], C.floor, { w: C.channel[1] - C.channel[0] + 1, h: 2, dir: 'e', key: 'sweep' });
    put(sl, 'chest', C.chest, C.ledge, { holds: 'shards', within: 'carried' }); put(sl, 'limewheel', C.wheel, C.floor, { key: 'carried', bars: true }); put(sl, 'limekeeper', C.keeper, C.floor, { key: 'carried' }); put(sl, 'sluicecock', C.cock[0], C.cock[1], { key: 'sweep' });
    for (const m of X.marks) if (inRoom(sl, m, 'sluicer') && m.y === sl.ty0 + C.floor) m.hi = 6;   // the landing's own keeper keeps to the landing's own wheel: past that is the channel
    for (let k = X.marks.length - 1; k >= 0; k--){ const m = X.marks[k]; if (inRoom(sl, m, 'deco') && m.kind === 'gate' && m.x === sl.tx0 + 33) X.marks.splice(k, 1); }   // (the second fall's gate is painted on the shelf's face now)
  }
  // ---- the long table: the pantry past the landing at the foot of the lane's stair; the passage out of the stair's side
  const lt = X.roomOf('longtable'); if (lt){ const C = CUPS, [x, w, h] = C.board;
    X.addRoom((lt.tx1 - X.X0) / 40, (lt.ty0 - X.Y0) / 23, Object.defineProperty(pantry, 'name', { value: C.name }), { wing: true });
    fill(lt, 0 + 80, 0, 119, C.floor - 1, ROCK); fill(lt, 80, C.floor, C.in[1], C.top, EMPTY); fill(lt, 80, C.top + 1, C.back[0] - 1, C.way - 1, ROCK); fill(lt, 80, C.way, C.back[1], C.way + 5, EMPTY); fill(lt, C.door, C.floor + C.dh, C.door, C.top + 1, ROCK);
    fill(lt, C.back[0], C.floor, C.back[1], C.way, EMPTY); fill(lt, C.step[0], C.floor, C.back[1], C.step[1] - 1, ROCK); fill(lt, C.back[1] + 1, 0, 119, 22, ROCK);
    fill(lt, 76, 10, 79, C.way - 2, EMPTY); fill(lt, 78, 9, 79, 9, ROCK); fill(lt, 76, C.way - 1, 79, C.way - 1, ROCK); fill(lt, 76, C.way, 79, C.way + 5, EMPTY);
    gate(lt, C.door, C.floor, 1, C.dh, 'servbar'); gate(lt, x, C.floor, w, h, 'cupboard');
    put(lt, 'doorbar', C.bar, C.floor, { key: 'servbar' }); put(lt, 'spiltcup', C.cup, C.floor, { key: 'cupboard' }); put(lt, 'cupboard', x + 1, C.floor, { key: 'cupboard', once: 'servbar' }); put(lt, 'chest', C.chest, C.floor, { holds: 'shards', within: 'cupboard' });
  }
} };

// ---- what is in them, painted
const G0 = '#265c42', G1 = '#3e8948', G2 = '#63c74d', DRY = ['#733e39', '#b86f50', '#e4a672'];
const leafy = (f, live, down, seed) => { const [a, b, c] = live ? [G0, G1, G2] : [DRY[0], DRY[1], DRY[2]];   // eight pixels of vine, along or down: a stem that wanders, and leaves on it
  const p = (col, u, v, uu = 1, vv = 1) => down ? f(col, v, u, vv, uu) : f(col, u, v, uu, vv);
  for (let k = 0; k < 8; k++){ const o = 5 + Math.round(Math.sin((k + seed * 3) / 8 * Math.PI * 2)); p(INK, k, o - 1, 1, 5); } for (let k = 0; k < 8; k++){ const o = 5 + Math.round(Math.sin((k + seed * 3) / 8 * Math.PI * 2)); p(a, k, o, 1, 3); p(b, k, o, 1, 1); }
  // leaves: a big one to one side of it, a small one to the other, no two pieces with them in the same places
  const leaf = (u, v, big) => { u = Math.max(0, Math.min(big ? 3 : 5, u)); p(INK, u, v, big ? 5 : 3, big ? 5 : 3); if (big){ p(b, u + 1, v + 1, 3, 3); p(c, u + 1, v + 1, 2, 1); p(c, u + 1, v + 2); p(a, u + 3, v + 3); } else p(c, u + 1, v + 1); };
  if (live){ const s = seed % 2, u = Math.floor(hash(seed, 3) * 4); leaf(u, s ? 0 : 8, seed !== 3); leaf((u + 3) % 6, s ? 9 : 1, seed === 3); } };
let TEX = null;
const texes = T3 => TEX || (TEX = {
  live: [0, 1, 2, 3, 4].map(s => pix(T3, 8, 13, f => leafy(f, true, false, s))), liveD: [0, 1, 2, 3, 4].map(s => pix(T3, 13, 8, f => leafy(f, true, true, s))), dry: [0, 1].map(s => pix(T3, 8, 13, f => leafy(f, false, false, s))), dryD: [0, 1].map(s => pix(T3, 13, 8, f => leafy(f, false, true, s))),
  // the vine's end, a spray of young leaves; what falls when it is cut
  tip: pix(T3, 15, 14, f => { for (const [x, y] of [[6, 0], [2, 2], [9, 3], [5, 5], [1, 7], [9, 8], [5, 9]]){ f(INK, x - 1, y - 1, 6, 6); } for (const [x, y] of [[6, 0], [2, 2], [9, 3], [5, 5], [1, 7], [9, 8], [5, 9]]){ f(G1, x, y, 4, 3); f(G2, x, y, 2, 1); f(G0, x + 1, y + 3, 2, 1); } }),
  // the root: old wood, as thick as he is, its feet in the ledge. And what is left of it
  root: pix(T3, 18, 26, f => { for (let y = 0; y < 26; y++){ const w = y < 14 ? 6 + (y % 5 === 0 ? 1 : 0) : 6 + Math.round((y - 14) * 0.8), x = 12 - (w >> 1) + (y < 14 ? Math.round(Math.sin(y / 4)) : -1); f(INK, x - 1, y, w + 2, 1); f(DRY[0], x, y, w, 1); f(DRY[1], x + 1, y, Math.max(1, w - 4), 1); if (y % 4 === 1) f(DRY[2], x + 1, y, 1, 1); } f(INK, 0, 22, 7, 4); f(DRY[1], 1, 23, 6, 2); for (const [x, y] of [[4, 3], [14, 8], [3, 12]]){ f(INK, x - 1, y - 1, 5, 5); f(G1, x, y, 3, 3); f(G2, x, y, 2, 1); } }),
  stump: pix(T3, 18, 12, f => { for (let y = 2; y < 12; y++){ const w = 6 + Math.round(y * 0.8), x = 11 - (w >> 1); f(INK, x - 1, y, w + 2, 1); f(DRY[0], x, y, w, 1); f(DRY[1], x + 1, y, Math.max(1, w - 4), 1); } f(INK, 7, 0, 9, 4); f(DRY[2], 8, 1, 7, 2); f('#ead4aa', 9, 1, 4, 1); f(INK, 0, 8, 7, 4); f(DRY[1], 1, 9, 6, 2); }),
  // the bud: shut, begun to open, half open; and open, as the canopy's own blooms are (props.js)
  buds: [0, 1, 2].map(k => pix(T3, 28, 16, f => { pad(f); const h = [12, 11, 9][k], w = [5, 7, 10][k]; for (let y = 0; y < h; y++){ const u = y / (h - 1), r = Math.max(1, Math.round((k ? Math.sin((0.25 + u * 0.75) * Math.PI) * 0.55 + 0.55 : Math.sin(u * Math.PI * 0.86 + 0.3)) * w)), yy = 14 - h + y; f(INK, 14 - r - 1, yy, r * 2 + 2, 1); for (let x = -r; x < r; x++) f(y > h - 3 ? G1 : k === 0 && (x === -2 || x === 1) && y > 2 ? G2 : k === 0 ? (y < 2 ? '#f6757a' : G1) : x % 3 === 0 ? '#ff0044' : '#f6757a', 14 + x, yy, 1, 1); } if (k === 2) f('#feae34', 12, 7, 4, 1); })),
  open: pix(T3, 28, 16, f => { pad(f); for (let y = 0; y < 9; y++) for (let x = 0; x < 24; x++){ const cx = x - 11.5, top = 4 + (cx * cx) / 26, bot = 12.2 - Math.abs(cx) * 0.05; if (y + 2 < top || y + 2 > bot || Math.abs(cx) > 11.6) continue; const edge = y + 2 - top < 1 || Math.abs(cx) > 10.6 || y + 2 > bot - 1; f(edge ? INK : Math.abs(cx) > 7 ? '#ff0044' : Math.round(cx) % 4 === 0 ? '#ff0044' : '#f6757a', x + 2, y + 2); } f(INK, 10, 4, 8, 4); f('#feae34', 11, 5, 6, 3); f('#fee761', 12, 5, 4, 1); f('#ffffff', 13, 5); }),
  // a light in the roof: a stone ring with the sky in it. And what comes down from it
  sky: pix(T3, 34, 9, f => { f(INK, 0, 0, 34, 9); f('#c0cbdc', 1, 1, 32, 7); f('#8b9bb4', 1, 6, 32, 2); f(INK, 4, 3, 26, 6); f('#fee761', 5, 4, 24, 5); f('#ffffff', 5, 4, 24, 1); for (const x of [12, 20]) f(INK, x, 3, 2, 6); }),
  beam: pix(T3, 48, 64, (f, no) => { const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < 64; y++) for (let x = 0; x < 48; x++){ const h = 13 + y / 64 * 9, d = Math.abs(x - 23.5); if (d < h && (h - d) / 5 * (1.15 - y / 90) > B4[(y & 3) * 4 + (x & 3)] / 16) f('#ead4aa', x, y); } }),
  curtain: pix(T3, 18, 48, f => { for (let x = 0; x < 4; x++) for (let y = 0; y < 48; y++){ const o = 2 + x * 4 + Math.round(Math.sin(y / 4 + x * 2)); f(INK, o - 1, y, 4, 1); f(G0, o, y, 2, 1); } for (let k = 0; k < 22; k++){ const x = Math.floor(hash(k, 11) * 13), y = Math.floor(k * 2 + hash(k, 12) * 3); f(INK, x, y, 5, 5); f(G1, x + 1, y + 1, 3, 3); f(G2, x + 1, y + 1, 2, 1); f(G0, x + 3, y + 3); } }),
  withered: pix(T3, 14, 14, f => { for (let x = 0; x < 3; x++) for (let y = 0; y < 5 + hash(x, 4) * 8; y++){ const o = 1 + x * 4 + Math.round(Math.sin(y / 5 + x * 2)); f(INK, o - 1, y, 4, 1); f(DRY[y % 3 ? 0 : 1], o, y, 2, 1); } }),
  // the fall's gate over the ledge; the channel's dry trough, and the lead mouth its water comes out of; pipes
  gateF: pix(T3, 48, 11, f => { f(INK, 0, 0, 48, 11); f('#5a6988', 1, 1, 46, 9); f('#8b9bb4', 1, 1, 46, 2); f(INK, 4, 4, 40, 7); f('#262b44', 5, 5, 38, 6); for (let x = 8; x < 43; x += 6) f(INK, x, 5, 1, 6); f('#d77643', 21, 2, 6, 3); f('#feae34', 22, 2, 4, 1); }),
  trough: pix(T3, 24, 6, f => { f(INK, 0, 0, 24, 6); f('#3a4466', 1, 1, 22, 4); f('#262b44', 1, 1, 22, 1); for (let x = 3; x < 22; x += 5) f('#c0cbdc', x, 2 + (x % 2), 2, 1); f('#ead4aa', 7, 4, 6, 1); f('#ead4aa', 16, 3, 4, 1); }),
  mouth: pix(T3, 13, 14, f => { f(INK, 0, 0, 13, 14); f('#8b9bb4', 1, 1, 11, 12); f('#c0cbdc', 1, 1, 11, 2); f('#5a6988', 1, 11, 11, 2); f(INK, 3, 4, 8, 7); f('#262b44', 4, 5, 7, 5); }),
  drain: pix(T3, 40, 4, f => { f(INK, 0, 0, 40, 4); f('#5a6988', 1, 1, 38, 1); for (let x = 2; x < 38; x += 4) f('#262b44', x, 2, 2, 2); }),
  pipe: pix(T3, 8, 6, f => { f(INK, 0, 0, 8, 6); f('#8b9bb4', 0, 1, 8, 4); f('#c0cbdc', 0, 1, 8, 1); f('#5a6988', 0, 4, 8, 1); f(INK, 0, 0, 1, 6); f('#c0cbdc', 1, 0, 1, 6); }),
  bronze: pix(T3, 8, 6, f => { f(INK, 0, 0, 8, 6); f('#b86f50', 0, 1, 8, 4); f('#e4a672', 0, 1, 8, 1); f('#733e39', 0, 4, 8, 1); f(INK, 0, 0, 1, 6); f('#e4a672', 1, 0, 1, 6); }),
  // the keeper that never leaves its channel: what the water left on it, up to its waist
  lime: pix(T3, 36, 13, f => { const top = x => 3 + Math.round(4 * hash(x >> 2, 9) + 3 * Math.abs(Math.sin(x * 0.42)) + (x < 4 || x > 31 ? -3 : 0)); for (let x = 0; x < 36; x++){ const h = Math.max(2, Math.min(12, top(x))); f(INK, x, 12 - h, 1, h + 1); f('#8b9bb4', x, 13 - h, 1, h); f(x % 3 ? '#c0cbdc' : '#ffffff', x, 13 - h, 1, Math.min(h, 2)); if (hash(x, 5) > 0.7) f('#ead4aa', x, 14 - h, 1, Math.max(1, h - 3)); if (x % 7 === 3) f('#5a6988', x, 11, 1, 2); } }),
  // its wheel: lead, as the pipe is that goes from it to the gate over the ledge
  lead: pix(T3, 14, 14, f => { for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++){ const d = Math.hypot(x - 6.5, y - 6.5), b = Math.abs(x - 6.5) < 1 || Math.abs(y - 6.5) < 1; if (d < 7) if (d > 5.8) f(INK, x, y); else if (d > 3.8) f(x + y < 11 ? '#ffffff' : '#c0cbdc', x, y); else if (b) f('#c0cbdc', x, y); } f(INK, 5, 5, 4, 4); f('#5a6988', 6, 6, 2, 2); }),
  // the cupboard, two doors under a shelf's edge: through its lattice, three cups on their hooks, and a hook with none. Open, it is a cupboard
  cup: pix(T3, 8, 7, cup0), board: pix(T3, 26, 26, f => { f(INK, 0, 0, 26, 26); f('#733e39', 1, 1, 24, 24); f('#b86f50', 1, 1, 24, 2); f('#3e2731', 2, 4, 22, 9); for (const x of [3, 9, 15, 21]) f('#feae34', x + 1, 5); for (const x of [2, 8, 14]){ f(INK, x, 6, 5, 6); f('#ffffff', x + 1, 7, 3, 4); f('#0099db', x + 1, 8, 3, 1); } for (const x of [1, 13]){ f('#b86f50', x + 1, 14, 10, 10); f('#733e39', x + 2, 15, 8, 8); f('#3e2731', x + 3, 16, 6, 6); } f(INK, 12, 3, 2, 22); f('#feae34', 11, 17, 1, 2); f('#feae34', 14, 17, 1, 2); }),
  boardO: pix(T3, 26, 26, (f, no) => { f(INK, 0, 0, 26, 26); f('#733e39', 1, 1, 24, 24); f('#b86f50', 1, 1, 24, 2); f(INK, 3, 3, 20, 23); f('#3e2731', 4, 4, 18, 21); f('#733e39', 4, 11, 18, 1); for (const x of [5, 10, 15]){ f(INK, x, 5, 5, 6); f('#ffffff', x + 1, 6, 3, 4); f('#0099db', x + 1, 7, 3, 1); } f('#b86f50', 1, 3, 2, 22); f('#b86f50', 23, 3, 2, 22); }),
  // the small table by it. The cup is over on its side; or on its saucer
  stand: pix(T3, 26, 15, f => { f(INK, 0, 1, 26, 4); f('#ffffff', 1, 2, 24, 2); f('#ead4aa', 2, 4, 22, 5); f('#c0cbdc', 2, 8, 22, 1); for (let x = 3; x < 24; x += 4) f('#0099db', x, 6, 2, 1); f(INK, 3, 9, 3, 6); f(INK, 20, 9, 3, 6); f('#b86f50', 4, 9, 1, 6); f('#b86f50', 21, 9, 1, 6); }),
  saucer: pix(T3, 12, 3, f => { f(INK, 0, 0, 12, 3); f('#ffffff', 1, 0, 10, 1); f('#c0cbdc', 2, 1, 8, 1); }),
  // the servants' door, seen along the wall it is in; its bar, in two irons
  door: pix(T3, 8, 48, f => { f(INK, 0, 0, 8, 48); f('#733e39', 1, 1, 6, 46); f('#b86f50', 1, 1, 2, 46); f('#3e2731', 6, 1, 1, 46); for (const y of [7, 23, 39]){ f(INK, 0, y, 8, 3); f('#8b9bb4', 1, y + 1, 6, 1); } }),
  bar: pix(T3, 7, 30, f => { f(INK, 1, 0, 5, 30); f('#b86f50', 2, 1, 3, 28); f('#e4a672', 2, 1, 1, 28); for (const y of [5, 21]){ f(INK, 0, y, 7, 5); f('#5a6988', 1, y + 1, 5, 3); f('#c0cbdc', 1, y + 1, 5, 1); } }),
  barL: pix(T3, 30, 5, f => { f(INK, 0, 0, 30, 5); f('#b86f50', 1, 1, 28, 3); f('#e4a672', 1, 1, 28, 1); }),
});
function cup0(f){ f(INK, 0, 0, 7, 7); f('#ffffff', 1, 1, 5, 5); f('#c0cbdc', 5, 1, 1, 5); f('#0099db', 1, 3, 5, 1); f(INK, 7, 2, 1, 3); }
const pad = f => { for (let x = 1; x < 27; x++){ const d = Math.abs(x - 13.5), h = Math.round(3 - d * 0.16); f(INK, x, 16 - h - 1, 1, h + 1); f(d > 8 ? G0 : G1, x, 16 - h, 1, h); if (x % 5 === 2) f(G2, x, 16 - h); } };
const glow = (T3, map, w, h, a) => new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: a }));
const lay = (T3, S, map, w, h, x, y, z, lit) => { const m = mesh(T3, map, w, h, lit); m.position.set(x, y, z); S.add(m); return m; };
// a run of pipe from corner to corner, in tiles
const pipes = (T3, S, map, pts, z, lit) => { for (let k = 1; k < pts.length; k++){ const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i < n; i++){ const u = (i + 0.5) / n, m = lay(T3, S, map, 8, 6, (x0 + (x1 - x0) * u) * 0.5, (y0 + (y1 - y0) * u) * 0.5, z, lit); if (x0 === x1) m.rotation.z = Math.PI / 2; } } };

// (an arrow, and whatever else goes by a box, pushes what it hits along. None of these is pushed)
const stay = e => { e.hp = e.d.hp; e.x = e.at0 == null ? e.home.x : e.at0; };
const struck = { guard(e){ e.struck = true; return true; }, onHit(e){ stay(e); e.struck = true; } };
const prop = { own: true, prop: true, noAim: true, hp: 99, fly: false, ...struck }, still = { own: true, prop: true, harmless: true, hp: 99, fly: false };
export const enemies = {
  bud: { ai: 'bud', ...still, w: 1.4, h: 0.9, color: 0xf6757a }, vinetip: { ai: 'vinetip', ...prop, w: 1.2, h: 3.6, color: 0x3e8948 }, vineroot: { ai: 'vineroot', ...prop, w: 0.8, h: 1.7, color: 0xb86f50 },
  limewheel: { ai: 'limewheel', ...prop, w: 1.5, h: 1.4, color: 0xd77643, guard(e, P){ if (!(e.kept && P && P.x > e.K.x + 0.4)) e.struck = true; return true; } }, sluicecock: { ai: 'sluicecock', ...prop, w: 1.5, h: 1.4, color: 0xd77643 },
  // (while its keeper stands there, a blow from the other side of it does not get past: the keeper is in the way)
  // a keeper of the sluices that has stood so long by its wheel that the water has set round it. It strikes nobody, and a
  // blow does nothing to it: the wheel is all it looks at
  limekeeper: { ai: 'limekeeper', noAim: true, hp: 99, w: 0.8, h: 1.9, color: 0x8b9bb4, art: 'px_sluicer', fly: false, guard(){ return true; }, onHit(e){ stay(e); } },
  doorbar: { ai: 'doorbar', ...prop, w: 0.4, h: 2.4, color: 0xb86f50 }, spiltcup: { ai: 'spiltcup', ...prop, w: 0.9, h: 1.3, color: 0xffffff }, cupboard: { ai: 'cupboard', ...prop, w: 1.5, h: 1.5, color: 0x733e39 },
};
const mine = (c, e, type) => c.E.list.find(q => q.type === type && q.mk && q.mk.key === e.mk.key);
const said = (c, e, what, at, near = 24) => { if (Math.abs(at.x - e.px) < near && Math.abs(at.y - e.py) < 14) c.events.push({ type: 'gardened', what, at }); };
const hear = (e, P) => { e.px = P.x; e.py = P.y; };
// the vine, tile by tile, from its root to its end: up the wall, along under the roof, and down the shaft
export const VINE = (() => { const B = BUD, out = []; for (let y = B.root[1] + 3; y < B.top; y++) out.push([B.root[0], y, 1]); for (let x = B.root[0]; x > B.x; x--) out.push([x, B.top, 0]); for (let y = B.top; y > B.tip; y--) out.push([B.x, y, 1]); return out; })(), HANG = BUD.top - BUD.tip;   // (the last HANG of it hang in the light)

export const ai = {
  // the bud: it has a measure of open (o, to 1), that light adds to and shade takes away. The vine's end has a length, of what hangs in the light (l, to 1)
  bud(e, P, dt, c){
    const T = c.T, B = BUD, done = c.RULE.gates.has(e.mk.key); e.st = 'idle'; hear(e, P);
    if (e.l == null){ e.l = done ? 0 : 1; e.o = done ? 1 : 0; e.wait = 0; }
    if (done) e.l = 0; else if (e.wait > 0) e.wait -= dt; else if (e.l < 1){ const was = e.l; e.l = Math.min(1, e.l + dt / B.grow); if (Math.floor(was * 5) !== Math.floor(e.l * 5)) said(c, e, 'grow', { x: e.x, y: e.y + 8 - e.l * 7 }); }
    e.sun = done || e.l < 0.6; e.o = Math.max(0, Math.min(1, e.o + (e.sun ? dt / (done ? 1.1 : B.open) : -dt / B.shut)));
    if (done && P.vy > 8 && Math.abs(P.x - e.x) < 1 && P.y < e.y + 1) e.t = 0; e.t = (e.t == null ? 9 : e.t) + dt;
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene, ox = e.mk.x - B.x, oy = e.mk.y - B.floor; e.g = X;
      e.b = lay(T3, S, X.buds[0], 28, 16, e.x, e.y + 0.5, 0.031); const roof = (oy + B.top + 1) * T;
      lay(T3, S, X.sky, 34, 9, e.x, roof + 0.02, 0.014); const wx = (ox + 23.5) * T; lay(T3, S, X.sky, 34, 9, wx, roof + 0.02, 0.014);
      const h = roof - e.y; e.beam = glow(T3, X.beam, 3, h, 0); e.beam.position.set(e.x, e.y + h / 2, 0.052); S.add(e.beam); e.beam2 = glow(T3, X.beam, 3, h, 0.3); e.beam2.position.set(wx, e.y + h / 2, 0.052); S.add(e.beam2);   // (the light the canopy's own bloom stands in)
      e.vine = VINE.map(([x, y, down], k) => { const m = lay(T3, S, X[down ? 'liveD' : 'live'][Math.floor(hash(k, 7) * 5)], down ? 13 : 8, down ? 8 : 13, (ox + x + 0.5) * T, (oy + y + 0.5) * T, 0.045 + (k % 2) * 0.0004); m.down = down; return m; });
      e.end = lay(T3, S, X.tip, 15, 14, e.x, e.y, 0.046); e.cur = lay(T3, S, X.curtain, 18, 48, (ox - 40 + B.gate + 0.5) * T, (oy + B.sill + 3) * T, 0.045); }
    const X = e.g, n = VINE.length, k0 = n - HANG, shown = done ? k0 : k0 + e.l * HANG;
    if (done !== e.dried){ e.dried = done; e.vine.forEach((m, k) => { m.material.map = X[(done ? 'dry' : 'live') + (m.down ? 'D' : '')][done ? k % 2 : Math.floor(hash(k, 7) * 5)]; m.material.needsUpdate = true; }); const q = e.cur, hh = done ? 14 : 48; q.material.map = done ? X.withered : X.curtain; q.scale.y = hh / 48; q.position.y = (e.mk.y - B.floor + B.sill + 6) * T - hh / 32; q.material.needsUpdate = true; }
    e.vine.forEach((m, k) => { m.visible = k < shown; }); const e1 = VINE[Math.max(0, Math.min(n - 1, Math.floor(shown) - 1))]; e.end.visible = !done && e.l > 0.02; e.end.position.set(e.x + Math.sin(e.age * 1.3) * 0.03, (e.mk.y - B.floor + e1[1]) * T, 0.046);
    e.beam.material.opacity += ((done ? 0.34 : e.l < 1 ? 0.34 * Math.max(0, 1 - e.l * 1.4) : 0.02) - e.beam.material.opacity) * Math.min(1, dt * 7);
    const f = e.o >= 0.98 ? 3 : e.o > 0.4 ? 2 : e.o > 0.12 ? 1 : 0; if (f !== e.f){ e.f = f; e.b.material.map = f === 3 ? X.open : X.buds[f]; e.b.material.needsUpdate = true; }
    const u = Math.min(1, e.t / 0.5), q = u < 0.18 ? 1 - u / 0.18 * 0.55 : 0.45 + 0.55 * (1 - Math.cos((u - 0.18) / 0.82 * Math.PI * 2.5) * Math.exp(-(u - 0.18) * 5)), sy = Math.max(0.4, q) + (f === 3 ? Math.sin(e.age * 1.7) * 0.02 : 0); e.b.scale.set(1 + (1 - Math.min(1, q)) * 0.35, sy, 1); e.b.position.y = e.y + 0.5 * sy;
  },
  // the end of the vine, hanging where a blow finds it: cut, all that hangs in the light comes down
  vinetip(e, P, dt, c){ e.st = 'idle'; hear(e, P); const b = e.b || (e.b = mine(c, e, 'bud')); if (e.struck){ e.struck = false; if (b && b.l > 0.72 && !c.RULE.gates.has(e.mk.key)){ b.l = 0; b.wait = BUD.wait; said(c, e, 'cut', { x: e.x, y: e.y + 1.7 }); } } },
  vineroot(e, P, dt, c){
    const done = c.RULE.gates.has(e.mk.key); e.st = 'idle'; hear(e, P);
    if (e.struck){ e.struck = false; if (!done){ said(c, e, 'root', { x: e.x, y: e.y + 0.8 }); c.events.push({ type: 'solved', key: e.mk.key, at: { x: e.x, y: e.y + 0.8 } }); } }
    const T3 = three(); if (!T3) return; if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = [lay(T3, S, X.root, 18, 26, e.x - 0.15, e.y + 26 / 32, 0.046), lay(T3, S, X.stump, 18, 12, e.x - 0.15, e.y + 12 / 32, 0.046)]; }
    e.g[0].visible = !done; e.g[1].visible = done;
  },

  // the wheel of the fall over the ledge. Turned, the fall stops, for as long as nobody puts it back
  limewheel(e, P, dt, c){
    const key = e.mk.key, R = c.RULE, C = CARRY, T = c.T, K = e.K || (e.K = mine(c, e, 'limekeeper')), kept = K && K.alive && !K.away && !R.still; e.kept = kept; e.st = 'idle'; hear(e, P); e.cool = Math.max(0, (e.cool || 0) - dt);
    if (e.struck){ e.struck = false; if (e.cool <= 0){ e.cool = 0.4; if (!R.gates.has(key) && !e.off){ e.off = true; said(c, e, 'stop', { x: e.x, y: e.y + 1 }); } } }
    if (e.off && !kept && !R.gates.has(key)){ e.off = false; R.lift[key] = 0; c.events.push({ type: 'solved', key, at: { x: e.x, y: e.y + 1 } }); }
    if (e.back){ e.back = false; if (e.off){ e.off = false; said(c, e, 'run', { x: e.x, y: e.y + 1 }); } } R.lift[key] = e.off ? 1 : 0;
    const T3 = three(); if (!T3) return;
    if (!e.g){ const W = waterworks(T3), X = texes(T3), S = c.E.scene, ox = e.mk.x - C.wheel, oy = e.mk.y - C.floor, X2 = x => ox + x, Y2 = y => oy + y, [a, b, z] = C.wall;
      e.g = lay(T3, S, W.post, 10, 14, e.x, e.y + 0.44, 0.04); e.wh = lay(T3, S, X.lead, 14, 14, e.x, e.y + 1, 0.041);
      pipes(T3, S, X.pipe, [[X2(C.wheel + 0.5), Y2(C.floor + 3)], [X2(C.wheel + 0.5), Y2(C.lintel + 2.5)], [X2(a + 0.5), Y2(C.lintel + 2.5)]], 0.013, c.lit); lay(T3, S, X.gateF, 48, 11, X2((a + z + 1) / 2) * T, Y2(C.roof + 0.7) * T, 0.03, c.lit); lay(T3, S, X.drain, 24, 4, X2((a + b) / 2) * T, Y2(C.shelf) * T - 0.1, 0.04, c.lit); }
    const run = !R.gates.has(key) && !e.off; e.wh.rotation.z -= dt * (run ? 2.4 : 0) + (e.cool > 0 ? dt * 14 : 0); e.wh.material.color.setHex(run ? 0xffffff : 0x8f96a8);
  },
  limekeeper(e, P, dt, c){
    const R = c.RULE, C = CARRY, T = c.T, W = e.W || (e.W = mine(c, e, 'limewheel')), ox = e.mk.x - C.keeper, oy = e.mk.y - C.floor, floor = (oy + C.foot) * T; hear(e, P); e.x0 = e.x0 == null ? e.x : e.x0;
    if (!e.away && !R.still && R.wet.has('sweep')){ e.away = true; e.vx = 0; e.vy = 0; c.go('swept'); said(c, e, 'swept', { x: e.x, y: e.y + 0.6 }); }
    if (e.st === 'swept'){ const edge = (ox + C.channel[1] + 1) * T; e.vx = Math.min(C.push, e.vx + 16 * dt); e.x = Math.min(edge + 0.62, e.x + e.vx * dt); e.face = -1; c.anim(e, 'attack', 0.3 + 0.1 * Math.sin(e.tm * 20));
      if (e.x > edge){ e.vy = Math.max(-16, e.vy - 40 * dt); e.y += e.vy * dt; if (e.y <= floor){ e.y = floor; c.go('down'); c.events.push({ type: 'thud', e, at: { x: e.x, y: e.y } }); } } }
    else if (e.st === 'down'){ c.anim(e, 'attack', 0.92); }                                           // it stays where it was put down, until he has rested
    else if (W && W.off && !R.still){ if (e.st !== 'turn') c.go('turn'); e.face = -1; e.x = e.x0; c.anim(e, 'attack', Math.min(1, e.tm / C.back) * 0.5); if (e.tm >= C.back){ W.back = true; c.go('idle'); } }
    else { if (e.st !== 'idle') c.go('idle'); e.x = e.x0; e.face = -1; c.anim(e, 'stand', 0); } e.at0 = e.x;
    const T3 = three(); if (!T3) return; if (!e.g){ e.g = lay(T3, c.E.scene, texes(T3).lime, 36, 13, 0, 0, 0.034, c.lit); } e.g.position.set(e.x, e.y + 6 / 16, 0.034);
  },
  // the channel's wheel: the tank over it lasts a while, and fills again
  sluicecock(e, P, dt, c){
    const key = e.mk.key, R = c.RULE, C = CARRY, T = c.T, ox = e.mk.x - C.cock[0], oy = e.mk.y - C.cock[1], at = { x: (ox + C.channel[0] + 1) * T, y: (oy + C.floor) * T + 0.6 }; e.st = 'idle'; hear(e, P); e.run = Math.max(0, (e.run || 0) - dt); e.cool = Math.max(0, (e.cool || 0) - dt);
    if (e.struck){ e.struck = false; if (e.cool <= 0 && e.run <= 0){ e.cool = 0.5; e.run = C.run; said(c, e, 'start', at); } }
    if (e.run > 0) R.wet.add(key); else if (R.wet.has(key)){ R.wet.delete(key); said(c, e, 'dry', at); }
    const T3 = three(); if (!T3) return;
    if (!e.g){ const W = waterworks(T3), X = texes(T3), S = c.E.scene, X2 = x => ox + x, Y2 = y => oy + y; e.g = lay(T3, S, W.post, 10, 14, e.x, e.y + 0.44, 0.054); e.wh = lay(T3, S, W.wheel, 14, 14, e.x, e.y + 1, 0.055); const xm = C.channel[0] - 0.5;
      pipes(T3, S, X.bronze, [[X2(C.cock[0] + 0.5), Y2(C.cock[1])], [X2(C.cock[0] + 0.5), Y2(C.floor - 1)], [X2(xm), Y2(C.floor - 1)], [X2(xm), Y2(C.floor + 1)]], 0.013, c.lit); lay(T3, S, X.mouth, 13, 14, X2(xm) * T, Y2(C.floor + 1.4) * T, 0.02, c.lit);
      for (let k = 0; k < 1; k++) lay(T3, S, X.trough, 24, 6, X2((C.channel[0] + C.channel[1] + 1) / 2) * T, Y2(C.floor) * T - 0.16, 0.014, c.lit); }
    e.wh.rotation.z -= dt * (e.run > 0 ? 2.4 : 0) + (e.cool > 0 ? dt * 14 : 0); e.wh.material.color.setHex(e.run > 0 ? 0xffffff : 0x8f96a8);
  },

  // the servants' door, and its bar: drawn from the passage, and from nowhere else
  doorbar(e, P, dt, c){
    const key = e.mk.key, R = c.RULE, C = CUPS, T = c.T, done = R.gates.has(key), ox = e.mk.x - C.bar; e.st = 'idle'; hear(e, P);
    if (e.struck){ e.struck = false; if (!done && P.x > (ox + C.door + 1) * T){ said(c, e, 'bar', { x: e.x, y: e.y + 1.2 }); c.events.push({ type: 'solved', key, at: { x: e.x, y: e.y + 1.2 } }); } }
    const T3 = three(); if (!T3) return; if (!e.g){ const X = texes(T3), S = c.E.scene; e.dr = lay(T3, S, X.door, 8, 48, 0, e.y + 1.5, 0.045, c.lit); e.g = lay(T3, S, X.bar, 7, 30, e.x - 0.06, e.y + 1.45, 0.046, c.lit); e.dn = lay(T3, S, X.barL, 30, 5, e.x + 1, e.y + 0.16, 0.046, c.lit); e.sw = done ? 1 : 0; }
    e.sw += ((done ? 1 : 0) - e.sw) * Math.min(1, dt * 7); e.g.visible = !done; e.dn.visible = done; const w = 1 + e.sw * 2.4; e.dr.scale.x = w; e.dr.position.x = (ox + C.door) * T + (e.sw > 0.5 ? -(w - 1) * 0.25 : 0.25); e.dr.position.z = e.sw > 0.5 ? 0.012 : 0.045; e.dr.material.color.setHex(e.sw > 0.5 ? 0x9a8a80 : 0xffffff);   // (open, it stands back against the wall behind)
  },
  // a cup, over on its side. A blow rolls it, and that is all a blow does
  spiltcup(e, P, dt, c){
    const done = c.RULE.gates.has(e.mk.key); e.st = 'idle'; hear(e, P); if (e.broken == null) e.broken = !done; e.roll = Math.max(0, (e.roll || 0) - dt * 1.6);
    if (e.struck){ e.struck = false; if (e.broken && e.roll < 0.4){ e.roll = 1; said(c, e, 'cup', { x: e.x, y: e.y + 1 }); } }
    if (e.right){ e.right = false; if (e.broken){ e.broken = false; c.events.push({ type: 'setright', e, at: { x: e.x, y: e.y + 1 } }); } }
    const T3 = three(); if (!T3) return; if (!e.g){ const X = texes(T3), S = c.E.scene; lay(T3, S, X.stand, 26, 15, e.x, e.y + 15 / 32, 0.03, c.lit); lay(T3, S, X.saucer, 12, 3, e.x - 0.3, e.y + 0.94, 0.0312, c.lit); e.g = lay(T3, S, X.cup, 8, 7, e.x, e.y, 0.032, c.lit); }
    const s = Math.sin(e.roll * 9) * e.roll * 0.3; if (e.broken){ e.g.rotation.z = Math.PI / 2; e.g.position.set(e.x + 0.42 + s, e.y + 1.13, 0.032); } else { e.g.rotation.z = 0; e.g.position.set(e.x - 0.28, e.y + 1.2, 0.032); }
  },
  // the cupboard: it is kept. It opens when all in this hall is as it should be; or when there is no one left who keeps it
  cupboard(e, P, dt, c){
    const key = e.mk.key, R = c.RULE, C = CUPS, done = R.gates.has(key); e.st = 'idle'; hear(e, P); const cup = e.cup || (e.cup = mine(c, e, 'spiltcup'));
    if (e.struck){ e.struck = false; if (!done) said(c, e, 'shut', { x: e.x, y: e.y + 0.8 }); }
    if (!done && cup){ if (!e.hall) e.hall = (c.rooms || []).find(r => r.name === C.room) || {}; const H = e.hall, out = c.E.list.some(s => s.type === 'setting' && s.broken && s.x > H.x0 && s.x < H.x1 && s.y > H.y0 && s.y < H.y1);
      if ((cup.broken === false && !out) || (R.unkept && Math.abs(P.x - e.x) < 12 && Math.abs(P.y - e.y) < 6)) c.events.push({ type: 'solved', key, at: { x: e.x, y: e.y + 0.8 } }); }
    const T3 = three(); if (!T3) return; if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = [lay(T3, S, X.board, 26, 26, e.x, e.y + 0.78, 0.047, c.lit), lay(T3, S, X.boardO, 26, 26, e.x, e.y + 0.78, 0.0135, c.lit)]; } e.g[0].visible = !done; e.g[1].visible = done;
  },
};
