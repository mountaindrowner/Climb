// The Night-Lantern (phase 21, build 146; src/side/nightlantern.js, regions/darkroom.js): every light of his sky burns but
// one, and where that is it is dark. Fought here with the hero's real moves and no screen (helpers/nightlantern-bot.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), { G, RELICS } = await import('../src/side/state.js');
LV.loadLevel(5); LV.setGates();
const { LANTERN: H } = await import('../src/side/nightlantern.js'), { DARK, DOME, tileOf, solid, inside, under, cloth } = await import('../src/side/regions/darkroom.js'), { ATLAS } = await import('../src/side/nightlantern-atlas.js'), { NightlanternRig, POSES } = await import('../src/side/nightlantern-rig.js');
const { fresh, put, step, blow, fight, X, Y, names, clear, shade } = await import('./helpers/nightlantern-bot.mjs');
const T = LV.T, dt = 1 / 60, D = Math.PI / 180, room = LV.LEVEL.rooms.find(r => r.mini === 'nightlantern'), gn = LV.LEVEL.rooms.find(r => r.name === 'gnomon');
const until = (q, fn, keys = '', max = 30) => { let n = 0; while (!fn() && n++ < max * 60) step(q, typeof keys === 'function' ? keys(n, q) : keys); assert.ok(n < max * 60, `it comes: ${fn} (${q.B.st}, ${q.B.mode}, at ${X(q).toFixed()}, ${Y(q).toFixed()})`); return n * dt; };
const met = (o = {}) => { const spin = o.spin; delete o.spin; const q = fresh({ st: 'fight', ...o }); if (o.phase === 2){ q.r.half = true; q.B.halved = true; } if (spin !== undefined) q.r.spin = spin * D; return q; };
const safe = (n, q) => { q.P.inv = 9; return ''; };

test('the dark room: the last of the Firmament\'s rooms, in off the gnomon\'s half-way floor on the level; a curtain; two steps down each side; as it was cut', () => {
  assert.equal(LV.LEVEL.rooms.at(-1), room, 'after every other, so a save\'s rooms keep their order'); assert.equal(room.tx1, gn.tx0); const row = room.ty0 + DARK.sill;
  for (let x = room.tx0 + DARK.way - 3; x < gn.tx0 + 6; x++){ assert.ok([LV.ROCK, LV.LEDGE].includes(LV.tileAt(x, row - 1)), `floor ${x}`); for (let k = 0; k < DARK.door; k++) assert.equal(LV.tileAt(x, row + k), LV.EMPTY, `way ${x},${k}`); }
  for (let c = 0; c < DARK.w; c++) for (let r = 0; r < DARK.h; r++) assert.equal(LV.tileAt(room.tx0 + c, room.ty0 + r), tileOf(c, r), `as it was cut: ${c},${r}`);
  for (let y = 1; y < DOME.top - 6; y += 3) for (let x = -DOME.wall + 1; x < DOME.wall; x += 3) if (!solid(x + 0.5, y + 0.5) && !solid(x, y) && !solid(x - 0.5, y)) assert.equal(tileOf(Math.floor(x / 8) + DARK.mid, Math.floor(y / 8) + DARK.low), LV.EMPTY, `what is drawn open is open: ${x},${y}`);
  assert.equal(LV.LEVEL.marks.filter(m => m.type === 'enemy' && m.x >= room.tx0 && m.x < room.tx1 && m.y >= room.ty0 && m.y < room.ty1).length, 0, 'nobody else in it');
});
test('down the steps and back up them, by the way he came; and nothing out there can see through the curtain', () => {
  const q = fresh({ st: 'dead' }); q.B.reset = () => {}; put(q, 240, 80); q.B.st = 'dead'; until(q, () => X(q) < 0, 'left', 6); assert.equal(q.P.hp, q.P.maxHp); assert.ok(Y(q) < 2); until(q, () => X(q) > 240, n => 'right jump' + (n % 26 === 1 ? ' tap' : ''), 12); for (let k = 0; k < 40; k++) step(q); assert.ok(Math.abs(Y(q) - 80) < 3);
  let on = 0; for (let x = room.x0 + 36; x < room.x0 + 40; x += 0.2) if (cloth(x, room.y0 + DARK.sill / 2 + 1)) on++; assert.ok(on >= 3, `thicker than a look is long: ${on}`); assert.ok(!cloth(room.x0 + 37.8, room.y0 + (DARK.sill + DARK.door) / 2 + 0.2));
});
test('in every shape he has, the low jumper and the tall one: in by the curtain, down one side, up the other, and out again', async () => {
  const { wear, back } = await import('../src/side/hero/bodies.js'), { WEAPONS } = await import('../src/side/hero/weapons.js').then(m => ({ WEAPONS: ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'].filter(w => m.KIT[w]) })); assert.equal(WEAPONS.length, 6);
  try { for (const w of WEAPONS){ const q = fresh({ st: 'dead' }); q.P.weapon = w; wear(q.P); put(q, 262, 80); q.B.st = 'dead'; until(q, () => X(q) < -195, n => 'left' + (X(q) < -120 ? ' jump' + (n % 26 === 1 ? ' tap' : '') : ''), 14); until(q, () => X(q) > 262, n => 'right' + (X(q) > 120 && X(q) < 200 ? ' jump' + (n % 26 === 1 ? ' tap' : '') : ''), 14); assert.equal(q.P.hp, q.P.maxHp, w); } } finally { back(); }
});
test('before he is met he turns it, and no light comes by the curtain; whoever comes down off the sill he sees', () => {
  const q = fresh({ first: 1 }); put(q, 222, 80); const seen = new Set(); for (let k = 0; k < 60 * 14; k++){ step(q); assert.equal(q.B.st, 'asleep'); for (const b of q.B.beams){ assert.ok(b.ex < DOME.wall + 2.1); seen.add(b.i); } if (q.B.moths.length) seen.add('moth'); } assert.equal(q.P.hp, q.P.maxHp); assert.equal([...seen].filter(i => i !== 'moth').length, 11, 'eleven of them; one is stopped'); assert.ok(seen.has('moth')); assert.ok(names(q.ev).includes('miniMoth'), 'and he is shown what they do'); assert.ok(names(q.ev).includes('miniChime'));
  until(q, () => names(q.ev).includes('miniSeen'), () => X(q) > 130 ? 'left' : ''); const w = q.ev.find(e => e.type === 'miniWake'); assert.ok(w && w.first); for (let k = 0; k < 20; k++) step(q); q.P.inv = 0; const hp = q.P.hp; until(q, () => q.B.st === 'fight', n => n % 60 < 30 ? 'left' : 'right'); assert.equal(q.P.hp, hp, 'nothing burns while he looks');
});
test('a light burns whoever stands in it, one heart, and throws him to where it is dark; and in the dark nothing does', () => {
  const q = met({ spin: -90 }); q.B.sweep(); q.r.way = 0; q.B.dir = 0; put(q, 0); let hp = q.P.hp; for (let k = 0; k < 60 * 2; k++){ q.r.spin = -90 * D; step(q); } assert.equal(q.P.hp, hp, 'under the lead');
  for (const s of [-1, 1]){ const b = met({ spin: -90 }); b.B.sweep(); let x = 0, k = 0; for (let c = 20; c < 140; c += 2){ const n = clear(b, c * s); if (n < k){ k = n; x = c * s; } } assert.ok(k < -5, `${k}`); put(b, x); hp = b.P.hp; b.P.inv = 0; until(b, () => b.P.hp < hp, () => { b.r.spin = -90 * D; return ''; }, 1); assert.equal(hp - b.P.hp, 1); assert.ok(b.P.vx * s < 0, 'inward'); assert.ok(names(b.ev).includes('miniBurned')); }
});
test('there is always somewhere dark to stand, all the way round, from the one side to the other; from half there is less of it; and it never goes faster than he can walk', () => {
  for (const half of [false, true]){ const q = met(half ? { phase: 2 } : {}); q.r.play(half ? 'back' : 'turn'); q.r.step(dt); q.r.settle(); let least = 99, last = null, most = 0; for (let a = -180 + H.edge; a <= -H.edge; a += 0.5){ const spin = a * D - (half ? 7.5 * D * q.r.f : 0); let best = -9, at = 0; for (let x = -205; x <= 205; x += 3){ if ([152, 184].some(s => Math.abs(Math.abs(x) - s) < 7)) continue; const k = clear(q, x, spin); if (k > best){ best = k; at = x; } } least = Math.min(least, best); if (last !== null) most = Math.max(most, Math.abs(at - last)); last = at; }
    assert.ok(least > 1.2, `${half}: ${least.toFixed(1)} degrees to spare`); assert.ok(most < 70, `${half}: ${most}`); }
});
test('the lead does not go up over the level: he turns it back', () => {
  for (const phase of [1, 2]) for (const from of [-20, -160]){ const q = met({ phase, spin: from }); q.B.sweep(); q.B.dir = from > -90 ? 1 : -1; put(q, 0); let turned = 0, d = q.B.dir; until(q, () => q.B.mode !== 'turn', () => { q.P.inv = 9; const a = q.B.dark(); assert.ok(a < 6 * D && (a < 0.11 || a < -Math.PI + 0.1), `${a / D}`); if (q.B.dir !== d){ turned++; d = q.B.dir; } return ''; }); assert.ok(turned >= 1); }
});
test('from half he stops the wheel, and turns it back before the end; it is heard; and there is time', () => {
  const q = met({ phase: 2, spin: -100 }); q.B.sweep(); put(q, 0); const d = q.B.dir; until(q, () => names(q.ev).includes('miniClank'), safe); const t = until(q, () => q.B.dir !== d, safe); assert.ok(t > 0.4 && t < 0.8, `${t}`);
});
test('the cone: told; one heart to whoever stays where he was; none to whoever has stepped away; it does not follow him; and it comes down in the dark, where he is', () => {
  const run = go => { const q = met({ spin: -70 }); put(q, 40); q.B.want = 0; q.B.go('snuff'); q.B.want = 0; const hp = q.P.hp; let when = 0; until(q, () => q.B.mode !== 'snuff', () => { q.B.want = 0; if (!when && q.P.hp < hp) when = q.r.t; return go && q.r.t > H.lock + 0.08 && Math.abs(X(q) - 40) < 28 ? 'right' : ''; }); return { lost: hp - q.P.hp, when, ev: names(q.ev), c: q.r }; };
  const a = run(0), b = run(1); assert.equal(a.lost, 1); assert.ok(a.when > 0.9 && a.when < 1.1, `${a.when}`); assert.ok(a.ev.includes('miniMark') && a.ev.includes('miniPutout')); assert.equal(b.lost, 0); assert.ok(b.ev.includes('miniSnuffed'));
  for (const x of [-140, -60, 20, 90, 145, 170, 200]){ const q = met({ spin: -90 }); put(q, x); if (x < 0){ q.r.turn(-1); for (let k = 0; k < 40; k++) q.r.step(dt); } q.B.want = 0; q.B.go('snuff'); until(q, () => q.r.t > H.falls[1], () => { q.P.inv = 9; q.B.want = 0; return ''; }); assert.ok(Math.hypot(q.r.coneAt.x - x, q.r.coneAt.y - under(x)) < 16, `it reaches him at ${x}: ${q.r.coneAt.x.toFixed()},${q.r.coneAt.y.toFixed()}`); }
});
test('struck while it is down, the cone rings, and he has to see to the lamp', () => {
  const q = met({ spin: -60 }); put(q, 50); q.B.go('snuff'); until(q, () => q.r.t > 1.1, safe); put(q, q.r.coneAt.x - 22); const hp = q.B.hp; q.P.face = 1; const n = q.ev.length; q.B.strike(q.P, 2.1, 1, q.ev); assert.ok(names(q.ev.slice(n)).includes('miniRing')); assert.ok(names(q.ev.slice(n)).includes('miniGutter')); assert.equal(q.B.hp, hp); until(q, () => q.B.mode === 'trim', safe, 3);
});
test('on the steps behind him he swings out and trims: told; whoever has gone down is not there', () => {
  const run = go => { const q = met({ spin: -160 }); put(q, -168); step(q); q.B.mode = 'turn'; q.B.t = 99; q.B.want = 0; const hp = q.P.hp; let when = 0; until(q, () => q.B.mode === 'snip', () => { q.B.want = 0; return ''; }, 2); until(q, () => q.B.mode !== 'snip', () => { if (!when && q.P.hp < hp) when = q.r.t; return go && q.r.t > 0.3 ? 'right' : ''; }); return { lost: hp - q.P.hp, when }; };
  const a = run(0); assert.equal(a.lost, 1, JSON.stringify(a)); assert.ok(a.when > 0.85, `${a.when}`); assert.equal(run(1).lost, 0);
});
test('all the rest of him is brass: it rings, and it costs him nothing', () => {
  const q = met({ spin: -60 }); q.B.sweep(); q.B.want = 0; put(q, 40); step(q); q.P.y = q.B.floor + 5; const n = q.ev.length; q.B.strike(q.P, 2.1, 3, q.ev); assert.ok(names(q.ev.slice(n)).includes('miniRing')); assert.equal(q.B.hp, H.hp); assert.equal(q.B.tells(q.P).ring, null);
});
test('it flares and goes low, and he trims it: the door comes down to where he can be struck, whoever he is; nothing burns then; and he shuts it when he has had enough', () => {
  const q = met({ spin: -60, hp: 500 }); put(q, 40); q.B.go('flare'); let burns = 0; until(q, () => q.B.mode === 'trim', safe); until(q, () => q.B.open(), safe); assert.ok(q.r.doorAt.y > 6 && q.r.doorAt.y < 62, `${q.r.doorAt.y}`); assert.ok(q.B.tells(q.P).ring[0]); q.P.inv = 0; const hp = q.P.hp; let n = 0, t = 0; put(q, q.r.doorAt.x + 30);
  while (q.B.open() && t++ < 600){ step(q); if (q.B.lit > 0.5) burns++; if (t % 15 === 0) put(q, q.r.doorAt.x + 30); if (t % 15 === 1 && names(blow(q)).includes('hit')) n++; } assert.ok(n >= H.took && n <= H.took + 1, `${n}`); assert.equal(burns, 0); assert.equal(q.P.hp, hp); const was = q.B.hp; assert.ok(names(blow(q)).includes('miniRing')); assert.equal(q.B.hp, was); until(q, () => q.B.mode === 'bring', safe, 6);
  const b = met({ spin: -60 }); put(b, 150); b.B.go('trim'); const o = until(b, () => b.B.open(), safe) || 1, c = until(b, () => !b.B.open(), safe); assert.ok(o && c > 2.4 && c < 4.2, `left alone: ${c.toFixed(1)} s`);
});
test('it is brought round to where he is, burning nobody on the way; and a breath before it is all lit', () => {
  for (const x of [-190, -100, 0, 100, 190]) for (const phase of [1, 2]){ const q = met({ phase, spin: x > 0 ? -150 : -30 }); put(q, x); q.B.ray = 0; q.B.want = 0; q.P.inv = 1; step(q); q.B.ray = 0; q.B.bring(); q.P.inv = 0; const hp = q.P.hp; until(q, () => q.B.mode === 'turn' && q.B.lit > 0.95); assert.equal(q.P.hp, hp, `${x} ${phase}`); assert.ok(clear(q, x) > 0, `${x} ${phase}: ${clear(q, x).toFixed(1)}`); }
});
test('at half: whoever is by it is put back from it, unhurt; the chain goes; six more holes; and it hangs lower', () => {
  const q = met({ spin: -60, hp: H.hp / 2 + 1 }); put(q, 40); step(q); q.B.trim(); until(q, () => q.B.open(), safe); put(q, q.r.doorAt.x + 30); step(q); blow(q, 9); assert.ok(q.B.halved && q.B.hp >= H.hp / 2 - 3, 'and no more than that at a blow'); until(q, () => q.B.mode === 'half', safe); q.P.inv = 0; const hp = q.P.hp, x = X(q), g = 122; until(q, () => q.B.phase === 2, '', 9); assert.equal(q.P.hp, hp); assert.ok(Math.abs(X(q) - x) > 24, 'put back'); const N = names(q.ev); for (const e of ['miniFlareup', 'miniChainrun', 'miniJolt', 'miniShutters']) assert.ok(N.includes(e), e); assert.ok(q.r.half && q.r.G.y < g - 18); until(q, () => q.B.beams.length === 17, safe);
});
test('who reads it wins; who is slow pays for it; who stands, and who only strikes, does not win it with the hearts he has', () => {
  const N = 5, tally = {}; for (const how of ['reads', 'late', 'stands', 'swings']){ let won = 0, lost = 0, time = 0; for (let s = 1; s <= N; s++){ const q = fresh({ hearts: 99 }); put(q, 190 - s * 12); until(q, () => q.B.st === 'fight', () => X(q) > 130 ? 'left' : ''); q.P.hp = 99; const S = fight(q, how, { seed: s * 7919, max: 160 }); won += S.won && 99 - S.hp < 5 ? 1 : 0; lost += 99 - S.hp; time += S.t; } tally[how] = { won, lost: lost / N, time: time / N }; }
  assert.equal(tally.reads.won, N, JSON.stringify(tally)); assert.equal(tally.stands.won, 0, JSON.stringify(tally)); assert.equal(tally.swings.won, 0, JSON.stringify(tally)); assert.ok(tally.late.lost > tally.reads.lost && tally.late.lost < 10, JSON.stringify(tally)); assert.ok(tally.reads.time > 45 && tally.reads.time < 100, JSON.stringify(tally));
});
test('his end: nothing burns; the shutter, the lamp put out, the lead taken out of it and let fall, in that order; and it is where it fell', () => {
  const q = met({ phase: 2, hp: 1, spin: -60 }); put(q, 40); q.B.go('trim'); until(q, () => q.B.open(), safe); put(q, q.r.doorAt.x + 30); step(q); blow(q, 2); assert.equal(q.B.st, 'die'); q.P.inv = 0; const hp = q.P.hp; until(q, () => q.B.st === 'dead', '', 40); assert.equal(q.P.hp, hp); const N = names(q.ev), order = ['miniDie', 'miniDome', 'miniLampout', 'miniTake2', 'miniThunk', 'miniDead'].map(e => N.indexOf(e)); assert.ok(order.every((n, i) => n >= 0 && (!i || n > order[i - 1])), order.join()); for (const e of ['miniDie', 'miniDead', 'miniDome']) assert.equal(N.filter(n => n === e).length, 1, e);
  assert.equal(q.B.dome, 1); assert.equal(q.r.lit, 0); assert.ok(q.r.bared && !q.r.held); assert.equal(q.B.hud(), null); const lead = LV.LEVEL.marks.find(m => m.holds === 'relic:leadstar'); assert.equal(lead.prize, 'nightlantern'); assert.ok(RELICS.leadstar); assert.ok(Math.abs((lead.x + 0.5) * T - q.B.cx - q.B.plug.x / 16) < 0.1); assert.ok(Math.abs(q.r.coneAt.x - q.B.plug.x) > 12, 'and his pole is not on it');
});
test('and when he comes again: the lamp out, the night over it, and nothing burns; leaving before then ends it, and he is whole', () => {
  const q = fresh(); G.mini = { nightlantern: 1 }; q.B.reset(); assert.equal(q.B.st, 'dead'); assert.equal(q.B.dome, 1); put(q, 60); for (let k = 0; k < 240; k++) step(q); assert.equal(q.P.hp, q.P.maxHp); assert.equal(q.B.beams.length, 0); G.mini = {};
  const b = met({ phase: 2, hp: 5, spin: -60 }); step(b); b.B.bring(); put(b, 232, 80); for (let k = 0; k < 120; k++) step(b); assert.equal(b.B.st, 'asleep'); assert.equal(b.B.hp, H.hp); assert.equal(b.B.phase, 1); assert.ok(!b.r.half);
});
test('the Stopped Star: what shoots at him takes half as long again to aim, and all else goes as it did', async () => {
  const src = fs.readFileSync(new URL('../src/side/enemies.js', import.meta.url), 'utf8'); assert.ok(/SIDE\.leadstar && AIMS\[e\.d\.ai\] === e\.st \? dt \/ 1\.5 : dt/.test(src)); const { AIMS } = await import('../src/side/enemies.js'); for (const [a, s] of [['spitter', 'charge'], ['thrower', 'windup'], ['oculus', 'charge'], ['nimbus', 'charge'], ['skimmer', 'aim']]) assert.equal(AIMS[a], s);
  const look = fs.readFileSync(new URL('../src/side/lookout.js', import.meta.url), 'utf8'); assert.ok(look.includes('SIDE.leadstar ? 1 / 1.5 : 1'));
});
test('his face in the book; every piece of him has a picture, and there is room in the mesh for them all; and all he says is heard', () => {
  assert.ok(fs.existsSync(new URL('../assets/side/px_nightlantern/face.png', import.meta.url))); let most = 0; for (const m in POSES) for (const half of [false, true]){ const r = new NightlanternRig(); r.half = half; r.spin = -1; r.play(m); for (let k = 0; k < 300; k++){ r.step(dt * 2); most = Math.max(most, r.parts.length); for (const q of r.parts){ assert.ok(ATLAS.at[q[0]], q[0]); assert.ok(Number.isFinite(q[1] + q[2] + q[3]), `${m} ${q[0]}`); } } } assert.ok(most <= 340, `${most}`);
  const main = fs.readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), mine = fs.readFileSync(new URL('../src/side/nightlantern.js', import.meta.url), 'utf8'); for (const [, e] of mine.matchAll(/'(mini[A-Z][a-zA-Z0-9]*)'/g)) assert.ok(main.includes(`case '${e}'`), e); assert.ok(/SIDE\.leadstar = has\('leadstar'\)/.test(main)); const sfx = fs.readFileSync(new URL('../src/audio/sfx.js', import.meta.url), 'utf8'); for (const n of ['chime', 'gutter', 'flareup', 'shutter', 'chainrun']) assert.ok(new RegExp(`\\n  ${n}\\(`).test(sfx), n);
});
