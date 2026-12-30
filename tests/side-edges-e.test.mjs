// The edges of the Flooded Levels, the Great Shaft and the Hollow (docs/edges-sheet.md): a part of tests/side-edges.test.mjs, in a file of its own so that they run side by
// side. Each plays its levels through, with everything he has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LV, ST, R, MO, LEVELS, loadLevel, LIFT, ROOM, built, in0, onward, nodesIn, stood } from './helpers/edges.mjs';

// ---- the Flooded Levels (build 120): the Drowned Stope
const DF = await import('../src/side/regions/floodedfar.js');
const L8 = { ...R.loadLevel(8) }, room8 = n => L8.rooms.find(r => r.name === n);

test('the Flooded Levels: a column further west, three screens, two of them in the rock under the level: a stope under water, air in its roof, a grate at its foot', () => {
  const st = room8('stope'), ch = room8('chapel'), S = DF.STOPE, at = (x, y) => L8.tiles[(st.ty0 + y) * L8.W + st.tx0 + x];
  assert.ok(st && st.far && st.wing); assert.equal(st.title, 'THE DROWNED STOPE'); assert.equal(st.gate, '');
  assert.equal((st.tx1 - st.tx0) * (st.ty1 - st.ty0) / (ROOM.w * ROOM.h), 3); assert.equal(st.tx0, 0); assert.equal(st.tx1, ch.tx0, 'west of the chapel'); assert.equal(st.ty1, ch.ty1, 'its top screen beside it');
  assert.equal(st.ty0, L8.Y0 - ROOM.h, 'and down a screen into the rock under the level'); assert.ok(st.ty0 >= 0); assert.equal(L8.X0 - ST.ORG115[8][0], ROOM.w, 'the level is a column wider to the west: a save follows');
  assert.equal(S.door, 2 * ROOM.h + 2, 'the way in is at the chapel\'s floor'); for (let y = S.door; y <= S.door + 5; y++) for (const x of [st.tx1 - 2, st.tx1 - 1, ch.tx0, ch.tx0 + 1]) assert.equal(L8.tiles[(st.ty0 + y) * L8.W + x], LV.EMPTY);
  // the water: to the row the dry ledge's top is at; the dome over it is air
  const w = L8.marks.filter(m => m.type === 'water' && in0(m, st)); assert.equal(w.length, 1); assert.equal(w[0].y - st.ty0 + w[0].h, S.water); assert.ok(!w[0].deep, 'it has a top: there is air over it'); assert.ok(w[0].w >= ROOM.w, 'wall to wall, and through the way in');
  for (let x = S.ledge[0]; x <= S.ledge[1]; x++){ assert.equal(at(x, S.water - 1), LV.ROCK, 'the dry ledge'); for (let d = 0; d < 5; d++) assert.equal(at(x, S.water + d), LV.EMPTY, 'air over it'); }
  assert.ok(S.water - S.door >= 8, 'the air is over the way in'); assert.ok(S.door - 7 > 18, 'and the foot far under it');
  // the windlass is in the air; what it raises is under two screens of water
  const lass = L8.marks.filter(m => m.type === 'windlass' && in0(m, st)); assert.equal(lass.length, 1); assert.equal(lass[0].key, S.key); assert.equal(lass[0].y - st.ty0, S.water); assert.ok(lass[0].says);
  const g = L8.marks.filter(m => m.type === 'gate' && in0(m, st)); assert.equal(g.length, 1); assert.equal(g[0].key, S.key); assert.equal(g[0].x - st.tx0, S.grate[0]); assert.equal(g[0].y - st.ty0, 2); assert.equal(g[0].h, 6);
  for (let y = 2; y <= 7; y++) for (let x = S.grate[0]; x <= S.grate[1]; x++) assert.equal(at(x, y), LV.SLUICE); assert.equal(at(S.grate[0], 8), LV.ROCK, 'under a bench of stone'); assert.equal(at(S.grate[0], 1), LV.ROCK);
  assert.ok(lass[0].y - g[0].y >= 2 * ROOM.h, 'two screens apart');
  for (let y = 2; y <= 7; y++) for (let x = S.strong[0]; x <= S.strong[1]; x++) assert.equal(at(x, y), LV.EMPTY, 'the strong-room'); for (let x = S.strong[0]; x <= S.strong[1]; x++) assert.equal(at(x, 8), LV.ROCK);
  const th = L8.marks.filter(m => m.type === 'thread' && in0(m, st)); assert.equal(th.length, 1); assert.ok(th[0].x - st.tx0 <= S.strong[1] && th[0].y - st.ty0 === 2, 'the thread is in the strong-room');
  assert.equal(L8.marks.filter(m => m.type === 'chest' && in0(m, st)).length, 1); assert.equal(L8.marks.filter(m => m.type === 'deco' && m.kind === 'chalk' && m.says && in0(m, st)).length, 1);
  assert.equal(L8.marks.filter(m => m.type === 'eel' && in0(m, st)).length, 0, 'no eels in it');
});

const ALL8 = R.graph(8, R.GIFTS), SHUT8 = R.graph(8, ['shut', ...R.GIFTS]);
test('the Drowned Stope, played: the air and its ledge; the strong-room only with the grate up; and a way back', () => {
  const st = room8('stope'), ch = room8('chapel'), S = DF.STOPE, W = ALL8.W;
  const inR = (k, r) => { const i = k % W, j = Math.floor(k / W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  assert.ok(ALL8.gates.includes(S.key)); assert.ok(!SHUT8.gates.includes(S.key));
  for (const G of [ALL8, SHUT8]){ assert.ok(stood(G, st, S.ledge[0], S.water, S.ledge[1], S.water), 'the dry ledge'); assert.ok(stood(G, st, S.grate[1] + 1, 2, 26, 3), 'the foot of the stope'); }
  assert.ok(stood(ALL8, st, S.strong[0], 2, S.strong[1], 7), 'the strong-room'); assert.ok(!stood(SHUT8, st, S.strong[0], 2, S.strong[1], 7), 'not while the grate stands');
  for (const G of [ALL8, SHUT8]){ const from = nodesIn(G, st); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(G, [k])].some(c => inR(c, ch)), `from ${k % W - st.tx0},${Math.floor(k / W) - st.ty0} there is a way back`); }
});

// ---- the Great Shaft (build 120): the Adit
const GSF = await import('../src/side/regions/shaftfar.js');
const L9 = { ...R.loadLevel(9) }, room9 = n => L9.rooms.find(r => r.name === n);

test('the Great Shaft: a column further west, two screens, half-way down the drop: a tunnel, a wall of stone at its mouth, and a raise at its far end', () => {
  const ad = room9('adit'), sp = room9('stopped'), dr = room9('drop'), A = GSF.ADIT, at = (r, x, y) => L9.tiles[(r.ty0 + y) * L9.W + r.tx0 + x];
  for (const r of [ad, sp]){ assert.ok(r && r.far && r.wing); assert.equal(r.title, 'THE ADIT'); } assert.equal(ad.gate, ''); assert.equal(sp.gate, 'glide', 'the room over is come to on a wind');
  assert.equal(ad.tx1, dr.tx0); assert.equal(ad.tx0, 0); assert.equal(ad.ty0, dr.ty0 + ROOM.h, 'the middle screen of the drop\'s three'); assert.equal(sp.ty0, ad.ty1); assert.equal(sp.ty1, dr.ty1); assert.equal(L9.X0 - ST.ORG115[9][0], ROOM.w, 'a save follows');
  assert.equal(A.stage - ROOM.h, A.mouth, 'the mouth is at the stage'); for (let y = A.stage; y <= A.stage + 5; y++) for (let x = 0; x <= 7; x++) assert.equal(at(dr, x, y), LV.EMPTY, 'through the shaft\'s west wall'); assert.equal(at(dr, 8, A.stage - 1), LV.ROCK, 'off the stage of the camp');
  for (let x = 2; x <= 39; x++) assert.equal(at(ad, x, A.mouth), LV.EMPTY, 'the tunnel'); for (let y = A.mouth; y < ROOM.h; y++) assert.equal(at(ad, A.raise[0] + 3, y), LV.EMPTY); for (let y = 0; y < A.head; y++){ assert.equal(at(sp, A.raise[0] + 3, y), LV.EMPTY, 'the raise'); assert.equal(at(sp, A.raise[1] + 1, y), LV.ROCK, 'sheer'); assert.equal(at(sp, A.raise[0] - 1, y), LV.ROCK); }
  const tall = ROOM.h - A.mouth + A.head; assert.ok(tall > 18, 'the raise is ' + tall + ' rows: more than he climbs by any means');
  // one sill in it: coming down, two drops, neither further than he takes unhurt; going up, the second pitch is more than he climbs
  for (let x = A.raise[1] - 2; x <= A.raise[1]; x++) assert.equal(at(ad, x, A.sill - 1), LV.ROCK); assert.equal(at(ad, A.raise[1] + 1, A.sill - 1), LV.ROCK, 'out of the wall');
  const hi = ROOM.h + A.head - A.sill, lo = A.sill - A.mouth; assert.ok(hi <= 18 && hi >= 16, 'the upper pitch: ' + hi); assert.ok(lo <= 18, 'the lower: ' + lo);
  // the wall keeps the wind off: the raise's air answers to it, and is not there until it is down
  const wb = L9.marks.filter(m => m.type === 'windbreak'); assert.equal(wb.length, 1); assert.ok(in0(wb[0], ad)); assert.equal(wb[0].key, A.key); assert.equal(wb[0].x - ad.tx0, A.wall); assert.ok(A.wall - A.raise[1] >= 20, 'the wall is at the mouth; the raise at the other end');
  R.loadLevel(9); LV.setGates(); const u = LV.LEVEL.updrafts.filter(q => q.wall === A.key); assert.equal(u.length, 1); const mid = [(ad.tx0 + A.raise[0] + 3) * LV.T, (ad.ty0 + ROOM.h + 2) * LV.T];
  assert.equal(LV.updraftAt(...mid), null, 'the wall stands: no wind'); LV.RULE.walls.add(A.key); assert.ok(LV.updraftAt(...mid), 'the wall down: the raise is rising air'); assert.ok(!LV.updraftAt(...mid).cold, 'and it lifts him'); LV.setGates();
  assert.ok(u[0].y1 >= (sp.ty0 + A.head + 1) * LV.T && u[0].y0 <= (ad.ty0 + A.mouth + 2) * LV.T, 'from the tunnel\'s floor to over the head');
  // what is there
  const th = L9.marks.filter(m => m.type === 'thread' && in0(m, sp)); assert.equal(th.length, 1); assert.equal(L9.marks.filter(m => m.type === 'chest' && in0(m, ad)).length, 1); assert.equal(L9.marks.filter(m => m.type === 'deco' && m.kind === 'chalk' && m.says && (in0(m, ad) || in0(m, sp))).length, 2);
  assert.equal(L9.marks.filter(m => (in0(m, ad) || in0(m, sp)) && ['glamp', 'torch', 'echo'].includes(m.type)).length, 0, 'no lamp in it but his, and nobody');
});

const ALL9 = R.graph(9, R.GIFTS), SHUT9 = R.graph(9, ['shut', ...R.GIFTS]);
test('the Adit, played: the tunnel and the camp; the room over only with the wall down; and a way back', () => {
  const ad = room9('adit'), sp = room9('stopped'), dr = room9('drop'), A = GSF.ADIT, W = ALL9.W;
  const inR = (k, r) => { const i = k % W, j = Math.floor(k / W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  assert.ok(ALL9.gates.includes(A.key)); assert.ok(!SHUT9.gates.includes(A.key));
  for (const G of [ALL9, SHUT9]){ assert.ok(stood(G, ad, A.camp[0], A.mouth, A.camp[1], A.mouth), 'the camp'); assert.ok(stood(G, ad, A.raise[0], A.mouth, A.raise[1], A.mouth), 'the foot of the raise'); }
  assert.ok(stood(ALL9, sp, A.raise[1] + 1, A.head, 30, A.head), 'the room over'); assert.ok(!R.reached(SHUT9.seen, sp, W), 'not while the wall stands: not with every gift he has');
  assert.ok(!R.reached(R.graph(9, ['breaker', 'dash', 'grip']).seen, sp, W), 'nor with the wall down and no wind to ride it with');
  const th = L9.marks.find(m => m.type === 'thread' && in0(m, sp)); assert.ok([...ALL9.seen].some(k => Math.abs(k % W - th.x) <= 1 && Math.floor(k / W) === th.y), 'the thread');
  for (const r of [ad, sp]){ const from = nodesIn(ALL9, r); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL9, [k])].some(c => inR(c, dr)), `${r.name}: from ${k % W - r.tx0},${Math.floor(k / W) - r.ty0} there is a way back`); }
});

// ---- the Hollow (build 120): the Far Wall
const HF = await import('../src/side/regions/hollowfar.js');
const L10 = { ...R.loadLevel(10) }, room10 = n => L10.rooms.find(r => r.name === n);

test('the Hollow: a column further east, four screens, the last in the row over the level: a rough face from the floor to where the highest of them came', () => {
  const ff = room10('farfoot'), fw = room10('farwall'), ci = room10('circles'), F = HF.FARWALL, at = (r, x, y) => L10.tiles[(r.ty0 + y) * L10.W + r.tx0 + x];
  for (const r of [ff, fw]){ assert.ok(r && r.far && r.wing); assert.equal(r.title, 'THE FAR WALL'); } assert.equal(ff.gate, '', 'its foot is open: he sees it on his way to the Auger'); assert.equal(fw.gate, 'grip', 'the face is climbed with the grip');
  assert.equal([ff, fw].reduce((n, r) => n + (r.tx1 - r.tx0) * (r.ty1 - r.ty0) / (ROOM.w * ROOM.h), 0), 4);
  assert.equal(ff.tx0, ci.tx1, 'east of the circles'); assert.equal(ff.ty0, ci.ty0); assert.equal(fw.ty0, ff.ty1); assert.equal(fw.ty1, L10.H, 'up into the row over the level'); assert.equal(fw.tx1, L10.W); assert.equal(L10.X0 - ST.ORG115[10][0], ROOM.w, 'the Hollow is a column wider to the west, for the powder-room (build 140): a save follows');
  for (let y = F.foot; y <= F.foot + 5; y++) for (const x of [ci.tx1 - 2, ci.tx1 - 1, ff.tx0, ff.tx0 + 1]) assert.equal(L10.tiles[(ff.ty0 + y) * L10.W + x], LV.EMPTY, 'in off the circles\' east end');
  // the face: one column of rough rock, the east wall of the shaft, unbroken from the chamber's floor to over the head
  const [s0, s1] = F.shaft; for (let y = F.foot + 2; y < ROOM.h; y++) assert.equal(at(ff, s1 + 1, y), LV.ROUGH); for (let y = 0; y <= F.head + 5; y++) assert.equal(at(fw, s1 + 1, y), LV.ROUGH, 'rough at ' + y);
  for (let y = 0; y <= F.head + 5; y++) for (let x = s0 + 4; x <= s1; x++) assert.equal(at(fw, x, y), LV.EMPTY, 'the shaft is open beside it');
  // the sills: each further over the last than he comes up without the grip; the lip of the head a tile wider
  let prev = F.foot - ROOM.h; for (const y of [...F.rests, F.head]){ assert.ok(y - prev >= 16, 'a pitch of ' + (y - prev)); prev = y; for (let x = s0; x <= s0 + 2; x++) assert.equal(at(fw, x, y - 1), LV.ROCK); assert.equal(at(fw, s0 - 1, y - 1), LV.ROCK, 'out of the wall'); }
  assert.equal(at(fw, s0 + 3, F.head - 1), LV.ROCK); assert.equal(at(fw, s0 + 3, F.rests[0] - 1), LV.EMPTY);
  assert.ok(F.head >= 2 * ROOM.h, 'the head is in the row over the level');
  // what is there: a thread at the head; an Echo and a chest at the foot; the guild's lamps; two boards
  const th = L10.marks.filter(m => m.type === 'thread' && (in0(m, ff) || in0(m, fw))); assert.equal(th.length, 1); assert.ok(in0(th[0], fw)); assert.equal(th[0].y - fw.ty0, F.head);
  assert.equal(L10.marks.filter(m => m.type === 'echo' && in0(m, ff)).length, 1); assert.equal(L10.marks.filter(m => m.type === 'chest' && in0(m, ff)).length, 1); assert.equal(L10.marks.filter(m => m.type === 'glamp' && (in0(m, ff) || in0(m, fw))).length, 5);
  assert.equal(L10.marks.filter(m => m.type === 'deco' && m.kind === 'chalk' && m.says && (in0(m, ff) || in0(m, fw))).length, 2);
});

const ALL10 = R.graph(10, [...R.GIFTS, 'fallen']), ARR10 = R.graph(10, R.arrival(10));
test('the Far Wall, played: its foot as he comes; the face only with the grip, sill by sill to the head; and a way back', () => {
  const ff = room10('farfoot'), fw = room10('farwall'), ci = room10('circles'), F = HF.FARWALL, W = ALL10.W, [s0] = F.shaft;
  const inR = (k, r) => { const i = k % W, j = Math.floor(k / W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  assert.ok(R.reached(ARR10.seen, ff, W), 'the foot, as he comes'); assert.ok(!R.reached(ARR10.seen, fw, W), 'the face: not without the grip'); assert.ok(!R.reached(R.graph(10, ['breaker', 'dash', 'glide', 'fallen']).seen, fw, W), 'nor with everything else he could have');
  for (const y of F.rests) assert.ok(stood(ALL10, fw, s0, y, s0 + 3, y), 'the sill at ' + y); assert.ok(stood(ALL10, fw, 14, F.head, s0 + 3, F.head), 'the head');
  const th = L10.marks.find(m => m.type === 'thread' && in0(m, fw)); assert.ok([...ALL10.seen].some(k => Math.abs(k % W - th.x) <= 1 && Math.floor(k / W) === th.y), 'the thread');
  for (const r of [ff, fw]){ const from = nodesIn(ALL10, r); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL10, [k])].some(c => inR(c, ci)), `${r.name}: from ${k % W - r.tx0},${Math.floor(k / W) - r.ty0} there is a way back`); }
});
