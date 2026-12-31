// The Gardens' three puzzles (phase 22; src/side/regions/gardenspuzzles.js), held to what tests/side-puzzles.test.mjs holds
// the first three to: played by their own rule, with the real motor and creatures; and their prizes, by the real motor from
// the region's first place, not come to until the puzzle is worked out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const PZ = await import('../src/side/regions/gardenspuzzles.js'), { BUD, CARRY, CUPS } = PZ;
const T = LV.T, R = LV.RULE, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, w = 'sword', hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; P.weapon = w; return P; };
const where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0], show = (r, P) => where(r, P).map(v => v.toFixed(1)).join();
const gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = g => LV.tileAt(g.x, g.y) === LV.EMPTY;
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], LEAPERS = SHAPES.filter(w => w !== 'hammer');
const only = (...t) => e => t.includes(e.type), one = (E, t) => E.list.find(e => e.type === t), begin = () => { const E = start(4); R.wet = new Set(); R.lift = {}; R.still = R.fallen = R.unkept = false; return E; };
const solved = key => (P, E, log) => log.some(e => e.type === 'solved' && e.key === key), what = R => R.log.filter(e => e.type === 'gardened').map(e => e.what);
const hit = (e, P) => e.d.guard(e, P);
// he goes to x in a room, jumping when `up` says so (and again in the air, a moment on)
const go = (r, P, x, up = () => false, dj = 0.3) => { let j = -9; return (t, I) => { dress(P); const [px, py] = where(r, P); I.hold('left', px > x + 0.2); I.hold('right', px < x - 0.2); if (P.grounded && t - j > 0.5 && up(px, py)){ I.tap('jump'); j = t; } if (Math.abs(t - j - dj) < 0.009) I.tap('jump'); I.hold('jump', t - j < dj + 0.5); }; };

test('each has a key of its own and a chest of shards, and is shut as he finds it; his save keeps it', () => {
  const G = LV.setGates; begin(); for (const k of ['bud', 'servbar', 'cupboard']){ const g = gate(k); assert.ok(g && g.puzzle && !open(g), k); }
  const over = () => LV.LEVEL.flows.find(f => f.until === 'carried'); assert.ok(LV.flowOn(over()), 'the fall falls');
  for (const [n, x, y] of [[BUD.over, BUD.chest, BUD.sill], [CARRY.room, CARRY.chest, CARRY.ledge], [CUPS.room, CUPS.chest, CUPS.floor]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); assert.equal(m.within, { [CARRY.room]: 'carried', [CUPS.room]: 'cupboard' }[n], 'no blow gets to it through the water, or through the doors'); }
  for (const k of ['bud', 'servbar', 'cupboard']){ G({ [k]: 1 }); for (const q of ['bud', 'servbar', 'cupboard']) assert.equal(open(gate(q)), q === k); } G({ carried: 1 }); assert.ok(R.gates.has('carried') && !LV.flowOn(over()), 'and the fall is stopped'); G();
});

// ---- the bud in the shade
const leaves = only('bud', 'vinetip', 'vineroot');
test('the bud is shut in the shade, and does not throw him; the bloom in the sun does', () => {
  const E = begin(), r = room('canopy'), b = one(E, 'bud'); let P = man(r, 9, 2); play(E, P, (t, I) => { I.hold('left', where(r, P)[0] > 2.4); if (Math.abs(t - 0.6) < 0.009) I.tap('jump'); }, { secs: 2, only: leaves }); assert.ok(where(r, P)[1] < 3 && b.o === 0, `not thrown: ${show(r, P)}`);
  P = man(r, 21, 2); const S = play(E, P, go(r, P, 23.5), { secs: 1.5, only: leaves }); assert.ok(S.log.some(e => e.type === 'bloom'));
});
test('the vine cut at its end lets the light in and the bud begins to open; it grows back first, however often it is cut', () => {
  const E = begin(), r = room('canopy'), b = one(E, 'bud'), v = one(E, 'vinetip'), P = man(r, 3.4, 2); let most = 0, sun = false, back = 0, was = 1, thrown = false; play(E, P, () => {}, { secs: 0.1, only: leaves });
  assert.ok(v.y < P.y + 1.5 && v.y + v.d.h > P.y + 1.5 && v.y > P.y + 0.2, 'its end hangs where a blow at his chest finds it');
  const S = play(E, P, (t, I) => { if (Math.floor(t * 6) !== Math.floor((t - 1 / 60) * 6)) hit(v, P); if (P.grounded && Math.floor(t) % 3 === 2) I.tap('jump'); most = Math.max(most, b.o); if (b.sun) sun = true; if (b.l >= 1 && was < 1) back++; was = b.l; }, { secs: 40, only: leaves });
  thrown = S.log.some(e => e.type === 'bloom'); assert.ok(sun && most > 0.3 && most < 0.7, `it opens this far: ${most.toFixed(2)}`); assert.ok(back >= 6 || what(S).filter(w => w === 'cut').length >= 8, 'and is grown over again each time'); assert.ok(!thrown && !solved('bud')(P, E, S.log) && !open(gate('bud')));
});
// (the block is too slow across the air to come down on that ledge, as it always was: the chest there is not for it either. He always has the sword)
test('its root is on the ledge past the thorns: every shape but the block is thrown up to it by the canopy\'s own bloom, and it is cut there', () => {
  for (const w of LEAPERS){ const E = begin(), r = room('canopy'), P = man(r, 22, 2, w), root = one(E, 'vineroot'); let j = 0; play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P); I.hold('right', x < 23.2 || (y > 3 && x < 35.6)); if (P.vy < 1 && y > 10 && !j){ j = 1; I.tap('jump'); } I.hold('jump', y > 10); }, { secs: 4, only: () => false, until: () => P.grounded && where(r, P)[1] > 12.5 && where(r, P)[0] > 35 });
    assert.ok(where(r, P)[1] > 12.5 && where(r, P)[0] > 34, `${w}: at the root: ${show(r, P)}`); hit(root, P); const S = play(E, P, () => {}, { secs: 0.2, only: leaves }); assert.ok(solved('bud')(P, E, S.log)); undress(); }
});
test('the root cut, the vine does not come back, the bud opens, and in every shape it throws him to the terrace; one going the other way is past it in a breath; and he comes down to the sundial unhurt', () => {
  for (const w of SHAPES){ const E = begin(), r = room('canopy'), b = one(E, 'bud'), sd = room('sundial'); hit(one(E, 'vineroot')); let P = man(r, 8, 2, w); play(E, P, (t, I) => { dress(P); }, { secs: 2, only: leaves }); assert.ok(b.o === 1 && b.l === 0, 'open'); assert.ok(open(gate('bud')));
    P = man(r, -3, 2, w); const S = play(E, P, (t, I) => { dress(P); I.hold('right', true); }, { secs: 5, only: leaves, until: () => where(r, P)[0] > 6 }); assert.ok(where(r, P)[0] > 6 && S.log.filter(e => e.type === 'bloom').length <= 1, `${w}: over it: ${show(r, P)}`);
    P = man(r, 5.5, 2, w); let j = -9, a = 0; const hp = P.hp, U = play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P); I.hold('left', x > 2.6 || y > 6); I.hold('jump', y > 8); if (y > 10 && P.vy < 2 && !a){ a = 1; I.tap('jump'); } }, { secs: 4, only: leaves, until: () => P.grounded && where(r, P)[1] > 16.5 });
    assert.ok(U.log.some(e => e.type === 'bloom') && where(r, P)[1] >= BUD.sill - 0.1, `${w}: on the terrace: ${show(r, P)}`);
    play(E, P, (t, I) => { dress(P); I.hold('left', true); }, { secs: 3, only: leaves, until: () => P.grounded && where(sd, P)[1] < 12 }); assert.ok(where(sd, P)[1] < 12 && where(sd, P)[0] < 34, `${w}: down to the sundial: ${show(sd, P)}`); assert.equal(P.hp, hp, `${w}: unhurt`); undress(); }
});

// ---- carried off
const works = only('limewheel', 'limekeeper', 'sluicecock');
const falls = () => LV.flowOn(LV.LEVEL.flows.find(f => f.until === 'carried'));
test('its wheel turned, the fall stops, and its keeper has it running again at once; a blow does nothing to the keeper, and past it nothing gets to the wheel', () => {
  const E = begin(), r = room('sluices'), P = man(r, 19, 34), W = one(E, 'limewheel'), K = one(E, 'limekeeper'); play(E, P, () => {}, { secs: 0.3, only: works }); hit(W, P); let dry = 0; const S = play(E, P, () => { if (!falls()) dry += 1 / 60; }, { secs: 2, only: works });
  assert.ok(dry > 0.1 && dry < CARRY.back + 0.1, `dry for ${dry.toFixed(2)} s`); assert.deepEqual(what(S), ['stop', 'run']); assert.ok(!solved('carried')(P, E, S.log));
  assert.ok(K.d.guard(K, P) && K.alive); const Q = man(r, 27.7, 34); hit(W, Q); const S2 = play(E, Q, () => {}, { secs: 1, only: works }); assert.deepEqual(what(S2), [], 'from the far side of it');
});
test('no shape gets to the ledge in the time the keeper gives him', () => {
  M.CAN.dash = true; for (const w of SHAPES) for (const jx of [19, 22, 24, 26]) for (const hx of [21.5, 23.5, 26]) for (const dash of [0, 0.35, 0.6]){
    const E = begin(), r = room('sluices'), P = man(r, 17, 34, w), W = one(E, 'limewheel'); let j = -9, h = false; play(E, P, (t, I) => { dress(P); const x = where(r, P)[0]; I.hold('right', true); if (j < 0 && x > jx){ I.tap('jump'); j = t; } if (j >= 0 && Math.abs(t - j - 0.3) < 0.009) I.tap('jump'); I.hold('jump', j >= 0 && t - j < 0.8); if (dash && j >= 0 && Math.abs(t - j - dash) < 0.009) I.tap('roll'); if (!h && x > hx){ h = true; hit(W, P); } }, { secs: 2, only: works });
    assert.ok(!(P.grounded && where(r, P)[1] > CARRY.ledge - 0.5), `${w}, jump at ${jx}, blow at ${hx}: ${show(r, P)}`); } M.CAN.dash = false; undress();
});
test('the channel started, the water carries the keeper off the landing to the foot of the fall below, and it is not back; the tank runs dry by itself', () => {
  const E = begin(), r = room('sluices'), P = man(r, 9, 37), K = one(E, 'limekeeper'), C = one(E, 'sluicecock'); play(E, P, () => {}, { secs: 0.3, only: works }); assert.ok(!K.away); hit(C, P); let ran = 0; const S = play(E, P, () => { if (R.wet.has('sweep')) ran += 1 / 60; }, { secs: 30, only: works });
  assert.deepEqual(what(S), ['start', 'swept', 'dry']); assert.ok(Math.abs(ran - CARRY.run) < 0.2); assert.equal(K.st, 'down'); assert.ok(Math.abs(K.y - at(r, 0, CARRY.foot).y) < 0.01 && K.x > at(r, 28, 0).x && K.x < at(r, 30, 0).x, 'at the foot of it');
  assert.ok(falls(), 'the fall falls still: he has to turn its wheel'); hit(one(E, 'limewheel'), P); const S2 = play(E, P, () => {}, { secs: 5, only: works }); assert.ok(solved('carried')(P, E, S2.log) && !falls(), 'and it stays stopped');
  const E2 = begin(); LV.setGates({ carried: 1 }); play(E2, man(r, 19, 34), () => {}, { secs: 2, only: works }); assert.ok(!falls(), 'his save keeps it, with the keeper back at its wheel'); assert.ok(!one(E2, 'limekeeper').away);
});
test('begun and left, it is as it was: the keeper is back when he has rested, and he can start the channel again', () => {
  let E = begin(); const r = room('sluices'), P = man(r, 9, 37); hit(one(E, 'sluicecock'), P); play(E, P, () => {}, { secs: 12, only: works }); assert.ok(one(E, 'limekeeper').away); E = begin(); assert.ok(!one(E, 'limekeeper').away); hit(one(E, 'sluicecock'), P); play(E, P, () => {}, { secs: 3, only: works }); assert.ok(one(E, 'limekeeper').away);
});
test('the whole of it in every shape: from the channel\'s wheel to the other, over the gap, to the ledge; and down again', () => {
  for (const w of SHAPES){ const E = begin(), r = room('sluices'), P = man(r, 12.5, 34, w), W = one(E, 'limewheel'), C = one(E, 'sluicecock'); assert.ok(C.y < P.y + 1.9 && P.x - C.x < 2.4, 'its wheel can be struck from the landing'); hit(one(E, 'sluicecock'), P); let h = false; const wait = w === 'hammer' || w === 'spear' ? 28.1 : 27.3, step = go(r, P, 36, (x, y) => (y < 34.6 && x > wait) || (y > 34.5 && y < 36 && x > 31.6 && x < 34.9 && P.grounded));
    play(E, P, (t, I) => { const x = where(r, P)[0]; if (t < 6.6){ dress(P); I.hold("right", x < 21.6); return; } if (!h){ h = true; hit(W, P); } step(t, I); }, { secs: 14, only: works, until: () => P.grounded && where(r, P)[1] > 38.5 });
    assert.ok(where(r, P)[1] > CARRY.ledge - 0.2, `${w}: on the ledge: ${show(r, P)}`); play(E, P, go(r, P, 26), { secs: 3, only: works }); assert.ok(where(r, P)[1] < 36, `${w}: and off it`); undress(); }
});
test('the way up the sluices is as it was: in every shape from the block in the second fall to the top landing, the fall stopped', () => {
  for (const w of SHAPES){ const E = begin(), r = room('sluices'), P = man(r, 31, 28, w); play(E, P, go(r, P, 25, x => x < 31.5), { secs: 3, only: () => false, until: () => P.grounded && where(r, P)[1] > 33.5 }); assert.ok(where(r, P)[1] > 33.5, `${w}: ${show(r, P)}`); undress(); }
});
test('the Lock open, the keepers keep nothing: the wheel is only a wheel', () => { const E = begin(), r = room('sluices'), P = man(r, 19, 34); R.still = true; hit(one(E, 'limewheel'), P); const S = play(E, P, () => {}, { secs: 1, only: works }); assert.ok(solved('carried')(P, E, S.log)); R.still = false; });

// ---- let it in
const house = only('doorbar', 'spiltcup', 'cupboard', 'housekeeper', 'setting');
test('he cannot set the cup right, nor open the cupboard, nor draw the bar from the pantry; and the Housekeeper does not come', () => {
  const E = begin(), r = room('longtable'), P = man(r, 88, CUPS.floor), H = one(E, 'housekeeper'), cup = one(E, 'spiltcup'); play(E, P, () => {}, { secs: 0.2, only: house }); assert.ok(cup.broken, 'over on its side from the first');
  for (const t of ['spiltcup', 'cupboard', 'doorbar']) for (let k = 0; k < 4; k++){ hit(one(E, t), P); play(E, P, () => {}, { secs: 0.8, only: house }); } const S = play(E, P, () => {}, { secs: 25, only: house });
  assert.ok(cup.broken && !open(gate('cupboard')) && !open(gate('servbar'))); assert.ok(Math.abs(H.y - H.home.y) < 0.1, 'it is on its round in the lane'); assert.ok(!S.log.some(e => e.type === 'solved'));
  assert.ok(!LV.LEVEL.marks.some(m => m.type === 'setting' && m.x === cup.mk.x), 'it is no setting: his house does not count it');
});
test('the bar drawn from the passage, it comes in by its door, sets the cup right, and the cupboard opens; then it goes back to the lane', () => {
  const E = begin(), r = room('longtable'), P = man(r, 104, CUPS.step[1], 'sword', 5), H = one(E, 'housekeeper'); P.x = at(r, 99.4, 0).x; P.y = at(r, 0, CUPS.floor).y; hit(one(E, 'doorbar'), P); const S0 = play(E, P, go(r, P, 104, x => x > 100.6), { secs: 1.6, only: house }); assert.ok(solved('servbar')(P, E, S0.log) && open(gate('servbar'))); assert.ok(where(r, P)[1] >= CUPS.step[1] - 0.1, `he is up on the step: ${show(r, P)}`);
  const S = play(E, P, () => {}, { secs: 30, only: house, until: solved('cupboard') }); assert.ok(solved('cupboard')(P, E, S.log), `cup ${one(E, 'spiltcup').broken}, it is at ${show(r, H)}`); assert.ok(S.t < 14, `in ${S.t.toFixed(1)} s`); assert.ok(open(gate('cupboard'))); assert.equal(P.hp, 5, 'out of its reach he is not touched');
  play(E, P, () => {}, { secs: 25, only: house }); assert.ok(Math.abs(H.y - H.home.y) < 0.1, 'and back to its round');
});
test('while anything in the hall is out of its place too, the cupboard waits for that; and the Housekeeper does not walk through the wall to it', () => {
  const E = begin(), r = room('longtable'), P = man(r, 104, CUPS.step[1]), H = one(E, 'housekeeper'), s = E.list.find(e => e.type === 'setting' && Math.abs(e.x - at(r, 58.5, 0).x) < 0.1); LV.setGates({ servbar: 1 }); let through = 0, last = null, broke = false;
  const S = play(E, P, () => { const [x, y] = where(r, H); if (!broke && x > 82 && x < 100 && y < 8 && y > 5){ broke = true; s.broken = true; } if (last && !H.gone && y > 1 && y < 8 && ((last[0] > 79 && x < 79) || (last[0] < 79 && x > 79)) && Math.abs(x - last[0]) < 3) through++; last = [x, y]; }, { secs: 60, only: house, until: solved('cupboard') });
  assert.ok(broke && solved('cupboard')(P, E, S.log)); assert.ok(!s.broken, 'it set both right first'); assert.equal(through, 0);
});
test('begun and left, it goes on: his save has the door unbarred, and the Housekeeper comes', () => { const E = begin(), P = man(room('longtable'), 40, 2); LV.setGates({ servbar: 1 }); const S = play(E, P, () => {}, { secs: 30, only: house, until: solved('cupboard') }); assert.ok(solved('cupboard')(P, E, S.log)); });
test('the Housekeeper broken, nobody keeps the cupboard', () => { const E = begin(), P = man(room('longtable'), 82, CUPS.floor); R.unkept = true; const S = play(E, P, () => {}, { secs: 1, only: e => house(e) && e.type !== 'housekeeper' }); assert.ok(solved('cupboard')(P, E, S.log)); R.unkept = false; });
test('in every shape: from the lane\'s stair by the passage to the bar, back up out of it, round to the landing, and out of the pantry', () => {
  const r0 = () => room('longtable'); for (const w of SHAPES){ const E = begin(), r = r0(), none = () => false; let P = man(r, 72, 16, w); play(E, P, go(r, P, 99.5), { secs: 6, only: none, until: () => P.grounded && where(r, P)[1] < 7 }); assert.ok(where(r, P)[1] < 7, `${w}: at the bar: ${show(r, P)}`);
    play(E, P, go(r, P, 104.5, x => x > 100.5), { secs: 3, only: none, until: () => P.grounded && where(r, P)[1] > 10 }); assert.ok(where(r, P)[1] > 10, `${w}: on the step: ${show(r, P)}`); play(E, P, go(r, P, 90, x => x < 103.6), { secs: 4, only: none, until: () => P.grounded && where(r, P)[1] > 15 && where(r, P)[0] < 97 }); assert.ok(where(r, P)[1] > 15, `${w}: and up out of it: ${show(r, P)}`);
    play(E, P, go(r, P, 73), { secs: 5, only: none }); assert.ok(where(r, P)[0] < 77, `${w}: at the stair: ${show(r, P)}`); P = man(r, 84, CUPS.floor, w); play(E, P, go(r, P, 75, x => x < 81.5), { secs: 3, only: none, until: () => P.grounded && where(r, P)[1] > 9 }); assert.ok(where(r, P)[1] > 9, `${w}: out of the pantry: ${show(r, P)}`); undress(); }
});

// ---- the prizes, from the region's first place, with what he has when he comes here
test('the Gardens: with no puzzle worked out, neither the terrace nor the ledge is come to and the cupboard is shut; with them worked out, all three', async () => {
  const G = await import('./helpers/reach.mjs'), gifts = G.arrival(4), near = (g, r, x, y) => [...g.seen].some(k => Math.abs(k % g.W - r.tx0 - x) <= 2 && Math.abs(Math.floor(k / g.W) - r.ty0 - y) <= 1), rm = (g, n) => g.rooms.find(r => r.name === n);
  const no = G.graph(4, [...gifts, 'unsolved']); assert.ok(!near(no, rm(no, BUD.over), BUD.chest, BUD.sill)); assert.ok(!near(no, rm(no, CARRY.room), CARRY.chest, CARRY.ledge)); assert.ok(!open(gate('cupboard')) && !near(no, rm(no, CUPS.room), 78, CUPS.floor - 0) || ![...no.seen].some(k => { const q = rm(no, CUPS.room), x = k % no.W - q.tx0, y = Math.floor(k / no.W) - q.ty0; return x < 80 && x > 76 && y >= 5 && y < 9; }));
  for (const [n, x, y] of [[CUPS.room, CUPS.bar + 1, CUPS.floor], [CUPS.room, 82, CUPS.floor], [CARRY.room, CARRY.cock[0], CARRY.cock[1]], ['canopy', BUD.root[0], BUD.root[1]]]) assert.ok(near(no, rm(no, n), x, y), `${n} ${x},${y}: what it is worked out with is come to`);
  const yes = G.graph(4, gifts); for (const k of PZ.KEYS) assert.ok(yes.gates.includes(k), `${k} is come to`); assert.ok(near(yes, rm(yes, BUD.over), BUD.chest, BUD.sill)); assert.ok(near(yes, rm(yes, CARRY.room), CARRY.chest, CARRY.ledge)); assert.ok(near(yes, rm(yes, CUPS.room), 80, CUPS.floor));
});
