// The Firmament's two puzzles (phase 22; src/side/regions/firmamentpuzzles.js), held to what tests/side-puzzles.test.mjs
// holds the first three to: played by their own rule, with the real motor and creatures. The reach of their prizes, by
// the real motor from where he wakes, is at the foot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const PZ = await import('../src/side/regions/firmamentpuzzles.js'), { LENS, HATCH } = PZ;
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = 99; return P; };
const solved = (P, E, log) => log.some(e => e.type === 'solved'), where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0];
const gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = g => LV.tileAt(g.x, g.y) === LV.EMPTY;
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], only = t => e => e.type === t, one = (E, t) => E.list.find(e => e.type === t);
const said = (log, t) => log.filter(e => e.type === t).map(e => e.what);

test('each has a key of its own, a chest of shards behind it, and is shut as he finds it; his save keeps it', () => {
  start(5); for (const k of PZ.KEYS){ const g = gate(k); assert.ok(g && g.puzzle && !open(g), k); }
  for (const [n, x, y] of [['lens', LENS.chest, LENS.base], ['arms', HATCH.chest, HATCH.floor]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); }
  LV.setGates({ lens: 1 }); assert.ok(open(gate('lens')) && !open(gate('hourhatch'))); LV.setGates({ hourhatch: 1 }); assert.ok(open(gate('hourhatch')) && !open(gate('lens'))); LV.setGates();
});

// ---- the lens
const plank = (r, k) => LV.tileAt(r.tx0 + LENS.run[k][0] + 1, r.ty0 + LENS.row) === LV.LEDGE;
const notch = n => { let k = 0; return e => t => { if (k < n && t > 0.3 + k * 0.6){ e.d.guard(e); k++; } }; };
test('the plank in the beam is there on both halves of the beat; its neighbours come and go; wherever the beam is turned', () => {
  assert.equal(LV.PHASE.all, false);
  for (let n = 0; n < 4; n++){ const E = start(5), r = room('lens'), P = man(r, 28, 2), e = one(E, 'telescope'), k0 = (LENS.first + n) % 4; play(E, P, notch(n)(e), { secs: 2.6, only: only('telescope') }); assert.equal(e.at, k0);
    const saw = [0, 1, 2, 3].map(() => new Set()); play(E, P, () => saw.forEach((s, k) => s.add(plank(r, k))), { secs: 5, only: only('telescope') });
    saw.forEach((s, k) => assert.deepEqual([...s].sort(), k === k0 ? [true] : [false, true], `beam on ${k0}, plank ${k}`)); }
});
test('left alone, or with the beam on any other plank, what the clock lets out never comes home', () => {
  for (const n of [0, 1, 2]){ const E = start(5), r = room('lens'), P = man(r, 28, 2), e = one(E, 'telescope'), R = play(E, P, notch(n)(e), { secs: n ? 16 : 40, only: only('telescope') }), w = said(R.log, 'lens'); assert.ok(!solved(P, E, R.log)); assert.ok(!open(gate('lens')));
    assert.ok(w.filter(q => q === 'out').length >= 3 && w.filter(q => q === 'smash').length >= 2, 'and another is let out every time'); }
});
test('the beam on the plank that breaks the run, and it rolls home: the door is up, and stays up', () => {
  const E = start(5), r = room('lens'), P = man(r, 28, 2), e = one(E, 'telescope'), R = play(E, P, notch(3)(e), { secs: 12, only: only('telescope'), until: solved }); assert.ok(solved(P, E, R.log)); assert.ok(open(gate('lens')));
  const S = play(E, P, notch(1)(e), { secs: 12, only: only('telescope') }); assert.ok(!S.log.some(q => q.type === 'solved') && open(gate('lens')), 'and turning it away after does not undo it');
});
test('turned past it, it comes round again; turned away while one is on its way, that one falls and the next does not', () => {
  const E = start(5), r = room('lens'), P = man(r, 28, 2), e = one(E, 'telescope'), o = { only: only('telescope') }; play(E, P, notch(4)(e), { secs: 4, ...o }); assert.equal(e.at, LENS.first);
  play(E, P, () => {}, { secs: 6.2, ...o }); play(E, P, notch(3)(e), { secs: 1.8, ...o }); assert.equal(e.at, 2); assert.ok(!e.w || e.w.st !== 'cup'); play(E, P, () => {}, { secs: 9, ...o, until: () => e.w && e.w.st === 'roll' && LV.PHASE.t % 4.8 < 0.4 }); assert.ok(e.w && e.w.st === 'roll'); e.d.guard(e);
  play(E, P, () => {}, { secs: 4, ...o }); assert.ok(!open(gate('lens')));
  const R = play(E, P, notch(3)(e), { secs: 14, ...o, until: solved }); assert.ok(solved(P, E, R.log));
});
test('the telescope is not beside what it moves, and is where a blow in any shape finds it', () => {
  const E = start(5), r = room('lens'), e = one(E, 'telescope'); assert.ok(Math.abs(e.x - at(r, LENS.door, 0).x) > 3 && at(r, 0, LENS.base).y - e.y > 5); assert.ok(e.d.h >= 2 && LV.solidAt(e.x, e.y - 0.2), 'on the floor, as high as he is');
});

// ---- the hour after
const hatch = only('hourhatch'), turns = () => LV.LEVEL.movers.filter(m => m.kind === 'arm' && Math.abs(m.r - 7) < 0.1);
test('the hatch is open only at the hour after its own, and only as a planet passes; the hour is another each time round', () => {
  const E = start(5), r = room('arms'), P = man(r, 41, 5.05), g = gate('hourhatch'), hours = new Set(), per = new Map(); let wasOpen = false, opened = 0;
  play(E, P, t => { const h = PZ.hourAt(LV.PHASE.t), o = open(g); if (t < 1.5) return; if (o){ hours.add(h); if (!wasOpen) opened++; const y = turns().map(m => LV.moverAt(m, LV.PHASE.t)).filter(p => p[0] / T - r.tx0 > 48).map(p => p[1] / T - r.ty0); assert.ok(y.some(v => v > HATCH.floor - 9 && v < HATCH.floor + HATCH.h + 4), 'a planet is by it'); } wasOpen = o; per.set(h, (per.get(h) || 0) + 1 / 60); }, { secs: 64, only: hatch });
  assert.deepEqual([...hours], [(HATCH.cut + 1) % HATCH.n]); assert.ok(opened === 3, `opened ${opened} times`); assert.equal(per.size, HATCH.n);
});
// aboard as a planet comes to the foot of its turn, off again at the hatch: `when(open)` says whether to step off
const ride = (w, when, secs = 60, jump = true) => { const E = start(5), r = room('arms'), P = man(r, 42, 5.05), g = gate('hourhatch'); P.weapon = w; let j = -9, off = null, on = null;
  const R = play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P), m = turns().map(q => LV.moverAt(q, LV.PHASE.t + 0.3)).find(q => q[1] / T - r.ty0 < 8.7);
    if (P.grounded && y < 6 && on === null && m && Math.abs(m[0] - P.x) < 0.8 && t - j > 1){ j = t; I.tap('jump'); } if (P.grounded && y > 7) on = on || t;
    if (P.grounded && x > 50 && y > (jump ? 19.5 : 22) && y < 27 && off === null && when(open(g))){ off = t; if (jump) I.tap('jump'); } I.hold('jump', t - j < 0.5 || (jump && off !== null && t - off < 0.3)); I.hold('right', off !== null); }, { secs, only: hatch, until: solved });
  undress(); return { ok: solved(P, E, R.log), at: where(r, P), on, off, t: R.t, E, P, r }; };
test('in every shape he gets aboard, rides round, and steps off into it at the hour after', () => {
  for (const w of SHAPES){ const R = ride(w, o => o, 60, w !== 'spear'); assert.ok(R.on !== null, `${w}: aboard`); assert.ok(R.ok, `${w}: in (${R.at.map(v => v.toFixed(1))})`); assert.ok(open(gate('hourhatch')), 'and it stays open for him'); }
});
test('at any other hour it is shut in his face, and it costs him a turn; the next time round it is his', () => {
  const R = ride('sword', o => !o, 12); assert.ok(R.off !== null && !R.ok && !open(gate('hourhatch')), 'shut'); assert.ok(R.at[1] < HATCH.floor - 2, 'and he has dropped past it');  assert.ok(R.P.hp >= 98, 'a drop to the floor, at the most');
  assert.ok(ride('sword', o => o).ok);
});
test('it never shuts on him, and once he is in it is open for good', () => {
  const E = start(5), r = room('arms'), P = man(r, HATCH.x + 1, HATCH.floor), g = gate('hourhatch'); LV.RULE.lift.hourhatch = HATCH.h; let shut = 0; const Q = at(r, HATCH.x + 1, HATCH.floor); one(E, 'hourhatch').was = true;
  play(E, P, () => { P.x = Q.x; P.y = Q.y; P.vx = P.vy = 0; if (!open(g)) shut++; }, { secs: 24, only: hatch }); assert.equal(shut, 0);
  const R = play(E, P, (t, I) => I.hold('right', true), { secs: 2, only: hatch, until: solved }); assert.ok(solved(P, E, R.log)); play(E, P, () => {}, { secs: 25, only: hatch }); assert.ok(open(g));
});

// ---- the prizes, by the real motor from where he wakes (all star-glass there at once, every planet everywhere on its way)
const R = await import('./helpers/reach.mjs'), GIFTS = ['breaker', 'dash', 'glide'];
const near = (G, r, x, y) => [...G.seen].some(k => Math.abs(k % G.W - r.tx0 - x) <= 2 && Math.abs(Math.floor(k / G.W) - r.ty0 - y) <= 1), HERE = { lens: ['lens', LENS.chest, LENS.base], hourhatch: ['arms', HATCH.chest, HATCH.floor] };
test('neither prize without its puzzle worked out, both with; and what was in the two rooms is come to as it was', () => {
  const no = R.graph(5, [...GIFTS, 'unsolved']), of = n => no.rooms.find(r => r.name === n); for (const [k, [n, x, y]] of Object.entries(HERE)){ assert.ok(R.reached(no.seen, of(n), no.W), `${n} itself`); assert.ok(!near(no, of(n), x, y), `${k}: come to without it`); }
  for (const [n, x, y] of [['lens', 23, 13], ['lens', 35, 2], ['arms', 6, 23], ['arms', 73, 31]]) assert.ok(near(no, of(n), x, y), `${n}: the chest at ${x}, ${y}`);
  const yes = R.graph(5, GIFTS); for (const [k, [n, x, y]] of Object.entries(HERE)){ assert.ok(yes.gates.includes(k), `${k} is come to`); assert.ok(near(yes, of(n), x, y), `${k}: its prize`); }
});
