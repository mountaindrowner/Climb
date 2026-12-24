// The Topiary (phase 21, build 139; src/side/topiary.js, regions/walledgarden.js): it is only as large as it has grown, and
// what hurts it is the frame, that shows when it has been cut small. Fought here with his real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js'), EN = await import('../src/side/enemies.js');
const { makeTopiary, TOPIARY: H } = await import('../src/side/topiary.js'), { WALLED, YEWS, HEDGE } = await import('../src/side/regions/walledgarden.js'), { ATLAS } = await import('../src/side/topiary-atlas.js'), { TopiaryRig, POSES } = await import('../src/side/topiary-rig.js');
LV.loadLevel(4); LV.setGates(); const T = LV.T, dt = 1 / 60, room = LV.LEVEL.rooms.find(r => r.mini === 'topiary'), sd = LV.LEVEL.rooms.find(r => r.name === 'sundial'), cn = LV.LEVEL.rooms.find(r => r.name === 'canopy');
const tile = (c, r) => LV.tileAt(room.tx0 + c, room.ty0 + r), solid = (c, r) => tile(c, r) === LV.ROCK;
const fresh = (n = 3, x = 0) => { G.mini = {}; G.minimet = { topiary: 1 }; G.gates = {}; LV.setGates(); const B = makeTopiary(null, null), r = B.rig, P = M.newPlayer(B.cx + 10, B.floor + 0.02); P.hp = P.maxHp = 60; r.size = r.g = r.g0 = n; r.gu = 1; r.x = x; r.play('stand'); Object.assign(B, { st: 'fight', mode: 'stand', rest: 0.3, hunger: 99 }); I.release(); return { B, P, r }; };
// he is kept at x (pixels from the middle), y (units over the floor)
const still = (B, P, n, x, o = {}) => { const ev = o.ev || []; for (let k = 0; k < n; k++){ P.x = B.cx + x / 16; P.y = B.floor + (o.y || 0.02); P.vx = P.vy = 0; P.grounded = true; P.hurtT = 0; P.inv = o.hurt ? 0 : 9; B.step(P, dt, null, ev); } return ev; };
const until = (B, P, x, fn, o = {}) => { let n = 0; const max = o.max || 1500; while (!fn() && n++ < max) still(B, P, 1, typeof x === 'function' ? x() : x, o); assert.ok(n < max, 'it comes: ' + fn); return n * dt; };
const blow = (B, P, x, face, dmg = 1, ev = []) => { B.strike({ ...P, x: B.cx + x / 16, y: B.floor + 0.02, face }, 2.1, dmg, ev); return ev; };
const names = ev => ev.map(e => e.type);

test('the garden: a long level floor, a brick stair at each end, a walk held by the wall at each; no step higher than a jump', () => {
  for (let c = WALLED.x0; c <= WALLED.x1; c++){ assert.ok(solid(c, WALLED.floor - 1)); for (let y = WALLED.floor; y < WALLED.walk - 1; y++) assert.ok(!solid(c, y), `${c},${y}`); }
  for (const [a, b, y] of WALLED.steps) for (let c = a; c <= b; c++) assert.ok(solid(c, y - 1) && !solid(c, y) && !solid(c, y + 5), `${c},${y}`);
  for (const S of [WALLED.steps.slice(0, 3), WALLED.steps.slice(3, 6), [WALLED.steps[7], WALLED.steps[6], WALLED.steps[5]]]){ let was = WALLED.floor; for (const [, , y] of S){ assert.ok(y - was <= 5, `${was} to ${y}`); was = y; } }
  for (const [a, b] of WALLED.walks){ let n = 0; for (let c = a; c <= b; c++) if (tile(c, WALLED.walk - 1) === LV.LEDGE) n++; assert.ok(n > 12); assert.ok(solid(a < 30 ? a - 1 : b + 1, WALLED.walk - 1), 'held by the wall at its end'); }
  assert.ok((WALLED.walk - WALLED.floor) * T < M.SIDE.fallSafe, 'a fall that does not hurt');
});
test('in from the sundial\'s hall, through its west wall, and up on to the garden wall, by jumping; and out again', () => {
  for (let x = room.tx0 + 76; x <= sd.tx0 + 4; x++){ const y = room.ty0 + WALLED.floor; assert.equal(LV.tileAt(x, y - 1), LV.ROCK, `floor ${x}`); for (let h = 0; h < 5; h++) assert.equal(LV.tileAt(x, y + h), LV.EMPTY, `clear ${x},${h}`); }
  I.release(); const top = room.y0 + WALLED.walk * T; for (const [from, to] of [[sd.x0 + 1.5, room.x0 + 69 * T], [room.x0 + 60 * T, room.x0 + 69 * T], [room.x0 + 12 * T, room.x0 + 3.5 * T]]){ const P = M.newPlayer(from, room.y0 + WALLED.floor * T + 0.02), d = Math.sign(to - from); let n = 0, up = 0; while (n++ < 60 * 12 && !(P.grounded && P.y > top - 0.1)){ I.hold('left', d < 0); I.hold('right', d > 0); if (P.grounded && n > up + 22 && LV.solidAt(P.x + d * 0.9, P.y + 0.3)){ I.tap('jump'); up = n; } I.hold('jump', n - up < 18); for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; } I.endFrame(); P.events.length = 0; } I.release(); assert.ok(P.y > top - 0.1, `up from ${((from - room.x0) / T).toFixed(0)}: ${P.y.toFixed(1)} of ${top}`); }
});
test('only the frame can be hurt, and only when it is small: before that a blow takes leaf, and enough of them a size', () => {
  const { B, P, r } = fresh(3); for (const n of [3, 2, 1]){ let took = 0, ev = []; B.safe = 0; B.leaf = 0; while (r.size === n && took < 20){ blow(B, P, r.x + 20, -1, 1, ev); took++; } assert.equal(took, H.need[n], `a size off, from ${n}`); assert.equal(r.size, n - 1); assert.ok(names(ev).includes('miniCut') && names(ev).includes('miniLeaf') && !names(ev).includes('miniWire')); assert.equal(B.hp, H.hp, 'and the frame not touched'); }
  B.safe = 0; const ev = blow(B, P, r.x + 20, -1); assert.equal(B.hp, H.hp - 1); assert.ok(names(ev).includes('miniWire'));
});
test('the smaller it is the quicker, and the shorter its reach; every bite is told first', () => {
  for (const k of ['v']) for (let n = 1; n < 4; n++) assert.ok(H[k][n] < H[k][n - 1]); for (const k of ['bite', 'need', 'eats']) for (let n = 1; n < 4; n++) assert.ok(H[k][n] > H[k][n - 1]);
  const reach = []; for (const n of [1, 2, 3]){ let far = 0; for (const d of [40, 70, 100, 130, 160, 190]){ const { B, P, r } = fresh(n, -60); r.face = r.c = 1; B.mode = 'bite'; r.rate = H.quick[n]; r.play('bite'); B.t = 0; const h = P.hp; let t = 0; while (B.mode === 'bite' && t < 2){ still(B, P, 1, r.x + d, { hurt: true }); t += dt; if (P.hp < h){ assert.ok(t > 0.6, `told: ${t.toFixed(2)}`); far = Math.max(far, d); break; } } } reach.push(far); } assert.ok(reach[0] < reach[1] && reach[1] < reach[2], reach.join());
});
test('left alone it grows: it goes to a yew and eats it, after its warning; two sizes for a large one', () => {
  const { B, P, r } = fresh(1, 40); B.hunger = 0; const ev = []; until(B, P, -190, () => B.mode === 'eat', { ev }); const y = B.food; assert.equal(y.kind, 'bird', 'the nearest'); until(B, P, -190, () => r.size === 2, { ev }); const T0 = names(ev); assert.ok(T0.indexOf('miniHungry') < T0.indexOf('miniChew') && T0.indexOf('miniRustle') < T0.indexOf('miniGrow') && T0.includes('miniRustle')); assert.equal(y.k, 3, 'and the yew is gone'); until(B, P, -190, () => r.size === 3, { max: 120 });
  const s = fresh(1, -90); s.B.hunger = 0; until(s.B, s.P, 190, () => s.B.food); assert.ok(!s.B.food.big); until(s.B, s.P, 190, () => s.r.size === 2); still(s.B, s.P, 60, 190); assert.equal(s.r.size, 2, 'one for a small one');
});
test('cut, it goes hungry later; struck while it eats, it does not grow', () => {
  const { B, P, r } = fresh(0, 40); B.hunger = 0; until(B, P, 150, () => B.mode === 'eat' && r.t > 0.3); B.safe = 0; blow(B, P, r.x + 16, -1); assert.equal(B.mode, 'struck'); assert.ok(B.hunger > 1); still(B, P, 40, 190); assert.equal(r.size, 0);
  const c = fresh(2, 0); c.B.hunger = 0.5; for (let k = 0; k < H.need[2]; k++) blow(c.B, c.P, 20, -1); assert.ok(c.B.hunger > 4);
});
test('a yew he has cut down is one it cannot eat; with none left it swells by itself, and slower', () => {
  const { B, P, r } = fresh(0, 0); for (const y of B.yews){ let n = 0; while (y.k < 3 && n++ < 9) blow(B, P, y.x + 24, -1, 1); assert.equal(n, H.yew[y.big ? 1 : 0], y.kind); } r.x = 0; Object.assign(B, { st: 'fight', mode: 'stand', rest: 0.1, hp: H.hp, halved: false, hunger: 0, took: 0 }); r.play('stand'); const ev = []; until(B, P, 190, () => B.mode === 'swell', { ev }); const t = until(B, P, 190, () => r.size === 1, { ev }); assert.ok(t > 1.4, `time to stop it: ${t.toFixed(2)}`); assert.ok(names(ev).indexOf('miniRustle') < names(ev).indexOf('miniGrow')); assert.ok(!names(ev).includes('miniChew'));
});
test('a plunge from the wall takes a size at once; a drop from a jump does not', () => {
  for (const [from, want] of [[6.5, 2], [2.5, 3]]){ const { B, P, r } = fresh(3); still(B, P, 3, 10, { y: from }); P.y = B.floor + 0.02; P.grounded = true; B.slam(P, 1.9, 2, []); assert.equal(r.size, want, `from ${from}`); }
});
test('he is not safe on the wall from the larger two sizes, and it cannot reach him there from the smaller', () => {
  for (const n of [2, 3]){ const { B, P, r } = fresh(n, 100), h = P.hp; until(B, P, 180, () => P.hp < h, { y: 6.52, hurt: true, max: 900 }); assert.equal(B.mode, 'rear'); }
  for (const n of [0, 1]){ const { B, P, r } = fresh(n, 100), h = P.hp; B.hunger = 99; still(B, P, 240, 180, { y: 6.52, hurt: true }); assert.equal(P.hp, h); assert.ok(r.size > n || ['seek', 'eat', 'swell'].includes(B.mode), 'it goes and eats'); }
});
test('at half its frame is bent: it comes up two sizes, cannot be hurt while it does, is hungry sooner, and takes the large yews first', () => {
  const { B, P, r } = fresh(0, -90); B.hp = H.hp / 2 + 1; const ev = []; blow(B, P, -70, -1, 1, ev); assert.equal(B.mode, 'bend'); const hp = B.hp; blow(B, P, -70, -1, 2, ev); assert.equal(B.hp, hp); until(B, P, 190, () => B.phase === 2, { ev }); assert.equal(r.size, 2); assert.ok(names(ev).includes('miniBent') && names(ev).includes('miniRoar')); assert.ok(r.bent);
  for (let k = 0; k < 3; k++) assert.ok(H.hungry[1][k] < H.hungry[0][k] * 0.6); B.hunger = 0; until(B, P, 190, () => B.food); assert.ok(B.food.big, 'past two small ones to a large'); assert.ok(B.yews.some(y => !y.big && y.k < 3 && Math.abs(y.x - r.x) < Math.abs(B.food.x - r.x)));
});
test('three blows, and it breaks away; it can be beaten, and not by standing and striking', () => {
  const { B, P, r } = fresh(0, 0); let n = 0; const ev = []; while (B.mode !== 'break' && n++ < 200){ if (n % 24 === 1) blow(B, P, r.x + 16, -1, 1, ev); still(B, P, 1, r.x + 16, { ev }); } assert.equal(B.mode, 'break'); assert.equal(H.hp - B.hp, H.many);
  // round by round: cut it down from behind, then strike what shows
  const q = fresh(3, 0); let t = 0; const e2 = []; while (q.B.st === 'fight' && t++ < 60 * 120){ const x = q.r.x - q.r.face * (H.back[q.r.size] + 6); if (t % 26 === 0) blow(q.B, q.P, x, q.r.face, 1, e2); still(q.B, q.P, 1, x, { ev: e2 }); } assert.equal(q.B.st, 'die'); assert.ok(names(e2).filter(e => e === 'miniCut').length >= 5); until(q.B, q.P, 190, () => q.B.st === 'dead', { ev: e2 }); assert.equal(names(e2).filter(e => e === 'miniDead').length, 1); assert.equal(names(e2).filter(e => e === 'miniDie').length, 1); assert.ok(q.r.shears && q.r.full, 'the shears are out of it, and it has flowered');
  const m = fresh(3, 0); let lost = 0; t = 0; while (m.B.st === 'fight' && lost < 5 && t++ < 60 * 90){ const h = m.P.hp, x = m.r.x + (H.front[m.r.size] + 4); if (t % 27 === 0 && m.P.hurtT <= 0) blow(m.B, m.P, x, -1, 1); still(m.B, m.P, 1, x, { hurt: true }); if (m.P.hp < h) lost++; } assert.equal(m.B.st, 'fight', `stood before it: ${lost} lost in ${(t * dt).toFixed(0)} seconds`);
});
test('it is seen before it is met: a Rot-pod clipped out of the air, a size grown; then the floor is the fight, and leaving ends it', () => {
  G.mini = {}; G.minimet = {}; const B = makeTopiary(null, null), P = M.newPlayer(B.cx + 16.3, B.floor + 6.52); P.hp = 9; const ev = []; assert.equal(B.rig.size, 1); assert.ok(B.alone); let pod = 0; for (let k = 0; k < 60 * 20 && !(B.saw && B.mode === 'rest'); k++){ still(B, P, 1, 261, { y: 6.52, ev }); if (B.toy) pod++; } assert.ok(pod > 30); assert.equal(B.toy, null); assert.equal(B.rig.size, 2, 'it has grown'); assert.ok(names(ev).indexOf('miniClip') < names(ev).indexOf('miniGrow')); assert.equal(B.st, 'asleep'); assert.ok(B.peek(P), 'the view goes down to it');
  still(B, P, 2, 190, { ev }); assert.equal(B.st, 'fight'); assert.ok(ev.some(e => e.type === 'miniWake' && e.first)); assert.equal(B.peek(P), null); B.hp = 4; B.yews[0].k = 3; still(B, P, 100, 360); assert.equal(B.st, 'asleep'); assert.equal(B.hp, H.hp); assert.equal(B.yews[0].k, 0, 'and the yews are whole');
});
test('it keeps between the walls, at every size, whatever it is about', () => {
  const { B, P, r } = fresh(3, 0); let k = 0; for (let t = 0; t < 60 * 50; t++){ if (t % 37 === 0) k = (k * 7 + 3) % 11; still(B, P, 1, -200 + k * 40); if (t % 140 === 139 && B.st === 'fight' && r.size) for (let j = 0; j < 8; j++) blow(B, P, r.x + 10, -1, 1); assert.ok(Math.abs(r.x) <= 206, `${B.mode} ${r.x}`); for (const q of r.parts) assert.ok(Number.isFinite(q[1]) && Number.isFinite(q[2])); }
});
test('when it has fallen the hedge is up both sides of the canopy\'s wall: over it with no flower, and not before', () => {
  const S = LV.LEVEL.movers.filter(m => m.key === 'topiary'); assert.equal(S.length, HEDGE.length); const top = (cn.ty0 + 16) * T, wall = cn.tx0 + 16;
  for (const side of [-1, 1]) for (const down of [false, true]){ LV.setGates(down ? { topiary: 1 } : {}); I.release(); const P = M.newPlayer((wall + side * 8) * T, (cn.ty0 + 3) * T + 0.1); P.hp = P.maxHp = 40; const mine = S.filter(m => Math.sign(m.cx - wall * T) === side).sort((a, b) => a.cy - b.cy); let best = 0, n = 0, up = 0, next = 0; M.CAN.glide = false;
    while (n++ < 60 * 14 && best < top - 0.1){ if (P.grounded){ next = mine.findIndex(m => P.y < m.cy - 0.1); best = Math.max(best, P.y); } const x = next < 0 ? wall * T : mine[next].cx; I.hold('left', P.x > x + 0.15); I.hold('right', P.x < x - 0.15); if (P.grounded && Math.abs(P.x - x) < (next < 0 ? 2.2 : 1.6) && up < n - 24){ I.tap('jump'); up = n; } I.hold('jump', n - up < 20); for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); P.events.length = 0; }
    I.release(); assert.equal(best >= top - 0.1, down, `side ${side}, fallen ${down}: ${best.toFixed(1)} of ${top}`); }
  G.gates = {}; LV.setGates();
});
test('the Shears: the first blow on a creature counts twice, and no other', () => {
  const run = on => { M.SIDE.shears = on; const e = { alive: true, x: 1, y: 0, d: { w: 0.8, h: 1.4, hp: 9, ai: 'none' }, hp: 9 }, E = { list: [e] }, out = []; for (let k = 0; k < 3; k++){ e.x = 1; EN.strikeEnemies(E, { x: 0, y: 0, face: 1 }, 2, 1, out); } return 9 - e.hp; }; assert.equal(run(false), 3); assert.equal(run(true), 4); M.SIDE.shears = false;
});
test('fallen, it stays fallen; every piece of it has a picture, and there is room in the mesh for them all', () => {
  G.mini = { topiary: 1 }; const A = makeTopiary(null, null); assert.equal(A.st, 'dead'); assert.equal(A.hud(), null); G.mini = {};
  let most = 0; for (const m in POSES) for (const n of [0, 3]){ const r = new TopiaryRig(n); r.play(m); if (n) r.cut(-1); for (let k = 0; k < 240; k++){ r.step(dt); most = Math.max(most, r.parts.length); for (const q of r.parts){ assert.ok(ATLAS.at[q[0]], q[0]); assert.ok(q.slice(1).every(v => typeof v !== 'number' || Number.isFinite(v)), `${m} ${q[0]}`); } } } assert.ok(most > 200 && most < 420, `${most}`);
  assert.equal(YEWS.length, 4); const chest = LV.LEVEL.marks.find(m => m.type === 'chest' && m.holds === 'relic:shears'); assert.equal(chest.prize, 'topiary'); assert.ok(fs.existsSync(new URL('../assets/side/px_topiary/face.png', import.meta.url)));
});
