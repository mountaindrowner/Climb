// The great puzzle's pieces (phase 22, build 155; src/side/regions/stones.js; docs/phase22-sheet.md, "The great puzzle"):
// each stone given water by its own place's rule, with the real motor and creatures and no free passes; where each is; the
// count; and that nothing is given, said or marked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start as begin, play, dress, undress, LV, M, EN } from './helpers/creatures.mjs';
const R = await import('./helpers/reach.mjs'), ST = await import('../src/side/regions/stones.js'), fs = await import('node:fs');
const T = LV.T, room = n => LV.LEVEL.rooms.find(r => r.name === n), at = (r, x, y) => ({ x: (r.tx0 + x) * T, y: (r.ty0 + y) * T }), SHAPES = ['sword', 'hammer', 'flail', 'spear', 'bow', 'hooks'];
const man = (r, x, y, w = 'sword', hp = 99) => { const p = at(r, x, y), P = M.newPlayer(p.x, p.y); P.hp = P.maxHp = hp; P.weapon = w; return P; };
const where = (r, P) => [P.x / T - r.tx0, P.y / T - r.ty0], only = (...t) => e => t.includes(e.type), one = (E, t) => E.list.find(e => e.type === t);
const GIFTS = { weir: [], refectory: [], shelter: ['dash'], still: ['dash', 'glide'], head: ['dash', 'glide'] }, LEVEL = { weir: 0, refectory: 1, shelter: 2, still: 3, head: 4 };
const PLACE = { weir: ST.WEIR, refectory: ST.TABLE, shelter: ST.SHELTER, still: ST.STILL, head: ST.HEAD };
// (as the game does: main.js 'stone', 'sluice', 'windlass', 'thaw')
const heed = log => { for (const e of log){ if (e.did) continue; e.did = 1; if (e.type === 'stone' && e.what === 'full') LV.RULE.stones.add(e.key); if (e.type === 'sluice'){ if (LV.RULE.wet.has(e.key)) LV.RULE.wet.delete(e.key); else LV.RULE.wet.add(e.key); } if (e.type === 'windlass') LV.RULE.gates.add(e.key); if (e.type === 'thaw') LV.RULE.lit.add(e.key); } };
const start = key => { const E = begin(LEVEL[key]); Object.assign(M.CAN, { breaker: false, dash: false, glide: false, grip: false }); for (const g of GIFTS[key] || []) M.CAN[g] = true; Object.assign(LV.RULE, { still: false, fallen: false, lit: new Set(), litAll: false, calmFree: false, swFree: false, wetAll: false, unkept: false, hush: 0, stones: new Set(), stonesSeen: 0 }); LV.RULE.wet = new Set(LV.LEVEL.marks.filter(m => m.type === 'wheel' && m.open !== false).map(m => m.key)); return E; };
const go = (E, P, prog, o = {}) => { const until = o.until; const G = play(E, P, prog, { ...o, until: (p, w, log) => { heed(log); return until && until(p, w, log); } }); heed(G.log); return G; };
const full = G => G.log.filter(e => e.type === 'stone' && e.what === 'full').map(e => e.key), blow = (E, P, n = 1.6) => EN.strikeEnemies(E, P, n, 1, []);
test.after(() => { Object.assign(M.CAN, { breaker: false, dash: false, glide: false, grip: false }); undress(); Object.assign(LV.RULE, { stones: new Set(), stonesSeen: 0 }); });

test('five stones and the long one: each in its own region, drawn alike, nothing written on them and nothing of them on the map', () => {
  for (const key of ST.KEYS){ start(key); const L = LV.LEVEL, K = L.marks.filter(m => m.type === 'kstone'), r = room(PLACE[key].room); assert.equal(K.length, 1, key); assert.equal(K[0].key, key); assert.deepEqual([K[0].x - r.tx0, K[0].y - r.ty0], [PLACE[key].x, PLACE[key].y ?? PLACE[key].floor]);
    for (let x = K[0].x - 1; x <= K[0].x + 1; x++){ assert.notEqual(LV.tileAt(x, K[0].y - 1), LV.EMPTY, `${key}: it stands on something, at ${x}`); assert.equal(LV.tileAt(x, K[0].y), LV.EMPTY, `${key}: and not in the rock, at ${x}`); } assert.ok(!K[0].says && !K[0].name); }
  const lon = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => { LV.loadLevel(n); return LV.LEVEL.marks.filter(m => m.type === 'longstone').length; }); assert.deepEqual(lon, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  LV.loadLevel(0); const s = LV.LEVEL.marks.find(m => m.type === 'longstone'), pool = LV.LEVEL.marks.find(m => m.type === 'pool' && !m.plain), c = (s.x + 1) * T; assert.ok(c - ST.SIZE.long / 32 >= pool.x * T - 0.2 && c + ST.SIZE.long / 32 <= (pool.x + pool.w) * T + 0.2 && s.y === pool.y + 1, 'on the lip of the pool he is raised from, along the whole of it');
  for (const f of ['src/side/map.js', 'src/side/annals.js', 'src/side/voices.js', 'src/side/story.js']) if (fs.existsSync(f)) assert.ok(!/kstone|longstone/.test(fs.readFileSync(f, 'utf8')), `${f}: nothing says where`);
});
for (const key of ST.KEYS) test(`REACH ${key}: with what its wing needs and no more, he is beside it, on a way he walks to the wing's prize`, () => {
  LV.PHASE.all = true; const G = R.graph(LEVEL[key], [...GIFTS[key], ...(key === 'head' ? ['still'] : [])]), r = G.rooms.find(q => q.name === PLACE[key].room), x = r.tx0 + PLACE[key].x, y = r.ty0 + (PLACE[key].y ?? PLACE[key].floor); assert.ok([...G.seen].some(k => Math.abs(k % G.W - x) <= 3 && Math.abs(Math.floor(k / G.W) - y) <= 1), 'beside it');
  if (key === 'shelter'){ const [fx, fy] = ST.SHELTER.fire; assert.ok([...G.seen].some(k => Math.abs(k % G.W - r.tx0 - fx) <= 2 && Math.abs(Math.floor(k / G.W) - r.ty0 - fy) <= 1), 'and the fire'); }
});
test('left alone, every one is dry however long he walks about near it', () => {
  for (const key of ST.KEYS){ const E = start(key), r = room(PLACE[key].room), W = PLACE[key], P = man(r, W.x + (key === 'weir' ? 2 : 0), W.y ?? W.floor); const G = go(E, P, t => 0 || t, { secs: 0.1, only: only('kstone') }); void G; const G2 = go(E, P, (t, I) => { I.hold('right', t % 1.6 < 0.8); I.hold('left', t % 1.6 >= 0.8); }, { secs: 30, only: only('kstone', 'server') }); assert.deepEqual(full(G2), [], key); assert.equal(one(E, 'kstone').k, 0, key); }
});

test('WEIR: the sluice up, the next high water fills it, and not before; low water does not come to it; shut again, it stays dry', () => {
  const E = start('weir'), r = room('weir'), P = man(r, ST.WEIR.wheel[0] + 1.6, ST.WEIR.wheel[1]), K = only('kstone', 'windlass'); P.face = -1; LV.BREATH.hold = 1; let G = go(E, P, () => {}, { secs: 3, only: K }); assert.deepEqual(full(G), [], 'shut: high water does nothing'); LV.BREATH.hold = 0;
  blow(E, P); G = go(E, P, () => {}, { secs: 4, only: K }); assert.ok(LV.RULE.gates.has('cut'), 'a blow turns the windlass'); assert.deepEqual(full(G), [], 'low water is under it'); LV.BREATH.hold = 0.8; G = go(E, P, () => {}, { secs: 3, only: K }); assert.deepEqual(full(G), []);
  LV.BREATH.hold = null; G = go(E, P, () => {}, { secs: 60, only: K, until: () => LV.RULE.stones.has('weir') }); assert.deepEqual(full(G), ['weir'], 'the water comes up by itself'); LV.BREATH.hold = null;
  const g = LV.LEVEL.marks.find(m => m.key === 'cut' && m.type === 'gate'); assert.ok((g.y - r.ty0) < 18 && g.y - r.ty0 + g.h <= 18, 'the cut is under high water\'s top, and over its middle'); assert.ok(g.h * T < M.BODY.roll, 'and no way through for him');
});
test('WEIR: down through the boards to it, and up again, in every shape; the bank over it is walked across as it was', () => {
  for (const w of SHAPES){ const E = start('weir'), r = room('weir'), P = man(r, 33.9, 19, w); dress(P); play({ list: [] }, P, (t, I) => { dress(P); if (t > 0.1 && t < 0.16){ I.hold('down', true); I.tap('jump'); } else I.hold('down', t < 0.4); }, { secs: 1.6 }); assert.ok(Math.abs(where(r, P)[1] - ST.WEIR.floor) < 0.2, `${w}: down, at ${where(r, P)}`);
    let j = 0; play({ list: [] }, P, (t, I) => { dress(P); if (t > 0.1 && j === 0){ I.tap('jump'); j = 1; } if (t > 0.42 && j === 1){ I.tap('jump'); j = 2; } I.hold('jump', t > 0.1); }, { secs: 2.2 }); assert.ok(where(r, P)[1] > 18.8, `${w}: up, at ${where(r, P)}`);
    const Q = man(r, 32.5, 19, w); let low = 99; play({ list: [] }, Q, (t, I) => { dress(Q); I.hold('right', true); low = Math.min(low, where(r, Q)[1]); }, { secs: 0.35 }); assert.ok(low > 18.9, `${w}: over it`); undress(); void E; }
});

const serve = only('server', 'kstone');
test('REFECTORY: the two go up and down the table and stop at each place; nobody waiting, they pour nothing', () => {
  const E = start('refectory'), r = room('refectory'), P = man(r, 32, 2), S = E.list.filter(e => e.type === 'server'), lo = [99, 99], hi = [0, 0]; assert.equal(S.length, 2); const G = go(E, P, () => S.forEach((s, k) => { const x = s.x / T - r.tx0; lo[k] = Math.min(lo[k], x); hi[k] = Math.max(hi[k], x); }), { secs: 60, only: serve }); assert.ok(lo.every(x => x < 9) && hi.every(x => x > 17), `${lo} ${hi}`); assert.ok(!G.log.some(e => e.type === 'stone'));
});
test('REFECTORY: to one who stands still at a place, one of them comes and fills the cup until it spills (that is how it is found); to one who only walks by, neither', () => {
  for (const y of [2, 4]) for (const x of [8.5, 12.5, 16.5, 20.5]){ const E = start('refectory'), r = room('refectory'), P = man(r, x, y); const G = go(E, P, () => {}, { secs: 16, only: serve, until: (p, w, l) => l.some(e => e.what === 'spill') }); assert.ok(G.log.some(e => e.type === 'stone' && e.what === 'spill'), `at ${x},${y}`); assert.deepEqual(full(G), []); assert.ok(E.list.filter(e => e.type === 'server' && e.at).length === 1, 'one comes, not both'); }
});
test('REFECTORY: still at the table\'s foot, the server pours into the stone; he goes before it is full, and it runs away and does not count', () => {
  const E = start('refectory'), r = room('refectory'), P = man(r, 27.4, 2), K = one(E, 'kstone'); let G = go(E, P, () => {}, { secs: 14, only: serve, until: () => K.k > 0.4 }); assert.ok(K.k > 0.4, 'it comes, and pours'); G = go(E, P, (t, I) => I.hold('right', true), { secs: 3, only: serve }); assert.deepEqual(full(G), []); assert.equal(K.k, 0);
  Object.assign(P, at(r, 27.4, 2), { vx: 0 }); G = go(E, P, () => {}, { secs: 20, only: serve, until: () => LV.RULE.stones.size > 0 }); assert.deepEqual(full(G), ['refectory']); assert.ok(P.hp === 99);
});

test('SHELTER: its hollow is ice; the two fires of the way leave it as it is; the one on the shelf melts it, and no other ice', () => {
  const E = start('shelter'), r = room('shelter'), K = one(E, 'kstone'), B = E.list.filter(e => e.type === 'brazier' && e.mk.x >= r.tx0 && e.mk.x < r.tx1 && e.mk.y >= r.ty0 && e.mk.y < r.ty1), own = B.find(b => b.mk.own), kinds = only('kstone', 'brazier'), P = man(r, 6, 15); assert.equal(B.length, 3); assert.equal(own.mk.x + ',' + own.mk.y, K.mk.fire);
  for (const b of B) if (b !== own) LV.RULE.lit.add(b.mk.x + ',' + b.mk.y); let G = go(E, P, () => {}, { secs: 3, only: kinds }); assert.ok(K.iced && K.k === 0 && !full(G).length); assert.ok(![...LV.LEVEL.meltOf.values()].includes(K.mk.fire), 'no ice of the way answers to it');
  const [fx, fy] = ST.SHELTER.fire; for (const b of B) if (b !== own) assert.ok(Math.hypot(b.mk.x - K.mk.x, b.mk.y - K.mk.y) > Math.hypot(fx - ST.SHELTER.x, fy - ST.SHELTER.y), 'and it is the nearest fire to it, as ice is always melted'); Object.assign(P, at(r, fx - 1, fy), { face: 1, vx: 0, vy: 0 }); G = go(E, P, () => {}, { secs: 0.2, only: kinds }); blow(E, P); G = go(E, P, () => {}, { secs: 5, only: kinds }); assert.deepEqual(full(G), ['shelter']); assert.ok(K.ph !== 'fill' && K.k === 0);
  G = go(E, P, () => {}, { secs: 6, only: kinds }); assert.deepEqual(full(G), [], 'its own ice, once');
});
test('SHELTER: lit, and away before it was full: it is full the next time he is there. And the shelf is come to from the step under the sill, and is no hindrance on the way down', () => {
  const E = start('shelter'); LV.RULE.lit.add(one(E, 'kstone').mk.fire); const r = room('shelter'); let G = go(E, man(r, 8, 15), () => {}, { secs: 4, only: only('kstone') }); assert.deepEqual(full(G), ['shelter']);
  for (const w of SHAPES){ let top = 0; for (const d of [0.25, 0.4]) for (const x0 of [16.8, 17.4, 17.9]) if (top < 14.8){ const P = man(r, 16.2, 11, w); let j = 0; dress(P); play({ list: [] }, P, (t, I) => { dress(P); const [x] = where(r, P); I.hold('right', x < 22.4); if (j === 0 && x > x0){ I.tap('jump'); j = t; } if (j > 0 && j < 90 && t - j > d){ I.tap('jump'); j = 99; } I.hold('jump', j > 0); if (P.grounded && x > 20.6) top = where(r, P)[1]; }, { secs: 2 }); } assert.ok(Math.abs(top - 15) < 0.2, `${w}: on the shelf`);
    const Q = man(r, 12.5, 15, w); play({ list: [] }, Q, (t, I) => { dress(Q); I.hold('right', where(r, Q)[0] < 26); }, { secs: 4 }); assert.ok(where(r, Q)[0] > 24 && where(r, Q)[1] < 7, `${w}: and down past it, ${where(r, Q)}`); undress(); }
});

test('STILL: it rains on one who stands still under the cloud, and not sooner than a door of cloud opens, nor on one who moves, nor from beside it', () => {
  const K = only('kstone'); let E = start('still'), r = room('stilla'), P = man(r, 48.5, 2), G = go(E, P, () => {}, { secs: 20, only: K, until: () => LV.RULE.stones.size > 0 }); assert.deepEqual(full(G), ['still']); const t = G.log.find(e => e.what === 'rain').t; assert.ok(t >= 2.5 && t < 4.5, `${t}`);
  for (const [x, prog] of [[53.5, () => {}], [43.8, () => {}], [48.5, (q, I) => { I.hold('right', q % 1 < 0.15); I.hold('left', q % 1 > 0.5 && q % 1 < 0.65); }]]){ E = start('still'); r = room('stilla'); P = man(r, x, 2); G = go(E, P, prog, { secs: 15, only: K }); assert.ok(!G.log.some(e => e.type === 'stone'), `from ${x}`); }
});
test('STILL: the Hush come while he waits, and knock him off it; the cloud does not forget all he has stood, and going back to it is enough', () => {
  for (const x of [47.2, 48.5, 49.6]){ const E = start('still'), r = room('stilla'), P = man(r, x, 2, 'sword', 99); let stirred = 0, hits = 0, hp = 99; const G = go(E, P, (t, I) => { LV.RULE.hush = P.grounded && Math.abs(P.vx) < 0.6 ? LV.RULE.hush + 1 / 60 : 0; for (const e of E.list) if (e.type === 'hush' && e.alive && e.st !== 'idle') stirred++; if (P.hp < hp){ hits++; hp = P.hp; } const [q] = where(r, P); I.hold('right', q < 47); I.hold('left', q > 50); }, { secs: 40, only: only('kstone', 'hush'), until: (p, w, l) => l.some(e => e.what === 'full') }); assert.ok(stirred > 0, 'they stir'); assert.deepEqual(full(G), ['still'], `from ${x}: ${hits} blows`); assert.ok(hits <= 4, `from ${x}: it cost ${hits}`); }
  const E = start('still'), P = man(room('stilla'), 48.5, 2); P.face = 1; const G = go(E, P, (t, I) => { P.face = 1; I.hold('block', true); LV.RULE.hush = P.grounded && Math.abs(P.vx) < 0.6 ? LV.RULE.hush + 1 / 60 : 0; }, { secs: 20, only: only('kstone', 'hush'), until: () => LV.RULE.stones.size > 0 }); assert.deepEqual(full(G), ['still']); assert.ok(P.hp >= 97, `behind his guard it costs less: ${99 - P.hp}`);
});

test('HEAD: the channel\'s mouth shut, the water backs up to the old spout and fills it; no keeper tends that wheel; opened again the spout is dry', () => {
  const E = start('head'), r = room('head'), W = ST.HEAD, P = man(r, W.wheel[0] + 1.6, W.wheel[1]), K = only('kstone', 'wheel', 'sluicer'); P.face = -1; let G = go(E, P, () => {}, { secs: 6, only: K }); assert.deepEqual(full(G), [], 'as he finds it, it is dry'); blow(E, P); G = go(E, P, () => {}, { secs: 1.5, only: K }); assert.ok(!LV.RULE.wet.has('mouth')); assert.deepEqual(full(G), [], 'it takes its time');
  G = go(E, P, () => {}, { secs: 40, only: K }); assert.deepEqual(full(G), ['head'], 'once, though it runs on'); assert.ok(!LV.RULE.wet.has('mouth'), 'and nobody has turned it back'); blow(E, P); G = go(E, P, () => {}, { secs: 3, only: K }); assert.ok(LV.RULE.wet.has('mouth')); blow(E, P); G = go(E, P, () => {}, { secs: 10, only: K }); assert.deepEqual(full(G), ['head'], 'shut a second time it fills again'); assert.equal(LV.RULE.stones.size, 1, 'and that counts once');
  assert.ok(!LV.LEVEL.flows.some(f => f.key === 'mouth' && !f.soft), 'the channel there bears nobody along');
});

test('THE COUNT: in any order the long stone fills west to east, one at a time, only while he is there to see; and what he has seen is kept', () => {
  for (const order of [['head', 'weir', 'still'], ['refectory', 'shelter', 'weir', 'head', 'still']]){ const E = start('weir'), r = room('start'), L = one(E, 'longstone'), K = only('longstone'), far = man(room('weir'), 14, 19), P = man(r, 12, 2); for (const k of order){ LV.RULE.stones.add(k); LV.RULE.stones.add(k); } play(E, far, () => {}, { secs: 6, only: K }); assert.equal(LV.RULE.stonesSeen, 0, 'not while he is away');
    const seen = []; const G = play(E, P, () => { if (seen[seen.length - 1] !== LV.RULE.stonesSeen) seen.push(LV.RULE.stonesSeen); }, { secs: 20, only: K }); assert.deepEqual(seen, Array.from({ length: order.length + 1 }, (_, k) => k)); const xs = G.log.filter(e => e.what === 'pool').map(e => e.at.x); assert.equal(xs.length, order.length); assert.ok(xs.every((x, k) => !k || x > xs[k - 1]), 'west to east'); assert.ok(L); const again = play(E, P, () => {}, { secs: 6, only: K }); assert.ok(!again.log.some(e => e.type === 'stone'), 'and stays'); }
});
test('NOTHING IS GIVEN: no event of any stone gives a thing; no thread or chest is behind one; his save keeps the count by name, and not by where it stands', () => {
  const src = fs.readFileSync('src/side/regions/stones.js', 'utf8'), main = fs.readFileSync('src/side/main.js', 'utf8'), c = main.slice(main.indexOf("case 'stone': {"), main.indexOf("case 'missed':")); assert.ok(!/'chest'|'thread'|holds/.test(src)); assert.ok(c.length > 200 && !/banner|ITEMS|shards|relic|found\(/.test(c), 'no words and no prize'); assert.ok(/G\.stones = \[\.\.\.RULE\.stones\]/.test(c) && /store\(\)/.test(c)); assert.ok(/RULE\.stones = new Set\(G\.stones \|\| \[\]\)/.test(main));
  const E = start('weir'); assert.deepEqual(E.list.filter(e => ['kstone', 'longstone'].includes(e.type)).map(e => [e.d.harmless, e.d.prop]), [[true, true], [true, true]]);
});
