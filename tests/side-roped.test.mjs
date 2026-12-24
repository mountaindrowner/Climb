// The Roped (phase 21, build 137; src/side/roped.js, regions/ropebridge.js): three on one rope, on a bridge open at both ends.
// One over is hauled back; two over take the third. Fought here with his real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeRoped, ROPED: H, EDGE, DROP } = await import('../src/side/roped.js'), { BRIDGE } = await import('../src/side/regions/ropebridge.js');
LV.loadLevel(2); LV.setGates(); const T = LV.T, dt = 1 / 60;
const fresh = (x = 0) => { G.mini = {}; G.minimet = { roped: 1 }; G.gates = {}; LV.setGates(); LV.RULE.fallen = false; const B = makeRoped(null, null), P = M.newPlayer(B.cx + x / 16, B.floor + 0.02); P.hp = P.maxHp = 40; I.release(); for (let k = 0; k < 20; k++) M.stepPlayer(P, 1 / 120); P.events.length = 0; return { B, P }; };
const step = (B, P, ev = []) => { for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); P.events.length = 0; B.step(P, dt, null, ev); return ev; };
const still = (B, P, n, x = 0, ev = []) => { for (let k = 0; k < n; k++){ P.x = B.cx + x / 16; P.y = B.floor + 0.02; P.vx = P.vy = 0; P.inv = 9; B.step(P, dt, null, ev); } return ev; };
const fight = B => { B.st = 'fight'; B.woke = 0; };
// strike the climber K until he is over (from inside, pushing out to the side S)
const push = (B, P, k, s, max = 60) => { const c = B.C[k], ev = []; for (let n = 0; n < max && c.state === 'up'; n++){ B.strike({ ...P, x: B.cx + c.X / 16 - s, y: B.floor, face: s }, 0.4, 2, ev); still(B, P, 6, 0, ev); } return ev; };
const col = c => (LV.LEVEL.rooms.find(r => r.name === 'ropeway').tx0 + c + 0.5) * T;

test('the bridge: three spans, open between; nothing over the long one, and planks under both its ends', () => {
  const { B } = fresh(), y = B.floor - 0.1; const under = c => { const t = LV.tileAt(Math.floor(col(c) / T), Math.floor(y / T)); return t === LV.LEDGE; };
  for (const [a, b] of [BRIDGE.west, BRIDGE.mid, BRIDGE.east]) for (let c = a; c <= b; c++) assert.ok(under(c), `plank ${c}`);
  for (let c = BRIDGE.west[1] + 1; c < BRIDGE.mid[0]; c++) assert.ok(!under(c), `gap ${c}`); for (let c = BRIDGE.mid[1] + 1; c < BRIDGE.east[0]; c++) assert.ok(!under(c), `gap ${c}`);
  for (let c = BRIDGE.mid[0]; c <= BRIDGE.mid[1]; c++) for (let h = 0; h < 11; h++) assert.ok(!LV.solidAt(col(c), B.floor + (h + 0.5) * T), `${c},${h}`);
  for (const s of [-1, 1]){ const x = B.cx + s * (EDGE + 20) / 16; let d = 0; while (d < 20 && !LV.solidAt(x, B.floor - 0.6 - d * T) && LV.tileAt(Math.floor(x / T), Math.floor((B.floor - 0.6 - d * T) / T)) !== LV.LEDGE) d++; assert.ok(d < 15, 'something under the end ' + s); }
});
test('one over is hauled back while two stand: every time, at either end, whichever it is', () => {
  for (const k of [0, 1, 2]) for (const s of [-1, 1]){ const { B, P } = fresh(); fight(B); const c = B.C[k]; if (k === 1){ B.C[0].X = -s * 40; B.C[2].X = -s * 60; c.X = s * 60; } else { c.X = s * 90; B.C[1].X = s * 20; B.C[2 - k].X = -s * 50; } still(B, P, 2);
    push(B, P, k, s); assert.notEqual(c.state, 'up', `${k} ${s} goes over`); let n = 0; while (!B.hauls && n < 60 * 25){ still(B, P, 1); n++; } assert.equal(B.hauls, 1, `${k} ${s} is hauled back`); assert.ok(B.C.every(o => o.state === 'up')); assert.equal(B.st, 'fight'); assert.ok(n > 60 * 5, `time to do something about it: ${(n / 60).toFixed(1)}`); }
});
test('two over take the third: he drives in what he has, and goes; they end sat under the bridge, and it is done', () => {
  for (const s of [-1, 1]){ const { B, P } = fresh(); fight(B); const S = s > 0 ? [2, 1] : [0, 1]; B.C[2].X = s * 90; B.C[0].X = -s * 60; if (s < 0){ B.C[0].X = s * 90; B.C[2].X = -s * 60; } B.C[1].X = 0; still(B, P, 2); const ev = push(B, P, S[0], s); let n = 0; while (B.C[S[0]].state !== 'hang' && n++ < 300) still(B, P, 1, 0, ev);
    const last = B.C.find(c => !S.includes(c.k)); ev.push(...push(B, P, S[1], s)); assert.notEqual(B.C[S[1]].state, 'up', 'the second is over'); for (n = 0; n < 60 * 20 && B.st !== 'dead'; n++) still(B, P, 1, 0, ev);
    assert.equal(B.st, 'dead'); assert.equal(B.hauls, 0); assert.equal(B.pin, last.k, 'the last is the one the stake holds'); const what = ev.map(e => e.type); assert.ok(what.indexOf('miniBite') >= 0 && what.indexOf('miniBite') < what.indexOf('miniDie') && what.indexOf('miniDie') < what.indexOf('miniDead')); assert.equal(what.filter(q => q === 'miniDead').length, 1);
    assert.equal(B.mark, (s > 0 ? 2 : 1) + 2 * last.k); still(B, P, 200); const at = B.C.map(c => c.X * s).sort((a, b) => a - b); for (const c of B.C) assert.equal(c.state, 'sat'); assert.ok(at[1] - at[0] > 36 && at[2] - at[1] > 36, 'apart: ' + at.map(Math.round));
    // and so it is found, in a game taken up again
    G.mini = { roped: B.mark }; const A = makeRoped(null, null); assert.equal(A.st, 'dead'); assert.ok(A.C.every(c => c.state === 'sat')); assert.deepEqual(A.C.map(c => Math.round(c.X)), B.C.map(c => Math.round(c.X))); G.mini = {}; }
});
test('the last struck over before the weight is on the rope: it is done all the same', () => {
  for (const s of [-1, 1]) for (const gap of [0, 4, 20, 40]){ const { B, P } = fresh(); fight(B); const a = s > 0 ? 2 : 0; B.C[a].X = s * 90; B.C[1].X = s * 40; B.C[2 - a].X = -s * 20; still(B, P, 2); push(B, P, a, s); let n = 0; while (B.C[a].state !== 'hang' && n++ < 300) still(B, P, 1);
    for (const k of [1, 2 - a]){ const c = B.C[k]; c.foot = 0.5; for (let q = 0; q < 40 && c.state === 'up' && c.act !== 'last'; q++){ B.strike({ ...P, x: B.cx + c.X / 16 - s, y: B.floor, face: s }, 0.4, 3, []); still(B, P, 2); } still(B, P, gap); } for (n = 0; n < 60 * 20 && B.st !== 'dead'; n++) still(B, P, 1); assert.equal(B.st, 'dead', `${s} ${gap}: ${B.C.map(c => c.state)}`); }
});
test('striking the one who hangs keeps him down; what is told first can be stood clear of', () => {
  const run = hit => { const { B, P } = fresh(); fight(B); B.C[2].X = 90; still(B, P, 2); push(B, P, 2, 1); let n = 0; while (!B.hauls && n < 60 * 40){ if (hit && n % 40 === 0 && B.C[2].state === 'hang') B.strike({ ...P, x: B.cx + EDGE / 16 - 0.4, y: B.floor, face: 1 }, 2.1, 1, []); still(B, P, 1); n++; } return n; };
  const a = run(true), b = run(false); assert.ok(a > b + 60 && a < 60 * 30, `${(a / 60).toFixed(1)} against ${(b / 60).toFixed(1)}`);   // for a while, and not for ever
  assert.ok(H.axe.at >= 0.6 && H.shove.at >= 0.6 && H.stake.at >= 0.6 && H.rope.warn >= 0.5 && H.gust.flat >= 1.2);
});
test('the shove: no heart, and it puts him off his feet; a block or the Pad takes most of it', () => {
  const run = o => { const { B, P } = fresh(30); fight(B); B.C[1].X = 0; B.C[0].X = -90; B.C[2].X = -60; B.C[1].turn(1); M.SIDE.pad = !!o.pad; const was = P.hp; let far = 0; B.windIn = 99; B.C[1].act = 'strike'; B.C[1].play('shove'); B.C[1].hit = false; B.C[1].said = false; for (let k = 0; k < 90; k++){ if (o.block){ I.hold('block', true); P.face = -1; } step(B, P); far = Math.max(far, P.x - B.cx); B.C[0].act = B.C[2].act = 'brace'; } I.release(); M.SIDE.pad = false; assert.equal(P.hp, was, 'no heart'); return far - 30 / 16; };
  const a = run({}), b = run({ block: true }), c = run({ pad: true }); assert.ok(a > 2, `${a}`); assert.ok(b < a * 0.7, `${b}`); assert.ok(c < a * 0.7, `${c}`);
});
test('the rope drawn straight takes who stands in it, and not who is off the planks', () => {
  for (const up of [false, true]){ const { B, P } = fresh(0); fight(B); B.phase = 2; B.ropeIn = 0; B.windIn = 99; let met = false; const was = P.hp; for (let k = 0; k < 60 * 8 && !(met && !B.taut); k++){ P.x = B.cx; P.vx = 0; const ev = []; if (up && B.taut && B.taut.st === 'warn' && B.taut.t > H.rope.warn - 0.15 && P.grounded) I.tap('jump'); I.hold('jump', up); for (const c of B.C) if (c.act === 'strike') c.hit = true; step(B, P, ev); if (B.taut) met = true; } I.release(); assert.ok(met, 'they draw it'); assert.equal(P.hp < was, !up, up ? 'jumped' : 'stood'); }
});
test('off the bridge is not the end: from the shelf there is a way back up, at any time, and they wait', () => {
  const { B } = fresh(); const back = P => { let best = -99; for (let t = 0; t < 22; t += dt){ const rx = P.x - B.room.x0; I.hold('jump', true); if (P.y < B.floor - 3.8){ I.hold('left', rx > 4.4); I.hold('right', rx < 3.4); if (P.grounded && rx < 6.2) I.tap('jump'); else if (!P.grounded && P.vy < 1 && P.airJumps) I.tap('jump'); } else { I.hold('left', rx > 4.2); I.hold('right', false); if (P.grounded) I.tap('jump'); else if (P.vy < 1 && P.airJumps) I.tap('jump'); } for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; } I.endFrame(); if (P.grounded) best = Math.max(best, P.y); if (best >= B.floor - 0.6) return true; } return false; };
  for (const x of [-EDGE - 10, EDGE + 40]){ I.release(); const P = M.newPlayer(B.cx + x / 16, B.floor - DROP / 16 + 0.1); P.hp = P.maxHp = 40; assert.ok(back(P), `from ${x}`); } I.release();
  const { B: C, P } = fresh(); fight(C); for (let k = 0; k < 60 * 8; k++){ P.x = C.cx; P.y = C.floor - DROP / 16; P.inv = 9; C.step(P, dt, null, []); } assert.equal(C.st, 'fight', 'eight seconds below'); P.x = C.cx + 60; P.y = C.floor + 0.02; for (let k = 0; k < 60 * 3; k++) C.step(P, dt, null, []); assert.equal(C.st, 'asleep', 'gone from the room');
});
// (with the second jump he can do without it; with the one jump it is the way)
test('their rope is a way up from the shelf once they are down, a jump at a time, and not before', () => {
  const { B } = fresh(); const climb = side => { LV.setGates(side ? { roped: 1 } : {}); LV.PHASE.all = false; if (side){ G.mini = { roped: side === 1 ? 6 : 5 }; makeRoped(null, null); } let best = -99; const s = side || 1, foot = B.floor - DROP / 16;
    for (const x0 of [EDGE - 16, EDGE - 4, EDGE + 6]) for (const go of [0, 0.15, 0.3]){ const Q = M.newPlayer(B.cx + s * x0 / 16, foot + 0.05); Q.hp = 40; I.release(); let t = 0; for (let f = 0; f < 260; f++){ const d = (B.cx + s * (EDGE + 4) / 16) - Q.x; I.hold('right', t > go && d > 0.15); I.hold('left', t > go && d < -0.15); if (Q.grounded){ I.tap('jump'); } I.hold('jump', true); Q.airJumps = 0; for (let q = 0; q < 2; q++){ M.stepPlayer(Q, 1 / 120); clock.t += 1 / 120; LV.PHASE.t += 1 / 120; t += 1 / 120; } I.endFrame(); if (Q.grounded) best = Math.max(best, Q.y); } } I.release(); return best - foot; };
  const no = climb(0), e = climb(1), w = climb(-1); assert.ok(no < 5.5, `before: ${no.toFixed(1)}`); assert.ok(e > 6, `after, east: ${e.toFixed(1)}`); assert.ok(w > 6, `after, west: ${w.toFixed(1)}`); G.mini = {}; LV.setGates();
});
test("the Climbers' Stake: once a rest, the first spikes put him back where he stood, unhurt", () => {
  let at = null; LV.loadLevel(0); LV.setGates(); const L = LV.LEVEL; for (let y = 2; y < L.H - 4 && !at; y++) for (let x = 3; x < L.W - 3 && !at; x++) if ([-1, 0, 1].every(d => LV.tileAt(x + d, y) === LV.SPIKES && !LV.solidAt((x + d + 0.5) * T, (y + 3) * T))) at = [(x + 0.5) * T, (y + 1) * T];
  assert.ok(at, 'there are spikes somewhere'); const run = on => { const P = M.newPlayer(at[0], at[1] + 0.6); P.hp = P.maxHp = 5; P.stoodAt = { x: at[0] + 3, y: at[1] + 2 }; P.airTop = P.y; M.SIDE.stake = on; I.release(); const seen = []; for (let k = 0; k < 90; k++){ M.stepPlayer(P, 1 / 120); seen.push(...P.events.map(e => e.type)); P.events.length = 0; if (seen.includes('staked') || P.hp < 5) break; } const r = { hp: P.hp, seen, x: P.x, left: M.SIDE.stake }; M.SIDE.stake = false; return r; };
  const a = run(false), b = run(true); assert.ok(a.hp < 5, 'spikes hurt'); assert.equal(b.hp, 5); assert.ok(b.seen.includes('staked')); assert.ok(Math.abs(b.x - at[0] - 3) < 0.5); assert.equal(b.left, false, 'spent'); LV.loadLevel(2); LV.setGates();
});
test('their pieces: every one in the picture, and room for them in the mesh', async () => {
  const { ATLAS } = await import('../src/side/roped-atlas.js'), { B, P } = fresh(); fight(B); let most = 0, rope = 0; const look = () => { for (const c of B.C){ const w = c.world(); most = Math.max(most, w.length); for (const q of w) assert.ok(ATLAS.at[q[0]], q[0]); } const r = B.ropes; rope = Math.max(rope, r.length); for (const q of r) assert.ok(ATLAS.at[q[0]], q[0]); };
  for (let k = 0; k < 400; k++){ still(B, P, 1, 30); look(); } B.C[2].X = 90; push(B, P, 2, 1); for (let k = 0; k < 200; k++){ still(B, P, 1); look(); } push(B, P, 1, 1); for (let k = 0; k < 900; k++){ still(B, P, 1); look(); } assert.ok(most > 40 && most <= 80, `${most}`); assert.ok(rope <= 90, `${rope}`);
});
