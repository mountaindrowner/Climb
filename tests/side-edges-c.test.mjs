// The edges of the Gardens and the Firmament (docs/edges-sheet.md): a part of tests/side-edges.test.mjs, in a file of its own so that they run side by
// side. Each plays its levels through, with everything he has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LV, ST, R, MO, LEVELS, loadLevel, LIFT, ROOM, built, in0, onward, nodesIn, stood } from './helpers/edges.mjs';

// ---- the Gardens (build 118): the Rising Main past the lock, the Last House past his house
const GF = await import('../src/side/regions/gardensfar.js');
const L4 = { ...R.loadLevel(4) }, room4 = n => L4.rooms.find(r => r.name === n), FAR4 = ['main', 'lasthouse', 'attic'];

test('the Gardens: a column further west and one further east, five screens', () => {
  const rs = FAR4.map(room4); assert.ok(rs.every(Boolean)); assert.ok(rs.every(r => r.far && r.wing));
  assert.equal(rs.reduce((n, r) => n + (r.tx1 - r.tx0) * (r.ty1 - r.ty0) / (ROOM.w * ROOM.h), 0), 5);
  const lo = room4('lock'), hh = room4('hishouse'), ma = room4('main'), lh = room4('lasthouse'), at = room4('attic');
  assert.equal(ma.tx1, lo.tx0, 'the main is the column west of the lock'); assert.equal(ma.tx0, 0, 'at the level\'s west edge'); assert.equal(ma.ty1, lo.ty1, 'from the lock down'); assert.equal(ma.ty0 + GF.MAIN.top - 2, lo.ty0, 'its top landing level with the lock\'s floor');
  assert.equal(lh.tx0, hh.tx1, 'the last house is east of his own'); assert.equal(lh.ty0, hh.ty0); assert.equal(lh.tx1, L4.W, 'at the level\'s east edge'); assert.equal(at.ty0, lh.ty1, 'its attic over it');
  assert.equal(ma.gate, ''); assert.equal(ma.look, 'aqueduct'); assert.ok([lh, at].every(r => !r.gate && r.look === 'houses' && r.title === 'THE LAST HOUSE'), 'no gate of its own, as the houses have none');
});

test('the Rising Main: a fall between each landing and the next, a stair in each, its wheel at its foot; and the last fall\'s wheel three falls above it', () => {
  const M = GF.MAIN, ma = room4('main'), at = (x, y) => L4.tiles[(ma.ty0 + y) * L4.W + ma.tx0 + x];
  const flows = L4.flows.filter(f => /^m[0-3]$/.test(f.key)), wheels = L4.marks.filter(m => m.type === 'wheel' && /^m[0-3]$/.test(m.key));
  assert.equal(flows.length, 4); assert.equal(wheels.length, 4); assert.ok(flows.every(f => f.dy === -1 && !f.soft), 'falling water, that bears him down');
  for (const [key, x, y, [wx, wy], h = 12, step = 6] of M.falls){ const w = wheels.find(q => q.key === key), f = flows.find(q => q.key === key);
    assert.equal(f.y0 / LV.T, ma.ty0 + y); assert.equal((f.y1 - f.y0) / LV.T, h); for (let a = x + 2; a <= x + 7; a++) assert.equal(at(a, y + step - 1), LV.ROCK, 'a stair of stone in the fall');
    assert.deepEqual([w.x - ma.tx0, w.y - ma.ty0], [wx, wy]); if (key !== 'm0') assert.equal(wy, y, `${key}: its wheel is at its foot: the way back is his to open`); }
  const m0 = M.falls.find(f => f[0] === 'm0'); assert.equal(m0[3][1], M.top, 'the last fall\'s wheel is on the top landing'); assert.ok(m0[3][1] - m0[2] >= 36, 'three falls above what it shuts');
  const th = L4.marks.find(m => m.type === 'thread' && in0(m, ma)); assert.ok(th.x - ma.tx0 >= m0[1] + 2 && th.x - ma.tx0 <= m0[1] + 7 && th.y - ma.ty0 === m0[2] + m0[5], 'and the thread is on the step in that fall');
  assert.equal(L4.marks.filter(m => m.type === 'sluicer' && in0(m, ma)).length, 2, 'two machines: one of them keeps the top landing\'s wheel');
  // the water: running, each fall bears him down; shut, it is nothing
  R.graph(4, [...R.GIFTS, 'wet']); const f = flows.find(q => q.key === 'm1'), mid = [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2]; assert.ok(LV.flowAt(...mid), 'the falls run'); R.graph(4, R.GIFTS); assert.equal(LV.flowAt(...mid), null, 'a fall he has shut is air');
});

test('the Last House: behind a kept door off his own house; three steps up to its attic', () => {
  const lh = room4('lasthouse'), hh = room4('hishouse'), at = room4('attic'), H = GF.HOUSE;
  for (let y = 2; y <= 7; y++){ assert.equal(L4.tiles[(lh.ty0 + y) * L4.W + lh.tx0], LV.KEPT, 'its door is a kept door'); assert.equal(L4.tiles[(hh.ty0 + y) * L4.W + hh.tx1 - 1], LV.EMPTY, 'off his house\'s east wall'); }
  R.graph(4, [...R.GIFTS, 'upset']); assert.equal(LV.tileAt(lh.tx0, lh.ty0 + 3), LV.ROCK, 'shut while anything in the row is out of its place'); R.graph(4, R.GIFTS); assert.equal(LV.tileAt(lh.tx0, lh.ty0 + 3), LV.EMPTY, 'and open when nothing is');
  assert.equal(L4.marks.filter(m => m.type === 'setting' && (in0(m, lh) || in0(m, at))).length, 0, 'nothing in it can be put out of its place: he cannot shut himself in');
  let last = 2; for (const [y] of H.steps){ assert.ok(y - last <= 7, 'the steps are no more than a leap apart'); last = y; } assert.ok(ROOM.h + 2 - last <= 7, 'and the attic\'s floor a leap over the last');
  assert.ok(L4.marks.some(m => m.type === 'thread' && in0(m, at)), 'a thread in the attic'); assert.ok(L4.marks.some(m => m.type === 'deco' && m.kind === 'doorplate' && m.says && in0(m, at)), 'and the plate that was never cut');
});

// (with every fall in the Aqueducts running he does not come as far as the lock, so the main's falls are not played running here: that a running fall is water that bears him down, and each stair is inside its fall, is held above)
const ALL4 = R.graph(4, R.GIFTS), UPSET4 = R.graph(4, ['upset', ...R.GIFTS]);
test('the Gardens\' far ends, played: down the main and back with the falls shut; the last house only when all is in its place', () => {
  const ma = room4('main'), lh = room4('lasthouse'), at = room4('attic'), M = GF.MAIN;
  for (const n of FAR4) assert.ok(R.reached(ALL4.seen, room4(n), ALL4.W), n + ' is come to');
  const th = L4.marks.find(m => m.type === 'thread' && in0(m, ma)); assert.ok([...ALL4.seen].some(k => Math.abs(k % ALL4.W - th.x) <= 1 && Math.floor(k / ALL4.W) === th.y), 'the thread on the step, with its fall shut');
  assert.ok(stood(ALL4, ma, 10, M.bed, 27, M.bed), 'the bed');
  const inRoom = (G, k, r) => { const i = k % G.W, j = Math.floor(k / G.W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; }, lo = room4('lock');
  assert.ok(!R.reached(UPSET4.seen, lh, UPSET4.W) && !R.reached(UPSET4.seen, at, UPSET4.W), 'the last house: not while anything is out of its place');
  const home = { main: lo, lasthouse: room4('hishouse'), attic: room4('hishouse') };
  for (const n of FAR4){ const from = nodesIn(ALL4, room4(n)); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL4, [k])].some(c => inRoom(ALL4, c, home[n])), `${n}: from ${k % ALL4.W - room4(n).tx0},${Math.floor(k / ALL4.W) - room4(n).ty0} there is a way back`); }
});

// ---- the Firmament (build 119): the Outer Ring past the arms
const FF = await import('../src/side/regions/firmamentfar.js');
const L5 = { ...R.loadLevel(5) }, room5 = n => L5.rooms.find(r => r.name === n);

test('the Firmament: two columns further east, six screens, in off the arms\' floor; the west is the Shard\'s (tests/side-shard)', () => {
  const ou = room5('outer'), ar = room5('arms'); assert.ok(ou && ou.far && ou.wing); assert.equal(ou.title, 'THE OUTER RING'); assert.equal(ou.look, 'orrery'); assert.equal(ou.gate, '', 'open, as the wing is');
  assert.equal((ou.tx1 - ou.tx0) * (ou.ty1 - ou.ty0) / (ROOM.w * ROOM.h), 6);
  assert.equal(ou.tx0, ar.tx1, 'east of the arms'); assert.equal(ou.tx1, L5.W, 'to the level\'s east edge'); assert.equal(ou.ty0, ar.ty0, 'from their floor'); assert.equal(ou.ty1, ar.ty1 + ROOM.h, 'a screen higher than they go');
  assert.equal(L5.X0 - ST.ORG115[5][0], 4 * ROOM.w, 'the Firmament is moved by the Shard\'s four columns to its west, and by nothing else (build 124)');
  for (let y = 2; y <= 7; y++) for (const x of [ar.tx1 - 2, ar.tx1 - 1, ou.tx0, ou.tx0 + 1]) assert.equal(L5.tiles[(ar.ty0 + y) * L5.W + x], LV.EMPTY, 'the way in, at the floor');
  assert.equal(L5.tiles[(ar.ty0 + 1) * L5.W + ou.tx0], LV.ROCK, 'on one floor with the arms');
});

test('the Outer Ring: two planets that turn from the first; the outermost stands at the foot of its turn until its key is turned, in the winding room', () => {
  R.loadLevel(5); LV.setGates();
  const ou = room5('outer'), wi = room5('winding'), G = FF.RING, O = G.outer, T = LV.T;
  const mine = LV.LEVEL.movers.filter(m => m.cx >= ou.x0), ring = mine.filter(m => !m.key), out = mine.filter(m => m.key === O.key);
  assert.equal(mine.length, 3); assert.equal(ring.length, 2); assert.equal(out.length, 1); assert.ok(mine.every(m => m.kind === 'arm'));
  assert.ok(Math.abs(ring[0].ph - ring[1].ph) === 0.5, 'opposite each other'); assert.ok(ring.every(m => m.r === G.r * T));
  // the ring goes by the world's clock; the outermost does not go
  const [a, b] = [LV.moverAt(ring[0], 0), LV.moverAt(ring[0], 3)]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1, 'the ring turns');
  const foot = LV.moverAt(out[0], 0); for (const t of [1, 7.3, 400]) assert.deepEqual(LV.moverAt(out[0], t), foot, 'not wound: it stands');
  assert.ok(Math.abs(foot[0] - (ou.x0 + (O.hub[0] + 0.5) * T)) < 0.3 && Math.abs(foot[1] - (ou.y0 + (O.hub[1] - O.r) * T)) < 0.01, 'at the foot of its turn');
  // from the shelf he can get up on to it; from it the tower's head is far out of reach
  const footRow = O.hub[1] - O.r; assert.ok(footRow - G.row <= 7, 'a leap up from the shelf'); assert.ok(G.tower[2] - footRow > 18, 'and the head of the tower more than he can come up by any means from there');
  assert.ok(G.tower[2] - G.row >= 30, 'the tower is sheer from the shelf: thirty rows'); for (let y = G.row; y < G.tower[2]; y++) assert.equal(L5.tiles[(ou.ty0 + y) * L5.W + ou.tx0 + G.tower[0]], LV.ROCK, 'its face is stone all the way');
  // wound at t = 50: on from where it stood, round the west side and up; at the top of its turn it is over the tower's head, a step away
  LV.RULE.gates.add(O.key); LV.keyRun(O.key, true, 50); assert.deepEqual(LV.moverAt(out[0], 50), foot);
  const q = LV.moverAt(out[0], 50 + O.period / 4), top = LV.moverAt(out[0], 50 + O.period / 2);
  assert.ok(q[0] < foot[0] - O.r * T * 0.9, 'up the west side first: away from the tower');
  assert.ok(Math.abs(top[1] - (ou.y0 + (O.hub[1] + O.r) * T)) < 0.01 && top[1] >= ou.y0 + G.tower[2] * T, 'its top is level with the tower\'s head');
  let near = Infinity; for (let t = 50; t < 50 + O.period; t += 0.05){ const [x, y] = LV.moverAt(out[0], t); if (y >= ou.y0 + (G.tower[2] - 5) * T) near = Math.min(near, ou.x0 + G.tower[0] * T - (x + O.w * T / 2)); }
  assert.ok(near < 7 * T, 'and comes within a leap of it'); for (let t = 50; t < 50 + O.period; t += 0.05){ const [x] = LV.moverAt(out[0], t); assert.ok(x + O.w * T / 2 <= ou.x0 + G.tower[0] * T + 0.26, 'it does not swing into the tower'); }
  // his save keeps it going
  LV.setGates({ [O.key]: 1 }); assert.ok(LV.RULE.gates.has(O.key)); LV.setGates(); assert.ok(!LV.RULE.gates.has(O.key));
  // its key: in the winding room, which is behind the Almanac
  const key = L5.marks.filter(m => m.type === 'windlass'); assert.equal(key.length, 1); assert.equal(key[0].key, O.key); assert.ok(in0(key[0], wi), 'in the winding room'); assert.ok(wi.after, 'behind the Almanac');
  assert.ok(LV.REGION_DATA[5].enemies.windlass && LV.REGION_DATA[5].ai.windlass, 'the Firmament knows what a windlass is');
  // what is there: a chest on the west shelf; a thread and a chest at the tower's head; two lines cut in brass
  const th = L5.marks.filter(m => m.type === 'thread' && in0(m, ou)); assert.equal(th.length, 1); assert.equal(th[0].y - ou.ty0, G.tower[2]); assert.ok(th[0].x - ou.tx0 >= G.tower[0]);
  assert.equal(L5.marks.filter(m => m.type === 'chest' && in0(m, ou)).length, 2); const said = L5.marks.filter(m => m.type === 'deco' && m.says && in0(m, ou)); assert.equal(said.length, 2); assert.ok(said.every(m => m.kind === 'ringplate'));
  const src = readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'); assert.ok(/ringplate: \[/.test(src), 'and the game says them');
});

const ALL5 = R.graph(5, [...R.GIFTS, 'still']), SHUT5 = R.graph(5, ['shut', 'still', ...R.GIFTS]);
test('the Outer Ring, played: the ring and both shelves from the first; the tower\'s head only by the outermost; and a way back', () => {
  const ou = room5('outer'), ar = room5('arms'), G = FF.RING;
  assert.ok(R.reached(R.graph(5, R.arrival(5)).seen, ou, L5.W), 'come to as he arrives, with the wing');
  assert.ok(R.reached(SHUT5.seen, room5('winding'), SHUT5.W), 'he has been in the winding room, and turned nothing');
  assert.ok(stood(SHUT5, ou, G.west[0], G.row, G.west[1], G.row), 'the west shelf'); assert.ok(stood(SHUT5, ou, G.shelf[0], G.row, G.shelf[1], G.row), 'the shelf across');
  assert.ok(!stood(SHUT5, ou, 40, G.tower[2] - 12, 79, 68), 'not the tower\'s head, nor anywhere near it: not with every gift he has');
  assert.ok(stood(ALL5, ou, G.tower[0], G.tower[2], G.tower[1], G.tower[2]), 'wound: the tower\'s head');
  const th = L5.marks.find(m => m.type === 'thread' && in0(m, ou)); assert.ok([...ALL5.seen].some(k => Math.abs(k % ALL5.W - th.x) <= 1 && Math.floor(k / ALL5.W) === th.y), 'and its thread');
  const inRoom = (k, r) => { const i = k % ALL5.W, j = Math.floor(k / ALL5.W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  const from = nodesIn(ALL5, ou); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL5, [k])].some(c => inRoom(c, ar)), `outer: from ${k % ALL5.W - ou.tx0},${Math.floor(k / ALL5.W) - ou.ty0} there is a way back`);
});
