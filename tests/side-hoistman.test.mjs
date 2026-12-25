// The Hoistman (phase 21, build 141; src/side/hoistman.js, regions/windingshaft.js): the only way to him is in the kibble, and
// he lets go of what he finds in it; the rope on him takes most of a blow. Fought here with the hero's real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeHoistman, HOIST: H, EDGE, WALL, WATER, BANK } = await import('../src/side/hoistman.js'), { SHAFT, DOORS, openAt } = await import('../src/side/regions/windingshaft.js'), { ATLAS } = await import('../src/side/hoistman-atlas.js'), { HoistmanRig, POSES } = await import('../src/side/hoistman-rig.js');
LV.loadLevel(9); LV.setGates(); const T = LV.T, dt = 1 / 60, room = LV.LEVEL.rooms.find(r => r.mini === 'hoistman'), drop = LV.LEVEL.rooms.find(r => r.name === 'drop');
const names = ev => ev.map(e => e.type), KEYS = ['left', 'right', 'down', 'jump'];
const fresh = (o = {}) => { G.mini = {}; G.minimet = o.first ? {} : { hoistman: 1 }; delete o.first; G.gates = {}; LV.setGates(); LV.PHASE.t = clock.t = 0; I.release(); const B = makeHoistman(null, null), P = M.newPlayer(B.cx - 1, B.floor + BANK / 16 + 0.02); P.hp = P.maxHp = 60; Object.assign(B, o); return { B, P, r: B.rig, ev: [] }; };
const X = q => (q.P.x - q.B.cx) * 16, Y = q => (q.P.y - q.B.floor) * 16, put = (q, x, y) => { q.P.x = q.B.cx + x / 16; q.P.y = q.B.floor + y / 16 + 0.02; q.P.vx = q.P.vy = 0; q.P.ride = null; q.P.grounded = false; };
// a step of the world, he doing what `keys` says
const step = (q, keys = '') => { for (const k of KEYS) I.hold(k, keys.includes(k)); if (keys.includes('tap')) I.tap('jump'); for (let s = 0; s < 2; s++){ M.stepPlayer(q.P, dt / 2); clock.t += dt / 2; LV.PHASE.t += dt / 2; } I.endFrame(); q.P.events.length = 0; q.B.step(q.P, dt, null, q.ev); };
const until = (q, fn, keys = '', max = 30) => { let n = 0; while (!fn() && n++ < max * 60) step(q, typeof keys === 'function' ? keys(n) : keys); assert.ok(n < max * 60, `it comes: ${fn} (${q.B.st}, ${q.B.mode} ${q.B.leg}, at ${X(q).toFixed()}, ${Y(q).toFixed()})`); return n * dt; };
const boarded = q => { put(q, q.r.kibAt.x, q.r.kibAt.y + 6); until(q, () => q.B.rides); };
// he is out over the side of it, to his stage
const leap = q => { until(q, () => q.P.grounded && !q.B.rides && Math.abs(Y(q)) < 2 && X(q) < EDGE, n => n < 3 ? 'jump tap left' : n < 22 ? 'jump left' : 'left', 4); };
const blow = (q, dmg = 1) => { const n = q.ev.length; q.P.face = Math.sign(q.r.wx - X(q)) || -1; q.B.strike(q.P, 2.1, dmg, q.ev); return q.ev.slice(n); };
const met = (o = {}) => { const q = fresh({ st: 'fight', ...o }); if (o.phase === 2) q.r.burst = true; return q; };
const rope = (q, L) => { q.r.L = L; q.r.K.len = L; q.r.K.x = null; q.r.haul = 0; for (let k = 0; k < 40; k++) q.r.step(dt); q.r.L = L; };

test('the winding-shaft: in the rock beside the drop; in at the foot off a stage of the camp; his stage too high to climb to; his planks held by the rock', () => {
  assert.equal(room.tx0, drop.tx1); assert.equal(room.w || room.tx1 - room.tx0, 40); assert.equal(room.ty1 - room.ty0, 46);
  for (let x = drop.tx0 + 31; x < room.tx0 + SHAFT.bankTo; x++){ const y = drop.ty0 + DOORS.foot; assert.equal(LV.tileAt(x, y - 1), LV.ROCK, `floor ${x}`); for (let k = 0; k < 4; k++) assert.equal(LV.tileAt(x, y + k), LV.EMPTY, `way ${x},${k}`); }
  assert.equal(drop.ty0 + DOORS.foot, room.ty0 + SHAFT.bank); assert.ok((SHAFT.stage - SHAFT.bank) * T > 1.55 + 1.35 + 1.5, 'more than both his jumps and the reach of his hands');
  for (let c = 0; c <= SHAFT.plank[1]; c++) assert.equal(LV.tileAt(room.tx0 + c, room.ty0 + SHAFT.stage - 1), LV.ROCK); assert.equal(LV.tileAt(room.tx0 + SHAFT.plank[0] - 1, room.ty0 + SHAFT.stage - 2), LV.ROCK, 'the planks come out of the rock'); assert.ok(!openAt(SHAFT.wall, 30));
  assert.ok(SHAFT.water === SHAFT.bank - 1, 'the bank a step over the water'); assert.ok((SHAFT.water - SHAFT.bed) * T > 3, 'and it is deep');
});
test('before he is met: up with it, a look in, and nobody; let down once, and let go of the next time', () => {
  const q = fresh({ first: 1 }); put(q, -40, BANK); let out = 0, most = 0, least = 999; for (let k = 0; k < 60 * 45; k++){ step(q); most = Math.max(most, q.r.L); least = Math.min(least, q.r.L); } const N = names(q.ev); assert.equal(q.B.st, 'asleep'); assert.ok(most >= H.rope - 3 && least <= H.top + 1); out = N.filter(e => e === 'miniDrop').length; assert.ok(out >= 1 && q.B.turns > out, `${out} of ${q.B.turns}`); assert.ok(!N.includes('miniWake'));
});
test('he hauls up whatever is in it, and is met when he sees who it is; the way in to it is a hop from the bank', () => {
  const q = fresh({ first: 1 }); until(q, () => q.B.leg === 'wait'); until(q, () => q.B.rides, n => X(q) < 6 ? 'right' : X(q) < q.r.kibAt.x - 4 ? (n % 30 < 2 ? 'right jump tap' : 'right jump') : '', 9); assert.ok(Y(q) < -90); until(q, () => q.B.mode === 'look'); assert.equal(q.B.st, 'asleep'); assert.ok(q.B.rides && Y(q) > 0, 'over the level of his stage'); until(q, () => q.B.st === 'fight'); assert.equal(q.ev.find(e => e.type === 'miniWake').first, true); assert.ok(names(q.ev).includes('miniSeen'));
});
test('the let-go is told, and long enough before: his mouth comes open, and it is the better part of a second', () => {
  const q = met({ mode: 'wait', met: 1 }); rope(q, H.rope); boarded(q); until(q, () => q.B.mode === 'loose'); q.ev.length = 0; const t = until(q, () => names(q.ev).includes('miniDrop')); assert.ok(t > 0.7, `${t}`); assert.ok(names(q.ev).includes('miniPawl'), 'and it is heard');
});
test('who stays in it goes down with it, into the water, unhurt; and is hauled up again', () => {
  const q = met({ mode: 'wait' }); rope(q, H.rope); boarded(q); const hp = q.P.hp; until(q, () => names(q.ev).includes('miniSplash') && q.r.L > 140); assert.ok(q.B.rides, 'still in it'); assert.equal(q.P.hp, hp); assert.ok(Y(q) < -80); until(q, () => q.B.mode === 'haul'); until(q, () => q.B.mode === 'look'); assert.equal(q.P.hp, hp);
});
test('he can be out of it on to the stage while he is being looked at; and it falls without him, and all the rope with it', () => {
  const q = met({ mode: 'wait' }); rope(q, H.rope); boarded(q); until(q, () => q.B.mode === 'look' && q.r.t > 1.4); leap(q); until(q, () => q.B.mode === 'bare' || q.B.mode === 'cover'); assert.ok(q.r.bare > 0.9);
});
test('wound, the rope takes most of a blow; with it all out a blow tells in full; and he hauls to cover himself', () => {
  const q = met({ mode: 'work' }); rope(q, H.top); put(q, 6, 0); step(q); let hp = q.B.hp; let e = blow(q, 2); assert.ok(Math.abs(hp - q.B.hp - 2 * H.cold) < 1e-6); assert.ok(names(e).includes('miniThud') && !names(e).includes('hit'));
  const b = met({ mode: 'bare' }); rope(b, H.rope); put(b, 6, 0); step(b); hp = b.B.hp; e = blow(b, 2); assert.equal(hp - b.B.hp, 2); assert.ok(names(e).includes('hit')); assert.equal(b.B.mode, 'struck'); const t = until(b, () => b.r.bare <= H.bare); assert.ok(t > 1.5 && t < 5, `time to strike him: ${t.toFixed(1)}`); until(b, () => b.B.mode === 'work'); assert.ok(b.r.L <= H.top + 1);
});
test('blow on blow does not hold him for good: he hauls through them', () => {
  const q = met({ mode: 'bare', hp: 500 }); rope(q, H.rope); put(q, 6, 0); let n = 0, t = 0; while (q.B.mode !== 'work' && t++ < 60 * 12){ step(q); if (t % 24 === 0 && names(blow(q)).includes('hit')) n++; } assert.ok(q.B.mode === 'work'); assert.ok(n >= 6 && n < 18, `${n} told in full`);
});
test('the crank: told; it takes whoever stands before him; the second blow goes over whoever is down', () => {
  for (const [keys, want] of [['', 1], ['down', 1]]){ const q = met({ mode: 'still' }); rope(q, H.top); put(q, 24, 0); for (let k = 0; k < 6; k++) step(q); q.r.play('crank'); q.B.mode = 'crank'; const hp = q.P.hp; let when = 0, t = 0; while (q.B.mode === 'crank' && t < 4){ q.P.x = q.B.cx + 24 / 16; if (q.r.t > 1.2) q.P.inv = 0; else if (keys) q.P.inv = 9; step(q, keys); t += dt; if (!when && q.P.hp < hp) when = q.r.t; } if (!keys){ assert.ok(when > 0.6, `told: ${when}`); assert.ok(hp - q.P.hp >= want); } else assert.equal(hp - q.P.hp, 0, 'down, the second is over him'); }
  const q = met({ mode: 'still' }); rope(q, H.top); put(q, -70, 0); for (let k = 0; k < 6; k++) step(q); q.r.play('crank'); q.B.mode = 'crank'; const hp = q.P.hp; until(q, () => q.B.mode !== 'crank'); assert.equal(q.P.hp, hp, 'and it is before him, not behind');
});
test('the kibble, sent along his stage: whoever stands is put in the shaft; whoever is down is not, and then it has all his rope out', () => {
  for (const down of [0, 1]){ const q = met({ mode: 'still' }); rope(q, 20); put(q, 14, 0); for (let k = 0; k < 6; k++) step(q, down ? 'down' : ''); q.r.play('sweep'); q.B.mode = 'sweep'; q.B.hit = 0; const hp = q.P.hp; let when = 0, bare = 0; for (let k = 0; k < 60 * 2.4; k++){ step(q, down ? 'down' : ''); bare = Math.max(bare, q.r.bare); if (!when && q.P.hp < hp) when = q.r.t; }
    if (!down){ assert.ok(when > 0.9, `told: ${when}`); assert.equal(hp - q.P.hp, 2); assert.ok(Y(q) < -20 || X(q) > EDGE, 'over the edge'); until(q, () => q.B.mode === 'wait'); assert.ok(q.r.L >= H.rope - 3, 'and he lets it down for him'); assert.ok(q.P.hp > 0); }
    else { assert.equal(q.P.hp, hp); assert.ok(names(q.ev).includes('miniDrop')); assert.ok(bare > 0.9); } }
  const b = met({ mode: 'still' }); rope(b, 20); put(b, -70, 0); for (let k = 0; k < 6; k++) step(b); b.r.play('sweep'); b.B.mode = 'sweep'; b.B.hit = 0; const hp = b.P.hp; until(b, () => b.r.t > 1); assert.equal(hp - b.P.hp, 2, 'behind him is where he draws it in');
});
test('a fall from his stage is into the water; he can get out at the bank, or into the kibble from the water', () => {
  for (const wind of [false, true]){ M.CAN.glide = wind; const q = met({ mode: 'wait' }); rope(q, H.rope); q.B.leg = 'wait'; put(q, 100, 20); const hp = q.P.hp; until(q, () => q.P.swim); assert.equal(q.P.hp, hp); until(q, () => q.B.rides, () => (X(q) > q.r.kibAt.x + 3 ? 'left ' : X(q) < q.r.kibAt.x - 3 ? 'right ' : '') + (wind ? 'jump' : ''), 8); assert.equal(q.P.hp, hp);
    const b = fresh(); b.B.leg = 'up'; put(b, 40, -120); until(b, () => b.P.grounded && Math.abs(Y(b) - BANK) < 3 && X(b) < 16, n => 'left jump' + (n % 24 === 0 ? ' tap' : ''), 8); } M.CAN.glide = false;
});
test('at half every lashing on him goes: he cannot be hurt while it does, and whoever is on his stage is put over the edge, unhurt', () => {
  const q = met({ mode: 'bare', hp: H.hp / 2 + 0.5 }); rope(q, H.rope); put(q, 6, 0); step(q); blow(q, 1); assert.ok(q.B.halved); until(q, () => q.B.mode === 'half'); const hp = q.B.hp, own = q.P.hp; q.P.inv = 0; blow(q, 3); assert.equal(q.B.hp, hp); until(q, () => names(q.ev).includes('miniLash')); until(q, () => q.P.swim); assert.equal(q.P.hp, own); until(q, () => q.B.phase === 2); assert.ok(q.r.burst);
});
test('and from then he swings it, wall to wall, and never against one; there is a time to be out of it before it goes', () => {
  const q = met({ mode: 'wait', phase: 2, halved: true }); rope(q, H.rope); boarded(q); let lo = 999, hi = -999, near = 0; until(q, () => { const k = q.r.kibAt; assert.ok(k.x + 27 <= WALL, `the wall: ${k.x.toFixed()} at ${q.r.L.toFixed()}`); if (k.y < 0) assert.ok(k.x - 25 > EDGE - 8, `his planks: ${k.x.toFixed()}, ${k.y.toFixed()}`); if (q.r.L < H.top + 2){ lo = Math.min(lo, k.x); hi = Math.max(hi, k.x); if (k.x < 90) near += dt; } return names(q.ev).includes('miniDrop'); }); assert.ok(hi > 115 && lo < 80, `${lo.toFixed()} to ${hi.toFixed()}`); assert.ok(near > 0.8, `near enough for ${near.toFixed(1)} s`); assert.ok(q.B.rides);
  const b = met({ mode: 'wait', phase: 2, halved: true }); rope(b, H.rope); boarded(b); until(b, () => b.r.L < H.top + 1 && b.r.kibAt.x < 85 && b.B.rides); leap(b); until(b, () => b.r.bare > 0.9 && !b.r.run);
});
test('his end: three rings of his own bell, one last load, and it is held; whoever gets in is not let go of, and he has had one back', () => {
  const q = met({ mode: 'work', hp: 0.3, phase: 2, halved: true }); rope(q, H.top); put(q, 6, 0); step(q); blow(q, 2); assert.equal(q.B.st, 'die'); q.P.inv = 0; const own = q.P.hp; until(q, () => q.B.st === 'dead'); const N = names(q.ev); assert.equal(N.filter(e => e === 'miniDing').length, 3); assert.equal(N.filter(e => e === 'miniDie').length, 1); assert.equal(N.filter(e => e === 'miniDead').length, 1); assert.equal(q.P.hp, own); assert.ok(q.r.L <= H.top + 1 && q.r.lit);
  for (let k = 0; k < 60 * 6; k++) step(q); assert.equal(q.B.one, 0, 'he waits'); boarded(q); until(q, () => q.B.one === 1); assert.ok(q.B.rides && Y(q) > -14, 'a hop below his stage'); assert.ok(!names(q.ev).slice(N.length).includes('miniDrop')); until(q, () => q.r.L >= H.rope - 2 && q.B.rides, '', 9); assert.ok(Y(q) < -90, 'and down, if he likes');
});
test('it is a lift from then on: it comes for whoever is at the foot, and carries him to the stage; and his door is open', () => {
  const q = fresh(); G.mini = { hoistman: 1 }; q.B.reset(); q.r = q.B.rig; assert.equal(q.B.st, 'dead'); assert.equal(q.B.hud(), null); assert.equal(q.B.one, 1); put(q, 0, BANK); until(q, () => q.r.L >= H.rope - 2, '', 8); until(q, () => q.B.rides, n => X(q) < q.r.kibAt.x - 4 ? (X(q) > 6 && n % 30 < 2 ? 'right jump tap' : 'right jump') : '', 9); until(q, () => q.r.L <= H.top + 1 && Y(q) > -14, '', 8); leap(q); assert.ok(q.P.hp === 60);
  for (const open of [false, true]){ LV.setGates(open ? { hoistman: 1 } : {}); put(q, -60, 0); until(q, () => q.P.grounded); for (let k = 0; k < 60 * 5; k++) step(q, 'left'); const c = (q.P.x - drop.x0) / T; assert.equal(c < DOORS.gate[0], open, `door ${open}: column ${c.toFixed()}`); } LV.setGates(); G.mini = {};
});
test('leaving ends it: he goes back to his work, whole', () => {
  const q = met({ mode: 'work', hp: 9 }); rope(q, H.top); put(q, -300, BANK); for (let k = 0; k < 60 * 2; k++) step(q); assert.equal(q.B.st, 'asleep'); assert.equal(q.B.hp, H.hp); assert.equal(q.B.phase, 1);
});
test('the Hook in his chest: cold air lifts whoever has it, and only holds him back who has not', () => {
  const chest = LV.LEVEL.marks.find(m => m.type === 'chest' && m.holds === 'relic:hook'); assert.equal(chest.prize, 'hoistman'); const u = LV.LEVEL.updrafts.find(q => q.cold), rise = {};
  for (const hook of [false, true]){ M.SIDE.hook = hook; M.CAN.glide = true; I.release(); const P = M.newPlayer((u.x0 + u.x1) / 2, u.y0 + 8); P.hp = 9; P.grounded = false; const y = P.y; for (let k = 0; k < 90; k++){ I.hold('jump', true); M.stepPlayer(P, dt); I.endFrame(); P.events.length = 0; } rise[hook] = P.y - y; } M.SIDE.hook = false; M.CAN.glide = false; I.release(); assert.ok(rise[false] < 0 && rise[true] > 2, JSON.stringify(rise));
});
test('his face in the book; every piece of him has a picture, and there is room in the mesh for them all; and all he says is heard', () => {
  assert.ok(fs.existsSync(new URL('../assets/side/px_hoistman/face.png', import.meta.url))); let most = 0; for (const m in POSES) for (const burst of [false, true]){ const r = new HoistmanRig(); r.burst = burst; r.lit = 1; r.play(m); for (let k = 0; k < 600; k++){ r.step(dt); most = Math.max(most, r.parts.length); for (const q of r.parts){ assert.ok(ATLAS.at[q[0]], q[0]); assert.ok(Number.isFinite(q[1] + q[2] + q[3]), `${m} ${q[0]}`); } } } assert.ok(most > 150 && most <= 300, `${most}`);
  const main = fs.readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), mine = fs.readFileSync(new URL('../src/side/hoistman.js', import.meta.url), 'utf8'); for (const [, e] of mine.matchAll(/'(mini[A-Z][a-zA-Z]*)'/g)) assert.ok(main.includes(`case '${e}'`), e); assert.ok(/SIDE\.hook = has\('hook'\)/.test(main));
});
