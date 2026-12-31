// A region played with the real motor, with a given set of gifts: from every place he can stand, the inputs a player has
// (walk, jump, jump and double jump at several moments, jump straight up then steer, crouch-walk, drop through a ledge;
// under the scarf, a glide) run through stepPlayer at its fixed step, and where he comes to rest is somewhere he can get
// to. Nothing guessed about how high or far he goes. Shared by tests/side-physics.test.mjs and tools/gifts-report.mjs.
//   graph(N, gifts) -> { seen, edges, pos, W, H, marks, rooms }   gifts: the keepers' gifts he has, by CAN key
//                       ('breaker': the Warden's weight, so cracked stone is broken; 'dash': the Toll's step; 'glide':
//                       the Wyrm's wind). 'fallen' is not a gift: the region's keeper has fallen, so what it held is let go
//                       (level.js RULE: holds gone, given planks there). Doors on the bell are open: he waits. Kept per region and gift set.
//   graph(N, gifts, weapon) -> the same in the body that goes with a weapon (src/side/hero/bodies.js), already at a run where it takes him a run-up
//   arrival(N)       -> the gifts he has when he first comes to region N (the keepers below it; the Deep: none yet)
//   GIFTS, giftName  -> the gifts in the order he is given them, and what each is called
//   reached(seen, room, W), goalOf(marks), nearGoal(goal), runback(...)
import { clock } from './browser.mjs';
const { LEVEL, LEVELS, loadLevel, T, PHASE, REGION_DATA, RULE, waterAt, BREATH, setGates } = await import('../../src/side/level.js');
const M = await import('../../src/side/motor.js');
const I = await import('../../src/core/input.js');
const FORMS = await import('../../src/side/hero/bodies.js');
const { TEACH, ABILITY, ARRIVES } = await import('../../src/side/state.js');
const H120 = 1 / 120, MVRUN = (await import('../../src/config/tuning.js')).TUNE.move.run;
PHASE.all = true;   // star-glass is waited for: here it is always there
export { LEVELS, loadLevel, LEVEL, T };

export const GIFTS = [...Object.keys(ARRIVES), ...TEACH.map(t => t.can).filter(c => c && !(c in ARRIVES))];   // ['breaker', 'dash', 'glide', 'grip'] (build 87: the order he comes by them, state.js ARRIVES; the dash is no keeper's now)
export const giftName = c => (ABILITY[c] || TEACH.find(t => t.can === c) || { name: c }).name;
export const arrival = N => REGION_DATA[N] && REGION_DATA[N].deep ? [...(REGION_DATA[N].needs || [])] : Object.keys(ARRIVES).filter(c => ARRIVES[c] <= N);   // (needs: a section of the Deep he cannot come into without a gift: the Flooded Levels, the Wyrm's wind)

let W = 0;
// one input program from where he stands; returns where he came to rest, by tile (grounded, not hurt). Places are kept
// as where he really stood, not tile centres: a tile's centre can be inside a wall for a body 0.68 wide
let ARM = null, RUNUP = 0;
function run(x, y, prog, frames = 150, hurtOk = false){   // hurtOk: a fall that hurts him and leaves him standing still counts (the stuck-finder: he is out, if sore)
  I.release(); clock.t += 10;
  const P = M.newPlayer(x, y), hp0 = P.hp; if (ARM){ P.weapon = ARM; P.vx = RUNUP; FORMS.wear(P); FORMS.leapt(''); } const out = new Map();
  // a place he comes to rest counts once he has stood there a frame unhurt (what hurts whoever stands on it, spikes or
  // a live gantry, hurts on the frame after he lands)
  let t = 0, left = false, pend = null, stop = false;
  for (let f = 0; f < frames; f++){
    prog(t, I, P);
    for (let s = 0; s < 2; s++){ if (ARM){ FORMS.move(P); const n0 = P.events.length; M.stepPlayer(P, H120); for (const e of P.events.slice(n0)) if (e.type === 'jump') FORMS.leapt('jump'); else if (e.type === 'doubleJump') FORMS.leapt('again'); else if (e.type === 'surface') FORMS.leapt(''); } else M.stepPlayer(P, H120); clock.t += H120; t += H120; }
    I.endFrame(); P.events.length = 0;
    if (P.hp <= 0 || (P.hp < hp0 && !hurtOk)) return out;
    // in deep water he does not stand, and is somewhere all the same: where the water has him counts, every other tile of it
    if (P.swim && !(P.hurtT > 0)){ const ci = Math.floor(P.x / T), cj = Math.round(P.y / T); if (!(ci & 1) && !(cj & 1)){ const k = cj * W + ci; if (!out.has(k)) out.set(k, [P.x, P.y]); } }
    if (pend){ if (!out.has(pend[0])) out.set(pend[0], pend[1]); pend = null; if (stop) break; }
    if (!P.grounded) left = true;
    if (P.grounded && P.vy === 0 && !(P.roll > 0) && !(P.dashT > 0) && !P.mantle){ const ci = Math.floor(P.x / T), cj = Math.round(P.y / T), k = cj * W + ci; pend = [k, [P.x, P.y]]; if (left && f > 20) stop = true; }   // (mid-roll is not a rest: nothing touches him then)
  }
  if (pend && !out.has(pend[0])) out.set(pend[0], pend[1]);
  I.release();
  return out;
}
const PROGS = [];
for (const d of ['left', 'right']){
  PROGS.push((t, I) => { I.hold(d, true); });                                                                   // walk
  PROGS.push((t, I) => { I.hold(d, true); I.hold('down', true); });                                             // crouch-walk
  PROGS.push((t, I) => { I.hold(d, true); if (t < 0.01) I.tap('jump'); I.hold('jump', t < 0.5); });             // a jump
  for (const dj of [0.15, 0.3, 0.45]) PROGS.push((t, I) => { I.hold(d, true); if (t < 0.01 || Math.abs(t - dj) < 0.008) I.tap('jump'); I.hold('jump', t < dj + 0.45); });   // and a double jump
  for (const steer of [0.2, 0.35]) PROGS.push((t, I) => { I.hold(d, t > steer); if (t < 0.01 || Math.abs(t - 0.3) < 0.008) I.tap('jump'); I.hold('jump', t < 0.8); });   // straight up, then over
  PROGS.push((t, I) => { I.hold(d, t > 0.1 && t < 0.25); });                                                   // a step off an edge
}
// the Toll's step: a jump, and a roll begun in the air (it flies level), at the top or on the way down
const DASH = [];
for (const d of ['left', 'right']) for (const at of [0.3, 0.55, 0.75]) DASH.push((t, I) => { I.hold(d, true); if (t < 0.01 || Math.abs(t - 0.28) < 0.008) I.tap('jump'); I.hold('jump', t < 0.7); if (Math.abs(t - at) < 0.008) I.tap('roll'); });
// under the scarf: jump, jump again, and a third press held (a glide); and jump held from the ground (it opens in rising air)
const LONG = [];
for (const d of ['left', 'right']){
  LONG.push((t, I) => { I.hold(d, true); for (const at of [0, 0.3, 0.6]) if (Math.abs(t - at) < 0.008) I.tap('jump'); I.hold('jump', t < 0.32 || t > 0.6); });
  for (const steer of [0.3, 1.0, 1.8]) LONG.push((t, I) => { I.hold(d, t > steer); if (t < 0.01) I.tap('jump'); I.hold('jump', true); });
}
PROGS.push((t, I) => { I.hold('down', true); if (t < 0.01) I.tap('jump'); });                                   // drop through a ledge
PROGS.push((t, I) => { if (t < 0.01 || Math.abs(t - 0.3) < 0.008) I.tap('jump'); I.hold('jump', t < 0.8); });  // straight up through a ledge

// in deep water (phase 16): along it, up it, down it, each way; and at its top, out of it
const SWIMP = [];
for (const d of ['left', 'right', '']) for (const v of ['jump', 'down', '']) SWIMP.push((t, I) => { if (d) I.hold(d, true); if (v) I.hold(v, true); if (v === 'jump' && t < 0.01) I.tap('jump'); });
for (const d of ['left', 'right']) SWIMP.push((t, I) => { I.hold(d, true); I.hold('jump', true); if (t < 0.01 || (t > 0.5 && Math.floor(t * 3) !== Math.floor((t - 1 / 60) * 3))) I.tap('jump'); });
// the Auger's grip (phase 17): into a wall and kept on (he climbs a rough face, and pulls up at its top); and a jump at it first
const CLIMBP = [];
for (const d of ['left', 'right']){ CLIMBP.push((t, I) => { I.hold(d, true); }); CLIMBP.push((t, I) => { I.hold(d, true); if (t < 0.01) I.tap('jump'); I.hold('jump', t < 0.4); });
  // part of the way up one, and off it (onto whatever is beside it there)
  for (const up of [2.2, 3.2, 4.2, 5.2]) CLIMBP.push((t, I) => { I.hold(d, t < up); I.hold(d === 'left' ? 'right' : 'left', t >= up && t < up + 0.25); });
  // (build 123) a face whose foot is over his head (a chimney in a roof): a jump at it, up it, and off it
  for (const up of [2.4, 3.2, 4.0]) CLIMBP.push((t, I) => { if (t < 0.01) I.tap('jump'); I.hold('jump', t < 0.4); I.hold(d, t < up); I.hold(d === 'left' ? 'right' : 'left', t >= up && t < up + 0.25); });
  // and down one: off its top the other way, back onto its face, and down it
  for (const back of [0.16, 0.3]) CLIMBP.push((t, I) => { I.hold(d === 'left' ? 'right' : 'left', t < back); I.hold(d, t >= back && t < back + 0.7); I.hold('down', t >= back + 0.7); }); }
// water that breathes (the Drowned Galleries; level.js BREATH): it is the same every time, so he can wait for any height
// of it. A place in a room of it is played at each of these heights, the water held there: what it lifts him to, where it
// sets him down, and what he reaches from either. (He cannot be harmed by waiting: it cannot drown him)
export const BREATHS = [0, 0.25, 0.5, 0.75, 1];
export const breathRoom = (x, y) => { const i = Math.floor(x / T), j = Math.round(y / T); return (LEVEL.rooms || []).some(r => r.breath && i >= r.tx0 && i < r.tx1 && j >= r.ty0 - 1 && j < r.ty1); };
export { BREATH };
export { run, PROGS, DASH, LONG, SWIMP, CLIMBP };   // for the stuck-finder (tests/helpers/stuck.mjs)
const tileSupport = (x, y) => { const t = LEVEL.tiles[(Math.round(y / T) - 1) * W + Math.floor(x / T)]; return t === 1 || t === 2; };
const CACHE = new Map();
export function graph(N, gifts = [], weapon = null){
  try { ARM = weapon; if (!weapon) FORMS.back(); return graphOf(N, gifts); } finally { ARM = null; RUNUP = 0; FORMS.wear({ weapon: 'blade' }); FORMS.back(); }
}
function graphOf(N, gifts){
  const key = N + ':' + [...gifts].sort().join(',') + (ARM || '');
  BREATH.hold = 0;
  const L = loadLevel(N); W = L.W;
  const has = new Set(gifts);
  M.CAN.breaker = has.has('breaker'); M.CAN.dash = has.has('dash'); M.CAN.glide = has.has('glide'); M.CAN.grip = has.has('grip'); RULE.bore = 0;
  RULE.fallen = has.has('fallen'); RULE.shut = false; RULE.ring = 0; RULE.still = has.has('still') || has.has('fallen'); RULE.turned = false; RULE.litAll = !has.has('unlit'); RULE.lit = new Set(); RULE.sw = 0; RULE.surge = 0; RULE.swFree = !has.has('current'); RULE.hush = 0; RULE.open = 0; RULE.calmFree = !has.has('hurry'); RULE.upset = has.has('upset') ? 1 : 0; RULE.unkept = false; RULE.tide = has.has('lowtide') ? 0 : 1; RULE.wetAll = has.has('wet'); RULE.wet = new Set(RULE.still ? [] : LEVEL.marks.filter(m => m.type === 'wheel' && m.after).map(m => m.key));   // ('wet': every sluice is open, the Aqueducts' water all runs. Without it he has shut every wheel he can come to: one behind the wing's keeper (after) still runs until that keeper is down)   // ('hurry': he does not wait at the Eye's doors of cloud: they stay shut)   // ('current': the works' iron shocks, the lever one way)   // the tests' player lights every fire he comes to ('unlit': none of them burn)   // 'still': the Bell-Foundry's Cracked Bell has fallen (its grates are up)
  if (has.has('breaker')) LEVEL.tiles = LEVEL.tiles.map(t => t === 4 ? 0 : t);
  if (has.has('dash')) LEVEL.tiles = LEVEL.tiles.map(t => t === 11 ? 0 : t);   // vellum torn (the Toll's step goes through it)   // the cracked stone broken (a copy: the next load is whole again)
  const base = { W: L.W, H: L.H, marks: L.marks, rooms: L.rooms };
  // the gates of the Drowned Galleries: all down as he finds them, each water a gate holds standing where its mark puts it.
  // The tests' player turns every windlass he comes to, and goes round again with its gate up, until nothing more opens
  // ('shut': he turns none; 'gate:<key>': that one is up from the first)
  const raise = k => { RULE.gates.add(k); RULE.walls.add(k); delete RULE.held[k]; LEVEL.moverGhosts = null; };   // (and a chain or a lift on that key is going: he waits for it, as for all that turns)
  setGates(); for (const g of has) if (g.startsWith('gate:')) raise(g.slice(5));
  if (has.has('fallen')) for (const r of LEVEL.rooms) if (r.mini) raise(r.mini);   // (a miniboss beaten: what it kept from going goes. After setGates, which shuts them all: build 144)
  if (CACHE.has(key)){ const c = CACHE.get(key); for (const k of c.gates) raise(k); return { ...base, ...c }; }
  const windlasses = L.marks.filter(m => m.type === 'windlass' || m.type === 'ring' || m.type === 'bonestack' || m.type === 'windbreak' || m.type === 'ladder' || m.type === 'winch' || m.type === 'cage' || (!has.has('unsolved') && (m.type === 'crust' || m.type === 'catch' || m.type === 'teller' || m.type === 'bellpull' || m.type === 'leaf' || m.type === 'longshelf' || m.type === 'iceyard' || m.type === 'broadcairn' ||  m.type === 'skylock' || m.type === 'livearm' || m.type === 'sinkweight' ||  m.type === 'vineroot' || m.type === 'limewheel' || m.type === 'doorbar' || m.type === 'cupboard' ||  m.type === 'telescope' || m.type === 'hourhatch' || (m.type === 'slabprop' && m.n < 0) || m.type === 'oredoor' || m.type === 'flap' || m.type === 'guildplate' || m.type === 'greatlamp')) /* (phase 22: a puzzle he comes to he works out; 'unsolved': he works out none) */ /* (a ladder on a rail: sent, it is everywhere on its rail for the one who waits) */ /* a stack over a scale's pan: knocked into it, its slab is up for good. A wind-break: knocked down, its wind rises */); let found = null;
  // (a gate that goes up changes only what is near it, and the water it held: the places within forty-five tiles of either
  // are played again with it up, and the search goes on from them. Nothing further off could have told the difference.
  // REACH_SCRATCH=1: every round from the spawn again, the slow way, to hold this one to)
  const SCRATCH = !!process.env.REACH_SCRATCH, NEAR = 45;
  const sp = L.marks.find(m => m.type === 'spawn'), start = sp.y * W + sp.x; let pos = new Map([[start, [(sp.x + 0.5) * T, sp.y * T]]]);
  let seen = new Set([start]), q = [start], edges = new Map();
  const progs = has.has('dash') ? PROGS.concat(DASH) : PROGS, rough = LEVEL.tiles.includes(20), breathing = LEVEL.waters.some(w => w.key === 'breath');
  // (build 123) the rough faces of this level, and whether one is in his reach from a place: within nine tiles to either side, from three rows under his feet to nine over them
  const ROUGHS = []; if (rough) LEVEL.tiles.forEach((t, k) => { if (t === 20) ROUGHS.push([k % W, Math.floor(k / W)]); });
  const nearRough = (x, y) => { const i = x / T, j = y / T; return ROUGHS.some(([a, b]) => Math.abs(a + 0.5 - i) <= 9 && b - j >= -3 && b - j <= 9); };
  for (let round = 0; round < 8; round++){
  if (SCRATCH && round){ pos = new Map([[start, pos.get(start)]]); seen = new Set([start]); q = [start]; edges = new Map(); }
  while (q.length){
    const k = q.pop(), [x, y] = pos.get(k), nx = new Map();
    const take = (c, at) => { if (c === k) return; if (!nx.has(c)) nx.set(c, Math.hypot(at[0] - x, at[1] - y)); if (!pos.has(c)) pos.set(c, at); };
    for (const b of breathing && breathRoom(x, y) ? (has.has('lowwater') ? [0] : has.has('shallow') ? BREATHS.slice(0, 2) : BREATHS) : [0]){ BREATH.hold = b;   // ('lowwater': it never rises; 'shallow': it comes a quarter of the way and no more)
    const inWater = LEVEL.waters.length && (waterAt(x, y + 0.9) || waterAt(x, y + 0.05));
    if (!inWater || tileSupport(x, y)) for (const p of progs) for (const v of ARM === 'clapper' || ARM === 'blade' ? [-1, 0, 1] : [0]){ RUNUP = v * M.SCALE.run * MVRUN; for (const [c, at] of run(x, y, p)) take(c, at); RUNUP = 0; }
    if (rough && has.has('grip') && nearRough(x, y)) for (const p of CLIMBP) for (const [c, at] of run(x, y, p, 900)) take(c, at);   // up a rough face: a long way (only from where one is in his reach: build 123, when every region of the climb came to have one)
    if (inWater) for (const p of SWIMP) for (const [c, at] of run(x, y, p, 200)) take(c, at);
    if (has.has('glide') && (LEVEL.updrafts.length || (RULE.fallen && (LEVEL.gusts || []).length))) for (const p of LONG) for (const [c, at] of run(x, y, p, 420)) take(c, at);   // where there is rising air to ride
    } BREATH.hold = 0;
    edges.set(k, nx);
    for (const c of nx.keys()) if (!seen.has(c)){ seen.add(c); q.push(c); }
  }
  found = { seen, edges, pos };
  const come = m => [...seen].some(k => Math.abs(k % W - m.x) <= 3 && Math.abs(Math.floor(k / W) - m.y) <= 2);
  // (a scale whose stacks are single pieces: its slab is up only when he has come to every one of them)
  // (build 120: a thing on a rail whose engine is not going is not sent: its winch and its lever do nothing)
  const needs = k => { const v = (LEVEL.movers || []).find(v => v.key === k && v.needs); return v ? v.needs : null; };
  const more = has.has('shut') ? [] : windlasses.filter(m => !RULE.gates.has(m.key) && come(m) && (!needs(m.key) || RULE.gates.has(needs(m.key))) && (!m.once || RULE.gates.has(m.once)) && (m.n !== 1 || windlasses.every(q => q.key !== m.key || q.n !== 1 || come(q))));
  if (!more.length) break; for (const m of more) raise(m.key);
  if (!SCRATCH){ const boxes = []; for (const m of more){ for (const g of L.marks) if (g.type === 'gate' && g.key === m.key) boxes.push([g.x, g.y, g.x + (g.w || 1), g.y + (g.h || 1)]); for (const w of LEVEL.waters) if (w.held === m.key) boxes.push([w.x0 / T, w.y0 / T, w.x1 / T, w.y1 / T]); for (const u of LEVEL.updrafts) if (u.wall === m.key) boxes.push([u.x0 / T, u.y0 / T, u.x1 / T, u.y1 / T]); for (const f of LEVEL.flows || []) if (f.until === m.key) boxes.push([f.x0 / T, f.y0 / T, f.x1 / T, f.y1 / T]); for (const v of LEVEL.movers || []) if (v.key === m.key) boxes.push([(v.cx - Math.abs(v.ax) - v.r) / T, (v.cy - Math.abs(v.ay) - v.r) / T, (v.cx + Math.abs(v.ax) + v.r) / T, (v.cy + Math.abs(v.ay) + v.r) / T]); }
    for (const k of seen){ const i = k % W, j = Math.floor(k / W); if (boxes.some(b => i >= b[0] - NEAR && i <= b[2] + NEAR && j >= b[1] - NEAR && j <= b[3] + NEAR)) q.push(k); } }
  }
  const out = { ...found, gates: [...RULE.gates] };
  CACHE.set(key, out);
  return { ...base, ...out };
}

export const reached = (seen, r, W) => { for (const k of seen){ const i = k % W, j = (k - i) / W; if (i >= r.tx0 && i < r.tx1 && j >= r.ty0 && j < r.ty1) return true; } return false; };
export const goalOf = marks => marks.find(m => m.type === 'boss') || marks.find(m => m.type === 'exit') || marks.find(m => m.type === 'pass');
// where he counts as at the goal: a passage is jumped into, not stood in (to three below its foot counts)
export const nearGoal = g => g.type === 'pass' ? (i, j) => i >= g.x - 6 && i <= g.x + (g.w || 2) + 6 && j >= g.y - 3 && j <= g.y + (g.h || 2) : (i, j) => Math.abs(i - g.x) < 12 && Math.abs(j - g.y) < 2;

// the way back: from a flame to the goal, the shortest way he can go (each move's length, in units, along the graph), and
// that as seconds at a run (he runs at about 7.6 units a second; jumps and falls are counted by the ground they cover)
export const RUN = 7.6;
export function runback(G, from, near){
  const { seen, edges, W } = G; let start = null, best = 1e9;
  for (const k of seen){ const i = k % W, j = (k - i) / W, d = Math.abs(i - from.x) + Math.abs(j - from.y) * 2; if (d < best){ best = d; start = k; } }
  if (start === null || best > 12) return null;
  // a small binary heap, nearest first
  const heap = [], push = (d, k) => { heap.push([d, k]); let i = heap.length - 1; while (i > 0){ const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length){ heap[0] = last; let i = 0; for (;;){ const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const dist = new Map([[start, 0]]); push(0, start);
  while (heap.length){
    const [d, k] = pop(); if (d > dist.get(k)) continue;
    const i = k % W, j = (k - i) / W; if (near(i, j)) return { units: d, secs: d / RUN };
    for (const [c, w] of edges.get(k) || []){ const nd = d + w + 0.2; if (nd < (dist.has(c) ? dist.get(c) : 1e9)){ dist.set(c, nd); push(nd, c); } }
  }
  return null;
}
