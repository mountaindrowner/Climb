// The Hoistman (phase 21, build 141; docs/phase21-sheet.md 10): the Great Shaft's miniboss. The guild let its last camp down
// the shaft a load at a time, in a kibble: an iron bucket on the hoist rope. He stayed up at the winding to bring them back.
// Nobody rang for him. He lets it down, hauls it up, looks in, and lets it down again.
//   One idea: the only way to him is in the kibble, and he lets go of what he finds in it. Get in at the foot and he hauls it
//   up; he looks in; his mouth comes open over it (he holds the rope in his teeth), and it falls. Be out on his stage by then.
//   The rope is his cover. Wound on him, it takes half of a blow. When the kibble has dropped all of it is out, his light
//   shows, and a blow tells in full: until he has hauled it in again.
//   On his stage: the crank, once down and once back up (that one goes over whoever is down); and the kibble, drawn in behind
//   him and sent out along the planks. That puts whoever it meets in the shaft, to be hauled up again. If it meets nobody, it
//   runs all his rope out.
//   At half every lashing on him bursts, and from then he swings the kibble from wall to wall with whoever is in it.
//   A fall is into deep water, and hurts nobody.
//   His end: he rings his own bell three times, hauls one last load, and holds it. It is a lift from then on.
// He is moved by hoistman-rig.js; what he and his shaft look like is hoistman-draw.js; the room, regions/windingshaft.js.
import { T, LEVEL } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { HoistmanRig } from './hoistman-rig.js';
import { SHAFT, EDGE, WALL, WATER, BANK, BANKX } from './regions/windingshaft.js';
// in pixels, but for the times
export const HOIST = {
  hp: 44, half: 0.5, cold: 0.2, home: -27, rope: 152, top: 18,      // cold: how much of a blow tells while he is wound. rope: all there is of it; top: how much is out when the kibble is up
  haul: [46, 40], cover: [27, 34], gather: 96, lower: 74, calm: [30, 48], lift: 56,   // how fast the rope goes: with somebody in it; to cover himself; at half; to let it down for him; before he is met; after he has fallen
  bare: 0.4, reel: 6,                                               // bare: how far the rope must be off him for a blow to tell in full. reel: how many blows put him off, before he hauls through them
  boards: 0.45, rest: [0.7, 0.45], swings: 2.1, amp: 0.77,          // boards: how long he is in it before it goes. swings: how long he swings it at the top before his teeth come off the rope
  crank: [[4, 84, -2, 72], [22, 86, 25, 98]], thrown: [10, 7.6], leave: 1.4, hold: 11.9,
};
const H = HOIST, RATE = 1 / 60, CRANK = 'Struck with his crank', KIBBLE = 'Struck by the kibble', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), DECK = 1.5, INNER = 12;   // DECK: how wide its floor is to come down on; INNER: how far from the middle of it he can stand, for its sides

export function makeHoistman(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'hoistman'); if (!room) return null;
  const cx = (room.tx0 + SHAFT.mid) * T, floor = room.y0 + SHAFT.stage * T;
  // the floor of the kibble: a thing to stand on (level.js movers, kind 'free': it is where he says)
  LEVEL.movers = (LEVEL.movers || []).filter(m => m.kind !== 'free'); LEVEL.moverGhosts = null;
  const deck = { kind: 'free', fx: cx, fy: -99, cx: 0, cy: 0, r: 0, ax: 0, ay: 0, period: 1, ph: 0, dir: 1, w: DECK, x: cx, y: -99, px: cx, py: -99, at: -1 }; LEVEL.movers.push(deck);
  const B = { id: 'hoistman', name: 'The Hoistman', room, cx, x: cx, floor, deck, up: 0, high: 0, dead: ['The Hoistman is still', 'He holds the kibble for you now. Get in, and it takes you up or down. His door is open.'], get stageY(){ return floor; },
    // the view: from the water to the top of him, wherever the hero is between them
    get view(){ return SHAFT.stage * T - 0.6 + 2.2 * B.high; } };
  B.midX = cx + 3.8; B.past = 9;                                                // and to the east of him: so his head is not under the map in the corner, nor the kibble under a thumb
  let E = []; const say = (type, more = {}) => E.push({ type, ...more }), wx = x => cx + x / 16, wy = y => floor + y / 16, at = (x, y) => ({ x: wx(x), y: wy(y) }), k2 = () => B.phase === 2 ? 1 : 0;
  B.alone = true;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 - 0.2 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  B.framed = P => B.near(P) && ((P.x - cx) * 16 > -60 || P.y > floor - 1);   // the view is of the whole shaft from the mouth of the way in, met or not

  const go = (m, move = m, t = 0) => { B.mode = m; B.t = 0; const r = B.rig; r.rate = 1; if (move){ r.play(move); if (t){ r.t = t; } } };
  const out = () => B.rig.L >= H.rope - 6 && !B.rig.run, up = () => B.rig.L <= H.top + 0.5;
  const on = P => P.y > floor - 0.6 && P.x < wx(EDGE) + 0.3 && P.x > room.x0 - 0.2 && !B.rides;   // on his stage
  // the kibble as his scarf finds it: a floor and two sides
  B.tub = (x, y) => { const a = Math.abs(x - deck.fx), b = y - deck.fy; return a < 1.8 && b < 1.6 && !(a < 1.2 && b > 0.08); };
  const calm = () => { B.rig.haul = 0; };

  // ---- blows. The rope takes most of one, while there is enough of it on him
  B.tells = () => ({ line: B.rig.bare > H.bare && B.mode !== 'gather' && B.mode !== 'half' });   // (hits.js: what is seen to be open)
  function body(dmg, dir, events){
    const r = B.rig, h = r.heartAt, p = at(r.wx + 14, 58); if (B.st === 'dead' || B.st === 'die') return false; if (B.st === 'asleep') wake(events); if (B.mode === 'half') return true;
    const full = r.bare > H.bare && B.mode !== 'gather'; B.hp -= dmg * (full ? 1 : H.cold); B.flash = full ? 0.11 : 0; B.took += dmg; B.sore = 1.6;
    if (full) events.push({ type: 'hit', at: p, heavy: dmg >= 2 }, { type: 'miniCold', at: at(h.x, h.y) }); else events.push({ type: 'miniThud', at: p });
    if (B.hp <= 0){ B.hp = 0; die(events); return true; }
    if (!B.halved && B.hp <= H.hp * H.half) B.halved = true;
    if (full && B.took <= H.reel && ['loose', 'cover', 'bare', 'struck', 'spent', 'wait', 'lower'].includes(B.mode) && !r.run){ calm(); go('struck'); }
    else if (!full && B.mode === 'work') r.play('thud');
    return true; }
  function die(events){ const r = B.rig; B.st = 'die'; B.hz = []; calm(); r.drive = null; if (r.L < H.rope * 0.9) r.letGo(); go('struck'); events.push({ type: 'miniDie', mini: B, at: at(r.wx, 60) }); }
  const box = () => [B.rig.wx - 26, B.rig.wx + 30, 108];
  B.strike = (P, reach, dmg, events) => { if (!B.near(P)) return false; const X = (P.x - cx) * 16, lo = (P.y - floor) * 16, f = P.face || 1, a = f > 0 ? X - 8 : X - reach * 16 - 4, b = f > 0 ? X + reach * 16 + 4 : X + 8, [l, q, h] = box(); return hitsAhead(B, P, reach, q > a && l < b && lo < h && lo + 40 > 0 && lo > -14) && body(dmg, f, events); };
  B.slam = (P, radius, dmg, events) => { if (!B.near(P)) return false; const X = (P.x - cx) * 16, lo = (P.y - floor) * 16, w = radius * 16, [l, q, h] = box(); return hitsRound(B, P, radius, X + w > l && X - w < q && lo < h && lo > -14) && body(dmg, Math.sign(B.rig.wx - X) || 1, events); };
  function wake(events){ const first = !(G.minimet && G.minimet.hoistman); B.st = 'fight'; B.away = 0; events.push({ type: 'miniWake', mini: B, first }); if (B.mode === 'calm'){ calm(); go('bare', null); } }

  const zone = (z, why, t) => B.hz.push({ x0: z[0], x1: z[1], y0: z[2], y1: z[3], why, t });
  function said(e){
    const r = B.rig, m = r.mouth, k = r.kibAt; if (e === 'tick') B.ticks++;
    else if (e === 'seen'){ if (B.st === 'asleep') wake(E); say('miniSeen', { at: at(r.eyeAt.x, r.eyeAt.y) }); }
    else if (e === 'pawl' || e === 'pawldown') say('miniPawl', { at: at(r.wx - 20, 80) });
    else if (e === 'let') say('miniDrop', { at: at(m.x, m.y) });
    else if (e === 'splash'){ if (B.D) B.D.ring(k.x, true); say('miniSplash', { at: at(k.x, WATER), big: true }); }
    else if (e === 'whoosh') say('miniTell', { at: at(r.wx, 60) });
    else if (e === 'blow' || e === 'blow2'){ const two = e === 'blow2'; if (B.st === 'fight') zone(H.crank[two ? 1 : 0], CRANK, 0.12); say(two ? 'miniWhoosh' : 'miniPaw', { at: at(two ? 54 : Math.min(r.gripAt.x, EDGE), two ? 50 : 0), n: 2 }); }
    else if (e === 'swept') say('miniWhoosh', { at: at(r.wx + 40, 30) });
    else if (e === 'creak') say('miniHeave', { at: at(r.wx, 60) });
    else if (e === 'burst'){ say('miniRoar', { at: at(r.wx, 70) }); say('miniLash', { at: at(r.wx, 60) }); B.shove = 1; }
    else if (e === 'snap') say('miniPawl', { at: at(m.x, m.y) });
    else if (e === 'knee') say('miniPaw', { at: at(r.wx, 0), n: 2 });
    else if (e === 'ding'){ if (B.D) B.D.ding(); say('miniDing', { at: at(r.bellAt.x, r.bellAt.y - 12) }); }
    else if (e === 'bring'){ r.lit = 1; B.last = 1; }
    else if (e === 'up'){ B.st = 'dead'; B.t = 0; say('miniDead', { mini: B, at: at(-70, 4) }); }
    else if (e === 'still'){ B.one = 1; say('miniUp', { at: at(-100, 118) }); } }

  B.reset = () => { const gone = !!(G.mini && G.mini.hoistman), r = new HoistmanRig(); r.x = r.x0 = H.home; r.all = H.rope; r.water = WATER - 12;
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'calm', leg: 'up', t: 0, rig: r, took: 0, sore: 0, hz: [], flash: 0, away: 0, acc: 0, n: 0, turns: 0, shove: 0, thrown: 0, boarded: 0, rides: false, last: gone ? 1 : 0, one: gone ? 1 : 0, to: null, rode: 0, ticks: 0, tick: 0, ph: 0, climb: 0, hit: 0 });
    r.L = gone ? H.top : 132; r.K.len = r.L; if (gone){ r.burst = true; r.lit = 1; r.play('fall'); r.t = 15.4; r.mix = 1; } else { r.play('stand'); r.mix = 1; }
    for (let k = 0; k < 60; k++) r.step(RATE); place(); };
  const place = () => { const k = B.rig.kibAt; deck.fx = wx(k.x); deck.fy = wy(k.y); };

  // ---- whoever is in it: carried with it, and kept between its sides (he has to jump to be out)
  function carry(P, dt){
    const r = B.rig, was = B.rides; B.rides = P.hp > 0 && P.ride === deck && P.grounded;
    if (!B.rides && P.hp > 0 && !P.grounded && P.y < wy(WATER) && out() && Math.abs(P.x - deck.fx) < 1.35 && P.y < deck.fy + 0.05 && P.y > deck.fy - 2.6){ P.y = Math.min(deck.fy, P.y + 5 * dt); P.x += clamp(deck.fx - P.x, -3 * dt, 3 * dt); P.vy = 0; if (P.y >= deck.fy - 0.02){ P.grounded = true; P.swim = false; P.ride = deck; P.airTop = P.y; B.rides = true; say('miniSplash', { at: at(r.kibAt.x, WATER) }); } }   // in the water beside it, he gets in over its side
    if (B.rides){ const d = deck.fx - P.rideX || 0; P.x = clamp(P.x + (Number.isFinite(d) ? d : 0), deck.fx - INNER / 16, deck.fx + INNER / 16); P.y = deck.fy; P.vy = 0; P.airTop = P.y; P.rideX = deck.fx; P.rideY = deck.fy; if (!was){ r.K.oy += 2; say('miniPawl', { at: at(r.kibAt.x, r.kibAt.y), soft: true }); } }
    B.boarded = B.rides ? B.boarded + dt : 0; }

  // before he is met: up with it, a look in, and down again; and one time in two he only lets it go
  function idle(P){
    const r = B.rig, low = P.y < wy(BANK) + 2 && (P.x - cx) * 16 > -40 && P.y > room.y0; if (B.leg === 'up'){ if (r.t > 4.4) r.t -= 4.4; r.haul = -(B.rides ? H.haul[0] : H.calm[0]); if (up()){ calm(); if (B.rides){ go('look', 'look', 0.3); return; } B.leg = 'look'; r.t = 4.6; } }
    else if (B.leg === 'look'){ if (B.rides && r.t < 7){ go('look', 'look', 0.3); return; } if (r.t >= 7.9){ B.turns++; if (B.turns % 2 === 0){ B.leg = 'let'; r.play('loose'); } else B.leg = 'down'; } }
    else if (B.leg === 'let'){ if (r.done || (r.t > 2 && !r.run)){ B.leg = 'wait'; B.t = 0; r.play('stand'); r.t = 10.6; } }
    else if (B.leg === 'down'){ if (r.t > 10.6) r.t = 10.6; r.haul = H.calm[1]; if (r.L >= H.rope){ calm(); B.leg = 'wait'; B.t = 0; } }
    else if (B.leg === 'wait'){ if (r.t > 10.6) r.t = 10.6; if (B.boarded > H.boards || (!B.rides && B.t > (low ? 9 : 2.6))){ B.leg = 'up'; r.t = 0.01; } } }
  function think(P){
    const r = B.rig, m = B.mode, X = (P.x - cx) * 16, here = on(P); B.t += RATE; B.sore = Math.max(0, B.sore - RATE); if (B.sore <= 0) B.took = 0;
    if (B.st === 'dead') return lift(P);
    if (B.st === 'die'){ if (m === 'struck'){ if (r.done && !r.run) go('fall'); } else if (m === 'fall'){ r.haul = B.last && !up() ? -36 : 0; if (r.t > 10.3 && !up()) r.t = 10.3; } return; }
    if (B.st === 'asleep' && m === 'calm') return idle(P);
    if (B.halved && B.phase === 1 && !['gather', 'half', 'struck', 'loose', 'look'].includes(m)){ r.drive = null; go('gather', 'cover'); return; }
    if (m === 'look'){ calm(); if (r.done || (r.t > 1.9 && B.met)){ B.met = 1; go('loose'); } }
    else if (m === 'loose'){ if (r.done && !r.run) go('bare', 'stand', 10.6); }
    else if (m === 'struck'){ calm(); if (r.done) go('bare', 'stand', 10.6); }
    else if (m === 'bare'){ if (r.t > 10.6 || r.t < 8) r.t = 10.6; if (here){ if (B.t > 0.12) go('cover'); } else if (out()) go('wait', null); else if (B.rides) go('haul', 'stand', 0.01); else go('lower', 'stand', 8.2); }
    else if (m === 'cover'){ r.haul = -H.cover[k2()]; if (up()){ calm(); go('work', 'stand', 10.6); B.n = 0; } else if (!here && !B.rides && B.t > 0.3) go('lower', 'stand', 8.2); }
    // wound, with somebody on his stage: the crank twice for whoever is before him, and then the kibble; the kibble for whoever is behind
    else if (m === 'work'){ if (r.move === 'stand' && (r.t > 10.6 || r.t < 8)) r.t = 10.6; if (r.move === 'thud' && r.done) r.play('stand'), r.t = 10.6; if (!here){ if (B.t > 0.25) go('lower', 'stand', 8.2); return; } if (B.t < H.rest[k2()]) return; const front = X > r.wx + 4; if (front && B.n < 2 - k2()){ B.n++; go('crank'); r.rate = k2() ? 1.14 : 1; } else { B.n = 0; B.hit = 0; go('sweep'); } }
    else if (m === 'crank'){ if (r.done) go('work', 'stand', 10.6); }
    else if (m === 'sweep'){ if (!B.hit && r.t > 1.36){ r.letGo(); say('miniDrop', { at: at(r.mouth.x, r.mouth.y) }); go('spent', null); } else if (r.done) go('work', 'stand', 10.6); }
    else if (m === 'spent'){ if (r.done && !r.run) go('bare', 'stand', 10.6); }   // it met nobody, and has taken all his rope out with it
    else if (m === 'lower'){ if (r.t > 10.6) r.t = 10.6; r.haul = H.lower; if (r.L >= H.rope){ calm(); go('wait', null); } else if (B.rides){ calm(); go('haul', 'stand', 0.01); } }
    else if (m === 'wait'){ if (r.t > 10.6 || r.t < 8) r.t = 10.6; if (here && B.t > 0.3) go('cover'); else if (B.boarded > H.boards){ B.ph = 0; if (k2()) go('haul', 'swing'); else go('haul', 'stand', 0.01); } }
    else if (m === 'haul'){ if (!k2() && r.t > 4.4) r.t -= 4.4; r.haul = up() ? 0 : -H.haul[k2()]; if (k2()) swing(); if (!B.rides && B.t > 0.3){ if (here){ B.gone = 1; } else if (P.grounded || P.swim || P.y < wy(-40)){ calm(); r.drive = null; go('lower', 'stand', 8.2); return; } }
      if (up()){ if (!k2()){ go('look', 'look', 1); return; } B.held = (B.held || 0) + RATE; const s = Math.sin(B.ph), d = Math.cos(B.ph); if ((B.held > H.swings && s > 0.1 && s < 0.6 && d < 0) || (B.gone && B.held > 0.2)){ r.drive = null; B.held = 0; B.gone = 0; go('loose'); } } else B.held = 0; }
    else if (m === 'gather'){ r.haul = up() ? 0 : -H.gather; if (up()) go('half'); }
    else if (m === 'half'){ if (r.done){ B.phase = 2; B.took = 0; go('bare', 'stand', 10.6); } } }
  // from half: out toward the far wall and back, never so far as to touch it; the more rope is in, the wider
  function swing(){ const r = B.rig, L = r.L + 67; B.ph += RATE / 2.7 * Math.PI * 2; const most = Math.min(H.amp, Math.asin(clamp((WALL - 34 - r.mouth.x) / L, 0, 0.95))), k = clamp((H.rope - r.L) / 44, 0, 1); r.drive = most * k * (0.5 + 0.5 * Math.sin(B.ph - 1.2)) - 0.03; }

  // ---- when he has fallen: it comes to whoever is at the foot of it, or on his stage; and with somebody in it, it goes to the other end
  function lift(P){
    const r = B.rig, X = (P.x - cx) * 16, foot = P.y < wy(-30); if (r.t > H.hold && r.t < 12.05 && !(B.rides && up() && B.boarded > 0.4)) r.t = H.hold;   // his last load: he holds it until there is somebody in it
    if (B.rides){ if (!B.rode && B.boarded > (B.one ? 0.7 : 1e9)){ B.rode = 1; B.to = r.L < 80 ? H.rope : H.top; } else if (!B.rode && !B.one && !up()) B.to = H.top; }
    else { B.rode = 0; if (B.near(P) && P.hp > 0){ if (foot && X > -50) B.to = H.rope; else if (!foot && X < EDGE + 6) B.to = H.top; } }
    if (B.to === null) return; const d = B.to - r.L; if (Math.abs(d) < 1.2){ r.L = B.to; calm(); if (B.moving) say('miniPawl', { at: at(r.kibAt.x, r.kibAt.y), soft: true }); B.moving = 0; } else { r.haul = Math.sign(d) * Math.min(H.lift, 14 + Math.abs(d) * 2.4); B.moving = 1; } }

  // ---- what hurts: the crank; and the kibble, going out along his stage, or in behind him
  function bites(P, dt){
    const X = (P.x - cx) * 16, y = (P.y - floor) * 16, h = P.h * 16, r = B.rig; for (const z of B.hz){ if (!z.hit && X > z.x0 - 4 && X < z.x1 + 4 && y < z.y1 && y + h > z.y0) z.hit = hurt(P, 1, wx(r.wx), z.why); z.t -= dt; } B.hz = B.hz.filter(z => z.t > 0);
    if (B.st === 'fight' && (B.mode === 'sweep' || B.mode === 'spent') && !B.hit && !B.rides && y > -12){ const k = r.kibAt, t = r.t, inn = t > 0.36 && t < 0.96, outw = t >= 1.03 && t < 1.34; if ((inn && k.x < -28 || outw) && Math.abs(X - k.x) < 27 && y + h > k.y - 2 && y < k.y + 48 && hurt(P, 2, wx(k.x - (outw ? 20 : 0)), KIBBLE)){ B.hit = 1; if (outw){ P.vx = H.thrown[0]; P.vy = H.thrown[1]; P.grounded = false; P.hurtT = 0.5; } } }
    if (B.shove){ B.shove = 0; if (on(P)){ P.vx = H.thrown[0] * 1.15; P.vy = H.thrown[1]; P.grounded = false; P.hurtT = 0.55; P.roll = 0; } } }   // at half: what bursts off him puts whoever is there over the edge. It does not hurt

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 34 || Math.abs(P.y - floor) > 24; if (B.D) B.D.show(!far); E = events;
    if (far && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; }
    B.high = clamp((P.y - wy(BANK)) / (-BANK / 16), 0, 1);
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !B.near(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } }
    if (B.st === 'asleep' && P.hp > 0 && on(P)) wake(events);
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt); B.ticks = 0;
    while (B.acc >= RATE){ B.acc -= RATE; think(P); B.rig.step(RATE, said); }
    if (B.ticks && (B.tick -= dt) <= 0){ B.tick = 0.09; say('miniRatch', { at: at(B.rig.wx, 60) }); } else B.tick -= dt;
    place(); carry(P, dt); B.x = wx(B.rig.wx + 20); bites(P, dt); if (B.D) B.D.draw(dt, P);
  };
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
export { EDGE, WALL, WATER, BANK, BANKX };
