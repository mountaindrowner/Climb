// The Spires' three puzzles (phase 22, build 149; src/side/regions/spirespuzzles.js), held to what
// tests/side-puzzles.test.mjs holds the first three to: played by their own rule, with the real motor and creatures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const PZ = await import('../src/side/regions/spirespuzzles.js');
const I0 = PZ.ICE, S0 = PZ.STEP, F0 = PZ.FIRE;
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; return P; };
const where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0], solved = (P, E, log) => log.some(e => e.type === 'solved');
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], LEAPERS = SHAPES.filter(w => w !== 'hammer');
const only = (...t) => e => t.includes(e.type), ices = only('iceyard', 'iceblock');
const yard = () => { const E = start(2), r = room(I0.room), Y = E.list.find(e => e.type === 'iceyard'), P = man(r, 36, I0.floor); play(E, P, () => {}, { secs: 0.2, only: ices });
  const [plain, prize] = Y.B, tx = b => b.x / T - r.tx0, ty = b => b.y / T - r.ty0;
  const strike = (b, x, y, secs = 3) => { const q = at(r, x, y); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; P.face = Math.sign(b.x + 1 - P.x) || 1; b.e.d.guard(b.e, P); return play(E, P, () => {}, { secs, only: ices }).log; };
  return { E, r, Y, P, plain, prize, tx, ty, strike }; };
// a leap: up, and up again, towards x
const leap = (r, P, x, st, weapon) => (t, I) => { dress(P); const [px] = where(r, P); I.hold('left', px > x + 0.2); I.hold('right', px < x - 0.2); if (P.grounded && t - st.n > 0.5){ I.tap('jump'); st.n = t; } if (weapon !== 'hammer' && Math.abs(t - st.n - 0.32) < 0.009) I.tap('jump'); I.hold('jump', t - st.n < 0.9); };

test('two have a key of their own in his save; each has a chest of shards', () => {
  start(2); assert.deepEqual(PZ.KEYS, ['blocks', 'step']);
  for (const [n, x, y] of [[I0.room, I0.chest, I0.foot], [S0.room, S0.chest, S0.ledge], [F0.room, F0.chest, F0.floor]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); }
});

// ---- blocks on the ice
test('struck, a block slides until something stops it; a blow to one against a wall moves nothing', () => {
  const { prize, tx, ty, strike } = yard(); assert.equal(tx(prize), I0.prize); const L = strike(prize, I0.prize - 1.5, I0.floor); assert.equal(tx(prize), I0.stumps[1] - I0.w, 'against the stump by the way in'); assert.equal(ty(prize), I0.floor); assert.ok(L.some(e => e.what === 'stop'));
  const L2 = strike(prize, I0.prize, I0.floor); assert.equal(tx(prize), I0.stumps[1] - I0.w); assert.ok(L2.some(e => e.what === 'held'));
});
test('the plain one first: it drops into the pit and fills it, and the other slides over it, falls, and breaks', () => {
  const { plain, prize, tx, ty, strike } = yard(); let L = strike(plain, 3.4, I0.over + 1); assert.equal(plain.st, 'in'); assert.equal(tx(plain), I0.pit[0]); assert.equal(ty(plain) + I0.h, I0.floor, 'flush with the floor'); assert.ok(!solved(0, 0, L));
  L = strike(prize, 26, I0.floor); assert.equal(prize.st, 'gone'); assert.ok(solved(0, 0, L), 'and the chest is there'); assert.equal(L.find(e => e.type === 'solved').key, 'blocks');
});
test('the other way about: the chest is in the pit, under the ice, and both are back when he has been out', () => {
  const { E, r, P, plain, prize, tx, ty, strike } = yard(); let L = strike(prize, 26, I0.floor); assert.equal(prize.st, 'in'); assert.ok(!solved(0, 0, L));
  L = strike(plain, 3.4, I0.over + 1); assert.equal(ty(plain), I0.floor, 'it lies on top of it'); L = L.concat(strike(plain, 18, I0.floor)); assert.equal(plain.st, 'gone'); assert.ok(!solved(0, 0, L), 'there was nothing in that one');
  const q = at(r, 38, I0.floor); P.x = q.x; P.y = q.y; play(E, P, () => {}, { secs: 2, only: ices }); assert.equal(prize.st, 'in', 'not while he is in the room');
  P.x = at(r, 40 + 13, I0.floor).x; play(E, P, () => {}, { secs: 1.2, only: ices }); assert.deepEqual([tx(plain), ty(plain), tx(prize), ty(prize)], [I0.upper, I0.over, I0.prize, I0.floor]); assert.ok(plain.st === 'on' && prize.st === 'on');
});
test('worked out, it stays so: the pit filled and the other gone', () => { LV.setGates(); const E = start(2); LV.setGates({ blocks: 1 }); const r = room(I0.room), Y = E.list.find(e => e.type === 'iceyard'); play(E, man(r, 36, I0.floor), () => {}, { secs: 0.3, only: ices }); assert.deepEqual(Y.B.map(b => b.st), ['in', 'gone']); LV.setGates(); });
test('a block is a thing: he does not walk through it, he stands on it, and one that slides pushes him before it', () => {
  const { E, r, P, plain, prize, tx, strike } = yard(); let q = at(r, 27, I0.floor); P.x = q.x; P.y = q.y; play(E, P, (t, I) => I.hold('left', true), { secs: 1.5, only: ices }); assert.ok(where(r, P)[0] > I0.prize + I0.w + 0.5, `${where(r, P)}`);
  q = at(r, 21.5, I0.floor + 4); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; play(E, P, () => {}, { secs: 1, only: ices }); assert.ok(P.grounded && Math.abs(where(r, P)[1] - I0.floor - I0.h) < 0.1, `on it: ${where(r, P)}`);
  q = at(r, 25.5, I0.floor); P.x = q.x; P.y = q.y; prize.vx = I0.speed; prize.go = 0; play(E, P, () => {}, { secs: 2, only: ices }); assert.ok(tx(prize) > 24 && where(r, P)[0] > tx(prize) + I0.w, `before it: ${tx(prize)} ${where(r, P)}`); assert.equal(P.hp, 99);
});
test('one that comes down where he stands hurts him once, and he is on top of it, never under it', () => {
  const { E, r, P, plain } = yard(), q = at(r, 13, I0.floor - 3); P.x = q.x; P.y = q.y; plain.vx = I0.speed; plain.go = 0; play(E, P, () => {}, { secs: 2.5, only: ices }); assert.equal(P.hp, 98); assert.ok(where(r, P)[1] >= I0.floor - 0.05, `${where(r, P)}`); assert.equal(plain.st, 'in');
});
test('in every shape: up on to the shelf and past the block; and out of the pit and out of the drop', () => {
  for (const w of SHAPES){ const { E, r, P } = yard(); P.weapon = w; const go = (x, y, to, ok, why) => { const q = at(r, x, y); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; const st = { n: -9 }; play(E, P, leap(r, P, to, st, w), { secs: 7, only: ices, until: () => P.grounded && ok(...where(r, P)) }); assert.ok(ok(...where(r, P)), `${w}: ${why} (${where(r, P).map(v => v.toFixed(1))})`); };
    go(13, I0.floor - 3, 17.5, (x, y) => y >= I0.floor - 0.05 && x > 15.5, 'out of the pit'); go(4, I0.foot, 9.5, (x, y) => y >= I0.floor - 0.05 && x > 7.5, 'out of the drop'); go(12.4, I0.floor - 3, 9.6, (x, y) => y >= I0.floor - 0.05, 'the floor between'); 
    { const q = at(r, 15.8, I0.floor); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; play(E, P, (t, I) => { dress(P); I.hold('left', true); if (t < 0.009) I.tap('jump'); if (w !== 'hammer' && Math.abs(t - 0.32) < 0.009) I.tap('jump'); I.hold('jump', t < 0.8); }, { secs: 2, only: ices, until: () => P.grounded && where(r, P)[1] >= I0.over - 0.05 }); assert.ok(where(r, P)[1] >= I0.over - 0.05, `${w}: on the shelf, by one run and a jump over the pit (${where(r, P).map(v => v.toFixed(1))})`); } go(9.8, I0.over, 3, (x, y) => y >= I0.over - 0.05 && x < 4, 'behind the block'); undress(); }
});

// ---- a cairn for a step
const cairnOf = E => E.list.find(e => e.type === 'broadcairn'), bc = only('broadcairn');
test('the cairn is stones while he looks at it, and comes after him when his back is to it', () => {
  const E = start(2), r = room(S0.room), P = man(r, 14, S0.floor), C = cairnOf(E), x0 = C.x; P.face = -1; play(E, P, () => {}, { secs: 3, only: bc }); assert.equal(C.x, x0); P.face = 1; play(E, P, () => {}, { secs: 1, only: bc }); assert.ok(C.x > x0 + 1, 'it has come'); P.face = -1; play(E, P, () => {}, { secs: 0.6, only: bc }); const x1 = C.x; play(E, P, () => {}, { secs: 2, only: bc }); assert.equal(C.x, x1); assert.equal(C.st, 'idle');
});
test('without it no shape gets up to the ledge; with it under the lip every shape does that leaps', () => {
  for (const w of SHAPES) for (const x of [10, 12, 14, 15.5]){ const E = start(2), r = room(S0.room), P = man(r, x, S0.floor), st = { n: -9 }; P.weapon = w; let hi = 0; play(E, P, (t, I) => { leap(r, P, t % 6 < 3 ? 17 : 15.4, st, w)(t, I); hi = Math.max(hi, P.grounded ? where(r, P)[1] : 0); }, { secs: 6, only: () => false }); undress(); assert.ok(hi < S0.ledge - 1, `${w} from ${x}: ${hi}`); }
  for (const w of SHAPES){ const E = start(2), r = room(S0.room), P = man(r, 26, S0.floor), C = cairnOf(E), o = { only: bc }; P.weapon = w; dress(P); P.face = 1;
    const go = at(r, 15.8, 0).x; P.x = go; play(E, P, () => {}, { secs: 8, ...o, until: () => C.x > at(r, 12.2, 0).x }); P.face = -1; play(E, P, () => {}, { secs: 0.8, ...o }); assert.equal(C.st, 'idle');
    const q = at(r, C.x / T - r.tx0, S0.floor + S0.tall + 0.3); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; play(E, P, () => {}, { secs: 0.6, ...o }); assert.ok(P.grounded && Math.abs(where(r, P)[1] - S0.floor - S0.tall) < 0.1, `${w}: he stands on it`);
    const st = { n: -9 }, R = play(E, P, leap(r, P, 19, st, w), { secs: 5, ...o, until: solved }); undress(); if (w === 'hammer') continue; assert.ok(solved(P, E, R.log), `${w}: ${where(r, P)}`); assert.equal(R.log.find(e => e.type === 'solved').key, 'step'); }
});
test('led by hand from the way in, with his own feet, start to end', () => {
  const E = start(2), r = room(S0.room), P = man(r, 33, S0.floor), C = cairnOf(E), st = { n: -9 }; let ph = 0, tm = 0; const cx = () => C.x / T - r.tx0;
  const R = play(E, P, (t, I) => { const [x, y] = where(r, P); if (ph === 0){ I.hold('left', true); if (x < 14){ ph = 1; } } else if (ph === 1){ I.hold('left', false); I.hold('right', x < 19); if (cx() > 12){ ph = 2; tm = t; } } else if (ph === 2){ I.hold('right', false); I.hold('left', t - tm < 0.12); if (t - tm > 0.9) ph = 3; }
    else if (ph === 3){ I.hold('left', x > 16.2); if (x <= 16.4){ if (P.grounded && y < S0.floor + 1 && t - st.n > 0.7){ I.tap('jump'); st.n = t; } I.hold('left', x > cx()); I.hold('jump', t - st.n < 0.5); if (P.grounded && y > S0.floor + 3){ ph = 4; st.n = t; } } }
    else leap(r, P, 19, st, 'sword')(t, I); }, { secs: 25, only: bc, until: solved });
  assert.ok(solved(P, E, R.log), `phase ${ph}, at ${where(r, P).map(v => v.toFixed(1))}, the cairn at ${cx().toFixed(1)}`); assert.ok(P.hp > 95);
});

test('in at the door, down the two steps to the floor, and out again the same way, in every shape', () => {
  for (const w of SHAPES){ const E = start(2), r = room(S0.room), P = man(r, 38, S0.ledge); P.weapon = w; let ph = 0, st = { n: -9 }; const none = { only: () => false };
    play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P); if (ph === 0 && y < 24) ph = 1; if (ph === 1 && y < 16.5) ph = 2; I.hold('left', ph !== 1); I.hold('right', ph === 1); }, { secs: 8, ...none, until: () => P.grounded && where(r, P)[1] < S0.floor + 0.5 && where(r, P)[0] < 30 }); assert.ok(where(r, P)[1] < S0.floor + 0.5 && where(r, P)[0] < 30, `${w}: in (${where(r, P).map(v => v.toFixed(1))})`);
    const hop = (from, to, y, over = 0) => { const q = at(r, ...from); P.x = q.x; P.y = q.y; P.vx = P.vy = 0; st.n = -9; const go = leap(r, P, to, st, w), up = leap(r, P, from[0], st, w); play(E, P, (t, I) => (where(r, P)[1] > over || P.mantle ? go : up)(t, I), { secs: 6, ...none, until: () => P.grounded && where(r, P)[1] >= y - 0.05 }); assert.ok(where(r, P)[1] >= y - 0.05, `${w}: up to ${y} (${where(r, P).map(v => v.toFixed(1))})`); };
    hop([32.5, S0.floor], 36, S0.floor + 4); hop([35.6, S0.floor + 4], 32, 23, 18);   /* (up beside it, and then over on to it) */ hop([33, 23], 38.5, S0.ledge); undress(); }
});

// ---- a fire in the ice
test('the shut fire: a blow does nothing to it till the far one is lit; then it lights, and the chest\'s ice is gone', () => {
  const E = start(2), r = room(F0.room), P = man(r, F0.shut - 4, F0.floor), key = x => (r.tx0 + x) + ',' + (r.ty0 + F0.floor), fire = x => E.list.find(e => e.type === 'brazier' && e.mk.x === r.tx0 + x && e.mk.y === r.ty0 + F0.floor), o = only('brazier'); LV.RULE.lit = new Set(); LV.RULE.litAll = false;
  const ice = x => LV.tileAt(r.tx0 + x, r.ty0 + F0.floor) === LV.ROCK, hit = x => { fire(x).d.guard(fire(x)); return play(E, P, () => {}, { secs: 0.2, only: o }).log.filter(e => e.type === 'thaw').map(e => e.key); };
  assert.ok(ice(F0.block[0]) && ice(F0.ice[0])); assert.deepEqual(hit(F0.shut), []); assert.deepEqual(hit(F0.open), [key(F0.open)]); LV.RULE.lit.add(key(F0.open)); assert.ok(!ice(F0.block[0]) && !ice(F0.shut) && ice(F0.ice[0]), 'its ice is gone, the chest\'s is not'); assert.deepEqual(hit(F0.shut), [key(F0.shut)]); LV.RULE.lit.add(key(F0.shut)); assert.ok(!ice(F0.ice[0])); LV.RULE.lit = new Set();
});
test('what the deep ice had answers to the fire it answered to before', () => { start(2); const r = room(F0.room), of = (x, y) => LV.LEVEL.meltOf.get((r.ty0 + y) * LV.LEVEL.W + r.tx0 + x), old = (r.tx0 + 22) + ',' + (r.ty0 + 24); assert.equal(of(9, 25), old); assert.equal(of(30, 26), old); });
