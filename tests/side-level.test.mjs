// The side view's region can be played through: from the spawn, walking, dropping and jumping (a generous stand-in
// for the motor: up to seven tiles up and nine across with a double jump, the body nearly five tiles tall), every
// room is reached, and the shrine, the arena's stage and the way out. Guards the organic pass, which reshapes rooms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL, LEVELS, loadLevel, ROCK, LEDGE, EMPTY, REGION_DATA } from '../src/side/level.js';
import { ARRIVES } from '../src/side/state.js';

for (let N = 0; N < LEVELS.length; N++){
const { W, H, tiles, marks, rooms, pads, updrafts, waters } = { ...loadLevel(N) }, NAME = LEVELS[N].name;
const GOAL = marks.find(m => m.type === 'boss') || marks.find(m => m.type === 'exit') || marks.find(m => m.type === 'pass');   // where the region leads: its boss, its way out, or (in the Deep, off the climb) the passage back
// BROKE: he has the Warden's weight and has broken the cracked stone (a gated room is played both ways)
let BROKE = false; const GATED = rooms.some(r => r.gate || r.after || r.needs);   // after: the way on past the keeper's hall, behind stone until the keeper falls (phase 9)
// what moves and can be stood on (the Orrery Wing): he waits for it, so it is a plank everywhere it goes
// (a chain goes the length of its way, build 116; a thing on a rail from where it stands to where it is sent, build 117. Here each is everywhere on its way: the real motor's checks hold what he must turn or strike first)
const MOVING = new Set(); for (const m of marks) if (m.type === 'mover') for (let k = 0; k < 96; k++){ const a = k / 96 * Math.PI * 2, f = k / 95, line = m.kind === 'chain' ? [m.x + 0.5 + (m.ax || 0) * (2 * f - 1), m.y + (m.ay || 0) * (2 * f - 1)] : m.kind === 'rail' ? [m.x + 0.5 + (m.dx || 0) * f, m.y + (m.dy || 0) * f] : m.out ? [m.x + 0.5, m.y] : null, x = line ? line[0] : m.kind === 'slide' ? m.x + 0.5 + Math.sin(a) * (m.ax || 0) : m.x + 0.5 + Math.cos(a) * (m.r || 8), y = line ? line[1] : m.kind === 'slide' ? m.y + Math.sin(a) * (m.ay || 0) : m.y + Math.sin(a) * (m.r || 8), w = (m.w || 5) / 2; for (let i = Math.ceil(x - w); i <= Math.floor(x + w - 1); i++) MOVING.add((Math.round(y) - 1) * W + i); }
// a pane on the climb itself (build 87: a room that `asks` for a gift he has by the time he is here, state.js ARRIVES):
// open. He cannot be here, going on, without it; tests/side-gifts.test.mjs holds that it stops one who has not
const ASKED = new Set(); for (const r of rooms) if (r.asks){ if (!(ARRIVES[r.asks] <= N)) throw new Error(`${NAME}: ${r.name} asks for ${r.asks}, which he does not have by here`); for (let j = r.ty0; j < r.ty1; j++) for (let i = r.tx0; i < r.tx1; i++) if (tiles[j * W + i] === 11) ASKED.add(j * W + i); }
const at = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H) return ROCK; const t = tiles[j * W + i]; if (t === EMPTY && MOVING.has(j * W + i)) return LEDGE; if (t === 11 && ASKED.has(j * W + i)) return EMPTY; return t === 20 ? ROCK : t === 4 || t === 7 || t === 11 || t === 13 || t === 21 || t === 22 ? (BROKE ? EMPTY : ROCK) : t === 9 ? (BROKE ? LEDGE : ROCK) : t === 8 || t === 12 || t === 15 || t === 18 || t === 19 || t === 23 ? EMPTY : t === 10 ? (BROKE ? LEDGE : 3) : t === 5 || t === 6 || t === 14 || t === 16 || t === 17 ? LEDGE : t; };   // BROKE is also: its keeper fallen (what it held let go); a door on the bell is waited for   // cracked rock is rock (until broken); star-glass, a ledge (he waits for it)
const solid = (i, j) => at(i, j) === ROCK;
// a fall of water whose wheel is behind a wing's keeper (the Aqueducts' spill): nothing stands in it, or climbs it, until BROKE
const BARRED = new Set(); { const late = new Set(marks.filter(m => m.type === 'wheel' && m.after).map(m => m.key)); for (const m of marks) if (m.type === 'flow' && m.dir === 'd' && late.has(m.key)) for (let j = m.y; j < m.y + (m.h || 2); j++) for (let i = m.x; i < m.x + (m.w || 4); i++) BARRED.add(j * W + i); }
// a shelf that comes out of a wall (the Cloister's alarm, build 148): from it he leaps for the edge over it and hauls
// himself up, which this stand-in does nowhere else. tests/side-puzzles-cloister.test.mjs does it with the motor, in every shape but the hammer's
const SHELVES = new Set(); for (const m of marks) if (m.type === 'mover' && m.out) for (let i = Math.floor(m.x + 0.5 - (m.w || 4) / 2); i < m.x + 0.5 + (m.w || 4) / 2; i++) SHELVES.add(m.y * W + i);
const support = (i, j) => { const t = at(i, j); return t === ROCK || t === LEDGE; };
const BODY = 5;   // tiles tall, rounded up (he is 2.4 units: 4.8 tiles)
const roomy = (i, j) => { for (let d = 0; d < BODY; d++) if (solid(i, j + d)) return false; return true; };
// he is 0.68 wide: where he stands, a column beside also has to be clear to his height
// deep water (phase 16): WET[k] is the row over the top of the water a tile is in (0: dry). It bears him up: without
// the Wyrm's wind his feet go no deeper than three tiles under its top, so he neither stands nor swims below that.
// With the wind (BROKE; or a section he cannot come into without it) he goes anywhere in it. He leaves it at its top
const WET = new Int16Array(W * H); for (const w of waters) for (let j = Math.round(w.y0 * 2); j < Math.round(w.y1 * 2); j++) for (let i = Math.round(w.x0 * 2); i < Math.round(w.x1 * 2); i++) if (i >= 0 && j >= 0 && i < W && j < H) WET[j * W + i] = 1;
for (let i = 0; i < W; i++){ let top = 0; for (let j = H - 1; j >= 0; j--){ if (WET[j * W + i]){ if (!top) top = j + 1; WET[j * W + i] = top; } else top = 0; } }
// water that breathes (the Drowned Galleries; level.js BREATH): LOW[k] is the row over its top at its lowest (0: it does
// not breathe); WET, as ever, at its highest. He waits for any height between: he swims wherever some height would hold
// him, stands wherever its lowest leaves him his feet, and leaves it at whatever top it has when he is there
const LOW = new Int16Array(W * H); for (const w of waters) if (w.key === 'breath'){ const lo = Math.max(1, Math.round(w.lo * 2)); for (let i = Math.round(w.x0 * 2); i < Math.round(w.x1 * 2); i++){ if (i < 0 || i >= W) continue; let j0 = Math.round(w.y0 * 2), j1 = Math.round(w.y1 * 2) - 1; while (j0 > 0 && WET[(j0 - 1) * W + i]) j0--; for (let j = j0; j <= j1 && j < H; j++) if (j >= 0) LOW[j * W + i] = LOW[j * W + i] ? Math.min(LOW[j * W + i], lo) : lo; } }   // (one such water over another, a drain under a hall: the lower's low mark is the column's)
const WIND = (REGION_DATA[N].needs || []).includes('glide'), deepAt = (i, j) => { const t = i < 0 || j < 0 || i >= W || j >= H ? 0 : WET[j * W + i]; return t ? t - j : 0; };
const lowAt = (i, j) => { const t = i < 0 || j < 0 || i >= W || j >= H ? 0 : LOW[j * W + i]; return t ? t - j : null; };   // how deep he is here at its lowest (null: this water does not breathe)
const swims = (i, j) => { const d = deepAt(i, j), lo = lowAt(i, j); return d > 0 && at(i, j) !== ROCK && roomy(i, j) && (WIND || BROKE ? d >= 2 : lo != null ? d >= 3 && lo <= 4 : d === 3 || d === 4); };
const tops = (i, j) => { const top = WET[j * W + i], lo = LOW[j * W + i]; if (!lo) return [top]; const out = []; for (const t of [j + 3, j + 4]) if (t >= lo && t <= top) out.push(t); return out.length ? out : [Math.min(top, Math.max(lo, j + 3))]; };   // the rows over the water's top that could be, with him afloat here
const stand = (i, j) => at(i, j) !== ROCK && at(i, j) !== 3 && support(i, j - 1) && roomy(i, j) && (roomy(i - 1, j) || roomy(i + 1, j)) && (BROKE || !BARRED.has(j * W + i)) && (WIND || BROKE || (lowAt(i, j) ?? deepAt(i, j)) <= 3);
// crouched or rolling he fits under three tiles: he can go along there, not jump
const low = (i, j) => { if (at(i, j) === ROCK || at(i, j) === 3 || !support(i, j - 1)) return false; for (let d = 0; d < 3; d++) if (solid(i, j + d)) return false; return true; };   // crouched 1.4: three tiles

function reach(edges){
  const sp = marks.find(m => m.type === 'spawn'); let s = { i: sp.x, j: sp.y };
  while (!stand(s.i, s.j) && !swims(s.i, s.j) && s.j > 0) s.j--;
  const seen = new Uint8Array(W * H), q = [[s.i, s.j]]; seen[s.j * W + s.i] = 1;
  let from = 0; const push = (i, j, crawl) => { if (i >= 0 && j >= 0 && i < W && j < H && (stand(i, j) || swims(i, j) || (crawl && low(i, j)))){ if (edges) edges.push(from, j * W + i); if (!seen[j * W + i]){ seen[j * W + i] = 1; q.push([i, j]); } } };
  const fall = (i, j) => { while (j > 0 && !support(i, j - 1) && !solid(i, j - 1) && !swims(i, j)) j--; return j; };   // (into deep water: it has him)
  const clear = (x0, x1, y0, y1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = y0; y <= y1; y++) if (solid(x, y)) return false; return true; };
  while (q.length){
    const [i, j] = q.pop(); from = j * W + i;
    // in deep water: along it and up and down it; and from near its top, out onto what stands at its edge
    if (swims(i, j)){ for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (swims(i + a, j + b)) push(i + a, j + b);
      for (const top of tops(i, j)) if (top - j <= 5) for (let dx = -4; dx <= 4; dx++) for (let tj = top - 2; tj <= top + 1; tj++){ const ti = i + dx; if (stand(ti, tj) && (!swims(ti, tj) || LOW[tj * W + ti]) && clear(i, ti, Math.max(tj, top - 1), tj + BODY - 1)) push(ti, tj); } }
    for (const dir of [-1, 1]){
      push(i + dir, j, true);   // along, crouched if need be
      if (!stand(i, j)) continue;
      // walk: a step up of a tile, or on along the level, or off an edge and down
      for (const dj of [1, 0]) if (roomy(i + dir, j + dj) && (dj === 0 || roomy(i, j + 1))) push(i + dir, j + dj);
      if (roomy(i + dir, j)) { const fj = fall(i + dir, j); push(i + dir, fj); }
      // jump: up, across, down onto a floor or ledge
      for (let dx = 1; dx <= 9; dx++) for (let dy = -12; dy <= (BROKE && SHELVES.has(j * W + i) ? 11 : 7); dy++){   // a double jump now rises 3.8 (seven tiles)
        const ti = i + dir * dx, tj = j + dy; if (!stand(ti, tj)) continue;
        const peak = Math.max(j, tj);   // feet just clear the higher of the two
        // he rises where he stands; or, from the lip of a shelf with another over it, in the open column beyond the lip
        // (he runs off it and jumps: the real motor's checks, tests/side-physics.test.mjs, are the judge of that)
        const up0 = clear(i, i, j, peak + BODY - 1) ? i : dx > 1 && clear(i + dir, i + dir, j, peak + BODY - 1) ? i + dir : null;
        if (up0 != null && clear(up0, ti, peak, peak + BODY - 1) && clear(ti, ti, tj, peak + BODY - 1)) push(ti, tj);
      }
    }
    if (!stand(i, j)) continue;
    // straight up through a ledge above
    for (let dy = 1; dy <= 7; dy++) if (stand(i, j + dy) && clear(i, i, j, j + dy + BODY - 1)) push(i, j + dy);
    // a bloom throws him high (fourteen tiles, and his air jump after): up its column, then across
    if (pads.has(j * W + i)) for (let dy = 1; dy <= 17; dy++){ if (!clear(i, i, j, j + dy + BODY - 1)) break; for (let dx = -9; dx <= 9; dx++){ const ti = i + dx, tj = j + dy; if (stand(ti, tj) && clear(i, ti, tj, tj + BODY - 1)) push(ti, tj); for (let d2 = 1; d2 <= 6; d2++) if (stand(ti, tj - d2) && clear(i, ti, tj, tj + BODY - 1) && clear(ti, ti, tj - d2, tj + BODY - 1)) push(ti, tj - d2); } }
    // rising air carries him (the scarf) up its height, and out a little way either side at any level
    for (const u of updrafts){ if ((u.gate && !BROKE) || u.cold || (u.wall && !BROKE)) continue; const x0 = Math.round(u.x0 * 2), x1 = Math.round(u.x1 * 2) - 1, y0 = Math.round(u.y0 * 2), y1 = Math.round(u.y1 * 2);
      if (i < x0 - 2 || i > x1 + 2 || j < y0 - 6 || j > y1) continue;
      for (let tj = j; tj <= y1 + 3; tj++) for (let ti = x0 - 7; ti <= x1 + 7; ti++){ if (!stand(ti, tj)) continue; const a = Math.max(x0, Math.min(x1, ti)); if (clear(a, ti, tj, tj + BODY - 1)) push(ti, tj); } }
    // the Auger's grip (BROKE): a rough face beside him is climbed, to its top, and he may leap off it on the way
    if (BROKE) for (const dir of [-1, 1]){ let y0 = j; while (y0 <= j + 7 && tiles[y0 * W + i + dir] !== 20) y0++; if (y0 > j + 7 || !clear(i, i, j, y0 + BODY - 1)) continue;   // (a jump, to where the rough begins)
      let tj = y0; while (tj + 1 < H && tiles[(tj + 1) * W + i + dir] === 20 && !solid(i, tj + 1 + BODY - 1)) tj++;
      for (let y = j; y <= tj + 1; y++){ if (stand(i + dir, y) && clear(i, i + dir, y, y + BODY - 1)) push(i + dir, y); for (let dx = 1; dx <= 6; dx++){ const ti = i - dir * dx; for (let dy = -10; dy <= 2; dy++) if (stand(ti, y + dy) && clear(i, ti, Math.max(y, y + dy), Math.max(y, y + dy) + BODY - 1) && clear(ti, ti, y + dy, Math.max(y, y + dy) + BODY - 1)) push(ti, y + dy); } } }
    // and a rough face he leaps to, or comes to on the wind (the Shard, build 124): across open air, at his own height
    // for a leap's width, then a tile lower for every two and a half across (a glide falls less: tests/side-shard
    // measures it). He takes hold where he meets it, climbs to its top, and may step or leap off it on the way
    if (BROKE) for (const dir of [-1, 1]) for (let dx = 1; dx <= 70; dx++){ const c = i + dir * dx, y = j - (dx <= 9 ? 0 : Math.ceil((dx - 9) / 2.5)); if (y < 1 || c < 1 || c >= W - 1) break;
      let held = false; for (let b = 0; b < BODY; b++) if (tiles[(y + b) * W + c] === 20) held = true;
      if (!held){ if (!clear(c, c, y, y + BODY - 1)) break; continue; }
      if (dx < 2) break; const a = c - dir; let tj = y; while (tj + 1 < H && tiles[(tj + 1) * W + c] === 20 && !solid(a, tj + 1 + BODY - 1)) tj++;
      for (let yy = y; yy <= tj + 1; yy++){ if (stand(c, yy) && clear(a, c, yy, yy + BODY - 1)) push(c, yy); for (let d2 = 1; d2 <= 6; d2++){ const ti = a - dir * d2; for (let dy = -10; dy <= 2; dy++) if (stand(ti, yy + dy) && clear(a, ti, Math.max(yy, yy + dy), Math.max(yy, yy + dy) + BODY - 1) && clear(ti, ti, yy + dy, Math.max(yy, yy + dy) + BODY - 1)) push(ti, yy + dy); } }
      break; }
    // drop through the ledge underfoot
    if (at(i, j - 1) === LEDGE){ const fj = fall(i, j - 1); push(i, fj); }
  }
  return seen;
}
const near = (seen, mx, my, r = 3) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++){ const i = mx + a, j = my + b; if (i >= 0 && j >= 0 && i < W && j < H && seen[j * W + i]) return true; } return false; };

test(`${NAME}: every room, the raising water, the boss's stage and the way out can be reached from the spawn`, () => {
  const seen = reach(), inRoom = (seen, r) => { for (let j = r.ty0; j < r.ty1; j++) for (let i = r.tx0; i < r.tx1; i++) if (seen[j * W + i]) return true; return false; };
  // a room behind a gate (a wing) is shut until he has what opens it, and open after
  for (const r of rooms) if (r.gate || r.after || r.needs) assert.ok(!inRoom(seen, r), `room ${r.name} is open before its gate (${r.gate || r.needs || 'the keeper'})`);   // (needs: a room under deep water, reached only with the Wyrm's wind) else assert.ok(inRoom(seen, r), `room ${r.name} is cut off`);
  let seenOut = seen;   // the Roots' way up is walled with cracked stone: it is reached with the spade the Warden leaves (phase 5)
  if (GATED){ BROKE = true; const after = reach(); BROKE = false; for (const r of rooms) assert.ok(inRoom(after, r), `room ${r.name} is cut off, even with its gate open`); seenOut = after; }
  const deep = !marks.some(k => k.type === 'exit');   // a section of the Deep: no way on, its passages instead
  for (const t of ['water', 'boss', deep ? 'pass' : 'exit']){ const m = t === 'water' ? (q => q && { ...q, x: q.x + Math.floor((q.w || 1) / 2) })(marks.find(k => k.type === 'pool' && !k.plain)) : marks.find(k => k.type === t); if (m || t !== 'boss') assert.ok(m && near(t === 'exit' ? seenOut : seen, m.x, m.y), `${t} cannot be reached`); }
  for (const m of marks.filter(k => k.type === 'pass' && !k.gate)) assert.ok(near(seen, m.x + 1, m.y + 1) || near(seen, m.x + 2, m.y), `a passage at ${m.x},${m.y} cannot be reached`);
  // a passage behind a gate (the guild's seal, in the Workings: the Warden's spade) is reached once the gate is open, and not before
  if (marks.some(k => k.type === 'pass' && k.gate)){ BROKE = true; const open = reach(); BROKE = false; for (const m of marks.filter(k => k.type === 'pass' && k.gate)){ assert.ok(near(open, m.x + 1, m.y + 1) || near(open, m.x + 2, m.y), `the gated passage at ${m.x},${m.y} cannot be reached with its gate open`); assert.ok(!(near(seen, m.x + 1, m.y + 1, 1) || near(seen, m.x + 2, m.y, 1)), `the gated passage at ${m.x},${m.y} is open before its gate`); } }
});
test(`${NAME}: the organic pass leaves every marker in open air`, () => {
  for (const m of marks) if (m.type !== 'water') assert.notEqual(at(m.x, m.y), ROCK, `${m.type} at ${m.x},${m.y} is in rock`);   // (a body of water is marked from its corner, which may be in its bank)
});

for (const broke of GATED ? [false, true] : [false]) test(`${NAME}: no traps${broke ? ' (its gates open)' : ''}: from anywhere he can get to, he can still get to where the region leads`, () => {
  BROKE = broke; const edges = [], seen = reach(edges), back = new Map(); BROKE = false;
  for (let k = 0; k < edges.length; k += 2){ const a = edges[k], b = edges[k + 1]; if (!back.has(b)) back.set(b, []); back.get(b).push(a); }
  const ok = new Uint8Array(W * H), q = [];
  // (where the region leads: its keeper's stage; or, if that is gone with the keeper, as the Auger's floor is, its first passage)
  for (const boss of [GOAL, marks.find(m => m.type === 'pass')].filter(Boolean)){ const ps = boss.type === 'pass'; for (let a = -6; a <= (ps ? (boss.w || 2) + 6 : 6); a++) for (let b = ps ? -6 : -2; b <= (ps ? (boss.h || 2) : 3); b++){ const k = (boss.y + b) * W + boss.x + a; if (k >= 0 && seen[k]){ ok[k] = 1; q.push(k); } } if (q.length) break; }
  while (q.length){ const k = q.pop(); for (const p of back.get(k) || []) if (!ok[p]){ ok[p] = 1; q.push(p); } }
  const stuck = []; for (let k = 0; k < W * H; k++) if (seen[k] && !ok[k]) stuck.push(k);
  const where = stuck.slice(0, 5).map(k => { const i = k % W, j = (k - i) / W, r = rooms.find(r => i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1); return `${r ? r.name : '?'} ${i},${j}`; });
  const tally = {}; for (const k of stuck){ const i = k % W, j = (k - i) / W, r = rooms.find(r => i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1), n = r ? r.name : '?'; tally[n] = (tally[n] || 0) + 1; }
  assert.equal(stuck.length, 0, `${stuck.length} places he can get to but not out of, e.g. ${where.join('; ')} (by room: ${JSON.stringify(tally)})`);
});
}
