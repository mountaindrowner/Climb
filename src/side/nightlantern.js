// The Night-Lantern (phase 21, build 146; docs/phase21-sheet.md 6): the Firmament's miniboss. On clouded nights the astronomers
// had their sky indoors: a brass globe on a chain, a lamp in it, and a hole in it for every star they had counted. He turned it
// for them. Nobody told him the clouds had gone, so he has not stopped. He wears the moon, because there has to be one.
//   One idea: every hole of it throws a light, and every light burns. One hole is stopped with lead, for the star that fell,
//   and that way it is dark. The globe turns, so the dark goes across the floor and up the steps: go with it. He does not
//   let the lead go up over the level; he turns it back.
//   He takes whoever is there for a light that is not on the chart. So he does not hate them; he puts them out, with the
//   cone on the end of his pole. It puts out his embers too. Struck while it is down, the cone rings, and the lamp gutters.
//   On the steps behind him he swings out on his chain, and trims what is near.
//   Then it flares, and burns its wick down; and he has to trim it. The one thing in the room to use is the lamp's little door:
//   he lets the whole of it down and opens that, and nothing burns. Strike the lamp then. It goes through all of him.
//   At half the chain slips and he opens six more holes: it hangs lower, there is less dark, and he turns it back without
//   being at the end of it (the wheel stops first). And he puts the cone down twice.
//   His end: the shutter of the dome opens, and the clouds have gone. What he leaves is the lead.
// He is moved by nightlantern-rig.js; what he and the room look like is nightlantern-draw.js; the room, regions/darkroom.js.
import { LEVEL } from './level.js';
import { hurt, onHim as atHim } from './motor.js';
import { G } from './state.js';
import { TRIAL } from './trial-hook.js';
import { hitsBox, reaches, onHim } from './hits.js';
import { NightlanternRig, PT, wrap } from './nightlantern-rig.js';
import { DARK, DOME, solid } from './regions/darkroom.js';
// pixels, seconds, and degrees. turn: how fast the dark goes round, and from half; sweep: for how long, before he looks about him;
// lock: when he has settled where the cone comes down; cone, trims: how near its middle, and the trimmers'; open: how long the lamp can be
// got at, once its door is; took: how much of it he takes before he shuts it; edge: how near the level the lead may come
export const LANTERN = { hp: 32, half: 0.5, turn: [21, 27], sweep: [4.6, 5.4], lock: 0.6, falls: [0.8, 0.98], cone: 15, trims: [22, 30], open: 3.1, took: 9, edge: 3, burn: [1, 2], back: 0.55, leave: 1.4, wait: 7 };
const H = LANTERN, RATE = 1 / 60, D = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, to = (v, w, d) => v < w ? Math.min(w, v + d) : Math.max(w, v - d), ease = u => u * u * (3 - 2 * u);
const BURN = 'Burned by a star', CONE = 'Put out', TRIMS = 'Trimmed';

export function makeNightlantern(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'nightlantern'); if (!room) return null;
  const cx = room.x0 + DARK.mid / 2, floor = room.y0 + DARK.low / 2;
  const B = { id: 'nightlantern', name: 'The Night-Lantern', room, cx, x: cx, floor, midX: cx, midY: floor + 5.8, alone: true, dead: ['The lamp is out', 'The clouds have gone. He has let the lead fall.'], get stageY(){ return floor; } };
  let E = []; const at = (x, y) => ({ x: cx + x / 16, y: floor + y / 16 }), say = (type, more = {}) => { const e = { type, ...more }; E.push(e); if (B.D) B.D.hear(type, e); }, X = P => (P.x - cx) * 16, Y = P => (P.y - floor) * 16, two = () => B.phase === 2 ? 1 : 0, tall = P => (P.h || 2.9) * 16;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 && P.x < room.x1 && P.y > floor - 1 && P.y < room.y1;
  B.framed = P => B.near(P);
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase, low: true } : null;
  const within = P => B.near(P) && Math.abs(X(P)) < DOME.wall;                  // on this side of the curtain
  const go = (m, move = m, t = 0) => { B.mode = m; B.t = 0; if (move){ B.rig.play(move); if (t) B.rig.t = t; } };
  const open = () => (B.mode === 'trim' || B.mode === 'struck') && B.rig.C.door > 0.55 && B.took < H.took && B.lost > 0;   // (when he has taken enough, or been long enough, he has his hand to it: it is as good as shut)
  // the middle of the dark, from the globe: the lead, or between the holes he has left stopped on each side of it
  const lean = () => B.rig.half ? 7.5 * D * B.rig.f : 0;
  B.dark = () => wrap(B.rig.spin + lean());
  const toward = P => Math.atan2(Y(P) + tall(P) * 0.45 - B.rig.G.y, X(P) - B.rig.G.x), level = a => { a = wrap(a); const e = H.edge * D; return a > Math.PI / 2 || a < -Math.PI + e ? -Math.PI + e : a > -e ? -e : a; };

  // ---- blows. The lamp, by its door, when he has that open; the cone, while it is down; and all the rest of it is brass
  B.tells = () => ({ ring: open() ? [at(B.rig.doorAt.x, B.rig.doorAt.y)] : null });   // (hits.js: what is seen to be open)
  function body(P, x0, x1, dmg, events){
    if (B.st === 'dead' || B.st === 'die') return false; const r = B.rig, y0 = Y(P) - 10, y1 = Y(P) + 58, box = (q, w) => q.x + w > x0 && q.x - w < x1 && q.y + w > y0 && q.y - w < y1, meets = (q, w) => { const p = at(q.x, q.y); return reaches(P, p.x, p.y, w / 16, box(q, w)); };
    if (open()){ if (meets(r.doorAt, 20)){ took(dmg, events); return true; } }
    if (B.mode === 'snuff' && r.t > H.falls[1] && r.t < 1.7 && meets(r.coneAt, 11)){ say('miniRing', { at: at(r.coneAt.x, r.coneAt.y) }); if (!B.rung){ B.rung = 1; say('miniGutter', { at: at(r.G.x, r.G.y) }); r.stir(8); r.knock(-0.5); } return true; }
    if (hitsBox(B, P, x0, x1, box(r.G, 54))){ say('miniRing', { at: at(clamp(X(P) + 18 * (P.face || 1), r.G.x - 50, r.G.x + 50), Math.max(Y(P) + 30, r.G.y - 50)) }); r.knock(0.12 * (P.face || 1)); if (B.st === 'asleep') notice(); return true; }
    return false; }
  function took(dmg, events){
    const r = B.rig, h = r.doorAt, p = at(h.x, h.y); B.hp -= dmg; B.took += dmg; B.flash = 0.11; events.push({ type: 'hit', at: p, heavy: dmg >= 2 }); say('miniScald', { at: p }); r.stir(7); r.knock(-0.35);
    if (B.phase === 1 && B.hp <= H.hp * H.half){ B.halved = true; B.hp = Math.max(B.hp, H.hp * H.half - 3); }     // (no more than that before he has turned)
    if (B.hp <= 0){ B.hp = 0; die(events); return; }
    if (B.mode === 'trim' || r.t > 0.42) go('struck'); }
  function die(events){ const r = B.rig; B.st = 'die'; B.want = 0; B.put = B.nip = null; r.aim = r.spin; go('fall'); events.push({ type: 'miniDie', mini: B, at: at(r.G.x, r.G.y) }); }
  B.strike = (P, reach, dmg, events) => { if (!B.near(P)) return false; E = events; const x = X(P), f = P.face || 1; return body(P, f > 0 ? x - 8 : x - reach * 16 - 4, f > 0 ? x + reach * 16 + 4 : x + 8, dmg, events); };
  B.slam = (P, radius, dmg, events) => { if (!B.near(P)) return false; E = events; const x = X(P); return body(P, x - radius * 16, x + radius * 16, dmg, events); };

  // ---- what his moves say
  function said(e){
    const r = B.rig, P = B.P, here = at(r.G.x, r.G.y);
    if (e === 'seen'){ say('miniSeen', { at: at(r.eyeAt.x, r.eyeAt.y) }); const first = !(G.minimet && G.minimet.nightlantern); say('miniWake', { mini: B, first }); }
    else if (e === 'snip'){ say('miniTrim', { at: at(r.tipAt.x, r.tipAt.y), loud: B.mode === 'snip' }); if (B.mode === 'snip') trims(P); }
    else if (e === 'open') say('miniClank', { at: at(r.tipAt.x, r.tipAt.y) });
    else if (e === 'glint') say('miniMark', { at: at(X(P), Y(P) + tall(P) * 0.6) }); else if (e === 'whoosh') say('miniWhoosh', { at: here });
    else if (e === 'snuff') cone(P);
    else if (e === 'gutter') say('miniGutter', { at: here });
    else if (e === 'flare'){ B.wide = 1; say('miniFlareup', { at: here }); if (B.mode === 'half' && within(P) && P.hp > 0 && P.roll <= 0 && Math.abs(X(P)) < 150){ P.vx = (Math.sign(X(P) - r.G.x) || 1) * 10; P.vy = 5; P.grounded = false; P.hurtT = 0.4; } }   // (at the turn it puts him back from it. It does not hurt)
    else if (e === 'dooropen' || e === 'doorshut'){ say('miniDoor', { at: at(r.doorAt.x, r.doorAt.y), shut: e === 'doorshut' }); if (e === 'dooropen') B.lost = H.open; }
    else if (e === 'wick') say('miniWick', { at: at(r.doorAt.x, r.doorAt.y) });
    else if (e === 'chain') say('miniChainrun', { at: at(r.x, DOME.top - 14) }); else if (e === 'jolt'){ say('miniJolt', { at: at(r.x, DOME.top - 14), here }); r.knock(0.7); } else if (e === 'shutters') say('miniShutters', { at: here });
    else if (e === 'dome') say('miniDome', { at: at(70, 300) }); else if (e === 'out') say('miniLampout', { at: here }); else if (e === 'take') say('miniTake2', { at: at(r.leadAt.x, r.leadAt.y) });
    else if (e === 'lead') B.plug = { x: r.leadAt.x, x0: r.leadAt.x, y: r.leadAt.y, y0: r.leadAt.y, v: 0, a: 0, t: 0 }; }
  function cone(P){
    const c = B.put; say('miniSnuffed', { at: at(c.x, c.y), low: c.y < 10 }); if (B.st !== 'fight' || P.hp <= 0) return;
    if (Math.abs(X(P) - c.x) < H.cone && Y(P) < c.y + 34 && Y(P) + tall(P) > c.y && onHim(B, P, 0.25) && hurt(P, 1, cx + (c.x - Math.sign(X(P) - c.x || -B.rig.f) * 2) / 16, CONE)) say('miniPutout', { at: at(X(P), Y(P) + 20) }); }
  function trims(P){ const q = B.rig.tipAt; if (B.st === 'fight' && P.hp > 0 && Math.abs(X(P) - q.x) < H.trims[0] && Math.abs(Y(P) + tall(P) / 2 - q.y) < H.trims[1] && onHim(B, P, 0.25)) hurt(P, 1, cx + q.x / 16, TRIMS); }

  // ---- what he does
  function notice(){ if (B.st === 'asleep' && B.mode === 'tend'){ go('seen'); B.want = 0; } }   // (the lamp low while he looks: nothing burns before he has begun)
  // he brings the lead round to where there is somebody, the lamp low; and then it comes up
  function bring(){ const r = B.rig; go('bring', two() ? 'back' : 'turn'); B.want = 0; r.quick = 2.6; r.aim = level(toward(B.P) - lean()); }
  function sweep(){ const r = B.rig, a = B.dark(); r.aim = null; r.quick = 1.6; B.mode = 'turn'; B.t = 0; B.want = 1; B.dir = B.turned ? -B.dir : a > -Math.PI / 2 ? -1 : 1; B.turned = 0; B.flip = two() ? 2.3 + (B.n % 3) * 0.4 : 0; B.acts = 0; }
  function speed(v){ const r = B.rig; r.way = v / (r.move === 'back' ? -46 : r.move === 'turn' ? 34 : 14); }
  function look(P){                                                            // he looks about him
    const r = B.rig, x = X(P), behind = x * r.f < 0, up = Y(P) > 34; speed(0); B.rung = 0;
    if (behind && up && Math.abs(x) > 108 && Math.abs(x) < 184){ go('snip'); return; }
    if (Math.abs(x) > 6 && behind) r.turn(Math.sign(x)); go('snuff'); }
  const next = () => { if (B.rung || B.acts < 0) trim(); else go('flare'); };
  function trim(){ const r = B.rig, s = Math.sign(X(B.P)) || r.f; r.turn(s); go('trim'); B.took = 0; B.lost = 9; B.want = 0; r.quick = 2.6; r.aim = s > 0 ? -1.02 : -Math.PI + 1.02; B.n++; }
  function think(P){
    const r = B.rig, m = B.mode; B.t += RATE; if (B.st === 'dead') return; if (B.st === 'die') return ending(P);
    if (B.st === 'asleep'){ if (m === 'seen'){ if (r.done){ B.st = 'fight'; B.away = 0; bring(); } return; }
      if (within(P)){ B.in += RATE; if (Math.abs(X(P)) < DOME.step[1][0] - 4 && P.grounded || B.in > H.wait) notice(); } return; }
    if (m === 'bring'){ r.aim = level(toward(P) - lean()); if (B.t > 0.45 && Math.abs(wrap(r.aim - r.spin)) < 0.12) sweep(); return; }
    if (m === 'turn'){
      const a = B.dark(), e = H.edge * D, v = H.turn[two()], up = clamp((B.t - 0.7) / 0.5); let k = up;
      if (a > -e && B.dir > 0 || a < -Math.PI + e + 0.02 && a < 0 && B.dir < 0 || a > 0) B.dir = a > -Math.PI / 2 && a < Math.PI / 2 ? -1 : 1;
      if (B.flip){ if (B.t > B.flip && B.t < B.flip + H.back){ k = 0; if (!B.stopped){ B.stopped = 1; say('miniClank', { at: at(r.G.x, r.G.y) }); } } else if (B.t >= B.flip + H.back && B.stopped){ B.stopped = 0; B.flip = 0; B.dir = -B.dir; } }   // from half: the wheel stops; and then it goes back
      speed(k * v * B.dir); if (B.t > H.sweep[two()] && P.hp > 0) look(P); return; }
    if (m === 'snuff'){ const c = B.put ||= { x: X(P), y: 0, k: 0, low: 0 }, t = r.t; if (t < H.lock){ c.x = X(P); c.y = P.grounded ? Y(P) : Math.max(0, Math.min(Y(P), B.under(X(P)))); c.y += c.y > 60 ? 16 : 1; const x = c.x * r.f; c.low = c.y > 20 ? 0.3 : 0.5 + 0.95 * clamp((x - 70) / 80); }
      c.k = t < H.falls[0] ? 0.12 * clamp(t / 0.5) : t < H.falls[1] ? lerp(0.12, 1, ((t - H.falls[0]) / (H.falls[1] - H.falls[0])) ** 2) : 1 - ease(clamp((t - 1.6) / 0.5));
      if (two() && !B.acts && !B.rung && t > 1.75){ B.acts = 1; B.put = null; if (X(P) * r.f < -6) r.turn(Math.sign(X(P))); go('snuff'); return; }
      if (t > 2.3){ B.put = null; next(); } return; }
    if (m === 'snip'){ const t = r.t, s = -r.f, c = B.nip ||= { x: X(P), y: 0, k: 0, low: 1.6 }, swing = 0.3 + 0.16 * clamp((Math.abs(c.x) - 150) / 34); if (t < 0.7){ c.x = clamp(X(P), -186, 186); c.y = Y(P) + tall(P) * 0.5; } c.k = t < 0.72 ? 0.25 * clamp(t / 0.5) : t < 0.86 ? lerp(0.25, 1, (t - 0.72) / 0.14) : 1 - ease(clamp((t - 1.25) / 0.5)); B.want = t > 0.25 && t < 1.7 ? 0 : 1;   // (the lamp goes low in the wind of it)
      r.tilt = s * (t < 0.7 ? -0.05 * ease(clamp(t / 0.6)) : t < 0.88 ? lerp(-0.05, swing, ease((t - 0.7) / 0.18)) : swing * (1 - ease(clamp((t - 1.2) / 0.7)))); if (r.done){ B.nip = null; r.tilt = 0; next(); } return; }
    if (m === 'flare'){ if (r.done) trim(); return; }
    if (m === 'trim' || m === 'struck'){
      if (r.C.door > 0.55) B.lost -= RATE; if (m === 'struck'){ if (B.halved && B.phase === 1){ if (r.t > 0.3) half(); return; } if (r.done || (B.took >= H.took || B.lost <= 0) && r.t > 0.4) go('trim', 'trim', B.took >= H.took || B.lost <= 0 ? 3.05 : 1.7); return; }
      if (r.t > 1.7 && r.t < 3.02 && B.lost > 0 && B.took < H.took && r.t > 2.98) r.t = 1.8; if (r.done) bring(); return; }
    if (m === 'half'){ B.want = 0; if (r.done){ B.phase = 2; B.turned = 1; B.dir = B.dir || 1; bring(); } } }
  function half(){ const r = B.rig; go('half'); B.want = 0; r.aim = -Math.PI / 2; say('miniCry2', { at: at(r.eyeAt.x, r.eyeAt.y) }); }
  B.under = x => { const a = Math.abs(x); return a > DOME.step[1][0] ? DOME.step[1][1] : a > DOME.step[0][0] ? DOME.step[0][1] : 0; };
  function ending(P){
    const r = B.rig, t = r.t; if (t > 0.6 && r.f < 0 && r.turnT >= 1) r.turn(1); r.quick = 1.6; r.aim = t > 13.4 ? 0.95 : t > 0.9 ? -1.25 : r.aim;
    if (t > 4) B.dome = clamp((t - 4) / 3.6); r.lit = clamp(1 - (t - 10.2) / 2.4); r.smoke = t < 15; if (t > 12.8) r.asleep = 1;
    const p = B.plug; if (p && !p.down){ p.t += RATE; p.v -= 560 * RATE; p.y += p.v * RATE; p.a += RATE * 3; p.x = lerp(p.x0, DOME.lead, clamp((p.y0 - p.y) / (p.y0 - 5))); if (p.y < 5){ p.y = 5; if (p.v < -60){ say('miniThunk', { at: at(p.x, 2) }); p.v *= -0.28; } else { p.down = 1; p.v = 0; p.a = 0; } } }
    if (r.t >= 22.6 && p && p.down){ B.st = 'dead'; say('miniDead', { mini: B, at: at(DOME.lead, 4) }); } }

  // ---- the light. It goes out through the holes until it meets something, and he is something
  function light(P){
    const r = B.rig, k = clamp((r.C.lamp - 1.1) / 0.8) * B.ray; B.beams.length = 0; B.lit = k; if (k < 0.04) return; const burns = k > 0.8 && B.st !== 'die', w = B.wide > 0.25 ? 3 : 1, px = X(P), py = Y(P), h = tall(P), dark = B.dark();
    for (const b of r.beams){ const c = Math.cos(b.a) * 2, s = Math.sin(b.a) * 2; let x = b.x, y = b.y, n = 0, on = 0; while (n++ < 240 && !solid(x, y)){ if (Math.abs(x - px) < 16 && y > py - 2 && y < py + h + 8 && P.hp > 0 && (TRIAL.at ? atHim(cx + x / 16, floor + y / 16, w * 0.03) : Math.abs(x - px) < 4 + w && y > py + 3 && y < py + h - 4)){ on = 1; break; } x += c; y += s; }
      B.beams.push({ x: b.x, y: b.y, a: b.a, L: n * 2, ex: x, ey: y, i: b.i, on });
      if (on && burns && P.inv <= 0){ const G0 = r.G, dx = G0.x + (py + h / 2 - G0.y) / Math.min(-0.15, Math.sin(dark)) * Math.cos(dark), s0 = Math.sign(dx - px) || 1; if (hurt(P, H.burn[w > 1 ? 1 : 0], P.x - s0, BURN)) say('miniBurned', { at: at(x, y) }); } }   // (and it throws him to where it is dark)
  }
  // moths come in by the curtain. They go to the light, and it does to them what it does
  function moths(){ if (B.lit > 0.8 && (B.mothT -= RATE) <= 0 && B.moths.length < 2){ B.mothT = 3.4 + Math.random() * 3; B.moths.push({ x: 208, y: 96 + Math.random() * 24, t: Math.random() * 6 }); }
    for (const m of B.moths){ m.t += RATE; const g = B.rig.G, d = Math.hypot(g.x - m.x, g.y - m.y) || 1; m.x += ((g.x - m.x) / d * 26 + Math.sin(m.t * 5) * 26) * RATE; m.y += ((g.y - m.y) / d * 26 + Math.cos(m.t * 6.3) * 34) * RATE; if (B.lit > 0.8) for (const b of B.beams){ const u = (m.x - b.x) * Math.cos(b.a) + (m.y - b.y) * Math.sin(b.a); if (u > 0 && u < b.L && Math.abs((m.y - b.y) * Math.cos(b.a) - (m.x - b.x) * Math.sin(b.a)) < 2.4){ m.gone = 1; say('miniMoth', { at: at(m.x, m.y) }); break; } } if (d < 60) m.gone = 1; }
    B.moths = B.moths.filter(m => !m.gone); }

  B.reset = () => { const gone = !!(G.mini && G.mini.nightlantern), r = new NightlanternRig();
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'tend', t: 0, rig: r, want: 1, ray: 1, lit: 0, wide: 0, dir: -1, turned: 0, flip: 0, stopped: 0, acts: 0, rung: 0, n: 0, took: 0, lost: 0, in: 0, put: null, nip: null, plug: null, dome: 0, beams: [], moths: [], mothT: 1.2, flash: 0, away: 0, acc: 0, look: 0, P: null });
    if (gone){ Object.assign(B, { mode: 'fall', phase: 2, dome: 1, want: 0, ray: 0 }); r.half = true; r.bared = true; r.lit = 0; r.asleep = 1; r.spin = r.aim = 0.95; r.play('fall'); r.t = 23.3; r.mix = 1; r.step(RATE); r.settle(); }
    else { r.spin = -0.62; r.play('tend'); r.mix = 1; r.t = 0.1; r.step(RATE); r.settle(); } B.note = Math.floor(r.spin / PT); };

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 36 || Math.abs(P.y - floor - 10) > 24; if (B.D) B.D.show(!far); E = events; B.P = P;
    if (far && !B.active()) return; if (dt <= 0){ if (B.D && !far) B.D.draw(0, P); return; }
    if (B.st === 'fight' || B.st === 'asleep' && (B.in || B.mode === 'seen')){ B.away = P.hp <= 0 || !within(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } } else B.away = 0;
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; think(P); const r = B.rig; r.put = B.put; r.nip = B.nip; B.ray = to(B.ray, B.want, RATE * (B.want ? 1.25 : 4)); B.wide = Math.max(0, B.wide - (B.mode === 'flare' && r.t < 1.7 ? 0 : RATE * 2)); r.step(RATE, said); if (B.st !== 'dead'){ light(P); moths(); }
      const n = Math.floor(r.spin / PT); if (n !== B.note){ B.note = n; if (r.lit > 0) say('miniChime', { at: at(r.G.x, r.G.y), n, soft: B.mode === 'bring' || B.mode === 'trim' }); } }
    B.x = cx; B.look = to(B.look, B.st === 'die' && B.rig.t > 4.8 && B.rig.t < 9 ? 1 : 0, dt * 0.8);                                                       // (the shutter opens: he is shown what is over it)
    B.midX = P.x + clamp((cx - P.x) * 0.6, -7.5, 7.5); B.rise = to(B.rise || 0, B.under(X(P)) / 80, dt * 1.2); B.midY = floor + 5.8 + 1.5 * ease(B.rise) + 6.2 * ease(B.look); if (B.look > 0) B.midX = lerp(B.midX, cx + 3, ease(B.look));
    if (B.D && !far) B.D.draw(dt, P);
  };
  B.go = go; B.open = open; B.bring = bring; B.sweep = sweep; B.trim = trim; B.snuffs = look; B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
