// The Tempest's three puzzles (phase 22, build 150; src/side/regions/tempestpuzzles.js), held to what
// tests/side-puzzles.test.mjs holds the first three to: played by their own rule, with the real motor and creatures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start as begin, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const R = await import('./helpers/reach.mjs'), { IN } = await import('../src/core/input.js');
const PZ = await import('../src/side/regions/tempestpuzzles.js');
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; return P; };
const walk = (I, P, x) => { I.hold('left', P.x > x + 0.1); I.hold('right', P.x < x - 0.1); };
const solved = (P, E, log) => log.some(e => e.type === 'solved'), where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0];
const gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = (g, k = 0) => LV.tileAt(g.x, g.y + k) === LV.EMPTY;
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], LEAPERS = SHAPES.filter(w => w !== 'hammer');
const only = (...t) => e => t.includes(e.type), one = (E, t, k = () => true) => E.list.find(e => e.type === t && k(e));
// what he has by the time he is here: the hammer's blow, the dash and the Wyrm's wind; and the rules as a new game has them
const start = () => { const E = begin(3); Object.assign(M.CAN, { breaker: true, dash: true, glide: true }); Object.assign(LV.RULE, { sw: 0, still: false, fallen: false, hush: 0, surge: 0, swFree: false, calmFree: false }); return E; };
test.after(() => Object.assign(M.CAN, { breaker: false, dash: false, glide: false }));
const D = PZ.RODS, A = PZ.ARM, W = PZ.WEIGHT;

test('each has a key of its own and a chest of shards, and is shut as he finds it; his save keeps it', () => {
  start(); for (const k of ['rods', 'weight']){ const g = gate(k); assert.ok(g && g.puzzle && !open(g), k); }
  const B = LV.LEVEL.movers.find(m => m.key === 'arm'); assert.ok(LV.moverAt(B, 0)[1] < 0, 'nothing to stand on yet');
  for (const [n, x, y] of [[D.room, D.chest, D.floor], [A.room, A.chest, A.floor], [W.room, W.chest, W.floor]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); }
  LV.setGates({ rods: 1 }); assert.ok(open(gate('rods'), 5) && !open(gate('weight'))); LV.setGates({ weight: 1 }); assert.ok(open(gate('weight'), 5) && !open(gate('rods'))); LV.setGates({ arm: 1 }); assert.deepEqual(LV.moverAt(B, 0), [B.cx, B.cy]); LV.setGates();
});
const WHERE = { rods: [D.room, D.chest, D.floor], arm: [A.room, A.chest, A.floor], weight: [W.room, W.chest, W.floor] };
const near = (G, r, x, y) => [...G.seen].some(k => Math.abs(k % G.W - r.tx0 - x) <= 2 && Math.abs(Math.floor(k / G.W) - r.ty0 - y) <= 1);
test('with every gift he has here and no puzzle worked out, none of the three prizes; with them worked out, all three', () => {
  LV.PHASE.all = true; const no = R.graph(3, ['breaker', 'dash', 'glide', 'unsolved']), rooms = no.rooms; for (const [k, [n, x, y]] of Object.entries(WHERE)){ assert.ok(R.reached(no.seen, rooms.find(r => r.name === n), no.W), `${n} itself is come to`); assert.ok(!near(no, rooms.find(r => r.name === n), x, y), `${k}: come to without it`); }
  const yes = R.graph(3, ['breaker', 'dash', 'glide']); for (const [k, [n, x, y]] of Object.entries(WHERE)){ assert.ok(yes.gates.includes(k), `${k} is come to`); assert.ok(near(yes, rooms.find(r => r.name === n), x, y), `${k}: its prize`); }
});

// ---- the tallest rod
const rd = only('skyrod', 'skylock'), rods = E => E.list.filter(e => e.type === 'skyrod').sort((a, b) => a.mk.n - b.mk.n), bend = e => { e.hits = D.blows - 1; e.d.guard(e); };
const strikes = (E, P, secs, prog = () => {}) => { const S = one(E, 'skylock'), hits = []; let last = 0; const G = play(E, P, (t, I) => { prog(t, I); if (S.live > last) hits.push(S.last); last = S.live || 0; }, { secs, only: rd }); return { hits, ...G }; };
test('the lightning comes down on the tallest every time, says so first, and the locker stays shut', () => {
  const E = start(), r = room(D.room), P = man(r, 10, D.floor), S = strikes(E, P, 24); assert.ok(S.hits.length >= 5); assert.ok(S.hits.every(n => n === 2), S.hits.join()); assert.ok(!open(gate('rods')));
  const says = S.log.filter(e => e.type === 'skyrod'); says.forEach((e, k) => { if (e.what === 'bolt') assert.ok(says[k - 1].what === 'warn' && e.t - says[k - 1].t > 0.7, 'a warning first'); }); assert.equal(P.hp, 99, 'and he is not touched where he stands');
});
test('nor does it find the short one while he is off in the next rooms, and some of the rods are asleep', () => { for (const x of [-20, -12, -4]){ const E = start(), P = man(room(A.room), 40 + x, 2), S = strikes(E, P, 14); assert.ok(S.hits.every(n => n === 2), S.hits.join()); assert.ok(!open(gate('rods'))); } });
test('one blow or two leaves a rod standing; the third bends it over, and the next bolt goes to the tallest left', () => {
  const E = start(), r = room(D.room), P = man(r, 10, D.floor), Q = rods(E); for (let k = 0; k < 2; k++){ Q[2].d.guard(Q[2]); play(E, P, () => {}, { secs: 0.4, only: rd }); } assert.ok(!Q[2].bent); assert.deepEqual([...new Set(strikes(E, P, 8).hits)], [2]);
  Q[2].d.guard(Q[2]); play(E, P, () => {}, { secs: 0.4, only: rd }); assert.ok(Q[2].bent); assert.deepEqual([...new Set(strikes(E, P, 9).hits)], [1]); assert.ok(!open(gate('rods')), 'and not to the wire');
});
test('the two taller bent: it finds the short one, runs down the wire, and the locker is open', () => {
  const E = start(), r = room(D.room), P = man(r, 22, D.floor), Q = rods(E); bend(Q[2]); play(E, P, () => {}, { secs: 0.1, only: rd }); bend(Q[2]), bend(Q[1]); const S = play(E, P, () => {}, { secs: 9, only: rd, until: solved });
  assert.ok(solved(P, E, S.log)); const b = S.log.filter(e => e.type === 'skyrod' && e.what === 'bolt'); assert.equal(b.length, 1); assert.ok(S.log.find(e => e.type === 'solved').t - b[0].t > 0.3, 'along the wire, seen'); for (let k = 0; k < D.dh; k++) assert.ok(open(gate('rods'), k));
});
test('the short one bent as well, or first: nothing opens, and after a rest all three stand again', () => {
  let E = start(), r = room(D.room), P = man(r, 10, D.floor), Q = rods(E); bend(Q[0]); let S = strikes(E, P, 9); assert.deepEqual([...new Set(S.hits)], [2]); bend(Q[1]); bend(Q[2]); play(E, P, () => {}, { secs: 0.3, only: rd }); S = strikes(E, P, 9); assert.equal(S.hits.length, 0, 'none is standing'); assert.ok(!open(gate('rods')));
  E = start(); Q = rods(E); play(E, P, () => {}, { secs: 0.1, only: rd }); assert.ok(Q.every(q => !q.bent)); bend(Q[2]); bend(Q[1]); play(E, P, () => {}, { secs: 9, only: rd, until: solved }); assert.ok(open(gate('rods')));
});
test('by the rod as it is struck he is hurt; a step away he is not', () => { for (const [x, hurt] of [[25.4, true], [27.4, false], [23.6, false]]){ const E = start(), r = room(D.room), P = man(r, x, D.floor); play(E, P, () => {}, { secs: 6, only: rd }); assert.equal(P.hp < 99, hurt, `at ${x}`); } });
test('in every shape he walks the deck past the rods, into the locker and out; and each rod stands on the boards, as high as he is', () => {
  for (const w of SHAPES){ const E = start(), r = room(D.room), P = man(r, 27, D.floor); P.weapon = w; LV.RULE.gates.add('rods'); play(E, P, (t, I) => { dress(P); walk(I, P, at(r, 2, 0).x); }, { secs: 8, only: rd, until: () => where(r, P)[0] < 3 }); assert.ok(where(r, P)[0] < 3.2, `${w}: in (${where(r, P).map(v => v.toFixed(1))})`);
    play(E, P, (t, I) => { dress(P); walk(I, P, at(r, 12, 0).x); }, { secs: 5, only: rd, until: () => where(r, P)[0] > 11 }); assert.ok(where(r, P)[0] > 10.8, `${w}: and out`); undress(); }
  for (const e of rods(start())) assert.ok(e.d.h >= 2 && e.y === e.home.y, 'on the deck, as high as he is');
});
test('when the Thunderhead has fallen there is no more lightning, and the locker\'s latch has let go', () => { const E = start(), P = man(room(D.room), 10, D.floor); LV.RULE.fallen = true; assert.equal(strikes(E, P, 9).hits.length, 0); assert.ok(open(gate('rods'))); LV.RULE.fallen = false; assert.ok(!open(gate('rods'))); });

// ---- stopping an arm
const am = only('livearm', 'lever'), arm = E => one(E, 'livearm'), lever = (E, r) => one(E, 'lever', e => e.x > r.x0 && e.x < r.x1 && e.y > r.y0 && e.y < r.y1), plate = () => LV.LEVEL.movers.find(m => m.key === 'arm');
const sw = (log, n) => { for (; n.k < log.length; n.k++) if (log[n.k].type === 'switch') LV.RULE.sw = LV.RULE.sw ? 0 : 1; };
test('while it has the current it swings, over and back, and there is nothing to stand on; thrown, it is where it was, and stays', () => {
  const E = start(), r = room(A.room), P = man(r, 8, A.pier), a = arm(E), L = lever(E, r), n = { k: 0 }; assert.ok(L, 'its lever is in the room with it'); let lo = 99, hi = -99; play(E, P, () => {}, { secs: 0.1, only: am });
  play(E, P, () => { lo = Math.min(lo, a.px / T - r.tx0); hi = Math.max(hi, a.px / T - r.tx0); assert.ok(LV.moverAt(plate(), 0)[1] < 0); }, { secs: 8, only: am }); assert.ok(lo < 19.5 && hi > A.end - 0.1, `${lo.toFixed(1)} to ${hi.toFixed(1)}`);
  for (const wait of [0.6, 1.7, 2.9]){ play(E, P, () => {}, { secs: wait, only: am, until: (q, w, l) => { sw(l, n); return false; } }); L.d.guard(L); n.k = 0; const G = play(E, P, () => {}, { secs: 0.1, only: am, until: (q, w, l) => { sw(l, n); return false; } }); assert.equal(LV.RULE.sw, 1); assert.ok(G.log.some(e => e.what === 'stop')); const was = a.px;
    play(E, P, () => {}, { secs: 5, only: am }); assert.equal(a.px, was); assert.equal(plate().y.toFixed(3), a.py.toFixed(3), 'and holds him up'); L.d.guard(L); n.k = 0; play(E, P, () => {}, { secs: 0.6, only: am, until: (q, w, l) => { sw(l, n); return false; } }); assert.notEqual(a.px, was); n.k = 0; }
});
test('the current in it throws him off', () => { const E = start(), r = room(A.room), a = arm(E), P = man(r, 7, A.pier); play(E, P, () => {}, { secs: 1, only: am }); P.x = a.px; P.y = a.py; P.grounded = false; play(E, P, () => {}, { secs: 0.3, only: am }); assert.ok(P.hp < 99 && !P.ride); });
// thrown when its plate has come at least so far of the way out (1: all of it); then off the pier's end, and up from the plate
const cross = (w, from) => { const E = start(), r = room(A.room), P = man(r, A.lever - 0.8, A.pier), a = arm(E), L = lever(E, r), n = { k: 0 }; P.weapon = w; let j = -9, k = 0, thrown = 0, up = 0, best = 0;
  const G = play(E, P, (t, I) => { dress(P); const [x, y] = where(r, P), out = Math.sin(a.ph == null ? -1.57 : a.ph), px = a.px / T - r.tx0; best = Math.max(best, P.grounded ? y : 0);
    if (!thrown){ if (t > 1 && out >= from && Math.cos(a.ph) > -0.2){ L.d.guard(L); thrown = t; } return; } if (LV.RULE.sw === 0 || t - thrown < 0.3) return;
    if (!up && P.ride && Math.abs(P.vx) < 0.5){ up = t; j = -9; } if (up){ I.hold('left', false); if (P.grounded && t - up > 0.2 && j < up){ I.tap('jump'); j = t; k = 0; } if (j >= up && !k && t - j > 0.32 && w !== 'spear'){ I.tap('jump'); k = 1; } I.hold('jump', j >= up && t - j < 0.9); I.hold('right', j >= up && t - j > 0.12); return; }
    I.hold('right', x < px - 0.4); I.hold('left', x > px + 0.6); if (P.grounded && !P.ride && x > A.edge + 0.9 && j < 0){ I.tap('jump'); j = t; k = 0; } if (j > 0){ if (!k && (t - j > 0.42 || P.vy < 0)){ k = 1; if (w !== 'spear' && w !== 'hammer') I.tap('jump'); } if (k && !P.glide && !P.grounded && P.vy < 0 && x < px - 1.5) I.tap('jump'); I.hold('jump', !k || (k && x < px - 1.2)); } },
  { secs: 22, only: am, until: (q, e, l) => { sw(l, n); return solved(q, e, l); } }); undress(); return { E, P, G, r, a, best }; };
test('thrown as the plate comes to the far pier, in every shape but the block: across to it, up from it, and it is left there for him', () => {
  for (const w of LEAPERS){ const { E, P, G, r, a } = cross(w, 0.9); assert.ok(solved(P, E, G.log), `${w}: up (${where(r, P).map(v => v.toFixed(1))}, plate ${(a.px / T - r.tx0).toFixed(1)})`); assert.ok(P.hp === 99, `${w}: unhurt`);
    LV.RULE.sw = 0; play(E, P, () => {}, { secs: 4, only: am }); const m = plate(); assert.ok(Math.abs(m.x - m.cx) < 1e-6 && Math.abs(a.px - m.cx) < 0.05 && Math.abs(a.py - m.cy) < 0.05, 'at the end of its swing, whatever the lever does after'); }
});
test('thrown while it is on its way down, or at the near side, the pier is still out of reach; and he can throw it again', () => { for (const w of LEAPERS) for (const from of [-0.95, -0.3]){ const { P, G, best, E } = cross(w, from); assert.ok(!solved(P, E, G.log) && best < A.floor - 1, `${w} at ${from}: row ${best.toFixed(1)}`); } });
test('without the plate no shape of his gets up the far pier: not off the near pier by leap, dash and wind, nor up its face from the drop', () => {
  for (const w of SHAPES){ let best = 0; for (const [x0, y0] of [[13, A.pier], [10, A.pier], [26, 1], [29.6, 1]]) for (const d2 of [0.2, 0.3, 0.4, 0.5, 0.6]) for (const d3 of [0.25, 0.4, 0.6, 9]) for (const dash of [0.2, 0.5, 0.8, 1.1, 9]){ start(); const r = room(A.room), P = man(r, x0, y0); P.weapon = w; let j = -9, k = 0;
    play({ list: [] }, P, (t, I) => { dress(P); const [x, y] = where(r, P); if (P.grounded) best = Math.max(best, y); if (j < 0 && P.grounded && t > 0.1 && x > (x0 < 15 ? A.edge + 0.9 : 0)){ I.tap('jump'); j = t; } if (j > 0 && !k && t - j > d2){ I.tap('jump'); k = 1; } if (j > 0 && Math.abs(t - j - d2 - d3) < 0.009) I.tap('jump'); if (j > 0 && Math.abs(t - j - dash) < 0.009) I.tap('roll'); if (k && P.vy < -0.5 && !P.glide && !P.grounded) I.tap('jump'); I.hold('jump', j > 0 && t - j < 2.5); I.hold('right', true); }, { secs: 3.4 }); }
    assert.ok(best < A.floor - 1, `${w}: row ${best.toFixed(1)}`); undress(); }
});
test('from the drop he can get out on the near side, in every shape', () => { for (const w of SHAPES){ const E = start(), r = room(A.room), P = man(r, 20, 1); P.weapon = w; let j = -9; play(E, P, (t, I) => { dress(P); I.hold('left', true); if (P.grounded && t - j > 0.6 && where(r, P)[0] < 17.4){ I.tap('jump'); j = t; } I.hold('jump', t - j < 0.5); }, { secs: 8, only: () => false, until: () => where(r, P)[1] >= A.pier && P.grounded }); assert.ok(where(r, P)[1] >= A.pier, `${w}: ${where(r, P).map(v => v.toFixed(1))}`); undress(); } });
test('when the Jar is broken it is left over the far pier; and when he comes to the room with the current already gone from it, it waits on the near side', () => {
  let E = start(), P = man(room(A.room), 7, A.pier); LV.RULE.still = true; play(E, P, () => {}, { secs: 1, only: am }); let m = plate(); assert.ok(Math.abs(m.y - m.cy) < 1e-6 && Math.abs(arm(E).px - m.cx) < 0.05); LV.RULE.still = false;
  E = start(); LV.RULE.sw = 1; play(E, P, () => {}, { secs: 1, only: am }); assert.ok(arm(E).px / T - room(A.room).tx0 < 19.5); LV.RULE.sw = 0;
});

// ---- the weight that falls while he waits. How long he has stood is reckoned as main.js does it
const hushed = (P, I) => { const s = P.grounded && Math.abs(P.vx) < 0.6 && !(P.dashT > 0) && !IN.held.left && !IN.held.right; LV.RULE.hush = s ? LV.RULE.hush + 1 / 60 : 0; };
const wt = only('sinkweight');
test('it sinks, and the gate rises, only while he is still; it holds while he moves; and it does not go back', () => {
  const E = start(), r = room(W.room), P = man(r, 33, 2), q = one(E, 'sinkweight'), g = gate('weight'); let dir = 1, was = 0;
  play(E, P, (t, I) => { hushed(P, I); if (where(r, P)[0] > 35) dir = -1; if (where(r, P)[0] < 31) dir = 1; I.hold('right', dir > 0); I.hold('left', dir < 0); }, { secs: 8, only: wt }); assert.equal(q.up, 0, 'never, for one who does not stop'); assert.ok(!open(g));
  for (let k = 0; k < 3; k++){ play(E, P, (t, I) => hushed(P, I), { secs: 2, only: wt }); assert.ok(q.up > was + 0.8, `${q.up}`); was = q.up; play(E, P, (t, I) => { hushed(P, I); I.hold(k % 2 ? 'left' : 'right', true); }, { secs: 0.7, only: wt }); assert.ok(q.up - was < 0.1); was = q.up; } assert.ok(open(g, 2) && !open(g, 5), 'part of the way');
  play(E, P, (t, I) => hushed(P, I), { secs: 9, only: wt }); assert.ok(open(g, 5)); play(E, P, (t, I) => { hushed(P, I); I.hold('right', t < 0.4); }, { secs: 6, only: wt }); assert.ok(open(g, 5), 'and there it stays');
});
test('from the next room over it does nothing; and it is shut again after a rest, unless he was in', () => { const E = start(), r = room(W.room), P = man(r, 60, 2); play(E, P, (t, I) => hushed(P, I), { secs: 5, only: wt }); assert.equal(one(E, 'sinkweight').up, 0); const F = start(); play(F, man(r, 60, 2), () => {}, { secs: 0.1, only: wt }); assert.ok(!open(gate('weight'))); });
test('the Hush come while he waits, sooner than it is open: one stand is not enough', () => {
  const E = start(), r = room(W.room), P = man(r, 33, 2), q = one(E, 'sinkweight'); let t1 = 0; play(E, P, (t, I) => { hushed(P, I); if (!t1 && P.hp < 99) t1 = t; }, { secs: 12, only: only('hush', 'sinkweight') }); assert.ok(t1 > 0.5 && t1 < 6, `they are on him at ${t1.toFixed(1)}`);
});
test('in every shape but the block: up the stone to the sill, a wait, and in under the gate; and out again', () => {
  for (const w of LEAPERS){ const E = start(), r = room(W.room), P = man(r, 38, 4), q = one(E, 'sinkweight'), g = gate('weight'); P.weapon = w; let j = -9, k = 0;
    const G = play(E, P, (t, I) => { dress(P); hushed(P, I); const [x, y] = where(r, P); if (P.grounded && y > 11.9){ const need = Math.ceil(P.h / T - 0.01); I.hold('left', x > 31.6 || q.up >= need); return; } if (y < 5.9 && P.grounded && j < 0){ I.hold('right', true); if (t > 0.2){ I.tap('jump'); j = t; } I.hold('jump', true); return; } if (y < 6.1 && P.grounded && t - j > 0.4){ if (x > 40){ I.hold('left', true); return; } if (x < 39.1){ I.hold('right', true); return; } if (P.vx < 0.8){ I.tap('jump'); j = t; k = 1; } } if (k === 1 && t - j > 0.3 && w !== 'spear'){ I.tap('jump'); k = 2; } I.hold('jump', t - j < 0.8); I.hold('right', !k && x < 39.5); I.hold('left', k > 0 && t - j > 0.05); }, { secs: 24, only: wt, until: solved });
    assert.ok(solved(P, E, G.log), `${w}: in (${where(r, P).map(v => v.toFixed(1))}, gate ${q.up.toFixed(1)})`); assert.ok(open(g, 5)); play(E, P, (t, I) => { dress(P); I.hold('right', true); }, { secs: 3, only: wt, until: () => where(r, P)[0] > 31 }); assert.ok(where(r, P)[0] > 30.5, `${w}: out`); undress(); }
});
test('the way through the still is as it was: over the stone and under the sill, in every shape', () => {
  for (const w of SHAPES) for (const [x0, x1] of [[48, 31], [31, 48]]){ const E = start(), r = room(W.room), P = man(r, x0, 2); P.weapon = w; let j = -9; play(E, P, (t, I) => { dress(P); walk(I, P, at(r, x1, 0).x); if (P.grounded && t - j > 0.7 && Math.abs(P.vx) < 0.6 && t > 0.3){ I.tap('jump'); j = t; } I.hold('jump', t - j < 0.4); }, { secs: 10, only: () => false, until: () => Math.abs(where(r, P)[0] - x1) < 0.5 }); assert.ok(Math.abs(where(r, P)[0] - x1) < 0.6, `${w} from ${x0}: ${where(r, P).map(v => v.toFixed(1))}`); undress(); }
});
