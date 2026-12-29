// The Hauler (phase 21, build 135; docs/phase21-sheet.md 1): the Roots' miniboss. The last of the Well's keepers, a yoke
// grown into his back and a full bucket at each end of it. He walks his round of the Draw-house (regions/drawhouse.js)
// from one draw-hatch to the other. Nobody told him he could put the water down.
//   One idea: the buckets are heavier than he is. Where they go, he goes.
//   swing    he plants his feet and leans back (the warning), then hurls both; they carry him on past, and while they do,
//            and until he has got up from it, his back is open. Down the slope they carry him nearly twice as far; up it, hardly
//   quick    from half, when they are lighter: out and straight back, and he stays where he is
//   draw     each swing slops some out. Empty, he goes to an open hatch to fill them, and cannot turn while he does: the
//            long opening. Strike a hatch's lid and it shuts (and the other's opens: they are on one chain), and he has to
//            cross the vault to the other, with nothing to swing
//   From in front a full bucket takes the blow. At half he throws his head back and bellows.
// He is moved by hauler-rig.js, ninety pieces and more; this file is what he does, and what he looks like is in neither.
import { T, LEVEL } from './level.js';
import { hurt, isRollInv } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { Hauler } from './hauler-rig.js';
import { ATLAS } from './hauler-atlas.js';
import { HOUSE, heightAt } from './regions/drawhouse.js';
export const HAULER = {
  hp: 24, half: 0.5, pace: [1.35, 1.75], dry: 2.5,          // pace: walking, times his own; dry: with nothing in his buckets
  near: 5.4, close: 4.2, rest: [0.55, 0.3], turn: 0.24,     // near: how close he comes before he swings
  rate: { swing: [1, 1.12], quick: 0.8, draw: 1.35 },       // how fast each move goes (a warning is never under 0.6 of a second)
  up2: [1.45, 1.8],                                         // and how much quicker he gets up from a swing, once it has set him down: about a second and a half of his back
  slop: { swing: 0.25, quick: 0.12 }, down: 1.75, up: 0.35, light: 0.55,   // how much a swing slops; how far it carries him down the slope, up it, and with nothing left in the buckets
  bucket: 0.85, take: 7, drawAt: 0,                          // a bucket's reach; what he takes while he draws before he breaks off
  sees: 15,
};
const H = HAULER, RATE = 1 / 60;
const WHAT = 'Struck by the buckets';
// where the front bucket hangs over the hatch while he draws: found from the rig itself, once
let AT = 0; const drawAt = () => { if (!AT){ const R = new Hauler(); R.play('draw'); const x0 = R.x; let x = 0, n = 0; for (let k = 0; k < 200; k++){ R.step(RATE); if (R.t > 1.6 && R.t < 3){ x += R.F.x + Math.sin(-R.F.r) * -28 - x0; n++; } } AT = x / n / 16; } return AT; };

export function makeHauler(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'hauler'); if (!room) return null;
  const wx = c => (room.tx0 + c + 0.5) * T, floorAt = x => (room.ty0 + heightAt(Math.floor(x / T) - room.tx0)) * T;
  const xMin = wx(HOUSE.lip + 1) + 1.2, xMax = wx(HOUSE.east) - 1.2, lipX = (room.tx0 + HOUSE.lip + 1) * T, landY = (room.ty0 + HOUSE.land) * T;
  const hatches = HOUSE.hatch.map((c, k) => ({ k, x: wx(c), y: floorAt(wx(c)), side: k ? 1 : -1, open: true, a: 1 }));
  const stands = h => h.x - h.side * drawAt();
  const B = { id: 'hauler', name: 'The Hauler', room, cx: wx(53), hatches, dead: ['The Hauler is beaten', 'He has put the water down.'], get stageY(){ return room.y0 + HOUSE.low * T; } };
  const rig = B.rig = new Hauler();
  const D = scene && DRAW ? DRAW(scene, R, B) : null;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 + 1 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1 - 0.5;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  const world = (px, py) => ({ x: B.x + B.s * (px - rig.x) / 16, y: B.y + py / 16 });
  // his buckets, as they are now: the middle of each
  B.buckets = () => [rig.F, rig.B].map(L => { const c = Math.cos(L.r), q = Math.sin(L.r); return world(L.x + q * 28, L.y - c * 28); });
  B.reset = () => {
    const down = !!(G.mini && G.mini.hauler);
    Object.assign(B, { st: down ? 'dead' : 'asleep', hp: H.hp, phase: 1, water: 1, face: 1, s: 1, x: down ? wx(53) : stands(hatches[0]), y: 0, mode: 'walk', mt: 0, rest: 0, taken: 0, behind: 0, away: 0, flash: 0, acc: 0, hit: false, to: null, count: 0, turned: false, shut: 0 });
    for (const h of hatches){ h.open = true; h.a = 1; }
    Object.assign(rig, new Hauler()); rig.water = 1; B.y = floorAt(B.x); play('walk');
    if (down){ B.s = B.face = 1; rig.play('fall'); for (let k = 0; k < 600; k++) rig.step(RATE); }
  };
  const play = m => { if (rig.move !== m || (m !== 'walk' && m !== 'stand')) rig.play(m); };
  const go = (mode, move) => { B.mode = mode; B.mt = 0; B.hit = false; if (move) play(move); };
  // an opening: his back, at any time; all of him while he draws, or is bent over what he has thrown, or has nothing to
  // put in the way
  const openTo = P => { if (B.mode === 'draw' && rig.t > 0.7 && rig.t < 5) return true; if (B.water < 0.06 && B.mode !== 'swing' && B.mode !== 'quick') return true; return (P.x - B.x) * B.face < 0.2; };
  B.tells = P => ({ line: openTo(P), ring: openTo(P) ? null : [{ x: B.x - B.face * 0.75, y: B.y + 3.2 }] });   // (hits.js: what is seen to be open)
  function struck(P, dmg, events){
    if (B.st === 'dead' || B.st === 'die') return false;
    const side = Math.sign(P.x - B.x) || -B.face, at = { x: B.x + side * 0.6, y: B.y + 2.6 };
    if (B.st === 'asleep') wake(P, events);
    if (!openTo(P)){ events.push({ type: 'block', at: { x: B.x + B.face * 2.2, y: B.y + 2.2 } }); B.shut = 0.3; return true; }
    B.hp -= dmg; B.taken += dmg; B.flash = 0.11; events.push({ type: 'hit', at, heavy: dmg >= 2 });
    if (B.hp <= 0){ B.hp = 0; B.st = 'die'; go('fall', 'fall'); rig.rate = 1; events.push({ type: 'miniDie', mini: B, at: { x: B.x, y: B.y + 3 } }); return true; }
    if (B.mode === 'walk' && B.rest <= 0.2 && B.count >= 2){ B.count = 0; go('struck', 'struck'); } else B.count++;
    return true;
  }
  B.strike = (P, reach, dmg, events) => {
    // a hatch's lid, if he is at one and the Hauler is not: struck, it falls shut, and the chain draws the other's up
    for (const h of hatches) if (Math.abs(P.y - h.y) < 1.6 && (h.x - P.x) * P.face > -1.2 && (h.x - P.x) * P.face < reach + 0.9 && !(B.mode === 'draw' && B.to === h)){
      if (h.open){ h.open = false; for (const o of hatches) if (o !== h) o.open = true; events.push({ type: 'miniLid', at: { x: h.x, y: h.y + 0.6 } }); } else events.push({ type: 'block', at: { x: h.x, y: h.y + 0.5 } }); }
    const ahead = (B.x - P.x) * P.face; if (!hitsAhead(B, P, reach, ahead > -0.9 && ahead < reach + 1.0 && P.y < B.y + 5.6 && P.y > B.y - 1.6)) return false; return struck(P, dmg, events); };
  B.slam = (P, radius, dmg, events) => hitsRound(B, P, radius, Math.abs(B.x - P.x) < radius + 1.0 && P.y < B.y + 6.4 && P.y > B.y - 1.4) ? struck(P, dmg, events) : false;
  function wake(P, events){
    const first = !(G.minimet && G.minimet.hauler); B.st = 'fight'; B.face = Math.sign(P.x - B.x) || 1; B.rest = 0.5; B.away = 0; events.push({ type: 'miniWake', mini: B, first });
    if (first){ rig.dry = true; go('bellow', 'bellow'); } else go('walk', 'walk');
  }
  const slope = d => { const a = floorAt(B.x), b = floorAt(Math.max(xMin, Math.min(xMax, B.x + d * 4.5))); return b < a - 0.4 ? H.down : b > a + 0.4 ? H.up : 1; };
  const touches = (c, P, r) => Math.abs(c.x - P.x) < r + 0.34 && c.y + r * 0.9 > P.y && c.y - r * 0.9 < P.y + (P.h || 2.4);

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - B.x) > 46 || Math.abs(P.y - B.y) > 30; if (D) D.show(!far); if (far && B.st !== 'fight') return; if (dt <= 0){ if (D) D.draw(0, P); return; }
    B.mt += dt; B.flash = Math.max(0, B.flash - dt); B.rest = Math.max(0, B.rest - dt); B.shut = Math.max(0, B.shut - dt);
    const inVault = B.near(P) && P.x > lipX - 0.3 && P.y < landY - 0.4, dx = P.x - B.x, dist = Math.abs(dx), p2 = B.phase === 2, k = p2 ? 1 : 0;
    // he has left: the Hauler goes back to his round, whole
    if (B.st === 'fight'){ B.away = B.near(P) && P.hp > 0 ? 0 : B.away + dt; if (B.away > 1.2){ B.reset(); return; } }
    if (B.st === 'asleep'){ rig.pace = 1; rig.water = 1;
      if (B.mode === 'walk'){ const to = stands(hatches[B.face > 0 ? 1 : 0]); if ((to - B.x) * B.face <= 0) go('stand', 'stand'); }
      else if (B.mode === 'stand' && B.mt > 2.6){ B.face = -B.face; go('walk', 'walk'); }
      if (inVault && P.hp > 0 && dist < H.sees) wake(P, events); }
    else if (B.st === 'fight'){
      rig.water = B.water;
      // at half he stops, whatever he is at (but not in the middle of a swing), and bellows
      if (!B.turned && B.hp <= H.hp * H.half && ['walk', 'struck', 'fetch', 'draw'].includes(B.mode)){ B.turned = true; B.phase = 2; rig.dry = false; B.pourTo = 0.5; B.face = Math.sign(dx) || B.face; go('bellow', 'bellow'); }
      else if (B.mode === 'walk'){
        const behind = dx * B.face < -0.2; B.behind = behind ? B.behind + dt : 0; if (B.behind > (p2 ? 0.22 : 0.4)){ B.face = -B.face; B.behind = 0; B.rest = Math.max(B.rest, 0.12); }
        rig.pace = H.pace[k]; play(inVault && dist > 1.2 ? 'walk' : 'stand');
        if (B.water < 0.06) go('fetch', 'walk');
        else if (inVault && !behind && B.rest <= 0 && Math.abs(B.s) > 0.98 && dist < H.near){
          const q = p2 && dist < H.close && B.last !== 'quick'; B.last = q ? 'quick' : 'swing'; rig.rate = q ? H.rate.quick : H.rate.swing[k]; rig.carry = q ? 0.6 : slope(B.face) * (H.light + (1 - H.light) * B.water); go(B.last, B.last); events.push({ type: 'miniTell', at: { x: B.x, y: B.y + 3 } }); } }
      else if (B.mode === 'swing' || B.mode === 'quick'){ const t = rig.t, out = B.mode === 'swing' ? t > 1.13 && t < 1.72 : t > 0.52 && t < 1.05;   // (the throw itself. After it he is only being dragged)
        if (B.mode === 'swing' && t > 2.4) rig.rate = H.up2[k];
        if (out && !B.slopped){ B.slopped = true; B.spill = H.slop[B.mode]; } if (B.spill > 0){ const d = Math.min(B.spill, dt * 0.5); B.spill -= d; B.water = Math.max(0, B.water - d); if (B.water < 0.02) B.water = 0; }
        if (out && !B.hit && dx * B.face > 0.5) for (const c of [...B.buckets(), { x: B.x + B.face * 0.5, y: B.y + 1.7, body: 1 }]) if ((!c.body || B.mode === 'swing') && touches(c, P, c.body ? 0.45 : H.bucket)){   // (or he himself, come on behind them. Whoever has got past him is past them)
          if (isRollInv(P)) break; B.hit = true;
          if (P.blocking && P.face === (Math.sign(B.x - P.x) || -B.face)){ P.vx = B.face * 9; events.push({ type: 'block', at: { x: P.x + P.face * 0.5, y: P.y + 1.3 }, mine: true, shot: true }); }   // blocked: no harm, but he is shoved back
          else hurt(P, 1, B.x, WHAT); break; }
        if (rig.done){ B.slopped = false; B.water = Math.max(0, B.water - B.spill); if (B.water < 0.06) B.water = 0; B.spill = 0; B.rest = H.rest[k]; rig.rate = 1; go('walk', 'walk'); } }
      else if (B.mode === 'bellow'){ if (!rig.dry && rig.t > 1) B.water = Math.max(Math.min(B.water, B.pourTo), B.water - dt * 0.4); if (rig.done){ rig.dry = false; B.rest = 0.3; go('walk', 'walk'); } }
      else if (B.mode === 'struck'){ if (rig.done || (p2 && rig.t > 0.7)){ B.rest = 0; go('walk', 'walk'); } }
      else if (B.mode === 'fetch'){   // to the nearest hatch that is open: if it is shut before he comes to it, to the other
        const h = hatches.filter(h => h.open).sort((a, b) => Math.abs(stands(a) - B.x) - Math.abs(stands(b) - B.x))[0]; B.to = h; const d = stands(h) - B.x; rig.pace = H.dry; play('walk');
        if (Math.abs(d) < 0.12){ B.face = h.side; if (Math.abs(B.s - B.face) < 0.05){ B.x = stands(h); B.taken = 0; rig.rate = H.rate.draw; go('draw', 'draw'); } } else B.face = Math.sign(d); }
      else if (B.mode === 'draw'){ B.water = rig.t < 1.4 ? 0 : Math.max(B.water, Math.min(1, (rig.t - 1.4) / 1.8)); rig.water = B.water;
        if (B.taken >= H.take && rig.t > 1){ B.water = Math.max(0.5, B.water); rig.rate = 1; go('struck', 'struck'); } else if (rig.done){ rig.rate = 1; B.water = 1; B.rest = 0.1; go('walk', 'walk'); } } }
    else if (B.st === 'die'){ if (!B.told && rig.t > 7.7){ B.told = true; B.st = 'dead'; events.push({ type: 'miniDead', mini: B, at: { x: B.x, y: B.y + 1 } }); } }

    // ---- moved: a sixtieth at a time, however long the frame was; his feet on the slope
    B.acc = Math.min(0.1, B.acc + dt); while (B.acc >= RATE){ B.acc -= RATE; const x0 = rig.x;
      if (B.mode === 'draw' && B.to && rig.t < 4.4 && rig.F.x !== null){ const d = (rig.x + Math.abs(B.to.x - B.x) * 16 - rig.F.x) * 0.16; rig.F.x += d; rig.F.ox += d; }   // his hand on the rope: it goes down the hatch, wherever it was swinging
      if (!(B.st === 'dead' && rig.t >= 9 && B.still > 30)){ rig.step(RATE, (e, at) => said(e, at, fx, events, P)); B.still = B.st === 'dead' && rig.t >= 9 ? (B.still || 0) + 1 : 0; }
      const turning = Math.abs(B.s - B.face) > 0.01; B.s += Math.max(-RATE / H.turn * 2, Math.min(RATE / H.turn * 2, B.face - B.s)); const fwd = turning && rig.move === 'walk' ? 0 : B.face;
      let nx = B.x + fwd * (rig.x - x0) / 16; if (B.mode === 'fetch' && B.to && (stands(B.to) - B.x) * (stands(B.to) - nx) < 0) nx = stands(B.to);
      B.x = Math.max(xMin, Math.min(xMax, nx)); B.y += (floorAt(B.x) - B.y) * Math.min(1, RATE * 9); }
    for (const h of hatches) h.a += ((h.open ? 1 : 0) - h.a) * Math.min(1, dt * (h.open ? 7 : 16));
    if (D) D.draw(dt, P);
  };
  // what the rig says as it moves: a sound, some dust, some water
  function said(e, at, fx, events, P){
    const heard = Math.abs(P.x - B.x) < 24 && Math.abs(P.y - B.y) < 14, w = at && at.x != null && at !== rig ? world(at.x, at.y) : { x: B.x, y: B.y };
    if (e === 'whoosh') events.push({ type: 'miniWhoosh', at: w });
    else if (e === 'thud') events.push({ type: 'bossSlam', soft: true, at: { x: B.buckets()[0].x, y: B.y } });
    else if (e === 'roar') events.push({ type: 'miniRoar', at: { x: B.x, y: B.y + 5 } });
    else if (e === 'splash'){ events.push({ type: 'miniSplash', at: { x: B.to ? B.to.x : B.x, y: B.y } }); fx && fx.burst({ x: B.to ? B.to.x : B.x, y: B.y + 0.3 }, 16, 0x2ce8f5); }
    else if (e === 'set' && heard && fx) fx.dust({ x: w.x, y: B.y }, 4, 1.6);
    else if (e === 'chips' && fx){ fx.burst({ x: B.x, y: B.y + 4 }, 8, 0x8b9bb4); }
    else if (e === 'dust' && fx) fx.dust({ x: B.x, y: B.y }, 26, 2.6);
    else if (e === 'slop' && heard && fx) fx.burst(w, 2, 0x2ce8f5);
    else if (e === 'pour' && heard && fx) fx.burst(w, 1, 0x9fe8ff);
    else if (e === 'drip' && heard && D) D.drip(w);
  }
  B.reset();
  return B;
}
