// Where a miniboss can be hit (src/side/hits.js): the drawing, not a box, and every blow answered. On in the trial only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers/browser.mjs';
// a picture 32 by 32 with only its right half there; and one piece of it, two units square, its left edge at the world's 10
const W = 32, data = new Uint8ClampedArray(W * W * 4); for (let y = 0; y < W; y++) for (let x = 16; x < W; x++) data[(y * W + x) * 4 + 3] = 255;
document.createElement = () => ({ getContext: () => ({ drawImage(){}, fillRect(){}, getImageData: () => ({ data }) }) });
globalThis.THREE = { CanvasTexture: class {}, NearestFilter: 0 };
const { HITS, readable, hitsAhead, hitsRound } = await import('../src/side/hits.js');
const skin = () => ({ mat: { map: { image: { width: W, height: W, src: 'half' } } }, m: { visible: true, position: { x: 10, y: 0, z: 0 }, geometry: { drawRange: { count: 6 }, attributes: { position: { array: [0, 0, 0, 2, 0, 0, 2, 2, 0, 0, 2, 0] }, uv: { array: [0, 0, 1, 0, 1, 1, 0, 1] } } } } });
const P = (x, face = 1) => ({ x, y: 0, face }), boss = (over = {}) => ({ st: 'fight', hp: 10, skin: [skin()], strike(){ return false; }, slam(){ return false; }, ...over });

test('off unless the trial turns it on: every miniboss is struck by its own rule', () => {
  assert.equal(HITS.on, false); const B = boss(), was = B.strike; assert.equal(readable(B).strike, was);
  assert.equal(hitsAhead(B, P(0), 1, true), true); assert.equal(hitsRound(B, P(11), 1, false), false);
  assert.match(readFileSync(new URL('../src/side/trial/start.js', import.meta.url), 'utf8'), /HITS\.on = true/); assert.doesNotMatch(readFileSync(new URL('../src/side/main.js', import.meta.url), 'utf8'), /HITS\.on\s*=/);
});
test('what is drawn is what is hit: a hole in the picture is not it, nor is what is behind him', () => {
  HITS.on = true; const B = boss();
  assert.equal(hitsAhead(B, P(9), 1.5, true), false, 'the left half of it is not there'); assert.equal(hitsAhead(B, P(9), 2.2, false), true); assert.equal(hitsAhead(B, P(9, -1), 2.2, true), false); assert.equal(hitsAhead(B, { ...P(9), y: 3 }, 2.2, true), false, 'over it');
  B.skin[0].body = 0; assert.equal(hitsAhead(B, P(9), 2.2, true), false, 'what has come off it is not it'); HITS.on = false;
});
test('every blow that touches it is answered, there: in full, in part, or not at all', () => {
  HITS.on = true; const blow = (B, d = 2) => { const ev = []; readable(B).strike(P(9), 2.2, d, ev); return ev; }, hurts = k => { const B = boss(); B.strike = (p, r, d, ev) => { B.hp -= d * k; ev.push({ type: 'hit', at: { x: 99, y: 99 } }); return true; }; return B; };
  let B = hurts(1), e = blow(B); assert.equal(e[0].type, 'hit'); assert.ok(e[0].at.x >= 11 && e[0].at.x <= 11.4, 'where the blade met it'); assert.ok(B.white > 0);
  B = hurts(0.5); e = blow(B); assert.deepEqual(e.map(v => v.type), ['miniPart']); assert.ok(!B.white);
  B = hurts(0); assert.deepEqual(blow(B).map(v => v.type), ['miniNo'], 'no spark of a hit when nothing was taken'); assert.deepEqual(blow(boss()).map(v => v.type), ['miniNo'], 'its own rule said nothing');
  B = boss({ strike(p, r, d, ev){ ev.push({ type: 'miniChain', at: {} }); return true; } }); assert.deepEqual(blow(B).map(v => v.type), ['miniChain'], 'the blow was for something else'); HITS.on = false;
});
test('all ten say what of them is open, and which drawing is their body', () => {
  for (const id of ['hauler', 'precentor', 'roped', 'lookout', 'topiary', 'shiftboss', 'geode', 'lid', 'hoistman', 'shotfirer', 'nightlantern']){ const s = readFileSync(new URL(`../src/side/${id}.js`, import.meta.url), 'utf8'), d = readFileSync(new URL(`../src/side/${id}-draw.js`, import.meta.url), 'utf8'); assert.match(s, /B\.tells = /, id); assert.match(d, /B\.skin = /, id); }
});
