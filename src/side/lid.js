// The Lid (phase 21, build 143; docs/phase21-sheet.md 9): the Flooded Levels' miniboss. The deep always had a lid, and this is
// it: a soft thing as wide as its water, that lies on it so that what is under stays under. The guild cut through it, and hung
// an iron door over the hole, and it grew round the iron and wears it.
//   One idea: anything may go down through it, and nothing comes up. He comes in from under. Where it lies he is held under,
//   and if he keeps at it, it takes hold of him and puts him back on the bottom.
//   Its rings are its warning: they light all over it, and run down the one arm that is about to come. When it has reached for
//   him and had nothing it rests, draws its arms aside, and the bud under it opens. That is the one place a blow tells.
//   One thing in the room: the guild's lamps, on the bottom. Struck, one flares, and it draws its skin back from the light on
//   that side: the way up; and when it has done being afraid it is tired, and open.
//   At half its chains burst, it lets go of the water, and sinks. Now the water is its, and the ledges are where he is safe
//   from everything but its hands: they come up after him, and lie on the rock where they struck. Then it goes up to lie on the
//   water again, with its bud open; and sinks again. A lamp's light drives it up sooner.
//   Its end: it lets go what it kept. The shift's five lamps go up and light the dome. It looks at them, and pulls its iron shut.
// It is moved by lid-rig.js; what it and the dome look like is lid-draw.js; the room is regions/dome.js.
import { T, LEVEL, RULE } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsBox } from './hits.js';
import { LidRig, POSES } from './lid-rig.js';
import { DOME } from './regions/dome.js';
// pixels and seconds. lamp: how long one flares; cool: until it can again. rest: between one thing it does and the next (and
// from half). open: how long its bud is (after reaching; after a lamp; from half). took: how much it takes in one opening
export const LID = { hp: 28, half: 0.5, lamp: 3.4, cool: 20, rest: [0.75, 0.6], open: [3.6, 2.6, 4.2], took: 7, tries: [2, 3], track: 0.62, lead: 7, grab: 21, slap: 20, cuts: 4, press: 0.35, sink: -66, leave: 1.6 };
const H = LID, RATE = 1 / 60, CAUGHT = 'Taken hold of', PUT = 'Put back under', SLAP = 'Under its hand', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const DEEP = (DOME.top - DOME.foot) * -8, BANK = DOME.half * 8, LEDGE = (DOME.ledge - DOME.top) * 8, LAMPY = DEEP + DOME.lampY;   // the bottom; how far out the ledges begin; how high they are; the lamps. 0 is the water's top

export function makeLid(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'lid'); if (!room) return null;
  const cx = room.x0 + DOME.mid * T, top = room.y0 + DOME.top * T, foot = room.y0 + DOME.foot * T;
  const B = { id: 'lid', name: 'The Lid', room, cx, x: cx, floor: foot, top, midX: cx, midY: foot + 5, alone: true, dead: ['The Lid is shut', 'It has let go of everything it took. The shift\'s lamps are alight.'], get stageY(){ return top - 1; } };
  let E = []; const say = (type, more = {}) => { const e = { type, ...more }; E.push(e); if (B.D) B.D.hear(type, e); }, at = (x, y) => ({ x: cx + x / 16, y: top + y / 16 }), two = () => B.phase === 2 ? 1 : 0, X = P => (P.x - cx) * 16, Y = P => (P.y - top) * 16;
  B.lamps = DOME.lamps.map((x, i) => ({ i, x, y: LAMPY + 1, flare: 0, cool: 0 }));
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1;
  const inside = B.inside = P => B.near(P) && P.y > foot - 0.4;              // up in the dome, and not in the flue
  B.framed = P => inside(P);
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  const go = (m, move = m, t = 0) => { B.mode = m; B.t = 0; if (move){ B.rig.play(move); B.rig.t = t; } B.rig.rate = m === 'reach' && two() ? 1.12 : m === 'take' ? 0.85 : 1; };
  const bare = () => { const r = B.rig; return (B.mode === 'open' || B.mode === 'struck' || B.mode === 'rise') && r.y > -16 && (B.mode !== 'rise' || r.t > 2.3); };
  const lying = () => !B.rig.sunk && B.rig.y > -14 && B.st !== 'dead' && B.st !== 'die';
  const clear = x => { const C = B.rig.C; return (x > 0 ? C.rollR : C.rollL) > 0.4 && Math.abs(x) > 52; };   // its skin is rolled back there

  // ---- blows. A lamp; its hands, when they are up on the rock; the bud; and the rest of it, that feels nothing
  function lamp(L){
    if (L.cool > 0) return false; L.flare = H.lamp; L.cool = H.cool; say('miniFlash', { at: at(L.x, L.y) }); if (B.st !== 'fight') return true; const r = B.rig, m = B.mode;
    if (!two()){ if (['lie', 'peek', 'reach', 'take', 'thud'].includes(m)){ B.held = 0; r.side = L.x > 40 ? 1 : L.x < -40 ? -1 : B.px < 0 ? -1 : 1; go('shy'); } }
    else if (m === 'hang' || (m === 'reach' && r.t < 0.8) || (m === 'grasp' && r.t < 0.7)) up(); return true; }
  const hand = () => two() && (B.mode === 'grasp' && B.rig.t > 1.05 && B.rig.t < 2.75 || B.mode === 'cut' && B.rig.t < 0.8) && B.cuts < H.cuts && B.rig.hands[B.hand];
  B.tells = () => { const h = hand(); return { ring: [bare() && at(B.rig.heartAt.x, B.rig.heartAt.y), h && at(h.x, h.y)] }; };   // (hits.js: what is seen to be open)
  function body(P, x0, x1, dmg, events){
    const y0 = Y(P) - 12, y1 = Y(P) + 60; let any = false; if (B.st === 'dead' || B.st === 'die') return false;
    for (const L of B.lamps) if (L.x + 7 > x0 && L.x - 7 < x1 && L.y + 12 > y0 && L.y - 10 < y1 && lamp(L)) any = true;
    if (B.st !== 'fight') return any; const r = B.rig;
    if (two() && (B.mode === 'grasp' && r.t > 1.05 && r.t < 2.75 || B.mode === 'cut' && r.t < 0.8)){ const q = r.hands[B.hand]; if (q && q.x + 17 > x0 && q.x - 17 < x1 && q.y + 16 > y0 && q.y - 16 < y1 && B.cuts < H.cuts){ B.cuts += dmg; took(dmg, q, events, 'cut'); return true; } }
    const h = r.heartAt; if (bare() && h.x + 15 > x0 && h.x - 15 < x1 && h.y + 9 > y0 && h.y - 13 < y1){ B.took += dmg; took(dmg, h, events, 'struck'); return true; }
    // its head, and its iron
    if (hitsBox(B, P, x0, x1, r.x + 40 > x0 && r.x - 40 < x1 && r.y + 34 > y0 && r.y - 28 < y1)){ say(Y(P) > r.y ? 'miniIron' : 'miniSoft', { at: at(clamp(X(P), r.x - 36, r.x + 36), Y(P) > r.y ? r.y + 14 : r.y - 24) }); return true; }
    return any; }
  function took(dmg, q, events, how){
    B.hp -= dmg; B.flash = 0.11; events.push({ type: 'hit', at: at(q.x, q.y), heavy: dmg >= 2 }); say('miniInk', { at: at(q.x, q.y) });
    if (B.hp <= 0){ B.hp = 0; die(events); return; }
    if (B.phase === 1 && B.hp <= H.hp * H.half){ B.phase = 2; B.tries = 0; go('letgo'); return; }
    if (how === 'cut' ? B.mode !== 'cut' : B.mode === 'open') go(how); }                              // (blow on blow: it is hurt, and no more held by it)
  function die(events){ B.st = 'die'; const r = B.rig, fell = r.sunk; r.sunk = false; r.aim = { 8: { x: r.x - 52, y: r.y, bow: 1.5, turn: -1.2 }, 9: { x: r.x + 52, y: r.y, bow: -1.5, turn: 1.2 } }; B.held = 0; go('fall'); r.deep = fell; events.push({ type: 'miniDie', mini: B, at: at(r.x, r.y) }); }
  B.strike = (P, reach, dmg, events) => { if (!inside(P)) return false; E = events; const x = X(P), f = P.face || 1; return body(P, f > 0 ? x - 8 : x - reach * 16 - 4, f > 0 ? x + reach * 16 + 4 : x + 8, dmg, events); };
  B.slam = (P, radius, dmg, events) => { if (!inside(P)) return false; E = events; const x = X(P); return body(P, x - radius * 16, x + radius * 16, dmg, events); };
  function wake(events){ const first = !(G.minimet && G.minimet.lid); B.st = 'fight'; B.away = 0; B.wait = first ? 0.8 : 1.2; B.mode = 'lie'; if (B.rig.move !== 'lie') B.rig.play('lie'); events.push({ type: 'miniWake', mini: B, first }); }

  // ---- what its moves say
  function said(e, o){
    const r = B.rig, I = r.I || { x: r.x, y: r.y }, h = r.heartAt, wet = I.y < -20;
    if (e === 'creak' || e === 'drip') say('miniCreak', { at: at(I.x, I.y), drip: e === 'drip' }); else if (e === 'clank') say('miniClank', { at: at(I.x, I.y), wet });
    else if (e === 'clang') say('miniIron', { at: at(I.x, I.y + 30), loud: 1 }); else if (e === 'send') say('miniSend', { at: at(h.x, h.y) });
    else if (e === 'snap') snap(); else if (e === 'grab') grab(); else if (e === 'flinch') say('miniFlinch', { at: at(r.side * 60, 0) }); else if (e === 'lap') say('miniLap', { at: at(r.side * 90, 0) });
    else if (e === 'chain'){ if (B.burst) return; B.burst = 1; say('miniUnchain', { at: at(I.x, 6) }); } else if (e === 'cry') say('miniCall', { at: at(I.x, I.y + 20) });
    else if (e === 'under' || e === 'surface') say('miniUnder', { at: at(I.x, 0), up: e === 'surface' }); else if (e === 'pulse') pulse(); else if (e === 'bubble') say('miniBubble', { at: at(r.aim[8 + B.hand].x * 0.84, -8) });
    else if (e === 'breach') say('miniBreach', { at: at(Math.sign(r.aim[8 + B.hand].x) * (BANK - 8), 0) }); else if (e === 'slap') slap();
    else if (e === 'letoff') say('miniLetoff', { at: at(o.x, o.y) }); else if (e === 'bob') say('miniBob', { at: at(o.x, o.y), n: B.bobs = (B.bobs || 0) + 1 }); else if (e === 'settle') say('miniSinks', { at: at(o.x, DEEP) }); else if (e === 'thump') say('miniThump', { at: at(r.x, DEEP) });
    if (e === 'clank' && r.move === 'fall' && r.t > 10 && B.st === 'die'){ B.st = 'dead'; B.t = 0; say('miniDead', { mini: B, at: at(B.px > 0 ? BANK + 30 : -BANK - 30, LEDGE) }); say('miniShiftUp', { at: at(0, 0) }); } }
  const hit = P => ({ x: X(P), y: Y(P) + (P.under ? 24 : 18) });
  // an arm comes to where it was sent. A roll goes by it
  function snap(){ const P = B.P, r = B.rig, q = hit(P); for (const k in r.aim){ const w = k >= 8 ? r.hands[k - 8] : r.arms[k].pts[7]; say('miniArrive', { at: at(w.x, w.y) }); if (P.hp > 0 && P.roll <= 0 && Math.hypot(q.x - w.x, (q.y - w.y) * 0.85) < H.grab && hurt(P, 1 + two(), cx + (w.x - Math.sign(q.x - w.x || 1) * 4) / 16, CAUGHT)) say('miniHeld', { at: at(w.x, w.y) }); } }
  // what comes up: it takes hold of it, and puts it back
  function grab(){ if (B.sunk){ B.sunk.st = 'held'; B.sunk.y0 = B.sunk.y; say('miniHeld', { at: at(B.sunk.x, B.sunk.y + 30) }); return; } if (B.st !== 'fight') return; const P = B.P, a = B.rig.aim[B.taker], q = hit(P); if (P.hp > 0 && P.roll <= 0 && P.swim && Math.abs(q.x - a.x) < 27 && q.y > -58 && hurt(P, 1, cx + a.x / 16, PUT)){ B.held = 1.15; B.heldY = Y(P); say('miniHeld', { at: at(q.x, q.y) }); } }
  // both its hands come down on the ledges
  function slap(){ const P = B.P, r = B.rig, q = r.hands[B.hand], x = X(P), y = Y(P); say('miniSmack', { at: at(q.x, LEDGE) }); if (P.hp > 0 && P.roll <= 0 && Math.abs(x - q.x) < H.slap && y < LEDGE + 26 && y > -30) hurt(P, 2, cx + (q.x - Math.sign(x - q.x || 1) * 4) / 16, SLAP); }
  // it draws itself through the water, and the water goes out from it
  function pulse(){ const r = B.rig, P = B.P; say('miniPulse', { at: at(r.x, r.y - 40) }); if (!P || !P.swim || !r.sunk) return; const dx = X(P) - r.x, d = Math.abs(dx); if (d < 130) P.vx += Math.sign(dx || 1) * 5 * (1 - d / 150); }

  // ---- what it does
  function sendTo(P, pair){ // which arm, and where to
    const r = B.rig, x = clamp(X(P), -190, 190), k = x < r.x ? 8 : 9; r.aim = { [k]: { x, y: Y(P) + 26, bow: x < r.x ? 0.3 : -0.3 } }; if (pair) r.aim[17 - k] = { x: x + clamp((P.vx || 0) * H.lead, -40, 40), y: Y(P) + 30, bow: 0.2, lead: 1 }; go('reach'); }
  function track(P){ const r = B.rig; for (const k in r.aim){ const a = r.aim[k], x = X(P) + (P.vx || 0) * (a.lead ? H.lead : 2), y = Y(P) + (P.under ? 24 : 18); a.x += clamp(x - a.x, -3.2, 3.2); a.y += clamp(y - a.y, -3.2, 3.2); a.x = clamp(a.x, -190, 190); a.y = clamp(a.y, DEEP + 12, -16); } }
  function up(){ B.took = 0; B.tries = 0; B.rig.sunk = false; B.rig.aim = {}; go('rise'); }
  function think(P){
    const r = B.rig, m = B.mode; B.t += RATE; if (B.st === 'asleep') return show(P); if (B.st !== 'fight') return;
    const x = X(P), y = Y(P), wet = y < -6; B.wait -= RATE;
    // where it is, when nothing is taking it anywhere: on the water, or hung in it, and a little toward him
    if (!['letgo', 'rise', 'fall'].includes(m)){ const yy = r.sunk ? H.sink : 0, xx = r.sunk ? clamp(x * 0.2, -24, 24) : 0; r.y0 += clamp(yy - r.y0, -0.3, 0.3); r.x0 += clamp(xx - r.x0, -0.3, 0.3); } else r.x0 += clamp(-r.x0, -0.3, 0.3);
    if (m === 'lie' || m === 'peek'){
      if (m === 'peek'){ if (r.done || wet && r.t > 1){ go('lie'); } return; } if (B.wait > 0) return;
      if (B.tries >= H.tries[0]){ B.tries = 0; B.took = 0; B.openFor = H.open[0]; B.opened = 0; r.aim = {}; go('open'); B.wait = 0; return; }
      if (wet) sendTo(P, B.rounds > 0 && B.tries === 1); else if (B.t > 2.2){ r.side = x < 0 ? -1 : 1; go('peek'); } return; }
    if (m === 'reach'){ if (r.t < H.track) track(P); if (r.done || r.t > 2.5){ r.aim = {}; B.tries++; B.wait = H.rest[two()]; if (two() && B.tries >= H.tries[1]) up(); else go(two() ? 'hang' : 'lie'); } return; }
    if (m === 'take'){ if (r.t < 0.4) r.aim[B.taker].x = clamp(x, -118, 118); if (r.done){ r.aim = {}; B.wait = H.rest[0]; go('lie'); } return; }
    if (m === 'shy'){ if (r.done){ B.tries = 0; B.took = 0; B.opened = 0; B.openFor = H.open[1]; go('open'); } return; }
    if (m === 'thud'){ if (r.done) go('lie'); return; }
    if (m === 'open' || m === 'struck'){ B.opened += RATE; if (m === 'struck' && r.done) go('open'); if (B.mode === 'open' && B.opened > B.openFor || B.took >= H.took && (B.mode === 'open' || r.t > 0.3)){ B.rounds++; B.wait = H.rest[0] + 0.3; if (two()) go('letgo', 'letgo', 1); else go('lie'); } return; }
    if (m === 'letgo'){ if (r.done){ r.sunk = true; B.tries = 0; B.wait = 0.9; go('hang'); } return; }
    if (m === 'rise'){ if (r.t > 3.3){ r.sunk = false; B.took = B.took || 0; B.opened = 0; B.openFor = H.open[2]; go('open'); } return; }
    if (m === 'hang'){ if (B.wait > 0) return; if (B.tries >= H.tries[1]){ up(); return; }
      if (wet){ if (Math.hypot(x - r.x, y + 20 - r.y) < 190) sendTo(P, B.tries === 1); }
      else { const s = x < 0 ? -1 : 1; B.hand = s > 0 ? 1 : 0; B.cuts = 0; r.aim = { 8: { x: -156, y: 30, bow: 0.75, turn: 1.5, long: 1.75 }, 9: { x: 156, y: 30, bow: -0.75, turn: -1.5, long: 1.75 } }; go('grasp'); } return; }
    if (m === 'grasp'){ const a = r.aim[8 + B.hand], s = B.hand ? 1 : -1; if (r.t < 1.25){ const tx = s * clamp(s * x - 8, BANK + 6, 192); a.x += clamp(tx - a.x, -3, 3); } a.y = r.t < 1.45 ? 36 : 36 + (LEDGE + 12 - 36) * clamp((r.t - 1.45) / 0.15, 0, 1); r.aim[9 - B.hand].y = a.y; if (r.done){ r.aim = {}; B.tries++; B.wait = H.rest[1]; go('hang'); } return; }
    if (m === 'cut'){ if (r.done){ r.aim = {}; B.tries++; B.wait = H.rest[1]; go('hang'); } } }
  // the first time he comes: one of the Sunk goes up before him, and he sees what is done with it. Then it looks at him
  function show(P){
    const r = B.rig, S = B.sunk; if (!B.seen){ B.seen = inside(P); if (!B.seen) return; B.t = 0; if (!(G.minimet && G.minimet.lid)) B.sunk = { x: 40, y: DEEP, t: 0, st: 'up' }; return; }
    if (!S){ if (B.t > 0.7) wake(E); return; }
    S.t += RATE; if (S.st === 'up'){ if (S.t > 0.5) S.y += 42 * RATE; if (S.t > 1.7 && r.move !== 'take'){ r.aim = { 7: { x: S.x - 4, y: -46, bow: 0.5 }, 9: { x: S.x + 6, y: -34, bow: -0.4, turn: 0.3 } }; r.side = 1; r.play('take'); B.mode = 'take'; } }
    else if (S.st === 'held'){ const u = clamp((r.t - 1) / 1.5, 0, 1); S.y = S.y0 + (DEEP - S.y0) * u * u * (3 - 2 * u); r.aim[7].y = S.y + 34; r.aim[9].y = S.y + 46; if (r.t > 2.6){ S.st = 'down'; S.t = 0; say('miniSinks', { at: at(S.x, DEEP) }); } }
    else if (r.done || S.t > 1.6){ r.aim = {}; wake(E); } }

  // ---- what it is to him: under it he is held under; down through it he goes; on its iron he is thrown off; and sunk, it is in the way
  function meets(P){
    const r = B.rig; let x = X(P), y = Y(P); if (P.hp <= 0 || !inside(P)) return; const was = B.py ?? y; B.py = y;
    if (B.held > 0){ B.held -= RATE; if (P.roll > 0){ B.held = 0; return; } const a = r.aim[B.taker], u = clamp(1 - B.held / 1.15, 0, 1), ty = B.heldY + (DEEP + 14 - B.heldY) * u * u * (3 - 2 * u); if (a){ a.y = ty + 30; a.x += clamp(clamp(a.x, -118, 118) * 1 - a.x, -2, 2); P.x += clamp(cx + a.x / 16 - P.x, -0.15, 0.15); } P.y = top + ty / 16; P.vx = P.vy = 0; P.hurtT = Math.max(P.hurtT || 0, 0.05); return; }
    if (lying() && Math.abs(x) < BANK + 2){
      const iron = Math.abs(x - r.x) < 45 ? r.y + r.C.up + 22 + (Math.abs(x - r.x) < 26 ? 10 : 0) : null;
      if (iron !== null && y <= iron && was > iron - 14 && y > -12 && P.vy < 0){ P.y = top + (iron + 0.5) / 16; B.py = iron; P.vy = 8.5; P.vx = Math.sign(x - r.x || P.face) * 6; P.dive = null; P.bounce = true; P.airDash = 1; say('miniIron', { at: at(x, iron), loud: 1 }); if (B.mode === 'lie' || B.mode === 'peek') go('thud'); r.stir(6); return; }
      if (was > 0 && y <= 0 && P.vy < 0){ r.ring(x, 6); say('miniLap', { at: at(x, 0) }); }
      // from under
      const lid = -46 - (Math.abs(x - r.x) < 36 ? 30 : 0); if (P.swim && !clear(x) && y > lid && was <= lid + 14 && y < -14){ P.y = top + Math.max(lid, y - 2.4) / 16; if (P.vy > 0) P.vy = 0; B.py = Y(P); if (Math.abs(x - r.x) > 36 || !bare()) B.press += RATE; if (B.press > H.press && B.mode === 'lie' && B.st === 'fight'){ B.press = 0; B.taker = x < 0 ? 8 : 9; r.side = x < 0 ? -1 : 1; r.aim = { [B.taker]: { x: clamp(x, -118, 118), y: -30, bow: x < 0 ? 0.4 : -0.4 } }; go('take'); } }
      else B.press = Math.max(0, B.press - RATE); }
    if (r.sunk && P.roll <= 0){ const dx = x - r.x, dy = y + 18 - (r.y - 6), d = Math.hypot(dx, dy * 0.9); if (d < 44){ const k = Math.min(1.6, 44 - d) / (d || 1); P.x += dx * k / 16; P.y += dy * k / 16; } } }

  // the mouth of the flue, in the floor: what floats over it is borne up. He goes down it when he means to, and does not drift out of the dome while he looks about him
  function mouth(P){ const c = (P.x - room.x0) / T, y = P.y - foot; if (B.st !== 'dead' && P.swim && c > DOME.flue[0] - 0.5 && c < DOME.flue[1] + 1.5 && y > -0.35 && y < 0.35 && P.vy > -1 && P.vy < 0.5) P.y += (0.8 + 1.2 * clamp(0.35 - y, 0, 0.7)) * RATE; }

  B.reset = () => { const gone = G.mini && G.mini.lid, r = new LidRig({ floor: DEEP }); for (const L of B.lamps){ L.flare = 0; L.cool = 0; }
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, mode: gone ? 'fall' : 'lie', t: 0, rig: r, wait: 1, tries: 0, rounds: 0, took: 0, opened: 0, openFor: 0, cuts: 0, hand: 1, taker: 9, held: 0, heldY: 0, press: 0, burst: 0, bobs: 0, flash: 0, away: 0, acc: 0, sunk: null, seen: false, py: null, px: 0, P: null });
    if (gone){ r.chains = 1; r.boardOff = true; r.hatOff = true; r.loose.push({ n: 'board', x: -86, y: DEEP + 7, r: 0.09, still: true }, { n: 'helmet', x: 92, y: DEEP, r: 0, still: true }, { n: 'lump', x: -64, y: DEEP + 4, r: 1.4, still: true }); r.aim = { 8: { x: -52, y: 0, bow: 1.5, turn: -1.2 }, 9: { x: 52, y: 0, bow: -1.5, turn: 1.2 } }; r.play('fall'); for (let t = 0; t < 26; t += 1 / 30){ if (r.I) r.aim[8].y = r.aim[9].y = r.I.y + 4; r.step(1 / 30); } }
    else { r.play('lie'); r.t = 3; for (let k = 0; k < 40; k++) r.step(RATE); } };

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 34 || P.y < foot - 13 || P.y > top + 16; if (B.D) B.D.show(!far); E = events; B.P = P; B.px = X(P);
    if (far && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; }
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !inside(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } } else if (B.st === 'asleep' && B.seen && !inside(P)){ B.away += dt; if (B.away > H.leave){ B.reset(); return; } }
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; const r = B.rig; for (const L of B.lamps){ L.flare = Math.max(0, L.flare - RATE); if (L.cool > 0){ L.cool -= RATE; if (L.cool <= 0) say('miniRelit', { at: at(L.x, L.y) }); } }
      think(P); if (r.move === 'fall' && r.I && r.aim[8]) r.aim[8].y = r.aim[9].y = r.I.y + 4;
      { const dx = X(P) - r.x, dy = Y(P) + 20 - r.y, d = Math.hypot(dx, dy) || 1, on = B.st === 'fight' && !['shy', 'peek', 'letgo'].includes(B.mode) ? 1 : 0; r.eye = r.eye || { x: 0, y: 0, k: 0 }; r.eye.k += clamp(on - r.eye.k, -0.05, 0.05); r.eye.x += (dx / d - r.eye.x) * 0.2; r.eye.y += (dy / d - r.eye.y) * 0.2; }
      r.step(RATE, said); if (B.st !== 'dead' && B.st !== 'die') meets(P); mouth(P); }
    B.x = cx + B.rig.x / 16; B.mapY = top + B.rig.y / 16 + 0.5;
    { const u = clamp((P.y - (top - 3.4)) / 2.2, 0, 1); B.midX = cx + clamp((P.x - cx) * 0.5, -4.4, 4.4); B.midY = foot + 4.9 + (top - 0.6 - foot - 4.9) * u * u * (3 - 2 * u); }   // the view: from the bottom to its iron while he is under; from the ledges, down to where it hangs
    if (B.D) B.D.draw(dt, P);
  };
  B.go = go; B.up = up; B.flareAt = i => lamp(B.lamps[i]); B.bare = bare; B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
