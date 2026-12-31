// The Cloister's three puzzles (phase 22, build 148; src/side/regions/cloisterpuzzles.js), held to what
// tests/side-puzzles.test.mjs holds the first three to: played by their own rule, with the real motor and creatures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const PZ = await import('../src/side/regions/cloisterpuzzles.js');
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; return P; };
const walk = (I, P, x) => { I.hold('left', P.x > x + 0.1); I.hold('right', P.x < x - 0.1); };
const solved = (P, E, log) => log.some(e => e.type === 'solved'), where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0];
const gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = g => LV.tileAt(g.x, g.y) === LV.EMPTY;
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], LEAPERS = SHAPES.filter(w => w !== 'hammer'), B = await import('../src/side/hero/bodies.js');
const only = (...t) => e => t.includes(e.type), one = (E, t, k) => E.list.find(e => e.type === t && (!k || e.mk.key === k));
// iron rings as main.js has it ring: a touch, 3.6 seconds; the Bell, 4.6
const RING = [3.6, 4.6]; const ringing = (log, n, dt = 1 / 60) => { for (; n.k < log.length; n.k++) if (log[n.k].type === 'ring') LV.RULE.ring = Math.max(LV.RULE.ring, RING[log[n.k].big ? 1 : 0]); LV.RULE.ring = Math.max(0, LV.RULE.ring - dt); };

test('each has a key of its own, a chest of shards behind it, and is shut as he finds it; his save keeps it', () => {
  const G = LV.setGates; start(1); for (const k of ['ringers', 'leaf']){ const g = gate(k); assert.ok(g && g.puzzle && !open(g), k); }
  for (const [n, x, y] of [['belfry', PZ.ROPE.chest, PZ.ROPE.floor], ['hall', PZ.PAGE.chest, PZ.PAGE.floor], [PZ.SHELF.loft, PZ.SHELF.chest, PZ.SHELF.floor]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); }
  G({ ringers: 1 }); assert.ok(open(gate('ringers')) && !open(gate('leaf'))); G({ leaf: 1 }); assert.ok(open(gate('leaf')) && !open(gate('ringers'))); G();
});

// ---- the ringers' rope
test('at the sill, waiting, he never finds the ringers\' door open, whatever the bell does; a hand on the rope and he does', () => {
  const E = start(1), r = room('belfry'), P = man(r, 16.6, PZ.ROPE.floor), rope = one(E, 'bellpull'), g = gate('ringers'), o = only('bellpull'); let ever = false;
  play(E, P, t => { LV.RULE.shut = Math.floor(t / 2.5) % 2 === 1; if (open(g)) ever = true; }, { secs: 30, only: o }); assert.ok(!ever, 'the bell\'s own beat does not turn it'); LV.RULE.shut = false;
  assert.ok(Math.abs(rope.x - at(r, 17, 0).x) < 1.2 && rope.y < P.y + 1.4 && rope.y + rope.d.h > P.y + 1, 'the rope is within a blow of the sill, at the height of his hands');
  rope.d.guard(rope); const R = play(E, P, (t, I) => I.hold('left', t > 0.4), { secs: 3, only: o, until: solved }); assert.ok(R.log.some(e => e.type === 'pull')); assert.ok(solved(P, E, R.log), `he is in: ${where(r, P)}`);
  play(E, P, () => {}, { secs: 6, only: o }); assert.ok(open(g), 'and it stays open for him');
});
test('left alone it shuts again with the bell\'s next stroke; and never on him', () => {
  const E = start(1), r = room('belfry'), P = man(r, 17, PZ.ROPE.floor), rope = one(E, 'bellpull'), g = gate('ringers'), o = only('bellpull'); rope.d.guard(rope);
  play(E, P, () => {}, { secs: 2 , only: o }); assert.ok(open(g)); play(E, P, () => {}, { secs: 1.2, only: o }); assert.ok(!open(g), 'shut again');
  rope.d.guard(rope); const Q = at(r, 13.6, PZ.ROPE.floor); let shut = 0; play(E, P, t => { P.x = Q.x; P.y = Q.y; P.vx = P.vy = 0; if (t > 0.1 && !open(g)) shut++; }, { secs: 5, only: o }); assert.equal(shut, 0, 'he is standing in it');
});
test('when the Toll has fallen it stands open, like every other door of the house', () => { const E = start(1); LV.RULE.fallen = true; assert.ok(open(gate('ringers'))); LV.RULE.fallen = false; assert.ok(!open(gate('ringers'))); });
// (the block has one low jump, and is not the shape for a gap or a shelf: that is what he pays, and he always has the sword)
test('in every shape but the block: up on to the sill, in at the door on one stroke, and out again', () => {
  for (const w of LEAPERS){ const E = start(1), r = room('belfry'), P = man(r, 26, 54); P.weapon = w; let n = -9;
    play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P); I.hold('left', x > 16.2); if (P.grounded && y < 55.5 && x < 25.6 && t - n > 0.6){ I.tap('jump'); n = t; } if (Math.abs(t - n - 0.3) < 0.009) I.tap('jump'); I.hold('jump', t - n < 0.8); }, { secs: 4, only: () => false, until: () => P.grounded && where(r, P)[1] >= 56 && where(r, P)[0] < 17.5 });
    assert.ok(where(r, P)[1] >= 56, `${w}: on the sill (${where(r, P).map(v => v.toFixed(1))})`);
    const rope = one(E, 'bellpull'); rope.d.guard(rope); const R = play(E, P, (t, I) => { dress(P); I.hold('left', t > 0.5); }, { secs: 2.8, only: only('bellpull'), until: solved }); assert.ok(solved(P, E, R.log), `${w}: in`);
    play(E, P, (t, I) => { dress(P); I.hold('right', true); }, { secs: 1.6, only: only('bellpull'), until: () => where(r, P)[0] > 15 }); assert.ok(where(r, P)[0] > 14.5, `${w}: and out`); undress(); }
});

// ---- let it stand
const cast = only('leaf', 'novice', 'blot');
const bay = q => { const r = room('hall'); return cast(q) && q.home.x > at(r, 29, 0).x && q.home.x < at(r, 52, 0).x && q.home.y < at(r, 0, 5).y; };
test('left to himself the novice never finishes his leaf, and never takes it down', () => {
  const E = start(1), r = room('hall'), P = man(r, 30, 14), g = gate('leaf'), L = one(E, 'leaf'); let ever = false, begun = 0, was = 1;
  play(E, P, () => { if (open(g)) ever = true; if (L.job === 'write' && was !== 'write') begun++; was = L.job; }, { secs: 50, only: bay }); assert.ok(!ever); assert.ok(begun >= 2, `begun again ${begun} times`);
});
test('across the bay a leaf is blotted, and the novice takes it to the fire and hangs another: the rule, shown', () => {
  const E = start(1), r = room('hall'), P = man(r, 30, 14), N = one(E, 'novice', 'jar'), saw = []; play(E, P, () => { if (saw.at(-1) !== N.job) saw.push(N.job); }, { secs: 20, only: bay });
  assert.deepEqual(saw.slice(0, 8), ['write', 'look', 'take', 'carry', 'burn', 'back', 'hang', 'write']); assert.ok(Math.abs(N.x - N.home.x) < 0.1, 'and is back where he stood');
});
test('a blow to the leaf, or a dash at it, begins it again and it is still there', () => {
  const E = start(1), r = room('hall'), P = man(r, 38, 2), L = one(E, 'leaf'), g = gate('leaf'); play(E, P, () => {}, { secs: 1, only: e => bay(e) && e.type !== 'blot' });
  for (let k = 0; k < 6; k++){ L.d.guard(L); play(E, P, () => {}, { secs: 0.7, only: e => bay(e) && e.type !== 'blot' }); assert.ok(!open(g)); } assert.ok(L.p < 0.1, 'begun again');
  M.CAN.dash = true; play(E, P, () => {}, { secs: 3, only: e => bay(e) && e.type !== 'blot' }); const p0 = L.p; const R = play(E, P, (t, I) => { I.hold('right', true); if (Math.abs(t - 0.2) < 0.009) I.tap('jump'); I.hold('jump', t > 0.2 && t < 0.4); if (Math.abs(t - 0.42) < 0.009) I.tap('roll'); }, { secs: 2.5, only: e => bay(e) && e.type !== 'blot' });
  assert.ok(R.log.some(e => e.type === 'leaf' && e.what === 'scrape'), 'a dash is a blow to it'); assert.ok(where(r, P)[0] < 43 && !open(g), 'and it stops him'); M.CAN.dash = false;
});
// he stands with his back to the leaf until the blot gathers itself, then is out of its way; `hit`: and what he does then
const lead = (hit, secs = 16, w = 'sword', from = 41.8) => { const E = start(1), r = room('hall'), P = man(r, from, 2), L = one(E, 'leaf'), q = E.list.find(e => e.type === 'blot' && bay(e)); P.weapon = w; let gone = 0, n = -9;
  const R = play(E, P, (t, I, _, W) => { dress(P); const x = where(r, P)[0]; if (!gone && q.st === 'gather' && q.tm > 0.2) gone = t; if (!gone) walk(I, P, at(r, 42.2, 0).x);
    else if (L.job === 'write' || L.job === 'see' || L.job === 'take' || L.job === 'scrape'){ I.hold('left', x > 34); if (t - gone < 0.02){ I.tap('jump'); n = t; } I.hold('jump', t - n < 0.4); if (Math.abs(t - n - 0.25) < 0.009) I.tap('jump'); if (hit && L.job === 'see' && L.jt > 1) L.d.guard(L); } else { I.hold('right', P.grounded || x < 40); const near = q.alive && q.x > P.x && q.x - P.x < 1.5 && q.st !== 'idle'; if (P.grounded && near && t - n > 0.6 && x < 38){ I.tap('jump'); n = t; } I.hold('jump', t - n < 0.1); } }, { secs, only: bay, until: solved }); undress(); return { E, P, R, r, L }; };
test('a blot led on to it, and let stand, spoils it: it is carried off, he walks in, and it is not hung again', () => {
  for (const w of SHAPES){ const { P, R, r, L, E } = lead(false, 16, w); const said = R.log.filter(e => e.type === 'leaf' && !['drip'].includes(e.what)).map(e => e.what); assert.ok(said.includes('blot'), `${w}: the blot is on it (${said})`); assert.ok(solved(P, E, R.log), `${w}: in the carrel: ${where(r, P).map(v => v.toFixed(1))}, ${L.job}`); assert.ok(open(gate('leaf'))); }
});
test('blotted, and then struck, it is scraped clean and stays', () => { const { P, R, E, L } = lead(true, 9); const said = R.log.filter(e => e.type === 'leaf').map(e => e.what); assert.ok(said.includes('blot') && said.includes('scrape'), said.join()); assert.ok(!said.includes('take') && !solved(P, E, R.log)); assert.ok(!open(gate('leaf'))); });
test('if he does not go in, another is hung; never on somebody in the way; and a blot put down gathers again', () => {
  const E = start(1), r = room('hall'), P = man(r, 33, 2), L = one(E, 'leaf'), g = gate('leaf'), q = E.list.find(e => e.type === 'blot' && bay(e)), still = e => bay(e) && e.type !== 'blot'; play(E, P, () => {}, { secs: 0.2, only: still });
  L.job = 'see'; L.jt = 0; play(E, P, () => {}, { secs: 5, only: still }); assert.ok(open(g)); play(E, P, () => {}, { secs: 9, only: still }); assert.ok(!open(g) && L.p < 0.4, 'a fresh one');
  L.job = 'see'; L.jt = 0; const X = at(r, 44.2, 2); let shut = 0; play(E, P, t => { if (t > 5){ P.x = X.x; P.y = X.y; P.vx = P.vy = 0; if (!open(g)) shut++; } }, { secs: 16, only: still }); assert.equal(shut, 0);
  q.alive = false; q.dead = 0; P.x = at(r, 33, 2).x; play(E, P, () => {}, { secs: 9, only: bay }); assert.ok(q.alive && q.again, 'gathered again, and carries nothing'); assert.ok(Math.abs(q.x - q.home.x) < 3);
});

// ---- the alarm, used
const cs = only('longshelf', 'longtongue'), ringFor = (secs, more = 0) => { const E = start(1), r = room('casting'), P = man(r, 9, 13), S = LV.LEVEL.movers.find(m => m.key === 'alarm'); let best = 0; LV.RULE.ring = secs; play(E, P, () => { LV.RULE.ring = Math.max(0, LV.RULE.ring - 1 / 60); best = Math.max(best, one(E, 'longshelf').out || 0); }, { secs: secs + 2, only: cs }); LV.RULE.ring = 0; return best; };
test('one touch of iron, or the Bell\'s own stroke, is not long enough to bring the shelf out; a longer alarm is, and it goes back in the silence', () => {
  assert.equal(ringFor(3.6), 0); assert.ok(ringFor(4.6) < 0.15, 'the Bell'); assert.equal(ringFor(7), 1);
  const E = start(1), r = room('casting'), P = man(r, 9, 13); LV.RULE.ring = 7; play(E, P, () => { LV.RULE.ring = Math.max(0, LV.RULE.ring - 1 / 60); }, { secs: 12, only: cs }); assert.equal(one(E, 'longshelf').out, 0, 'in again');
});
test('the long tongue hangs over his head, still while others ring; struck, it swings and rings the bell beside it again and again, long enough and no longer', () => {
  const E = start(1), r = room('casting'), P = man(r, 24, 2), G = one(E, 'longtongue'), n = { k: 0 }; LV.RULE.ring = 3; const L0 = []; play(E, P, () => { LV.RULE.ring = Math.max(0, LV.RULE.ring - 1 / 60); }, { secs: 4, only: cs }); assert.ok(!G.moving, 'an alarm does not set it going');
  assert.ok(G.y - 0.95 > at(r, 0, 2).y + 2.98, 'the tallest of him walks under it'); G.d.guard(G); let t1 = 0, log = []; const R = play(E, P, (t, I, _, w) => {}, { secs: 30, only: cs, until: (q, w, l) => { ringing(l, n); if (LV.RULE.ring > 0) t1 += 1 / 60; return false; } });
  const rings = R.log.filter(e => e.type === 'ring').length; assert.ok(rings >= 4, `it rings ${rings} times`); assert.ok(t1 > 11 && t1 < 20, `${t1.toFixed(1)} s of ringing`); assert.ok(!G.moving, 'and comes to rest'); assert.equal(LV.RULE.ring, 0);
});
test('struck by him in passing, in every shape but the block, it brings the shelf out in time for the climb to the founders\' gallery; and the shelf stays', () => {
  for (const w of LEAPERS){ const E = start(1), r = room('casting'), lo = room(PZ.SHELF.loft), P = man(r, 25, 8), G = one(E, 'longtongue'), S = one(E, 'longshelf'), n = { k: 0 }; P.weapon = w; G.d.guard(G); let j = -9, up = false;
    const R = play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P); const go = X => walk(I, P, at(r, X, 0).x); const leap = () => { if (P.grounded && t - j > 0.5){ I.tap('jump'); j = t; } }; if (Math.abs(t - j - 0.3) < 0.009 && w !== 'spear') I.tap('jump');   // (the stilts have no second jump)
      if (P.grounded && y < 14) up = false; if (y < 12.9){ go(x > 12.5 ? 8 : 6); if (P.grounded && y >= 7.9 && x < (w === 'spear' ? 16.8 : 18.6)) leap(); } else if (y < 18.9){ go(5.4); if (P.grounded && S.out >= 1 && Math.abs(x - 5.4) < 0.4) leap(); }   // (up through it: it is stood on from above)
      else if (P.grounded && y < 29){ up = true; go(6.4); if (Math.abs(x - 6.4) < 0.4) leap(); } else go(up ? 14 : 5.4); I.hold('jump', t - j < 0.8); }, { secs: 18, only: cs, until: (q, E2, l) => { ringing(l, n); return solved(q, E2, l); } });
    assert.ok(solved(P, E, R.log), `${w}: up in the gallery (${where(r, P).map(v => v.toFixed(1))}, shelf ${S.out.toFixed(2)}, ring ${LV.RULE.ring.toFixed(1)}, at ${R.t.toFixed(1)} s)`); LV.RULE.ring = 0; play(E, P, () => {}, { secs: 6, only: cs }); assert.equal(S.out, 1, 'out for good'); undress(); }
});
test('without the shelf no shape of his gets up the shaft; and when the wing is still for good the shelf is out', () => {
  for (const w of SHAPES){ const E = start(1), r = room('casting'), P = man(r, 9.5, 13); P.weapon = w; let j = -9, best = 0, k = 0; const D = [0.2, 0.3, 0.4, 0.5];
    play(E, P, (t, I) => { dress(P); const [x] = where(r, P); if (P.grounded && t - j > 0.6){ I.tap('jump'); j = t; k++; } if (Math.abs(t - j - D[k % 4]) < 0.009) I.tap('jump'); I.hold('jump', t - j < 0.9); if (P.grounded) walk(I, P, at(r, k % 2 ? 9.6 : 6, 0).x); else I.hold(k % 3 ? 'right' : 'left', t - j > 0.15); if (x > 12) I.hold('left', true), I.hold('right', false); best = Math.max(best, where(r, P)[1]); }, { secs: 20, only: cs }); assert.ok(best < 29.5, `${w}: row ${best.toFixed(1)}`); undress(); }
  const E = start(1), r = room('casting'), P = man(r, 9, 13); LV.RULE.still = true; play(E, P, () => {}, { secs: 7, only: cs }); assert.equal(one(E, 'longshelf').out, 1); LV.RULE.still = false;
});

// ---- and what the hall was for before there was a carrel in it: the ledge over it is the only way on through the bay
test('the way on over the carrel is as it was: in every shape, in by the way through the pillar, and up on to it from the floor', () => {
  for (const w of SHAPES){ const E = start(1), r = room('hall'); let P = man(r, 60, 8); P.weapon = w;
    let R = play(E, P, (t, I) => { dress(P); walk(I, P, at(r, 40, 0).x); }, { secs: 6, only: () => false, until: () => where(r, P)[0] < 49 }); assert.ok(where(r, P)[0] < 49 && where(r, P)[1] > 7.5, `${w}: walks through (${where(r, P).map(v => v.toFixed(1))})`); undress();
    P = man(r, 40.5, 2); P.weapon = w; let n = -9, k = 0;
    R = play(E, P, (t, I) => { dress(P); const y = where(r, P)[1]; I.hold('right', t - n > 0.12 && t - n < 0.9); if (P.grounded && t > 0.3 && t - n > 0.9){ I.tap('jump'); n = t; k = 0; } else if (!k && t - n > 0.3 && t - n < 0.5 && w !== 'spear'){ I.tap('jump'); k = 1; } I.hold('jump', t - n < 0.8); }, { secs: 8, only: () => false, until: () => P.grounded && where(r, P)[1] > 7.5 && where(r, P)[0] > 43 }); assert.ok(P.grounded && where(r, P)[1] > 7.5, `${w}: up from the floor (${where(r, P).map(v => v.toFixed(1))})`); undress(); }
});
