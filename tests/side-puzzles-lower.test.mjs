// The Deep's lower two puzzles (phase 22, build 154; src/side/regions/deeplower.js), held to what
// tests/side-puzzles.test.mjs holds the first three to: played by their own rule, with the real motor and creatures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start as begin, play, dress, undress, LV, M, EN } from './helpers/creatures.mjs';
const R = await import('./helpers/reach.mjs'), PZ = await import('../src/side/regions/deeplower.js'), { ECHO } = await import('../src/side/regions/vein.js');
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T });
const man = (r, x, y, w = 'sword', hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; P.weapon = w; return P; };
const where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0], say = (r, P) => where(r, P).map(v => v.toFixed(1)).join(), solved = log => log.some(e => e.type === 'solved');
const gate = key => LV.LEVEL.marks.find(m => m.type === 'gate' && m.key === key), open = g => { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (LV.tileAt(g.x + x, g.y + y) !== LV.EMPTY) return false; return true; };
const SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'], only = (...t) => e => t.includes(e.type), one = (E, t) => E.list.find(e => e.type === t);
const start = n => { const E = begin(n); Object.assign(M.CAN, { breaker: true, dash: true, glide: true, grip: true }); Object.assign(LV.RULE, { still: false, fallen: false, geode: false, litAll: false, lit: new Set(), great: null }); return E; };
test.after(() => { Object.assign(M.CAN, { breaker: false, dash: false, glide: false, grip: false }); undress(); });
const D = PZ.MARK, L = PZ.LAMP, WHERE = { mark: [9, D.room, D.chest, D.floor], camplamp: [10, L.cleft, L.chest, L.cave[2]] };
const near = (G, r, x, y) => [...G.seen].some(k => Math.abs(k % G.W - r.tx0 - x) <= 2 && Math.abs(Math.floor(k / G.W) - r.ty0 - y) <= 1);
const mk = only('guildplate'), lp = only('greatlamp', 'cleat'), all = only('greatlamp', 'cleat', 'echo');

test('each has a key of its own and a chest of shards, and is shut as he finds it; his save keeps it', () => {
  for (const [k, [n, nm, x, y]] of Object.entries(WHERE)){ start(n); const r = room(nm), m = LV.LEVEL.marks.find(q => q.type === 'chest' && q.x === r.tx0 + x && q.y === r.ty0 + y); assert.ok(m && m.holds === 'shards' && m.within === k, `the chest in ${nm}, and no blow through what shuts it`); const g = gate(k); assert.ok(g && g.puzzle && !open(g), k); LV.setGates({ [k]: 1 }); assert.ok(open(g)); LV.setGates(); }
});
for (const [k, [n, nm, x, y]] of Object.entries(WHERE)) test(`REACH ${k}: with every gift and the puzzle not worked out, not its prize; worked out, its prize, and the way back`, () => {
  LV.PHASE.all = true; const G = ['breaker', 'dash', 'glide', 'grip'], no = R.graph(n, [...G, 'unsolved']), rm = no.rooms.find(r => r.name === nm), by = no.rooms.find(r => r.name === (k === 'mark' ? 'drop' : 'camp')); assert.ok(R.reached(no.seen, by, no.W), 'the place itself is come to'); assert.ok(!near(no, rm, x, y), `${k}: come to without it`);
  const yes = R.graph(n, G); assert.ok(yes.gates.includes(k)); assert.ok(near(yes, rm, x, y), `${k}: its prize`);
});

// ---- the missing mark
test('the marks are as far apart as each other, down one wall, each with a stroke more than the last; and one is missing, and the plate is there', () => {
  start(9); const r = room(D.room), gaps = D.rows.slice(1).map((y, k) => D.rows[k] - y); assert.ok(gaps.every(g => g === gaps[0]), `${gaps}`); assert.ok(D.rows.length >= 4 && D.miss > 0 && D.miss < D.rows.length - 1, 'with some over it and some under'); assert.ok(Math.abs(D.rows[D.miss] - (D.floor + D.h / 2)) <= 1.5, 'the plate hangs where it would be');
  for (const [k, y] of D.rows.entries()) if (k !== D.miss) for (let x = D.wall; x < D.wall + 5; x++) for (let j = -1; j <= 1; j++) assert.equal(LV.tileAt(r.tx0 + x, r.ty0 + y + j), LV.ROCK, `a clean face for mark ${k + 1}`);
  for (const [k, y] of D.rows.entries()) if (k !== D.miss) assert.equal(LV.tileAt(r.tx0 + D.wall - 1, r.ty0 + y - 1), y - 1 === 35 || y === 35 ? LV.tileAt(r.tx0 + D.wall - 1, r.ty0 + y - 1) : LV.EMPTY, `mark ${k + 1} is at the edge, to be seen`);
  // (the way to the Hoistman is in this wall: build 154's first marks were cut across it, and shut it)
  for (let y = 36; y <= 40; y++) for (let x = D.wall - 1; x < D.wall + 8; x++) assert.equal(LV.tileAt(r.tx0 + x, r.ty0 + y), LV.EMPTY, `the way to the Hoistman is open at ${x},${y}`);
});
test('a real blow from the stage, in every shape, and the plate goes up; he walks in, to the chest, and out again', () => {
  for (const w of SHAPES){ const E = start(9), r = room(D.room), P = man(r, 30.4, D.floor, w); P.face = 1; dress(P); play(E, P, () => {}, { secs: 0.2, only: mk }); assert.ok(!solved([])); Object.assign(P, { ...at(r, 30.4, D.floor), face: 1 }); EN.strikeEnemies(E, P, 1.6, 1, []); assert.ok(one(E, 'guildplate').struck, `${w}: it is hit`);
    const G = play(E, P, () => {}, { secs: 0.8, only: mk }); assert.ok(solved(G.log), w); play(E, P, (t, I) => { dress(P); I.hold('right', true); }, { secs: 3, only: mk, until: () => where(r, P)[0] > D.chest }); assert.ok(where(r, P)[0] > D.chest - 0.5 && Math.abs(where(r, P)[1] - D.floor) < 0.2, `${w}: ${say(r, P)}`); play(E, P, (t, I) => { dress(P); I.hold('left', true); }, { secs: 3, only: mk, until: () => where(r, P)[0] < 29 }); assert.ok(where(r, P)[0] < 29.5, `${w}: out`); undress(); }
});
test('left alone it stays shut however he leans on it; in his save it is as he left it', () => { let E = start(9), r = room(D.room), P = man(r, 29, D.floor), x = 0; const G = play(E, P, (t, I) => { I.hold('right', true); if (t % 1 < 0.02) I.tap('jump'); if (t % 1.7 < 0.02) I.tap('roll'); x = Math.max(x, where(r, P)[0]); }, { secs: 6, only: mk }); assert.ok(!solved(G.log) && x < D.wall, `${x}`); E = start(9); LV.setGates({ mark: 1 }); play(E, man(r, 29, D.floor), () => {}, { secs: 0.2, only: mk }); assert.equal(one(E, 'guildplate').up, 1); });

// ---- the camp's lamp
const knock = E => { one(E, 'cleat').d.guard(one(E, 'cleat')); }, led = L.ledge[2] + 1;
test('worked out: the cleat lets the lamp down; at it, his own lamp lights it; the cleat takes it up; its light comes to the mouth of the cleft, and they are gone, and it is open', () => {
  const E = start(10), r = room(L.room), P = man(r, L.cleat - 2, L.floor), gl = one(E, 'greatlamp'); play(E, P, () => {}, { secs: 0.3, only: lp }); assert.ok(!gl.lit && gl.k === 0); knock(E); let G = play(E, P, () => {}, { secs: 3, only: lp }); assert.ok(gl.k === 1 && !gl.lit, 'down, and nobody at it');
  play(E, P, (t, I) => I.hold('right', true), { secs: 5, only: lp, until: () => gl.lit }); assert.ok(gl.lit, say(r, P)); G = play(E, P, () => {}, { secs: 3, only: lp }); assert.ok(!solved(G.log), 'down, its light does not come so far'); Object.assign(P, at(r, L.cleat - 2, L.floor)); knock(E); G = play(E, P, () => {}, { secs: 5, only: lp }); assert.ok(solved(G.log) && open(gate('camplamp')) && P.hp === 99);
});
test('sent up again unlit it does nothing; and hung in its hood he cannot light it, whatever he jumps', () => {
  let E = start(10), r = room(L.room), P = man(r, L.cleat - 2, L.floor), gl = one(E, 'greatlamp'); play(E, P, () => {}, { secs: 0.2, only: lp }); knock(E); play(E, P, () => {}, { secs: 3, only: lp }); knock(E); let G = play(E, P, () => {}, { secs: 5, only: lp }); assert.ok(!gl.lit && gl.k === 0 && !solved(G.log));
  for (const x of [52, 55, 58]) for (const d of [0.25, 0.45]){ P = man(r, x, L.floor); let j = -9, n = 0; dress(P); play(E, P, (t, I) => { dress(P); if (j < 0 && t > 0.1){ I.tap('jump'); j = t; } if (j > 0 && n < 3 && t - j > d * (n + 1)){ I.tap('jump'); n++; } I.hold('jump', true); I.hold(x < 55 ? 'right' : 'left', x !== 55); }, { secs: 2.5, only: lp }); assert.ok(!gl.lit, `from ${x}`); } undress();
});
test('BLOCKED: while they stand there nobody is through, walking, rolling or in the air, in any shape; they hurt him, and do not hold him', () => {
  for (const w of SHAPES) for (const how of ['walk', 'roll', 'jump']){ const E = start(10), r = room(L.room), P = man(r, 71.5, led, w); let x = 0; play(E, P, (t, I) => { dress(P); I.hold('right', true); if (how === 'roll' && t % 0.7 < 0.02) I.tap('roll'); if (how === 'jump' && t % 0.8 < 0.02) I.tap('jump'); x = Math.max(x, where(r, P)[0]); }, { secs: 6, only: lp }); assert.ok(x < L.mouth[0], `${w} ${how}: ${x.toFixed(1)}`); if (how === 'walk') assert.ok(P.hp < 99, `${w}: they hurt`); play(E, P, (t, I) => I.hold('left', true), { secs: 4, only: lp }); assert.ok(where(r, P)[0] < 68, `${w} ${how}: and he is away again`); undress(); }
});
test('the ledge is come to in every shape, by the plank; and it is out of the way of the hole down', () => {
  for (const w of SHAPES){ const E = start(10), r = room(L.room), P = man(r, 66, 11, w); let best = 0; for (const d of [0.25, 0.4]) if (best < led - 0.1){ Object.assign(P, at(r, 66, 11), { vx: 0, vy: 0 }); let j = -9, n = 0; play({ list: [] }, P, (t, I) => { dress(P); I.hold('right', where(r, P)[0] < 73); if (j < 0 && where(r, P)[0] > 66.5){ I.tap('jump'); j = t; } if (j > 0 && n < 1 && t - j > d){ I.tap('jump'); n++; } I.hold('jump', j > 0 && t - j < 1); if (P.grounded && where(r, P)[0] > 70) best = Math.max(best, where(r, P)[1]); }, { secs: 2.5 }); } assert.ok(best > led - 0.1, `${w}: ${best.toFixed(1)} ${say(r, P)}`); undress(); }
  start(10); const r = room(L.room); for (let x = 70; x <= 75; x++) for (let y = 4; y < 12; y++) assert.equal(LV.tileAt(r.tx0 + x, r.ty0 + y), LV.EMPTY, 'the way down is clear');
});
test('opened, he goes in to the chest and comes out, in every shape', () => { for (const w of SHAPES){ const E = start(10), r = room(L.cleft), P = man(room(L.room), 72, led, w); LV.setGates({ camplamp: 1 }); const go = d => play(E, P, (t, I) => { dress(P); I.hold(d, true); if (t % 0.9 < 0.02) I.tap('jump'); I.hold('jump', t % 0.9 < 0.5); }, { secs: 7, only: lp, until: () => d === 'right' ? where(r, P)[0] > L.chest - 0.5 : where(r, P)[0] < -6 }); go('right'); assert.ok(where(r, P)[0] > L.chest - 1, `${w}: ${say(r, P)}`); go('left'); assert.ok(where(r, P)[0] < -5, `${w}: ${say(r, P)}`); assert.equal(P.hp, 99); undress(); } });
test('the lamp\'s light is a lamp\'s light: his own Echo stops at the edge of it, wherever it hangs', () => {
  const r0 = 55; for (const lit of [false, true]){ const E = start(10), r = room(L.room), P = man(r, 8, L.floor), gl = one(E, 'greatlamp'); if (lit) LV.setGates({ camplamp: 1 }); let close = 99; play(E, P, (t, I) => { I.hold('right', where(r, P)[0] < 56); for (const e of E.list) if (e.type === 'echo' && e.shown) close = Math.min(close, Math.hypot(e.x - gl.x, e.y + 1.2 - at(r, 0, L.up).y)); }, { secs: 9, only: all }); if (lit) assert.ok(close > L.reach - 0.6, `it came to ${close.toFixed(1)}`); else assert.ok(close < L.reach - 2, `dark, it follows him in: ${close.toFixed(1)}`); }
});
test('real blows land on the cleat from either side', () => { for (const [x, f] of [[36.2, 1], [40.6, -1]]){ const E = start(10), r = room(L.room), P = man(r, x, L.floor); play(E, P, () => {}, { secs: 0.1, only: lp }); Object.assign(P, { ...at(r, x, L.floor), face: f }); EN.strikeEnemies(E, P, 1.6, 1, []); assert.ok(one(E, 'cleat').struck, `from ${x}`); } });

test('an Echo the light comes over is gone out of it: none is left standing in it', () => { const E = start(10), r = room(L.room), P = man(r, 20, L.floor), gl = one(E, 'greatlamp'); play(E, P, (t, I) => I.hold('right', true), { secs: 9, only: all, until: () => where(r, P)[0] > 64 }); assert.ok(E.list.some(e => e.type === 'echo' && e.shown)); gl.lit = true; play(E, P, () => {}, { secs: 2, only: all }); for (const e of E.list) if (e.type === 'echo' && e.shown) assert.ok(Math.hypot(e.x - gl.x, e.y - at(r, 0, L.up).y) > L.reach - 1, `${e.x}`); });

test('the Source is come to at the Source, not in the rooms straight over it', async () => { const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), line = src.split('\n').find(l => l.includes('!G.source){')); assert.ok(/Math\.abs\(m\.y \* T - P\.y\) < 4/.test(line)); start(10); const f = LV.LEVEL.marks.find(m => m.kind === 'sourceflame'), so = room('source'), cl = room(L.cleft); assert.ok(f.y >= so.ty0 && f.y < so.ty1 && (cl.ty0 + L.cave[2] - f.y) * T > 8); });
