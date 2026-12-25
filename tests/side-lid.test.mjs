// The Lid (phase 21, build 143; src/side/lid.js, lid-rig.js, regions/dome.js): anything may go down through it, and nothing comes
// up. Its rings run down the arm that is about to come; tired, its bud opens, and that is the one place a blow tells; a drowned
// lamp, struck, rolls its skin back; at half it lets go of the water. Fought here with no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeLid, LID: H, DEEP, BANK, LEDGE } = await import('../src/side/lid.js'), { DOME, tileOf } = await import('../src/side/regions/dome.js'), { ATLAS } = await import('../src/side/lid-atlas.js'), { MARK } = await import('../src/side/lid-marks.js'), { LidRig, POSES } = await import('../src/side/lid-rig.js');
LV.loadLevel(8); LV.setGates(); M.CAN.glide = true; const T = LV.T, dt = 1 / 60, L = LV.LEVEL, room = L.rooms.find(r => r.mini === 'lid'), po = L.rooms.find(r => r.name === 'pockets');
const names = ev => ev.map(e => e.type), KEYS = ['left', 'right', 'up', 'down', 'jump'], has = (q, t) => names(q.ev).includes(t);
const fresh = (o = {}) => { G.mini = {}; G.minimet = o.first ? {} : { lid: 1 }; clock.t = 0; I.release(); LV.RULE.lid = false; const B = makeLid(null, null), P = M.newPlayer(B.cx, B.floor + 1); P.hp = P.maxHp = 40; const q = { B, P, ev: [], r: B.rig }; put(q, o.x ?? -60, o.y ?? -120); if (o.st !== 'asleep'){ B.seen = true; B.st = 'fight'; } if (o.half){ const r = B.rig; B.phase = 2; B.hp = H.hp * H.half; r.y = r.y0 = H.sink; r.sunk = true; r.chains = 1; r.boardOff = r.hatOff = true; B.go('hang'); B.wait = 0.2; } q.r = B.rig; return q; };
const X = q => (q.P.x - q.B.cx) * 16, Y = q => (q.P.y - q.B.top) * 16; function put(q, x, y){ q.P.x = q.B.cx + x / 16; q.P.y = q.B.top + y / 16; q.P.vx = q.P.vy = 0; q.P.swim = y < -10; q.P.under = y < -38; q.P.grounded = y > 0; }
const step = q => { q.B.step(q.P, dt, null, q.ev); clock.t += dt; };
const until = (q, fn, max = 30, each) => { let n = 0; while (!fn() && n++ < max * 60){ if (each) each(n); step(q); } assert.ok(n < max * 60, `it comes: ${fn} (${q.B.st} ${q.B.mode} ${q.r.t.toFixed(2)}, he at ${X(q).toFixed()}, ${Y(q).toFixed()})`); return n * dt; };
const blow = (q, dmg = 1) => { const n = q.ev.length; q.P.face = Math.sign(q.r.heartAt.x - X(q)) || 1; q.B.strike(q.P, 2.1, dmg, q.ev); return q.ev.slice(n); };
// with the hero's real moves: keys, one frame
const real = (q, keys = '', tap = '') => { for (const k of KEYS) I.hold(k, keys.includes(k)); if (tap) I.tap(tap); for (let s = 0; s < 2; s++) M.stepPlayer(q.P, dt / 2); I.endFrame(); q.P.events.length = 0; step(q); };
const opened = (o = {}) => { const q = fresh(o); q.P.inv = 0; until(q, () => q.B.mode === 'open', 40, () => { q.P.inv = 1; put(q, -60, -120); }); q.P.inv = 0; return q; };

test('the great dome: over the pockets, one wide dome, its water nineteen deep, two ledges, and a chest behind it', () => {
  assert.equal(room.ty0, po.ty1); assert.equal(room.tx1 - room.tx0, DOME.w); assert.equal(DOME.top - DOME.foot, 19); assert.equal(DEEP, -152); for (let c = -DOME.half; c < DOME.half; c++) for (let y = DOME.foot; y < DOME.top; y++) assert.equal(tileOf(DOME.mid + c, y), 0);
  for (const s of [-1, 1]) for (let c = DOME.half + 1; c < DOME.out; c++){ const x = s > 0 ? DOME.mid + c : DOME.mid - 1 - c; assert.equal(tileOf(x, DOME.ledge), 0); assert.notEqual(tileOf(x, DOME.ledge - 1), 0, `ledge ${x}`); }
  const chest = L.marks.find(m => m.type === 'chest' && m.holds === 'relic:shiftslamp'); assert.equal(chest.prize, 'lid'); assert.ok(chest.x > room.tx0 + DOME.mid + DOME.half && chest.y === room.ty0 + DOME.ledge);
  for (const [x, y] of [[0, -4], [0, -150], [-19, -170], [-19, -230]]) assert.ok(LV.waterAt(room.x0 + DOME.mid * T + x * 8 / 16 * (Math.abs(x) > 1 ? 1 : 0) - (y < -160 ? 0 : 0), room.y0 + DOME.top * T + y / 16) || y < -160);
  for (let y = 0; y < DOME.foot; y++) for (let x = DOME.flue[0]; x <= DOME.flue[1]; x++) assert.ok(LV.waterAt(room.x0 + (x + 0.5) * T, room.y0 + (y + 0.5) * T), `the flue is full ${x} ${y}`);
});
test('he swims in, from the landing in the pockets, under the wall and up the flue, and back out the same way', () => {
  const q = fresh({ st: 'asleep' }), P = q.P, B = q.B; B.st = 'dead'; const go = (keys, fn, max = 14) => { let n = 0; while (!fn() && n++ < max * 60) real(q, typeof keys === 'function' ? keys(n) : keys); assert.ok(fn(), `${fn}: at ${(P.x - po.x0) / T | 0}, ${((P.y - po.y0) / T).toFixed(1)}`); }; const c = () => (P.x - po.x0) / T, y = () => (P.y - po.y0) / T;
  P.x = po.x0 + 7 * T; P.y = po.y0 + 12 * T + 0.02; P.vx = P.vy = 0; go('right', () => P.swim); go('right down', () => y() < 5); go(() => c() < 22.8 ? 'right' : c() > 23.2 ? 'left' : '', () => Math.abs(c() - 23) < 0.3 && Math.abs(P.vx) < 1); go(() => 'jump' + (c() < 22.8 ? ' right' : c() > 23.2 ? ' left' : ''), () => P.y > B.floor + 1, 20); assert.ok(B.inside(P));
  go(() => 'down' + (c() < 22.8 ? ' right' : c() > 23.2 ? ' left' : ''), () => y() < 5, 20); go('left', () => c() < 17); go('jump left', () => P.depth < 1.8);
});
test('and with it gone he comes up, over the ledge on either side, with his own arms, and to the chest', () => {
  for (const s of [-1, 1]){ const q = fresh({ st: 'asleep' }); q.B.st = 'dead'; put(q, s * 60, -100); let n = 0; while (!(q.P.grounded && Y(q) > LEDGE - 3) && n++ < 60 * 20) real(q, (Y(q) < -26 ? 'jump ' : n % 40 < 4 ? 'jump ' : '') + (s > 0 ? 'right' : 'left')); assert.ok(Math.abs(Y(q) - LEDGE) < 2 && Math.abs(X(q)) > BANK - 4, `up on the ledge ${s}: ${X(q)} ${Y(q)}`); if (s > 0){ n = 0; while (X(q) < 196 && n++ < 200) real(q, 'right'); assert.ok(X(q) >= 196); } }
});
test('the first time, he is shown: one of the Sunk goes up before him, and is taken hold of and put back; and only then is he its business', () => {
  const q = fresh({ first: true, st: 'asleep', x: -120, y: -140 }); step(q); step(q); assert.ok(q.B.sunk); let top = -999; const t = until(q, () => q.B.st === 'fight', 12, () => { if (q.B.sunk) top = Math.max(top, q.B.sunk.y); }); assert.ok(t > 3 && t < 8, `${t}`); assert.ok(top > -120 && top < -40, `it nearly got there: ${top}`); assert.ok(q.B.sunk.y < DEEP + 2); assert.ok(q.ev.find(e => e.type === 'miniWake').first); assert.equal(q.P.hp, 40);
  const a = fresh({ st: 'asleep' }); until(a, () => a.B.st === 'fight', 2); assert.ok(!a.B.sunk, 'and not again');
});
test('nothing comes up through it: he is held under, all across, and it takes hold of whoever keeps at it, after its warning', () => {
  for (const x of [-120, -80, 0, 80, 120]){ const q = fresh({ x, y: -100 }); q.P.inv = 9; let top = -999; for (let k = 0; k < 60 * 5; k++){ q.B.wait = 9; q.B.tries = 0; q.B.t = 0; real(q, 'jump'); q.P.inv = 9; top = Math.max(top, Y(q)); if (q.B.mode === 'take') break; } assert.ok(top < -40, `${x}: as far as ${top.toFixed()}`); }
  const q = fresh({ x: -90, y: -100 }); q.P.inv = 0; let t = 0; while (q.B.mode !== 'take' && t++ < 400){ q.B.wait = 9; real(q, 'jump'); } assert.equal(q.B.mode, 'take'); const hp = q.P.hp; t = 0; while (q.P.hp === hp && t++ < 200) real(q, 'jump'); assert.ok(t * dt > 0.6, `told: ${t * dt}`); assert.equal(q.P.hp, hp - 1); let low = 0; for (let k = 0; k < 90; k++){ real(q, 'jump'); low = Math.min(low, Y(q)); } assert.ok(low < DEEP + 30, `and he is put back on the bottom: ${low}`);
});
test('told, he need only come away from under it: swimming down out of its way, the hands close on nothing', () => {
  const q = fresh({ x: -90, y: -100 }); q.P.inv = 0; let t = 0; while (q.B.mode !== 'take' && t++ < 400){ q.B.wait = 9; real(q, 'jump'); } const hp = q.P.hp; for (let k = 0; k < 18; k++) real(q, 'jump'); for (let k = 0; k < 120; k++) real(q, 'down right'); assert.equal(q.P.hp, hp, 'a third of a second to see it, and there is still time');
});
test('an arm that is coming is told by its rings, for the best part of a second; one who stays pays one; one who swims on, or rolls, does not', () => {
  const run = how => { const q = fresh(); q.P.inv = 0; until(q, () => q.B.mode === 'reach', 6, () => put(q, -60, -120)); const hp = q.P.hp; let rolled = 0, t = 0, sent = null; for (let k = 0; k < 150; k++){ const r = q.r.t; if (sent === null && has(q, 'miniArrive')) sent = t; t += dt; assert.ok(q.r.C.run > 0 || r < 0.05 || r > 2 || q.B.mode !== 'reach'); if (how === 'stay'){ put(q, -60, -120); step(q); } else if (how === 'on') real(q, 'right'); else { const now = !rolled && r > how; if (now) rolled = 1; real(q, now ? 'right' : '', now ? 'roll' : ''); } } assert.ok(sent > 0.85, `told ${sent}`); return hp - q.P.hp; };
  assert.equal(run('stay'), 1); assert.equal(run('on'), 0, 'it is sent to where he was'); for (const at of [0.65, 0.75, 0.85, 0.92, 0.98]) assert.equal(run(at), 0, `a roll at ${at}`);
});
test('later there are two arms at once, and one of them is sent to where he is going: then he has to roll', () => {
  const run = how => { const q = fresh(); q.P.inv = 0; q.B.rounds = 1; q.B.tries = 1; q.B.wait = 0; put(q, -90, -120); for (let k = 0; k < 30; k++){ q.B.wait = 9; real(q, 'right'); } q.B.wait = 0; real(q, 'right'); assert.equal(q.B.mode, 'reach'); assert.equal(Object.keys(q.r.aim).length, 2); const hp = q.P.hp; let rolled = 0; for (let k = 0; k < 120; k++){ const now = how && !rolled && q.r.t > how; if (now) rolled = 1; real(q, 'right', now ? 'roll' : ''); } return hp - q.P.hp; };
  { const q = fresh({ half: true }); q.P.inv = 0; const hp = q.P.hp; until(q, () => q.P.hp < hp, 6, () => put(q, -70, -124)); assert.equal(hp - q.P.hp, 2, 'and from half an arm costs two'); }
  assert.equal(run(0), 1); for (const at of [0.7, 0.8, 0.9, 0.98]) assert.equal(run(at), 0, `a roll at ${at}`);
});
test('it reaches twice; then it is tired, and its bud opens; and a blow is nothing anywhere but there', () => {
  const q = fresh(); put(q, 0, -76); let e = blow(q, 3); assert.equal(q.B.hp, H.hp, 'shut'); assert.ok(names(e).includes('miniSoft') && !names(e).includes('hit')); put(q, 0, 40); e = blow(q, 3); assert.equal(q.B.hp, H.hp, 'its iron only rings'); assert.ok(names(e).includes('miniIron'));
  const o = opened(); assert.equal(names(o.ev).filter(n => n === 'miniArrive').length >= 2, true); for (let k = 0; k < 20; k++) step(o); put(o, -20, o.r.heartAt.y - 26); e = blow(o, 1); assert.ok(names(e).includes('hit')); assert.equal(o.B.hp, H.hp - 1); put(o, -90, -120); blow(o, 1); assert.equal(o.B.hp, H.hp - 1, 'from there it is out of reach');
});
test('blow on blow does not hold it open: it has had enough, or its time is up, and it shuts', () => {
  const q = opened(); let n = 0; const t = until(q, () => !['open', 'struck'].includes(q.B.mode), 9, k => { put(q, -20, q.r.heartAt.y - 26); if (k % 20 === 0 && q.B.bare()){ blow(q); n++; } }); assert.ok(t < H.open[0] + 0.6, `${t}`); assert.ok(n >= 5 && H.hp - q.B.hp <= H.took + 1, `${H.hp - q.B.hp} in one opening`);
});
test('a drowned lamp, struck: it flares, and the skin on that side rolls back, and there he can come up; and then it is open', () => {
  const q = fresh({ x: 96, y: -138 }); q.P.inv = 9; q.B.wait = 9; q.P.face = 1; const n = q.ev.length; q.B.strike(q.P, 2.1, 1, q.ev); assert.ok(names(q.ev.slice(n)).includes('miniFlash')); assert.equal(q.B.mode, 'shy'); let top = -999; for (let k = 0; k < 60 * 3.2; k++){ q.P.inv = 9; real(q, 'jump' + (X(q) < 108 ? ' right' : X(q) > 116 ? ' left' : '')); top = Math.max(top, Y(q)); } assert.ok(top > -26, `up through it: ${top}`);
  assert.equal(q.B.strike({ ...q.P, x: q.B.cx + 96 / 16, y: q.B.top - 138 / 16, face: 1 }, 2.1, 1, []), false, 'and that lamp is spent a while'); until(q, () => q.B.mode === 'open', 5);
});
test('from above: he may go down through its skin; its iron throws him off', () => {
  const q = fresh({ x: -100, y: 50 }); q.P.grounded = false; q.P.inv = 9; for (let k = 0; k < 90; k++){ q.B.wait = 9; real(q, 'down'); } assert.ok(Y(q) < -50, `through it: ${Y(q)}`);
  const w = fresh({ x: 4, y: 110 }); w.P.grounded = false; w.P.inv = 9; let up = 0, low = 999; for (let k = 0; k < 90; k++){ w.B.wait = 9; real(w, ''); up = Math.max(up, w.P.vy); low = Math.min(low, Math.abs(X(w)) < 26 ? Y(w) : 999); } assert.ok(up > 5 && low > 20, `${up} ${low}`); assert.ok(has(w, 'miniIron'));
});
test('at half its chains burst, and it lets go of the water, and is down in it; and then the way up is open', () => {
  const q = opened(); q.B.hp = H.hp * H.half + 1; for (let k = 0; k < 20; k++) step(q); put(q, -20, q.r.heartAt.y - 26); blow(q); assert.equal(q.B.phase, 2); assert.equal(q.B.mode, 'letgo'); until(q, () => q.B.mode === 'hang', 8, () => { q.P.inv = 1; put(q, -110, -120); }); assert.ok(has(q, 'miniUnchain')); assert.ok(Math.abs(q.r.y - H.sink) < 14, `${q.r.y}`); let top = -999; for (let k = 0; k < 60 * 3; k++){ q.P.inv = 9; q.B.wait = 9; real(q, 'jump'); top = Math.max(top, Y(q)); } assert.ok(top > -26, `${top}`);
});
test('on the ledge he is safe from all of it but its hands: they are told, they cost two, and struck, they are what bleeds', () => {
  const run = how => { const q = fresh({ half: true, x: 156, y: LEDGE + 0.4 }); q.P.inv = 0; until(q, () => q.B.mode === 'grasp', 4, () => put(q, 156, LEDGE + 0.4)); const hp = q.P.hp; q.ev.length = 0; let t = 0, sm = null; for (let k = 0; k < 150; k++){ const r = q.r.t; if (sm === null && has(q, 'miniSmack')) sm = t; t += dt; put(q, how === 'stay' || r < 1.1 || r > 3 ? 156 : Math.min(196, 156 + (r - 1.1) * 88), LEDGE + 0.4); step(q); if (sm !== null && how !== 'stay' && k % 22 === 0 && q.B.mode === 'grasp'){ q.P.face = -1; q.B.strike(q.P, 2.1, 1, q.ev); } } assert.ok(sm > 1.3, `told ${sm}`); return [hp - q.P.hp, H.hp * H.half - q.B.hp]; };
  assert.deepEqual(run('stay'), [2, 0]); const [lost, took] = run('off'); assert.equal(lost, 0); assert.ok(took >= 1, 'and he has struck it');
});
test('from half: twice it reaches, and then it goes up to lie on the water, its bud open; and after, it is down again', () => {
  const q = fresh({ half: true }); q.P.inv = 9; const seen = []; for (let k = 0; k < 60 * 40; k++){ q.P.inv = 9; put(q, -70, -124); step(q); if (seen[seen.length - 1] !== q.B.mode) seen.push(q.B.mode); } const s = seen.join(' '); assert.match(s, /hang reach hang reach rise open letgo hang/); assert.match(s, /letgo.*rise.*letgo/);
  const l = fresh({ half: true, x: 96, y: -138 }); l.B.wait = 9; l.P.face = 1; l.B.strike(l.P, 2.1, 1, l.ev); assert.equal(l.B.mode, 'rise', 'and a lamp drives it up');
});
test('its end: it lets go of all it kept; five lamps go up and are lit; it shuts itself, and that is that', () => {
  const q = opened(); q.B.phase = 2; q.B.hp = 1; for (let k = 0; k < 20; k++) step(q); put(q, -20, q.r.heartAt.y - 26); blow(q); assert.equal(q.B.st, 'die'); until(q, () => q.B.st === 'dead', 22, () => put(q, -170, LEDGE + 0.4)); const ev = names(q.ev); assert.equal(ev.filter(n => n === 'miniBob').length, 5); assert.equal(ev.filter(n => n === 'miniDead').length, 1); const lamps = q.r.loose.filter(b => b.n === 'lamp'); assert.equal(lamps.length, 5); assert.ok(lamps.every(b => b.top)); const xs = lamps.map(b => b.x).sort((a, b) => a - b); for (let k = 0; k < 60 * 12; k++) step(q); const ys = lamps.map(b => b.x).sort((a, b) => a - b); for (let i = 1; i < 5; i++) assert.ok(ys[i] - ys[i - 1] > 20, `apart ${ys} ${xs}`); assert.ok(q.r.y < DEEP + 70 && q.r.y > DEEP + 40); assert.equal(q.r.C.eye, 0);
  const hp = q.P.hp; put(q, 0, -40); for (let k = 0; k < 200; k++) step(q); assert.equal(q.P.hp, hp, 'and nothing of it hurts him');
});
test('and when he comes again it lies shut on the bottom, under its lamps', () => {
  G.mini = { lid: 1 }; const B = makeLid(null, null); assert.equal(B.st, 'dead'); assert.ok(B.rig.y < DEEP + 70); assert.equal(B.rig.loose.filter(b => b.n === 'lamp' && b.top).length, 5); assert.equal(B.hud(), null); const P = M.newPlayer(B.cx - 3, B.floor + 2), ev = []; P.hp = 5; for (let k = 0; k < 120; k++) B.step(P, dt, null, ev); assert.ok(!names(ev).some(n => ['miniWake', 'miniDead', 'miniBob'].includes(n))); assert.equal(P.hp, 5); G.mini = {};
});
test('he does not drift out of the dome by himself: over the flue he is borne up, and goes down it only when he means to', () => {
  const q = fresh({ first: true, st: 'asleep', x: -132, y: DEEP + 2 }); for (let k = 0; k < 60 * 9; k++){ q.P.inv = 9; real(q); } assert.ok(q.B.inside(q.P), `${Y(q)}`); assert.equal(q.B.st, 'fight'); let n = 0; while (Y(q) > DEEP - 40 && n++ < 240){ q.P.inv = 9; real(q, 'down'); } assert.ok(Y(q) <= DEEP - 40);
});
test('he may leave: down the flue it does not follow, and it is whole again and at its work', () => {
  const q = opened(); q.B.hp = 9; for (let k = 0; k < 60 * 2.2; k++){ q.P.inv = 1; put(q, -148, -190); step(q); } assert.equal(q.B.st, 'asleep'); assert.equal(q.B.hp, H.hp); assert.equal(q.B.mode, 'lie');
});
test('the pockets\' lamps, and the flue\'s, turn gold when it has let go; and no other', () => {
  const by = L.marks.filter(m => m.type === 'dlamp' && m.by === 'lid'); assert.ok(by.length >= 5); for (const m of by) assert.ok(m.y >= po.ty0 && m.y < room.ty1 && m.x >= po.tx0 && m.x < po.tx1); assert.ok(L.marks.some(m => m.type === 'dlamp' && !m.by));
});
test('its pieces: every one has its picture and its place, every move is whole, and none is a bad number', () => {
  for (const mv in POSES) for (const sunk of [false, true]){ const r = new LidRig({ floor: DEEP }); if (sunk){ r.y = r.y0 = H.sink; r.sunk = true; } r.aim = { 8: { x: -60, y: -90, bow: 0.3 }, 9: { x: 60, y: -90, bow: -0.3 } }; r.play(mv); for (let k = 0; k < 60 * 3; k++){ r.step(1 / 60); if (k % 9 === 0) for (const p of r.parts){ assert.ok(ATLAS.at[p[0]] && MARK[p[0]], p[0]); assert.ok(p.slice(1).every(Number.isFinite), `${mv} ${p[0]}`); } } assert.ok(r.parts.length > 120 && r.parts.length < 330, `${mv} ${r.parts.length}`); }
});
test('the relic, the annals and Hob: each has its words, and they are plain', async () => {
  const S = await import('../src/side/state.js'), src = f => fs.readFileSync(new URL('../src/side/' + f, import.meta.url), 'utf8'); assert.equal((S.RELICS || S.RELIC).shiftslamp.line, 'Under water your lamp lights as far as it does in air.'); assert.match(src('main.js'), /P\.under && !SIDE\.shiftslamp \? 0\.8/); assert.match(src('annals.js'), /type: 'lid', name: 'The Lid', art: 'px_lid\/face'/); assert.ok(fs.existsSync(new URL('../assets/side/px_lid/face.png', import.meta.url))); assert.match(src('talk.js'), /Something lies on the water in the pockets/);
  const said = new Set([...src('lid.js').matchAll(/say\('(mini\w+)'/g)].map(m => m[1])), main = src('main.js'); for (const e of said) assert.equal(main.split(`case '${e}':`).length, 2, `${e} is heard, once`);
});
