// The Lookout (phase 21, build 138; docs/phase21-sheet.md 4): the Tempest's miniboss. The Wrights stood him at the top of
// the tallest mast to watch for the storm and point to where it came from. They left; he did not. He turns on a spindle
// in the middle of his deck (regions/lookdeck.js), and the bolt comes down where he points.
//   One idea: he looks to whatever is moving fastest. A chain struck on one of the four masts swings faster than anyone
//   runs, so for a while it is the chain he looks to, and the chain the bolt comes down on.
//   hunt     he turns to it: his coat flying, nothing braced. Only now can he be hurt
//   point    he settles (the glass goes yellow and shuts to a slit), and it comes: where he points, and down through him to
//            the iron at his feet. A blow while he is settled rings off
//   live     at half the storm strikes him. From then the bolt has a second, behind him, where his tail is (twin)
//   The chain a bolt has come down on is live a while, and cannot be used. Enough blows in one turn and he braces.
// He is moved by lookout-rig.js; what he and his deck look like is lookout-draw.js.
import { T, LEVEL } from './level.js';
import { hurt, SIDE } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { LookoutRig } from './lookout-rig.js';
import { Hang } from './rig.js';
import { DECK } from './regions/lookdeck.js';
export const LOOKOUT = {
  hp: 24, half: 0.5, rest: [0.5, 0.3],                       // rest: between a bolt and the next thing
  quick: { rate: [1.9, 2.1], secs: 0.72, many: 2 }, slow: { rate: [0.72, 0.8], secs: 2, many: 6 },   // he turns quickly to a person, and there is time for a blow or two. A chain swings, and he cannot settle on it until it slows: how long that is, and how many blows before he braces
  lock: 0.5, near: 2.6, bolt: 1.45, feet: [2.9, 2.3], tail: 1.6, live: 0.15,   // lock: when in the move his aim stays where it is (the bolt comes 0.65 of a second after; the twin 0.85). bolt, feet, tail: how far to each side; feet's second: how high
  turns: 1,                                                      // so many turns after a person, and he settles whichever way he is
  chain: { v: 21, hold: 0.8, fall: 2.6, hot: 7, up: 2.2 },       // a struck chain: how fast, for how long, and dying away; how long it is live after a bolt; how high its end is
  leave: 1.2, below: 9,
};
const H = LOOKOUT, RATE = 1 / 60, WHAT = 'Struck by lightning', TOP = 104, LINK = 3.6;

export function makeLookout(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'lookout'); if (!room) return null;
  const cx = (room.tx0 + DECK.mid + 0.5) * T, floor = room.y0 + DECK.floor * T, x0 = (room.tx0 + DECK.x0) * T, x1 = (room.tx0 + DECK.x1 + 1) * T, clampX = x => Math.max(x0 + 0.5, Math.min(x1 - 0.5, x));
  const B = { id: 'lookout', name: 'The Lookout', room, cx, x: cx, floor, x0, x1, dead: ['The Lookout is beaten', 'A mast has come down at the crossing. If you fall there, you can climb back up it.'], get stageY(){ return floor; }, view: DECK.floor * T + 5.3 };
  let E = [], fxs = null;
  const say = (type, more = {}) => E.push({ type, ...more }), at = (x, y) => ({ x, y }), k2 = () => B.phase === 2 ? 1 : 0;
  B.alone = true;   // nothing else comes in, from the first: he is watched from the landing, and that is not to be paid for (main.js)
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 + 0.5 && P.x < room.x1 && P.y > floor - 0.6 && P.y < room.y1 - 0.5;
  B.on = P => P.x > x0 && P.x < x1 && P.y > floor - 0.6 && P.y < floor + 9;
  // from the landing, before he is met: the view looks down at the deck (main.js)
  B.peek = P => B.st === 'asleep' && B.near(P) && P.y > floor + 5 && P.x > room.x0 + 1.2 ? { x: cx - 7.8, y: floor + 6.6 } : null;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;

  // ---- the chains
  const chain = (m, i) => ({ i, m, x: cx + m / 16, seg: Array.from({ length: 7 }, (_, k) => new Hang({ k: 26 + k, damp: 0.55, drag: 0 })), swing: 0, held: 0, hot: 0, links: [], end: { x: m, y: 28 } });
  const chainStep = (c, dt, wind) => { let x = c.m, y = TOP, a = 0; c.links.length = 0; c.seg.forEach((s, i) => { const b = s.step(c.m, 0, dt, -wind * 0.25); a += (b - a) * 0.6; for (let k = 0; k < 3; k++){ c.links.push([x, y, a]); x += Math.sin(a) * LINK; y -= Math.cos(a) * LINK; } }); c.end = { x, y, a };
    if (c.held > 0) c.held -= dt; else c.swing = Math.max(0, c.swing - dt / H.chain.fall); c.hot = Math.max(0, c.hot - dt); };
  const swing = (c, dir, k = 1) => { c.swing = Math.max(c.swing, k); c.held = Math.max(c.held, H.chain.hold * k); c.seg.forEach((s, i) => { s.v += dir * (3.6 + i * 0.5) * k; }); };
  const speed = c => H.chain.v * c.swing;

  // ---- what he looks to. {c} a chain, {toy} what blew over the deck before he had seen anyone, or {} for whoever has come
  const place = w => w.c ? w.c.m : w.toy ? w.toy.x : B.him.x;
  const fastest = () => { let w = B.toy ? { toy: B.toy } : {}, v = B.toy ? 9 : Math.max(2.5, B.him.v); for (const c of B.chains) if (!c.hot && speed(c) > v){ v = speed(c); w = { c }; } return w; };
  const same = (a, b) => a.c === b.c && a.toy === b.toy, sideOf = x => Math.abs(x) < 10 ? B.rig.face : Math.sign(x);
  const go = (m, move = m) => { B.mode = m; B.t = 0; B.rig.rate = 1; B.rig.play(move); if (m !== 'struck') B.took = 0; };
  function pick(force){
    const w = fastest(), s = sideOf(place(w)), r = B.rig; const fresh = !same(w, B.to); B.to = w;
    if ((s !== r.face || (fresh && w.c)) && B.turned2 < H.turns && !force){ B.turned2++; const q = w.c ? H.slow : H.quick; B.long = q.secs; B.cap = q.many; r.turn(s); go('hunt'); r.rate = q.rate[k2()]; return; }
    B.turned2 = 0; r.turn(s); B.locked = false; go(k2() ? 'twin' : 'point'); }
  const aimAt = () => { const f = B.rig.face, w = B.to; let x = place(w); if (!w.c) x = f * Math.max(H.near * 16, x * f); B.aim = { x: Math.max((x0 - cx) * 16 + 8, Math.min((x1 - cx) * 16 - 8, x)), y: w.c ? w.c.end.y : w.toy ? w.toy.y : 20, c: w.c || null, toy: w.toy || null }; };

  // ---- blows
  const settled = () => B.mode !== 'hunt' && B.mode !== 'struck';
  B.open = () => B.st === 'fight' && !settled() && B.took < B.cap;
  B.tells = () => ({ line: B.open() });   // (hits.js: what is seen to be open)
  function body(P, dmg, events){
    const side = Math.sign(P.x - cx) || 1, p = at(cx + side * 0.5, floor + 4); if (B.st === 'dead' || B.st === 'die') return false; if (B.st === 'asleep'){ wake(events); }
    if (!B.open()){ if (B.off <= 0){ B.off = 0.12; events.push({ type: 'miniOff', at: p }); if (B.mode === 'stand' && B.looked <= 0){ B.looked = 5; go('clang'); } } return true; }
    B.hp -= dmg; B.took++; B.flash = 0.11; events.push({ type: 'hit', at: p, heavy: dmg >= 2 });
    if (B.hp <= 0){ B.hp = 0; B.st = 'die'; B.hz.length = 0; B.rig.turn(-1); go('fall'); events.push({ type: 'miniDie', mini: B, at: at(cx, floor + 4) }); return true; }
    if (!B.halved && B.hp <= H.hp * H.half){ B.halved = true; go('live'); B.rig.wind = 0.3; events.push({ type: 'miniTell', at: at(cx, floor + 2) }); return true; }
    if (B.mode !== 'struck' && (B.took === 2 || dmg >= 2)){ const n = B.took; go('struck'); B.took = n; } return true; }
  const ring = (c, dir, events) => { if (c.hot > 0){ B.shock = c; events.push({ type: 'miniZap', at: at(c.x, floor + 1.7) }); return; } swing(c, dir); events.push({ type: 'miniChain', at: at(cx + c.end.x / 16, floor + c.end.y / 16) }); if (B.st === 'fight') B.rung = c; };
  B.strike = (P, reach, dmg, events) => { let any = false; const by = x => (x - P.x) * P.face; if (P.y < floor - 1 || P.y > floor + 8.5) return false;
    if (P.y < floor + H.chain.up + 1.4) for (const c of B.chains){ const d = by(cx + c.end.x / 16); if (d > -0.7 && d < reach + 0.5){ ring(c, P.face, events); any = true; } }
    const d = by(cx); if (hitsAhead(B, P, reach, d > -1 && d < reach + 0.8 && P.y < floor + 7)) any = body(P, dmg, events) || any; return any; };
  B.slam = (P, radius, dmg, events) => { let any = false; if (P.y < floor - 1.6 || P.y > floor + 7.5) return false; for (const c of B.chains) if (Math.abs(c.x - P.x) < radius + 0.3 && P.y < floor + H.chain.up + 1){ ring(c, Math.sign(c.x - P.x) || 1, events); any = true; } return hitsRound(B, P, radius, Math.abs(P.x - cx) < radius + 0.8) ? body(P, dmg, events) || any : any; };
  function wake(events){ const first = !(G.minimet && G.minimet.lookout); B.st = 'fight'; B.away = 0; B.toy = null; B.toys = []; B.saw = true; B.rest = 0.45; B.to = {}; if (B.mode === 'point') go('stand'); events.push({ type: 'miniWake', mini: B, first }); }

  // ---- the bolt. Where it comes down, and what else it runs into: the iron he stands on
  function strikeAt(x, half, more = {}){ B.hz.push({ x, half, t: 0, low: 7.5, ...more }); }
  function bolt(P){
    const a = B.aim || { x: 0, y: 0 }, x = cx + a.x / 16; B.fell = { x: a.x, y: a.c ? a.y : a.toy ? a.toy.y : 0 }; say('miniBolt', { at: at(x, floor + B.fell.y / 16), d: Math.abs(P.x - x) }); if (B.D) B.D.bolt(a.x, B.fell.y);
    if (a.toy){ const q = a.toy; if (fxs) fxs.burst(at(x, floor + q.y / 16), 24, q.kind === 'spark' ? 0xfee761 : 0x8b9bb4); B.toy = null; B.toys.shift(); B.wait = 0.9; return; }
    strikeAt(x, H.bolt); strikeAt(cx, H.feet[0], { low: H.feet[1], feet: true }); if (a.c){ a.c.hot = H.chain.hot; a.c.swing *= 0.15; a.c.held = 0; swing(a.c, Math.random() < 0.5 ? 1 : -1, 0.12); } }
  function said(e, P){
    if (B.st === 'dead') return; const r = B.rig, hear = Math.abs(P.x - cx) < 22;
    if (e === 'creak'){ if (hear) say('miniTurn', { at: at(cx, floor + 1) }); }
    else if (e === 'settle'){ if (hear && B.mode !== 'live') say('miniSettle', { at: at(cx, floor + 6) }); }
    else if (e === 'bolt') bolt(P);
    else if (e === 'bolt2'){ const x = clampX(cx + r.tailEnd.x / 16); say('miniBolt', { at: at(x, floor), d: Math.abs(P.x - x), second: true }); if (B.D) B.D.bolt((x - cx) * 16, 0); strikeAt(x, H.tail); }
    else if (e === 'strike'){ say('miniStorm', { at: at(cx, floor + 6) }); if (B.D) B.D.bolt(r.eye.x, r.eye.y + 6, true); strikeAt(cx, H.feet[0], { low: H.feet[1], feet: true }); for (const c of B.chains) swing(c, Math.random() < 0.5 ? 1 : -1, 0.5); }
    else if (e === 'whirl') say('miniWhoosh', { at: at(cx, floor + 4) });
    else if (e === 'chips'){ if (fxs) fxs.burst(at(cx, floor + 4.5), 12, 0xd77643); }
    else if (e === 'shear') say('miniShear', { at: at(cx, floor + 1) });
    else if (e === 'way') say('miniWay', { at: at(cx, floor + 6) });
    else if (e === 'out') say('miniOut', { at: at(cx + r.eye.x / 16, floor + r.eye.y / 16) }); }

  // ---- before he has seen anyone: what the storm sends over the deck, and what becomes of it
  const TOYS = [{ kind: 'spark', x: 210, to: 84 }, { kind: 'nimbus', x: -236, to: -104 }];
  function toyStep(q, dt){ q.t += dt; const d = q.to - q.x; q.v = Math.sign(d) * Math.min(80, Math.abs(d) * 2.4 + 8); if (Math.abs(d) > 1) q.x += q.v * dt; q.y = q.kind === 'spark' ? 8 + Math.abs(Math.sin(q.t * 5)) * 26 : 78 + Math.sin(q.t * 2) * 5; }
  function watch(P, dt){
    if (B.wait > 0) B.wait -= dt; const here = B.near(P) && P.hp > 0;
    if (!B.saw && here && !B.toy && B.toys.length && B.wait <= 0){ B.toy = { ...B.toys[0], y: 20, t: 0, v: 0 }; B.to = {}; }
    if (B.toy){ toyStep(B.toy, dt); if (B.mode === 'stand' && Math.abs(B.toy.to - B.toy.x) < 60) pick(); else if (B.mode === 'hunt' && B.rig.done) pick(true); }
    else if (B.mode === 'stand' && here && P.y > floor + 5 && B.wait <= 0){ const s = sideOf(B.him.x); if (s !== B.rig.face){ B.rig.turn(s); go('hunt'); } B.saw = B.saw || !B.toys.length; }
    if (B.mode !== 'stand' && B.rig.done){ B.turned2 = 0; go('stand'); } }

  B.reset = () => { const down = !!(G.mini && G.mini.lookout), r = new LookoutRig();
    Object.assign(B, { st: down ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'stand', t: 0, rig: r, to: {}, aim: null, locked: false, rest: 0.6, wait: 0.7, toy: null, toys: B.saw || (G.minimet && G.minimet.lookout) ? [] : TOYS.slice(), away: 0, flash: 0, off: 0, looked: 0, took: 0, cap: 2, long: 1.5, turned2: 0, acc: 0, hz: [], rung: null, shock: null, fell: null, him: { x: -200, y: 20, v: 0, px: null }, quiet: 0, told: false, chains: DECK.masts.map(chain) });
    const f = down ? -1 : 1; r.face = f; r.goal = f > 0 ? 0 : Math.PI; for (const k in r.T) r.T[k].th = r.goal; r.wind = 0.16; r.look = { x: f * 150, y: 30 }; if (down){ r.play('fall'); for (let k = 0; k < 720; k++) r.step(RATE); } else for (let k = 0; k < 10; k++) r.step(RATE); for (const c of B.chains) chainStep(c, RATE, r.wind); };

  function think(P, dt){
    const r = B.rig, m = B.mode; B.t += dt; if (B.off > 0) B.off -= dt; if (B.looked > 0) B.looked -= dt;
    if (B.st === 'die'){ if (!B.told && r.t > 8.2){ B.told = true; B.st = 'dead'; say('miniDead', { mini: B, at: at(cx, floor + 1) }); } return; }
    if (B.st === 'asleep') watch(P, dt);
    if (m === 'point' || m === 'twin'){ if (!B.locked){ aimAt(); r.rate = SIDE.leadstar ? 1 / 1.5 : 1; if (r.t >= H.lock){ B.locked = true; r.rate = 1; say('miniLock', { at: at(cx + B.aim.x / 16, floor), d: Math.abs(P.x - cx - B.aim.x / 16) }); } } }
    else if (m !== 'live') aimAt();
    if (B.st !== 'fight') return; const comes = m === 'twin' ? 1.35 : 1.15, over = m === 'twin' ? 2.2 : 1.9;
    // a chain has been struck: whatever he is about, short of the bolt itself, he leaves it and looks
    if (B.rung){ const c = B.rung; B.rung = null; if (m === 'hunt' || m === 'struck'){ B.to = fastest(); B.rig.turn(sideOf(place(B.to))); if (B.to.c && B.cap < H.slow.many){ B.cap = H.slow.many; B.long = B.t + H.slow.secs * 0.8; r.rate = H.slow.rate[k2()]; } } else if (m !== 'live' && !((m === 'point' || m === 'twin') && r.t > comes - 0.2 && r.t < over)){ B.to = {}; B.turned2 = 0; pick(); return; } }
    if (m === 'stand'){ B.rest -= dt; const s = sideOf(place(fastest())); if (B.rest <= 0 || (s !== r.face && B.t > 0.12 && B.rest < 0.3)) pick(); }
    else if (m === 'hunt'){ if (B.took >= B.cap || r.done || B.t > B.long) pick(B.took >= B.cap); }
    else if (m === 'struck'){ if (r.done) pick(B.took >= B.cap); }
    else if (m === 'live'){ r.rate = r.t < 0.6 ? 0.58 : 1; if (r.done){ B.phase = 2; r.wind = 0.28; B.rest = 0.3; B.to = {}; go('stand'); } }
    else if (m === 'clang' ? r.done : r.t > over){ B.rest = H.rest[k2()]; go('stand'); } }

  function falls(P, dt){ for (const h of B.hz){ if (!h.hit && h.t < H.live && Math.abs(P.x - h.x) < h.half + 0.25 && P.y < floor + h.low && P.y > floor - 0.5) h.hit = hurt(P, 1, h.feet ? cx : h.x, WHAT); h.t += dt; } B.hz = B.hz.filter(h => h.t < 0.5); if (B.shock){ hurt(P, 1, B.shock.x, 'Shocked'); B.shock = null; } }

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 48 || Math.abs(P.y - floor) > 30; if (B.D) B.D.show(!far); if (far && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; } E = events; fxs = fx;
    if (B.st === 'fight'){ const out = P.hp <= 0 || !B.near(P), low = P.hp > 0 && P.y <= floor - 0.6 && P.y > room.y0 && P.x > room.x0 && P.x < room.x1; B.away = out ? B.away + dt : 0; if (B.away > (low ? H.below : H.leave)){ B.reset(); return; } }
    if (B.st === 'asleep' && B.on(P) && P.y < floor + 3 && P.hp > 0) wake(events);
    B.flash = Math.max(0, B.flash - dt); const u = B.him; B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; const x = (P.x - cx) * 16; u.y = Math.max(8, (P.y - floor) * 16 + 20); u.x = x; if (B.st === 'dead' && B.quiet > 600){ for (const c of B.chains) chainStep(c, RATE, B.rig.wind); continue; } if (B.st === 'dead') B.quiet++;
      think(P, RATE); const r = B.rig, a = B.aim || { x: 100, y: 20 }, q = Math.min(1, RATE * 14); r.look = { x: r.look.x + (a.x - r.look.x) * q, y: r.look.y + (a.y - r.look.y) * q }; r.step(RATE, e => said(e, P)); for (const c of B.chains) chainStep(c, RATE, r.wind); }
    { const v = u.px === null ? 0 : Math.min(30, Math.abs(P.x - u.px) / dt); u.px = P.x; u.v += (v - u.v) * Math.min(1, dt * 7); }
    falls(P, dt); if (B.D) B.D.draw(dt, P);
  };
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
