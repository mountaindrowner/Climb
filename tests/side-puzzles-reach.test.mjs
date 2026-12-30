// The puzzles' prizes (phase 22): not come to without working the puzzle out, and come to with it, by the real motor from
// where he wakes. Apart from tests/side-puzzles.test.mjs because each of these walks a whole region.
import { test } from 'node:test';
import assert from 'node:assert/strict';
const R = await import('./helpers/reach.mjs');
const PZ = await import('../src/side/regions/rootspuzzles.js');
const near = (G, r, x, y) => [...G.seen].some(k => Math.abs(k % G.W - r.tx0 - x) <= 2 && Math.abs(Math.floor(k / G.W) - r.ty0 - y) <= 1);
const WHERE = { crust: ['tunnel', PZ.CRUST.hollow[0] + 2, PZ.CRUST.hollow[1]], float: ['drownedhall', PZ.FLOAT.x + 2, PZ.FLOAT.pit], counted: ['sorting', PZ.BIER.chest, PZ.BIER.loft] };
test('the Roots: with the Warden\'s hammer and no puzzle worked out, none of the three prizes; with them worked out, all three', () => {
  const no = R.graph(0, ['breaker', 'unsolved']), rooms = no.rooms; for (const [k, [n, x, y]] of Object.entries(WHERE)) assert.ok(!near(no, rooms.find(r => r.name === n), x, y), `${k}: come to without it`);
  for (const n of ['tunnel', 'drownedhall', 'sorting']) assert.ok(R.reached(no.seen, rooms.find(r => r.name === n), no.W), `${n} itself is come to`);
  const yes = R.graph(0, ['breaker']); for (const [k, [n, x, y]] of Object.entries(WHERE)){ assert.ok(yes.gates.includes(k), `${k} is come to`); assert.ok(near(yes, rooms.find(r => r.name === n), x, y), `${k}: its prize`); }
});
