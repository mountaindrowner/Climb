// What there is to find is all there, in every region: one relic (a known one, no two regions the same), two scarf
// threads (on the climb; a wing behind a gate has a relic of its own, and may have more), the three people once each, and every urn, chest and person standing on something with room over it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, loadLevel, ROCK, LEDGE, REGION_DATA } from '../src/side/level.js';
import { RELICS, TEACH, ABILITY, BOON } from '../src/side/state.js';
import { SCRIPT, PEOPLE } from '../src/side/talk.js';

const relics = [];
for (let N = 0; N < LEVELS.length; N++){
  const { W, H, tiles, marks, rooms } = { ...loadLevel(N) }, NAME = LEVELS[N].name;
  const wingOf = m => { const r = rooms.find(r => (r.gate || r.wing) && m.x >= r.tx0 && m.x < r.tx1 && m.y >= r.ty0 && m.y < r.ty1); return r ? r.title || r.name : ''; };
  const miniOf = m => rooms.find(r => r.mini && m.x >= r.tx0 && m.x < r.tx1 && m.y >= r.ty0 && m.y < r.ty1);   // (phase 21) in a miniboss's arena: it leaves a relic of its own
  const at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? ROCK : tiles[j * W + i];
  test(`${NAME}: a relic, two threads, the three people`, () => {
    const chests = marks.filter(m => m.type === 'chest'), relic = m => /^relic:/.test(m.holds || ''), wings = new Set(marks.map(wingOf).filter(Boolean));
    const rel = chests.filter(m => relic(m) && !wingOf(m) && !miniOf(m));
    for (const r of rooms.filter(r => r.mini)){ const c = chests.filter(m => relic(m) && miniOf(m) === r); assert.equal(c.length, 1, `one relic of the ${r.mini}'s`); assert.equal(c[0].prize, r.mini, 'shut until it has fallen'); const id = c[0].holds.slice(6); assert.ok(RELICS[id]); relics.push(id); }
    assert.equal(rel.length, 1, 'one relic'); const id = rel[0].holds.slice(6); assert.ok(RELICS[id], `relic ${id} is not a known one`); relics.push(id);
    // (a far end with a name of its own, build 116 on: it is the end of a wing that has its relic, and has none)
    const farOnly = w => rooms.filter(r => (r.gate || r.wing) && (r.title || r.name) === w).every(r => r.far);
    for (const w of wings){ const wr = chests.filter(m => relic(m) && wingOf(m) === w); if (farOnly(w)){ assert.equal(wr.length, 0, `no relic in ${w}: a far end`); continue; } assert.equal(wr.length, 1, `one relic in ${w}`); const wid = wr[0].holds.slice(6); assert.ok(RELICS[wid], `relic ${wid} is not a known one`); relics.push(wid); }
    assert.equal(marks.filter(m => m.type === 'thread' && !wingOf(m)).length + chests.filter(m => m.holds === 'thread' && !wingOf(m)).length, 2, 'two threads on the climb');
    const deep = !marks.some(m => m.type === 'exit');   // the Deep has its own people (Hob); the climb has the three
    if (!REGION_DATA[N].empty && !REGION_DATA[N].alone)   // (nobody is in the Great Shaft, and no one to speak to in the Hollow: Hob does not go down that far)
    for (const who of Object.keys(PEOPLE).filter(w => (w === 'hob') === deep)){ assert.equal(marks.filter(m => m.type === 'npc' && m.who === who && !m.summit).length, 1, `${who} once`); assert.ok((SCRIPT[who][N] || []).length, `${who} has something to say here`); }
    for (const m of chests) assert.ok(!m.holds || m.holds === 'shards' || m.holds === 'thread' || /^relic:/.test(m.holds) || (/^gift:/.test(m.holds) && (ABILITY[m.holds.slice(5)] || BOON[m.holds.slice(5)]) && wingOf(m)), `a chest holds ${m.holds}`);   // (a wing's prize: an ability, in a wing)
  });
  test(`${NAME}: every urn, chest and person stands on something, with room over it`, () => {
    for (const m of marks.filter(m => ['urn', 'chest', 'npc'].includes(m.type))){
      const under = at(m.x, m.y - 1); assert.ok(under === ROCK || under === LEDGE, `${m.type} at ${m.x},${m.y} stands on nothing`);
      for (let d = 0; d < (m.type === 'npc' ? 4 : 2); d++) assert.notEqual(at(m.x, m.y + d), ROCK, `${m.type} at ${m.x},${m.y} is in rock`);
    }
  });
}
test('no relic is in two regions, and every keeper leaves something', () => { assert.equal(new Set(relics).size, relics.length); assert.equal(TEACH.length, LEVELS.length); });
// Corwen's Annals cover the whole cast: every creature in a region has an entry somewhere, every entry's creature lives in
// the region it is entered under, and each region's page is its keeper's
test("Corwen's Annals: every creature entered, each under the region it lives in", async () => {
  const { ANNALS } = await import('../src/side/annals.js'), all = new Set(ANNALS.flatMap(a => a.creatures.map(c => c.type)));
  const NOT = new Set(['crust', 'gauge', 'catch', 'teller', 'bellpull', 'leaf', 'novice', 'longshelf', 'longtongue', 'iceyard', 'iceblock', 'broadcairn', 'skyrod', 'skylock', 'livearm', 'sinkweight', 'bud', 'vinetip', 'vineroot', 'limewheel', 'limekeeper', 'sluicecock', 'doorbar', 'spiltcup', 'cupboard', 'telescope', 'hourhatch', 'slabprop', 'roofslab', 'oredoor', 'flap', 'guildplate', 'cleat', 'greatlamp', 'kstone', 'longstone', 'spawn', 'torch', 'crystal', 'shrine', 'boss', 'exit', 'npc', 'pass', 'arrive', 'urn', 'chest', 'thread', 'bloom', 'updraft', 'pool', 'bell', 'keep', 'deco', 'runnel', 'gust', 'rod', 'pilgrim', 'sweeper', 'clapper', 'hiscairn', 'brazier', 'sitter', 'server', 'lever', 'coil', 'crane', 'wheel', 'flow', 'setting', 'mover', 'hours', 'glamp', 'water', 'raft', 'dlamp', 'valve', 'gate', 'windlass', 'ring', 'pan', 'bonestack', 'windbreak', 'ladder', 'winch', 'cage']   /* the last two: who he passes in the passages (phase 9), not creatures */);
  for (let N = 0; N < LEVELS.length; N++){
    const { marks, theme, rooms } = loadLevel(N), here = new Set([...marks.filter(m => !NOT.has(m.type)).map(m => m.type), ...rooms.filter(r => r.mini).map(r => r.mini)]);
    for (const t of here) assert.ok(all.has(t), `${t} (in ${LEVELS[N].name}) has no entry`);
    for (const c of ANNALS[N].creatures) assert.ok(here.has(c.type), `${c.type} is entered under ${LEVELS[N].name} but does not live there`);
    assert.equal(ANNALS[N].keeper.theme, theme);
  }
});
test('the three who climb each have a station, in a room each (where they are and why: tests/side-people.test.mjs)', () => {
  for (let N = 0; N < LEVELS.length; N++){
    if (!loadLevel(N).marks.some(m => m.type === 'exit')) continue;   // the Deep: Hob alone, at his lamp
    const { marks, rooms } = loadLevel(N);
    const where = marks.filter(m => m.type === 'npc' && !m.summit).map(m => { assert.ok(m.station, `${m.who} in ${LEVELS[N].name} has no station`); return rooms.find(r => m.x >= r.tx0 && m.x < r.tx1 && m.y >= r.ty0 && m.y < r.ty1); });
    assert.equal(new Set(where).size, 3, `${LEVELS[N].name}: two of them share a room`);
  }
});
