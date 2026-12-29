// The Shift-boss (phase 21, build 144; docs/phase21-sheet.md 7): the Workings' miniboss. Thirty-one went down on the night
// shift. He calls them up at the end of every shift, and they do not come, and he sends the carts down for them all the same.
// He has called for so long that he is what he called with: his chest is a bellows and his head is the guild's horn.
//   One idea: the cart goes where the points send it, and he never minds them. In it nothing tells on him; it rings. Down the
//   line it comes, from wall to wall, and it runs down whoever is on it: roll by its nose.
//   Two things in the yard to use, a lever each. The points at the east put him up the spur, and into the buffers. They throw
//   him out of the cart, and he has no breath: strike him then, and while he puts it back on the line. Behind him they fall back.
//   When his watch comes to twelve he calls, and whoever is in front of him goes backward. On the upper line he reaches up for you.
//   At half his bellows bursts and his signal goes up. From then he throws points himself as he comes to them, never looking
//   which way they lay: his arm drops and its lamp goes green before he sets off, when he means to. So they must lie the other way.
//   And his shout has shaken the pin out of the second lever: the length of line over the pit. In it the cart is stuck for good,
//   level with the floor, and he comes on with the shovel, on foot: down, and up with what it dug.
//   His end: he calls the shift over. And down the way they went, one after another, thirty-one lamps.
// He is moved by shiftboss-rig.js; what he and the yard look like is shiftboss-draw.js; the room, regions/shuntingyard.js.
import { LEVEL } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsBox } from './hits.js';
import { ShiftbossRig } from './shiftboss-rig.js';
import { YARD, LINE } from './regions/shuntingyard.js';
// pixels and seconds. home: where he waits, and where the empty cart does. run: how fast he comes, and from half; get: how soon he is
// at that. ends: how far the cart goes, west and east. winded: how long he has no breath (at the buffers, and from half; in the pit; on foot);
// took: how much he takes of it before he gets up. rest: between one thing and the next. call: how far in front of him it is felt
export const BOSS = { hp: 38, half: 0.5, home: [-130, 0], run: [170, 196], get: 330, brake: 560, ends: [LINE.w0 + 66, LINE.w1 - 66], winded: [3.4, 2.9, 2.4, 1.5], took: 7, rest: [0.6, 0.45], call: 215, plod: 50, reach: 62, leave: 1.6, wait: 7 };
export const SPUR = 64, RAMP = 44, BANK = 12, STOP = 240, LEV = [-20, -150], NOSE = 62, PIT = LINE.pit, DEEP = LINE.deep, UP = LINE.up, REST = [128, BANK, 0], BACK = [74, 1, 0.13], WRECK = [254, 52, -1.72];   // SPUR: the hinge of the points; BANK: how high the spur is; STOP: its buffers; NOSE: from the middle of the cart to the front of it; REST: where he puts it back
const H = BOSS, RATE = 1 / 60, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, to = (v, w, d) => v < w ? Math.min(w, v + d) : Math.max(w, v - d);
const RUN = 'Run down by his cart', CALL = 'Called down', JAB = 'Reached through the rails', SLAM = 'Under his shovel', DUG = 'Struck with what he dug', UNDER = 'Under the cart';
const ARM = [1, 0, 1, 1, 0, 0, 1];                                          // from half: whether he means to throw them, one ride after another

export function makeShiftboss(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'shiftboss'); if (!room) return null;
  const cx = room.x0 + YARD.mid / 2, floor = room.y0 + YARD.low / 2, mid = (PIT[0] + PIT[1]) / 2;
  // the length of line over the pit: a floor, until it is let down; and a floor again when the cart is in it
  LEVEL.movers = (LEVEL.movers || []).filter(m => m.kind !== 'free'); LEVEL.moverGhosts = null;
  const deck = { kind: 'free', fx: cx + mid / 16, fy: floor, cx: 0, cy: 0, r: 0, ax: 0, ay: 0, period: 1, ph: 0, dir: 1, w: (PIT[1] - PIT[0]) / 16, x: cx + mid / 16, y: floor, px: cx + mid / 16, py: floor, at: -1 }; LEVEL.movers.push(deck);
  const B = { id: 'shiftboss', name: 'The Shift-boss', room, cx, x: cx, floor, deck, midX: cx, midY: floor + 5, alone: true, dead: ['The shift is over', 'They have answered him, all thirty-one. The far door of the yard is open.'], get stageY(){ return floor; } };
  let E = []; const at = (x, y) => ({ x: cx + x / 16, y: floor + y / 16 }), say = (type, more = {}) => { const e = { type, ...more }; E.push(e); if (B.D) B.D.hear(type, e); }, X = P => (P.x - cx) * 16, Y = P => (P.y - floor) * 16, two = () => B.phase === 2 ? 1 : 0;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 - 0.2 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1;
  B.framed = P => B.near(P);
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  const inYard = P => B.near(P) && X(P) > LINE.w0 - 2 && X(P) < LINE.w1 + 2, high = P => Y(P) > UP - 8 && X(P) > LINE.w0 - 12 && X(P) < LINE.upTo + 8;
  const go = (m, move = m, t = 0) => { B.mode = m; B.t = 0; const r = B.rig; r.walk = 0; if (move){ r.play(move); if (t) r.t = t; } };
  const inCart = () => !B.foot && !['thrown', 'winded', 'struck', 'back'].includes(B.mode) && !r0().cart.off, r0 = () => B.rig;
  const open = () => B.foot ? B.mode !== 'thrown' : B.mode === 'winded' || B.mode === 'struck' || B.mode === 'back' && B.rig.t < 2.7;
  // ---- the line under a wheel at x, and the two lengths of it that move
  const track = x => B.on && x > SPUR ? BANK * clamp((x - SPUR) / RAMP) : 0;
  function set(i, v, who = ''){ if (B.want[i] === v) return; B.want[i] = v; say('miniPoints', { at: at(LEV[i], 34), i, v, who, fell: who === 'back' }); }
  function lever(i){
    if (B.lag[i] > 0) return true; B.lag[i] = 0.4; const c = B.rig.cart;
    if ((i && (B.pinned || B.sunk)) || (!i && !c.off && c.x > SPUR - 66)){ say('miniStuck', { at: at(LEV[i], 40), i }); return true; }   // the pin is in it; or there is a cart on the length it moves
    set(i, B.want[i] ? 0 : 1, 'you'); return true; }

  // ---- blows. A lever; him, when he is out of the cart; and in it, the cart
  B.tells = () => ({ line: open() });   // (hits.js: what is seen to be open)
  function body(P, x0, x1, dmg, events){
    const y0 = Y(P) - 10, y1 = Y(P) + 58, r = B.rig, c = r.cart; let any = false; for (const i of [0, 1]) if (LEV[i] + 11 > x0 && LEV[i] - 11 < x1 && y0 < 50 && y1 > 0) any = lever(i) || any;
    if (B.st === 'dead' || B.st === 'die') return any;
    if (B.foot || ['winded', 'struck', 'back', 'thrown'].includes(B.mode)){ const w = r.wx, f = r.f, a = Math.min(w - 24 * f, w + 44 * f), b = Math.max(w - 24 * f, w + 44 * f), top = r.base + (B.mode === 'winded' || B.mode === 'struck' ? 74 : 104); if (open() && hitsBox(B, P, x0, x1, b > x0 && a < x1 && y0 < top && y1 > r.base)){ took(dmg, events); return true; } if (r.C.seat < 0.5) return any; }
    if (!c.off && hitsBox(B, P, x0, x1, c.x + 58 > x0 && c.x - 58 < x1 && y0 < c.y + 150 && y1 > c.y, B.cart && [...B.cart, ...B.skin])){ say('miniIron', { at: at(clamp(X(P) + 20 * (P.face || 1), c.x - 50, c.x + 50), 38 + c.y) }); r.jump(50); if (B.st === 'fight' && B.mode === 'rest' && r.move !== 'thud') r.play('thud'); if (B.st === 'asleep') notice(); return true; }
    return any; }
  function took(dmg, events){
    const r = B.rig, h = r.chest; B.hp -= dmg; B.took += dmg; B.flash = 0.11; const p = at(h.x, h.y); events.push({ type: 'hit', at: p, heavy: dmg >= 2 }); say('miniWheeze', { at: p }); r.stir(9);
    if (B.phase === 1 && B.hp <= H.hp * H.half){ B.halved = true; B.hp = Math.max(B.hp, H.hp * H.half - 3); }     // (no more than that before he has turned)
    if (B.hp <= 0){ B.hp = 0; die(events); return; }
    if (B.mode === 'winded') go('struck'); else if (B.foot && B.took >= H.took && B.mode !== 'thrown'){ B.took = 0; B.lost = H.winded[3]; go('winded'); say('miniCough', { at: p }); } }
  function die(events){ const r = B.rig; B.st = 'die'; B.waves = 0; r.clear = false; go('struck'); events.push({ type: 'miniDie', mini: B, at: at(r.wx, r.base + 50) }); }
  B.strike = (P, reach, dmg, events) => { if (!B.near(P)) return false; E = events; const x = X(P), f = P.face || 1; return body(P, f > 0 ? x - 8 : x - reach * 16 - 4, f > 0 ? x + reach * 16 + 4 : x + 8, dmg, events); };
  B.slam = (P, radius, dmg, events) => { if (!B.near(P)) return false; E = events; const x = X(P); return body(P, x - radius * 16, x + radius * 16, dmg, events); };

  // ---- what his moves say
  function said(e, o){
    const r = B.rig, m = r.mouth, c = r.cart, here = at(r.wx, r.base + 60), f = r.f, P = B.P;
    if (e === 'call'){ say('miniRollcall', { at: at(m.x, m.y) }); if (B.D) B.D.wave(1); if (B.empty && B.empty.st === 'wait'){ B.empty.st = 'run'; B.empty.v = 40; } }
    else if (e === 'flick') say('miniTag', { at: here, n: 3 }); else if (e === 'joint'){ if (B.st !== 'asleep' || Math.abs(c.v) > 5) say('miniJoint', { at: at(c.x, 2) }); }
    else if (e === 'seen'){ say('miniSeen', { at: at(r.eyeAt.x, r.eyeAt.y) }); const first = !(G.minimet && G.minimet.shiftboss); say('miniWake', { mini: B, first }); }
    else if (e === 'tick') say('miniTick', { at: at(r.eyeAt.x, r.eyeAt.y) });
    else if (e === 'shout'){ say('miniShout', { at: at(m.x, m.y) }); if (B.D) B.D.wave(3); const d = (X(P) - r.wx) * f; if (B.st === 'fight' && P.hp > 0 && d > -6 && d < H.call && Y(P) < 90 && Y(P) > -30 && hurt(P, 1, cx + (r.wx - 20 * f) / 16, CALL)){ P.vx = f * 13; P.vy = 5; P.hurtT = 0.5; } }
    else if (e === 'cough') say('miniCough', { at: at(m.x, m.y) }); else if (e === 'whoosh') say('miniWhoosh', { at: here });
    else if (e === 'jab'){ const b = r.bladeAt; say('miniJab', { at: at(b.x, UP) }); if (P.hp > 0 && Math.abs(X(P) - b.x) < 19 && Y(P) > UP - 10 && Y(P) < UP + 34) hurt(P, 1, cx + (b.x - Math.sign(X(P) - b.x || 1) * 4) / 16, JAB); }
    else if (e === 'buffers') say('miniBuffers', { at: at(c.x + NOSE * f, 30 + c.y) }); else if (e === 'land') say('miniLand', { at: at(r.wx + 14 * f, r.base) });
    else if (e === 'heave' || e === 'creak') say('miniHeave', { at: here }); else if (e === 'board') say('miniClank', { at: at(c.x, 20) });
    else if (e === 'slam'){ const b = r.wx + 60 * f; say('miniPaw', { at: at(b, 0), n: 2 }); scoop(18, 82, 34, 2, SLAM); } else if (e === 'scoop'){ say('miniDug', { at: at(r.wx + 60 * f, 20), f }); scoop(6, 100, 88, 1, DUG); }
    else if (e === 'burst'){ say('miniRoar', { at: at(m.x, m.y) }); say('miniTear', { at: at(r.chest.x, r.chest.y) }); if (B.D) B.D.wave(5); B.pinned = false; say('miniPin', { at: at(LEV[1], 30) }); if (inYard(P) && P.hp > 0 && P.roll <= 0 && Y(P) < UP - 10){ P.vx = (Math.sign(X(P) - r.wx) || f) * 12; P.vy = 5; P.grounded = false; P.hurtT = 0.5; } }   // it puts him back. It does not hurt
    else if (e === 'mast' || e === 'clack') say('miniArm', { at: at(r.sigAt.x, r.sigAt.y) });
    else if (e === 'lever'){ if (B.st === 'fight' && B.meant){ B.meant = 0; const i = f > 0 ? 0 : 1; set(i, B.want[i] ? 0 : 1, 'him'); r.clear = false; } }
    else if (e === 'twelve') say('miniTick', { at: here }); else if (e === 'over'){ say('miniOverdone', { at: at(m.x, m.y) }); B.waves = 3; B.wave = 0; }
    else if (e === 'tag'){ B.lights = Math.max(B.lights, o.i + 1); say('miniTag', { at: at(o.at.x, o.at.y), n: o.i }); }
    else if (e === 'hatoff') say('miniHat', { at: at(r.hatAt.x, r.hatAt.y) });
    else if (e === 'shut'){ if (B.st === 'die'){ B.st = 'dead'; say('miniDead', { mini: B, at: at(clamp(r.wx, -300, 250), 4) }); } } }
  function scoop(a, b, top, n, why){ const P = B.P, r = B.rig, d = (X(P) - r.wx) * r.f; if (B.st === 'fight' && P.hp > 0 && d > a - 5 && d < b + 5 && Y(P) < r.base + top && Y(P) > -20) hurt(P, n, cx + (r.wx) / 16, why); }

  // ---- what he does
  function notice(){ if (B.mode === 'roll') go('heard'); }
  function rest(t = H.rest[two()]){ B.wait = t; go('rest', B.foot ? 'plod' : 'ride'); }
  function choose(P){
    const r = B.rig, f = r.f, d = (X(P) - r.wx) * f; if (B.halved && B.phase === 1){ go('half'); return; }
    if (high(P) && B.jabs < 2){ go('under', 'ride'); return; } B.jabs = 0;
    if (!B.called && inYard(P) && d > 20 && d < H.call + 20 && Y(P) < 90){ B.called = 1; go('call'); return; } B.called = 0;
    // down the line. From half his arm says first whether he means to throw what he will come to
    B.dir = f; B.meant = 0; B.said = 0; const i = f > 0 ? 0 : 1, clearance = (LEV[i] - r.cart.x) * f; if (two()){ B.meant = ARM[B.rides++ % ARM.length] && clearance > 220 && !(i && B.sunk) ? 1 : 0; r.clear = !!B.meant; say('miniArm', { at: at(r.sigAt.x, r.sigAt.y), g: B.meant }); B.wait = 0.75; } else B.wait = 0; go('ride'); }
  function think(P){
    const r = B.rig, c = r.cart, m = B.mode; B.t += RATE; if (B.st === 'dead') return;
    if (B.st === 'die') return ending();
    if (B.st === 'asleep') return idle(P);
    if (m === 'rest'){ if (r.move === 'thud' && r.done) r.play('ride'); if ((B.wait -= RATE) <= 0 && r.turnT >= 1) (B.foot ? walk : choose)(P); return; }
    if (m === 'half'){ if (r.done){ B.phase = 2; B.halved = true; B.called = 1; r.clear = false; rest(0.3); } return; }
    if (m === 'call'){ if (r.done) rest(); return; }
    if (m === 'under'){ // under him, on the upper line
      const x = clamp(X(P) - 24 * r.f, H.ends[0], 180), d = x - c.x; if (Math.abs(d) < 5 || B.t > 4.5){ c.v = 0; if (!high(P)){ rest(0.2); return; } B.jabs++; go('jab'); } else c.v = to(c.v, Math.sign(d) * Math.min(150, 30 + Math.abs(d) * 3), H.get * RATE * 2); if (!high(P) && B.t > 0.6){ c.v = to(c.v, 0, 20); if (Math.abs(c.v) < 5){ c.v = 0; rest(0.2); } } return; }
    if (m === 'jab'){ if (r.done) rest(); return; }
    if (m === 'ride') return ride();
    if (m === 'thrown'){ if (r.done || r.t > 1.68){ B.took = 0; B.lost = H.winded[B.foot ? 2 : two()]; go('winded'); } return; }
    if (m === 'winded' || m === 'struck'){ B.lost -= RATE; if (m === 'struck' && r.done){ go('winded'); return; } if (B.lost <= 0 && B.mode === 'winded' || B.took >= H.took && (m === 'winded' || r.t > 0.35)){ B.took = 0; if (B.foot) rest(0.35); else go('back'); } return; }
    if (m === 'back'){ if (r.t > 0.62 && r.f > 0) r.turn(-1); if (r.t > 1.7 && !B.hove){ B.hove = 1; fly(REST, 13, 0.42, 0, 'back'); } if (r.done){ B.hove = 0; rest(0.25); } return; }
    if (B.foot) return onfoot(P); }
  function ride(){
    const r = B.rig, c = r.cart, d = B.dir, end = d > 0 ? H.ends[1] : H.ends[0], left = (end - c.x) * d; if (B.wait > 0){ B.wait -= RATE; return; }
    const i = d > 0 ? 0 : 1; if (B.meant && r.move === 'ride' && (LEV[i] - c.x) * d - 40 <= Math.abs(c.v) * 0.98) r.play('points'); if (r.move === 'points' && r.done) r.play('ride');
    if (left <= c.v * c.v / (2 * H.brake) + 2){ if (!B.said){ B.said = 1; say('miniSkid', { at: at(c.x, 0) }); } c.v = d * Math.max(14, Math.abs(c.v) - H.brake * RATE); } else c.v = to(c.v, d * H.run[two()], H.get * RATE);
    if (left <= 1){ c.x = end; c.v = 0; r.clear = false; r.turn(-d); rest(H.rest[two()] + 0.3); } }
  // the first time: he calls, and an empty cart goes down to them. Then he finds there is somebody there
  function idle(P){
    const r = B.rig; if (B.mode === 'heard'){ if (r.done){ B.st = 'fight'; B.away = 0; B.called = 1; rest(0.15); } return; }
    if (!inYard(P)) return; B.in += RATE; if (B.empty && B.empty.st === 'wait' && r.t > 1.6 && r.t < 9.6) r.t = 9.6;                 // (somebody has come: he does not keep them waiting for it)
    const ready = !B.empty || B.empty.st === 'done'; if (ready && r.t > 2.7 && (!high(P) || B.in > H.wait)) notice(); }
  function empty(){ const e = B.empty, r = e && e.rig; if (!e || e.st === 'wait') return; const c = r.cart; if (e.st === 'run'){ c.v = to(c.v, 190, 150 * RATE); c.x += c.v * RATE; c.spin -= c.v * RATE / 11; const a = track(c.x - 29), b = track(c.x + 29); c.y = (a + b) / 2; c.r = Math.atan2(b - a, 58); if (c.x > STOP - NOSE){ e.st = 'over'; e.t = 0; e.a = [c.x, c.y, c.r]; c.off = true; c.v = 0; say('miniBuffers', { at: at(STOP, 30) }); } }
    else if (e.st === 'over'){ e.t += RATE; const u = clamp(e.t / 1.05), k = u * u * (3 - 2 * u); c.x = lerp(e.a[0], WRECK[0], Math.min(1, u * 1.3)); c.y = lerp(e.a[1], WRECK[1], k) + Math.sin(u * Math.PI) * 20; c.r = lerp(e.a[2], WRECK[2], k); c.spin -= 9 * RATE; if (u >= 1){ e.st = 'done'; say('miniCrash', { at: at(c.x, 0) }); set(0, 0, 'back'); } }
    r.solveCart(r.C, RATE); }
  // on foot
  function walk(){ go('walk', 'plod'); B.wait = 0; }
  function onfoot(P){
    const r = B.rig, dx = X(P) - r.wx, s = Math.sign(dx) || 1; if (B.mode === 'shovel'){ if (r.done){ B.digs++; rest(0.12); } return; }
    if (B.mode !== 'walk') return; r.walk = 0; if (r.turnT < 1) return; if (s !== r.f && Math.abs(dx) > 14){ r.turn(s); return; }
    if (Math.abs(dx) < H.reach && Y(P) < 90){ go('shovel'); return; }
    if (Math.abs(dx) > 120 && Math.abs(dx) < H.call && B.t > 1.6 && B.digs !== B.rang && Y(P) < 90){ B.rang = B.digs; go('call'); return; }
    const x = r.foot.x + r.f * 12; if (x > LINE.w0 + 30 && x < LINE.w1 - 30) r.walk = r.f * H.plod; }
  // his last: back to the cart, wherever it lies, and into it
  function ending(){
    const r = B.rig, c = r.cart; if (B.mode === 'struck'){ if (r.done && !B.fly) go('home', 'plod'); }
    else if (B.mode === 'home'){ const d = c.x - r.foot.x; r.walk = 0; if (r.turnT < 1) return; if (Math.sign(d) !== r.f && Math.abs(d) > 20){ r.turn(Math.sign(d)); return; } if (Math.abs(d) < 84){ r.afoot = false; go('fall'); r.t = 0.9; } else { r.walk = r.f * 96; r.rate = 1.7; } }
    else if (B.waves > 0 && (B.wave -= RATE) <= 0){ B.wave = 1.25; B.waves--; if (B.D) B.D.wave(2); }
    if (B.mode === 'fall') r.rate = 1; }

  // ---- the cart, off the line
  function fly(b, h, T, k, why){ const c = B.rig.cart; B.fly = { t: 0, a: [c.x, c.y, c.r], b, h, T, k, why }; }
  function flight(){ const F = B.fly, c = B.rig.cart, r = B.rig; if (!F) return; F.t += RATE; const u = clamp(F.t / F.T), e = F.why === 'pit' ? u : 1 - (1 - u) ** 2, y = F.why === 'pit' ? u * u : u; c.x = lerp(F.a[0], F.b[0], e); c.y = lerp(F.a[1], F.b[1], y) + Math.sin(u * Math.PI) * F.h; c.r = lerp(F.a[2], F.b[2], u) + Math.sin(u * Math.PI) * F.k; c.spin += RATE * 9 * (1 - u); if (u < 1) return; B.fly = null; r.jump(150); r.stir(6, ['cart', 'chain']); say('miniCrash', { at: at(c.x, Math.max(c.y, -30)) }); if (F.why === 'back'){ c.off = false; c.v = 0; }
    if (F.why === 'pit'){ B.sunk = true; const P = B.P; if (P && X(P) > PIT[0] && X(P) < PIT[1] && Y(P) < -4){ P.y = floor + 0.02; P.vy = 0; hurt(P, 1, cx + mid / 16, UNDER); } } }
  function line(){
    const r = B.rig, c = r.cart; for (const i of [0, 1]){ B.lag[i] = Math.max(0, B.lag[i] - RATE); B.at[i] = to(B.at[i], B.want[i], RATE * 7); }
    const by = B.empty && B.empty.st === 'run' ? B.empty.rig.cart : c; if (by.x < SPUR - 34) B.on = B.at[0] > 0.5;
    deck.fy = B.sunk || B.at[1] < 0.35 ? floor : -99; if (c.off || B.st !== 'fight') return;
    if (B.up && c.x < SPUR - 40){ B.up = 0; set(0, 0, 'back'); }                                       // he has come back over them: they fall back
    if (B.on && c.x > STOP - 64){ c.off = true; c.v = 0; r.foot.x = STOP - 56; B.up = 1; r.clear = false; fly(BACK, 26, 0.8, -0.34, 'buffers'); go('thrown'); return; }
    if (B.at[1] > 0.5 && c.x < PIT[1] - 14 && c.x > PIT[0] - 14){ c.off = true; r.foot.x = r.f > 0 ? PIT[1] + 34 : PIT[0] - 28; c.v = 0; B.foot = true; r.afoot = true; r.clear = false; B.dropped = 1; fly([mid, DEEP, -0.03 * r.f], 6, 0.42, 0.42 * -r.f, 'pit'); go('thrown'); } }
  // its nose. Once that has gone by him he is beside it, and it does nothing to him
  function runs(P){ const c = B.rig.cart; if (c.off || B.st !== 'fight' || Math.abs(c.v) < 30 || P.hp <= 0) return; const d = (X(P) - c.x) * Math.sign(c.v); if ((d > NOSE - 14 || B.t < 0.5 && B.mode === 'ride' && !B.by && d > 12) && d < NOSE + 7 && Y(P) < 46 && Y(P) > -26) hurt(P, 1 + two(), cx + c.x / 16, RUN); }

  B.reset = () => { const gone = !!(G.mini && G.mini.shiftboss), met = !!(G.minimet && G.minimet.shiftboss), r = new ShiftbossRig(); r.track = track; r.ground = () => 0;
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'roll', t: 0, rig: r, wait: 0, took: 0, lost: 0, called: 0, jabs: 0, rides: 0, dir: 1, meant: 0, said: 0, foot: false, sunk: false, pinned: true, up: 0, hove: 0, digs: 0, rang: 0, in: 0, on: false, want: [0, 0], at: [0, 0], lag: [0, 0], fly: null, lights: 0, waves: 0, wave: 0, flash: 0, away: 0, acc: 0, P: null, empty: null });
    r.ground = x => B.up && !B.foot && x > SPUR + RAMP && x < STOP + 8 ? BANK : 0; const c = r.cart; c.x = H.home[0]; const w = new ShiftbossRig(); w.track = track; B.empty = { st: met || gone ? 'done' : 'wait', rig: w }; if (met || gone){ Object.assign(w.cart, { x: WRECK[0], y: WRECK[1], r: WRECK[2], off: true }); } else { w.cart.x = H.home[1]; B.want[0] = B.at[0] = 1; B.on = true; } for (let k = 0; k < 40; k++) w.solveCart(w.C, RATE);
    if (gone){ Object.assign(B, { mode: 'fall', foot: true, sunk: true, pinned: false, phase: 2, lights: 31, want: [0, 1], at: [0, 1] }); Object.assign(c, { x: mid, y: DEEP, r: -0.03, off: true }); r.burst = r.crack = true; r.foot.x = PIT[0] - 28; r.play('fall'); r.t = 20.9; r.mix = 1; r.answer = -1; for (let k = 0; k < 90; k++) r.step(RATE); }
    else { r.play('roll'); r.mix = 1; r.t = met ? 5 : 9.6; r.C.gait = 0; r.step(RATE); r.settle(); } deck.fy = floor; };

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 40 || Math.abs(P.y - floor - 6) > 20, ear = !far || Math.abs(P.x - cx) < 100 && Math.abs(P.y - floor - 6) < 16; if (B.D) B.D.show(!far); E = events; B.P = P;   // ear: the long level, where he is heard
    if (!ear && !B.active()) return; if (dt <= 0){ if (B.D && !far) B.D.draw(0, P); return; }
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !B.near(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } } else if (B.st === 'asleep' && B.in && !B.near(P)){ B.away += dt; if (B.away > H.leave){ B.reset(); return; } } else B.away = 0;
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; think(P); empty(); flight(); line(); B.rig.step(RATE, said); if (B.dropped && r0().move === 'thrown') B.dropped = 0; runs(P); }
    const r = B.rig; B.x = cx + r.wx / 16;
    B.look = to(B.look || 0, B.st === 'die' && B.mode === 'fall' && r.t > 11 && r.t < 16.2 ? 1 : 0, dt * 0.9);                     // (they answer: he is shown the way down, and then him again)
    { const w = B.empty && ['run', 'over'].includes(B.empty.st) ? B.empty.rig.cart : null; B.eye = to(B.eye || 0, w ? 1 : 0, dt * (w ? 2 : 0.7)); if (w) B.eyeX = cx + w.x / 16; }   // (the empty cart: he is shown where it goes)
    { const x = X(P), u = clamp((Y(P) - 80) / 56), k = u * u * (3 - 2 * u), low = clamp(-Y(P) / 56); B.midX = clamp(P.x + clamp((B.x - P.x) * 0.45, -6.4, 6.4), room.x0 + 6, room.x1 - 5); B.midY = floor + 4.9 + 1.5 * k - 2.2 * low; if (B.look > 0){ const v = B.look * B.look * (3 - 2 * B.look); B.midX = lerp(B.midX, cx + 132 / 16, v); B.midY = lerp(B.midY, floor + 4.9, v); } if (B.eye > 0) B.midX = lerp(B.midX, clamp((P.x + B.eyeX) / 2, P.x - 8, P.x + 8), B.eye); if (x < LINE.w0 - 16 && Y(P) < 120) B.midY = Math.min(B.midY, P.y + 3.6); }
    if (B.D && !far) B.D.draw(dt, P);
  };
  B.go = go; B.lever = lever; B.set = set; B.open = open; B.rest = rest; B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
