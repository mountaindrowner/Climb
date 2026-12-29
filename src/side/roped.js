// The Roped (phase 21, build 137; docs/phase21-sheet.md 3): the Spires' miniboss. Three climbers on one rope, who stopped
// on the rope bridge to wait for the Wyrm to go. One idea: they cannot be cut down, only put off, and whoever goes over
// an end is held by the other two, who dig in and haul him back. Two over at once, and the last cannot hold them.
//   footing    each has so much of it. A blow takes some, and sends him back a little; with none left he reels, and the
//              next blow sends him a long way. Over an end, he hangs. Left alone he finds his feet again
//   one over   the other two do nothing but haul, for five seconds and more. The one who hangs can be struck: the rope
//              runs out again. One of the two losing his feet then goes over too, whichever side he is struck from: it is
//              the weight on the rope that takes him
//   two over   the third drives in what he carries, is dragged to the end, and goes. The rope catches on the stake there,
//              and they come down to the shelf under the bridge, and sit. The rope is a way up from then on
//   the axe, the shove, the stake   what each of them does to him, one at a time. The shove takes no heart: it puts him off
//   the gust   down the pass, one way and then the other; the snow lies flat first. They brace. With it a blow carries a
//              man twice as far; against it, nowhere
//   the rope   from the first time one is hauled back, they run out along the bridge and draw it straight, three times: be off the
//              planks when it comes up
// Told apart from what they look like (roped-rig.js; roped-draw.js). In pixels, x from the middle of the long span.
import { T, LEVEL } from './level.js';
import { hurt, isRollInv, shove, SIDE } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { clamp, lerp } from './rig.js';
import { Climber, Line } from './roped-rig.js';
import { BRIDGE } from './regions/ropebridge.js';
export const ROPED = {
  foot: 12, back: 9, holds: [20, 16, 11, 7], find: 1.2, after: 2.2,   // footing; what he has when he is hauled up; what a man hauling has: he digs in, but less each time it is asked of him; how long to find one more, and how long after a blow he begins to
  push: [5, 4], hammer: 1.7, reel: 1.35, carry: 30, windy: 2,   // how far a blow sends him (and for each heart of it); the hammer's; how long he reels; how much further then; with the wind
  hang: [50, 62], wait: 1.1, heave: [42, 38, 34, 30], out: 9,             // how far down he hangs at first; before they start; how hard they haul; what a blow to him lets out, a heart (each one less than the last: they will have him up)
  pace: [34, 46], stop: [46, 34, 32], rest: [0.6, 0.35], apart: 40,
  axe: { at: 0.7, r: [18, 72], over: 1.9 }, shove: { at: 0.7, for: 0.24, r: [2, 50], over: 2.3, throw: 13.5, up: 5 }, stake: { at: 0.78, r: [10, 50], over: 1.9 },
  gust: { every: 15, flat: 1.4, blow: 2.6, drift: [1.5, 4] }, rope: { every: 11, half: 84, warn: 0.62, up: 0.4, slack: 0.5, times: 3, touch: 0.1 },
  leave: 1.6, below: 16,
};
const H = ROPED, RATE = 1 / 60, LEN = 88, GR = 420, NAMES = ['An ice axe', '', 'An iron stake'];
export const EDGE = (BRIDGE.mid[1] - BRIDGE.mid[0] + 1) * 4, DROP = (BRIDGE.stand - BRIDGE.under) * 8, SEATS = [18, -36, -88];   // half the long span; how far the shelf is under it; where each sits after, past the end they went over by

export function makeRoped(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'roped'); if (!room) return null;
  const floor = room.y0 + BRIDGE.stand * T, cx = (room.tx0 + (BRIDGE.mid[0] + BRIDGE.mid[1] + 1) / 2) * T, knots = LEVEL.movers.filter(m => m.look === 'knot' && m.key === 'roped');
  const B = { id: 'roped', name: 'The Roped', room, cx, floor, knots, view: 5.2, dead: ['The Roped are off the bridge', 'Their rope is caught on the stake. It hangs to the shelf.'], get stageY(){ return floor; }, get mark(){ return (B.side > 0 ? 2 : 1) + 2 * (B.pin ?? 2); } };
  const wx = x => cx + x / 16, wy = y => floor + y / 16, W = q => ({ x: wx(q.x), y: wy(q.y) }), up = x => Math.abs(x) <= EDGE ? 0 : null, below = () => -DROP;
  B.C = [0, 1, 2].map(k => new Climber(k)); B.D = null; let fxs = null, E = [];
  const say = (type, q, more) => E.push({ type, at: W(q), ...more }), stood = () => B.C.filter(c => c.state === 'up' && !c.rising), hung = () => B.C.filter(c => c.state === 'fall' || c.state === 'hang' || c.rising);
  const nth = a => a[Math.min(a.length - 1, B.hauls)];
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => Math.abs(P.x - cx) < EDGE / 16 + 6.6 && P.y > floor - 1.5 && P.y < room.y1 - 0.5;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: B.C.reduce((a, c) => a + (c.state === 'up' && !c.rising ? clamp(c.act === 'haul' ? c.foot / nth(H.holds) : c.foot / H.foot) : 0), 0) / 3, phase: B.phase } : null;
  Object.defineProperty(B, 'x', { get(){ const a = B.C.filter(c => c.state === 'up'); return a.length ? wx(a.reduce((s, c) => s + c.X, 0) / a.length) : wx((B.side || 1) * EDGE); } });

  const put = (c, x, f) => { c.turn(f); c.X = x; Object.assign(c, { y: 0, vx: 0, hang: 0, end: null, swing: 0, state: 'up', act: 'stand', at: 0, foot: H.foot, since: 9, slide: 0, unsteady: 0, rising: 0, gather: 0, line: null, hold: null, pull: 0, free: false, off: [], shake: 0, behind: 0, hit: false, ang: 0, av: 0, bob: 0, wind: 0, go: 0 }); c.ice = c.ice.map(() => 1); for (const h of [...c.hem, ...c.scarf, ...c.swings, ...c.legs, ...c.cic]) h.px = null; c.play('stand'); };
  const act = (c, a, pose = a) => { c.act = a; c.at = 0; c.hit = false; if (c.pose !== pose || a === 'hit' || a === 'reel') c.play(pose); };
  B.reset = () => {
    const was = G.mini && G.mini.roped; Object.assign(B, { st: was ? 'dead' : 'asleep', phase: 1, hauls: 0, side: was ? (was % 2 ? -1 : 1) : 0, L: [new Line(LEN), new Line(LEN)], PL: null, ML: null, pin: was ? Math.min(2, (was - 1) >> 1) : null, pinL: 30, wind: 0, flat: 0, gust: null, windIn: H.gust.every * 0.6, ropeIn: 4, way: 1, taut: null, stretch: false, rest: 1.3, away: 0, last: null, scene: null, told: false, quiet: 0, acc: 0, woke: 0, hawk: null });
    if (was) sit(true); else { put(B.C[0], -60, -1); put(B.C[1], 12, -1); put(B.C[2], 82, -1); } hangRope(); for (let k = 0; k < 40; k++) tick(RATE, null, true);
  };
  // the rope to climb by hangs at the end they went over
  function hangRope(){ for (const m of knots) m.cx = wx((B.side || -1) * (EDGE + 4)); LEVEL.moverGhosts = null; }
  // sat under the bridge, for good
  function sit(now){ const s = B.side, first = B.pin ?? 2, order = [first, ...[1, 0, 2].filter(k => k !== first)]; order.forEach((k, i) => { const c = B.C[k]; c.seat = s * (EDGE + SEATS[i]); if (now){ put(c, c.seat, i ? s : -s); c.y = -DROP; c.state = 'sat'; c.play('sit'); c.t = 8; } }); B.pin = first; }

  // ---- what holds him: the next on the rope who is still up; or one who hangs over him; or the stake
  function holder(k){ if (B.pin === k) return { pin: true }; const o = B.C; if (k === 0) return { c: o[1], l: 0 }; if (k === 1) return o[2].state === 'up' && !o[2].rising || B.pin === 2 ? { c: o[2], l: 1 } : { c: o[0], l: 0 }; return { c: o[1], l: 1 }; }
  function over(c, side){ const r = c.out(c.ring); if (!B.side || !hung().length) B.side = side; Object.assign(c, { state: 'fall', act: 'over', side, pos: { ...r }, v: { x: side * 62, y: 46 }, free: true, line: null, hold: null, pull: 0, vx: 0, slide: 0, unsteady: 0, rising: 0, ang: 0, av: 0 }); c.play('hung'); untaut(); say('miniOver', r); for (const o of B.C) if (o !== c && o.rising) over(o, side);
    // the others feel it, and set their feet
    if (hung().length === 1) for (const o of stood()){ o.unsteady = 0; o.slide = 0; o.pulled = 0; o.vx = 0; o.foot = nth(H.holds); act(o, 'haul', 'dig'); }
    if (B.st === 'fight' && !stood().length) end(c); }   // (and with him whoever was just coming up)
  // none left standing, dragged over or struck over: the stake has the last of them
  function end(c){ B.pin = c.k; B.last = null; B.bit = 0; B.speed = 0; sit(false); B.st = 'die'; B.dieT = 0; B.gust = null; B.flat = 0; B.taut = null; hangRope(); E.push({ type: 'miniDie', mini: B, at: { x: wx(B.side * EDGE), y: floor + 1.4 } }); }
  // a weight comes on the rope
  function jerk(k, h){ const c = B.C[k]; say('miniJerk', c.pos); if (h.pin) return; const S = stood(), n = 3 - S.length; S.forEach((o, i) => { o.turn(c.side); o.slide = c.side * (n > 1 ? 120 : 95 - i * 20); o.line = null; o.unsteady = 0; act(o, 'haul', 'dig'); o.t = 0; }); if (n > 1 && S.length){ B.last = S[0]; B.going = 0.25; B.last.act = 'last'; } }
  function haul(k, h, dt){ if (stood().length < 2) return false; const c = B.C[k]; if (c.hung < H.wait) return false; const w = (c.hung * 1.15) % 1, was = c.w || 0, pull = w < 0.55 ? Math.sin(w / 0.55 * Math.PI) : 0; if (was > w) say('miniHeave', { x: c.side * EDGE, y: 10 }); c.w = w; c.gather += pull * nth(H.heave) * dt;
    for (const o of stood()){ if (o.act !== 'haul') continue; const first = o === h.c, to = first ? { x: c.side * (EDGE + 2), y: 2 } : h.c.out(h.c.ring); o.line = { x: to.x * o.face, y: to.y }; o.pull = lerp(o.pull, pull, dt * 14); o.grip += pull * dt * (first ? 1.6 : 0.6); } return true; }
  function hauled(){ B.hauls++; B.phase = 2; B.rest = 1; B.ropeIn = B.hauls === 1 ? 1.4 : Math.min(B.ropeIn, 4); for (const c of B.C){ c.line = null; c.pull = 0; c.gather = 0; c.unsteady = 0; c.foot = Math.min(c.foot, H.foot); if (c.act === 'haul' || c.act === 'up') act(c, 'stand'); } B.L = [new Line(LEN), new Line(LEN)]; if (B.st === 'asleep'){ B.hauls = 0; B.phase = 1; B.scene = null; B.saw = true; B.C.forEach(c => c.turn(-1)); } }

  // ---- struck
  function blow(c, dmg, dir, P){
    if (c.state === 'fall' || c.state === 'hang'){ if (c.state === 'hang') { c.gather = Math.max(c.gather - H.out * dmg * 0.82 ** c.outs, c.low); c.outs++; } c.av += dir * 1.6; c.flash = 0.1; c.crack(dir * c.face); say('hit', c.pos, { heavy: dmg > 1 }); return true; }
    if (c.state !== 'up' || c.act === 'last') return false; const at = c.out(c.hipJ), w = B.wind * dir, k = w > 0.4 ? H.windy : w < -0.4 ? 0 : 1, ham = P.weapon === 'spade' ? H.hammer : 1;
    c.foot -= dmg * (k > 1 ? 1.5 : 1); c.since = 0; c.flash = 0.1; if (c.crack(dir * c.face)) say('miniIce', { x: at.x, y: at.y + 14 }); say('hit', { x: at.x - dir * 6, y: at.y + 10 }, { heavy: dmg > 1 });
    // coming up over the end, or hauling: it is the rope that takes him, whichever way he is struck
    const load = hung().length && c.act === 'haul'; if (c.rising){ if (c.foot <= H.back - 5){ B.C.forEach(o => { if (o.act === 'haul') o.line = null; }); c.rising = 0; over(c, c.side); } return true; }
    let far = (H.push[0] + H.push[1] * dmg) * ham * k; if (c.foot <= 0){ c.foot = 0; if (c.unsteady > 0) far += H.carry * ham * k; else { act(c, 'reel'); c.unsteady = H.reel; far += 12 * k; if (B.taut) untaut(); } c.unsteady = Math.max(c.unsteady, 0.7); }
    else if (c.act === 'stand' || c.act === 'walk' || c.act === 'hit') act(c, 'hit');
    if (load){ if (c.foot <= 0){ c.line = null; c.pulled = B.side; act(c, 'reel'); c.unsteady = 3; } } else c.slide = clamp(c.slide + dir * far * 5, -520, 520); return true; }
  function wake(P){ if (B.st !== 'asleep') return; const first = !(G.minimet && G.minimet.roped); B.st = 'fight'; B.away = 0; B.woke = 0.8; B.scene = null; B.hawk = B.hawk && B.hawk.t > 1 ? B.hawk : null; E.push({ type: 'miniWake', mini: B, first }); }
  const at = c => c.state === 'up' ? { x: wx(c.X), y: floor + 1.2, h: 2.6 } : { x: wx(c.pos ? c.pos.x : c.X), y: wy((c.pos ? c.pos.y : c.y) + (c.state === 'hang' ? 26 : 0)), h: c.state === 'hang' ? 3.5 : 1.9 };   // (one who hangs: his head and his hands on the rope, struck at over the end of the planks, or from the shelf)
  // (hits.js: each of the three is its own drawing. What a blow takes from them is their footing, or what has been hauled in)
  const skin = c => B.skinOf && [B.skinOf.find(q => q.c === c).p]; B.always = true; B.life = () => B.C.reduce((a, c) => a + c.foot + (c.gather || 0), 0); B.whites = i => B.skinOf[i].c.flash > 0;
  B.tells = P => ({ each: B.skinOf.map(({ c }) => c.state === 'hang' ? true : c.state !== 'up' || c.act === 'last' ? false : c.unsteady > 0 && c.foot <= 0 ? 'now' : B.wind * Math.sign(wx(c.X) - P.x) >= -0.4) });
  B.strike = (P, reach, dmg, events) => { if (B.st === 'dead' || B.st === 'die') return false; E = events; const hit = B.C.filter(c => { const q = at(c), a = (q.x - P.x) * P.face; return hitsAhead(B, P, reach, a > -0.8 && a < reach + 0.8 && Math.abs(P.y + 1.2 - q.y) <= q.h, skin(c)); }).sort((a, b) => Math.abs(at(a).x - P.x) - Math.abs(at(b).x - P.x)); if (!hit.length) return false; wake(P);
    return hit.map((c, k) => blow(c, k ? dmg / 2 : dmg, P.face, P)).some(Boolean); };   // (all of it on the nearest, half on whoever is behind)
  B.slam = (P, radius, dmg, events) => { if (B.st === 'dead' || B.st === 'die') return false; E = events; let any = false; for (const c of B.C){ const q = at(c); if (!hitsRound(B, P, radius, Math.abs(q.x - P.x) <= radius + 0.7 && Math.abs(P.y + 1.2 - q.y) <= q.h + 0.6, skin(c))) continue; wake(P); any = blow(c, dmg, Math.sign(q.x - P.x) || P.face, P) || any; } return any; };

  // ---- what they do to him
  const px = P => (P.x - cx) * 16, reached = (c, r, P) => { const d = (px(P) - c.X) * c.face; return d >= r[0] - 5 && d <= r[1] + 5; };
  function lands(P, c, S, what){ if (c.hit || !reached(c, S.r, P) || P.y > floor + S.over || P.y < floor - 1.2 || P.hp <= 0) return; c.hit = true; if (isRollInv(P)) return; const dir = c.face;
    const met = P.blocking && P.face === -dir; if (S.throw){ if (P.inv > 0.35) return; const k = SIDE.pad ? 0.4 : 1; P.vx = dir * S.throw * (met ? 0.45 : k); if (!met){ P.vy = S.up * k; P.grounded = false; P.hurtT = 0.28; P.atk = null; P.inv = Math.max(P.inv, 0.5); } say('miniShove', { x: px(P), y: 22 }, { met }); return; }
    if (met){ P.vx = dir * 6; E.push({ type: 'block', at: { x: P.x + P.face * 0.5, y: P.y + 1.3 }, mine: true, shot: true }); return; } hurt(P, 1, wx(c.X), what); }
  function untaut(){ B.taut = null; B.stretch = false; for (const c of B.C) if (c.act === 'run' || c.act === 'taut'){ c.hold = null; c.pull = 0; c.vx = 0; act(c, 'stand'); } B.ropeIn = H.rope.every; }

  function think(dt, P){
    const S = B.C, t = px(P), inIt = B.near(P) && P.hp > 0, load = hung().length > 0, k = B.phase - 1;
    // ---- the wind
    if (B.gust){ const g = B.gust; g.t += dt; B.flat = g.dir * (g.t < H.gust.flat ? Math.min(1, g.t * 3) : 1); if (g.t > H.gust.flat && !g.on){ g.on = true; E.push({ type: 'miniGust', at: { x: P.x - g.dir * 6, y: P.y + 2 }, dir: g.dir }); } if (g.t > H.gust.flat + H.gust.blow){ B.gust = null; B.flat = 0; B.windIn = H.gust.every; } }
    else if (B.st === 'fight' && !B.taut && !load){ B.windIn -= dt; if (B.windIn <= 0){ B.gust = { t: 0, dir: B.way, on: false }; B.way = -B.way; say('miniFlat', { x: 0, y: 30 }); } }
    const blowing = B.gust && B.gust.on; B.wind = lerp(B.wind, blowing ? B.gust.dir : B.st === 'dead' ? 0.05 : 0.07, Math.min(1, dt * (blowing ? 5 : 2.4)));
    if (blowing && inIt && P.roll <= 0 && !P.mantle){ const v = H.gust.drift[P.grounded ? 0 : 1]; shove(P, P.x + B.wind * v * dt); }
    if (B.st !== 'fight') return;
    if (B.woke > 0){ B.woke -= dt; for (const c of S) if (c.act === 'stand') face(c, t, dt * 3); return; }
    // ---- the rope, drawn straight: they run out, crouch, and pull; three times
    if (B.phase > 1 && !load && !B.gust && !B.taut){ B.ropeIn -= dt; if (B.ropeIn <= 0 && S.every(c => c.act === 'stand' || c.act === 'walk' || c.act === 'hit')){ const lead = S[0].X >= S[2].X ? 1 : -1, m = clamp((S[0].X + S[2].X) / 2, -(EDGE - 14 - H.rope.half), EDGE - 14 - H.rope.half); B.taut = { t: 0, n: 0, st: 'run', to: [m + lead * H.rope.half, m, m - lead * H.rope.half] }; for (const c of S) act(c, 'run', 'stand'); say('miniTell', { x: m, y: 10 }); } }
    if (B.taut) return ropeUp(dt, P, t);
    // ---- one at a time
    B.rest -= dt; const free = S.filter(c => c.act === 'stand' || c.act === 'walk'), here = inIt && Math.abs(t) < EDGE + 60;
    const near = [...free].sort((a, b) => Math.abs(a.X - t) - Math.abs(b.X - t))[0];
    for (const c of free){ if (blowing || (B.gust && B.gust.t > H.gust.flat - 0.25)){ c.vx = 0; act(c, 'brace'); continue; } if (c.foot <= 0) c.foot = 1; const d = t - c.X, want = c === near ? H.stop[c.k] : H.stop[c.k] + H.apart; face(c, t, dt);
      if (load || c.act === 'haul') continue;
      if (here && B.rest <= 0 && !(B.phase > 1 && B.ropeIn <= 0 && !B.gust) && c.face === Math.sign(d || 1)){ const M = [H.axe, H.shove, H.stake][c.k], r = Math.abs(d); if (r > M.r[0] - 4 && r < M.r[1] - 6){ B.rest = H.rest[k] + (c.k === 2 ? 1.6 : 1.3) * (k ? 0.55 : 1); c.vx = 0; act(c, 'strike', ['chop', 'shove', 'plant'][c.k]); say('miniTell', { x: c.X, y: 40 }); continue; } }
      // to where he strikes from; the others a little behind, and none on another's back
      let go = here ? (Math.abs(d) > want + 5 ? Math.sign(d) : Math.abs(d) < want * 0.5 && c !== near ? -Math.sign(d) : 0) : Math.abs(c.X - [40, 0, -40][c.k] * Math.sign(S[0].X - S[2].X || 1)) > 10 ? Math.sign([40, 0, -40][c.k] * Math.sign(S[0].X - S[2].X || 1) - c.X) : 0;
      for (const o of S) if (o !== c && o.state === 'up' && Math.abs(o.X - c.X) < 30 && (o === near || o.k < c.k)) go = Math.sign(c.X - o.X) || (c.k > o.k ? -1 : 1);
      if (c.X * go > EDGE - 24) go = 0; c.vx = go * c.face * H.pace[k]; c.act = go ? 'walk' : 'stand'; }
    for (const c of S) if (c.act === 'brace' && !blowing && !(B.gust && B.gust.t > H.gust.flat - 0.3)) act(c, 'stand'); }
  function face(c, t, dt){ const w = Math.sign(t - c.X) || c.face; c.behind = w !== c.face ? c.behind + dt : 0; if (c.behind > (B.phase > 1 ? 0.24 : 0.38) && Math.abs(t - c.X) > 6){ c.turn(w); c.behind = 0; } }
  function ropeUp(dt, P, t){
    const q = B.taut, S = B.C, O = H.rope; q.t += dt;
    if (q.st === 'run'){ let there = true; S.forEach((c, i) => { const d = q.to[i] - c.X; if (Math.abs(d) > 3){ there = false; c.turn(Math.sign(d)); c.vx = 96; } else c.vx = 0; }); if (there || q.t > 2){ q.st = 'warn'; q.t = 0; S.forEach((c, i) => { c.vx = 0; c.turn(i === 1 ? Math.sign(t - c.X) || 1 : Math.sign(q.to[1] - c.X) || 1); act(c, 'taut', 'low'); }); say('miniTell', { x: q.to[1], y: 8 }); } return; }
    if (q.st === 'warn' && q.t > O.warn){ q.st = 'up'; q.t = 0; q.hit = false; B.stretch = true; say('miniSnap', { x: q.to[1], y: 12 }); }
    else if (q.st === 'up'){ const a = Math.min(S[0].X, S[2].X) - 4, b = Math.max(S[0].X, S[2].X) + 4; if (q.t < O.touch && !q.hit && P.grounded && t > a && t < b && P.y > floor - 0.2 && P.y < floor + 0.7 && !isRollInv(P) && P.hp > 0){ q.hit = true; const s = Math.sign(t) || 1; if (hurt(P, 1, P.x - s, 'Tripped')) P.vx = s * 8.5; }
      if (q.t > O.up){ q.st = 'slack'; q.t = 0; B.stretch = false; B.L.forEach(l => { l.len = LEN; }); for (const c of [S[0], S[2]]){ c.hold = null; c.pull = 0; } } }
    else if (q.st === 'slack' && q.t > O.slack){ if (++q.n >= O.times) untaut(); else { q.st = 'warn'; q.t = 0; say('miniTell', { x: q.to[1], y: 8 }); } } }

  // ---- first sight: a High Hawk comes down the pass and strikes the last of them, at the end nearest whoever is looking
  function look(dt, P){
    const S = B.C; if (!B.scene){ if (B.saw || (G.minimet && G.minimet.roped) || !B.near(P) || P.y > floor + 4 || P.x < cx) return; B.scene = { t: 0 }; B.hawk = { t: 0, x: 0, y: 0, a: 'fly', f: 1 }; }
    const c = S[2], q = B.scene, K = B.hawk; q.t += dt; if (K){ K.t = q.t; const to = { x: c.X - 6, y: 44 }; if (q.t < 1.5){ const u = q.t / 1.5, e = u * u; K.x = lerp(-190, to.x, u); K.y = lerp(176, to.y, e) + Math.sin(u * Math.PI) * 10; K.a = u > 0.4 ? 'dive' : 'fly'; if (!q.cry && u > 0.35){ q.cry = true; say('miniHawk', K); } } else { const u = q.t - 1.5; K.x = K.x + 150 * dt; K.y += (70 + u * 60) * dt; K.a = 'fly'; if (u > 2.6) B.hawk = null; } }
    if (q.t >= 1.5 && !q.hit){ q.hit = true; c.crack(1 * c.face); c.crack(1 * c.face); say('hit', { x: c.X - 6, y: 44 }, { heavy: true }); act(c, 'reel'); c.unsteady = 3; c.slide = 230; }
    if (px(P) < EDGE + 6 && P.y < floor + 3) wake(P); }

  // ---- a sixtieth of a second of it: the falls, the haul, the rope, and all of what they are made of
  function tick(dt, P, still){
    const edge = s => ({ x: s * (EDGE + 2), y: 2 }), via = [null, null], S = B.C, down = B.st === 'die' || B.st === 'dead';
    for (const k of [2, 1, 0]){ const c = S[k]; if (c.state === 'up' || c.state === 'sat') continue; const h = holder(k), A = h.pin ? { x: c.side * (EDGE - 7), y: 9 } : h.c.out(h.c.ring), top = h.pin || (h.c.state === 'up' && !h.c.rising), Q = top ? edge(c.side) : A, len = h.pin ? B.pinL : B.L[h.l].len, reach = top && !h.pin ? Math.hypot(A.x - Q.x, A.y - Q.y) : 0;
      let L = Math.max(5, len - reach - c.gather); if (top && !h.pin) via[h.l] = Q;
      if (c.state === 'fall'){ if (!c.caught){ c.caught = true; c.hung = 0; } c.v.y -= GR * dt; c.pos.x += c.v.x * dt; c.pos.y += c.v.y * dt; c.hang = Math.min(1, c.hang + dt * 5); const far = down || !top ? 78 : clamp(len - reach + 14, H.hang[0], H.hang[1]), d = Math.hypot(c.pos.x - Q.x, c.pos.y - Q.y);
        if (h.pin) L = B.pinL; else { L = far; c.gather = len - reach - far; }
        if (c.v.y < 0 && d >= L && c.pos.y < Q.y){ c.state = 'hang'; c.low = c.gather; c.outs = 0; c.ang = Math.atan2(c.pos.x - Q.x, Q.y - c.pos.y); c.av = clamp(c.v.x / L, -2.4, 2.4); c.hung = 0; c.bob = 9; c.caught = false; jerk(k, h); } else if (!h.pin && via[h.l] && d < L * 0.97) via[h.l] = null; }
      if (c.state === 'hang'){ c.hung += dt; c.av += (-GR / Math.max(20, L) * Math.sin(c.ang - c.side * 0.1) - c.av * 1.5 + B.wind * 2) * dt; c.ang = clamp(c.ang + c.av * dt, -0.9, 0.9); c.bob *= Math.exp(-dt * 5); const l = L + c.bob * Math.cos(c.hung * 22); c.pos = { x: Q.x + Math.sin(c.ang) * l, y: Q.y - Math.cos(c.ang) * l }; c.hang = Math.min(1, c.hang + dt * 5);
        if (top && !h.pin && haul(k, h, dt) && L < 9){ c.state = 'up'; c.play('mantle'); c.t = 0; c.act = 'up'; c.turn(-c.side); c.X = c.side * (EDGE - 17); c.free = false; c.rising = 1; c.foot = H.back; c.since = 0; say('miniScrape', { x: c.X, y: 2 }, { n: 8 }); } }
      if (c.state !== 'up'){ if (c.face === c.side && c.hang > 0.5) c.turn(-c.side); c.end = { x: c.pos.x * c.face, y: c.pos.y }; c.swing = c.ang * c.face * 0.8;
        if (down && c.pos.y < -DROP + c.K.hip + 3){ c.state = 'sat'; c.X = c.pos.x; c.y = -DROP; c.free = false; c.play('sit'); c.t = 0; say('miniLand', { x: c.X, y: -DROP }); } } }
    // the one the stake holds is let down after the others
    if (B.st === 'die' && B.pin !== null){ B.dieT += dt; if (B.dieT > 1.2) B.pinL += 74 * dt; }
    for (const c of S){ c.at += dt; c.since += dt; c.flash = Math.max(0, (c.flash || 0) - dt);
      if (c.rising){ c.hang = Math.max(0, c.hang - dt * 2.4); if (c.t > 1.5){ c.rising = 0; hauled(); } }
      else if (c.state === 'up'){ if (c.unsteady > 0){ c.unsteady -= dt; if (c.unsteady <= 0 && c.act !== 'last'){ c.pulled = 0; c.foot = Math.max(c.foot, 3); act(c, 'stand'); } } else if (c.since > H.after && c.foot < H.foot && c.act !== 'last'){ c.found = (c.found || 0) + dt; if (c.found > H.find){ c.found = 0; c.foot = Math.min(H.foot, Math.ceil(c.foot + 1)); c.regrow = 1; } }
        if (c.act === 'hit' && c.at > 0.34) act(c, 'stand'); if (c.act === 'strike' && !still) swing(c, dt, P);
        if (c.pulled && hung().length) c.slide = c.pulled * Math.max(130, Math.abs(c.slide));
        if (c.slide){ c.X += c.slide * dt; c.slide *= Math.exp(-dt * 5); if (Math.abs(c.slide) < 4) c.slide = 0; else if (Math.random() < 0.5) say('miniScrape', { x: c.X + Math.sign(c.slide) * 8, y: 2 }, { n: 1 }); }
        if (c.act !== 'last'){ const lim = EDGE - (c.act === 'haul' ? 15 : 10); if (c.unsteady > 0 && Math.abs(c.X) > EDGE - 3) over(c, Math.sign(c.X)); else if (c.unsteady <= 0 && Math.abs(c.X) > lim){ c.X = Math.sign(c.X) * lim; c.slide = 0; } } }
      else if (c.state === 'sat'){ c.hang = Math.max(0, c.hang - dt * 3); if (c.seat != null) c.X += clamp(c.seat - c.X, -70 * dt, 70 * dt); if (c.t > 3) c.rime(dt * 0.5); }
      if (c.regrow && c.state === 'up'){ const i = c.ice.findIndex(v => v < 1); if (i < 0) c.regrow = 0; else { const w = c.ice[i]; c.rime(dt * 1.4, i); if (c.ice[i] >= 1 && w < 1) c.regrow = 0; } }
      c.wind = (c.state === 'sat' ? 0.3 : 1) * B.wind * c.face; c.step(dt, (e, o) => { if (!still) say(e === 'smash' ? 'miniIce' : e, c.out(o), { low: 1 }); }); if (c.vx && c.unsteady > 0) c.vx = 0; }
    // they are one line: none gets further from the next than the rope is long
    if (!down) for (const [a, b] of [[S[0], S[1]], [S[2], S[1]]]) if (a.state === 'up' && b.state === 'up' && !a.rising && !b.rising){ const d = b.X - a.X, x = Math.abs(d) - 85; if (x > 0){ const s = Math.sign(d), hard = c => Math.abs(c.slide) > 20 || c.unsteady > 0; if (hard(a) && !hard(b)) b.X -= s * x; else if (hard(b) && !hard(a)) a.X += s * x; else { a.X += s * x / 2; b.X -= s * x / 2; } } }
    drag(dt);
    // ---- the rope itself
    if (B.stretch){ for (const k of [0, 2]){ const c = S[k]; c.hold = { x: c.x + 19, y: 12 }; c.pull = 0.5 + 0.3 * Math.sin(c.time * 9); } }
    else if (B.taut && B.taut.st === 'warn') for (const k of [0, 2]) S[k].pull = Math.min(1, B.taut.t / H.rope.warn) * 0.9;
    for (const l of [0, 1]){ const a = S[l], b = S[l + 1], end = c => !B.stretch ? c.out(c.ring) : c.hold ? c.out(c.hold) : { x: c.X, y: 12 }, p = end(a), q = end(b); if (B.stretch) via[l] = { x: (p.x + q.x) / 2, y: 12 }; B.L[l].step(p, q, dt, p.y < -40 && q.y < -40 ? below : up, B.wind, via[l]); if (B.stretch) B.L[l].len = lerp(B.L[l].len, Math.abs(p.x - q.x) + 0.5, dt * 14); }
    if (B.pin !== null){ const c = S[B.pin], s = B.side, foot = { x: s * (EDGE + 4), y: c.state === 'sat' ? -DROP + 16 : 0 }; if (c.state === 'sat'){ (B.PL = B.PL || new Line(30, 4)); if (B.PL.n < 12) B.PL = new Line(DROP, 14); B.PL.step(foot, { x: s * (EDGE - 7), y: 9 }, dt, () => null, 0, { x: s * (EDGE + 3), y: 4 }); (B.ML = B.ML || new Line(26, 4)).step(c.out(c.ring), foot, dt, below, 0); } else { B.PL = B.PL || new Line(30, 4); if (B.pinL > 60 && B.PL.n < 10) B.PL = new Line(DROP, 14); B.PL.step(c.out(c.ring), { x: s * (EDGE - 7), y: 9 }, dt, () => null, 0, { x: s * (EDGE + 2), y: 4 }); } } }
  // the third, alone: he drives in what he has, it scores the planks, and he goes
  function drag(dt){ const c = B.last; if (!c || c.state !== 'up') return; B.going -= dt; if (B.going > 0) return; const p = c.k === 2 ? 'stab' : c.k === 0 ? 'chop' : 'dig'; if (c.pose !== p || !B.speed){ if (c.pose !== p) c.play(p); if (c.k === 0) c.t = 0.36; c.line = null; B.speed = 1; } if (c.t < (c.k === 0 ? 0.7 : 0.34)) return; if (c.k === 0) c.t = Math.min(c.t, 0.95); if (!B.bit){ B.bit = 1; B.dragT = 0; say('miniBite', c.k === 1 ? { x: c.X, y: 2 } : c.out(c.point)); } B.dragT += dt; const e = B.side * (EDGE - 4); B.speed = lerp(B.speed, B.dragT < 0.85 ? 34 : 92, dt * 3); c.X += B.side * B.speed * dt; if (Math.random() < 0.6) say('miniScrape', { x: c.X + B.side * 10, y: 2 }, { n: 1, score: 1 });
    if ((e - c.X) * B.side <= 0){ over(c, B.side); c.v = { x: B.side * 40, y: 20 }; } }
  function swing(c, dt, P){ const M = [H.axe, H.shove, H.stake][c.k]; if (c.k === 1) c.vx = c.t > 0.56 && c.t < 0.86 && Math.abs(c.X + c.face * 6) < EDGE - 12 ? 100 : 0;
    if (c.t >= M.at && c.t < M.at + (M.for || 0.09) && P){ if (!c.said){ c.said = true; if (c.k !== 1) say('miniBite', c.out(c.point)); else say('miniWhoosh', { x: c.X, y: 20 }); } lands(P, c, M, NAMES[c.k]); }
    if (c.t > [1.7, 1.55, 2.5][c.k]){ c.said = false; c.vx = 0; act(c, 'stand'); } }

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 34 || Math.abs(P.y - floor) > 24; if (B.D) B.D.show(!far); if (far && B.st !== 'fight' && B.st !== 'die') return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; } E = events; fxs = fx;
    if (B.st === 'fight'){ const out = P.hp <= 0 || !B.near(P), low = P.hp > 0 && P.y < floor && Math.abs(P.x - cx) < 15; B.away = out ? B.away + dt : 0; if (B.away > (low ? H.below : H.leave)){ B.reset(); return; } }
    B.acc = Math.min(0.1, B.acc + dt); while (B.acc >= RATE){ B.acc -= RATE; if (B.st === 'asleep'){ look(RATE, P); if (B.st === 'asleep' && !B.scene && B.near(P) && px(P) < EDGE + 2 && px(P) > -EDGE - 2 && P.y < floor + 3) wake(P); } if (B.st === 'dead' && B.quiet > 260 && (B.quiet++ & 3)) continue; if (B.st === 'dead') B.quiet++; think(RATE, P); tick(B.st === 'dead' && B.quiet > 260 ? RATE * 4 : RATE, P, false); }
    if (B.st === 'die' && !B.told && B.C.every(c => c.state === 'sat' && c.t > 1.2)){ B.told = true; B.st = 'dead'; events.push({ type: 'miniDead', mini: B, at: { x: wx(B.side * (EDGE - 26)), y: floor } }); }
    if (B.D) B.D.draw(dt, P);
  };
  Object.defineProperty(B, 'ropes', { get(){ const o = []; for (const l of B.L) o.push(...l.parts); if (B.PL) o.push(...B.PL.parts); if (B.ML) o.push(...B.ML.parts); return o; } });
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
