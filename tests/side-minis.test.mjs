// The minibosses (phase 21, decisions 0.38 and 0.39; src/side/minis.js): each in an arena of its own that needs no gift
// and opens nothing on the climb; each beaten by its own answer and not by standing still; each made of our own pieces.
// Fought here with his real moves and no screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clock } from './helpers/browser.mjs';
const LV = await import('../src/side/level.js'), M = await import('../src/side/motor.js'), I = await import('../src/core/input.js'), { G, RELICS } = await import('../src/side/state.js');
const { makeHauler, HAULER } = await import('../src/side/hauler.js'), { HOUSE, heightAt } = await import('../src/side/regions/drawhouse.js'), { MINIS, MINI_IDS } = await import('../src/side/minis.js');
const root = new URL('..', import.meta.url).pathname, src = f => fs.readFileSync(root + f, 'utf8');
LV.loadLevel(0); LV.setGates();
const fresh = (col = 48) => { G.mini = {}; G.minimet = { hauler: 1 }; G.gates = {}; const B = makeHauler(null, null), P = M.newPlayer((B.room.tx0 + col + 0.5) * LV.T, B.room.y0 + heightAt(col) * LV.T + 0.02); P.hp = P.maxHp = 40; M.SIDE.pad = false; I.release(); for (let k = 0; k < 20; k++) M.stepPlayer(P, 1 / 120); P.events.length = 0; return { B, P }; };
const near = (B, P, d, face = 1) => { B.st = 'fight'; B.x = P.x - face * d; B.face = B.s = face; B.rest = 0; B.y = P.y; };
const step = (B, P, ev = []) => { for (let s = 0; s < 2; s++){ M.stepPlayer(P, 1 / 120); clock.t += 1 / 120; } I.endFrame(); B.step(P, 1 / 60, null, ev); return ev; };

test('every miniboss has an arena in its level, no gate on it, a relic nobody else has, and a picture of pieces we made', () => {
  for (const n of Object.keys(MINIS)){ const L = LV.loadLevel(+n), r = L.rooms.filter(r => r.mini); assert.equal(r.length, 1); assert.ok(MINI_IDS.includes(r[0].mini)); assert.ok(!r[0].gate && !r[0].wing, 'it is no wing, and nothing shuts it');
    const c = L.marks.find(m => m.type === 'chest' && m.prize === r[0].mini); assert.ok(c && RELICS[c.holds.slice(6)]); assert.ok(fs.existsSync(`${root}assets/side/px_${r[0].mini}/atlas.png`)); assert.ok(fs.existsSync(`${root}assets/side/px_${r[0].mini}/face.png`), 'and its face for the lore page'); }
  LV.loadLevel(0); LV.setGates();
});
test('he can stand and roll anywhere in the vault, and the Hauler too: the floor is as it was drawn, thirteen clear over it', () => {
  const { B } = fresh(), r = B.room; for (let c = HOUSE.lip + 1; c <= HOUSE.east; c++){ const x = (r.tx0 + c + 0.5) * LV.T, f = heightAt(c); assert.ok(LV.solidAt(x, r.y0 + (f - 0.5) * LV.T), `floor at ${c}`); for (let y = 0; y < 13; y++) assert.ok(!LV.solidAt(x, r.y0 + (f + y + 0.5) * LV.T), `clear at ${c},${f + y}`); }
  for (let c = HOUSE.lip + 2; c <= HOUSE.east; c++) assert.ok(Math.abs(heightAt(c) - heightAt(c - 1)) <= 1, 'a step at a time');
});
test('left alone he walks his round, hatch to hatch, and does not see him on the landing', () => {
  const { B, P } = fresh(); P.x = (B.room.tx0 + 8.5) * LV.T; P.y = B.room.y0 + HOUSE.land * LV.T; let lo = 1e9, hi = 0; for (let k = 0; k < 60 * 60; k++){ B.step(P, 1 / 60, null, []); lo = Math.min(lo, B.x); hi = Math.max(hi, B.x); }
  assert.equal(B.st, 'asleep'); assert.ok(hi - lo > 14, `he crosses the vault (${(hi - lo).toFixed(1)})`);
});
test('a swing: over 0.6 of a second of warning, at every distance; standing still costs a heart; one heart, not two', () => {
  for (const d of [1, 2, 3, 4, 5]) for (const col of [30, 45, 60]){ const { B, P } = fresh(col); near(B, P, d); const ev = []; let tell = null, hit = null; for (let k = 0; k < 200 && hit === null; k++){ step(B, P, ev); if (tell === null && ev.some(e => e.type === 'miniTell')) tell = k; if (P.hp < 40) hit = k; }
    assert.ok(hit !== null, `stood still at ${d}, column ${col}: not touched`); assert.ok((hit - tell) / 60 >= 0.6, `warning ${((hit - tell) / 60).toFixed(2)}`); assert.equal(P.hp, 39); }
});
test('the way out of it: rolled through, or blocked, it costs nothing', () => {
  for (const mode of ['swing', 'quick']) for (const act of ['roll', 'block']) for (const d of [2, 3, 4]){ let wide = 0;
    for (let at = 0; at < 1.3; at += 0.05){ const { B, P } = fresh(60); near(B, P, d); if (mode === 'quick'){ B.phase = 2; B.turned = true; B.hp = 10; B.last = 'swing'; } let on = false, ok = true, seen = false;
      for (let k = 0; k < 260; k++){ if (B.mode === mode){ seen = true; if (act === 'roll'){ if (B.rig.t >= at && !on){ on = true; I.tap('roll'); } if (on || B.rig.t > at - 0.1) I.hold('left', true); } else { P.face = -1; I.hold('block', B.rig.t >= at); } } else if (seen) break; step(B, P); if (P.hp < 40){ ok = false; break; } }
      if (ok && seen) wide += 0.05; }
    assert.ok(wide >= (act === 'roll' ? 0.2 : 0.4), `${mode}, ${act} from ${d}: ${wide.toFixed(2)} s wide`); }
});
test('from in front a full bucket takes the blow; his back does not; a swing leaves it open for a second and more', () => {
  const { B, P } = fresh(60); near(B, P, 2); let ev = []; B.strike({ ...P, face: -1 }, 2, 1, ev); assert.equal(ev[0].type, 'block'); assert.equal(B.hp, HAULER.hp);
  ev = []; B.strike({ ...P, x: B.x - 1.5, face: 1 }, 2, 1, ev); assert.equal(ev[0].type, 'hit'); assert.equal(B.hp, HAULER.hp - 1);
  // rolled through: from when he is behind him to when the Hauler faces him again
  const q = fresh(60); near(q.B, q.P, 3); let open = 0; for (let k = 0; k < 400; k++){ const B = q.B, P = q.P; if (B.mode === 'swing' && B.rig.t > 1.2){ P.x = B.x - 1.5; P.y = B.y; P.vx = 0; } B.step(P, 1 / 60, null, []); if (B.mode === 'swing' && B.rig.t > 1.2 && (P.x - B.x) * B.face < 0) open += 1 / 60; if (open && B.mode === 'walk') break; } assert.ok(open > 1.2, `${open.toFixed(2)} s`);
});
test('downhill his buckets carry him on; uphill they hardly do', () => {
  const go = (col, face) => { const { B, P } = fresh(col); near(B, P, 2.5, face); P.hp = 99; const x0 = B.x; let far = 0, seen = false; for (let k = 0; k < 300; k++){ B.step(P, 1 / 60, null, []); if (B.mode === 'swing'){ seen = true; far = Math.abs(B.x - x0); } else if (seen) break; } return far; };
  const down = go(44, 1), flat = go(80, -1), up = go(61, 1); assert.ok(down > flat * 1.3 && up < flat * 0.6, `down ${down.toFixed(1)}, level ${flat.toFixed(1)}, up ${up.toFixed(1)}`);
});
test('empty, he goes to the nearest open hatch and draws; its lid shut before he comes, he has to cross to the other', () => {
  const run = shut => { const { B, P } = fresh(48); B.st = 'fight'; B.water = 0; B.x = (B.room.tx0 + 66) * LV.T; B.rest = 0; P.hp = 99; const ev = []; if (shut){ const h = B.hatches[1]; B.strike({ ...P, x: h.x - 1, y: h.y, face: 1 }, 1.5, 1, ev); assert.equal(ev.filter(e => e.type === 'miniLid').length, 1); assert.deepEqual(B.hatches.map(h => h.open), [true, false]); } let t = 0; for (; t < 20; t += 1 / 60){ B.step(P, 1 / 60, null, ev); if (B.mode === 'draw') break; } return { t, k: B.to.k, B, P }; };
  const a = run(false), b = run(true); assert.equal(a.k, 1); assert.equal(b.k, 0); assert.ok(b.t > a.t + 2, `${a.t.toFixed(1)} s, ${b.t.toFixed(1)} s`);
  // while he draws he is open from all sides, and the bucket is down the hatch
  for (let k = 0; k < 60; k++) a.B.step(a.P, 1 / 60, null, []); assert.ok(Math.abs(a.B.buckets()[0].x - a.B.hatches[1].x) < 0.3, 'over the hatch'); const ev = []; a.B.strike({ ...a.P, x: a.B.x + 1.5, y: a.B.y, face: -1 }, 2, 1, ev); assert.equal(ev[0].type, 'hit');
});
test('at half he bellows, once, and pours half of it out; beaten, he falls and stays fallen, and what he kept goes', () => {
  const { B, P } = fresh(60); near(B, P, 2); B.strike({ ...P, x: B.x - 1.5, face: 1 }, 2, HAULER.hp * 0.5, []); let bellows = 0, was = ''; for (let k = 0; k < 60 * 9; k++){ P.hp = 40; B.step(P, 1 / 60, null, []); if (B.mode === 'bellow' && was !== 'bellow') bellows++; was = B.mode; } assert.equal(bellows, 1); assert.equal(B.phase, 2);
  const ev = []; B.strike({ ...P, x: B.x - B.face * 1.5, y: B.y, face: B.face }, 2, 99, ev); assert.equal(B.st, 'die'); assert.equal(ev.at(-1).type, 'miniDie'); for (let k = 0; k < 60 * 12; k++) B.step(P, 1 / 60, null, ev); assert.equal(B.st, 'dead'); assert.equal(ev.filter(e => e.type === 'miniDead').length, 1); assert.ok(!B.active() && !B.strike(P, 2, 1, []));
  G.mini = { hauler: 1 }; const again = makeHauler(null, null); assert.equal(again.st, 'dead'); G.mini = {};
  G.gates = { 0: { hauler: 1 } }; LV.setGates(G.gates[0]); G.gates = {}; assert.ok(LV.LEVEL.marks.some(m => m.type === 'mover' && m.key === 'hauler'), "the well's own bucket");
});
test('he leaves: the Hauler goes back to his round, whole', () => {
  const { B, P } = fresh(60); near(B, P, 2); B.strike({ ...P, x: B.x - 1.5, face: 1 }, 2, 5, []); P.y = B.room.y1 + 6; for (let k = 0; k < 120; k++) B.step(P, 1 / 60, null, []); assert.equal(B.st, 'asleep'); assert.equal(B.hp, HAULER.hp);
});
test("the Hauler's Pad: a hit does not throw him; without it, it does", () => {
  const a = fresh(60).P; M.hurt(a, 1, a.x + 1, 'x'); assert.ok(a.vx < 0 && !a.grounded); const b = fresh(60).P; M.SIDE.pad = true; M.hurt(b, 1, b.x + 1, 'x'); assert.equal(b.vx, 0); assert.ok(b.grounded); assert.equal(b.hp, 39); M.SIDE.pad = false;
});
test('his pieces: ninety and more in the drawing, every one of them in the picture, and room for them in the mesh', async () => {
  const { Hauler } = await import('../src/side/hauler-rig.js'), { ATLAS } = await import('../src/side/hauler-atlas.js'), R = new Hauler(); let most = 0;
  for (const m of ['walk', 'stand', 'swing', 'quick', 'bellow', 'draw', 'struck', 'fall']){ R.play(m); for (let k = 0; k < 240; k++){ R.step(1 / 60); most = Math.max(most, R.parts.length); for (const p of R.parts) assert.ok(ATLAS.at[p[0]] || p[0] === 'EYE', p[0]); } }
  assert.ok(most >= 90 && most <= 128, `${most}`); assert.match(src('src/side/puppet.js'), /max = 128/);
});
test("the well's bucket goes once he has fallen, from the floor of the well to the grotto's door, and takes up whoever stands in its way", () => {
  LV.loadLevel(0); LV.setGates({ hauler: 1 }); M.SIDE.pad = false; const w = LV.LEVEL.rooms.find(r => r.name === 'well'), m = LV.LEVEL.movers.find(m => m.key === 'hauler');
  for (const at of [0, 5]){ LV.PHASE.t = at; const P = M.newPlayer(m.cx, w.y0 + 1.02); I.release(); let top = 0; for (let k = 0; k < 120 * 26; k++){ LV.PHASE.t += 1 / 120; clock.t += 1 / 120; M.stepPlayer(P, 1 / 120); top = Math.max(top, P.y - w.y0); } assert.ok(top > 18, `carried to ${top.toFixed(1)}`); }
  LV.setGates(); LV.PHASE.t = 3; const a = LV.moverAt(m, 3), b = LV.moverAt(m, 9); assert.deepEqual(a, b, 'and hangs still until then'); LV.PHASE.t = 0;
});
