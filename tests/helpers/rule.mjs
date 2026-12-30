// The checks tests/side-rule*.test.mjs make of each region's rule; what they are is written there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './browser.mjs';
const R = await import('./reach.mjs');
const LV = await import('../../src/side/level.js');
const { RULES } = await import('../../src/side/seams.js');
const { HOLD, DOOR, GIVEN } = LV, count = (L, v) => L.tiles.reduce((n, t) => n + (t === v ? 1 : 0), 0);
export const way = (N, gifts) => { const G = R.graph(N, gifts), pool = G.marks.find(m => m.type === 'pool' && !m.plain); return R.runback(G, { x: pool.x + 4, y: pool.y + 1 }, R.nearGoal(R.goalOf(G.marks))); };
export function rules(some){ for (const N of Object.keys(RULES).map(Number).filter(some)){
  const NAME = R.LEVELS[N].name;
  test(`${NAME}: with its keeper standing and what he has when he comes, the keeper can be come to from the water`, () => {
    assert.ok(way(N, R.arrival(N)), 'a way from the raising water to the keeper');
  });
  test(`${NAME}: with its keeper fallen the way from the water to its hall is no longer, and a quick way is marked`, () => {
    const a = way(N, R.GIFTS), b = way(N, [...R.GIFTS, 'fallen']); assert.ok(a && b);
    assert.ok(b.units <= a.units + 6, `fallen ${Math.round(b.units)} units, standing ${Math.round(a.units)}`);
    assert.ok({ ...R.loadLevel(N) }.rooms.some(r => r.quick), 'a room of the quick way');
  });
} }
