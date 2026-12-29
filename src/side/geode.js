// The Geode (phase 21, build 142; docs/phase21-sheet.md 8): the Vein's miniboss. The guild kept a great rock crab to carry the
// lampstone out ahead of the shift. They hung a lamp before its eyes for it to follow, and lit one on the wall where it was to
// stand. Its own lamp went out, the stone it carried has grown round it, and it is still keeping a little further on.
//   One idea: it runs, and it will not pass a lit lamp. It goes round the ring faster than he can, to wherever is furthest
//   from him, and with every lamp dark he will never have it. One lit lamp cuts the ring: then it can be driven up against the
//   light. Every other lamp he lights makes the stretch it has shorter.
//   Shut, it is rind all round, and a blow is nothing. Caught, with the light before it and him behind it, it goes down and its
//   back opens; the crystal there is the one place a blow tells. It has one blow of its own, its light, all of it at once: told
//   by its blades, one after another. Then it shuts, turns, and goes back through him.
//   At half its rind breaks, and it goes once right round the ring through every light there is, and each goes out. From then
//   whenever it breaks loose it goes through the first lamp it comes to.
//   Its end: the stone comes in two. It stands up out of it and looks round, and its own lamp lights, and every lamp with it.
// It is moved by geode-rig.js, round geode-loop.js; what it and the ring look like is geode-draw.js; the room, regions/ring.js.
import { T, LEVEL, RULE } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsBox } from './hits.js';
import { GeodeRig, POSES, RAD } from './geode-rig.js';
import { RING } from './regions/ring.js';
import { LAP, RUN, TOPY, wrap, ahead, inEnd, low, high, place, whereIs } from './geode-loop.js';
// pixels and seconds. run: how fast it goes, and from half; bolt: breaking loose; mad: the lap; roam: before it is met
export const GEODE = { hp: 30, half: 0.5, run: [156, 186], bolt: 218, mad: 250, roam: 118, accel: 900, brake: 620,
  hold: 94, near: 78, see: 250, slack: 90,       // hold: how far short of a lit lamp it stops. near: how close behind it he has to be, to have caught it. see: how close he is when it goes. slack: how much further off it could be, before it troubles to go
  took: 8, flare: [1.9, 5.8], stay: 7, leave: 1.6, reach: 25, pass: 0.16 };      // took: how much it takes in one catch, before it breaks loose. flare: when, after it has opened. stay: how long it stays open, whatever he does. reach: how near its middle he is, to be rolled over
const H = GEODE, RATE = 1 / 60, ROLLED = 'Rolled over', BURNT = 'Caught in its light', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), OPEN = ['caught', 'open', 'struck', 'flare', 'half'];

export function makeGeode(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'geode'); if (!room) return null;
  const cx = room.x0 + RING.w / 2 * T, floor = room.y0 + RING.foot * T;
  const B = { id: 'geode', name: 'The Geode', room, cx, x: cx, floor, midX: cx, midY: floor + 5, alone: true, dead: ['The Geode is still', 'It has stopped by its lamp. Every lamp here is lit.'], get stageY(){ return floor; } };
  let E = []; const say = (type, more = {}) => E.push({ type, ...more }), at = (x, y) => ({ x: cx + x / 16, y: floor + y / 16 }), two = () => B.phase === 2 ? 1 : 0;
  // its lamps: where each is on the way round, and the name the world knows it by
  B.lamps = RING.lamps.map(([x, y]) => { const X = (x + 0.5 - RING.w / 2) * 8; return { id: (room.tx0 + x) + ',' + (room.ty0 + y), x: X, y: (y - RING.foot) * 8 - 8, c: y > RING.top ? high(X) : low(X) }; });
  const lit = B.isLit = L => RULE.lit.has(L.id);
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 - 0.2 && P.x < room.x1 && P.y > room.y0 && P.y < room.y1;
  const inside = B.inside = P => B.near(P) && P.y > floor - 0.7;             // up in the ring, and not in the way under it
  B.framed = P => inside(P);
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;
  const go = (m, move = m) => { B.mode = m; B.t = 0; if (move) B.rig.play(move); };
  const spot = () => { const p = place(B.c, B.dir), k = B.jolt; return { ...p, x: p.x + k }; };
  // a point of the rig's, in the ring's pixels: with its floor tipped, on the ends
  B.put = q => { const p = B.p, r = B.rig, dx = (q.x * r.f - r.x) * p.f, dy = q.y - RAD, c = Math.cos(p.tilt), s = Math.sin(p.tilt); return { x: p.x + c * dx - s * dy, y: p.y + s * dx + c * dy }; };

  // ---- blows
  const zone = P => { const p = B.p, x = (P.x - cx) * 16, y = (P.y - floor) * 16; return { p, x, y, dx: x - p.x, h: P.h * 16 }; };
  B.tells = () => { const up = OPEN.includes(B.mode) && B.mode !== 'half' && B.rig.C.rise > 0.5, k = B.rig.crownAt && B.put(B.rig.crownAt); return { ring: up && k ? [at(k.x, k.y)] : null }; };   // (hits.js: what is seen to be open)
  function body(P, x0, x1, dmg, events){
    const q = zone(P), p = q.p, C = B.rig.C, open = OPEN.includes(B.mode), up = open && C.rise > 0.5, back = -p.f; if (B.st === 'dead' || B.st === 'die') return false;
    if (q.y > p.y + 66 || q.y + q.h < p.y - RAD) return false; const c0 = p.x + back * 18, c1 = p.x + back * 66, tells = up && x1 > Math.min(c0, c1) && x0 < Math.max(c0, c1) && q.dx * back > -4;
    if (!tells){ if (!hitsBox(B, P, x0, x1, !(x1 < p.x - 36 || x0 > p.x + 36))) return false; events.push({ type: 'miniRind', at: at(p.x + Math.sign(q.dx || 1) * 26, p.y + 4) }); if (B.mode === 'roll') B.rig.stir(6); return true; }
    if (B.mode === 'half') return true; const k = B.put(B.rig.crownAt); B.hp -= dmg; B.took += dmg; B.flash = 0.11; events.push({ type: 'hit', at: at(k.x, k.y), heavy: dmg >= 2 });
    if (B.hp <= 0){ B.hp = 0; die(events); return true; }
    if (B.phase === 1 && B.hp <= H.hp * H.half){ go('half'); return true; }
    if (B.mode === 'open') go('struck'); else say('miniShed', { at: at(k.x, k.y) }); return true; }   // (blow on blow does not hold it: it flares, or breaks loose, all the same)
  function die(events){ B.st = 'die'; go('fall'); events.push({ type: 'miniDie', mini: B, at: at(B.p.x, B.p.y) }); }
  B.strike = (P, reach, dmg, events) => { if (!inside(P)) return false; E = events; const X = (P.x - cx) * 16, f = P.face || 1; return body(P, f > 0 ? X - 8 : X - reach * 16 - 4, f > 0 ? X + reach * 16 + 4 : X + 8, dmg, events); };
  B.slam = (P, radius, dmg, events) => { if (!inside(P)) return false; E = events; const X = (P.x - cx) * 16; return body(P, X - radius * 16, X + radius * 16, dmg, events); };
  function wake(events){ const first = !(G.minimet && G.minimet.geode); B.st = 'fight'; B.away = 0; events.push({ type: 'miniWake', mini: B, first }); }

  // ---- what its moves say
  function said(e, o){
    const r = B.rig, p = B.p, here = at(p.x, p.y), low0 = at(p.x, p.y - RAD); if (e === 'clack') say('miniPlate', { at: here }); else if (e === 'thump') say('miniPlump', { at: low0 }); else if (e === 'step') say('miniClaw', { at: low0 });
    else if (e === 'skid') say('miniSkid', { at: low0 }); else if (e === 'gasp') say('miniShy', { at: here }); else if (e === 'crack') say('miniGape', { at: at(p.x - p.f * 30, p.y + 24) }); else if (e === 'cry') say('miniCry', { at: here });
    else if (e === 'tick') say('miniCount', { at: here, n: ++B.count }); else if (e === 'flare'){ B.lit = 0.34; say('miniFlare', { at: here }); } else if (e === 'shed'){ const k = B.put(r.crownAt); say('miniShed', { at: at(k.x, k.y) }); B.glims.push({ x: k.x, y: k.y, vx: -p.f * (30 + Math.random() * 50), vy: 70 + Math.random() * 50, t: 0, up: p.y > TOPY }); }
    else if (e === 'break'){ say('miniRoar', { at: here }); say('miniSplit', { at: here }); } else if (e === 'shatter') say('miniShatter', { at: at(p.x - p.f * 30, p.y + 28) }); else if (e === 'lid' || e === 'door') say('miniPlate', { at: here, off: 1 }); else if (e === 'split') say('miniSplit', { at: here, last: 1 });
    else if (e === 'clatter') say('miniClatter', { at: at(p.x, p.y - RAD) });
    else if (e === 'bolt') away();
    else if (e === 'lamp'){ B.st = 'dead'; B.t = 0; B.mark = B.dir * (Math.round(wrap(B.c)) + 1); for (const L of B.lamps) say('miniKindle', { id: L.id, at: at(L.x, L.y) }); say('miniKindle', { all: 1, at: at(p.x + p.f * 60, p.y) }); say('miniDead', { mini: B, at: low0 }); } }
  // turned about, and off back the way it came: through whoever is there; and from half, as far as the first lamp that way, and through that
  function away(){ const r = B.rig; r.about(-r.f); B.dir = -B.dir; B.v = 60; const l = two() ? Math.min(LAP, ...B.lamps.filter(lit).map(l => ahead(B.c, l.c, B.dir))) : LAP; B.thru = l < LAP ? 1 : 0; B.must = B.thru ? Math.max(250, l + H.hold + 60) : 250; go('roll'); B.bolt = 250; say('miniBreak', { at: at(B.p.x, B.p.y - RAD) }); }

  // ---- which way is away
  // how far it can go that way: to a lit lamp, or as good as for ever
  const free = dir => { let m = LAP; for (const L of B.lamps) if (lit(L)){ const d = ahead(B.c, L.c, dir); m = Math.min(m, d > LAP - 40 ? LAP : Math.max(0, d - H.hold)); } return m; };
  function look(P){
    const X = (P.x - cx) * 16, Y = (P.y - floor) * 16, h = B.hc = whereIs(X, Y), a = ahead(B.c, h, 1), b = LAP - a, side = a < b ? 1 : -1, d = Math.min(a, b), far = Math.max(a, b), dir = -side, room = free(dir), want = (far - d) / 2;
    return { d, side, dir, room, go: Math.min(room, want), cornered: room < 10, close: !inEnd(B.c) && Math.abs(X - B.p.x) < H.near && Math.abs(Y - (B.p.y - RAD)) < 40 }; }
  function roll(P, top, q){
    const r = B.rig; let rem = q.go, dir = q.dir, end = inEnd(B.c);
    if (B.must > 0){ dir = B.dir; rem = 999; } else if (dir !== B.dir && end){ dir = B.dir; rem = 60; }
    if (dir !== B.dir){ if (B.v > 24) B.v = Math.max(0, B.v - H.accel * RATE); else { r.about(-r.f); B.dir = dir; B.v = 0; say('miniSkid', { at: at(B.p.x, B.p.y - RAD), soft: 1 }); } }
    else { if (!B.thru) rem = Math.min(rem, free(dir)); if (end) rem = Math.max(rem, 60); const w = Math.min(top, Math.sqrt(2 * H.brake * Math.max(0, rem)) + 5); B.v += clamp(w - B.v, -H.accel * 1.6 * RATE, H.accel * RATE); }
    const s = B.v * RATE; move(s); B.bolt = Math.max(0, B.bolt - s); if (B.must > 0){ B.must -= s; if (B.must <= 0){ B.bolt = 0; B.thru = 0; } if (!B.thru && free(B.dir) < 6 && !inEnd(B.c)) B.must = 0; }
    if (B.must <= 0 && !inEnd(B.c) && rem < 3 && dir === B.dir){ B.v = 0; B.bolt = 0; const by = free(B.dir) < 10; if (by && q.d > 150) go('shy'); else go('uncurl'); } }
  // on along the ring by s of its own pixels
  function move(s){
    const r = B.rig, k = place(B.c, B.dir).scale, was = B.c, c = B.c + B.dir * s * k; r.x += s; B.c = wrap(c);
    for (const L of B.lamps) if (lit(L) && (B.thru || B.mode === 'mad') && ahead(was, L.c, B.dir) <= s * k + 0.01){ RULE.lit.delete(L.id); say('miniSnuff', { id: L.id, at: at(L.x, L.y) }); if (B.mode !== 'mad'){ B.thru = 0; B.must = Math.max(B.must, H.hold + 60); } }
    B.p = place(B.c, B.dir); if (B.p.f !== r.f){ r.about(-r.f); r.barA = Math.PI - r.barA; r.barV = 0; B.swivel = -1; }   // its floor has changed sides, and not the way it is going
    B.rum += s; if (B.rum > 26){ B.rum = 0; say('miniRumble', { at: at(B.p.x, B.p.y - RAD), v: B.v }); }
    if (B.end && !B.p.end && B.p.y > TOPY) say('miniPlump', { at: at(B.p.x, B.p.y - RAD) }); B.end = B.p.end; }

  function think(P){
    const r = B.rig, m = B.mode; B.t += RATE; if (B.st === 'dead' || B.st === 'die') return;
    if (B.st === 'asleep'){ if (m === 'roll'){ B.v += clamp(H.roam - B.v, -6, 6); move(B.v * RATE); } return; }   // before it is met it goes round, and round
    const q = look(P), out = m === 'stand' || (m === 'shy' && r.t > 1.75) || (m === 'uncurl' && r.done);
    r.watch = clamp(r.watch + (out && q.d < 330 ? 4 : -4) * RATE, 0, 1);
    if (m === 'roll') return roll(P, B.bolt ? H.bolt : H.run[two()], q);
    if (m === 'mad'){ B.v += clamp(H.mad - B.v, -9, 9); B.left -= B.v * RATE; move(B.v * RATE); if (B.left <= 0 && !inEnd(B.c)){ B.must = 0; B.mode = 'roll'; } return; }
    if (m === 'curl'){ if (r.done){ if (B.turn){ B.turn = 0; r.about(-r.f); B.dir = -B.dir; go('uncurl'); } else { B.v = 0; B.must = 0; B.bolt = 0; B.thru = 0; if (q.dir !== B.dir){ r.about(-r.f); B.dir = q.dir; } go('roll'); } } return; }
    if (m === 'uncurl' || m === 'shy'){ if (r.done) go('stand'); else if (!(m === 'shy' && r.t > 1)) return; }
    if (B.mode === 'stand' || m === 'shy'){ if (q.cornered || q.go < 30){ if (q.close){ if (B.dir === q.dir){ B.took = 0; B.flares = 0; B.open = 0; go('caught'); } else { B.turn = 1; go('curl'); } } }
      else if (q.d < H.see || q.go > H.slack) go('curl'); return; }
    // ---- caught
    if (OPEN.includes(m)) B.open += m === 'caught' || m === 'half' ? 0 : RATE;
    if (m === 'half'){ if (r.done){ B.phase = 2; lap(); } return; }
    if (!r.done && m !== 'open') return; if (m !== 'open') go('open');
    const X = (P.x - cx) * 16 - B.p.x, by = Math.abs(X) < 96 && Math.abs((P.y - floor) * 16 - B.p.y + RAD) < 60;
    if (B.took >= H.took || B.open > H.stay || (!by && B.open > 1.2)){ go('bolt'); return; }
    if (B.flares < 2 && B.open > H.flare[B.flares] - two() * 0.5 && by){ B.flares++; B.count = 0; go('flare'); } }
  // at half: shut, and right round, through every light there is. What came off it stays where it fell
  function lap(){ const r = B.rig; for (const b of r.loose) B.litter.push({ n: b.n, ...B.put({ x: b.x * r.f, y: b.y }), r: b.r * r.f, f: r.f * (b.flip ? -1 : 1), ox: b.ox, oy: b.oy }); r.loose = []; r.play('curl'); r.t = 0.2; B.mode = 'mad'; B.left = LAP + 40; B.v = 0; B.hush = 0.42; say('miniMad', { at: at(B.p.x, B.p.y) }); }

  // ---- what hurts: the weight of it, and its light
  function bites(P){
    const q = zone(P), p = q.p; if (P.hp <= 0 || !inside(P)) return; const dx = q.dx, dy = clamp(p.y, q.y, q.y + q.h) - p.y, d = Math.hypot(Math.max(0, Math.abs(dx) - 5), dy);
    if (P.roll > 0) B.pass = H.pass;                                        // a roll takes him through it, all of the roll and a moment more
    if (B.pass <= 0 && (B.mode === 'roll' || B.mode === 'mad') && B.v > 50 && d < H.reach && hurt(P, B.bolt || B.mode === 'mad' ? 2 : 1, cx + (p.x - Math.sign(dx || 1) * 4) / 16, ROLLED)) say('miniOverrun', { at: at(q.x, q.y + 12) });
    if (B.lit > 0 && d < (B.rig.reach || 0) && hurt(P, 2, cx + p.x / 16, BURNT)) B.lit = 0;
    // it is there: he does not stand in the middle of it
    if (OPEN.includes(B.mode) && B.st === 'fight' && P.roll <= 0 && q.y < p.y + 20 && Math.abs(dx) < 22) P.x += Math.sign(dx || -p.f) * Math.min(22 - Math.abs(dx), 2.2) / 16; }

  B.reset = () => { const gone = G.mini && G.mini.geode, r = new GeodeRig(); for (const L of B.lamps) if (gone) RULE.lit.add(L.id);
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, mode: 'roll', t: 0, rig: r, c: high(60), dir: 1, v: 0, jolt: 0, took: 0, open: 0, flares: 0, count: 0, lit: 0, must: 0, bolt: 0, thru: 0, turn: 0, left: 0, hush: 0, swivel: 1, rum: 0, end: false, flash: 0, away: 0, acc: 0, litter: [], glims: [], pass: 0, darken: !gone, hc: 0 });
    if (gone){ const k = Math.abs(G.mini.geode) > 1 ? G.mini.geode : low(100) + 1; B.dir = Math.sign(k); B.c = Math.abs(k) - 1; if (inEnd(B.c)) B.c = low(100); }
    B.p = place(B.c, B.dir); r.f = B.p.f; r.play(gone ? 'fall' : 'roll'); r.mix = 1; if (gone){ for (let t = 0; t < 13.2; t += 1 / 30) r.step(1 / 30); r.t = 13; } else for (let k = 0; k < 30; k++) r.step(RATE); };

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 36 || Math.abs(P.y - floor - 6) > 22; if (B.D) B.D.show(!far); E = events;
    if (B.darken){ B.darken = false; for (const L of B.lamps) if (lit(L)){ RULE.lit.delete(L.id); say('miniSnuff', { id: L.id, still: 1, at: at(L.x, L.y) }); } }   // and its lamps are dark again
    if (far && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; }
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !inside(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } }
    if (B.st === 'asleep' && P.hp > 0 && inside(P)) wake(events);
    B.flash = Math.max(0, B.flash - dt); B.lit = Math.max(0, B.lit - dt); B.pass = Math.max(0, B.pass - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; const r = B.rig, x0 = r.x; let still = false;
      if (B.mode === 'mad' && B.hush > 0){ B.hush -= RATE; still = true; if (B.hush <= 0) r.play('roll'); } if (!still) think(P);
      const x1 = r.x, f1 = r.f; r.step(RATE, said); if (r.move !== 'roll' && B.st !== 'dead' && r.f === f1 && r.move !== 'fall'){ const s = r.x - x1; if (s && !B.p.end){ B.c = wrap(B.c + B.dir * s); B.p = place(B.c, B.dir); } }   // (what a move carries it: the same along the floor)
      B.swivel = Math.min(1, B.swivel + RATE / 0.09); const L = B.lamps.find(L => lit(L) && Math.abs(L.x - B.p.x) < 130 && Math.abs(L.y - B.p.y) < 90); r.blaze = clamp(r.blaze + ((L && r.C.curl > 0.9 ? clamp(1.3 - Math.abs(L.x - B.p.x) / 80, 0, 1) : 0) - r.blaze) * 0.2, 0, 1); }
    for (const g of B.glims){ g.t += dt; const fl = g.up ? TOPY : 0; if (g.y > fl || g.vy > 0){ g.vy -= 430 * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.y <= fl){ g.y = fl; g.vy = 0; } } else g.x += Math.sign(g.vx) * 52 * dt; } B.glims = B.glims.filter(g => g.t < 3.4);   // the small ones that lived in the crystal: off into the dark
    B.x = cx + B.p.x / 16; B.mapY = floor + B.p.y / 16; { const up = clamp((P.y - floor) / (TOPY / 16), 0, 1); B.midY = floor + 4.4 + up * 4.4; B.midX = P.x + 1.6 + clamp((B.x - P.x) * 0.5, -7.5, 7.5); }   // the view: between the two of them; both galleries, and the floor he is on clear of the bar
    if (B.st === 'fight') bites(P); if (B.D) B.D.draw(dt, P);
  };
  B.place = (c, dir) => { B.c = c; B.dir = dir; B.p = place(c, dir); B.end = B.p.end; if (B.rig.f !== B.p.f) B.rig.f = B.p.f; };   // (for the tests)
  B.free = free; B.look = look; B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
