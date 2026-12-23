// The Precentor and his four (phase 21, build 136; src/side/precentor.js): they strike when his staff comes down and at no
// other time. Fought here with his real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makePrecentor, PRECENTOR: H } = await import('../src/side/precentor.js'), { HALL, step: hammer } = await import('../src/side/regions/chapterhouse.js');
LV.loadLevel(1); LV.setGates(); const T = LV.T, dt = 1 / 60;
const fresh = (at = 18) => { G.mini = {}; G.minimet = { precentor: 1 }; G.gates = {}; LV.setGates(); LV.RULE.fallen = false; LV.RULE.toll = null; const B = makePrecentor(null, null), P = M.newPlayer(B.room.x0 + at, B.floor + 0.02); P.hp = P.maxHp = 40; I.release(); for (let k = 0; k < 20; k++) M.stepPlayer(P, 1 / 120); P.events.length = 0; return { B, P }; };
const step = (B, P, ev = []) => { for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); B.step(P, dt, null, ev); return ev; };
const fight = (B, half) => { B.st = 'fight'; if (half){ B.phase = 2; B.turned = true; B.hp = 12; B.rest = 0; } };
const blowsAt = (B, x) => B.blows().some(b => { const d = (x - b.x) * b.face; return d >= b.r[0] - 0.3 && d <= b.r[1] + 0.3; });

test('the hall: level from end to end, thirteen clear over it; its door is off the stair of the tower, and nothing shuts it', () => {
  const { B } = fresh(), r = B.room; for (let c = HALL.lip + 1; c <= HALL.east; c++){ const x = (r.tx0 + c + 0.5) * T; assert.ok(LV.solidAt(x, B.floor - 0.25)); for (let y = 0; y < 13; y++) assert.ok(!LV.solidAt(x, B.floor + (y + 0.5) * T), `${c},${y}`); }
  const bell = LV.LEVEL.rooms.find(q => q.name === 'belfry'); assert.equal(bell.tx1, r.tx0); for (let y = 0; y < 5; y++) for (let x = -3; x < 3; x++) assert.ok(!LV.solidAt((r.tx0 + x + 0.5) * T, r.y0 + (HALL.land + y + 0.5) * T), 'the way in');
});
test('left alone they go round, all of them, down this side of the screen and back behind it; seen from the gallery and not seeing him', () => {
  const { B, P } = fresh(); P.x = B.room.x0 + 2; P.y = B.room.y0 + HALL.land * T; const ev = [], sides = B.four.map(() => new Set()); let lo = 1e9, hi = 0; for (let k = 0; k < 60 * 45; k++){ B.step(P, dt, null, ev); B.four.forEach((a, i) => sides[i].add(a.back > 0.5)); lo = Math.min(lo, B.x); hi = Math.max(hi, B.x); }
  assert.equal(B.st, 'asleep'); assert.ok(sides.every(s => s.size === 2)); assert.ok(hi - lo > 8, `${(hi - lo).toFixed(1)}`); assert.ok(ev.filter(e => e.type === 'miniBeat').length > 8, 'and strike at nothing, on the beat');
});
test('nothing touches him between beats, wherever he stands; and what does lands within a tenth of a second of the staff', () => {
  for (const half of [false, true]) for (let at = 8; at < 36; at += 2.5){ const { B, P } = fresh(at); fight(B, half); let since = 9, hp = P.hp; for (let k = 0; k < 60 * 12; k++){ P.hp = 40; P.inv = 0; hp = 40; const ev = step(B, P, []); since += dt; if (ev.some(e => e.type === 'miniBeat')) since = 0; if (P.hp < hp) assert.ok(since <= 0.1, `struck ${since.toFixed(2)} s after a beat`); } }
});
test('the warning: the staff is up for 0.45 of a second and more at first; from half, held from 0.6 to 1.5, and nothing strikes while it is', () => {
  for (const half of [false, true]){ const { B, P } = fresh(); fight(B, half); let up = null, seen = []; for (let k = 0; k < 60 * 40; k++){ P.hp = 40; const ev = step(B, P, []); for (const e of ev){ if (e.type === 'miniRaise') up = k; if (e.type === 'miniBeat' && up !== null){ if (B.mode !== 'sing') seen.push((k - up) / 60); up = null; } } }
    assert.ok(seen.length > 6); if (!half) assert.ok(Math.min(...seen) >= 0.44, `${Math.min(...seen)}`); else { assert.ok(Math.min(...seen) >= 0.58 && Math.max(...seen) <= 1.55, `${Math.min(...seen)}..${Math.max(...seen)}`); assert.ok(Math.max(...seen) > 1.4 && new Set(seen.map(s => s.toFixed(1))).size >= 3, 'short and long'); } }
});
test('at every beat there is somewhere to stand on this side of the screen, within a second of wherever he is', () => {
  for (const half of [false, true]){ const { B, P } = fresh(); fight(B, half); P.hp = 9999; let n = 0; for (let k = 0; k < 60 * 60; k++){ const ev = step(B, P, []); P.hp = 9999; if (!ev.some(e => e.type === 'miniBeat') || B.mode === 'sing') continue; n++; const x0 = (B.room.tx0 + HALL.lip + 1) * T + 0.5, x1 = (B.room.tx0 + HALL.east) * T - 0.5;
      for (let x = x0; x < x1; x += 1){ let ok = false; for (let d = 0; d <= 4.4 && !ok; d += 0.2) ok = [x - d, x + d].some(q => q > x0 && q < x1 && !blowsAt(B, q)); assert.ok(ok, `nowhere near ${x.toFixed(1)}`); } } assert.ok(n > 10); }
});
test('on the Toll\'s stroke, two and a rest; once it has fallen he keeps the time himself', () => {
  const { B, P } = fresh(); fight(B); P.hp = 99999; let toll = 2.5, hits = [], strokes = []; LV.RULE.strokes = 0; for (let k = 0; k < 60 * 40; k++){ toll -= dt; if (toll <= 0){ toll = LV.RULE.strokes % 2 ? 2.2 : 2.8; LV.RULE.strokes++; strokes.push(k); } LV.RULE.toll = toll; P.x = B.room.x0 + 8; const ev = []; B.step(P, dt, null, ev); if (ev.some(e => e.type === 'miniBeat')) hits.push(k); }
  assert.ok(hits.length >= 8); for (const h of hits) assert.ok(strokes.some(s => Math.abs(s - h) <= 4), `off the stroke by ${Math.min(...strokes.map(s => Math.abs(s - h)))} frames`); assert.ok(strokes.length > hits.length, 'and he rests');
  LV.RULE.fallen = true; let own = 0; for (let k = 0; k < 60 * 20; k++){ const ev = []; B.step(P, dt, null, ev); own += ev.filter(e => e.type === 'miniBeat').length; } assert.ok(own >= 4); LV.RULE.fallen = false; LV.RULE.toll = null;
});
test('one of the four, struck, is on its knees until the next beat, and does not strike on it; it takes nothing off him', () => {
  const { B, P } = fresh(); fight(B); let a; for (let k = 0; k < 600; k++){ step(B, P); a = B.four.find(a => a.back < 0.5 && Math.abs(a.wx - B.x) > 3 && B.tact === 'walk'); if (a) break; } const ev = [], hp = B.hp; B.strike({ ...P, x: a.wx - 1, y: B.floor, face: 1 }, 1.4, 1, ev); assert.ok(a.knelt); assert.equal(B.hp, hp); assert.equal(ev[0].type, 'hit');
  let beat = false; for (let k = 0; k < 600 && !beat; k++){ const e = step(B, P, []); assert.ok(beat || a.knelt || e.some(q => q.type === 'miniBeat')); beat = e.some(q => q.type === 'miniBeat'); } assert.ok(!a.struck && !a.knelt, 'up, and has not struck'); assert.ok(!B.blows().some(b => b.x === a.wx && b.r === H.blow));
});
test('a bench is over the hammers for one beat, and that beat breaks it', () => {
  const { B, P } = fresh(); const b = B.benches[1]; let broke = null; P.x = b.cx; P.y = b.cy + 0.3; P.vy = 0; fight(B); B.x = b.cx - 3; let hp; for (let k = 0; k < 60 * 12 && broke === null; k++){ hp = P.hp; const ev = step(B, P, []); if (ev.some(e => e.type === 'miniBench')) broke = k; assert.equal(P.hp, hp, 'nothing touches him up there'); } assert.ok(broke !== null); assert.ok(b.gone); assert.equal(P.hp, hp);
  for (let k = 0; k < 60; k++) step(B, P); assert.ok(P.y < B.floor + 0.2, 'down on the floor');
});
test('rolled or blocked, a beat costs nothing; stood under, it costs one heart, not two', () => {
  for (const act of ['none', 'roll', 'block']){ let clean = 0, n = 0; for (let at = 14; at < 26; at += 1){ const { B, P } = fresh(at); fight(B); let hit = false, faced = false; for (let k = 0; k < 60 * 9; k++){ if (B.tact === 'up'){ const b = B.blows().concat(B.four.filter(a => !a.knelt && a.back < 0.5).map(a => ({ x: a.wx, face: a.face, r: H.blow }))).find(b => { const d = (P.x - b.x) * b.face; return d > b.r[0] && d < b.r[1]; }); if (b){ faced = true; if (act === 'block'){ P.face = Math.sign(b.x - P.x) || 1; I.hold('block', true); } if (act === 'roll' && B.tt > 0.36 && !P.roll) I.tap('roll'); } } else I.hold('block', false); const h0 = P.hp; step(B, P); if (P.hp < h0){ hit = true; assert.equal(h0 - P.hp, 1); break; } } I.release(); if (faced || act === 'none'){ n++; if (!hit) clean++; } }
    if (act === 'none') assert.ok(clean < n, 'standing still is found out'); else assert.ok(clean / n > 0.6, `${act}: ${clean} of ${n}`); }
});
test('struck five times running he lets the bell down: it takes the blows, and throws who is by; then he is out of it again', () => {
  const { B, P } = fresh(); fight(B); for (let k = 0; k < 5; k++) B.strike({ ...P, x: B.x - 1.5, y: B.floor, face: 1 }, 2, 1, []); const hp = B.hp; assert.equal(hp, H.hp - 5); let k = 0; for (; k < 600 && B.mode !== 'shut'; k++) step(B, P); assert.equal(B.mode, 'shut'); P.x = B.x - 1.2; P.y = B.floor; P.hp = 40; let thrown = 0; for (let k = 0; k < 40; k++){ step(B, P); thrown = Math.max(thrown, B.x - P.x); } assert.ok(thrown > 2.5 && P.hp === 40, `thrown ${thrown.toFixed(1)}`);
  const ev = []; B.strike({ ...P, x: B.x - 1.5, y: B.floor, face: 1 }, 2, 1, ev); assert.equal(ev.at(-1).type, 'miniRing'); assert.equal(B.hp, hp); for (let k = 0; k < 200 && B.mode === 'shut'; k++) step(B, P); assert.notEqual(B.mode, 'shut');
});
test('at half he sings, once, and they come in to him; they go round the other way after, each facing the way it walks', () => {
  const { B, P } = fresh(); fight(B); B.hp = H.hp / 2; P.hp = 9999; let sang = 0, was = '', close = 9; for (let k = 0; k < 60 * 14 && !(sang && B.mode === 'walk'); k++){ step(B, P); if (B.mode === 'sing'){ if (was !== 'sing') sang++; if (B.rig.t > 2.8) close = Math.max(...B.four.map(a => Math.abs(a.wx - B.x))); } was = B.mode; } assert.equal(sang, 1); assert.equal(B.phase, 2); assert.ok(close < 5, `${close.toFixed(1)}`); assert.equal(B.way, -1);
  for (let k = 0; k < 90; k++){ const x = B.four.map(a => a.wx); step(B, P); if (B.tact === 'walk') B.four.forEach((a, i) => { if (Math.abs(a.wx - x[i]) > 0.012) assert.equal(Math.sign(a.wx - x[i]), a.face, 'backwards'); }); }
});
test('beaten, no beat comes: each of the four goes to its place, and is stone, its hammer a step; the chest is come to from them, and not before', async () => {
  const { B, P } = fresh(30); fight(B); P.hp = 9999; const ev = []; B.strike({ ...P, x: B.x - 1.5, y: B.floor, face: 1 }, 2, 99, ev); assert.ok(ev.some(e => e.type === 'miniDie')); for (let k = 0; k < 60 * 14; k++) B.step(P, dt, null, ev); assert.equal(B.st, 'dead'); assert.equal(ev.filter(e => e.type === 'miniDead').length, 1); assert.equal(ev.filter(e => e.type === 'miniBeat').length, 0); assert.ok(B.four.every((a, k) => a.stone && Math.abs(a.wx - (B.room.tx0 + HALL.stands[k] + 0.5) * T) < 0.01)); assert.ok(!B.active() && !B.strike(P, 2, 1, []));
  // the drawn hammer is where the step is
  B.four.forEach((a, k) => { const h = hammer(k); assert.ok(Math.abs(a.wx + (a.head.x - a.x) / 16 - (B.room.tx0 + h.x + 0.5) * T) < 0.5, `hammer ${k}, across`); assert.ok(Math.abs(a.head.y / 16 + 0.45 - (h.y - HALL.floor) * T) < 0.35, `hammer ${k}, up: ${(a.head.y / 16).toFixed(2)} ${((h.y - HALL.floor) * T).toFixed(2)}`); });
  G.mini = { precentor: 1 }; assert.equal(makePrecentor(null, null).st, 'dead'); G.mini = {};
  const climb = open => { LV.setGates(open ? { precentor: 1 } : {}); LV.PHASE.all = false; const top = B.room.y0 + HALL.shelf[1] * T; let best = 0; const P = M.newPlayer(0, 0);
    // from each place he can stand, a jump and a jump again, over to the east: how high he comes to rest
    const from = [...(open ? [0, 1, 2, 3].map(k => { const h = hammer(k); return [(B.room.tx0 + h.x + 0.5) * T, B.room.y0 + h.y * T]; }) : []), ...B.benches.map(b => [b.cx, b.cy]), ...Array.from({ length: 14 }, (_, k) => [B.floor && B.room.x0 + 24 + k, B.floor])];
    for (const [x, y] of from) for (const again of [0.25, 0.4, 0.55]) for (const go of [0, 0.3]) for (const d of ['right', 'left']){ const Q = M.newPlayer(x, y + 0.02); Q.hp = 40; I.release(); let t = 0; for (let f = 0; f < 110; f++){ I.hold(d, t > go); if (t < 0.01 || Math.abs(t - again) < 0.009) I.tap('jump'); I.hold('jump', true); for (let s = 0; s < 2; s++){ M.stepPlayer(Q, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; t += 1 / 120; } I.endFrame(); if (Q.grounded) best = Math.max(best, Q.y); } } return best >= top - 0.05; };
  for (const b of B.benches) b.gone = false; assert.ok(!climb(false), 'before'); assert.ok(climb(true), 'after'); LV.setGates();
});
test('he leaves: they go back to their round, and the benches are whole', () => { const { B, P } = fresh(); fight(B); B.hp = 5; B.benches[0].gone = true; P.y = B.room.y1 + 5; for (let k = 0; k < 90; k++) B.step(P, dt, null, []); assert.equal(B.st, 'asleep'); assert.equal(B.hp, H.hp); assert.ok(!B.benches[0].gone); });
test("the Precentor's Pipe: an ember power costs eight, not ten", () => { assert.equal(M.ARTS.cost, 10); M.SIDE.pipe = true; assert.equal(M.ARTS.cost, 8); M.SIDE.pipe = false; });
test('his pieces and theirs: every one in the picture, and room for them in the mesh', async () => {
  const { Precentor } = await import('../src/side/precentor-rig.js'), { Acolyte } = await import('../src/side/acolyte-rig.js'), { ATLAS } = await import('../src/side/precentor-atlas.js'); let most = 0; const R = new Precentor(); for (const m of ['stand', 'walk', 'beat', 'hold', 'shut', 'sing', 'struck', 'fall']){ R.play(m); for (let k = 0; k < 200; k++){ R.step(dt); most = Math.max(most, R.parts.length); for (const p of R.parts) assert.ok(ATLAS.at[p[0]] || p[0] === 'EYE', p[0]); } } assert.ok(most > 80 && most <= 128, `${most}`);
  const A = new Acolyte(2); for (const f of [a => { a.lift = 1; }, a => { a.down = 1; }, a => { a.knee = 1; }, a => { a.still = 1; a.stone = true; }]){ f(A); A.step(dt, 20); assert.ok(A.parts.length > 20 && A.parts.length <= 40); for (const p of A.parts) assert.ok(ATLAS.at[p[0]], p[0]); }
});
