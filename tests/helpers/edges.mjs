// What the tests of the levels' edges share (tests/side-edges*.test.mjs).
const LV = await import('../../src/side/level.js'), ST = await import('../../src/side/state.js');
const { LEVELS, loadLevel, LIFT, ROOM } = LV;
const built = LEVELS.map((_, n) => { const L = loadLevel(n); return { W: L.W, H: L.H, X0: L.X0 || 0, Y0: L.Y0 || 0, name: L.name, tiles: L.tiles.slice(), marks: L.marks.map(m => ({ ...m })), rooms: L.rooms.map(r => ({ ...r })) }; });
await import('./browser.mjs');
const R = await import('./reach.mjs'), MO = await import('../../src/side/motor.js');
const in0 = (m, r) => m.x >= r.tx0 && m.x < r.tx1 && m.y >= r.ty0 && m.y < r.ty1;
// from a set of places, everywhere he can go on to (over the reach graph)
const onward = (G, from) => { const seen = new Set(from), q = [...from]; while (q.length){ const k = q.pop(); for (const c of (G.edges.get(k) || new Map()).keys()) if (!seen.has(c)){ seen.add(c); q.push(c); } } return seen; };
const nodesIn = (G, r) => [...G.seen].filter(k => { const i = k % G.W, j = Math.floor(k / G.W); return i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1; });
const stood = (G, r, x0, y0, x1, y1) => nodesIn(G, r).some(k => { const i = k % G.W - r.tx0, j = Math.floor(k / G.W) - r.ty0; return i >= x0 && i <= x1 && j >= y0 && j <= y1; });
export { LV, ST, R, MO, LEVELS, loadLevel, LIFT, ROOM, built, in0, onward, nodesIn, stood };
