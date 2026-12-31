// The Firmament's two puzzles (phase 22; docs/phase22-sheet.md): one in the Firmament, one in the Orrery Wing. As the
// others are (regions/rootspuzzles.js): worked out, not fought and not jumped, made of what the place does already, and
// nobody says how. Set into the rooms last of all, so nothing that was there has moved.
//   the lens (the lens room)     the great telescope throws a beam of starlight, and star-glass in the beam is there on
//                                both halves of the beat. High under the roof a clock lets out a small world on every
//                                beat, to roll down a run of star-glass to a cup; one plank of the run is always gone
//                                when it comes to it, and it falls. The cup hangs on the chain of a door
//   the hour after (the arms)    a hatch in a wall that an arm carries him past, with an hour cut over it. The dial calls
//                                the hours. As everything here does, the hatch keeps the hour after the one it says
// Solved, each is a gate with a key in his save (main.js 'solved').
import { EMPTY, ROCK, SLUICE, GLASS_A, GLASS_B } from '../rooms.js';
import { three, pix, mesh, INK, hash } from './rootspuzzles.js';
import { HUB, ARMS } from './orrery.js';

// where each is, in its room's own tiles
// run: the planks, in the order a world comes to them, each [its first tile, its kind]. A world is let out as the first
// kind lights and is `per` seconds on each: so the third plank, which keeps the other half, is always out when it gets there
export const LENS = { room: 'lens', x: 14, floor: 2, row: 18, w: 3, run: [[21, GLASS_A], [18, GLASS_A], [15, GLASS_B], [12, GLASS_B]], per: 0.8, first: 3, cup: 10, sink: 6, case: 24,
  cell: [2, 5], door: 6, dw: 2, sill: 9, base: 14, dh: 6, chest: 3 };
// n: how many hours the dial has; cut: the one over the hatch (counted from none). It turns to the next as each planet
// comes to the foot of its turn, so a rider from there is at the hatch at the middle of the hour. (Three hours and two planets: whichever he rides, the hour that is called is another each time round)
export const HATCH = { room: 'arms', x: 59, w: 2, floor: 20, h: 9, in: [61, 67], chest: 65, wall: [59, 70], base: 18, top: 30, dial: [48, 14], n: 3, cut: 1, from: -9, to: 7 };   // from, to: how far below and above the hub's height the planet is when the hatch opens for it and shuts after it
export const KEYS = ['lens', 'hourhatch'];
const ARM = ARMS[0], HALF = ARM.period / 2;
// the hour it is, by the world's clock (level.js PHASE.t): it turns as one planet or the other is at the foot of its turn
export const hourAt = t => ((Math.floor((t - ARM.period * 0.25) / HALF) % HATCH.n) + HATCH.n) % HATCH.n;
export const hourOf = () => (HATCH.cut + 1) % HATCH.n;   // the hour it does open at

export const far = { left: 0, right: 0, build(X){
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more });
  const gate = (R, x, y, w, h, key) => { fill(R, x, y, x + w - 1, y + h - 1, SLUICE); put(R, 'gate', x, y, { w, h, key, puzzle: true }); };
  // ---- the lens room: a closet built out of the west wall under the roof, and the run of star-glass across to it
  const le = X.roomOf('lens'); if (le){ const L = LENS, d = L.door + L.dw - 1;
    fill(le, L.cell[0], L.base - 2, d, 20, ROCK); fill(le, d + 1, L.base - 1, L.sill, L.base - 1, ROCK); fill(le, L.cell[0], L.base, L.cell[1], L.base + L.dh - 1, EMPTY); fill(le, d + 1, L.base, 27, 20, EMPTY);
    gate(le, L.door, L.base, L.dw, L.dh, 'lens');
    for (const [x, k] of L.run) fill(le, x, L.row, x + L.w - 1, L.row, k);
    put(le, 'telescope', L.x, L.floor, { key: 'lens', cuts: L.run.map(([x]) => [x - L.x, L.row - L.floor]) }); put(le, 'chest', L.chest, L.base, { holds: 'shards' });
    // (a star-lamp stood where the telescope does, and the room's two eyes hung before the cup and the clock: each a few steps off)
    for (const [type, x, y, x1, y1] of [['crystal', 16, 2, 19, 2], ['oculus', 13, 14, 17, 12], ['oculus', 27, 15, 28, 13]]) for (const m of X.marks) if (m.type === type && m.x === le.tx0 + x && m.y === le.ty0 + y){ m.x = le.tx0 + x1; m.y = le.ty0 + y1; }
  }
  // ---- the arms: the wall under the east shelf brought out as far as the planets' way, and a closet in it
  const ar = X.roomOf('arms'); if (ar){ const H = HATCH;
    fill(ar, H.wall[0], H.base, H.wall[1], H.top, ROCK); fill(ar, H.in[0], H.floor, H.in[1], H.floor + H.h - 1, EMPTY);
    gate(ar, H.x, H.floor, H.w, H.h, 'hourhatch');
    put(ar, 'hourhatch', H.x, H.floor, { key: 'hourhatch' }); put(ar, 'chest', H.chest, H.floor, { holds: 'shards' }); put(ar, 'crystal', H.in[1], H.floor);
  }
} };

// ---- what is in them, painted
const BR = ['#733e39', '#b86f50', '#d77643', '#feae34', '#fee761'], disc = (f, cx, cy, r, col) => { for (let y = -r; y <= r; y++){ const w = Math.floor(Math.sqrt(r * r + r * 0.8 - y * y)); f(col, cx - w, cy + y, w * 2 + 1, 1); } };
const WORLDS = [['#0099db', '#2ce8f5'], ['#b55088', '#f6757a'], ['#3e8948', '#63c74d']];
let TEX = null;
const texes = T3 => TEX || (TEX = {
  // the telescope's tube, lying to the right of its pivot: three drawn lengths, each wider than the last, an eyepiece, a lens
  tube: pix(T3, 58, 20, f => { const seg = (x, w, h, c) => { const y = 10 - (h >> 1); f(INK, x, y - 1, w, h + 2); f(BR[1], x, y, w, h); f(BR[3], x, y + 1, w, Math.max(1, h >> 2)); f(BR[0], x, y + h - 2, w, 2); if (c){ f(INK, x + w - 3, y - 2, 3, h + 4); f(BR[4], x + w - 2, y - 1, 1, 3); f(BR[2], x + w - 2, y + 2, 1, h - 1); } };
    f(INK, 0, 6, 4, 8); f('#8b9bb4', 1, 7, 2, 6); seg(3, 15, 6, true); seg(18, 18, 9, true); seg(36, 19, 12, true); f(INK, 54, 2, 4, 16); f(BR[3], 55, 3, 2, 14); f('#2ce8f5', 56, 5, 2, 10); f('#ffffff', 56, 6, 1, 4); for (const x of [22, 27, 41, 46]) f(INK, x, 11, 1, 1); f(BR[4], 38, 6, 10, 1); }),
  // what it stands on: a fluted foot of pale stone, a brass fork, a quadrant cut with notches behind it
  stand: pix(T3, 34, 32, f => { for (let y = 0; y < 13; y++){ const w = Math.round(Math.sqrt(169 - (12 - y) * (12 - y))); f(INK, 17 - w - 1, y, w * 2 + 2, 1); if (y > 0){ f(BR[1], 17 - w, y, w * 2, 1); f(BR[3], 17 - w, y, 2, 1); } } for (let k = 0; k < 9; k++){ const a = Math.PI * (k + 0.5) / 9; f(INK, 17 + Math.round(Math.cos(a) * 10) - 1, 12 - Math.round(Math.sin(a) * 10), 2, 2); } disc(f, 17, 12, 6, INK);
    f(INK, 11, 12, 12, 9); f(BR[2], 12, 12, 10, 8); f(BR[3], 12, 12, 3, 8); f(BR[0], 20, 12, 2, 8); f(INK, 9, 20, 16, 9); f('#c0cbdc', 10, 21, 14, 7); for (const x of [13, 17, 21]) f('#8b9bb4', x, 22, 1, 6); f('#ffffff', 10, 21, 14, 1); f(INK, 3, 28, 28, 4); f('#8b9bb4', 4, 29, 26, 2); f('#c0cbdc', 4, 29, 26, 1); }),
  hub: pix(T3, 9, 9, f => { disc(f, 4, 4, 4, INK); disc(f, 4, 4, 3, BR[3]); disc(f, 4, 4, 1, BR[0]); f(BR[4], 2, 2, 2, 1); }),
  // its wheel: a ship's wheel of brass, a grip on every spoke
  wheel: pix(T3, 22, 22, f => { for (let k = 0; k < 6; k++){ const a = k * Math.PI / 3; for (let q = 2; q < 11; q++) f(INK, Math.round(10 + Math.cos(a) * q) - 1, Math.round(10 + Math.sin(a) * q) - 1, 3, 3); } for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++){ const d = Math.hypot(x - 10.5, y - 10.5); if (d < 8.6 && d > 4.6) f(d > 7.8 || d < 5.4 ? INK : x + y < 20 ? BR[3] : BR[2], x, y); } for (let k = 0; k < 6; k++){ const a = k * Math.PI / 3; for (let q = 2; q < 11; q++) f(q > 7 ? BR[4] : BR[2], Math.round(10 + Math.cos(a) * q), Math.round(10 + Math.sin(a) * q)); } disc(f, 10, 10, 2, INK); f(BR[4], 9, 9, 2, 2); }),
  // the clock that lets them out: a brass case under the roof, a round pane, a spout at its foot
  case: pix(T3, 34, 24, (f, no) => { f(INK, 6, 0, 26, 3); f(BR[0], 7, 0, 24, 2); f(INK, 4, 2, 30, 18); f(BR[1], 5, 3, 28, 16); f(BR[3], 5, 3, 28, 1); f(BR[3], 5, 3, 1, 16); f(BR[0], 5, 17, 28, 2); disc(f, 20, 10, 8, INK); disc(f, 20, 10, 7, BR[3]); disc(f, 20, 10, 6, '#262b44'); for (const [x, y] of [[7, 5], [30, 5], [7, 15], [30, 15]]) f(BR[4], x, y); f(INK, 0, 13, 6, 9); no(0, 15, 4, 6); f(BR[2], 0, 14, 6, 1); f(INK, 3, 19, 11, 4); f(BR[2], 4, 20, 9, 2); f(BR[3], 4, 20, 9, 1); }),
  ...Object.fromEntries(WORLDS.map(([a, b], k) => ['world' + k, pix(T3, 11, 11, f => { disc(f, 5, 5, 5, INK); disc(f, 5, 5, 4, a); f(b, 3, 2, 4, 2); f(b, 2, 4, 2, 2); f(b, 6, 6, 2, 2); f('#ffffff', 3, 2, 2, 1); f(BR[3], 1, 5, 9, 1); })])),
  cup: pix(T3, 22, 20, f => { f(INK, 9, 0, 4, 4); f(BR[3], 10, 1, 2, 2); for (let k = 0; k < 8; k++){ f(BR[1], 10 - k, 3 + k); f(BR[1], 11 + k, 3 + k); } f(INK, 0, 10, 22, 4); f(BR[3], 1, 11, 20, 1); f(BR[2], 1, 12, 20, 1); for (let y = 0; y < 6; y++){ const w = 9 - Math.floor(y * y * 0.22); f(INK, 10 - w - 1, 14 + y, w * 2 + 4, 1); if (y < 5){ f(BR[1], 10 - w, 14 + y, w * 2 + 2, 1); f(BR[3], 10 - w, 14 + y, 2, 1); } } }),
  link: pix(T3, 4, 8, (f, no) => { f(INK, 0, 0, 4, 8); f(BR[3], 1, 1, 2, 2); no(1, 0, 2, 1); f(BR[1], 1, 5, 2, 2); }),
  pulley: pix(T3, 12, 12, f => { disc(f, 5, 5, 5, INK); disc(f, 5, 5, 4, BR[2]); disc(f, 5, 5, 3, INK); f(BR[3], 1, 5, 9, 1); f(BR[3], 5, 1, 1, 9); f(BR[4], 4, 4, 3, 3); }),
  // the closet's door: dark plates in a brass frame, a small world set in it
  door: pix(T3, LENS.dw * 8, LENS.dh * 8, f => { const W = LENS.dw * 8, H = LENS.dh * 8; f(INK, 0, 0, W, H); f(BR[2], 1, 1, W - 2, H - 2); f(BR[3], 1, 1, W - 2, 1); f(BR[3], 1, 1, 1, H - 2); f(INK, 3, 3, W - 6, H - 6); f('#3a4466', 4, 4, W - 8, H - 8); f('#5a6988', 4, 4, W - 8, 1); for (const y of [13, H - 14]){ f(INK, 3, y, W - 6, 3); f(BR[2], 3, y + 1, W - 6, 1); } disc(f, 8, H >> 1, 5, INK); disc(f, 8, H >> 1, 4, BR[3]); disc(f, 8, H >> 1, 3, WORLDS[0][0]); f(WORLDS[0][1], 6, (H >> 1) - 2, 3, 2); f('#ffffff', 6, (H >> 1) - 2); }),
  // the hatch: brass slats, one lapped over the next
  hatch: pix(T3, HATCH.w * 8, HATCH.h * 8, f => { const W = HATCH.w * 8, H = HATCH.h * 8; f(INK, 0, 0, W, H); for (let y = 1; y < H - 1; y += 7){ f(BR[1], 1, y, W - 2, 6); f(BR[3], 1, y, W - 2, 1); f(BR[2], 1, y + 1, W - 2, 2); f(BR[0], 1, y + 5, W - 2, 1); f(INK, 3, y + 3, 1, 1); f(INK, W - 4, y + 3, 1, 1); } f(INK, 5, H - 9, W - 10, 4); f(BR[4], 6, H - 8, W - 12, 2); }),
  // the plate over it, with its hour cut in it as the floor of hours has them: so many strokes
  plate: pix(T3, 30, 14, f => { f(INK, 0, 0, 30, 14); f(BR[2], 1, 1, 28, 12); f(BR[3], 1, 1, 28, 2); f(BR[0], 1, 11, 28, 2); for (const x of [2, 26]) f(BR[4], x, 2, 2, 1); const n = HATCH.cut + 1; for (let q = 0; q < n; q++) f(INK, 15 - (n * 5 - 2) / 2 + q * 5, 3, 3, 8); }),
  // the pin beside it that a planet knocks in passing
  pin: pix(T3, 16, 7, f => { f(INK, 4, 1, 12, 5); f('#8b9bb4', 5, 2, 10, 3); f('#c0cbdc', 5, 2, 10, 1); disc(f, 3, 3, 3, INK); disc(f, 3, 3, 2, BR[3]); }),
  // the dial, and the hours on it; the lit face of each is another drawing over it
  dial: pix(T3, 54, 54, f => { disc(f, 26, 26, 26, INK); disc(f, 26, 26, 25, BR[1]); disc(f, 26, 26, 23, BR[3]); disc(f, 26, 26, 22, INK); disc(f, 26, 26, 21, '#262b44'); for (let k = 0; k < 48; k++){ const a = k * Math.PI / 24, r = k % 12 === 6 ? 17 : 19; for (let q = r; q < 21; q++) f(k % 6 ? '#5a6988' : BR[2], Math.round(26 + Math.cos(a) * q), Math.round(26 + Math.sin(a) * q)); } for (let k = 0; k < 14; k++) f(k % 3 ? '#8b9bb4' : '#2ce8f5', 12 + Math.floor(hash(k, 3) * 28), 12 + Math.floor(hash(k, 8) * 28)); }),
  ...Object.fromEntries([0, 1].flatMap(lit => Array.from({ length: HATCH.n }, (_, k) => ['hour' + k + (lit ? 'lit' : ''), pix(T3, 21, 13, f => { f(INK, 0, 0, 21, 13); f(lit ? BR[3] : BR[1], 1, 1, 19, 11); f(lit ? '#fff2d0' : BR[2], 1, 1, 19, 2); f(lit ? BR[2] : BR[0], 1, 10, 19, 2); for (let q = 0; q <= k; q++) f(INK, 10 - (k * 4 + 2) / 2 + q * 4, 3, 2, 7); })]))),
  hand: pix(T3, 5, 17, f => { f(INK, 1, 0, 3, 17); f(BR[4], 2, 1, 1, 15); f(INK, 0, 3, 5, 4); f(BR[4], 1, 4, 3, 2); }),
  // the shaft that takes the hour from the dial to the hatch, and the bevel wheel at its corner
  shaft: pix(T3, 8, 4, f => { f(INK, 0, 0, 8, 4); f(BR[2], 0, 1, 8, 2); f(BR[3], 0, 1, 8, 1); f(BR[4], 2, 1, 1, 1); }),
  bevel: pix(T3, 14, 14, f => { for (let k = 0; k < 8; k++){ const a = k * Math.PI / 4; f(INK, Math.round(6 + Math.cos(a) * 5.4) - 1, Math.round(6 + Math.sin(a) * 5.4) - 1, 4, 4); } disc(f, 6, 6, 5, INK); for (let k = 0; k < 8; k++){ const a = k * Math.PI / 4; f(BR[3], Math.round(6 + Math.cos(a) * 5.4), Math.round(6 + Math.sin(a) * 5.4), 2, 2); } disc(f, 6, 6, 4, BR[2]); disc(f, 6, 6, 1, INK); }),
});
const PIV = { y: 1.6, len: 1.95 };   // the telescope's pivot over the floor, and its lens from the pivot
// a beam from the lens to a plank, painted once for each plank: a wedge of light, thin at its edges and dithered away
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const beamTex = (T3, lx, ly, x0, x1, y) => { const l = Math.min(lx - 0.5, x0), r = Math.max(lx + 0.5, x1), W = Math.round((r - l) * 16), H = Math.round((y - ly) * 16); return { w: W, h: H, x: (l + r) / 2, y: (ly + y) / 2, map: pix(T3, W, H, f => { for (let v = 0; v < H; v++){ const k = 1 - v / H, a = (lx - 0.3 + (x0 - lx + 0.3) * k - l) * 16, b = (lx + 0.3 + (x1 - lx - 0.3) * k - l) * 16; for (let u = Math.ceil(a); u < b; u++){ const e = Math.min(u - a, b - u) / (b - a), g = 0.3 + e * 1.1 - k * 0.12, d = BAYER[(v & 3) * 4 + (u & 3)] / 16; if (g > d) f(e > 0.3 ? '#8fdcf4' : '#3f86b8', u, v); } } }) }; };
// a door that goes up into its lintel: what is over the lintel is not drawn
const lifting = (T3, m, top) => { if (T3.Plane) m.material.clippingPlanes = [new T3.Plane(new T3.Vector3(0, -1, 0), top)]; };
const row = (T3, S, tex, w, h, x0, y0, dx, dy, n, z, rot, lit) => { for (let k = 0; k < n; k++){ const m = mesh(T3, tex, w, h, lit); m.position.set(x0 + dx * k, y0 + dy * k, z); m.rotation.z = rot; S.add(m); } };

export const enemies = {
  telescope: { ai: 'telescope', own: true, prop: true, noAim: true, hp: 99, w: 0.7, h: 2.4, color: 0xfeae34, fly: false, guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } },
  hourhatch: { ai: 'hourhatch', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 1, color: 0xfeae34, fly: false },
};
export const ai = {
  telescope(e, P, dt, c){
    const T = c.T, L = LENS, key = e.mk.key, R = c.RULE, ox = e.mk.x - L.x, oy = e.mk.y - L.floor, X = x => (ox + x) * T, Y = y => (oy + y) * T, done = R.gates.has(key), t = c.PHASE.t, half = c.PHASE.period, SPEED = L.w * T / L.per, glassY = Y(L.row + 1), RAD = 0.3; e.st = 'idle';
    if (e.at == null){ e.at = L.first; e.turn = 1; e.spin = 0; e.down = done ? 1 : 0; e.last = Math.floor(t / (half * 2)); e.n = 0; }
    const near = Math.abs(P.x - X(18)) < 17 && Math.abs(P.y - Y(9)) < 9, say = (what, x, y) => { if (near) c.events.push({ type: 'lens', what, at: { x, y } }); };
    // a blow turns the wheel, and the wheel turns it one notch along the run; past the last it swings back to the first
    e.cool = Math.max(0, (e.cool || 0) - dt); e.turn = Math.min(1, e.turn + dt / 0.35);
    if (e.struck){ e.struck = false; if (e.cool <= 0){ e.cool = 0.3; e.from = e.at; e.at = (e.at + 1) % L.run.length; e.turn = 0; e.spin += 1; say('notch', e.x, e.y + 1.4); } }
    const at = L.run[e.at][0]; R.beam = e.turn >= 0.6 ? { x0: ox + at, x1: ox + at + L.w - 1, y: oy + L.row } : null;
    // the worlds: one is let out every time the first kind of star-glass lights
    const beat = Math.floor(t / (half * 2)), into = t - beat * half * 2;
    if (done){ if (e.w && e.w.st !== 'cup') e.w = null; }
    else if (beat !== e.last){ e.last = beat; if (!e.w || e.w.st !== 'roll'){ e.w = { st: 'roll', k: e.n++ % 3, x: X(L.run[0][0] + L.w), y: glassY + RAD, vy: 0 }; say('out', e.w.x, e.w.y); } }
    const w = e.w; if (w){
      if (w.st === 'roll'){ w.x = X(L.run[0][0] + L.w) - SPEED * into; const i = Math.floor(w.x / T);
        if (w.x < X(L.run[3][0]) - 0.1){ w.st = 'drop'; w.vy = 0; }
        else if (into > 0.05 && c.tileAt(i, oy + L.row) === 0 && c.tileAt(Math.floor((w.x + 0.12) / T), oy + L.row) === 0){ w.st = 'fall'; w.vy = 0; say('slip', w.x, w.y); } }
      else if (w.st === 'fall'){ w.vy -= 25 * dt; w.y += w.vy * dt; w.x -= SPEED * 0.5 * dt; if (c.solidAt(w.x, w.y - RAD)){ say('smash', w.x, w.y); e.w = null; } }
      else if (w.st === 'drop'){ w.vy -= 25 * dt; w.y += w.vy * dt; w.x += (X(L.cup + 1) - w.x) * Math.min(1, dt * 14); if (w.y < glassY - 0.3){ w.st = 'cup'; c.events.push({ type: 'lens', what: 'cup', at: { x: X(L.cup + 1), y: glassY - 0.4 } }); c.events.push({ type: 'solved', key, at: { x: X(L.door + 1), y: Y(L.base) } }); } }
    }
    e.down = Math.min(1, e.down + (done ? dt / 1.3 : 0));
    const T3 = three(); if (!T3) return; const S = c.E.scene, X3 = texes(T3), add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; }, px = e.x, py = e.y + PIV.y, aim = k => { const [q] = L.run[k]; return Math.atan2(glassY - 0.1 - py, X(q + L.w / 2) - px); };
    if (!e.g){ add(mesh(T3, X3.stand, 34, 32, c.lit), px, e.y + 1, 0.0285); e.g = add(mesh(T3, X3.tube, 58, 20, c.lit), 0, 0, 0.029); e.g.geometry.translate((PIV.len * 16 - 29) / 16 + 0.02, 0, 0); add(mesh(T3, X3.hub, 9, 9, c.lit), px, py, 0.0295); e.wh = add(mesh(T3, X3.wheel, 22, 22, c.lit), px, e.y + 0.95, 0.03);
      e.beams = L.run.map(([q], k) => { const a = aim(k), lx = px + Math.cos(a) * PIV.len, ly = py + Math.sin(a) * PIV.len, B = beamTex(T3, lx, ly, X(q), X(q + L.w), glassY - 0.1), m = new T3.Mesh(new T3.PlaneGeometry(B.w / 16, B.h / 16), new T3.MeshBasicMaterial({ map: B.map, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, opacity: 0 })); return add(m, B.x, B.y, 0.0135); });
      const cx = X(L.case) + 0.95, cy = Y(21) - 0.75; add(mesh(T3, X3.case, 34, 24, c.lit), cx, cy, 0.0295); e.seen = [0, 1, 2].map(k => add(mesh(T3, X3['world' + k], 11, 11, c.lit), cx + 0.25, cy + 0.12, 0.0297)); e.ws = [0, 1, 2].map(k => add(mesh(T3, X3['world' + k], 11, 11, c.lit), 0, 0, 0.0292));
      e.cu = add(mesh(T3, X3.cup, 22, 20, c.lit), X(L.cup + 1), 0, 0.0294); e.links = Array.from({ length: 12 }, () => add(mesh(T3, X3.link, 4, 8, c.lit), X(L.cup + 1), 0, 0.0288)); e.pu = add(mesh(T3, X3.pulley, 12, 12, c.lit), X(L.cup + 1) - 0.22, Y(21) - 0.36, 0.0296); row(T3, S, X3.link, 4, 8, X(L.door + L.dw) + 0.2, Y(21) - 0.14, 0.5, 0, 2, 0.0287, Math.PI / 2, c.lit);
      e.dr = add(mesh(T3, X3.door, L.dw * 8, L.dh * 8, c.lit), X(L.door) + L.dw * T / 2, 0, 0.0125); lifting(T3, e.dr, Y(L.base + L.dh)); }
    // the tube comes round the short way over the top
    const a1 = aim(e.at), a0 = e.from == null ? a1 : aim(e.from), u = e.turn * e.turn * (3 - 2 * e.turn), over = e.turn < 1 ? Math.sin(e.turn * Math.PI * 3) * (1 - e.turn) * 0.05 : 0; e.g.position.set(px, py, 0.029); e.g.rotation.z = a0 + (a1 - a0) * u + over;
    e.ang = (e.ang || 0) + (-e.spin * Math.PI / 3 - (e.ang || 0)) * Math.min(1, dt * 11); e.wh.rotation.z = e.ang;
    e.beams.forEach((m, k) => { const to = k === e.at && e.turn >= 0.6 ? 0.42 + 0.05 * Math.sin(e.age * 2.3) : 0; m.material.opacity += (to - m.material.opacity) * Math.min(1, dt * (to ? 9 : 22)); m.visible = m.material.opacity > 0.01; });
    if (R.beam && c.E.R && c.E.R.glint){ c.E.R.glint(X(at + L.w / 2), glassY - 0.1, 0x9fe8ff, 1.05, 4.6, 0); c.E.R.glint(px + Math.cos(a1) * PIV.len, py + Math.sin(a1) * PIV.len, 0x9fe8ff, 0.8, 2.6, 0); }
    const nxt = e.n % 3; e.seen.forEach((m, k) => { m.visible = !done && k === nxt; m.rotation.z = -(half * 2 - into) * 1.2; }); e.ws.forEach((m, k) => { m.visible = !!w && w.k === k || !w && done && k === 0; });
    const dn = e.down * e.down * (3 - 2 * e.down) * L.sink * T, cy = glassY - 0.95 - dn; e.cu.position.y = cy; e.links.forEach((m, k) => { const y = cy + 0.85 + k * 0.5; m.visible = y < Y(21) - 0.4; m.position.y = y; }); e.pu.rotation.z = dn * 3;
    const W3 = e.ws[w ? w.k : 0]; if (w || done){ const inCup = done || w.st === 'cup'; W3.position.set(inCup ? X(L.cup + 1) : w.x, inCup ? cy + 0.24 : w.y, inCup ? 0.0293 : 0.0292); W3.rotation.z = inCup ? 0.4 : (X(L.run[0][0] + L.w) - w.x) / RAD; }
    e.dr.position.y = Y(L.base) + L.dh * T / 2 + (dn / (L.sink * T)) * (L.dh * T - 0.3);
  },
  // the dial, and the hatch that listens to it
  hourhatch(e, P, dt, c){
    const T = c.T, H = HATCH, key = e.mk.key, R = c.RULE, ox = e.mk.x - H.x, oy = e.mk.y - H.floor, X = x => (ox + x) * T, Y = y => (oy + y) * T, done = R.gates.has(key), t = c.PHASE.t, x0 = X(H.x), x1 = X(H.x + H.w), y0 = Y(H.floor); e.st = 'idle';
    const hour = hourAt(t), cy = Y(HUB[1]), cx = X(HUB[0] + 0.5), near = Math.abs(P.x - X(50)) < 20 && Math.abs(P.y - Y(18)) < 14, say = (what, x, y) => { if (near) c.events.push({ type: 'dial', what, at: { x, y } }); };
    if (e.hour == null){ e.hour = hour; e.up = done ? 1 : 0; e.kick = 0; } if (hour !== e.hour){ e.hour = hour; e.lit = 1; say('hour', X(H.dial[0]), Y(H.dial[1])); }
    // a planet going up past it: it knocks the pin. At the hour after the one cut over it, the hatch opens for it
    const by = (c.movers || []).some(m => m.kind === 'arm' && Math.abs(m.cx - cx) < 0.1 && Math.abs(m.r - ARM.r * T) < 0.1 && (() => { const a = (t / m.period + m.ph) * Math.PI * 2 * m.dir, y = Math.sin(a) * m.r / T; return Math.cos(a) > 0 && y > H.from && y < H.to; })());
    const inWay = P.x + 0.42 > x0 && P.x - 0.42 < x1 && P.y < y0 + H.h * T && P.y + (P.h || 2.4) > y0, open = by && hour === hourOf(), up = open || (inWay && e.was);
    if (by && !e.by){ e.kick = 1; if (!done) say(open ? 'open' : 'knock', x0, y0 + 0.6); } if (!by && e.by && e.was && !up && !done) say('shut', x0, y0 + 0.6); e.by = by;
    R.lift[key] = up ? H.h : 0; e.was = up || done;
    if (!done && P.x > x1 - 0.1 && P.x < X(H.in[1] + 1) && P.y > y0 - 0.1 && P.y < y0 + H.h * T) c.events.push({ type: 'solved', key, at: { x: x0 + 0.5, y: y0 + 1.5 } });
    e.lit = Math.max(0, (e.lit || 0) - dt * 1.4); e.kick = Math.max(0, e.kick - dt * 2.2); e.up += Math.sign((e.was ? 1 : 0) - e.up) * Math.min(Math.abs((e.was ? 1 : 0) - e.up), dt / 0.28);
    const T3 = three(); if (!T3) return; const S = c.E.scene, X3 = texes(T3), add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; }, dx = X(H.dial[0] + 0.5), dy = Y(H.dial[1]);
    if (!e.g){ const bx = X(H.x + 2.5), n = Math.round((bx - dx - 1.6) / 0.5); row(T3, S, X3.shaft, 8, 4, dx + 1.85, dy, 0.5, 0, n, 0.0112, 0, c.lit); row(T3, S, X3.shaft, 8, 4, bx, dy + 0.5, 0, 0.5, Math.round((Y(H.base) - dy) / 0.5), 0.0112, Math.PI / 2, c.lit); e.bv = add(mesh(T3, X3.bevel, 14, 14, c.lit), bx, dy, 0.0114);
      e.g = add(mesh(T3, X3.dial, 54, 54, c.lit), dx, dy, 0.0113); const R0 = 1.0; e.hs = [0, 1].map(l => Array.from({ length: H.n }, (_, k) => { const a = Math.PI / 2 - k * Math.PI * 2 / H.n; return add(mesh(T3, X3['hour' + k + (l ? 'lit' : '')], 21, 13, l ? null : c.lit), dx + Math.cos(a) * R0, dy + Math.sin(a) * R0, l ? 0.01145 : 0.0114); })); e.hd = add(mesh(T3, X3.hand, 5, 17, c.lit), dx, dy, 0.0115); e.hd.geometry.translate(0, 5 / 16, 0); add(mesh(T3, X3.hub, 9, 9, c.lit), dx, dy, 0.0116);
      e.dr = add(mesh(T3, X3.hatch, H.w * 8, H.h * 8, c.lit), x0 + H.w * T / 2, 0, 0.0125); lifting(T3, e.dr, y0 + H.h * T); add(mesh(T3, X3.plate, 30, 14, c.lit), x0 + 1.05, y0 + H.h * T + 0.5, 0.0128); e.pn = add(mesh(T3, X3.pin, 16, 7, c.lit), x0 - 0.3, y0 + 0.75, 0.0127); }
    const to = Math.PI * -2 * hour / H.n; e.ha = e.ha == null ? to : e.ha; let d = (to - e.ha) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; e.ha += d * Math.min(1, dt * 9); e.hd.rotation.z = e.ha; e.bv.rotation.z = -e.ha * 2;
    e.hs[1].forEach((m, k) => { m.visible = k === hour; }); if (c.E.R && c.E.R.glint){ const a = Math.PI / 2 + to; c.E.R.glint(dx + Math.cos(a), dy + Math.sin(a), 0xfeae34, 0.8 + e.lit * 0.6, 3.4 + e.lit * 2, 0); c.E.R.glint(x0 + 1, y0 + H.h * T + 0.3, 0xffc070, 0.75, 3.6, 0); }
    e.dr.position.y = y0 + H.h * T / 2 + e.up * (H.h * T - 0.3); e.pn.rotation.z = -Math.sin(e.kick * Math.PI) * 0.7 - (!e.was && e.kick > 0 ? Math.sin(e.kick * 40) * 0.04 : 0);
  },
};
