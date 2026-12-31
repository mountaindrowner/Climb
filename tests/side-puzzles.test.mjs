// The puzzles (phase 22, docs/phase22-sheet.md): one in each section. Each is held to the same three things. Its prize
// cannot be come to without working it out, and can with it (the reach model). It is played, by its own rule, with the
// real motor and the real creatures. And nothing in it is lost or shut on him: wrong, it can be done again; done, his save
// keeps it. Build 147: the Roots' (the delver's crust), the Drowned Galleries' (the float), the Ossuary's (counted).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, play, dress, undress, LV, M } from './helpers/creatures.mjs';
const PZ = await import('../src/side/regions/rootspuzzles.js');
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; return P; };
const walk = (I, P, x) => { I.hold('left', P.x > x + 0.1); I.hold('right', P.x < x - 0.1); };
const solved = (P, E, log) => log.some(e => e.type === 'solved'), where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0];
const mark = (type, key) => LV.LEVEL.marks.find(m => m.type === type && m.key === key), gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = g => LV.tileAt(g.x, g.y) === LV.EMPTY;

// ---- all three
test('three puzzles in the Roots: each a gate with a key of its own, what opens it, and a chest of shards behind it', () => {
  start(0); const kinds = { crust: 'crust', float: 'catch', counted: 'teller' };
  for (const k of PZ.KEYS){ const g = gate(k); assert.ok(g && g.puzzle, k); assert.ok(mark(kinds[k], k), `${k} has what opens it`); assert.ok(!open(g), `${k} is shut as he finds it`); }
  for (const [n, x, y] of [['tunnel', PZ.CRUST.hollow[0] + 2, PZ.CRUST.hollow[1]], ['drownedhall', PZ.FLOAT.x + 2, PZ.FLOAT.pit], ['sorting', PZ.BIER.chest, PZ.BIER.loft]]){ const r = room(n), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m, `the chest in ${n}`); assert.equal(m.holds, 'shards'); }
});
test('his save keeps each: solved, it is open when he comes again; and no other gate is touched', () => {
  start(0); for (const k of PZ.KEYS){ LV.setGates({ [k]: 1 }); for (const q of PZ.KEYS) assert.equal(open(gate(q)), q === k, `${k} solved, ${q}`); assert.ok(!open(gate('hall'))); } LV.setGates();
});

// ---- the delver's crust
test('the crust bears him: he stands on it as on rock, and sword, hammer and slam do nothing to it', () => {
  const E = start(0), r = room('tunnel'), P = man(r, PZ.CRUST.x + 2, PZ.CRUST.floor), C = E.list.find(e => e.type === 'crust');
  play(E, P, (t, I) => { if (Math.floor(t * 3) !== Math.floor((t - 1 / 60) * 3)) I.tap('attack'); I.hold('down', t > 2); if (t > 2 && Math.floor(t) !== Math.floor(t - 1 / 60)) I.tap('jump'); }, { secs: 5, only: e => e === C });
  assert.equal(where(r, P)[1], PZ.CRUST.floor); assert.ok(!open(gate('crust'))); assert.ok(C.d.harmless, 'no blow is asked of it');
  const g = gate('crust'); for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) assert.equal(LV.rawAt(x, y), LV.SLUICE, 'not cracked stone: his weight does not break it');
});
test('standing on it, the delver comes up under him, every time, and it goes; stepping off as it rears, he is not touched', () => {
  for (const off of [0.6, 1, 1.5, 2, 2.6, 3.2]){ const E = start(0), r = room('tunnel'), P = man(r, PZ.CRUST.x + off, PZ.CRUST.floor), W = E.list.find(e => e.type === 'burrower' && Math.abs(e.y - P.y) < 1); let left = false;
    const R = play(E, P, (t, I) => { if (W.st === 'rise' && W.tm > 0.1) left = true; if (left){ I.hold('left', off < 2); I.hold('right', off >= 2); } }, { secs: 9, until: solved });
    assert.ok(solved(P, E, R.log), `stood ${off} tiles in: it is broken`); assert.equal(P.hp, 99, 'not a scratch'); assert.ok(open(gate('crust'))); }
});
test('on the rock beside it the delver comes up and the crust is whole; and the old hole ends its run', () => {
  const E = start(0), r = room('tunnel'), P = man(r, 23, PZ.CRUST.floor); P.h = 1.4; const R = play(E, P, (t, I) => { I.hold('down', true); }, { secs: 6 });
  assert.ok(R.log.some(e => e.type === 'burst'), 'it came up'); assert.ok(!solved(P, E, R.log)); assert.ok(!open(gate('crust')));
  const W = E.list.find(e => e.type === 'burrower' && Math.abs(e.y - P.y) < 1); assert.ok(W.run[1] / T - r.tx0 < PZ.CRUST.old && W.run[1] / T - r.tx0 > PZ.CRUST.x + PZ.CRUST.w, 'as far as the hole, and past the crust');
});
test('and in the hollow he is let be, opens his chest, and climbs out', () => {
  const E = start(0), r = room('tunnel'); LV.RULE.gates.add('crust'); const P = man(r, PZ.CRUST.x + 2, PZ.CRUST.floor);
  play(E, P, () => {}, { secs: 2 }); assert.equal(where(r, P)[1], PZ.CRUST.hollow[1]); play(E, P, (t, I) => walk(I, P, at(r, PZ.CRUST.hollow[0] + 2, 0).x), { secs: 2 }); assert.ok(Math.abs(where(r, P)[0] - PZ.CRUST.hollow[0] - 2) < 1); assert.equal(P.hp, 99);
  let n = 0; play(E, P, (t, I) => { const x = where(r, P)[0], under = at(r, PZ.CRUST.x + 2.6, 0).x; if (P.y < at(r, 0, PZ.CRUST.floor).y - 0.1){ walk(I, P, P.grounded ? under : at(r, 30.5, 0).x); if (P.grounded && Math.abs(P.x - under) < 0.3 && !P.mantle){ I.tap('jump'); n = t; } if (Math.abs(t - n - 0.3) < 0.009) I.tap('jump'); I.hold('jump', !P.grounded); } else walk(I, P, at(r, 30, 0).x); }, { secs: 6, until: () => P.grounded && where(r, P)[1] >= PZ.CRUST.floor });
  assert.ok(where(r, P)[1] >= PZ.CRUST.floor, 'out of the hollow');
});

// ---- the float
const atBreath = b => { for (let t = 0; t < 40; t += 0.05){ if (Math.abs(LV.breath(t) - b) < 0.02) return t; } return 0; };
test('the lid goes up on the float with high water and comes down with it: down whenever the pit under it is dry', () => {
  start(0); const g = gate('float'), w = LV.LEVEL.waters.find(q => q.x0 === g.x * T && q.gain === 6); assert.ok(w, 'the pit\'s own water'); let dry = 0, up = 0;
  for (let t = 0; t < 39; t += 0.1){ LV.PHASE.t = t; const isDry = LV.waterTop(w) - w.y0 < 0.6; if (isDry){ dry += 0.1; assert.ok(!open(g), `dry and open at ${t.toFixed(1)}`); } if (open(g)) up += 0.1; }
  assert.ok(dry > 3 && up > 8, `dry ${dry.toFixed(1)} s, lifted ${up.toFixed(1)} s`);
});
test('at high water he floats up to the hook and strikes it; the float is held, the water goes, and he walks down into the pit', () => {
  const E = start(0), r = room('drownedhall'), P = man(r, 37.6, PZ.FLOAT.floor), quiet = e => e.type !== 'skimmer' && e.type !== 'lamprey';
  const R = play(E, P, (t, I) => { walk(I, P, at(r, 38.2, 0).x); }, { secs: 19, until: solved, only: quiet });
  // (whether a blow lands is main.js's to say: here the hook is struck when his blade is out within reach of it)
  const hook = E.list.find(e => e.type === 'catch'); assert.ok(Math.abs(P.x - hook.x) < 1.2 && hook.y < P.y + 2.4 && hook.y + hook.d.h > P.y, `it is within his reach: he is at ${where(r, P).map(v => v.toFixed(1))}`); assert.ok(P.swim);
  // (that a blow of his lands on it from there is seen in the running game)
  hook.d.guard(hook); const S = play(E, P, () => {}, { secs: 0.1, only: quiet }); assert.ok(solved(P, E, S.log)); const g = gate('float'); assert.ok(open(g));
  play(E, P, (t, I) => walk(I, P, at(r, PZ.FLOAT.x + 2, 0).x), { secs: 26, only: quiet, until: () => P.grounded && where(r, P)[1] <= PZ.FLOAT.pit + 0.1 });
  assert.ok(where(r, P)[1] <= PZ.FLOAT.pit + 0.1, `down in the pit: ${where(r, P)}`); assert.ok(open(g), 'at low water, and the lid is up');
});
test('struck when the float is not there, the hook holds nothing; and the lid is never shut on somebody in it', () => {
  const E = start(0), r = room('drownedhall'), hook = E.list.find(e => e.type === 'catch'), P = man(r, 30, PZ.FLOAT.floor); LV.PHASE.t = atBreath(0.4); hook.d.guard(hook);
  const R = play(E, P, () => {}, { secs: 0.2, only: e => e === hook }); assert.ok(R.log.some(e => e.type === 'missed') && !solved(P, E, R.log));
  const g = gate('float'), lid = E.list.find(e => e.type === 'gauge'), q = at(r, PZ.FLOAT.x + 2, PZ.FLOAT.floor - 3), Q = man(r, 0, 0); let shut = 0; LV.PHASE.t = 30.5;
  play(E, Q, t => { Q.x = q.x; Q.y = q.y; Q.vx = Q.vy = 0; if (t > 0.1 && !open(g)) shut++; }, { secs: 3, only: e => e === lid }); assert.ok(LV.breath() < PZ.FLOAT.lifts - 0.05, 'the water has gone under it'); assert.equal(shut, 0, 'it rests on him');
  play(E, Q, () => { Q.x = at(r, PZ.FLOAT.x - 5, 0).x; Q.y = at(r, 0, PZ.FLOAT.floor).y; Q.vy = 0; }, { secs: 0.3, only: e => e === lid }); assert.ok(!open(g), 'and is down once he is out of its way');
});

// ---- counted
test('the bier goes up with the sorted on it and comes down empty, round and round, and the hatch is shut behind it', () => {
  const E = start(0), r = room('sorting'), P = man(r, 36.5, 2), g = gate('counted'), B = LV.LEVEL.movers.find(m => m.key === 'bier'); let top = 0, openAt = [];
  const R = play(E, P, () => { top = Math.max(top, B.fy); if (LV.tileAt(g.x, g.y) === LV.EMPTY) openAt.push(B.fy); }, { secs: 24, only: e => e.type === 'teller' });
  assert.ok(R.log.filter(e => e.type === 'bier' && e.what === 'laid').length >= 2, 'he does not stop'); assert.equal(top, at(r, 0, PZ.BIER.loft).y); assert.ok(openAt.length && Math.min(...openAt) > at(r, 0, 6).y, 'open only as the bier comes to it'); assert.ok(!solved(P, E, R.log)); assert.equal(P.hp, 99, 'he fights nobody');
});
test('standing on it, he waits, and does not haul; crouched and still, he counts him and hauls him up', () => {
  const E = start(0), r = room('sorting'), P = man(r, 32.5, 2), te = e => e.type === 'teller', B = LV.LEVEL.movers.find(m => m.key === 'bier');
  play(E, P, () => {}, { secs: 8, only: te }); assert.equal(where(r, P)[1], 2, 'standing: not hauled');
  for (const off of [31.3, 32.5, 33.7]){ const E2 = start(0), P2 = man(r, off, 2), R = play(E2, P2, (t, I) => I.hold('down', true), { secs: 14, only: te, until: solved });
    assert.ok(solved(P2, E2, R.log), `lying at ${off}: up`); play(E2, P2, (t, I) => walk(I, P2, at(r, PZ.BIER.chest, 0).x), { secs: 3, only: te }); assert.ok(Math.abs(where(r, P2)[0] - PZ.BIER.chest) < 1 && where(r, P2)[1] === PZ.BIER.loft, `at the chest: ${where(r, P2)}`);
    play(E2, P2, (t, I) => walk(I, P2, at(r, 32.5, 0).x), { secs: 4, only: te }); assert.ok(where(r, P2)[1] <= 3, 'and down again through the hatch'); assert.equal(P2.hp, 99); }
});
test('if he stirs on the way up he is let go, not hurt, and may lie down again', () => {
  const E = start(0), r = room('sorting'), P = man(r, 32.5, 2), te = e => e.type === 'teller', tl = E.list.find(te); let high = 0;
  const R = play(E, P, (t, I) => { I.hold('down', P.y < at(r, 0, 7).y && !high); if (P.y >= at(r, 0, 7).y) high = 1; }, { secs: 14, only: te, until: (q, w, log) => log.some(e => e.what === 'thud') });
  assert.ok(high && R.log.some(e => e.what === 'drop') && R.log.some(e => e.what === 'thud')); assert.ok(!solved(P, E, R.log)); assert.equal(P.hp, 99);
  const S = play(E, P, (t, I) => { if (Math.abs(where(r, P)[0] - 32.5) > 1) walk(I, P, at(r, 32.5, 0).x); else I.hold('down', true); }, { secs: 18, only: te, until: solved }); assert.ok(solved(P, E, S.log), 'the second time');
});
test('he cannot leap up through the hatch after the bones: it is only open as the bier fills it, and he is seen', () => {
  const E = start(0), r = room('sorting'), P = man(r, 28, 4), te = e => e.type === 'teller'; let n = -9, best = 0;
  play(E, P, (t, I) => { const x = where(r, P)[0]; if (P.grounded && where(r, P)[1] >= 4 && t - n > 0.5){ I.tap('jump'); n = t; } if (Math.abs(t - n - 0.3) < 0.009) I.tap('jump'); walk(I, P, P.grounded && where(r, P)[1] < 4 ? at(r, 28.5, 0).x : at(r, 32.5, 0).x); I.hold('jump', !P.grounded || t - n < 0.2); best = Math.max(best, where(r, P)[1]); }, { secs: 40, only: te });
  assert.ok(best < PZ.BIER.loft, `the highest he got was row ${best.toFixed(1)}`);
});

// ---- whatever he is carrying (build 145: each weapon is a shape of its own, and the spear's is over six tiles tall)
test('in every weapon\'s shape he gets out of the hollow and out of the pit, and is counted', async () => {
  const B = await import('../src/side/hero/bodies.js'); const up = (P, r, jumpAt, x, floor) => { let n = -9; return (t, I) => { dress(P); const X = P.x / T - r.tx0, Y = P.y / T - r.ty0; walk(I, P, at(r, P.grounded && Y < floor - 0.1 ? jumpAt : x, 0).x);
    if (P.grounded && Y < floor - 0.1 && Math.abs(X - jumpAt) < 0.6 && !P.mantle){ I.tap('jump'); n = t; } if (Math.abs(t - n - 0.3) < 0.009) I.tap('jump'); I.hold('jump', !P.grounded); }; };
  for (const w of ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks']){
    let E = start(0), r = room('tunnel'); LV.RULE.gates.add('crust'); let P = man(r, 27, PZ.CRUST.hollow[1]); P.weapon = w; play(E, P, up(P, r, 27.6, 30.2, PZ.CRUST.floor), { secs: 8, only: e => e.type === 'crust', until: () => P.grounded && where(r, P)[1] >= PZ.CRUST.floor });
    assert.ok(where(r, P)[1] >= PZ.CRUST.floor, `${w}: out of the hollow (${where(r, P).map(v => v.toFixed(1))})`);
    E = start(0); r = room('drownedhall'); LV.RULE.gates.add('float'); P = man(r, PZ.FLOAT.x + 2, PZ.FLOAT.pit); P.weapon = w; play(E, P, up(P, r, PZ.FLOAT.x + 2.5, PZ.FLOAT.x + 6, PZ.FLOAT.floor), { secs: 3.8, only: e => e.type === 'gauge', until: () => P.grounded && where(r, P)[1] >= PZ.FLOAT.floor });
    assert.ok(where(r, P)[1] >= PZ.FLOAT.floor, `${w}: out of the pit`);
    E = start(0); r = room('sorting'); P = man(r, 32.5, PZ.BIER.floor); P.weapon = w; const R = play(E, P, (t, I) => { dress(P); I.hold('down', true); }, { secs: 14, only: e => e.type === 'teller', until: solved }); assert.ok(solved(P, E, R.log), `${w}: counted`); undress(); }
});
test('with the crust gone the way up to the Warden is still a way: over the hole from either side, in every shape, at more than one timing', async () => {
  const B = await import('../src/side/hero/bodies.js'), E = start(0), r = room('tunnel'); LV.RULE.gates.add('crust');
  for (const w of ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks']) for (const [name, x0, d, runs, over] of [['up', 30.2, -1, [0, 0.08, 0.15], x => x < PZ.CRUST.x + 0.4], ['down', 21.5, 1, [0.1, 0.2, 0.3], x => x > PZ.CRUST.x + PZ.CRUST.w - 0.4]]){ let n = 0;
    for (const run of runs) for (const dj of [0.2, 0.3, 0.4, 0.5]){ const P = man(r, x0, PZ.CRUST.floor); P.weapon = w; let ok = false;
      play(E, P, (t, I) => { dress(P); I.hold(d < 0 ? 'left' : 'right', true); if (Math.abs(t - run) < 0.009 || Math.abs(t - run - dj) < 0.009) I.tap('jump'); I.hold('jump', t > run && t < run + dj + 0.5); }, { secs: 2.6, only: () => false, until: () => { const [x, y] = where(r, P); return ok = P.grounded && y >= PZ.CRUST.floor && over(x); } }); if (ok) n++; }
    assert.ok(n >= 3, `${w}, going ${name}: ${n} of 12`); undress(); }
});
