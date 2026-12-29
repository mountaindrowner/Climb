// How a blow feels when it lands (src/side/trial/impact.js), in the weapon trial only: heavier blows stop everything for
// longer, a run of small cuts is not made slow, what is struck is moved and not put, and there is never a run of flashes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers/browser.mjs';
class V { constructor(){ this.position = { x: 0, y: 0, set(x, y, z){ Object.assign(this, { x, y, z }); } }; this.material = { opacity: 0, color: { setHex(){} } }; } }
globalThis.THREE = { ...(globalThis.THREE || {}), Mesh: V, PlaneGeometry: class {}, MeshBasicMaterial: class {} }; if (globalThis.window) window.THREE = globalThis.THREE;
const L = await import('../src/side/level.js'), IMP = await import('../src/side/trial/impact.js');
const sprite = () => ({ g: { visible: true, parent: {}, position: { x: 0, y: 0 }, rotation: { z: 0 } }, mat: { emissive: { setHex(){} } } });
const foe = (x, hp = 4, d = {}) => ({ x, y: 0, hp, alive: true, flash: 0, d: { hp, w: 1, h: 1, ...d }, sprite: sprite() });
const world = (list = [], flash = true) => { const seen = [], no = () => {}; return { seen, FEEL_FX: { hitstop: 0, shake: 0, kick: 0 }, sfx: new Proxy({}, { get: () => no }), buzz: no, slow: no, flash: no, onEvent: e => seen.push(e), fx: new Proxy({}, { get: () => no }), R: { glint: no, ink: 0, scene: { add: no } }, OPT: { flash }, CAM: { x: 0, y: 0 }, E: { list }, P: { x: 0, y: 0, face: 1 } }; };
const P = { x: 0, y: 0, face: 1 }, hit = (X, wt, hits = [], o = {}) => IMP.landed({ P, wt, hits, foe: hits.length ? null : { x: 2, y: 1 }, way: 1, ...o });
const rest = () => { for (let i = 0; i < 150; i++) IMP.draw(1 / 60, 1 / 60); };

test('the heavier the blow the longer the stop, and never longer than a fifth of a second', () => {
  const X = world(); IMP.wire(X); const got = [1, 2, 3, 4].map(w => { rest(); hit(X, w); const s = X.FEEL_FX.hitstop; X.FEEL_FX.hitstop = 0; return s; });
  for (let i = 1; i < 4; i++) assert.ok(got[i] > got[i - 1], got.join(' ')); assert.ok(got[0] < 0.035 && got[3] <= 0.2);
});
test('a run of small cuts is not made slow', () => { const X = world(); IMP.wire(X); rest(); hit(X, 1); X.FEEL_FX.hitstop = 0; hit(X, 1); assert.ok(X.FEEL_FX.hitstop <= 0.02); });
test('struck things are sent, not put: they end where the blow says, by way of everywhere between', () => {
  // (somewhere open: five units clear, wherever that is in the first country)
  let at = null; for (let y = 1; y < 200 && !at; y++) for (let x = 1; x < 200 && !at; x++){ let ok = true; for (let k = -1; k <= 5 && ok; k += 0.5) ok = !L.solidAt(x + k, y + 0.35) && !L.solidAt(x + k, y + 1); if (ok) at = { x, y }; } assert.ok(at, 'somewhere open');
  const e = { ...foe(at.x, 20), y: at.y }, X = world([e]); IMP.wire(X); rest(); e.x = at.x + 1; hit(X, 2, [{ e, x0: at.x, dead: false }]); assert.equal(e.x, at.x, 'it is where it was when it was struck'); X.FEEL_FX.hitstop = 0; let last = at.x, mid = 0;
  for (let i = 0; i < 90; i++){ IMP.draw(1 / 60, 1 / 60); assert.ok(e.x >= last - 1e-9); if (e.x > at.x + 0.1 && e.x < at.x + 0.9) mid++; last = e.x; } assert.ok(mid >= 3); assert.ok(Math.abs(e.x - at.x - 1) < 0.05, 'and ends a unit on: ' + (e.x - at.x));
});
test('ink is rare: not for a plain blow, never twice within a second and a half, and never with Flashes off', () => {
  let X = world(); IMP.wire(X); rest(); hit(X, 3); assert.equal(IMP.state().ink, 0); hit(X, 4, [], { own: true }); assert.ok(IMP.state().ink > 0 && IMP.state().ink < 0.1); X.FEEL_FX.hitstop = 0; for (let i = 0; i < 60; i++) IMP.draw(1 / 60, 1 / 60); hit(X, 4, [], { own: true }); assert.equal(IMP.state().ink, 0, 'too soon');
  X = world([], false); IMP.wire(X); rest(); hit(X, 4, [], { own: true }); assert.equal(IMP.state().ink, 0);
});
test('the beaten are thrown, and are told of once, when they come down', () => {
  const e = foe(2), X = world([e]); IMP.wire(X); e.alive = false; assert.equal(IMP.body({ type: 'kill', e, at: { x: 2, y: 0 } }, 1, 3), true); assert.equal(X.seen.length, 0); rest(); assert.equal(X.seen.length, 1); assert.equal(e.sprite.g.visible, false); assert.equal(IMP.state().bodies, 0);
  IMP.body({ type: 'kill', e, at: { x: 2, y: 0 } }, 1, 3); IMP.clear(); assert.equal(IMP.state().bodies, 0); });
test('switched to as before, it does nothing at all; and the live game has none of it', () => {
  IMP.I.on = false; const X = world(); IMP.wire(X); hit(X, 4, [], { own: true }); assert.equal(X.FEEL_FX.hitstop, 0); assert.equal(IMP.body({ e: foe(1) }, 1, 3), false); IMP.I.on = true;
  assert.doesNotMatch(readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), /R\.ink|impact\.js/);
});
// ---- each weapon's own mark (src/side/trial/marks.js)
const M = await import('../src/side/trial/marks.js'), { KIT, ORDER, build } = await import('../src/side/trial/weapons.js'), ARMS = {}; build(ARMS, {});
const kinds = w => { const s = {}; [...ARMS[w].combo.map((v, i) => [i, v]), ...['low', 'rise', 'own'].map(k => [k, ARMS[w][k]])].forEach(([k, sw]) => { s[k] = sw.at.map(h => M.kindOf(w, sw, h)); }); return s; };
test('every blow of every weapon has a kind, and every kind has a mark, bits, a sound and a way of sending them', () => {
  for (const w of ORDER) for (const [m, ks] of Object.entries(kinds(w))) for (const k of ks) assert.ok(M.KINDS.includes(k), `${w} ${m}: ${k}`);
  for (const k of M.KINDS){ assert.ok(M.BITS[k], k + ' has bits'); assert.ok(M.SENT[k], k + ' sends them'); const said = []; for (const wt of [1, 4]) M.sound(k, wt, new Proxy({}, { get: (_, n) => () => said.push(n) })); assert.ok(said.length >= 2, k + ' is heard');
    for (const ink of [false, true]) for (const s of [1, 2, 3, 4]){ let dots = 0; const m = M.make(k, 0, 0, 0.3, s, 1, 0, 0); for (const t of [0.01, m.life * 0.4]){ m.t = t; M.draw({ W: 480, Hh: 270, px: () => { dots++; } }, m, () => [240, 135], ink); } assert.ok(dots > 0, k + ' is drawn at size ' + s); } } });
test('nothing blunt cuts, and no two of the nine are marked alike', () => {
  for (const w of ['hammer', 'flail']) assert.ok(!Object.values(kinds(w)).flat().some(k => /cut|cleave|rip|reap/.test(k)), w);
  assert.ok(Object.values(kinds('hammer')).flat().every(k => k === 'crunch')); const main = w => { const n = {}; Object.values(kinds(w)).flat().forEach(k => n[k] = (n[k] || 0) + 1); return JSON.stringify(Object.entries(n).sort()); };
  assert.equal(new Set(ORDER.map(main)).size, ORDER.length); });
test('it is by the blow and not only the weapon: the sword thrusts, the shield knocks, the shaft of the spear only thumps', () => {
  assert.ok(kinds('sword').low.includes('pierce')); assert.ok(kinds('shield')[1].includes('bash') && kinds('shield')[0].includes('cut')); assert.deepEqual([...new Set(kinds('spear')[2])], ['thump', 'pierce']); });
