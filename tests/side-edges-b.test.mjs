// The edges of the Spires and the Tempest (docs/edges-sheet.md): a part of tests/side-edges.test.mjs, in a file of its own so that they run side by
// side. Each plays its levels through, with everything he has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LV, ST, R, MO, LEVELS, loadLevel, LIFT, ROOM, built, in0, onward, nodesIn, stood } from './helpers/edges.mjs';

// ---- the Spires (build 117): the Way Down past his cairn, the Crevasse past the Seated
const SF = await import('../src/side/regions/spiresfar.js');
const L2 = { ...R.loadLevel(2) }, room2 = n => L2.rooms.find(r => r.name === n), FAR2 = ['waydown', 'lookback', 'crevasse', 'blueblack'];

test('the Spires: a column further west and one further east, eight screens', () => {
  const rs = FAR2.map(room2); assert.ok(rs.every(Boolean)); assert.ok(rs.every(r => r.far && r.wing));
  assert.equal(rs.reduce((n, r) => n + (r.tx1 - r.tx0) * (r.ty1 - r.ty0) / (ROOM.w * ROOM.h), 0), 8);
  const hc = room2('hiscairn'), se = room2('seated'), wd = room2('waydown'), lb = room2('lookback'), cr = room2('crevasse'), bb = room2('blueblack');
  assert.equal(wd.tx1, hc.tx0, 'the cleft is the column west of his cairn'); assert.equal(wd.tx0, 0, 'at the level\'s west edge'); assert.equal(wd.ty1, hc.ty1, 'from his cairn\'s height down'); assert.equal(lb.ty1, wd.ty0, 'the look-back under it');
  assert.equal(cr.tx0, se.tx1, 'the crevasse is the column east of the Seated\'s hall'); assert.equal(cr.tx1, L2.W, 'at the level\'s east edge'); assert.equal(cr.ty1, se.ty1, 'from his hall down'); assert.equal(bb.ty1, cr.ty0, 'its bottom under it');
  assert.ok([wd, lb].every(r => r.gate === 'glide' && r.title === 'THE WAY DOWN'), 'gated as the Cairns are'); assert.ok([cr, bb].every(r => r.gate === 'dash' && r.title === 'THE CREVASSE' && r.look === 'glacier'), 'and as the Galleries are');
  // the new column west is the mountain's rock but for these rooms: nothing is open beside the field or the reasons
  // but the cave under the horn (build 149, a puzzle's), which has one way in: from the field, and none from the reasons
  const fd = room2('fold'), inFold = (x, y) => x >= fd.tx0 && x < fd.tx1 && y >= fd.ty0 && y < fd.ty1;
  for (const n of ['field', 'reasons']){ const r = room2(n), ways = []; for (let y = r.ty0; y < r.ty1; y++) for (let x = 0; x < r.tx0; x++){ if (!inFold(x, y)) assert.equal(L2.tiles[y * L2.W + x], LV.ROCK, 'rock west of the ' + n); else if (x === r.tx0 - 1 && L2.tiles[y * L2.W + x] !== LV.ROCK) ways.push(y - r.ty0); }
    assert.deepEqual(ways, n === 'field' ? [5, 6, 7, 8, 9, 10] : [], 'the way into the cave from the ' + n); }
});

test('the Way Down: each ledge too far under the last to climb back, and no further than he drops unhurt; the wall at the bottom keeps a wind off all of it', () => {
  const D = SF.DOWN, wd = room2('waydown'), lb = room2('lookback'), safe = MO.SIDE.fallSafe / LV.T;
  const rows = D.ledges.map(l => l[0]); for (let k = 1; k < rows.length; k++){ const d = rows[k - 1] - rows[k]; assert.equal(d, D.drop); assert.ok(d > 14.5, 'more than he hauls himself up'); assert.ok(d <= safe, 'and no more than he drops unhurt'); assert.notEqual(D.ledges[k][1] < 20, D.ledges[k - 1][1] < 20, 'one side and the other'); }
  assert.equal(rows[rows.length - 1] - 4, 6, 'the last ledge is a step over the cleft\'s floor'); assert.equal(4 + ROOM.h - D.foot, D.drop, 'and the floor a drop over the look-back\'s');
  const wall = L2.marks.find(m => m.type === 'windbreak' && m.key === D.key), up = L2.updrafts.find(u => u.wall === D.key);
  assert.ok(wall && in0(wall, lb), 'the wall is at the bottom'); assert.ok(up, 'and its wind');
  assert.equal(up.y0 / LV.T, lb.ty0 + D.foot); assert.ok(up.y1 / LV.T >= wd.ty0 + rows[0] + 4, 'which rises the whole height of the cleft, past the ledge he came in on'); assert.ok(up.x0 / LV.T >= wd.tx0 + 13 && up.x1 / LV.T <= wd.tx0 + 27, 'in the open middle of it, between the ledges');
  for (let y = lb.ty0 + D.foot; y < wd.ty0 + rows[0] + 4; y++) for (let x = up.x0 / LV.T; x < up.x1 / LV.T; x++) assert.notEqual(L2.tiles[y * L2.W + x], LV.ROCK, 'nothing stands in the wind\'s way');
  R.loadLevel(2); LV.setGates(); const mid = [(up.x0 + up.x1) / 2, (wd.ty0 + 30) * LV.T];
  assert.equal(LV.updraftAt(...mid), null, 'dead air while the wall stands'); LV.setGates({}, {}, [D.key]); assert.ok(LV.updraftAt(...mid), 'and rising air when it is down'); LV.setGates();
  for (let y = D.foot + 2; y <= 17; y++) assert.equal(L2.tiles[(lb.ty0 + y) * L2.W + lb.tx0], LV.EMPTY, 'a window in the mountain\'s west face');
  assert.ok(L2.marks.some(m => m.type === 'thread' && in0(m, lb)), 'a thread at the look-back');
});

test('the Crevasse: one fire at its head, and what it melts is the plug in its floor, forty rows below; then a second fire, at the bottom', () => {
  const C = SF.CREV, cr = room2('crevasse'), bb = room2('blueblack');
  const fire = L2.marks.filter(m => m.type === 'brazier' && in0(m, cr)); assert.equal(fire.length, 1); assert.equal(fire[0].y - cr.ty0, C.land, 'on the landing he comes in on');
  const ice = []; for (let y = cr.ty0; y < cr.ty1; y++) for (let x = cr.tx0; x < cr.tx1; x++) if (L2.tiles[y * L2.W + x] === LV.MELT) ice.push([x, y]);
  assert.equal(ice.length, (C.plug[1] - C.plug[0] + 1) * 4, 'the only ice in it is the plug'); assert.ok(ice.every(([x, y]) => y - cr.ty0 <= 3 && x - cr.tx0 >= C.plug[0] && x - cr.tx0 <= C.plug[1]), 'in its floor');
  assert.ok(ice.every(([x, y]) => L2.meltOf.get(y * L2.W + x) === fire[0].x + ',' + fire[0].y), 'and it is that fire\'s'); assert.ok(fire[0].y - ice[0][1] >= 40, 'forty rows over it');
  R.loadLevel(2); const was = LV.RULE.litAll, lit = LV.RULE.lit; LV.RULE.litAll = false; LV.RULE.lit = new Set();
  try { const [x, y] = ice[0]; assert.equal(LV.tileAt(x, y), LV.ROCK, 'unlit: the plug is ice'); LV.RULE.lit.add(fire[0].x + ',' + fire[0].y); assert.equal(LV.tileAt(x, y), LV.EMPTY, 'lit: it is gone'); } finally { LV.RULE.litAll = was; LV.RULE.lit = lit; }
  for (let k = 1; k < C.sills.length; k++){ assert.ok(C.sills[k - 1][0] - C.sills[k][0] <= 7, 'the sills are no more than a leap apart'); assert.notEqual(C.sills[k][1], C.sills[k - 1][1], 'one side and the other'); }
  assert.ok(C.land - C.sills[0][0] <= 7 && C.sills[C.sills.length - 1][0] - 4 <= 7);
  const f2 = L2.marks.filter(m => m.type === 'brazier' && in0(m, bb)); assert.equal(f2.length, 1, 'a second fire at the bottom');
  assert.ok(L2.marks.some(m => m.type === 'sitter' && m.ice && in0(m, bb)), 'one who sat down there, in its ice'); const th = L2.marks.find(m => m.type === 'chest' && m.holds === 'thread' && in0(m, bb)); assert.ok(th); assert.equal(L2.tiles[th.y * L2.W + th.x], LV.MELT, 'and a thread in the same ice');
  assert.ok(ROOM.h + 4 - C.block <= MO.SIDE.fallSafe / LV.T, 'the drop through the plug is one he takes unhurt');
});

const ALL2 = R.graph(2, R.GIFTS), SHUT2 = R.graph(2, ['shut', ...R.GIFTS]);
test('the Spires\' far ends, played: down the cleft and no way back until the wall is down; down the crevasse and back', () => {
  for (const n of FAR2) assert.ok(R.reached(ALL2.seen, room2(n), ALL2.W), n + ' is come to');
  const hc = room2('hiscairn'), se = room2('seated'), lb = room2('lookback'), inRoom = (G, k, r) => { const i = k % G.W, j = Math.floor(k / G.W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  // the wall standing: he comes to the look-back all the same, and from it there is no way back to his cairn
  assert.ok(R.reached(SHUT2.seen, lb, SHUT2.W), 'the look-back, with the wall standing'); const from = nodesIn(SHUT2, lb); assert.ok(![...onward(SHUT2, from)].some(k => inRoom(SHUT2, k, hc)), 'and no way back up, until it is down');
  const home = { waydown: hc, lookback: hc, crevasse: se, blueblack: se };
  for (const n of FAR2){ const fr = nodesIn(ALL2, room2(n)); assert.ok(fr.length > 0); for (const k of fr) assert.ok([...onward(ALL2, [k])].some(c => inRoom(ALL2, c, home[n])), `${n}: from ${k % ALL2.W - room2(n).tx0},${Math.floor(k / ALL2.W) - room2(n).ty0} there is a way back`); }
  const th = L2.marks.find(m => m.type === 'thread' && in0(m, lb)); assert.ok([...ALL2.seen].some(k => Math.abs(k % ALL2.W - th.x) <= 1 && Math.floor(k / ALL2.W) === th.y), 'the thread at the look-back');
});

// ---- the Tempest (build 118): the Great Rod past the coils, the Blue past the stills
const TF = await import('../src/side/regions/tempestfar.js');
const L3 = { ...R.loadLevel(3) }, room3 = n => L3.rooms.find(r => r.name === n), FAR3 = ['rod', 'blue'];

test('the Tempest: a column further west and two further east, five screens', () => {
  const rs = FAR3.map(room3); assert.ok(rs.every(Boolean)); assert.ok(rs.every(r => r.far && r.wing));
  assert.equal(rs.reduce((n, r) => n + (r.tx1 - r.tx0) * (r.ty1 - r.ty0) / (ROOM.w * ROOM.h), 0), 5);
  const co = room3('coils'), sb = room3('stillb'), ro = room3('rod'), bl = room3('blue');
  assert.equal(ro.tx1, co.tx0, 'the rod\'s shaft is the column west of the coils'); assert.equal(ro.tx0, 0, 'at the level\'s west edge'); assert.equal(ro.ty0, co.ty0 + ROOM.h, 'a screen up from their foot');
  assert.equal(bl.tx0, sb.tx1, 'the Blue is east of the upper still'); assert.equal(bl.tx1, L3.W, 'to the level\'s east edge'); assert.equal(bl.ty0, sb.ty0, 'level with it');
  assert.equal(ro.gate, '', 'open, as the works are'); assert.equal(bl.gate, 'glide', 'for one who has the Seated\'s wind, as the Eye is'); assert.equal(bl.look, 'eye');
  // the coils' upper landing, where the way in is: he can stand on it now (it was four rows under the roof, and he is nearly five tall)
  const th = L3.marks.find(m => m.type === 'chest' && m.holds === 'thread' && in0(m, co)); assert.ok(th); for (let d = 0; d < 5; d++) assert.notEqual(L3.tiles[(th.y + d) * L3.W + th.x], LV.ROCK, 'head-room over the coils\' thread');
  assert.equal(th.y - co.ty0, TF.ROD.door, 'and the way in is off that landing');
});

test('the Great Rod: four landings too far apart to climb; a flight of iron on one half, a flight on the other, a lever at the foot of each; the last by the hook', () => {
  const D = TF.ROD, ro = room3('rod'), at = (x, y) => L3.tiles[(ro.ty0 + y) * L3.W + ro.tx0 + x];
  for (let k = 1; k < D.lands.length; k++){ assert.ok(D.lands[k][0] - D.lands[k - 1][0] >= 15, 'fifteen rows from landing to landing'); assert.notEqual(D.lands[k][1], D.lands[k - 1][1], 'one side and the other'); }
  const halves = D.plates.map(p => p[2]); assert.deepEqual(halves, ['A', 'A', 'B', 'B'], 'the first flight is all one half, the second all the other');
  for (const [y, side, half] of D.plates){ const x = side === 'w' ? D.shaft[0] : D.shaft[1]; assert.equal(at(x, y - 1), half === 'A' ? LV.IRON_A : LV.IRON_B); assert.equal(at(side === 'w' ? D.shaft[0] - 1 : D.shaft[1] + 1, y - 1), LV.ROCK, 'each plate is off the wall'); }
  const seq = [D.lands[0][0], D.plates[0][0], D.plates[1][0], D.lands[1][0], D.plates[2][0], D.plates[3][0], D.lands[2][0]]; for (let k = 1; k < seq.length; k++) assert.ok(seq[k] - seq[k - 1] <= 7 && seq[k] > seq[k - 1], 'no step of a flight is more than a leap');
  const levers = L3.marks.filter(m => m.type === 'lever' && in0(m, ro)).map(m => m.y - ro.ty0).sort((a, b) => a - b); assert.deepEqual(levers, [D.lands[0][0], D.lands[1][0]], 'a lever on each of the two lower landings');
  // the current: with it in the A half the first flight shocks and the second does not; a lever sends it over
  R.graph(3, [...R.GIFTS, 'current']); const a = [ro.tx0 + D.shaft[0], ro.ty0 + D.plates[0][0] - 1], b = [ro.tx0 + D.shaft[1], ro.ty0 + D.plates[2][0] - 1];
  LV.RULE.sw = 0; assert.ok(LV.liveAt(...a) && !LV.liveAt(...b)); LV.RULE.sw = 1; assert.ok(!LV.liveAt(...a) && LV.liveAt(...b)); LV.RULE.sw = 0;
  // the hook: left at the head, its winch a landing below the landing it comes down to
  const hook = L3.marks.find(m => m.type === 'mover' && m.key === D.hook.key), win = L3.marks.find(m => m.type === 'winch' && m.key === D.hook.key);
  assert.equal(hook.kind, 'rail'); assert.equal(hook.y - ro.ty0, D.lands[3][0], 'left level with the head'); assert.equal(hook.y + hook.dy - ro.ty0, D.lands[2][0], 'and sent, it comes down to the third landing'); assert.equal(win.y - ro.ty0, D.lands[1][0], 'its winch is on the second');
  for (let y = 61; y <= 65; y++) assert.equal(at(0, y), LV.EMPTY, 'a window at the head, out of the cliff'); assert.ok(L3.marks.some(m => m.type === 'thread' && in0(m, ro) && m.y - ro.ty0 === D.lands[3][0]), 'and a thread there');
});

test('the Blue: a deck with four floors of cloud in it, a cell under each, a door of cloud from each cell to the next and the last into the flue', () => {
  const B = TF.BLUE, bl = room3('blue'), at = (x, y) => L3.tiles[(bl.ty0 + y) * L3.W + bl.tx0 + x];
  assert.equal(B.windows.length, 4); for (const [a, b] of B.windows) for (let x = a; x <= b; x++){ assert.equal(at(x, B.deck - 1), LV.CALM); assert.equal(at(x, B.deck - 2), LV.CALM); assert.equal(at(x, B.deck), LV.EMPTY); assert.equal(at(x, B.deck - 3), LV.EMPTY, 'a cell under it'); }
  for (const x of B.ribs){ for (let y = 2; y <= 7; y++) assert.equal(at(x, y), LV.CALM, 'a door of cloud'); for (let y = 8; y <= 11; y++) assert.equal(at(x, y), LV.ROCK, 'in a wall of stone'); }
  for (const [k, [a, b]] of B.windows.entries()){ const lo = B.ribs[k], hi = B.ribs[k + 1] || 78; assert.ok(a > lo + 1 && b < hi, 'each floor of cloud is over a cell of its own'); }
  assert.ok(B.deck - 2 <= MO.SIDE.fallSafe / LV.T, 'the drop from the deck into a cell is one he takes unhurt');
  // the Eye's rule: in a hurry the cloud is stone; for one who has stood still it is nothing
  R.graph(3, [...R.GIFTS, 'hurry']); const w = [bl.tx0 + B.windows[0][0], bl.ty0 + B.deck - 1]; assert.equal(LV.tileAt(...w), LV.ROCK, 'cloud bears one who moves'); R.graph(3, R.GIFTS); assert.equal(LV.tileAt(...w), LV.EMPTY, 'and lets go of one who has waited');
  assert.equal(L3.marks.filter(m => m.type === 'thread' && in0(m, bl)).length, 2, 'two threads: the Eye had none'); assert.ok(L3.marks.filter(m => m.type === 'hush' && in0(m, bl)).length >= 4, 'and the Hush, which move while he waits');
});

const ALL3 = R.graph(3, R.GIFTS), SHUT3 = R.graph(3, ['shut', ...R.GIFTS]);
test('the Tempest\'s far ends, played: the rod\'s head only by the hook; the Blue\'s deck and its cells; and a way back', () => {
  const ro = room3('rod'), bl = room3('blue'), D = TF.ROD, B = TF.BLUE;
  for (const n of FAR3) assert.ok(R.reached(ALL3.seen, room3(n), ALL3.W), n + ' is come to');
  assert.ok(stood(ALL3, ro, 2, D.lands[3][0], D.shaft[0] + 5, D.lands[3][0]), 'the head of the rod'); assert.ok(stood(SHUT3, ro, D.shaft[1] - 5, D.lands[2][0], D.shaft[1], D.lands[2][0]), 'the third landing without the hook');
  assert.ok(!stood(SHUT3, ro, 0, D.lands[2][0] + 8, 39, 66), 'and nothing over it: not with every gift he has');
  // (one who will not wait does not come to the Blue at all: the Eye's own doors of cloud are before it. That its floors of cloud are stone to him is held above)
  assert.ok(stood(ALL3, bl, 12, B.deck, 77, B.deck), 'the deck'); for (const [k, x] of B.ribs.entries()) assert.ok(stood(ALL3, bl, x + 2, 2, (B.ribs[k + 1] || 78) - 1, 2), 'the cell east of the wall at ' + x); assert.ok(stood(ALL3, bl, 66, 2, 77, 2), 'the last cell, and its thread');
  const home = { rod: room3('coils'), blue: room3('stillb') }, inRoom = (k, r) => { const i = k % ALL3.W, j = Math.floor(k / ALL3.W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; };
  for (const n of FAR3){ const from = nodesIn(ALL3, room3(n)); assert.ok(from.length > 0); for (const k of from) assert.ok([...onward(ALL3, [k])].some(c => inRoom(c, home[n])), `${n}: from ${k % ALL3.W - room3(n).tx0},${Math.floor(k / ALL3.W) - room3(n).ty0} there is a way back`); }
});
