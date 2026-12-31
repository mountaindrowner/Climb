// The creatures' own engine (src/side/enemies.js), run without a picture: it draws with THREE, which node has not got, so
// THREE here is a thing that says yes to everything and draws nothing. What a creature does is all there: where it goes,
// what it sees, what it says has happened. For the puzzles that lean on a creature doing what it does (phase 22).
//   play(N, at, prog, { secs, until, spawnAll }) -> { P, E, log }   prog(t, I, P, E): what he holds and presses, at each step
import { clock } from './browser.mjs';
const nothing = () => new Proxy(function(){}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in t ? t[k] : (t[k] = nothing()), set: (t, k, v) => { t[k] = v; return true; }, construct: () => nothing(), apply: () => nothing() });
globalThis.THREE = nothing(); globalThis.fetch = () => new Promise(() => {});
const make = document.createElement; document.createElement = k => k === 'canvas' ? { width: 1, height: 1, getContext: () => nothing() } : make(k);
export const LV = await import('../../src/side/level.js');
export const M = await import('../../src/side/motor.js');
export const I = await import('../../src/core/input.js');
export const EN = await import('../../src/side/enemies.js');
const B = await import('../../src/side/hero/bodies.js');
// the body that goes with what he holds, by all of its rules, as the game does it each step (hero/draw.js: worn, then
// moved; hero/blows.js: what of his height a jump has used): so the stilts and the block have no jump in the air here
// either. (build 148: only half of it was done here, and the stilts went half as high again as they do)
export const dress = P => { B.wear(P); B.move(P); }, undress = () => { B.back(); B.FORM.now = 'sword'; };
const H = 1 / 120;
export function start(N){ LV.PHASE.all = false; LV.BREATH.hold = null; LV.loadLevel(N); LV.setGates(); LV.PHASE.t = 0; for (const m of LV.LEVEL.movers || []) m.at = -1; return EN.spawnEnemies({ add(){}, remove(){} }, {}); }
export function play(E, P, prog, { secs = 20, until = null, only = null } = {}){
  const log = [], fx = { dust(){}, burst(){} }; let t = 0; const list = only ? E.list.filter(only) : E.list, world = { ...E, list };
  I.release();
  for (; t < secs; t += 1 / 60){
    prog(t, I, P, world);
    for (let k = 0; k < 2; k++){ clock.t += H; LV.PHASE.t += H; M.stepPlayer(P, H); }
    I.endFrame(); for (const e of P.events.splice(0)){ log.push({ t, his: true, ...e }); if (e.type === 'jump') B.leapt('jump'); else if (e.type === 'doubleJump') B.leapt('again'); else if (['pogo', 'bloom', 'surface'].includes(e.type)) B.leapt(''); }
    const evs = []; EN.stepEnemies(world, P, 1 / 60, fx, evs);
    for (const e of evs){ log.push({ t, ...e }); if (e.type === 'solved') LV.RULE.gates.add(e.key); }
    if (until && until(P, world, log)) break;
  }
  I.release(); return { P, log, t };
}
