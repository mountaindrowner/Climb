// The Lookout (phase 21, build 138; src/side/lookout.js, regions/lookdeck.js): he points at whatever is moving fastest, and
// the bolt comes down where he points. Fought here with his real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeLookout, LOOKOUT: H } = await import('../src/side/lookout.js'), { DECK, SPARS } = await import('../src/side/regions/lookdeck.js'), { ATLAS } = await import('../src/side/lookout-atlas.js'), { LookoutRig, POSES } = await import('../src/side/lookout-rig.js');
LV.loadLevel(3); LV.setGates(); const T = LV.T, dt = 1 / 60, room = LV.LEVEL.rooms.find(r => r.mini === 'lookout'), cr = LV.LEVEL.rooms.find(r => r.name === 'crossing');
const tile = (c, r) => LV.tileAt(room.tx0 + c, room.ty0 + r), solid = (c, r) => tile(c, r) === LV.ROCK;
const fresh = (x = -8) => { G.mini = {}; G.minimet = { lookout: 1 }; G.gates = {}; LV.setGates(); LV.RULE.fallen = false; const B = makeLookout(null, null), P = M.newPlayer(B.cx + x, B.floor + 0.02); P.hp = P.maxHp = 40; I.release(); for (let k = 0; k < 20; k++) M.stepPlayer(P, 1 / 120); P.events.length = 0; return { B, P }; };
const still = (B, P, n, x, ev = [], safe = true) => { for (let k = 0; k < n; k++){ P.x = B.cx + x; P.y = B.floor + 0.02; P.vx = P.vy = 0; P.hurtT = 0; P.inv = safe ? 9 : 0; B.step(P, dt, null, ev); } return ev; };
const fight = B => { B.st = 'fight'; B.rest = 0.4; };
const until = (B, P, x, fn, ev = [], max = 900, safe = true) => { let n = 0; while (!fn() && n++ < max) still(B, P, 1, typeof x === 'function' ? x(n) : x, ev, safe); assert.ok(n < max, 'it comes: ' + fn); return n; };
const blow = (B, P, x, face, dmg = 1, ev = []) => { B.strike({ ...P, x: B.cx + x, y: B.floor, face }, 2.1, dmg, ev); return ev; };
const chainOn = (B, s) => B.chains.find(c => c.m === s * 112);

test('the deck: long and level, planks from rock to rock, clear above him; a mast by every chain', () => {
  for (let c = DECK.x0; c <= DECK.x1; c++){ assert.equal(tile(c, DECK.floor - 1), LV.LEDGE, `plank ${c}`); for (let r = DECK.floor; r < DECK.floor + 18; r++) assert.ok(!solid(c, r), `${c},${r}`); }
  assert.ok(solid(DECK.x0 - 1, DECK.floor - 1) && solid(DECK.x1 + 1, DECK.floor - 1), 'held by rock at both ends');
  for (const m of DECK.masts){ const c = DECK.mid + Math.round(m / 8); assert.ok(c > DECK.x0 + 2 && c < DECK.x1 - 2); let r = DECK.floor - 2; while (r > 0 && !solid(c, r)) r--; const b = DECK.blocks.find(q => c >= q[0] && c <= q[1]); assert.equal(r, (b ? b[2] : DECK.under) - 1, `the mast at ${m} stands on the rock under the deck`); }
});
test('in off the crossing, down the crag, and back up it: no step higher than a jump, no drop that hurts', () => {
  for (let x = cr.tx0 + 66; x <= room.tx0 + DECK.lip; x++){ const y = room.ty0 + DECK.land; assert.notEqual(LV.tileAt(x, y - 1), LV.EMPTY, `floor ${x}`); for (let h = 0; h < 5; h++) assert.notEqual(LV.tileAt(x, y + h), LV.ROCK, `clear ${x},${h}`); }
  let was = DECK.land; for (const [a, b, y] of [...DECK.steps, [DECK.x0, DECK.x0, DECK.floor]]){ assert.ok(was - y <= 5, `a jump back up: ${was - y}`); assert.ok(b - a >= 2 || a === DECK.x0); for (let c = a; c <= b; c++){ assert.notEqual(tile(c, y - 1), LV.EMPTY); assert.ok(!solid(c, y)); } was = y; }
});
test('under the deck: a fall that does not hurt, and blocks at both ends to come back up by', () => {
  assert.ok((DECK.floor - DECK.under) * T < M.SIDE.fallSafe); for (let c = 20; c < 69; c++) assert.ok(solid(c, DECK.under - 1) && !solid(c, DECK.under));
  for (const S of [DECK.blocks.slice(0, 2), DECK.blocks.slice(2)]){ let was = DECK.under; for (const y of [...S.map(b => b[2]).sort((a, b) => a - b), DECK.floor]){ assert.ok(y - was <= 5, `${was} to ${y}`); was = y; } for (const [a, b, y] of S) for (let c = a; c <= b; c++) assert.ok(solid(c, y - 1) && !solid(c, y), `${c},${y}`); }
});
test('he turns to whatever is moving fastest: whoever has come, until a chain swings, and back when it slows', () => {
  for (const s of [-1, 1]){ const { B, P } = fresh(s * 6); fight(B); until(B, P, s * 6, () => B.locked); assert.equal(B.rig.face, s, 'to him, standing still: nothing else moves'); assert.ok(!B.to.c);
    until(B, P, s * 6, () => B.mode === 'stand'); const c = chainOn(B, -s), ev = blow(B, P, -s * 8.6, s); assert.ok(ev.some(e => e.type === 'miniChain')); assert.ok(c.swing > 0.9); still(B, P, 12, s * 6); assert.equal(B.mode, 'hunt'); assert.equal(B.to.c, c, 'to the chain'); assert.equal(B.rig.goal === 0 ? 1 : -1, -s);
    const f = []; until(B, P, s * 6, () => B.hz.length, f); assert.equal(B.fell.x < 0 ? -1 : 1, -s, 'the bolt is on the chain\'s side'); assert.ok(Math.abs(B.fell.x - c.m) < 60); assert.ok(c.hot > 5, 'and the chain is live'); until(B, P, s * 6, () => !B.to.c && B.locked, [], 1500); assert.equal(B.rig.face, s, 'then back to him'); }
});
test('the bolt comes down where he settled, after its warning; and it can be stood clear of', () => {
  const { B, P } = fresh(7); fight(B); const ev = []; until(B, P, 7, () => B.locked, ev); const a = B.aim.x; assert.ok(Math.abs(a / 16 - 7) < 0.3); const n = until(B, P, 11, () => B.hz.length, ev); assert.ok(n * dt > 0.5, `told first: ${(n * dt).toFixed(2)}`); assert.equal(B.fell.x, a, 'it does not follow'); assert.ok(ev.findIndex(e => e.type === 'miniLock') < ev.findIndex(e => e.type === 'miniBolt'));
  for (const [x, hit] of [[7, 1], [11, 0], [2, 1], [-2, 1], [-5, 0]]){ const { B, P } = fresh(7); fight(B); until(B, P, 7, () => B.locked); const h = P.hp; still(B, P, 60, x, [], false); assert.equal(h - P.hp, hit, `stood at ${x}`); }
});
test('a blow does nothing once he is settled; one while he turns counts; and he braces', () => {
  const { B, P } = fresh(6); fight(B); until(B, P, 6, () => B.locked); let ev = blow(B, P, 1.6, -1); assert.equal(B.hp, H.hp); assert.ok(ev.some(e => e.type === 'miniOff') && !ev.some(e => e.type === 'hit'));
  until(B, P, 6, () => B.mode === 'stand'); blow(B, P, -8.6, 1); still(B, P, 20, 6); assert.equal(B.mode, 'hunt'); let n = 0; for (let k = 0; k < 14; k++){ ev = blow(B, P, 1.6, -1); if (ev.some(e => e.type === 'hit')) n++; still(B, P, 14, 1.6); } assert.equal(n, H.slow.many, 'so many blows to a turn'); assert.equal(B.hp, H.hp - n);
  const q = fresh(6); fight(q.B); until(q.B, q.P, 6, () => q.B.mode === 'stand' && q.B.t > 0 && q.B.fell); until(q.B, q.P, -5, () => q.B.mode === 'hunt'); n = 0; for (let k = 0; k < 8; k++){ if (blow(q.B, q.P, -1.6, 1).some(e => e.type === 'hit')) n++; still(q.B, q.P, 8, -1.6); } assert.ok(n >= 1 && n <= H.quick.many, `turning to a person there is less time: ${n}`);
});
test('a live chain cannot be used, and shocks; it cools', () => {
  const { B, P } = fresh(6); fight(B); const c = chainOn(B, -1); c.hot = 2; const ev = blow(B, P, -8.6, 1); assert.ok(ev.some(e => e.type === 'miniZap') && !ev.some(e => e.type === 'miniChain')); assert.equal(c.swing, 0); const h = P.hp; still(B, P, 1, 6, [], false); assert.equal(h - P.hp, 1); still(B, P, 130, 12); assert.equal(c.hot, 0); assert.ok(blow(B, P, -8.6, 1).some(e => e.type === 'miniChain'));
});
test('at half the storm strikes him, he cannot be hurt while it does, and from then there is a second bolt where his tail is', () => {
  const { B, P } = fresh(6); fight(B); B.mode = 'hunt'; B.took = 0; B.cap = 9; B.hp = H.hp / 2 + 1; const ev = []; blow(B, P, 1.6, -1, 1, ev); assert.equal(B.mode, 'live'); const hp = B.hp; blow(B, P, 1.6, -1, 2, ev); assert.equal(B.hp, hp); until(B, P, 6, () => B.phase === 2, ev); assert.ok(ev.some(e => e.type === 'miniStorm'));
  const f = []; until(B, P, 6, () => f.filter(e => e.type === 'miniBolt').length === 2, f); const [a, b] = f.filter(e => e.type === 'miniBolt').map(e => e.at.x - B.cx), face = B.rig.face; assert.ok(a * face > 2 && b * face < -2, `one each side: ${a.toFixed(1)}, ${b.toFixed(1)}`); assert.ok(b * face > -9);
});
test('he can be beaten by both ways, and not by standing and striking', () => {
  // round by round: a chain on his far side, then blows while he turns to it
  const { B, P } = fresh(3); fight(B); const ev = []; let n = 0; while (B.st === 'fight' && n++ < 40){ until(B, P, 9, () => B.mode === 'stand' || B.st !== 'fight', ev, 1500); const c = B.chains.find(q => !q.hot); if (!c){ still(B, P, 120, 14, ev); continue; } blow(B, P, c.m / 16 - 1, 1, 1, ev); still(B, P, 10, 1.6, ev); while (B.open()){ blow(B, P, 1.6, -1, 1, ev); still(B, P, 24, 1.6, ev); } }
  assert.equal(B.st, 'die'); assert.ok(n >= 4 && n < 20, `rounds: ${n}`); until(B, P, 9, () => B.st === 'dead', ev); assert.equal(ev.filter(e => e.type === 'miniDead').length, 1); assert.equal(ev.filter(e => e.type === 'miniDie').length, 1);
  const q = fresh(1.6); fight(q.B); let t = 0; while (q.P.hp > 35 && q.B.st === 'fight' && t++ < 9000){ if (t % 24 === 0) blow(q.B, q.P, 1.6, -1); still(q.B, q.P, 1, 1.6, [], q.P.roll > 0); } assert.equal(q.B.st, 'fight'); assert.ok(q.B.hp > H.hp * 0.7);
});
test('he waits to be met: seen from the landing, the fight is on the deck; leaving it ends it', () => {
  const { B, P } = fresh(); G.minimet = {}; B.reset(); const top = (n, ev = []) => { for (let k = 0; k < n; k++){ P.x = room.x0 + 2; P.y = B.floor + (DECK.land - DECK.floor) * T + 0.02; P.vx = P.vy = 0; B.step(P, dt, null, ev); } return ev; };
  const ev = []; let spark = 0, cloud = 0; for (let k = 0; k < 60 * 25 && !(B.saw && !B.toys.length); k++){ top(1, ev); if (B.toy) B.toy.kind === 'spark' ? spark++ : cloud++; } assert.ok(spark && cloud, 'two things blow over the deck'); assert.equal(ev.filter(e => e.type === 'miniBolt').length, 2, 'and are struck'); assert.equal(B.st, 'asleep'); assert.ok(B.peek(P), 'the view goes down to him'); assert.ok(B.alone, 'and nothing follows him in to it (main.js)');
  still(B, P, 2, -14, ev); assert.equal(B.st, 'fight'); assert.ok(ev.some(e => e.type === 'miniWake' && e.first)); assert.equal(B.peek(P), null); B.hp = 5; for (let k = 0; k < 120; k++){ P.x = room.x0 - 3; P.y = B.floor + 8; B.step(P, dt, null, ev); } assert.equal(B.st, 'asleep'); assert.equal(B.hp, H.hp); assert.equal(B.toys.length, 0, 'the storm is seen once');
  // through the planks: there is time to come back up
  fight(B); B.hp = 9; for (let k = 0; k < 60 * 5; k++){ P.x = B.cx; P.y = room.y0 + DECK.under * T; B.step(P, dt, null, ev); } assert.equal(B.st, 'fight'); for (let k = 0; k < 60 * 6; k++){ P.y = room.y0 + DECK.under * T; B.step(P, dt, null, ev); } assert.equal(B.st, 'asleep');
});
test('when he has fallen a mast stands in the crossing\'s last gap: from the old deck back up to the last plank, spar by spar', () => {
  fresh(); const S = LV.LEVEL.movers.filter(m => m.key === 'lookout').sort((a, b) => a.cy - b.cy); assert.equal(S.length, SPARS.length); const foot = (cr.ty0 + 2) * T, plank = (cr.ty0 + 38) * T; assert.equal(LV.tileAt(cr.tx0 + 70, cr.ty0 + 37), LV.LEDGE); assert.equal(LV.tileAt(cr.tx0 + 64, cr.ty0 + 1), LV.ROCK);
  let was = foot; for (const y of [...S.map(m => m.cy), plank]){ assert.ok(y - was <= 2.2 && y - was > 1, `a jump: ${(y - was).toFixed(2)}`); was = y; }
  // climbed, by jumping, with no glide and no rising air; and not before he has fallen
  for (const down of [false, true]){ LV.setGates(down ? { lookout: 1 } : {}); I.release(); const P = M.newPlayer((cr.tx0 + 63.5) * T, foot + 0.02); P.hp = P.maxHp = 40; let best = 0, n = 0;
    let next = 0, up = 0;   // (one spar at a time: he lands before he goes on)
    while (n++ < 60 * 25 && best < plank - 0.1){ if (P.grounded){ next = S.findIndex(m => P.y < m.cy - 0.1); best = Math.max(best, P.y); } const x = next < 0 ? (cr.tx0 + 69) * T : S[next].cx; I.hold('left', P.x > x + 0.15); I.hold('right', P.x < x - 0.15); if (P.grounded && Math.abs(P.x - x) < 1.4 && up < n - 24){ I.tap('jump'); up = n; } I.hold('jump', n - up < 20); for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); P.events.length = 0; }
    I.release(); assert.equal(best >= plank - 0.1, down, `${down}: up ${(best - foot).toFixed(2)} of ${plank - foot}`); if (!down) assert.ok(best < foot + 5); }
  G.gates = {}; LV.setGates();
});
test('the pin: rising air lifts faster, and no higher', () => {
  const run = pin => { I.release(); M.SIDE.pin = pin; const x = (cr.tx0 + 33.5) * T, U = M.newPlayer(x, (cr.ty0 + 3) * T); M.CAN.glide = true; U.hp = U.maxHp = 40; U.glide = true; U.vy = 1; let top = 0, at = 0; I.hold('jump', true); for (let k = 0; k < 480; k++){ M.stepPlayer(U, 1 / 120); U.x = x; I.endFrame(); if (!at && U.y > (cr.ty0 + 18) * T) at = k; top = Math.max(top, U.y); } I.release(); return { at, top }; };
  const g = M.CAN.glide, a = run(false), b = run(true); M.SIDE.pin = false; M.CAN.glide = g; assert.ok(a.at && b.at && b.at < a.at * 0.92, `${a.at} and ${b.at}`); assert.ok(b.top < a.top + 0.6, `${a.top.toFixed(2)} and ${b.top.toFixed(2)}`);
});
test('fallen, he stays fallen; every piece of him has a picture, and there is room in the mesh for them all', () => {
  G.mini = { lookout: 1 }; const A = makeLookout(null, null); assert.equal(A.st, 'dead'); assert.equal(A.hud(), null); G.mini = {};
  let most = 0; for (const m in POSES){ const r = new LookoutRig(); r.play(m); for (let k = 0; k < 300; k++){ r.step(dt); most = Math.max(most, r.parts.length); for (const q of r.parts){ assert.ok(ATLAS.at[q[0]], q[0]); assert.ok(q.slice(1).every(v => typeof v !== 'number' || Number.isFinite(v)), `${m} ${q[0]}`); } } } assert.ok(most > 100 && most < 160, `${most}`);
  const chest = LV.LEVEL.marks.find(m => m.type === 'chest' && m.holds === 'relic:pin'); assert.equal(chest.prize, 'lookout'); assert.ok(fs.existsSync(new URL('../assets/side/px_lookout/face.png', import.meta.url)));
});
