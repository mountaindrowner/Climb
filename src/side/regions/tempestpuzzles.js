// The Tempest's three puzzles (phase 22, build 150; docs/phase22-sheet.md): one in the Tempest, one in each of its wings.
// As the ones before them are (regions/rootspuzzles.js, cloisterpuzzles.js): worked out, not fought and not jumped, made of
// what the place does already, and nobody says how. Set into the rooms last of all.
//   the tallest rod (the anchorage)   three of the Wrights' rods on the hung deck. Lightning strikes the tallest that stands.
//                                     Three blows of anything bend one over. From the foot of the shortest a wire runs along
//                                     the boards to a Wrights' locker, with a coil for its latch
//   stopping an arm (the far pier)    a Wright's-arm that swings a plate out over a drop, toward a pier nobody can climb. The
//                                     plate is iron with the current in it: it moves while it is live, and cannot be stood on
//                                     while it is live. A lever sends the current to the other half, and the arm stays where
//                                     it was. In a room of its own past the cranes: those have decks between their piers
//   the weight that falls while he waits (the upper still)   a weight on a chain over two wheels, and a gate on the other end.
//                                     It sinks only while he stands still, as the Hush come only then. It never goes back
// Solved, each is a key in his save (main.js 'solved'). When the Thunderhead has fallen there is no more lightning, and the
// locker's latch has let go. When the Jar is broken the arm is left over the far pier, where the Wrights rested it.
import { EMPTY, ROCK, SPIKES, SLUICE, room, mark } from '../rooms.js';
import { three, pix, mesh, INK } from './rootspuzzles.js';

// where each is, in its room's own tiles
export const RODS = { room: 'anchorage', floor: 4, door: 6, dw: 2, dh: 6, in: [0, 5], chest: 2, roof: 12, rods: [[13, 2.6], [19, 3.7], [25, 4.8]], blows: 3, every: 3.8, warn: 0.9, live: 0.24, near: 0.45, run: 0.55 };   // rods: x, and how tall it stands. every: seconds between bolts. run: how long a bolt takes along the wire
export const ARM = { room: 'farpier', wide: 40, piv: 19, len: 13.5, end: 29, y: 6, w: 4, mid: 0.417, roof: 19, period: 6.4, lever: 6, pier: 2, edge: 15, drop: [16, 30], face: 31, floor: 17, in: [31, 37], chest: 35 };   // piv: what it hangs from; roof: where that is bolted to; end, y: where its plate is at the far end of its swing (its top); pier, edge: the near pier's floor and its last tile (nothing in the room to stand on is higher: from there no shape of his gets up); mid: how far its swing leans toward the far pier
export const WEIGHT = { room: 'stillb', floor: 12, door: 28, dw: 2, dh: 6, in: [20, 27], chest: 22, sill: 32, wheels: [30, 42], top: 19, rate: 0.62, near: [10, 8.5], hang: 17.2, step: [37, 43] };   // rate: rows a second, while he is still. hang: where the weight hangs from at first
export const KEYS = ['rods', 'arm', 'weight'];

// the far pier: a room off the end of the cranes
function farpier(){
  const r = room(), A = ARM, cut = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; };
  cut(0, 0, 39, 22, ROCK); cut(0, 2, A.face - 1, 18, EMPTY); cut(0, 8, 1, 18, ROCK); cut(8, 19, 14, 19, EMPTY); cut(23, 19, 30, 21, EMPTY); cut(2, 17, 4, 18, ROCK);
  cut(A.drop[0], 1, A.drop[1], 1, EMPTY); cut(A.drop[0], 0, A.drop[1], 0, SPIKES);
  cut(A.in[0], A.floor, A.in[1], A.floor + 5, EMPTY);                                       // the far pier's top, under the roof
  mark(r, 'chest', A.chest, A.floor, { holds: 'shards' }); mark(r, 'crystal', 37, A.floor); mark(r, 'torch', 3, 6); mark(r, 'torch', 33, A.floor + 4); mark(r, 'torch', 30, 11);
  mark(r, 'lever', A.lever, A.pier);
  r.title = 'THE WRECK OF THE WORKS'; return r;
}

export const far = { left: 0, right: 0, build(X){
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => { X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more }); };
  const gate = (R, x, y, w, h, key, more = {}) => { fill(R, x, y, x + w - 1, y + h - 1, SLUICE); put(R, 'gate', x, y, { w, h, key, puzzle: true, ...more }); };
  const inRoom = (R, m, type) => m.type === type && m.x >= R.tx0 && m.x < R.tx1 && m.y >= R.ty0 && m.y < R.ty1;
  // ---- the anchorage: the locker is cut into the stub of rock the deck hangs from, level with the boards
  const an = X.roomOf('anchorage'); if (an){ const D = RODS;
    fill(an, 0, D.floor - 1, D.door + D.dw - 1, D.roof - 1, ROCK); fill(an, D.in[0], D.floor, D.in[1], D.floor + D.dh - 1, EMPTY);
    gate(an, D.door, D.floor, D.dw, D.dh, 'rods', { fallen: true });
    put(an, 'skylock', D.door + D.dw + 1, D.floor, { key: 'rods' }); D.rods.forEach(([x, tall], n) => put(an, 'skyrod', x, D.floor, { n, tall }));
    put(an, 'chest', D.chest, D.floor, { holds: 'shards' }); put(an, 'crystal', D.in[1] - 1, D.floor);
  }
  // ---- past the cranes, in the rock between them and the mountain's face: the far pier
  const cr = X.roomOf('cranes'); if (cr){ const A = ARM;
    const R = X.addRoom((cr.tx1 - X.X0) / 40, (cr.ty0 - X.Y0) / 23, farpier, { ...(cr.look ? { look: cr.look } : {}), ...(cr.wing ? { wing: true } : {}) });
    fill(R, 4, A.pier, A.face - 1, 16, EMPTY); fill(R, 6, 17, 27, 18, EMPTY); fill(R, 8, 19, 13, 19, EMPTY); fill(R, 24, 19, 28, 19, EMPTY); fill(R, A.piv - 2, A.roof, A.piv + 1, 20, ROCK);   // (the wear had let the roof down in the arm's way; and the stone its hanger is bolted to)
    fill(cr, 78, 2, 79, 7, EMPTY);
    put(R, 'mover', A.end - 0.5, A.y, { kind: 'free', w: A.w, key: 'arm', look: 'own', out: true });
    put(R, 'livearm', A.lever + 2, A.pier, { key: 'arm' });
  }
  // ---- the upper still: a cell in the rock over its western door of cloud, a sill before it, and a stepped stone to go up by
  const st = X.roomOf('stillb'); if (st){ const W = WEIGHT, f = W.floor;
    fill(st, W.in[0] - 2, f - 2, W.door + W.dw - 1, 21, ROCK); fill(st, W.door + W.dw, f - 2, W.sill, f - 1, ROCK); fill(st, W.door + W.dw, f, 45, W.top, EMPTY);
    fill(st, W.in[0], f, W.in[1], f + W.dh - 1, EMPTY); gate(st, W.door, f, W.dw, W.dh, 'weight');
    fill(st, W.step[0], 2, W.step[1], 3, ROCK); fill(st, W.step[0] + 2, 4, W.step[1] - 2, 5, ROCK);
    for (const m of X.marks) if (inRoom(st, m, 'deco') && m.kind === 'cloudbank' && m.x === st.tx0 + 38) m.x = st.tx0 + 47;
    put(st, 'sinkweight', W.door + W.dw + 1, f, { key: 'weight' }); put(st, 'chest', W.chest, f, { holds: 'shards' }); put(st, 'crystal', W.in[1] - 1, f);
  }
} };

// ---- what is in them, painted
const HOT = '#feae34', RUST = '#b86f50', DARK = '#733e39';
let TEX = null;
const texes = T3 => TEX || (TEX = {
  // a rod's foot, bolted to the boards; its pole, in a run of eight pixels; the knee it bends at; and the ball at its tip
  foot: pix(T3, 14, 9, f => { f(INK, 0, 5, 14, 4); f('#5a6988', 1, 6, 12, 2); f('#8b9bb4', 1, 6, 12, 1); f(INK, 3, 0, 8, 6); f(DARK, 4, 1, 6, 5); f(RUST, 4, 1, 2, 5); f('#c0cbdc', 2, 7, 1, 1); f('#c0cbdc', 11, 7, 1, 1); }),
  pole: pix(T3, 5, 8, f => { f(INK, 0, 0, 5, 8); f('#8b9bb4', 1, 0, 3, 8); f('#c0cbdc', 1, 0, 1, 8); f('#5a6988', 3, 0, 1, 8); }),
  ring: pix(T3, 9, 5, f => { f(INK, 0, 0, 9, 5); f('#d77643', 1, 1, 7, 3); f(HOT, 1, 1, 4, 1); f(DARK, 1, 3, 7, 1); }),
  tip: pix(T3, 11, 26, f => { f(INK, 4, 0, 3, 15); f('#c0cbdc', 5, 1, 1, 14); f('#ffffff', 5, 1, 1, 4); f(INK, 2, 11, 7, 9); f(INK, 1, 12, 9, 7); f('#d77643', 2, 13, 7, 5); f('#d77643', 3, 12, 5, 7); f(HOT, 3, 13, 2, 2); f('#ffffff', 3, 13, 1, 1); f(DARK, 4, 17, 4, 1); f(INK, 3, 20, 5, 6); f('#8b9bb4', 4, 20, 3, 6); }),
  glow: pix(T3, 25, 25, f => { for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++){ const d = Math.hypot(x - 12, y - 12); if (d < 12 && (d < 6 || (x + y) % 2 === 0) && (d < 9 || (x % 2 === 0 && y % 2 === 0))) f(d < 5 ? '#ffffff' : '#9fc8ff', x, y); } }),
  bolt: pix(T3, 16, 64, f => { let x = 8; const S = [-3, 2, -2, 3, -1, 2, -3, 1, 2, -2, 1, -1, 0]; for (let y = 0; y < 64; y++){ if (y % 5 === 0) x = Math.max(3, Math.min(12, x + S[Math.floor(y / 5)])); f('#9fc8ff', x - 1, y, 3, 1); f('#ffffff', x, y); } }),
  // the wire: copper, in runs of a tile, a clip at each; and the bright bead that runs down it
  wire: pix(T3, 8, 4, f => { f(INK, 0, 0, 8, 4); f('#d77643', 0, 1, 8, 2); f(HOT, 0, 1, 8, 1); f(INK, 3, 0, 3, 4); f('#c0cbdc', 4, 1, 1, 2); }),
  bead: pix(T3, 11, 11, f => { for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++){ const d = Math.abs(x - 5) + Math.abs(y - 5); if (d < 6) f(d < 3 ? '#ffffff' : '#9fc8ff', x, y); } }),
  // the Wrights' locker: plates and rivets, and a coil across it for a latch
  locker: pix(T3, RODS.dw * 8, RODS.dh * 8, f => { const W = RODS.dw * 8, H = RODS.dh * 8; f(INK, 0, 0, W, H); f('#3a4466', 1, 1, W - 2, H - 2); for (const [y, h] of [[2, 12], [34, 12]]){ f('#5a6988', 2, y, W - 4, h); f('#8b9bb4', 2, y, W - 4, 1); f('#8b9bb4', 2, y, 1, h); for (const x of [3, W - 4]) for (const q of [y + 2, y + h - 3]) f('#c0cbdc', x, q, 1, 1); }
    f(INK, 1, 15, W - 2, 18); f('#5a6988', 7, 15, 2, 18); for (let y = 17; y < 32; y += 4){ f(INK, 2, y - 1, W - 4, 4); f('#d77643', 3, y, W - 6, 2); f(HOT, 3, y, W - 9, 1); } }),
  coilhot: pix(T3, RODS.dw * 8, 18, (f, no) => { for (let y = 2; y < 17; y += 4){ f('#9fc8ff', 2, y - 1, 12, 4); f('#ffffff', 3, y, 10, 2); } }),
  // the arm: two beams with a lattice between them, in a run of a tile; its boss at the stone; the plate, and the hanger that keeps it level
  beam: pix(T3, 14, 8, (f, no) => { f(INK, 0, 0, 14, 8); no(4, 0, 6, 8); f('#8b9bb4', 1, 0, 1, 8); f('#5a6988', 2, 0, 1, 8); f('#8b9bb4', 11, 0, 1, 8); f('#5a6988', 12, 0, 1, 8); for (let y = 0; y < 8; y++){ const x = 3 + y; f(INK, x - 1, y, 3, 1); f('#8b9bb4', x, y, 1, 1); } }),
  boss: pix(T3, 24, 24, f => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++){ const d = Math.hypot(x - 11.5, y - 11.5); if (d < 11.8) f(d > 10.6 ? INK : d > 8 ? '#5a6988' : d > 7 ? INK : d > 3.4 ? '#3a4466' : d > 2.4 ? INK : '#c0cbdc', x, y); } for (const [x, y] of [[11, 2], [11, 20], [2, 11], [20, 11]]) f('#c0cbdc', x, y, 2, 2); }),
  plate: pix(T3, ARM.w * 8, 7, f => { const W = ARM.w * 8; f(INK, 0, 0, W, 7); f(RUST, 1, 1, W - 2, 2); f(HOT, 1, 1, W - 2, 1); f(DARK, 1, 3, W - 2, 3); for (let x = 4; x < W - 2; x += 6) f(INK, x, 3, 1, 3); f('#c0cbdc', 2, 4, 1, 1); f('#c0cbdc', W - 3, 4, 1, 1); f('#ffffff', 2, 1, 3, 1); }),
  arc: pix(T3, ARM.w * 8, 7, f => { const Y = [5, 4, 2, 3, 5, 4, 3, 1, 3, 5, 4, 2, 4, 5, 3, 5]; for (let x = 0; x < ARM.w * 8; x++){ const y = Y[(x >> 1) % 16]; if (x % 13 < 9){ f('#2ce8f5', x, y, 1, 2); if (y < 3) f('#ffffff', x, y, 1, 1); } } }),
  // the still's gate: pale bars with a wave across them, as its doors of cloud are; the weight; a wheel; a link; and a bracket
  bars: pix(T3, WEIGHT.dw * 8, WEIGHT.dh * 8, (f, no) => { const W = WEIGHT.dw * 8, H = WEIGHT.dh * 8; f(INK, 0, 0, W, H); for (let x = 1; x < W; x += 5){ f('#8b9bb4', x, 1, 4, H - 2); f('#c0cbdc', x, 1, 2, H - 2); f('#ffffff', x, 1, 1, H - 2); } for (const y of [4, H - 10]){ f(INK, 0, y - 1, W, 7); f('#5a6988', 1, y, W - 2, 5); f('#c0cbdc', 1, y, W - 2, 1); } f(INK, 2, 18, 12, 13); f('#5a6988', 3, 19, 10, 11); for (const y of [21, 25]){ f('#ffffff', 4, y, 3, 1); f('#ffffff', 7, y + 1, 3, 1); f('#ffffff', 10, y, 2, 1); } }),
  weight: pix(T3, 26, 34, f => { f(INK, 10, 0, 6, 7); f('#8b9bb4', 11, 1, 4, 5); f(INK, 12, 2, 2, 3); f(INK, 5, 6, 16, 4); f(INK, 2, 9, 22, 4); f(INK, 0, 12, 26, 22); f('#8b9bb4', 6, 7, 14, 3); f('#5a6988', 3, 10, 20, 3); f('#5a6988', 1, 13, 24, 20); f('#8b9bb4', 1, 13, 24, 1); f('#8b9bb4', 1, 13, 2, 20); f('#c0cbdc', 1, 13, 1, 12); f('#3a4466', 22, 14, 3, 19); f('#3a4466', 2, 30, 23, 3); f(INK, 6, 18, 14, 9); f('#3a4466', 7, 19, 12, 7); for (const y of [21, 24]){ f('#ffffff', 8, y, 3, 1); f('#ffffff', 11, y - 1, 3, 1); f('#ffffff', 14, y, 4, 1); } }),
  wheel: pix(T3, 18, 18, f => { for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++){ const d = Math.hypot(x - 8.5, y - 8.5); if (d < 9) f(d > 7.9 ? INK : d > 6 ? '#8b9bb4' : d > 5 ? INK : d < 2 ? '#c0cbdc' : Math.abs(x - 8.5) < 1.2 || Math.abs(y - 8.5) < 1.2 ? '#5a6988' : INK, x, y); } }),
  link: pix(T3, 4, 8, (f, no) => { f(INK, 0, 0, 4, 8); f('#c0cbdc', 1, 1, 2, 2); no(1, 0, 2, 1); f('#8b9bb4', 1, 5, 2, 2); }),
});
const place = (S, T3, tex, w, h, x, y, z, lit) => { const m = mesh(T3, tex, w, h, lit); m.position.set(x, y, z); S.add(m); return m; };
// a gate drawn as far up as it is (k, of its whole height h): what has gone into the rock over it is not seen
const raise = (m, x, y0, h, k) => { const q = Math.max(0.05, 1 - k); m.scale.y = q; const map = m.material.map; if (map && map.repeat && map.repeat.y !== q){ map.repeat.y = q; map.needsUpdate = true; } m.position.set(x, y0 + h - q * h / 2, 0.0125); };
const angle = ph => ARM.mid + SWING * Math.sin(ph), SWING = Math.asin((ARM.end - ARM.piv) / ARM.len) - ARM.mid;
export const PIVOT = ARM.y + ARM.len * Math.cos(ARM.mid + SWING);   // the arm's pivot, in rows: so that its plate is where its mark is at the far end of its swing
export const plateAt = ph => [ARM.piv + ARM.len * Math.sin(angle(ph)), PIVOT - ARM.len * Math.cos(angle(ph))];

const struck = { guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } };
export const enemies = {
  skyrod: { ai: 'skyrod', own: true, prop: true, noAim: true, hp: 99, w: 0.35, h: 2.4, color: 0x8b9bb4, fly: false, ...struck },
  skylock: { ai: 'skylock', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0xd77643, fly: false, word: 'Struck by lightning' },
  livearm: { ai: 'livearm', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0xb86f50, fly: false, word: 'Shocked' },
  sinkweight: { ai: 'sinkweight', own: true, prop: true, harmless: true, hp: 99, w: 0.2, h: 0.2, color: 0xc0cbdc, fly: false },
};
export const ai = {
  // a rod: struck, it rings and leans; the third blow bends it over at the knee, away from whoever struck it. Up again after a rest
  skyrod(e, P, dt, c){
    const D = RODS, h = e.mk.tall; e.st = 'idle'; e.cool = Math.max(0, (e.cool || 0) - dt); e.hits = e.hits || 0; e.q = Math.max(0, (e.q || 0) - dt * 2.4);
    if (e.struck){ e.struck = false; if (!e.bent && e.cool <= 0){ e.cool = 0.22; e.hits++; e.q = 1; e.side = Math.sign(e.x - P.x) || 1; if (e.hits >= D.blows) e.bent = true; c.events.push({ type: 'skyrod', what: e.bent ? 'bent' : 'hit', at: { x: e.x, y: e.y + 1.3 } }); } }
    const to = e.bent ? 2 : e.hits * 0.13; e.bow = (e.bow || 0) + (to - (e.bow || 0)) * Math.min(1, dt * (e.bent ? 7 : 16));
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene, knee = h * 0.3, g = e.g = new T3.Group(), up = e.up = new T3.Group(); const add = (G, t, w, hh, y, z) => { const m = mesh(T3, t, w, hh, c.lit); m.position.set(0, y, z); G.add(m); return m; };
      for (let y = 0.4; y < knee - 0.1; y += 0.5) add(g, X.pole, 5, 8, y + 0.1, 0); add(g, X.foot, 14, 9, 9 / 32, 0.002); up.position.y = knee; const L = h - knee; for (let y = 0; y < L - 1; y += 0.5) add(up, X.pole, 5, 8, y + 0.25, 0); add(up, X.ring, 9, 5, 0, 0.002); add(up, X.ring, 9, 5, L * 0.5, 0.002); add(up, X.tip, 11, 26, L - 13 / 16, 0.003); e.hot = add(up, X.glow, 25, 25, L - 0.4, 0.004); e.hot.material.alphaTest = 0; e.hot.material.transparent = true; e.hot.visible = false; g.add(up); g.position.set(e.x, e.y, 0.0432); S.add(g); }
    e.up.rotation.z = -(e.side || 1) * e.bow + Math.sin(e.age * 40) * 0.05 * e.q; e.hot.visible = (e.warm || 0) > 0 && !e.bent && Math.sin(e.age * 46) > -(e.warm || 0) * 1.4 + 0.5; e.warm = Math.max(0, (e.warm || 0) - dt * 3);
  },
  // the lightning, the wire and the locker
  skylock(e, P, dt, c){
    const D = RODS, T = c.T, key = e.mk.key, ox = e.mk.x - D.door - D.dw - 1, oy = e.mk.y - D.floor, x0 = (ox + D.door) * T, y0 = oy * T + D.floor * T, kept = c.RULE.gates.has(key), over = !!c.RULE.fallen; e.st = 'idle';
    const R = c.E.list.filter(q => q.type === 'skyrod' && Math.abs(q.home.x - e.home.x) < 20), near = Math.abs(P.x - e.x) < 15 && Math.abs(P.y - e.y) < 9, say = (what, x, y) => { if (near) c.events.push({ type: 'skyrod', what, at: { x, y } }); };
    // it strikes the tallest that is standing; and says so first, at its tip
    const pick = () => R.reduce((a, q) => !q.bent && (!a || q.mk.tall > a.mk.tall) ? q : a, null);   // (by its mark: a rod far from him is asleep, and has not said how high it stands)
    e.clock = (e.clock || 0) + dt; const first = R.find(q => q.mk.n === 0);
    if (!over && e.clock >= D.every - D.warn){ const q = pick(); if (q){ if (!e.told){ e.told = true; say('warn', q.x, q.y + q.mk.tall); } q.warm = 1; } }
    if (e.clock >= D.every){ e.clock = 0; e.told = false; const q = over ? null : pick(); if (q){ e.last = q.mk.n; e.hit = false; e.live = D.live; e.on = q; e.at = q.y + q.mk.tall; say('bolt', q.x, q.y + q.mk.tall); if (q === first && !kept) e.run = 0.001; } }
    if (e.live > 0){ e.live -= dt; const q = e.on; if (!e.hit && c.hit(q.x - D.near, q.y - 0.2, q.x + D.near, q.y + q.d.h, 'Struck by lightning', q.x)) e.hit = true; }
    // down the short one it goes on: along the wire, to the latch
    if (e.run > 0){ e.run += dt / D.run; if (e.run >= 1){ e.run = 0; e.glad = 1; c.events.push({ type: 'solved', key, at: { x: x0 + D.dw * T / 2, y: y0 + 1.5 } }); } }
    e.glad = Math.max(0, (e.glad || 0) - dt * 1.4); const to = kept || over ? 1 : 0; e.up = e.up == null ? to : e.up + Math.max(-dt * 1.6, Math.min(dt * 1.6, to - e.up));
    const T3 = three(); if (!T3) return; const hx = first ? first.home.x : e.x + 4, wy = y0 - 0.17;
    if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = place(S, T3, X.locker.clone(), D.dw * 8, D.dh * 8, 0, 0, 0.0125, c.lit); e.g.material.map.needsUpdate = true; e.coil = place(S, T3, X.coilhot, D.dw * 8, 18, x0 + D.dw * T / 2, y0 + 1.5, 0.0127); e.bead = place(S, T3, X.bead, 11, 11, 0, 0, 0.05); e.bolts = [0, 1, 2].map(() => { const m = place(S, T3, X.bolt, 16, 64, 0, 0, 0.7); m.material.alphaTest = 0; m.visible = false; return m; });
      for (let x = x0 + D.dw * T + 0.25; x < hx - 0.1; x += 0.5) place(S, T3, X.wire, 8, 4, x, wy, 0.0436, c.lit); for (let y = 0; y < 3; y++){ const m = place(S, T3, X.wire, 8, 4, x0 + D.dw * T + 0.12, wy + 0.25 + y * 0.5, 0.0436, c.lit); m.rotation.z = Math.PI / 2; } }
    raise(e.g, x0 + D.dw * T / 2, y0, D.dh * T, e.up * 0.94); e.coil.visible = e.glad > 0.05 && Math.sin(e.age * 50) > -0.4 && e.up < 0.5;
    e.bead.visible = e.run > 0; if (e.run > 0){ const L = hx - (x0 + D.dw * T), all = L + 1.4, d = e.run * all; e.bead.position.set(d < L ? hx - d : x0 + D.dw * T + 0.12, d < L ? wy : wy + d - L, 0.05); }
    e.bolts.forEach((m, k) => { m.visible = e.live > 0; if (m.visible){ const h = 4.2, y = e.at + h * (k + 0.5); m.scale.set((Math.random() < 0.5 ? -1 : 1) * 1, h / 4, 1); m.position.set(e.on.x + (k ? (Math.random() - 0.5) * 0.3 : 0), y, 0.7); } });
  },
  // the arm. It swings while its half has the current, and its plate gives a shock then. When the current goes, it is where it was
  livearm(e, P, dt, c){
    const A = ARM, T = c.T, key = e.mk.key, R = c.RULE, ox = e.mk.x - A.lever - 2, oy = e.mk.y - A.pier, kept = R.gates.has(key), rest = kept || R.still, live = !rest && !R.swFree && R.sw === 0; e.st = 'idle';
    const B = e.B || (e.B = (c.movers || []).find(m => m.key === key)); if (e.ph == null) e.ph = rest ? Math.PI / 2 : -Math.PI / 2;
    const near = Math.abs(P.x - (ox + A.piv) * T) < 14 && Math.abs(P.y - (oy + 9) * T) < 9, say = what => { if (near) c.events.push({ type: 'livearm', what, at: { x: e.px || e.x, y: e.py || e.y } }); };
    if (live) e.ph += dt * Math.PI * 2 / A.period; else if (rest){ const u = ((e.ph % 6.2832) + 6.2832) % 6.2832, go = Math.PI / 2 - u; e.ph = u + Math.max(-dt, Math.min(dt, go)); }
    if (e.was != null && e.was !== live && !rest) say(live ? 'go' : 'stop'); e.was = live;
    const [px, py] = plateAt(e.ph), x = (ox + px) * T, y = (oy + py) * T; e.px = x; e.py = y;
    if (B && !rest){ B.fx = x; B.fy = live ? -99 : y; }   // (live, it holds nobody up: it throws him off. Once it is at rest for good it is where its mark is: level.js moverAt)
    if (live && c.hit(x - A.w * T / 2, y - 0.4, x + A.w * T / 2, y + 0.12, 'Shocked', x)) say('shock');
    if (!kept && P.x > (ox + A.face) * T + 0.3 && P.y > (oy + A.floor) * T - 0.1) c.events.push({ type: 'solved', key, at: { x, y } });
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene, g = e.g = new T3.Group(); for (let k = 0; k < Math.floor(A.len) - 1; k++){ const m = mesh(T3, X.beam, 14, 8, c.lit); m.position.y = -(k + 0.5) * 0.5; g.add(m); } S.add(g); for (let y = PIVOT + 0.5; y < A.roof; y++) place(S, T3, X.beam, 14, 8, (ox + A.piv) * T, (oy + y) * T, 0.0435, c.lit); place(S, T3, X.boss, 24, 24, (ox + A.piv) * T, (oy + PIVOT) * T, 0.046, c.lit); e.pl = place(S, T3, X.plate, A.w * 8, 7, 0, 0, 0.0455, c.lit); e.arc = [0, 1].map(() => place(S, T3, X.arc, A.w * 8, 7, 0, 0, 0.0465)); g.position.set((ox + A.piv) * T, (oy + PIVOT) * T, 0.0445); }
    if (live && c.E.R && c.E.R.glint && Math.random() < dt * 7) c.E.R.glint(x, y + 0.2, 0xbfe0ff, 0.8, 5, 0.2);
    e.g.rotation.z = angle(e.ph); e.pl.position.set(x, y - 7 / 32, 0.0455); e.pl.material.color.setHex(live || !R.sw && !rest ? 0xffffff : 0x9aa2b4);
    e.arc.forEach((m, k) => { m.visible = live && (Math.sin(e.age * 23) > 0) === !k; m.scale.x = Math.sin(e.age * 17 + k) > 0 ? 1 : -1; m.position.set(x, y + (k ? 0.02 : 0.16), 0.0465); });
  },
  // the weight. It is let down, and the gate is let up, only while he stands still
  sinkweight(e, P, dt, c){
    const W = WEIGHT, T = c.T, key = e.mk.key, R = c.RULE, ox = e.mk.x - W.door - W.dw - 1, oy = e.mk.y - W.floor, x0 = (ox + W.door) * T, y0 = (oy + W.floor) * T, kept = R.gates.has(key); e.st = 'idle';
    const here = Math.abs(P.x - (x0 + 1)) < W.near[0] && Math.abs(P.y - y0) < W.near[1], still = here && !kept && (R.hush || 0) > 0.2, was = e.up || 0;
    if (still) e.up = Math.min(W.dh, was + W.rate * dt); if (kept) e.up = Math.min(W.dh, was + 2.4 * dt); e.up = e.up || 0; const moves = e.up > was;
    R.lift[key] = Math.floor(e.up + 1e-6); if (!kept && moves && Math.floor(e.up * 1.6) > Math.floor(was * 1.6)) c.events.push({ type: 'sinkweight', what: e.up >= W.dh ? 'full' : 'sink', at: { x: x0 + 0.5, y: y0 + e.up * T } });
    if (!kept && P.x < x0 - 0.1 && P.x > (ox + W.in[0]) * T - 0.5 && P.y > y0 - 0.3 && P.y < y0 + W.dh * T) c.events.push({ type: 'solved', key, at: { x: x0, y: y0 + 1.5 } });
    const T3 = three(); if (!T3) return; const [wa, wb] = W.wheels.map(x => (ox + x) * T), wy = (oy + W.top) * T, r = 0.5, hy = (oy + W.hang) * T - e.up * T;
    if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = place(S, T3, X.bars.clone(), W.dw * 8, W.dh * 8, 0, 0, 0.0125, c.lit); e.g.material.map.needsUpdate = true; e.wh = [wa, wb].map(x => place(S, T3, X.wheel, 18, 18, x, wy, 0.0445, c.lit)); e.wt = place(S, T3, X.weight, 26, 34, wb + r, 0, 0.0442, c.lit); e.top = []; for (let x = wa; x < wb; x += 0.5){ const m = place(S, T3, X.link, 4, 8, x, wy + r, 0.0438, c.lit); m.rotation.z = Math.PI / 2; e.top.push(m); } e.in = []; e.in.push(place(S, T3, X.link, 4, 8, wa - r, wy - 0.25, 0.0438, c.lit)); e.down = []; for (let k = 0; k < 11; k++) e.down.push(place(S, T3, X.link, 4, 8, wb + r, 0, 0.0438, c.lit)); }
    raise(e.g, x0 + W.dw * T / 2, y0, W.dh * T, Math.min(0.95, e.up / W.dh)); e.wt.position.y = hy - 17 / 16; const slip = (e.up * T) % 0.5; e.wh.forEach(m => { m.rotation.z = -e.up * T / r; });
    e.down.forEach((m, k) => { const y = hy + 0.05 + k * 0.5; m.visible = y < wy + 0.1; m.position.y = y; }); e.top.forEach((m, k) => { m.position.x = wa + ((k * 0.5 + slip) % (wb - wa)); });
  },
};
