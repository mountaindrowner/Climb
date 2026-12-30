// The weapon trial (trial.html) runs the real game with other rules. These hold it apart from the game players get, and
// hold its weapons to the numbers on docs/weapon-balance-sheet.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRIAL } from '../src/side/trial-hook.js';
import { KIT, plain } from '../src/side/hero/weapons.js';
import { FIGHTS } from '../src/side/trial/fights.js';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('the trial is off unless its own page turns it on', () => {
  assert.equal(TRIAL.on, false);
  for (const f of ['src/side/main.js', 'src/side/motor.js', 'src/side/enemies.js', 'side.html']) assert.ok(!/from '[^']*trial\/|import '[^']*trial\/|trial\.html['"]/.test(read(f)), f + ' reaches into the trial');
  for (const m of read('src/side/motor.js').matchAll(/^.*TRIAL\.(swing|hurt).*$/gm)) assert.match(m[0], /TRIAL\.(on|hero)/, 'asked only when it is on: ' + m[0].trim().slice(0, 80));
});
test('nine weapons, each with a rule and a price, each doing what the sheet says when played plainly', () => {
  assert.equal(Object.keys(KIT).length, 9);
  for (const [w, K] of Object.entries(KIT)){ assert.ok(K.rule && K.say && K.price, w); assert.ok(Math.abs(plain(w) - K.dps) <= 0.15, `${w}: ${plain(w).toFixed(2)} a second, the sheet says ${K.dps}`); }
});
test('twenty-nine fights, no two the same', () => {
  assert.equal(FIGHTS.length, 29); assert.equal(new Set(FIGHTS.map(f => f.id)).size, 29);
});
