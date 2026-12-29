// The Precentor (phase 21, build 136; docs/phase21-sheet.md 2): the Cloister's miniboss. A cracked bell on two thin legs,
// a mask, and a staff; he gave the beat for the hours, and four of the house still come in on it. They go round him in the
// Chapter-house (regions/chapterhouse.js): down this side of the screen, and back up behind it.
//   One idea: they do nothing on their own. He lifts the staff and they lift their hammers; it comes down, and all four
//   strike at once, each where it stands. Between beats they only walk.
//   beat     on the Toll's stroke (props.js: the stroke the house's doors shut and open on), two and then a rest; if the
//            Toll has fallen he keeps the time himself. His own staff strikes what is before him
//   hold     from half he stops keeping it. The staff goes up, and stays up: short, or long, or short
//   sing     at half, and now and then after: he calls them in to him, and they strike all round him
//   shut     struck too often in a row he lets the bell down over himself: what hits it rings, and it throws whoever is by
//   One of the four, struck, goes to its knees, and gets up on the next beat without striking. Only he can be beaten.
//   What is behind the screen can touch nobody. A bench is over the hammers for one beat; that beat breaks it.
// He is moved by precentor-rig.js, each of the four by acolyte-rig.js; what they look like is in neither.
import { T, LEVEL, RULE } from './level.js';
import { hurt, isRollInv } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { Precentor } from './precentor-rig.js';
import { Acolyte } from './acolyte-rig.js';
import { HALL } from './regions/chapterhouse.js';
export const PRECENTOR = {
  hp: 30, half: 0.5, pace: [1.05, 1.5], near: 2.3, turn: 0.3,
  every: 2.5, rate: 1.2,                                    // his own time, when the Toll keeps none; how fast the beat goes (its warning is 0.46 of a second of lifting them, and as long again of holding them up)
  hold: [[0.6, 1.5, 0.75], [1.2, 0.6, 1.5], [0.6, 0.6, 1.5]], rest: 1.5,   // how long the staff stays up; and between one three and the next
  ring: [5.6, 5.1], close: 2.7, round: [1.5, 2.1], hurry: 5.5,   // the round: how far either side of him; when he sings; how fast they walk it; and when they must be somewhere
  blow: [0.6, 3.0], over: 2.6, staff: [0.5, 2.2], blowFor: 0.08,   // how far before each of them a hammer comes down; over what he must leap to be over it; the staff's own; for how long after the beat it can touch him
  bench: 4.2, shut: 5, within: 3.4, shove: 13, bell: 2.8,    // from how far they strike at a bench he is on; so many blows within so long, and he lets the bell down; how hard it throws, and how far off
  sees: 15,
};
const H = PRECENTOR, RATE = 1 / 60, WHAT = 'Struck on the beat', BEAT = 1.1, RAISE = { beat: 0.55, hold: 0.5 }, DOWN = { beat: 1.1, hold: 2.1, sing: 3.0 };

export function makePrecentor(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'precentor'); if (!room) return null;
  const wx = c => (room.tx0 + c + 0.5) * T, floor = room.y0 + HALL.floor * T, landY = room.y0 + HALL.land * T, x0 = (room.tx0 + HALL.lip + 1) * T, x1 = (room.tx0 + HALL.east + 1) * T;
  const here = m => m.kind === 'still' && m.cx > room.x0 && m.cx < room.x1 && m.cy > room.y0 && m.cy < room.y1;
  const benches = LEVEL.movers.filter(m => here(m) && m.look === 'bench'), stands = HALL.stands.map(c => wx(c));
  const B = { id: 'precentor', name: 'The Precentor', room, cx: wx(43), benches, floor, view: 5, dead: ['The Precentor is beaten', 'Four hammers are up, and will not come down.'], get stageY(){ return floor; } };
  const rig = B.rig = new Precentor(); B.four = []; B.D = null;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 + 1 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1 - 0.5;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  const world = (px, py) => ({ x: B.x + B.s * (px - rig.x) / 16, y: floor + py / 16 }), p2 = () => B.phase === 2 ? 1 : 0;
  // how far either side of its middle the round may go and stay in the hall
  const mid = x => { const m = Math.min(B.R, (x1 - x0) / 2 - 1.2) + 1.1; return Math.max(x0 + m, Math.min(x1 - m, x)); };
  // where on the round is u (0 to 1)? this side of the screen for the first half, behind it for the second
  const at = u => { u = ((u % 1) + 1) % 1; const near = u < 0.5, k = near ? u * 4 - 1 : 3 - u * 4, e = Math.min(u, Math.abs(u - 0.5), 1 - u) / 0.025, back = near ? 0.5 - 0.5 * Math.min(1, e) : 0.5 + 0.5 * Math.min(1, e); return { x: B.rc + B.way * k * B.R, back, face: (near ? 1 : -1) * B.way }; };
  B.reset = () => {
    const down = !!(G.mini && G.mini.precentor);
    Object.assign(B, { st: down ? 'dead' : 'asleep', hp: H.hp, phase: 1, face: 1, s: 1, x: down ? wx(33) : wx(38), rc: 0, R: H.ring[0], way: 1, turn: 0, mode: 'walk', mt: 0, tact: 'walk', tt: 0, behind: 0, away: 0, flash: 0, ringing: 0, acc: 0, to: null, hits: [], count: 0, seq: 0, idx: 0, rest: 1, own: H.every, stroke: RULE.strokes || 0, took: false, turned: false, hurt: true, live: 0, told: false });
    B.rc = mid(B.x); Object.assign(rig, new Precentor()); for (const m of benches) m.gone = false;
    B.four = [0, 1, 2, 3].map(n => { const A = new Acolyte(n); A.u = A.o = n / 4; const w = at(A.u); return Object.assign(A, { wx: down ? stands[n] : w.x, back: down ? 0 : w.back, face: down ? 1 : w.face, s: 1, knelt: false, still: down ? 1 : 0, stone: down }); }); for (const a of B.four){ a.s = a.face; for (let k = 0; k < 12; k++) a.step(RATE); }
    play('walk'); if (down){ rig.play('fall'); for (let k = 0; k < 600; k++) rig.step(RATE); }
    LEVEL.moverGhosts = null;
  };
  const play = m => { if (rig.move !== m || (m !== 'walk' && m !== 'stand')) rig.play(m); };
  const go = (mode, move = mode) => { B.mode = mode; B.mt = 0; rig.rate = 1; play(move); };
  const closed = () => B.mode === 'shut' && rig.t > 0.25 && rig.t < 2.35;

  B.tells = () => ({ line: !closed() });   // (hits.js: what is seen to be open)
  function struck(P, dmg, events){
    if (B.st === 'dead' || B.st === 'die') return false; const side = Math.sign(P.x - B.x) || 1;
    if (B.st === 'asleep') wake(P, events);
    if (closed()){ B.ringing = 0.35; rig.glow = 0.9; events.push({ type: 'miniRing', at: { x: B.x + side * 1.6, y: floor + 1.6 } }); return true; }
    B.hp -= dmg; B.flash = 0.11; events.push({ type: 'hit', at: { x: B.x + side * 0.7, y: floor + 3.1 }, heavy: dmg >= 2 });
    if (B.hp <= 0){ B.hp = 0; B.st = 'die'; go('fall'); B.tact = 'end'; B.live = 0; events.push({ type: 'miniDie', mini: B, at: { x: B.x, y: floor + 3 } }); return true; }
    B.hits.push(B.clock || 0); return true;
  }
  B.strike = (P, reach, dmg, events) => {
    let any = false; const by = x => (x - P.x) * P.face;
    // one of the four, on this side of the screen: to its knees until the next beat
    for (const a of B.four) if (B.st !== 'dead' && B.st !== 'die' && a.back < 0.5 && !a.knelt && by(a.wx) > -0.7 && by(a.wx) < reach + 0.5 && P.y < floor + 3.2){ a.knelt = true; any = true; events.push({ type: 'hit', other: true, at: { x: a.wx, y: floor + 1.8 } }); if (B.st === 'asleep') wake(P, events); }
    const ahead = by(B.x); if (hitsAhead(B, P, reach, ahead > -0.9 && ahead < reach + 1.1 && P.y < floor + 6 && P.y > floor - 1.6)) any = struck(P, dmg, events) || any; return any; };
  B.slam = (P, radius, dmg, events) => { let any = false; for (const a of B.four) if (B.active() && B.st !== 'die' && a.back < 0.5 && !a.knelt && Math.abs(a.wx - P.x) < radius + 0.4 && P.y < floor + 4){ a.knelt = true; any = true; events.push({ type: 'hit', other: true, at: { x: a.wx, y: floor + 1.8 } }); } return hitsRound(B, P, radius, Math.abs(B.x - P.x) < radius + 1.1 && P.y < floor + 6.6 && P.y > floor - 1.4) ? struck(P, dmg, events) || any : any; };
  function wake(P, events){ const first = !(G.minimet && G.minimet.precentor); B.st = 'fight'; B.away = 0; B.hits = []; B.face = Math.sign(P.x - B.x) || 1; events.push({ type: 'miniWake', mini: B, first }); if (first && B.tact === 'walk') go('sing'); }

  // ---- the beat. Up: they stand where they are, and lift. Down: every one of them that is on its feet strikes
  function raise(events){ B.tact = 'up'; B.tt = 0; events.push({ type: 'miniRaise', at: { x: B.x, y: floor + 5 }, near: B.st === 'fight' }); }
  function beat(P, events){
    B.tact = 'down'; B.tt = 0; B.live = H.blowFor; B.hurt = false; B.count++; for (const a of B.four){ a.struck = !a.knelt; a.knelt = false; }
    events.push({ type: 'miniBeat', at: { x: B.x + B.face * 1.6, y: floor }, far: Math.hypot(P.x - B.x, P.y - floor), big: B.mode !== 'beat' });
    // he is on a bench, and they can come at it: it takes the beat for him, and goes
    const on = P.grounded && P.ride && benches.find(m => m === P.ride || (P.ride.ghost && P.ride.cx === m.cx)); B.safe = false;
    if (on && P.y > floor + 1 && (B.four.some(a => a.struck && a.back < 0.5 && Math.abs(a.wx - on.cx) < H.bench) || Math.abs(B.x - on.cx) < H.bench)){ on.gone = true; LEVEL.moverGhosts = null; B.safe = true; events.push({ type: 'miniBench', at: { x: on.cx, y: floor + 1.6 } }); if (B.D) B.D.crash(on, at); }
  }
  // what comes down now, and where: [from, to, over the floor to]
  B.blows = () => [...B.four.filter(a => a.struck && a.back < 0.5).map(a => ({ x: a.wx, face: a.face, r: H.blow })), { x: B.x, face: B.face, r: H.staff }];
  function falls(P){ if (B.hurt || B.safe || P.y > floor + H.over || isRollInv(P)) return; const on = P.grounded && P.y > floor + 1.5; if (on) return;   // (a bench none of them was near)
    const under = B.blows().filter(b => { const d = (P.x - b.x) * b.face; return d >= b.r[0] - 0.3 && d <= b.r[1] + 0.3; }); if (!under.length) return; B.hurt = true;
    const met = P.blocking && under.find(b => P.face === (Math.sign(b.x - P.x) || -b.face)); if (met){ P.vx = met.face * 8; return { block: true }; }   // (two at once, from either side: he is behind his blade for both)
    hurt(P, 1, under[0].x, WHAT); }

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - B.x) > 46 || Math.abs(P.y - floor) > 30; if (B.D) B.D.show(!far); if (far && B.st !== 'fight') return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; }
    B.clock = (B.clock || 0) + dt; B.mt += dt; B.tt += dt; B.flash = Math.max(0, B.flash - dt); B.ringing = Math.max(0, B.ringing - dt); if (B.live > 0) B.live -= dt; rig.glow = Math.max(0, rig.glow - dt * 2.4);
    const inHall = B.near(P) && P.y < landY - 0.4 && P.x > x0 - 0.3, dx = P.x - B.x, k = p2();
    if (B.st === 'fight'){ B.away = B.near(P) && P.hp > 0 ? 0 : B.away + dt; if (B.away > 1.2){ B.reset(); return; } }
    // his own time, and the Toll's: when the next stroke is. A new one, once the last has gone
    let next; if (!RULE.fallen && RULE.toll != null){ if (RULE.strokes !== B.stroke){ B.stroke = RULE.strokes; B.took = false; } next = RULE.toll; } else { B.own -= dt; if (B.own <= 0){ B.own += H.every; B.took = false; } next = B.own; }
    if (B.st === 'asleep' || B.st === 'fight'){
      if (B.st === 'asleep' && inHall && P.hp > 0 && Math.abs(dx) < H.sees) wake(P, events);
      B.hits = B.hits.filter(t => B.clock - t < H.within);
      if (B.mode === 'walk'){
        // where he goes: up and down the hall, or to whoever has come in
        const foe = B.st === 'fight' && inHall, goal = foe ? P.x : B.goal || (B.goal = wx(52)); if (!foe && Math.abs(goal - B.x) < 0.6) B.goal = goal > B.cx ? wx(30) : wx(56);
        const d = goal - B.x, want = Math.sign(d) || B.face; B.behind = want !== B.face ? B.behind + dt : 0; if (B.behind > (k ? 0.2 : 0.35)){ B.face = want; B.behind = 0; }
        const stop = foe ? H.near : 0.3; rig.pace = H.pace[k]; play(Math.abs(d) > stop && want === B.face && mid(B.x + B.face * 0.05) !== mid(B.x - B.face * 0.05) || Math.abs(d) > stop && Math.abs(d) < 7 && want === B.face ? 'walk' : 'stand');
        if (B.st === 'fight' && B.hits.length >= H.shut){ B.hits = []; go('shut'); }
        else if (B.st === 'fight' && !B.turned && B.hp <= H.hp * H.half){ B.turned = true; B.phase = 2; go('sing'); }
        else if (!k){ if (!B.took && next <= BEAT / H.rate){ B.took = true; B.seq = (B.seq + 1) % 3; if (B.seq){ go('beat'); rig.rate = H.rate; } } }
        else { B.rest -= dt; if (B.rest <= 0){ const S = H.hold[B.idx % H.hold.length]; if (B.seq < 3){ B.holdFor = S[B.seq++]; go('hold'); } else { B.seq = 0; B.idx++; if (B.idx % 2 === 0) go('sing'); else B.rest = H.rest; } } } }
      else {
        // the staff up for as long as he likes: the rig's own hold is a second and six tenths of it
        if (B.mode === 'hold') rig.rate = rig.t < RAISE.hold ? 1.1 : rig.t < DOWN.hold ? (DOWN.hold - RAISE.hold) / B.holdFor : 1.7;
        if (rig.done){ if (B.mode === 'sing' && B.turned){ B.rest = H.rest * 0.7; B.way = -B.way; for (const a of B.four){ a.u = 0.5 - a.u; a.o = -a.o; } B.turn = 0.5 - B.turn; } if (B.mode === 'hold') B.rest = B.seq < 3 ? 0.12 : H.rest; go('walk', 'stand'); } } }
    else if (B.st === 'die'){ if (!B.told && rig.t > 7.7 && B.four.every(a => a.stone)){ B.told = true; B.st = 'dead'; B.tact = 'end'; events.push({ type: 'miniDead', mini: B, at: { x: B.x, y: floor + 1 } }); } }

    // ---- moved, a sixtieth at a time
    B.acc = Math.min(0.1, B.acc + dt); while (B.acc >= RATE){ B.acc -= RATE; const was = rig.x;
      if (!(B.st === 'dead' && B.quiet > 30)) rig.step(RATE, (e, a) => said(e, a, fx, events, P)); B.quiet = B.st === 'dead' ? (B.quiet || 0) + 1 : 0;
      B.s += Math.max(-RATE / H.turn * 2, Math.min(RATE / H.turn * 2, B.face - B.s)); B.x = Math.max(x0 + 1.6, Math.min(x1 - 1.6, B.x + (Math.abs(B.s - B.face) > 0.01 ? 0 : B.face) * (rig.x - was) / 16)); four(RATE, fx, events, P); }
    if (B.live > 0){ const r = falls(P); if (r && r.block) events.push({ type: 'block', at: { x: P.x + P.face * 0.5, y: P.y + 1.3 }, mine: true, shot: true }); }
    if (B.D) B.D.draw(dt, P);
  };
  function four(dt, fx, events, P){
    const k = p2(), sing = B.mode === 'sing' && rig.t < DOWN.sing, walk = B.tact === 'walk';
    if (B.tact === 'down' && B.tt > 0.5) B.tact = 'walk';
    if (walk){ const want = sing ? H.close : H.ring[k]; B.R += Math.max(-H.hurry * 0.8 * dt, Math.min(2.4 * dt, want - B.R)); B.rc += Math.max(-3.4 * dt, Math.min(3.4 * dt, mid(B.x) - B.rc)); B.turn += (sing ? 1.4 : 1) * H.round[k] * dt / (4 * B.R); }
    for (const a of B.four){ const x = a.wx;
      if (B.tact === 'end'){ // no beat came: each goes to where it will be, lifts its hammer, and is stone
        const to = stands[a.n], d = to - a.wx; a.back = Math.max(0, a.back - dt * 2); a.knelt = false; if (!a.stone){ if (Math.abs(d) > 0.05 && rig.t > 0.9 + a.n * 0.15){ a.wx += Math.sign(d) * Math.min(Math.abs(d), H.hurry * dt); a.face = Math.sign(d); } else if (Math.abs(d) <= 0.05){ a.wx = to; a.face = 1; a.still = Math.min(1, a.still + dt * 1.1); }
          if (rig.t > 6.2 + a.n * 0.22 && a.still >= 1){ a.stone = true; a.shake = 0; events.push({ type: 'miniStone', at: { x: a.wx, y: floor + 2 } }); fx && fx.dust({ x: a.wx, y: floor }, 8, 1.8); } } }
      else { const goal = B.turn + a.o; if (walk && !a.knelt){ const d = goal - a.u; a.u += Math.min(d, dt * 2.2 * H.round[k] / (4 * B.R)); } const w = at(a.u); if (walk && !a.knelt){ a.wx += Math.max(-H.hurry * dt, Math.min(H.hurry * dt, w.x - a.wx)); a.back = w.back; const went = (a.wx - x) / dt; if (Math.abs(went) > 0.6) a.face = Math.sign(went); } }   // (each faces the way it is walking, whatever the round is doing)
      a.s += Math.max(-dt * 9, Math.min(dt * 9, a.face - a.s)); const up = B.tact === 'up', dn = B.tact === 'down' && a.struck;
      a.lift = a.knelt || B.tact === 'end' ? Math.max(0, a.lift - dt * 6) : up ? Math.min(1, a.lift + dt * 4.2) : dn ? 0.3 : Math.max(0, a.lift - dt * 3); a.down = dn ? Math.min(1, a.down + dt * 22) : Math.max(0, a.down - dt * 3.4); a.knee = a.knelt ? Math.min(1, a.knee + dt * 9) : Math.max(0, a.knee - dt * 5); a.shake = up && a.lift > 0.95 ? 0.7 : 0;
      const v = (a.wx - x) / dt * 16 * (a.face || 1); a.v = v; if (!a.stone || !a.set){ a.step(dt, Math.abs(v) > 1 ? v : 0); a.set = a.stone; } }
  }
  function said(e, at, fx, events, P){
    const heard = Math.abs(P.x - B.x) < 24 && Math.abs(P.y - floor) < 14, w = at && at.x != null && at !== rig ? world(at.x, at.y) : { x: B.x, y: floor };
    if (B.st === 'die' || B.st === 'dead'){ if (e === 'raise') events.push({ type: 'miniRaise', at: { x: B.x, y: floor + 5 }, near: true }); else if (e === 'thud') events.push({ type: 'bossSlam', soft: true, at: { x: B.x, y: floor } }); else if (e === 'smoke' && B.D) B.D.smoke(w); else if (e === 'chips' && fx) fx.burst({ x: B.x, y: floor + 3 }, 14, 0xe4a672); return; }
    if (e === 'raise') raise(events); else if (e === 'beat'){ if (B.tact !== 'up') raise(events); beat(P, events); }
    else if (e === 'sing') events.push({ type: 'miniSing', at: { x: B.x, y: floor + 5 } });
    else if (e === 'shut'){ const d = P.x - B.x; events.push({ type: 'miniShut', at: { x: B.x, y: floor + 1.4 } }); fx && fx.dust({ x: B.x, y: floor }, 16, 3); if (Math.abs(d) < H.bell && P.y < floor + 4 && !isRollInv(P)){ P.vx = (Math.sign(d) || 1) * H.shove; P.vy = Math.max(P.vy, 5); P.grounded = false; } }
    else if (e === 'open') events.push({ type: 'miniTell', at: { x: B.x, y: floor + 2 } });
    else if (e === 'tink' && heard) events.push({ type: 'miniTink', at: w, d: Math.abs(P.x - B.x) });
    else if (e === 'chips' && fx) fx.burst({ x: B.x, y: floor + 3 }, 8, 0xe4a672);
    else if (e === 'smoke' && B.D) B.D.smoke(w);
  }
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
