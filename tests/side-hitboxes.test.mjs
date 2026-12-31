// What is hit is what is drawn (build 145): his blows on creatures, creatures on him, and how high and far each body goes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import './helpers/browser.mjs';
const { sweep } = await import('../src/side/hero/sweep.js'), { make } = await import('../src/side/hero/weapons.js'), { TRIAL } = await import('../src/side/trial-hook.js');
const { HIGH, leapt, wear, back, BODIES } = await import('../src/side/hero/bodies.js'), { hitBox, slamEnemies } = await import('../src/side/enemies.js'), { onHim } = await import('../src/side/motor.js');
const src = f => readFileSync(new URL('../src/side/' + f, import.meta.url), 'utf8');

test('a quick swing leaves no gap a small thing could slip through', () => { let n = 0;
  for (const w of ['sword', 'hammer', 'flail', 'spear', 'hooks']){ const m = make(w); for (const s of [...m.combo, m.low, m.rise, m.own, m.dash].filter(Boolean)) for (const b of sweep(w, s.move)) for (let i = 1; i < b.segs.length; i++){ const p = b.segs[i], q = b.segs.slice(0, i).reverse().find(q => q.what === p.what); if (!q || p.t - q.t > 0.0125) continue; n++; const d = Math.hypot(p.x1 + p.mx - q.x1 - q.mx, p.y1 - q.y1); assert.ok(d < 9, `${w} ${s.move}: ${d.toFixed(1)} pixels between one moment and the next`); } }
  assert.ok(n > 2000, n + ' lines'); });

// a creature of one 1 by 1 drawing at (x, y): what the plunge, the arrows and the ember arts ask of it
const foe = () => ({ x: 0, y: 0, hp: 9, alive: true, flash: 0, st: 'x', d: { hp: 9, w: 0.5, h: 1 } }), P = { x: 0, y: 0, h: 2.4, face: 1 };
test('a plunge, an arrow and an ember art hit the drawing, not the box round it', () => { const was = TRIAL.fills;
  try { for (const [drawn, far] of [[false, 0], [true, 0], [true, 3]]){ TRIAL.fills = () => drawn; for (const go of [e => hitBox({ list: [e] }, far - 1, far + 1, 0, 1, 2, [], new Set(), 5), e => slamEnemies({ list: [e] }, { ...P, x: far }, 1, 2, [])]){ const e = foe(); go(e); assert.equal(e.hp < 9, drawn, `drawn there ${drawn}, ${far} off`); } }
    TRIAL.fills = undefined; const e = foe(); hitBox({ list: [e] }, -1, 1, 0, 1, 2, [], new Set(), 5); assert.equal(e.hp, 7, 'and without the new hero, the box'); } finally { TRIAL.fills = was; } });

test('what flies at him has to meet his drawing, and what bites or rams him too', () => { const was = TRIAL.at; try { TRIAL.at = () => false; assert.equal(onHim(0, 1), false); TRIAL.at = undefined; assert.equal(onHim(0, 1), true); } finally { TRIAL.at = was; }
  for (const [f, n] of [['enemies.js', 5], ['regions/scriptorium.js', 1], ['regions/tempest.js', 1], ['regions/gardens.js', 1], ['regions/firmament.js', 1], ['throws.js', 1], ['wyrm.js', 2], ['boss.js', 1], ['toll.js', 1], ['fallen.js', 1]]) assert.ok((src(f).match(/onHim\(|atHim\(/g) || []).length >= n, f + ' asks'); });

test('no body, and no change of body in the air, jumps higher than he does himself', () => { const own = ['blade', 'spade', 'clapper', 'tooth', 'bow', 'thorns'];
  // (leapt gives what this jump may have, of what a jump and a second jump of his own are together)
  try { for (const a of own) for (const b of own) for (const c of own){ const q = { weapon: a, vx: 0 }; wear(q); let h = leapt('jump'); q.weapon = b; wear(q); h = leapt('again'); q.weapon = c; wear(q); h = leapt('again'); assert.ok(h > 0.5 && h <= HIGH + 1e-6, [a, b, c, h].join(' ')); } } finally { back(); }
  assert.ok(BODIES.flail.leap < BODIES.flail.run, 'the flail\'s great speed is for the ground'); });

test('every weapon\'s card says what shape he takes with it, in short lines', async () => { const { TEACH } = await import('../src/side/state.js'); for (const t of TEACH.filter(t => t.arm)){ const all = [t.does, ...t.how, ...(t.more || [])]; assert.ok(all.some(l => /change weapon, and shape/.test(l)), t.name); assert.ok(all.some(l => /[Yy]ou (are|stand|run)/.test(l)), t.name); for (const l of all){ assert.ok(l.length <= 110, l); assert.doesNotMatch(l, /anxi|fear|worry|panic|calm|peace/i); } } });

// ---- things that stand where they are (build 149): fires, levers, ropes
test('a fire his own step carries him through is struck by that blow; one behind him, or that he never reached, is not; and no creature is, that way', async () => { const { ranThrough } = await import('../src/side/hero/blows.js');
  const thing = (x, more = {}) => ({ x, y: 0, d: { w: 0.5, h: 1, prop: true, ...more } }), at = (x, face = 1) => ({ x, y: 0, h: 2.4, face });
  assert.ok(ranThrough(at(2), { x0: 0 }, thing(1))); assert.ok(ranThrough(at(-2, -1), { x0: 0 }, thing(-1))); assert.ok(!ranThrough(at(2), { x0: 0 }, thing(-0.5)), 'behind where he began'); assert.ok(!ranThrough(at(2), { x0: 0 }, thing(3)), 'not come to: that is for the blade'); assert.ok(!ranThrough(at(2), { x0: 0 }, thing(1, { prop: false })), 'a creature'); assert.ok(!ranThrough({ ...at(2), y: 4 }, { x0: 0 }, thing(1)), 'over it'); assert.ok(!ranThrough(at(0), { x0: 0 }, thing(0.1)), 'no step'); });
test('an arrow or an ember art does not push a thing along; it does a creature', () => { for (const prop of [true, false]){ const e = foe(); e.d.prop = prop; const x = e.x; hitBox({ list: [e] }, -1, 1, 0, 1, 1, [], new Set(), -5); assert.equal(e.x === x, prop); } });
