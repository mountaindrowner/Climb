// The Geode (phase 21, build 142; src/side/geode.js, geode-loop.js, regions/ring.js): it keeps to whatever is furthest from him and
// it will not pass a lit lamp; caught against one, its back opens, and that is the one place a blow tells. Fought here with no
// screen: the way in with the hero's real moves, and the chase with him put where he would have run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G } = await import('../src/side/state.js');
const { makeGeode, GEODE: H } = await import('../src/side/geode.js'), LOOP = await import('../src/side/geode-loop.js'), { RING, tileOf } = await import('../src/side/regions/ring.js'), { ATLAS } = await import('../src/side/geode-atlas.js'), { MARK } = await import('../src/side/geode-marks.js'), { GeodeRig, POSES } = await import('../src/side/geode-rig.js');
LV.loadLevel(7); LV.setGates(); const T = LV.T, dt = 1 / 60, L = LV.LEVEL, room = L.rooms.find(r => r.mini === 'geode'), knot = L.rooms.find(r => r.name === 'knot'), { wrap, ahead, place, LAP, HALF, TOPY } = LOOP;
const names = ev => ev.map(e => e.type), KEYS = ['left', 'right', 'down', 'jump'], has = (q, t) => names(q.ev).includes(t);
const fresh = (o = {}) => { G.mini = {}; G.minimet = { geode: 1 }; G.gates = {}; LV.setGates(); LV.RULE.lit.clear(); clock.t = 0; I.release(); const B = makeGeode(null, null), P = M.newPlayer(B.cx - 3, B.floor + 0.02); P.hp = P.maxHp = 60; const ev = []; B.step({ ...P, x: B.cx - 30 }, dt, null, ev); if (o.st !== 'asleep') B.st = 'fight'; if (o.c !== undefined) B.place(o.c, o.dir || 1); for (const k of o.lit || []) LV.RULE.lit.add(B.lamps[k].id); if (o.half){ B.phase = 2; B.hp = H.hp * H.half; } return { B, P, ev, r: B.rig, h: null }; };
const X = q => (q.P.x - q.B.cx) * 16, Y = q => (q.P.y - q.B.floor) * 16, put = (q, x, y) => { q.P.x = q.B.cx + x / 16; q.P.y = q.B.floor + y / 16 + 0.02; q.P.vx = q.P.vy = 0; };
const step = q => { q.B.step(q.P, dt, null, q.ev); clock.t += dt; };
const until = (q, fn, max = 30, each) => { let n = 0; while (!fn() && n++ < max * 60){ if (each) each(n); step(q); } assert.ok(n < max * 60, `it comes: ${fn} (${q.B.st} ${q.B.mode}, c ${q.B.c.toFixed()}, he at ${X(q).toFixed()}, ${Y(q).toFixed()})`); return n * dt; };
// he runs at it the near way about, at the pace he has (88), and keeps a sword's length off
const chase = q => { const B = q.B; if (q.h === null) q.h = LOOP.whereIs(X(q), Y(q)); const a = ahead(q.h, B.c, 1), side = a < LAP / 2 ? 1 : -1, d = Math.min(a, LAP - a); if (d > 60) q.h = wrap(q.h + side * 88 * dt); const p = place(q.h, 1); put(q, p.x, p.y - 32); q.P.face = Math.sign(B.p.x - p.x) || 1; };
const blow = (q, dmg = 1) => { const n = q.ev.length; q.P.face = Math.sign(q.B.p.x - X(q)) || 1; q.B.strike(q.P, 2.1, dmg, q.ev); return q.ev.slice(n); };
const caught = (o = {}) => { const q = fresh({ lit: [0, 1, 2], ...o }); q.P.inv = 0; put(q, 0, 0); until(q, () => q.B.mode === 'open', 60, () => { chase(q); q.P.inv = 1; }); q.P.inv = 0; return q; };

test('the ring: in off the foot of the knot, under it, and up through the boards; two galleries, one island, and round at both ends', () => {
  assert.equal(room.tx0, knot.tx1); for (let y = 2; y < 6; y++) assert.equal(LV.tileAt(room.tx0 - 1, room.ty0 + y), LV.EMPTY, `the way in ${y}`);
  for (let c = RING.ends[0]; c < RING.ends[1]; c++){ assert.notEqual(tileOf(c, RING.foot - 1), 0, `floor ${c}`); assert.equal(tileOf(c, RING.top), 0); assert.notEqual(tileOf(c, RING.top - 1), 0, `island ${c}`); }
  for (let k = 0; k < LAP; k += 4){ const p = place(k, 1), c = Math.floor(p.x / 8 + RING.w / 2), y = Math.floor(p.y / 8 + RING.foot); assert.notEqual(tileOf(c, y), 1, `clear all the way round: ${k}`); }
});
test('he can go in, up through the floor, up the staging, and out again, with his own legs', () => {
  const q = fresh({ st: 'asleep' }), P = q.P, go = (keys, fn, max = 9) => { let n = 0; while (!fn() && n++ < max * 60){ const k = typeof keys === 'function' ? keys(n) : keys; for (const a of KEYS) I.hold(a, k.includes(a)); if (k.includes('tap')) I.tap('jump'); M.stepPlayer(P, dt / 2); M.stepPlayer(P, dt / 2); clock.t += dt; I.endFrame(); P.events.length = 0; } assert.ok(fn(), `${fn}: at ${(P.x - room.x0) / T | 0}, ${((P.y - room.y0) / T).toFixed(1)}`); };
  const col = () => (P.x - room.x0) / T, row = () => (P.y - room.y0) / T, hop = d => n => (n % 50 < 2 || n % 50 === 18 ? 'jump tap ' : n % 50 < 34 ? 'jump ' : '') + d, on = r => P.grounded && Math.abs(row() - r) < 0.2;
  P.x = room.x0 - 3 * T; P.y = room.y0 + 2 * T + 0.02; go('right', () => col() > 12.6); go(hop('right'), () => on(4) || on(7)); go(hop('right'), () => on(7) && col() > 22); go(hop(''), () => on(12)); assert.ok(q.B.inside(P), 'and he is in it');
  go('right', () => col() > 39); for (const r of [16, 20, 24, 28]) go(n => hop(col() > 40.2 ? 'left' : col() < 39.6 ? 'right' : '')(n), () => P.grounded && row() > r - 0.2, 12);
  go(n => 'down' + (n % 40 < 2 ? ' jump tap' : ''), () => on(12), 12); go('left', () => col() < 23.5); go(n => 'down' + (n % 40 < 2 ? ' jump tap' : ''), () => on(7)); go('left', () => col() < -1, 12);
});
test('before he is up in it, it goes round and round, and is not met', () => {
  const q = fresh({ st: 'asleep' }); put(q, -215, -64); const seen = new Set(); let was = q.B.c, went = 0; for (let k = 0; k < 60 * 14; k++){ step(q); went += ahead(was, q.B.c, 1); was = q.B.c; seen.add(Math.floor(q.B.c / 100)); } assert.equal(q.B.st, 'asleep'); assert.ok(went > LAP, 'once round, and more'); assert.equal(seen.size, 13); put(q, -140, 0); step(q); assert.equal(q.B.st, 'fight');
});
test('with every lamp dark he will never have it, though he run for a minute and a half; and it is always off the furthest way', () => {
  const q = fresh(); put(q, -100, 0); let least = 999, near = 0; for (let k = 0; k < 60 * 90; k++){ q.P.inv = 1; chase(q); step(q); assert.ok(!['caught', 'open'].includes(q.B.mode)); const a = ahead(q.B.c, q.h, 1), d = Math.min(a, LAP - a); if (k > 300){ least = Math.min(least, d); if (d < 80) near++; } } assert.ok(near < 60 * 9, `${near} near it`);
  const w = fresh({ c: 200 }); put(w, 60, 0); const s = w.B.look(w.P); assert.equal(s.dir, -s.side); assert.ok(s.room >= LAP - 1);
});
test('it does not pass a lit lamp, from either side, whoever is behind it', () => {
  for (const k of [0, 1, 2]) for (const dir of [1, -1]){ const q = fresh({ lit: [k] }), l = q.B.lamps[k]; q.B.place(wrap(l.c - dir * 300), dir); q.h = wrap(l.c - dir * 430); let least = 999; for (let n = 0; n < 60 * 9; n++){ q.P.inv = 1; const a = ahead(q.h, q.B.c, dir); if (a > 60 && a < 700) q.h = wrap(q.h + dir * 88 * dt); const p = place(q.h, 1); put(q, p.x, p.y - 32); step(q); if (q.B.thru || q.B.bolt || q.B.mode === 'bolt') break; const d = ahead(q.B.c, l.c, dir); assert.ok(d < 400, `${k} ${dir}: it is past it`); least = Math.min(least, d); } assert.ok(least > 60 && least < 130, `${k} ${dir}: it stops short of it by ${least.toFixed()}`); assert.ok(LV.RULE.lit.has(l.id)); }
});
test('and so with one lit, whichever it is, he can have it; and with more, sooner', () => {
  const T1 = {}; for (const set of [[0], [1], [2], [0, 2], [0, 1, 2]]) for (const c of [200, 640, 1000]){ const q = fresh({ lit: set, c }); put(q, -60, 0); T1[set] = Math.max(T1[set] || 0, until(q, () => q.B.mode === 'caught', 60, () => { q.P.inv = 1; chase(q); })); }
  for (const k in T1) assert.ok(T1[k] < 40, `lamps ${k}: ${T1[k].toFixed(1)} s`); assert.ok(T1['0,1,2'] <= T1['0'] + 1, JSON.stringify(T1));
});
test('shut, a blow on it is nothing; open, it is the crystal at its back that takes it, and not its face', () => {
  const q = fresh({ c: 200 }); put(q, q.B.p.x - 20, 0); let e = blow(q, 3); assert.equal(q.B.hp, H.hp); assert.ok(names(e).includes('miniRind') && !names(e).includes('hit'));
  const o = caught(); put(o, o.B.p.x - o.B.p.f * 50, o.B.p.y - 32); e = blow(o, 1); assert.ok(names(e).includes('hit')); assert.equal(o.B.hp, H.hp - 1); put(o, o.B.p.x + o.B.p.f * 40, o.B.p.y - 32); e = blow(o, 1); assert.equal(o.B.hp, H.hp - 1, 'its face is rind'); assert.ok(names(e).includes('miniRind'));
});
test('its light is told, blade by blade, and more than a second; he can be out of it; and whoever is not pays two', () => {
  for (const stay of [1, 0]){ const q = caught(); until(q, () => q.B.mode === 'flare', 8, () => put(q, q.B.p.x - q.B.p.f * 54, q.B.p.y - 32)); const hp = q.P.hp; q.ev.length = 0; const t = until(q, () => has(q, 'miniFlare'), 5, () => put(q, q.B.p.x - q.B.p.f * (stay ? 54 : 54 + 88 * Math.min(1.2, q.r.t)), q.B.p.y - 32)); assert.ok(t > 1.1, `told: ${t}`); assert.ok(names(q.ev).filter(e => e === 'miniCount').length >= 5); for (let k = 0; k < 24; k++) step(q); assert.equal(hp - q.P.hp, stay ? 2 : 0); }
});
test('it breaks loose, told; back through him; and whoever rolls through it is not hurt', () => {
  for (const roll of [0, 1]){ const q = caught(); q.B.took = H.took; until(q, () => q.B.mode === 'bolt', 3, () => put(q, q.B.p.x - q.B.p.f * 54, q.B.p.y - 32)); const hp = q.P.hp, x = X(q); q.ev.length = 0; const t = until(q, () => has(q, 'miniBreak'), 4, () => put(q, x, q.B.p.y - 32)); assert.ok(t > 0.7, `told: ${t}`); let rolled = 0; for (let k = 0; k < 90; k++){ put(q, x, q.B.p.y > TOPY ? TOPY : 0); if (roll && !rolled && Math.abs(q.B.p.x - x) < 46) rolled = 1; if (rolled && rolled < 30){ rolled++; q.P.roll = 0.3; q.P.inv = 0.05; } step(q); } assert.equal(hp - q.P.hp, roll ? 0 : 2); }
});
test('and with the real roll, off the real button: from a fifth of a second before it goes, until it is on him', () => {
  const lost = late => { const q = caught(); q.B.took = H.took; until(q, () => q.B.mode === 'bolt', 3, () => put(q, q.B.p.x - q.B.p.f * 54, q.B.p.y - 32)); const f = q.B.p.f, hp = q.P.hp; let t = 0, off = null, done = 0; q.P.inv = 0; q.ev.length = 0;
    for (let k = 0; k < 150; k++){ if (off === null && has(q, 'miniBreak')) off = t; q.P.face = f; if (!done && (late < 0 ? q.B.rig.t > 1 + late : off !== null && t - off >= late)){ done = 1; I.hold(f > 0 ? 'right' : 'left', true); I.tap('roll'); } for (let s = 0; s < 2; s++) M.stepPlayer(q.P, dt / 2); I.endFrame(); q.P.events.length = 0; step(q); t += dt; } I.release(); return hp - q.P.hp; };
  for (const late of [-0.2, -0.1, 0, 0.05, 0.1, 0.15]) assert.equal(lost(late), 0, `a roll ${late} s after`); assert.equal(lost(9), 2, 'and none at all');
});
test('blow on blow does not hold it: it takes so much in one catch, and is off', () => {
  const q = caught(); let n = 0, t = 0; q.B.hp = 999; while (q.B.mode !== 'roll' && t++ < 60 * 12){ q.P.inv = 1; put(q, q.B.p.x - q.B.p.f * 50, q.B.p.y - 32); if (t % 22 === 0 && names(blow(q)).includes('hit')) n++; step(q); } assert.ok(n >= 6 && n < 20, `${n}`); assert.equal(q.B.mode, 'roll');
});
test('at half its rind breaks, and it goes once right round, through every light there is, and puts each out', () => {
  const q = caught(); q.B.hp = H.hp * H.half + 0.5; put(q, q.B.p.x - q.B.p.f * 50, q.B.p.y - 32); blow(q); assert.equal(q.B.mode, 'half'); q.P.inv = 99; until(q, () => q.B.mode === 'mad', 8); assert.equal(q.B.phase, 2); let went = 0, was = q.B.c; until(q, () => { went += Math.min(ahead(was, q.B.c, q.B.dir), 50); was = q.B.c; return q.B.mode !== 'mad'; }, 12); assert.ok(went > LAP * 0.98, `${went}`); assert.equal(q.ev.filter(e => e.type === 'miniSnuff' && !e.still).length, 3); assert.equal(q.B.lamps.filter(q.B.isLit).length, 0); assert.ok(q.B.litter.length > 0, 'and what came off it is where it fell');
  // and from then it goes through the first it comes to when it breaks loose; but no other
  const w = caught({ half: 1, lit: [0, 1, 2] }); w.P.inv = 99; w.B.took = 99; until(w, () => has(w, 'miniBreak'), 5, () => put(w, w.B.p.x - w.B.p.f * 54, w.B.p.y - 32)); until(w, () => w.B.mode !== 'roll', 12, () => { w.P.inv = 1; }); assert.equal(w.ev.filter(e => e.type === 'miniSnuff' && !e.still).length, 1);
});
test('its end: it comes in two, and up out of it; every lamp of the ring and of the knot is lit; and it is there still when he comes again', () => {
  const q = caught({ half: 1 }); q.B.hp = 0.5; put(q, q.B.p.x - q.B.p.f * 50, q.B.p.y - 32); blow(q); assert.ok(has(q, 'miniDie')); until(q, () => q.B.st === 'dead', 16); assert.equal(q.ev.filter(e => e.type === 'miniKindle' && e.id).length, 3); assert.ok(q.ev.some(e => e.type === 'miniKindle' && e.all) && has(q, 'miniDead')); const lies = place(q.B.c, q.B.dir); for (let k = 0; k < 400; k++) step(q); assert.equal(q.B.st, 'dead'); assert.ok(!q.B.hud());
  G.mini = { geode: q.B.mark }; LV.RULE.lit.clear(); const B = makeGeode(null, null); assert.equal(B.st, 'dead'); assert.ok(Math.abs(B.p.x - lies.x) < 3 && Math.abs(B.p.y - lies.y) < 3, 'where it stopped'); assert.equal(B.lamps.filter(B.isLit).length, 3); const hp = q.P.hp, P = q.P; P.inv = 0; P.x = B.cx + B.p.x / 16; P.y = B.floor + B.p.y / 16 - 2; for (let k = 0; k < 120; k++) B.step(P, dt, null, []); assert.equal(P.hp, hp, 'and it is no harm to anyone'); G.mini = {};
});
test('and once it has stopped, nothing goes after him in the knot; elsewhere in the Vein it does', async () => {
  const { ai } = (await import('../src/side/regions/vein.js')).default; const mark = in0 => L.marks.find(m => m.type === 'echo' && (m.x >= knot.tx0 && m.x < knot.tx1 && m.y >= knot.ty0 && m.y < knot.ty1) === in0), tick = (m, geode) => { const e = { mk: m, alive: true, shown: true, x: (m.x + 0.5) * T, y: m.y * T, home: { x: (m.x + 0.5) * T, y: m.y * T } }; try { ai.echo(e, { x: e.x + 3, y: e.y, h: 2.4 }, dt, { RULE: { geode, lit: new Set() }, T, rooms: L.rooms, events: [], marks: L.marks }); } catch (x){ /* (past the check, it wants more of the game than there is here) */ } return e.alive; };
  assert.equal(tick(mark(true), 1), false); assert.equal(tick(mark(true), 0), true); assert.equal(tick(mark(false), 1), true);
});
test('left, or lost to, it is as it was: whole, and its lamps dark', () => {
  const q = fresh({ lit: [0, 1, 2] }); q.B.hp = 12; q.B.phase = 2; put(q, -215, -64); q.ev.length = 0; for (let k = 0; k < 60 * 3; k++) step(q); assert.equal(q.B.st, 'asleep'); assert.equal(q.B.hp, H.hp); assert.equal(q.B.phase, 1); assert.equal(q.B.lamps.filter(q.B.isLit).length, 0); assert.ok(q.ev.filter(e => e.type === 'miniSnuff').every(e => e.still));
});
test('a whole fight, with a hero who chases it, lights what lamps he passes, strikes when it is open and rolls when he should: it can be won, and in fair time', () => {
  const q = fresh(); put(q, -100, 0); q.P.hp = q.P.maxHp = 8; const hp = q.P.hp; let t = 0, kinds = new Set(); while (q.B.st !== 'dead' && t < 60 * 60 * 6){ t++; const B = q.B; q.P.inv = 0;
    for (const l of B.lamps) if (Math.abs(l.x - X(q)) < 24 && Math.abs(l.y - Y(q) - 50) < 50 && B.mode !== 'mad') LV.RULE.lit.add(l.id); kinds.add(B.mode);
    if (['caught', 'open', 'struck', 'half'].includes(B.mode)){ const x = B.p.x - B.p.f * 52; if (Math.abs(X(q) - x) < 60 && Math.abs(Y(q) - B.p.y + 32) < 30) put(q, x, B.p.y - 32); q.h = null; if (t % 26 === 0) blow(q); } else if (B.mode === 'flare') put(q, B.p.x - B.p.f * (52 + 88 * Math.min(1.2, q.r.t)), B.p.y - 32); else { if (B.mode !== 'bolt') chase(q); if (Math.abs(B.p.x - X(q)) < 50 && B.v > 40) q.P.inv = 0.05; } step(q); }
  assert.equal(q.B.st, 'dead', `${q.B.mode} ${q.B.hp}`); assert.ok(t / 60 > 40 && t / 60 < 240, `${(t / 60).toFixed()} s`); assert.equal(q.P.hp, hp, 'and nothing in it that cannot be got out of'); for (const m of ['roll', 'curl', 'caught', 'open', 'flare', 'bolt', 'half', 'mad', 'fall']) assert.ok(kinds.has(m), m);
});
test('every piece it is made of is in its picture; and everything it says is heard', () => {
  const lost = new Set(), r = new GeodeRig(); for (const m of Object.keys(POSES)){ r.play(m); for (let k = 0; k < 60 * 6; k++){ r.step(dt); for (const p of r.parts) if (!ATLAS.at[p[0]] || !MARK[p[0]]) lost.add(p[0]); } } assert.deepEqual([...lost], []);
  const src = ['geode.js', 'geode-rig.js'].map(f => fs.readFileSync('src/side/' + f, 'utf8')).join('\n'), main = fs.readFileSync('src/side/main.js', 'utf8'), ev = new Set([...src.matchAll(/(?:say\(|type: )'(mini\w+)'/g)].map(m => m[1])); assert.ok(ev.size > 20); for (const e of ev) assert.ok(main.includes(`case '${e}'`), e);
  const told = [...fs.readFileSync('src/side/geode.js', 'utf8').matchAll(/e === '(\w+)'/g)].map(m => m[1]), said = new Set([...fs.readFileSync('src/side/geode-rig.js', 'utf8').matchAll(/(?:say|cry|tell|ev|on|emit)\w*\('(\w+)'/g)].map(m => m[1])); for (const s of said) if (!told.includes(s)) assert.fail(`nobody hears its ${s}`);
});
