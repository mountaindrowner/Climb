// The edges of the Workings and the Vein (docs/edges-sheet.md): a part of tests/side-edges.test.mjs, in a file of its own so that they run side by
// side. Each plays its levels through, with everything he has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LV, ST, R, MO, LEVELS, loadLevel, LIFT, ROOM, built, in0, onward, nodesIn, stood } from './helpers/edges.mjs';

// ---- the Workings (build 120): the cage runs
const WF = await import('../src/side/regions/workingsfar.js');
const L6 = { ...R.loadLevel(6) }, room6 = n => L6.rooms.find(r => r.name === n);

test('the Workings: a column further west, four screens: the shaft\'s second compartment, and the winding-house in the row over the level', () => {
  const cw = room6('cageway'), wh = room6('windhouse'), ca = room6('cage'), lo = room6('long'), C = WF.CAGE;
  for (const r of [cw, wh]){ assert.ok(r && r.far && r.wing); assert.equal(r.title, 'THE WINDING-HOUSE'); assert.equal(r.gate, ''); }
  assert.equal([cw, wh].reduce((n, r) => n + (r.tx1 - r.tx0) * (r.ty1 - r.ty0) / (ROOM.w * ROOM.h), 0), 4);
  assert.equal(cw.tx0, 0); assert.equal(cw.tx1, lo.tx0, 'west of the long level'); assert.equal(cw.tx1, ca.tx0, 'and of the cage shaft'); assert.equal(cw.ty0, lo.ty0, 'from the long level'); assert.equal(cw.ty1, ca.ty1, 'to the head of the shaft');
  assert.equal(wh.ty0, ca.ty1, 'the winding-house is in the row over the level'); assert.equal(wh.ty1, L6.H, 'which is the top of it'); assert.equal(wh.tx0, cw.tx0);
  assert.equal(L6.X0 - ST.ORG115[6][0], ROOM.w, 'the Workings are a column wider to the west: a save follows');
  for (let y = C.floor; y <= C.floor + 5; y++) for (const x of [cw.tx1 - 2, cw.tx1 - 1, lo.tx0, lo.tx0 + 1]) assert.equal(L6.tiles[(lo.ty0 + y) * L6.W + x], LV.EMPTY, 'in off the long level\'s west end');
  const ly = C.land[2]; for (let y = ly; y <= ly + 5; y++) for (const x of [cw.tx1 - 2, cw.tx1 - 1, ca.tx0, ca.tx0 + 1, ca.tx0 + 2]) assert.equal(L6.tiles[(cw.ty0 + y) * L6.W + x], LV.EMPTY, 'and off the shaft\'s west stage');
  assert.equal(L6.tiles[(cw.ty0 + ly - 1) * L6.W + ca.tx0 + 5], LV.ROCK, 'which is the stage he stands on');
});

test('the cage: at the head of a sheer way, beside the landing; nothing sends it until its engine is going; then fifty rows down, and back', async () => {
  R.loadLevel(6); LV.setGates();
  const cw = room6('cageway'), wh = room6('windhouse'), C = WF.CAGE, K = C.cage, T = LV.T, at = (r, x, y) => L6.tiles[(r.ty0 + y) * L6.W + r.tx0 + x];
  const mv = LV.LEVEL.movers.filter(m => m.key === K.key); assert.equal(mv.length, 1); assert.equal(mv[0].kind, 'rail'); assert.equal(mv[0].needs, K.needs); assert.equal(mv[0].look, 'cagefloor');
  const top = LV.moverAt(mv[0], 0); assert.ok(Math.abs(top[1] - (cw.y0 + K.y * T)) < 1e-9 && Math.abs(top[0] - (cw.x0 + (K.x + 0.5) * T)) < 1e-9, 'it hangs at the head'); assert.equal(K.y, C.land[2], 'level with the landing');
  // the way under it is sheer, wall to wall; the ladder-way is behind a wall of rock that stands on the floor
  for (let y = C.floor; y < K.y; y++) for (let x = C.way[0]; x <= C.way[1]; x++) assert.equal(at(cw, x, y), LV.EMPTY, 'the cage\'s way is open');
  for (let y = C.floor + 6; y <= 66; y++) for (let x = C.flue[1] + 1; x < C.way[0]; x++) assert.equal(at(cw, x, y), LV.ROCK, 'the wall between the ladder-way and the cage');
  assert.ok(K.y - C.floor > 18, 'further than he drops unhurt, or climbs');
  // the ladder-way: sills one side and the other, a leap apart, from the foot into the winding-house
  let prev = C.floor, side = null; for (const [y, sd, w = 3] of C.sills){ assert.ok(y - prev <= 7 && y - prev >= 5, 'a leap up from the last'); assert.notEqual(sd, side, 'on the other side'); side = sd; prev = y;
    for (let k = 0; k < w; k++) assert.equal(at(cw, sd === 'w' ? C.flue[0] + k : C.flue[1] - k, y - 1), LV.ROCK, 'the sill at ' + y); for (let d = 0; d < 5; d++) assert.equal(at(cw, sd === 'w' ? C.flue[0] : C.flue[1], y + d), LV.EMPTY, 'head-room on it'); }
  assert.ok(C.head - prev <= 7, 'and from the last into the winding-house'); assert.equal(C.head, 3 * ROOM.h + 2);
  // what works it: the lever in the cage, a winch at each end, and the engine, which is in the winding-house
  const marks = t => L6.marks.filter(m => m.type === t && (in0(m, cw) || in0(m, wh)));
  assert.equal(marks('cage').length, 1); assert.equal(marks('cage')[0].key, K.key);
  // the cage's frame and lever go with its floor however far he is from them: a thing that sleeps when he is far would be left at the head while its floor came down to him
  const EN = await import('../src/side/enemies.js'); assert.ok(WF.enemies.cage.wakeful, 'the cage never sleeps'); assert.ok(Math.abs(K.dy) * LV.T > EN.SLEEP.y, 'its way is longer than a thing at rest is kept awake over'); const wn = marks('winch'); assert.equal(wn.length, 2); assert.ok(wn.every(m => m.key === K.key)); assert.deepEqual(wn.map(m => m.y - cw.ty0).sort((a, b) => a - b), [C.floor, C.land[2]], 'one at the foot, one on the landing');
  const eng = marks('windlass'); assert.equal(eng.length, 1); assert.equal(eng[0].key, K.needs); assert.ok(in0(eng[0], wh), 'the engine is in the winding-house'); assert.ok(eng[0].says);
  const src = readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'); assert.ok(/nd && !RULE\.gates\.has\(nd\.needs\)\)\{[^}]*break; \}\s*const to = railSend/.test(src), 'the game sends nothing whose engine is not going'); assert.ok(/chalk: \[/.test(src));
  assert.ok(/m\.needs === e\.key/.test(src), 'and a windlass that is an engine says so');
  // the hatch in the winding-house's floor, over the landing: a gate on the engine's key; under it a step, and the drop to it is more than he climbs and no more than he takes unhurt
  const g = L6.marks.filter(m => m.type === 'gate' && in0(m, wh)); assert.equal(g.length, 1); assert.equal(g[0].key, K.needs); assert.equal(g[0].x - wh.tx0, C.hole[0]); assert.equal(g[0].w, C.hole[1] - C.hole[0] + 1);
  for (let x = C.hole[0]; x <= C.hole[1]; x++){ assert.equal(at(wh, x, 1), LV.SLUICE); assert.equal(at(wh, x, 0), LV.EMPTY); assert.equal(at(cw, x, 68), LV.EMPTY); assert.equal(at(cw, x, C.land[2] + C.step - 1), LV.ROCK, 'the step'); }
  const drop = C.head - (C.land[2] + C.step); assert.ok(drop >= 16 && drop <= 18, 'the drop: ' + drop);
  // sent: down fifty rows in its time, slow out and slow in; and it stays
  assert.equal(LV.RULE.rail[K.key].at, 0); assert.equal(LV.railSend(K.key, 10), 1); assert.equal(LV.railSend(K.key, 11), null, 'it is going already');
  const mid = LV.moverAt(mv[0], 10 + K.secs / 2), end = LV.moverAt(mv[0], 10 + K.secs); assert.ok(Math.abs(mid[1] - (top[1] + K.dy * T / 2)) < 1e-6, 'half-way at half its time'); assert.ok(Math.abs(end[1] - (top[1] + K.dy * T)) < 1e-9); assert.equal(end[0], top[0], 'straight down');
  assert.equal(K.y + K.dy, C.floor, 'to the floor at the foot');
  // his save: an engine he started is going; a cage he sent down is down
  LV.setGates({ [K.needs]: 1 }, {}, [], { [K.key]: 1 }); assert.ok(LV.RULE.gates.has(K.needs)); assert.equal(LV.RULE.rail[K.key].at, 1); LV.setGates(); assert.ok(!LV.RULE.gates.has(K.needs)); assert.equal(LV.RULE.rail[K.key].at, 0);
  // what is there
  assert.equal(L6.marks.filter(m => m.type === 'thread' && in0(m, wh)).length, 1); assert.equal(L6.marks.filter(m => m.type === 'chest' && (in0(m, wh) || in0(m, cw))).length, 2); assert.equal(L6.marks.filter(m => m.type === 'deco' && m.kind === 'chalk' && m.says && (in0(m, wh) || in0(m, cw))).length, 2);
});

const ALL6 = R.graph(6, R.GIFTS), SHUT6 = R.graph(6, ['shut', ...R.GIFTS]);
test('the Workings\' far end, played: the winding-house only by the ladder-way; the cage only with its engine; the hatch one way; and a way back', () => {
  const cw = room6('cageway'), wh = room6('windhouse'), ca = room6('cage'), C = WF.CAGE, W = ALL6.W;
  const loc = (k, r) => [k % W - r.tx0, Math.floor(k / W) - r.ty0], inR = (k, r) => { const [i, j] = loc(k, r); return i >= 0 && i < r.tx1 - r.tx0 && j >= 0 && j < r.ty1 - r.ty0; };
  assert.ok(ALL6.gates.includes(C.cage.needs) && ALL6.gates.includes(C.cage.key), 'he started the engine, and then sent the cage'); assert.ok(!SHUT6.gates.includes(C.cage.key));
  for (const G of [ALL6, SHUT6]){ assert.ok(R.reached(G.seen, cw, W)); assert.ok(R.reached(G.seen, wh, W), 'the winding-house, up the ladder-way'); assert.ok(stood(G, cw, C.land[0], C.land[2], C.land[0] + 3, C.land[2]), 'the landing by the cage'); assert.ok(stood(G, cw, 26, C.floor, 37, C.floor), 'the foot'); }
  // the cage's way, between its ends: only on the cage, and only once it goes
  assert.ok(stood(ALL6, cw, C.way[0], C.floor + 12, C.way[1], C.land[2] - 12), 'riding the cage'); assert.ok(!stood(SHUT6, cw, C.way[0], C.floor + 8, C.way[1], C.land[2] - 3), 'nothing turned: nowhere in the cage\'s way');
  // the landing and the cage's head lead up to nothing: not with every gift he has. The hatch lets him down on to the landing, once it is open
  const low = k => { const [i, j] = loc(k, cw); return inR(k, cw) && i >= C.way[0] && j >= C.land[2] - 1 && j <= C.land[2] + 6; };
  for (const G of [ALL6, SHUT6]) for (const k of G.seen) if (low(k)) for (const c of (G.edges.get(k) || new Map()).keys()) assert.ok(!inR(c, wh), `from ${loc(k, cw)} he comes up into the winding-house`);
  const down = G => [...G.seen].some(k => inR(k, wh) && [...(G.edges.get(k) || new Map()).keys()].some(c => low(c) && loc(c, cw)[0] >= C.land[0]));
  assert.ok(down(ALL6), 'through the hatch, on to the landing'); assert.ok(!down(SHUT6), 'not while it is shut');
  const th = L6.marks.find(m => m.type === 'thread' && in0(m, wh)); assert.ok([...SHUT6.seen].some(k => Math.abs(k % W - th.x) <= 1 && Math.floor(k / W) === th.y), 'the thread');
  for (const r of [cw, wh]){ const from = nodesIn(ALL6, r); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL6, [k])].some(c => inR(c, ca)), `${r.name}: from ${loc(k, r)} there is a way back`); }
  for (const r of [cw, wh]) for (const k of nodesIn(SHUT6, r)) assert.ok([...onward(SHUT6, [k])].some(c => inR(c, ca)), `${r.name}, nothing turned: from ${loc(k, r)} there is a way back`);
});

// ---- the Vein (build 120): the False Lode
const VF = await import('../src/side/regions/veinfar.js');
const L7 = { ...R.loadLevel(7) }, room7 = n => L7.rooms.find(r => r.name === n);

test('the Vein: two columns further east, four screens, up into the row over the level: a ring, with the guild\'s air-door across it', () => {
  const fl = room7('falselode'), gl = room7('glitter'), D = VF.LODE, at = (x, y) => L7.tiles[(fl.ty0 + y) * L7.W + fl.tx0 + x];
  assert.ok(fl && fl.far && fl.wing); assert.equal(fl.title, 'THE FALSE LODE'); assert.equal(fl.gate, '');
  assert.equal((fl.tx1 - fl.tx0) * (fl.ty1 - fl.ty0) / (ROOM.w * ROOM.h), 4);
  assert.equal(fl.tx0, gl.tx1, 'east of the glitter'); assert.equal(fl.tx1, L7.W); assert.equal(fl.ty0, gl.ty0, 'from its floor'); assert.equal(fl.ty1, L7.H, 'up into the row over the level'); assert.equal(L7.X0, ST.ORG115[7][0], 'the Vein is not moved');
  for (let y = D.foot; y <= D.foot + 5; y++) for (const x of [gl.tx1 - 2, gl.tx1 - 1, fl.tx0, fl.tx0 + 1]) assert.equal(L7.tiles[(fl.ty0 + y) * L7.W + x], LV.EMPTY, 'the way in, at the glitter\'s east end');
  // a ring: two galleries and two risers round a mass of rock
  for (let x = 2; x <= 77; x++){ assert.equal(at(x, D.foot), LV.EMPTY); assert.equal(at(x, D.top), LV.EMPTY); }
  for (let y = D.foot + 6; y < D.top; y++){ for (let x = D.west[1] + 1; x < D.east[0]; x++) assert.equal(at(x, y), LV.ROCK, 'the rock the ring goes round'); }
  for (let y = D.door + 1; y < D.top; y++) assert.equal(at(D.west[0] + 4, y), LV.EMPTY, 'the west riser'); for (let y = D.foot; y < D.top; y++) assert.equal(at(D.east[0] + 4, y), LV.EMPTY, 'the east riser');
  // the east riser is climbed: sills one side and the other, a leap apart
  let prev = D.foot, side = null; for (const [y, sd] of D.up){ assert.ok(y - prev <= 7, 'a leap up'); assert.notEqual(sd, side); side = sd; prev = y; assert.equal(at(sd === 'w' ? D.east[0] : D.east[1], y - 1), LV.ROCK); } assert.ok(D.top - prev <= 7);
  // the west riser is dropped down: no drop further than he takes unhurt, and each more than the map check climbs
  prev = D.top; for (const [y] of [...D.down, [D.door + 1], [D.foot]]){ assert.ok(prev - y <= 18, 'a drop of ' + (prev - y)); if (y > D.door + 1) assert.ok(prev - y > 7, 'and more than the map check climbs'); prev = y === D.door + 1 ? D.lass : y; }   /* (the last: from the windlass's sill through the open door to the floor) */
  // the air-door: a gate lying across the west riser's foot, wall to wall; its windlass over it, inside
  const g = L7.marks.filter(m => m.type === 'gate' && in0(m, fl)); assert.equal(g.length, 1); assert.equal(g[0].key, D.key); assert.equal(g[0].y - fl.ty0, D.door); assert.equal(g[0].w, D.west[1] - D.west[0] + 1); assert.equal(g[0].h, 1);
  for (let x = D.west[0]; x <= D.west[1]; x++) assert.equal(at(x, D.door), LV.SLUICE); assert.equal(at(D.west[0] - 1, D.door), LV.ROCK); assert.equal(at(D.west[1] + 1, D.door), LV.ROCK);
  const lass = L7.marks.filter(m => m.type === 'windlass' && in0(m, fl)); assert.equal(lass.length, 1); assert.equal(lass[0].key, D.key); assert.equal(lass[0].y - fl.ty0, D.lass); assert.ok(lass[0].y - fl.ty0 > D.door, 'over the door: on the inside'); assert.ok(lass[0].says);
  assert.ok(D.lass - (D.door + 1) <= 7, 'a leap up from the door to its windlass');
  // what is in it: an Echo; four of the guild's lamps; a thread half-way round; a chest; two boards
  assert.equal(L7.marks.filter(m => m.type === 'echo' && in0(m, fl)).length, 1); assert.equal(L7.marks.filter(m => m.type === 'glamp' && in0(m, fl)).length, 4);
  const th = L7.marks.filter(m => m.type === 'thread' && in0(m, fl)); assert.equal(th.length, 1); assert.equal(th[0].y - fl.ty0, D.top); assert.ok(th[0].x - fl.tx0 >= D.east[0] - 4 && th[0].x - fl.tx0 < D.east[0], 'at the head of the east riser: half-way'); assert.equal(at(th[0].x - fl.tx0, D.top - 1), LV.ROCK, 'on the rock, not over the riser');
  assert.equal(L7.marks.filter(m => m.type === 'chest' && in0(m, fl)).length, 1); assert.equal(L7.marks.filter(m => m.type === 'deco' && m.kind === 'chalk' && m.says && in0(m, fl)).length, 2);  // (two things the game says, mended with this build: a gate's windlass that has its own line says it; and the Lip's words are said on the lip, not anywhere over it: they were said in the glitter, four screens up)
  const src = readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'); assert.ok(/else if \(e\.says && up\) banner\(/.test(src)); assert.ok(/kind === 'shaft' && Math\.abs\(m\.x \* T - P\.x\) < 12 && P\.y > m\.y \* T \+ 3 && P\.y < m\.y \* T \+ 10/.test(src));
  const lipd = L7.marks.find(m => m.type === 'deco' && m.kind === 'shaft'), gl2 = room7('glitter'), lp = room7('lip'); assert.ok(lipd && in0(lipd, lp)); assert.ok((gl2.ty0 + 2 - lipd.y) * LV.T > 10, 'the glitter\'s floor is far over it'); assert.ok((lp.ty0 + 12 - lipd.y) * LV.T > 3 && (lp.ty0 + 12 - lipd.y) * LV.T < 10, 'and the lip is in its reach');
});

const ALL7 = R.graph(7, R.GIFTS), SHUT7 = R.graph(7, ['shut', ...R.GIFTS]);
test('the False Lode, played: all the way round to the air-door with nothing turned, and no way through it; with it up, out where he came in', () => {
  const fl = room7('falselode'), gl = room7('glitter'), D = VF.LODE, W = ALL7.W;
  const loc = k => [k % W - fl.tx0, Math.floor(k / W) - fl.ty0], inR = (k, r) => { const i = k % W, j = Math.floor(k / W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  assert.ok(ALL7.gates.includes(D.key)); assert.ok(!SHUT7.gates.includes(D.key));
  for (const G of [ALL7, SHUT7]){ assert.ok(stood(G, fl, 20, D.foot, 60, D.foot), 'the foot of the ring'); assert.ok(stood(G, fl, D.east[0], D.top, D.east[1], D.top), 'the head of the east riser'); assert.ok(stood(G, fl, 20, D.top, 60, D.top), 'the top of the ring'); assert.ok(stood(G, fl, D.west[0], D.lass, D.west[1], D.lass), 'the sill the windlass is on'); assert.ok(stood(G, fl, D.west[0], D.door + 1, D.west[1], D.door + 1), 'on the air-door'); }
  const th = L7.marks.find(m => m.type === 'thread' && in0(m, fl)); assert.ok([...SHUT7.seen].some(k => Math.abs(k % W - th.x) <= 1 && Math.floor(k / W) === th.y), 'the thread, before the door is up');
  // shut: nothing in the west riser leads down into the foot of the ring. Up: it does
  const riser = k => { const [i, j] = loc(k); return inR(k, fl) && i >= D.west[0] && i <= D.west[1] && j > D.door; }, under = k => { const [i, j] = loc(k); return inR(k, fl) && j >= D.foot && j < D.door; };
  const through = G => [...G.seen].some(k => riser(k) && [...(G.edges.get(k) || new Map()).keys()].some(under)), upward = G => [...G.seen].some(k => under(k) && [...(G.edges.get(k) || new Map()).keys()].some(riser));
  assert.ok(!through(SHUT7), 'shut: no way through'); assert.ok(!upward(SHUT7)); assert.ok(through(ALL7), 'up: he drops out where he came in');
  // and from every place in it a way back to the glitter, door up or not
  for (const G of [ALL7, SHUT7]){ const from = nodesIn(G, fl); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(G, [k])].some(c => inR(c, gl)), `from ${loc(k)} there is a way back` + (G === SHUT7 ? ' (nothing turned)' : '')); }
});
