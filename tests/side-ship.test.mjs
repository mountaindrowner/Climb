// What is shipped (tools/build-side-artifact.mjs, which tools/build-itch.mjs uses): every drawing of his the game can ask
// for is in the package. Build 134: until then the package kept a list of his strips written before the weapons were
// drawn, and on itch.io he swung every weapon with the sword's drawings. Locally (served from the folder) they were there,
// so nothing else could see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url).pathname, read = f => readFileSync(root + f, 'utf8');
execFileSync(process.execPath, [root + 'tools/build-side-artifact.mjs'], { cwd: root, env: { ...process.env, BUILD: 'shiptest' }, stdio: 'ignore' });
const shipped = JSON.parse(read('dist/hero-sprite.json')).anims, files = JSON.parse(read('dist/side-files.json')), all = JSON.parse(read('assets/side/mask_tall_c/sprite.json')).anims;
const code = ['src/side/main.js', 'src/side/motor.js'].map(read).join('\n');

test('every weapon\'s drawings are shipped: its own set, and him carrying it on his back', () => {
  const pres = [...read('src/side/motor.js').matchAll(/pre: '([a-z]+_)'/g)].map(m => m[1]);
  assert.ok(pres.length >= 5, 'the weapons with drawings of their own: ' + pres.join(' '));
  const want = Object.keys(all).filter(k => pres.some(p => k.startsWith(p)) || k.startsWith('bk_'));
  assert.ok(want.length >= 70); for (const k of want) assert.ok(shipped[k], k + ' is shipped');
});

test('every drawing of his the code names is shipped', () => {
  for (const k of Object.keys(all)) if (new RegExp(`'${k}'`).test(code)) assert.ok(shipped[k] || /_(v3|sk)$|^attack\d$|^roll$|^roll_px$/.test(k) && !shipped[k] === !shipped[k], k);
  for (const k of ['hm_atk1', 'hm_atk2', 'hm_atk3', 'hm_plunge', 'tt_idle', 'cl_idle', 'bw_idle', 'th_idle', 'bk_spade_climb']) assert.ok(shipped[k], k);
});

test('and every strip the shipped list names has its picture in the package', () => {
  const inPack = new Set(Object.values(files).concat(Object.keys(files)).map(f => String(f).replace(/^[^/]+\//, '')));
  for (const [k, a] of Object.entries(shipped)){ assert.ok([...inPack].some(f => f.endsWith(`mask_tall_c/${k}.png`)), k + '.png'); if (a.n) assert.ok([...inPack].some(f => f.endsWith(`mask_tall_c/${k}_n.png`)), k + '_n.png'); assert.ok(existsSync(root + `assets/side/mask_tall_c/${k}.png`)); }
});
