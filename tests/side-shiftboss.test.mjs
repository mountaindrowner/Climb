// The Shift-boss (phase 21, build 144; src/side/shiftboss.js, regions/shuntingyard.js): the cart goes where the points send it,
// and he never minds them. Fought here with the hero's real moves and no screen (helpers/shiftboss-bot.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G, RELICS } = await import('../src/side/state.js');
LV.loadLevel(6); LV.setGates();
const { BOSS: H, SPUR, STOP, LEV, NOSE, PIT, DEEP, UP } = await import('../src/side/shiftboss.js'), { YARD, LINE, tileOf } = await import('../src/side/regions/shuntingyard.js'), { ATLAS } = await import('../src/side/shiftboss-atlas.js'), { ShiftbossRig, POSES } = await import('../src/side/shiftboss-rig.js');
const { fresh, put, step, blow, fight, X, Y, names } = await import('./helpers/shiftboss-bot.mjs');
const T = LV.T, dt = 1 / 60, room = LV.LEVEL.rooms.find(r => r.mini === 'shiftboss'), long = LV.LEVEL.rooms.find(r => r.name === 'long');
const until = (q, fn, keys = '', max = 30) => { let n = 0; while (!fn() && n++ < max * 60) step(q, typeof keys === 'function' ? keys(n) : keys); assert.ok(n < max * 60, `it comes: ${fn} (${q.B.st}, ${q.B.mode}, at ${X(q).toFixed()}, ${Y(q).toFixed()})`); return n * dt; };
const met = (o = {}) => { const x = o.x; delete o.x; const q = fresh({ st: 'fight', ...o }); if (x !== undefined) q.c.x = x; if (o.phase === 2){ q.r.burst = true; q.B.halved = true; q.B.pinned = false; } return q; };
const face = (q, f) => { if (q.r.f !== f){ q.r.turn(f); for (let k = 0; k < 60; k++) q.r.step(dt); } };
const down = q => { Object.assign(q.B, { foot: true, sunk: true }); q.r.afoot = true; Object.assign(q.c, { x: (PIT[0] + PIT[1]) / 2, y: DEEP, off: true }); q.B.want[1] = q.B.at[1] = 1; };

test('the shunting yard: in off the long level, on the flat, to an upper line; down a manway to the lower; a safe drop between them; the lower line flat from wall to wall but for the pit', () => {
  assert.equal(room.tx0, long.tx1); assert.equal(room.tx1 - room.tx0, YARD.w); const at = (c, r) => LV.tileAt(room.tx0 + c, room.ty0 + r);
  for (let x = room.tx0 - 6; x < room.tx0 + YARD.wall[1]; x++){ const y = room.ty0 + YARD.up; assert.ok([LV.ROCK, LV.LEDGE].includes(LV.tileAt(x, y - 1)), `floor ${x}`); for (let k = 0; k < 4; k++) assert.equal(LV.tileAt(x, y + k), LV.EMPTY, `way ${x},${k}`); }
  assert.ok((YARD.up - YARD.low) * T <= M.SIDE.fallSafe, 'and nobody is hurt who walks off the end of it');
  for (let c = 0; c < YARD.w; c++) for (let r = 0; r < YARD.h; r++) if (c < YARD.gate[0] || c > YARD.gate[1]) assert.equal(at(c, r), tileOf(c, r), `as it was cut: ${c},${r}`);
  for (let c = YARD.wall[1] + 1; c < YARD.east; c++){ const pit = c >= YARD.pit[0] && c <= YARD.pit[1]; assert.equal(at(c, YARD.low - 1), pit ? LV.EMPTY : LV.ROCK, `rail ${c}`); for (let k = 0; k < 6; k++) assert.equal(at(c, YARD.low + k), LV.EMPTY); }
  assert.ok((YARD.low - YARD.bed) * T < 1.55 + 1.35 + 1.5, 'the pit can be got out of');
});
test('the way back up from the lower line: the manway, from ledge to ledge', () => {
  const q = fresh({ st: 'dead' }), col = () => X(q) / 8 + YARD.mid, row = () => Y(q) / 8 + YARD.low, still = to => until(q, () => q.P.grounded && Math.abs(col() - to) < 0.5, () => col() < to - 0.3 ? 'right' : col() > to + 0.3 ? 'left' : '', 4), up = (from, dir, y) => { still(from); until(q, () => q.P.grounded && row() > y - 0.3, n => (n > 14 ? dir + ' ' : '') + 'jump' + (n === 1 || n === 20 ? ' tap' : ''), 3); };
  put(q, (4 - YARD.mid) * 8, 0); step(q); up(6.6, 'left', YARD.sills[0][0]); up(4, 'right', YARD.sills[1][0]); up(8, 'right', YARD.up); assert.equal(q.P.hp, q.P.maxHp);
});
test('before he is met: he calls, an empty cart is sent down to them, and the points put it over the buffers; then they fall back; then he finds somebody there', () => {
  const q = fresh({ first: 1 }); put(q, -60, UP); assert.equal(q.B.at[0], 1); until(q, () => names(q.ev).includes('miniRollcall')); until(q, () => q.B.empty.st === 'over'); assert.ok(q.B.empty.rig.cart.x > SPUR + 60); assert.equal(q.P.hp, q.P.maxHp); until(q, () => q.B.empty.st === 'done'); assert.equal(q.B.want[0], 0); assert.equal(q.B.st, 'asleep');
  until(q, () => q.B.st === 'fight', 'right', 14); const wake = q.ev.find(e => e.type === 'miniWake'); assert.ok(wake && wake.first); assert.ok(q.B.empty.rig.cart.x > STOP, 'and the wreck of it is there to be seen');
});
test('down the line: its nose runs down whoever stands on it, for one heart, and from half for two; whoever rolls by it is unhurt; and beside it nothing happens', () => {
  for (const phase of [1, 2]){ const q = met({ phase, x: -300 }); q.B.dir = 1; q.B.go('ride'); put(q, 60); const hp = q.P.hp; until(q, () => q.c.x > 160); assert.equal(hp - q.P.hp, phase); }
  let wide = 0; for (let k = 0; k < 40; k++){ const q = met({ x: -300 }); q.B.dir = 1; q.B.go('ride'); put(q, 60); const hp = q.P.hp; let gone = 0; until(q, () => q.c.x > 160, () => { const near = 60 - q.c.x - NOSE; if (!gone && near < 90 - k * 3){ gone = 1; return 'left roll'; } return ''; }); if (q.P.hp === hp) wide++; } assert.ok(wide * 3 / H.run[0] > 0.3, `the time to roll in: ${(wide * 3 / H.run[0]).toFixed(2)} s`);
  const b = met({ x: 0 }); b.B.dir = 1; b.B.go('ride'); b.c.v = 170; put(b, -10); const hp = b.P.hp; for (let k = 0; k < 40; k++) step(b); assert.equal(b.P.hp, hp);
});
test('in the cart nothing tells on him: it rings', () => {
  const q = met({ x: 0, mode: 'rest' }); q.B.wait = 9; put(q, 40); step(q); const e = blow(q, 3); assert.equal(q.B.hp, H.hp); assert.ok(names(e).includes('miniIron') && !names(e).includes('hit')); assert.equal(q.r.move, 'thud');
});
test('the lever: a blow sends the points over, another brings them back; they will not go with a cart on them; and he, up the spur, meets the buffers', () => {
  const q = met({ x: -300, mode: 'rest' }); q.B.wait = 99; put(q, LEV[0] - 16); step(q); blow(q, 1, 1); assert.equal(q.B.want[0], 1); for (let k = 0; k < 30; k++) step(q); assert.equal(q.B.at[0], 1); blow(q, 1, 1); assert.equal(q.B.want[0], 0); for (let k = 0; k < 30; k++) step(q); blow(q, 1, 1);
  put(q, LEV[0] - 40); q.B.wait = 0; q.B.go('ride'); q.B.dir = 1; q.P.inv = 0; until(q, () => q.c.x > SPUR, () => { q.P.inv = 9; return ''; }); assert.ok(q.B.lever(0)); assert.equal(q.B.want[0], 1, 'stuck'); assert.ok(names(q.ev).includes('miniStuck')); until(q, () => q.B.mode === 'thrown'); step(q); step(q); step(q); assert.ok(names(q.ev).includes('miniBuffers')); assert.ok(q.c.off);
  until(q, () => q.B.mode === 'winded'); assert.ok(q.r.wx > SPUR + 60 && q.r.wx < STOP + 10, `beyond the cart: ${q.r.wx.toFixed()}`); q.P.inv = 9; put(q, q.r.wx - 34); step(q); const hp = q.B.hp, e = blow(q, 2); assert.equal(hp - q.B.hp, 2); assert.ok(names(e).includes('hit'));
  const t = until(q, () => q.B.mode === 'back'); assert.ok(t > 2 && t < 4.5, `${t}`); until(q, () => q.B.mode === 'rest'); assert.ok(!q.c.off && q.r.f === -1); until(q, () => q.B.want[0] === 0, () => { q.P.inv = 9; return ''; }); assert.ok(q.c.x < SPUR, 'behind him they fall back');
});
test('so many blows, and he gets up: he is not held there', () => {
  const q = met({ x: 74, hp: 500 }); q.c.off = true; q.r.foot.x = STOP - 56; q.B.took = 0; q.B.lost = 60; q.B.go('winded'); put(q, 150); let n = 0, t = 0; while (q.B.mode !== 'back' && t++ < 60 * 12){ step(q); if (t % 24 === 0 && names(blow(q)).includes('hit')) n++; } assert.equal(q.B.mode, 'back'); assert.ok(n >= H.took && n <= H.took + 2, `${n}`);
});
test('the call: his watch first, and the better part of a second of it; whoever is in front of him loses a heart and goes backward; whoever rolls, or is behind him, or far off, does not', () => {
  const run = (x, roll) => { const q = met({ x: -60 }); q.B.go('call'); put(q, x); const hp = q.P.hp; let when = 0, done = 0; until(q, () => q.B.mode !== 'call', () => { if (!when && q.P.hp < hp) when = q.r.t; if (roll && !done && q.r.t > 0.9){ done = 1; return 'left roll'; } return ''; }); return { lost: hp - q.P.hp, when, x: X(q), first: names(q.ev).indexOf('miniTick') < names(q.ev).indexOf('miniShout') }; };
  const a = run(40); assert.equal(a.lost, 1); assert.ok(a.when > 0.9 && a.first, `told: ${a.when}`); assert.ok(a.x > 75, `backward: ${a.x.toFixed()}`); assert.equal(run(40, 1).lost, 0); assert.equal(run(-140).lost, 0); assert.equal(run(230).lost, 0);
});
test('on the upper line he is out of the cart\'s way, and reached for: told, and where he was', () => {
  const q = met({ x: -200, mode: 'rest' }); put(q, -60, UP); const hp = q.P.hp; until(q, () => q.B.mode === 'jab'); until(q, () => q.r.t > 0.8); assert.equal(q.P.hp, hp, 'told'); until(q, () => q.B.mode === 'rest'); assert.equal(hp - q.P.hp, 1);
  const b = met({ x: -200, mode: 'rest' }); put(b, -60, UP); until(b, () => b.B.mode === 'jab'); until(b, () => b.B.mode === 'rest', () => b.r.t > 0.2 && b.r.t < 0.7 ? 'left' : ''); assert.equal(b.P.hp, hp, 'and whoever has moved on is not where he was');
});
test('at half: not until he is back in the cart; nobody is hurt by it; the pin is out of the second lever then, and not before', () => {
  const q = met({ x: 74, hp: H.hp / 2 + 1 }); q.c.off = true; q.r.foot.x = STOP - 56; q.B.lost = 3; q.B.go('winded'); put(q, 0, UP); for (let k = 0; k < 20; k++) step(q); put(q, q.r.wx - 34); step(q); blow(q, 2); assert.ok(q.B.halved && q.B.phase === 1); q.B.lever(1); assert.equal(q.B.want[1], 0, 'pinned'); put(q, 60); until(q, () => q.B.mode === 'half', () => { q.P.inv = 9; return ''; }); const own = q.P.hp, x = X(q); q.P.inv = 0; until(q, () => q.B.phase === 2); assert.equal(q.P.hp, own); assert.ok(Math.abs(X(q) - x) > 20, 'put back'); assert.ok(!q.B.pinned && q.r.burst); q.B.lag[1] = 0; q.B.lever(1); assert.equal(q.B.want[1], 1);
});
test('from half his arm says it first: green, and he throws the points he comes to, whichever way they lay; not green, and he does not', () => {
  for (const clear of [1, 0]) for (const was of [0, 1]){ const q = met({ phase: 2, x: -350, mode: 'rest', called: 1 }); q.B.want[0] = q.B.at[0] = was; q.B.rides = clear ? 0 : 1; put(q, -200, UP); q.B.jabs = 9; q.P.inv = 99; until(q, () => q.B.mode === 'ride'); assert.equal(q.r.clear, !!clear); until(q, () => q.c.x > SPUR - 60 || q.B.mode === 'thrown', () => { q.P.inv = 9; return ''; }); assert.equal(q.B.want[0], clear ? 1 - was : was); until(q, () => q.B.mode === 'thrown' || q.B.mode === 'rest', () => { q.P.inv = 9; return ''; }); assert.equal(q.B.mode, (clear ? 1 - was : was) ? 'thrown' : 'rest', `${clear} ${was}`); }
  const q = met({ phase: 2, x: -350, mode: 'rest', called: 1 }); put(q, -200, UP); q.B.jabs = 9; q.P.inv = 99; const far = until(q, () => names(q.ev).includes('miniPoints')); assert.ok(far > 1.5, `time to have set them the other way: ${far.toFixed(1)} s`);
});
test('the pit: he goes in and the cart stays there, its top level with the floor; he comes on, on foot; and whoever was in it is put on the top, one heart the less', () => {
  const q = met({ phase: 2, x: 0 }); face(q, -1); q.B.want[1] = q.B.at[1] = 1; put(q, -250, DEEP); step(q); assert.ok(Y(q) < -30, 'open'); q.B.dir = -1; q.B.go('ride'); const hp = q.P.hp; until(q, () => q.B.sunk); assert.equal(hp - q.P.hp, 1); for (let k = 0; k < 20; k++) step(q); assert.ok(Math.abs(Y(q)) < 2, 'and it is a floor again'); assert.ok(q.B.foot && q.c.off); until(q, () => q.B.mode === 'walk'); assert.ok(q.r.wx < PIT[0] - 5 || q.r.wx > PIT[1] + 5);
  const b = met({ phase: 2, x: 200, mode: 'rest' }); b.B.wait = 99; put(b, -250, 0); for (let k = 0; k < 10; k++) step(b); assert.ok(Math.abs(Y(b)) < 2); b.B.lag[1] = 0; b.B.lever(1); until(b, () => b.P.grounded && Y(b) < DEEP + 4); assert.equal(b.P.hp, b.P.maxHp); until(b, () => b.P.grounded && Y(b) > -2, n => (X(b) < PIT[1] - 8 ? 'right ' : 'right ') + 'jump' + (n % 24 === 1 ? ' tap' : ''), 6);
});
test('the shovel: down, for two, and up, for one; told; whoever rolls by him is unhurt by either', () => {
  const run = (roll, x = 60) => { const q = met({ phase: 2 }); down(q); q.r.foot.x = 0; q.B.go('shovel'); put(q, x); const hp = q.P.hp; let when = 0, done = 0; until(q, () => q.B.mode !== 'shovel', () => { if (!when && q.P.hp < hp) when = q.r.t; if (roll && !done && q.r.t > 0.84){ done = 1; return 'left roll'; } return roll && done && q.r.t > 1.2 ? 'left' : ''; }); return { lost: hp - q.P.hp, when }; }; const a = run(0); assert.ok(a.lost >= 2 && a.when > 0.9, `${a.lost} at ${a.when}`); assert.equal(run(1).lost, 0); assert.equal(run(0, -60).lost, 0);
});
test('who reads him wins it, without a mark; who is slow pays for it; who never rolls, and who only strikes, does not win it with the hearts he has', () => {
  const N = 6, tally = {}; for (const how of ['reads', 'late', 'stands', 'swings']){ let won = 0, lost = 0, time = 0; for (let s = 1; s <= N; s++){ const q = fresh({ hearts: 99 }); put(q, -60 + s * 40); const S = fight(q, how, { seed: s * 7919, max: 170 }); won += S.won && 99 - S.hp < 5 ? 1 : 0; lost += 99 - S.hp; time += S.t; } tally[how] = { won, lost: lost / N, time: time / N }; }
  assert.equal(tally.reads.won, N, JSON.stringify(tally)); assert.equal(tally.stands.won, 0, JSON.stringify(tally)); assert.equal(tally.swings.won, 0, JSON.stringify(tally)); assert.ok(tally.late.lost > 1 && tally.late.lost < 9, JSON.stringify(tally)); assert.ok(tally.reads.time > 35 && tally.reads.time < 90, JSON.stringify(tally));
});
test('his end, wherever it finds him: back to the cart, and he calls the shift over; and thirty-one lamps come up', () => {
  for (const where of ['buffers', 'pit']){ const q = met({ phase: 2, hp: 1 }); if (where === 'pit'){ down(q); q.r.foot.x = 160; } else { Object.assign(q.c, { x: 74, y: 1, off: true }); q.r.foot.x = STOP - 56; } q.B.lost = 9; q.B.go('winded'); put(q, 0, UP); for (let k = 0; k < 20; k++) step(q); put(q, q.r.wx - 34); step(q); blow(q, 2); assert.equal(q.B.st, 'die'); q.P.inv = 0; const own = q.P.hp; until(q, () => q.B.st === 'dead', '', 40); assert.equal(q.P.hp, own); const N = names(q.ev); for (const e of ['miniDie', 'miniOverdone', 'miniHat', 'miniDead']) assert.equal(N.filter(n => n === e).length, 1, e); assert.equal(q.B.lights, 31); assert.ok(q.r.C.seat > 0.5 && Math.abs(q.r.wx - q.c.x) < 40, 'in it'); assert.equal(q.B.hud(), null); }
});
test('and when he comes again: him still, the lamps lit, the pit filled; and the far door open', () => {
  const q = fresh(); G.mini = { shiftboss: 1 }; q.B.reset(); assert.equal(q.B.st, 'dead'); assert.equal(q.B.lights, 31); put(q, -250, 6); for (let k = 0; k < 60; k++) step(q); assert.ok(Math.abs(Y(q)) < 2); assert.equal(q.P.hp, q.P.maxHp);
  for (const open of [false, true]){ LV.setGates(open ? { shiftboss: 1 } : {}); put(q, 250); for (let k = 0; k < 60 * 4; k++) step(q, 'right'); const c = (q.P.x - room.x0) / T; assert.equal(c > YARD.gate[1], open, `door ${open}: column ${c.toFixed()}`); } LV.setGates(); G.mini = {};
  const chest = LV.LEVEL.marks.find(m => m.type === 'chest' && m.holds === 'relic:bosslamp'); assert.equal(chest.prize, 'shiftboss'); assert.ok(RELICS.bosslamp); assert.ok(chest.x > room.tx0 + YARD.gate[1]);
});
test('leaving ends it: he goes back to his work, whole', () => {
  const q = met({ phase: 2, hp: 9, mode: 'rest' }); q.B.want[1] = 1; put(q, -560, UP); for (let k = 0; k < 60 * 2; k++) step(q); assert.equal(q.B.st, 'asleep'); assert.equal(q.B.hp, H.hp); assert.equal(q.B.phase, 1); assert.deepEqual(q.B.want, [0, 0]); assert.ok(!q.r.burst);
});
test('his face in the book; every piece of him has a picture, and there is room in the meshes for them all; and all he says is heard', () => {
  assert.ok(fs.existsSync(new URL('../assets/side/px_shiftboss/face.png', import.meta.url))); let most = 0, cart = 0; for (const m in POSES) for (const burst of [false, true]){ const r = new ShiftbossRig(); r.burst = burst; r.lamp = 1; r.play(m); for (let k = 0; k < 400; k++){ r.step(dt * 2); most = Math.max(most, r.parts.length); cart = Math.max(cart, r.cartParts.length); for (const q of [...r.parts, ...r.cartParts]){ assert.ok(ATLAS.at[q[0]], q[0]); assert.ok(Number.isFinite(q[1] + q[2] + q[3]), `${m} ${q[0]}`); } } } assert.ok(most <= 300, `${most}`); assert.ok(cart <= 60, `${cart}`);
  const main = fs.readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), mine = fs.readFileSync(new URL('../src/side/shiftboss.js', import.meta.url), 'utf8'); for (const [, e] of mine.matchAll(/'(mini[A-Z][a-zA-Z]*)'/g)) assert.ok(main.includes(`case '${e}'`), e); assert.ok(/SIDE\.bosslamp = has\('bosslamp'\)/.test(main)); const sfx = fs.readFileSync(new URL('../src/audio/sfx.js', import.meta.url), 'utf8'); for (const n of ['horn', 'joint']) assert.ok(new RegExp(`\\n  ${n}\\(n`).test(sfx), n);
});
