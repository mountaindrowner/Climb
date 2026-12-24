// The Shot-firer (phase 21, build 140; src/side/shotfirer.js, regions/powderroom.js): he sets a charge, lights it and backs
// off, and it goes level over the ruts; a fuse can be cut, and his roof stands on three props. Fought here with his real
// moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeShotfirer, SHOT: H, FIRST, TELLS } = await import('../src/side/shotfirer.js'), { POWDER, RUTS, RUT, PROPS, RIDGES, WAY, vault } = await import('../src/side/regions/powderroom.js'), { ATLAS } = await import('../src/side/shotfirer-atlas.js'), { ShotfirerRig, POSES } = await import('../src/side/shotfirer-rig.js');
LV.loadLevel(10); LV.setGates(); const T = LV.T, dt = 1 / 60, room = LV.LEVEL.rooms.find(r => r.mini === 'shotfirer'), ci = LV.LEVEL.rooms.find(r => r.name === 'circles'), roof = LV.LEVEL.rooms.find(r => r.name === 'roof');
const tile = (c, r) => LV.tileAt(room.tx0 + c, room.ty0 + r), low = x => RUTS.some(([a, b]) => x > a && x < b) ? -RUT / 16 : 0;
const fresh = (o = {}) => { G.mini = {}; G.minimet = { shotfirer: 1 }; G.gates = {}; LV.setGates(); const B = makeShotfirer(null, null), r = B.rig, P = M.newPlayer(B.cx + 11, B.floor + 0.02); P.hp = P.maxHp = 60; if (o.x !== undefined) r.x = r.x0 = o.x; delete o.x; Object.assign(B, { st: 'fight', mode: 'stand', rest: 0.1 }, o); I.release(); return { B, P, r }; };
// he is kept at x (pixels from the middle), in the rut if there is one there; h: how tall (1.4: he crouches)
const still = (B, P, n, x, o = {}) => { const ev = o.ev || []; for (let k = 0; k < n; k++){ P.x = B.cx + x / 16; P.y = B.floor + (o.y !== undefined ? o.y : low(x)) + 0.02; P.vx = P.vy = 0; P.h = o.h || 2.4; P.grounded = true; P.hurtT = 0; P.inv = o.hurt ? 0 : 9; B.step(P, dt, null, ev); } return ev; };
const until = (B, P, x, fn, o = {}) => { let n = 0; const max = o.max || 1500; while (!fn() && n++ < max) still(B, P, 1, typeof x === 'function' ? x() : x, o); assert.ok(n < max, `it comes: ${fn} (${B.mode})`); return n * dt; };
const blow = (B, P, x, face, dmg = 1, ev = [], reach = 2.1, y = 0) => { B.strike({ ...P, x: B.cx + x / 16, y: B.floor + low(x) + 0.02 + y, face }, reach, dmg, ev); return ev; };
const names = ev => ev.map(e => e.type), lit = B => B.fuses.filter(F => F.lit && !F.cut);
// one charge, its fuse laid to him and alight
const one = (o = {}) => { const q = fresh({ x: o.x === undefined ? 60 : o.x, mode: 'wait' }), i = o.i || 0; q.B.ridges[i].charge = 1; q.B.fuses = [{ i, a: q.r.x - 22, at: q.r.x - 22, b: RIDGES[i], v: o.v || 40, lit: 1, cut: 0, end: null, paying: 0 }]; return q; };

test('the powder-room: a floor from wall to wall with two ruts in it, deep enough to crouch in; the roof high enough for him; in by the circles\' west wall', () => {
  for (let c = POWDER.x0; c <= POWDER.x1; c++){ const rut = POWDER.ruts.some(([a, b]) => c >= a && c <= b); assert.equal(LV.isSolid ? LV.isSolid(tile(c, POWDER.floor - 1)) : tile(c, POWDER.floor - 1) === LV.ROCK, !rut, `${c}`); assert.equal(tile(c, POWDER.floor - POWDER.deep - 1), LV.ROCK); assert.equal(tile(c, POWDER.floor + 3), LV.EMPTY, `${c}`); }
  assert.ok(RUT / 16 + H.blast[0] / 16 >= 1.4, 'crouched in a rut he is under it'); assert.ok(RUT / 16 + H.blast[0] / 16 < 2.4, 'standing in one he is not'); assert.ok(H.blast[0] / 16 < 1.25, 'and a roll on the level is not under it'); assert.ok(vault(0) >= 130);
  for (let x = room.tx0 + 76; x <= ci.tx0 + 4; x++){ const y = room.ty0 + POWDER.floor; assert.equal(LV.tileAt(x, y - 1), LV.ROCK, `floor ${x}`); for (let h = 1; h < 5; h++) assert.equal(LV.tileAt(x, y + h), LV.EMPTY, `clear ${x},${h}`); }
});
test('his work: he takes a stick, rams it, backs off paying out the fuse, lights it, and shuts his visor before it goes', () => {
  const { B, P, r } = fresh(), ev = []; assert.equal(r.sticks, 6); until(B, P, -164, () => names(ev).includes('miniBlast'), { ev, h: 1.4 }); const N = names(ev); let was = -1; for (const e of ['miniTake', 'miniRam', 'miniLight', 'miniVisor', 'miniBlast']){ assert.ok(N.indexOf(e) > was, e); was = N.indexOf(e); } assert.equal(N.filter(e => e === 'miniBlast').length, 1); assert.equal(r.sticks, 5); assert.ok(N.includes('miniFizz'));
});
test('five are set, and the sixth is kept: when they are gone he comes for him himself', () => {
  const { B, P, r } = fresh(), ev = []; until(B, P, -164, () => B.mode === 'hunt', { ev, h: 1.4, max: 60 * 90 }); assert.equal(names(ev).filter(e => e === 'miniBlast').length, 5); assert.equal(r.sticks, 1); const e2 = []; until(B, P, 164, () => names(e2).includes('miniSlap'), { ev: e2, h: 1.4, max: 60 * 20 }); assert.equal(r.sticks, 1);
});
test('no fuse is shorter than a second and a half from the match, unless he has been struck and has not gone far', () => {
  for (const gone of [0, 2, 4, 9]){ const { B, P, r } = fresh({ gone }), ev = []; until(B, P, 164, () => lit(B).length, { ev, h: 1.4 }); const F = lit(B)[0], t = Math.abs(F.b - F.a) / F.v; assert.ok(Math.abs(r.wx - F.b) > 80, 'he has backed off'); assert.ok(t >= 1.5 && t <= H.burn[0] + 0.01, `after ${gone}: ${t.toFixed(2)}`); }
  assert.ok(H.two.every(t => t >= 1.5));
});
test('the blast hits whatever stands, and costs two; crouched in a rut it passes over him; and a rut is no good to him standing', () => {
  for (const [x, h, hit] of [[-20, 2.4, 1], [100, 1.4, 1], [-164, 1.4, 0], [164, 1.4, 0], [164, 2.4, 1]]){ const { B, P } = one({ x: 90 }), ev = []; const hp = P.hp; until(B, P, x, () => names(ev).includes('miniBlast'), { ev, h }); still(B, P, 40, x, { h, hurt: true, ev }); assert.equal(hp - P.hp, hit ? 2 : 0, `${x} at ${h}`); }
});
test('a cut fuse stops its charge, wherever it is cut ahead of the spark; behind the spark is too late', () => {
  for (const at of [-90, -40, 10]){ const { B, P } = one({ v: 30 }), ev = []; blow(B, P, at + 20, -1, 1, ev, 1.2); assert.ok(names(ev).includes('miniSnip'), `${at}`); until(B, P, 164, () => names(ev).includes('miniTake'), { ev, h: 1.4, max: 60 * 12 }); assert.ok(!names(ev).includes('miniBlast')); }
  const { B, P } = one({ v: 60 }), ev = []; still(B, P, 60, 164, { ev, h: 1.4 }); const F = B.fuses[0]; assert.ok(F.at < 0); blow(B, P, 14, 1, 1, ev, 0.8); assert.ok(!names(ev).includes('miniSnip')); until(B, P, 164, () => names(ev).includes('miniBlast'), { ev, h: 1.4 });
  const a = one(), e2 = []; a.B.strike({ x: a.B.cx - 20 / 16, y: a.B.floor + 0.1, face: -1, grounded: true }, 0.8, 1, e2); assert.ok(names(e2).includes('miniSnip'), 'an arrow does it'); const b = one(), e3 = []; b.B.slam({ x: b.B.cx - 40 / 16, y: b.B.floor, face: 1 }, 1.9, 2, e3); assert.ok(names(e3).includes('miniSnip'), 'and a plunge');
});
test('cut, he cannot think why, and stands to be struck; then he is on his knees at it, and has the stick again', () => {
  const { B, P, r } = one({ v: 30 }); r.sticks = 5; blow(B, P, 0, -1); until(B, P, 164, () => B.mode === 'cut', { h: 1.4 }); const hp = B.hp; blow(B, P, r.wx + 20, -1, 2); assert.equal(hp - B.hp, 2, 'in full'); until(B, P, 164, () => B.mode === 'fetch', { h: 1.4 }); assert.ok(Math.abs(r.wx - RIDGES[0]) < H.near + 5); until(B, P, 164, () => B.mode !== 'fetch', { h: 1.4 }); assert.equal(r.sticks, 6); assert.equal(B.ridges[0].charge, 0);
});
test('a charge takes its prop, and that third of the roof: on him if he is under it, and it hurts him more than any blow', () => {
  for (const [x, on] of [[-70, 1], [90, 0]]){ const { B, P, r } = one({ x, v: 60 }), ev = []; B.fuses[0].a = B.fuses[0].at = -60; const hp = B.hp; until(B, P, 164, () => names(ev).includes('miniRoof'), { ev, h: 1.4 }); assert.equal(B.props[H.of[0]].down, 1); assert.equal(B.props.filter(p => p.down).length, 1); assert.equal(ev.find(e => e.type === 'miniRoof').on, !!on); assert.equal(B.mode, on ? 'under' : B.mode); assert.equal(hp - B.hp, on ? H.roof : 0); if (on){ let t = 0; const h2 = B.hp; while (B.mode === 'under' && t++ < 400){ if (t % 27 === 0) blow(B, P, r.wx + 30, -1, 1, ev); still(B, P, 1, 164, { h: 1.4, ev }); } assert.ok(h2 - B.hp >= 3, `time to strike him: ${h2 - B.hp}`); } }
});
test('struck as he backs off, he lights it where he is: and that is how he comes to be under his own roof', () => {
  const { B, P, r } = fresh({ x: -60, last: 1 }), ev = []; until(B, P, 164, () => B.mode === 'back', { h: 1.4, max: 60 * 20 }); still(B, P, 3, 164, { h: 1.4 }); blow(B, P, r.wx + 24, -1, 1, ev); assert.equal(B.mode, 'light'); const i = B.fuses[0].i; until(B, P, 164, () => names(ev).includes('miniBlast'), { ev, h: 1.4 }); const S = H.spans[H.of[i]], roofed = ev.find(e => e.type === 'miniRoof'); assert.ok(roofed); assert.equal(roofed.on, r.wx > S[0] && r.wx < S[1]); assert.ok(Math.abs(r.wx - RIDGES[i]) < H.off);
});
test('at his work, thinking, or under it he takes a blow in full; watching for one, half of it; behind his visor, none', () => {
  assert.deepEqual([...TELLS].sort(), ['cut', 'fetch', 'set', 'struck', 'under']); const { B, P, r } = fresh({ mode: 'stand', rest: 9 }); let hp = B.hp; blow(B, P, r.wx + 24, -1, 2); assert.equal(hp - B.hp, 2 * H.cold); until(B, P, 164, () => B.mode === 'set', { h: 1.4, max: 60 * 15 }); hp = B.hp; blow(B, P, r.wx + 24, -1, 2); assert.equal(hp - B.hp, 2); assert.equal(B.mode, 'set', 'and he does not leave off for it');
  const q = one({ x: 90 }), ev = []; until(q.B, q.P, 164, () => q.B.mode === 'brace' && q.r.C.shut > 0.6, { h: 1.4 }); hp = q.B.hp; blow(q.B, q.P, q.r.wx + 24, -1, 3, ev); assert.equal(q.B.hp, hp); assert.ok(names(ev).includes('miniOff')); until(q.B, q.P, 164, () => !['brace', 'clang'].includes(q.B.mode), { h: 1.4, max: 300 });
});
test('his rod goes over one who is crouched; his hands do not go up to one who jumps; both are told', () => {
  for (const [x, h, y, hit] of [[60, 2.4, 0, 1], [60, 1.4, 0, 0]]){ const { B, P, r } = fresh({ x: 0, mode: 'jab' }); r.play('jab'); const hp = P.hp; let t = 0, when = 0; while (B.mode === 'jab' && t < 2){ still(B, P, 1, x, { h, y, hurt: true }); t += dt; if (!when && P.hp < hp) when = t; } assert.equal(hp - P.hp, hit, `rod, ${h}`); if (hit) assert.ok(when > 0.5, when); }
  for (const [y, hit] of [[0, 1], [1.8, 0]]){ const { B, P, r } = fresh({ x: 0, mode: 'slap' }); r.play('two'); const hp = P.hp; let t = 0, when = 0; while (B.mode === 'slap' && t < 2.5){ still(B, P, 1, 40, { y, hurt: true }); t += dt; if (!when && P.hp < hp) when = t; } assert.equal(hp - P.hp, hit, `hands, ${y}`); if (hit) assert.ok(when > 0.5, when); }
});
test('at half he bursts: he cannot be hurt while he does; after it he sets two, one each way, and lights them both at once', () => {
  const { B, P, r } = fresh({ hp: H.hp / 2 + 0.4 }), ev = []; blow(B, P, r.wx + 24, -1, 1, ev); assert.equal(B.mode, 'half'); const hp = B.hp; blow(B, P, r.wx + 24, -1, 3, ev); assert.equal(B.hp, hp); until(B, P, -164, () => lit(B).length === 2, { ev, h: 1.4, max: 60 * 25 }); assert.ok(names(ev).includes('miniBurst') && names(ev).includes('miniRoar')); assert.equal(B.phase, 2); const [a, b] = lit(B); assert.ok(Math.sign(a.b - a.a) !== Math.sign(b.b - b.a), 'one each way'); const ta = Math.abs(a.b - a.a) / a.v, tb = Math.abs(b.b - b.a) / b.v; assert.ok(Math.abs(ta - tb) > 0.6, 'and not together'); const n = names(ev).filter(e => e === 'miniBlast').length; until(B, P, -164, () => names(ev).filter(e => e === 'miniBlast').length === n + 2, { ev, h: 1.4 });
});
test('he keeps inside his room, whatever he is about, and every piece of him is somewhere', () => {
  const { B, P, r } = fresh(); let k = 0; for (let t = 0; t < 60 * 60; t++){ if (t % 47 === 0) k = (k * 7 + 3) % 11; const x = -170 + k * 34; still(B, P, 1, x, { h: t % 200 < 90 ? 1.4 : 2.4 }); if (t % 61 === 0 && B.st === 'fight' && B.hp > 6) blow(B, P, x, t % 122 ? 1 : -1, 1); assert.ok(Math.abs(r.wx) <= 142.5, `${B.mode} ${r.wx}`); for (const q of r.parts) assert.ok(Number.isFinite(q[1]) && Number.isFinite(q[2])); }
});
test('he falls once: to the place he had marked, the sixth up against the roof, the bird out; and it stays so', () => {
  const { B, P, r } = fresh({ x: -60, hp: 1, phase: 2, halved: true }), ev = []; until(B, P, 164, () => B.mode === 'stand' && B.st === 'fight', { ev }); blow(B, P, r.wx + 24, -1, 3, ev); assert.equal(B.st, 'die'); until(B, P, -164, () => B.st === 'dead', { ev, hurt: true, max: 60 * 25 }); assert.equal(P.hp, 60, 'and it hurts nobody'); const N = names(ev); assert.equal(N.filter(e => e === 'miniDie').length, 1); assert.equal(N.filter(e => e === 'miniDead').length, 1); assert.ok(N.includes('miniBird')); assert.ok(ev.some(e => e.type === 'miniBlast' && e.last)); assert.ok(Math.abs(r.wx - 98) < 6); assert.ok(B.props[2].down); still(B, P, 60 * 8, 0, { ev }); assert.ok(!B.bird.fly && Math.abs(B.bird.x - r.crown.x) < 2, 'it has come home to him'); assert.equal(names(ev).filter(e => e === 'miniDead').length, 1);
  G.mini = { shotfirer: 1 }; const A = makeShotfirer(null, null); assert.equal(A.st, 'dead'); assert.equal(A.hud(), null); assert.equal(A.first.st, 'done'); assert.ok(A.bird && !A.bird.fly); G.mini = {};
});
test('he is seen before he is met: from the camp\'s way down a fuse is burning, and it goes level along the floor; not when he is known', () => {
  const run = (c, h, met) => { G.mini = {}; G.minimet = met ? { shotfirer: 1 } : {}; const B = makeShotfirer(null, null), P = M.newPlayer(0, 0), ev = []; P.hp = 9; for (let k = 0; k < 60 * 9; k++){ P.x = ci.x0 + c * T; P.y = ci.y0 + (POWDER.floor + (c > 44 && c < 57 ? -2 : 0)) * T + 0.02; P.h = h; P.grounded = true; P.inv = 0; P.hurtT = 0; B.step(P, dt, null, ev); } return { B, P, ev }; };
  const a = run(66, 2.4); assert.ok(names(a.ev).includes('miniFizz')); assert.equal(names(a.ev).filter(e => e === 'miniBlast').length, 1); assert.equal(a.P.hp, 9, 'where it is first seen it does not reach'); assert.equal(a.B.first.st, 'done'); assert.equal(a.B.st, 'asleep'); assert.equal(names(run(66, 2.4, true).ev).length, 0);
  const t = (FIRST.to - FIRST.from) * 8 / FIRST.v; assert.ok(t > 3, `time to see it: ${t}`);
});
test('leaving ends it: he goes back to his work, whole, and his props are up', () => {
  const { B, P } = one({ v: 90 }), ev = []; until(B, P, 164, () => names(ev).includes('miniRoof'), { ev, h: 1.4 }); B.hp = 5; still(B, P, 100, 420); assert.equal(B.st, 'asleep'); assert.equal(B.hp, H.hp); assert.ok(B.props.every(p => !p.down)); assert.equal(B.rig.sticks, 6);
});
test('when he has fallen there is a way up from his floor to the water of the roof; and not before', () => {
  const S = LV.LEVEL.movers.filter(m => m.key === 'shotfirer'); assert.equal(S.length, WAY.steps.length); WAY.steps.reduce((a, q) => { assert.ok(q[1] - a <= 4, 'a plain jump apart'); return q[1]; }, POWDER.floor); const top = (roof.ty0 + 4) * T; assert.ok(top > room.y0 + 25 * T - 0.1);
  for (const down of [false, true]){ LV.setGates(down ? { shotfirer: 1 } : {}); I.release(); const P = M.newPlayer(room.x0 + (POWDER.mid + 4) * T, room.y0 + POWDER.floor * T + 0.1); P.hp = P.maxHp = 40; const mine = S.slice().sort((a, b) => a.cy - b.cy); let best = 0, n = 0, up = 0; M.CAN.double = M.CAN.dash = M.CAN.glide = false;
    while (n++ < 60 * 16 && best < top - 0.1){ let next = 0; if (P.grounded) best = Math.max(best, P.y); next = mine.findIndex(m => P.y < m.cy - 0.1); const x = next < 0 ? room.x0 + 62 * T : mine[next].cx; I.hold('left', P.x > x + 0.12); I.hold('right', P.x < x - 0.12); if (P.grounded && (Math.abs(P.x - x) < 1.7 || LV.solidAt(P.x + Math.sign(x - P.x) * 0.8, P.y + 0.3)) && up < n - 24){ I.tap('jump'); up = n; } I.hold('jump', n - up < 20); for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); P.events.length = 0; }
    I.release(); assert.equal(best >= top - 0.1, down, `fallen ${down}: ${best.toFixed(1)} of ${top}`); }
  G.gates = {}; LV.setGates();
});
test('the Tin in his chest; his face in the book; every piece of him has a picture, and there is room in the mesh for them all', () => {
  const chest = LV.LEVEL.marks.find(m => m.type === 'chest' && m.holds === 'relic:tin'); assert.equal(chest.prize, 'shotfirer'); assert.ok(fs.existsSync(new URL('../assets/side/px_shotfirer/face.png', import.meta.url)));
  let most = 0; for (const m in POSES) for (const hot of [0, 1.5]){ const r = new ShotfirerRig(); r.hot = hot; r.play(m); for (let k = 0; k < 600; k++){ r.step(dt); most = Math.max(most, r.parts.length); for (const q of r.parts) assert.ok(ATLAS.at[q[0]], q[0]); } } assert.ok(most > 120 && most <= 260, `${most}`); for (const n of ['fuse', 'ash', 'spark0', 'spark1', 'spark2', 'stick', 'bird0', 'bird1', 'birdup', 'birddown', 'keg', 'keglid']) assert.ok(ATLAS.at[n], n);
  const main = fs.readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), mine = fs.readFileSync(new URL('../src/side/shotfirer.js', import.meta.url), 'utf8'); for (const [, e] of mine.matchAll(/'(mini[A-Z][a-zA-Z]*)'/g)) assert.ok(main.includes(`case '${e}'`), e); assert.ok(/SIDE\.tin = has\('tin'\)/.test(main) && /if \(SIDE\.tin\)/.test(main));
});
