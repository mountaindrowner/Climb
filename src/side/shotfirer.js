// The Shot-firer (phase 21, build 140; docs/phase21-sheet.md 11): the Hollow's miniboss. At every level the guild went down
// he blew the way open ahead of them. At the bottom there is nothing left to blow. He has not stopped.
//   One idea: his charges go off at the end of a burning fuse, and its length is the time. He kneels and rams one home in a
//   ridge (then a blow tells); backs off paying out fuse; lights it; and shuts his helmet down before it goes (then a blow
//   rings off). The blast goes out level across the room. Cut the fuse ahead of the spark, with a blow or an arrow, or be
//   down in a rut, and crouched, when it goes (regions/powderroom.js).
//   A fuse that is cut puzzles him, and he goes and takes the stick back. He has five to use, and keeps the sixth.
//   The props: one stands by each charge but the far one's (SPANS), and a charge brings that third of the roof down. Struck as
//   he backs off, he lights it where he stands: too near, and it comes down on him.
//   At half he catches, slings his rod, and lights two at once from his own hands, a fuse each way.
//   With no charge left he comes after whoever is there, with the rod, or his hands.
// He is moved by shotfirer-rig.js; what he and his room look like is shotfirer-draw.js.
import { T, LEVEL } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { ShotfirerRig } from './shotfirer-rig.js';
import { POWDER, RUTS, RUT, PROPS, RIDGES, vault } from './regions/powderroom.js';
// in pixels, but for the times
export const SHOT = {
  hp: 56, half: 0.5, limit: 138, roof: 5, cold: 0.5,            // roof: what it does to him when it comes down on him. cold: how much of a blow tells when he is not at his work (TELLS)
  spans: [[-150, -30], [-58, 58], [30, 150]], of: [0, 1, 1, 2], // spans: what of the floor each prop's third of the roof falls on. of: which prop each ridge is by
  set: [1.35, 1.9], back: 1.35, off: 112, near: 40, walk: [1.5, 2], hunt: [2.1, 2.5],        // set: how fast he does it, before half and after; back, walk, hunt: how fast he goes; off: how far from the charge he lights it; near: how far from it he kneels
  burn: [2.8, 0.2, 1.5], two: [1.7, 2.6],                      // burn: how long a fuse of full length burns, how much less for each that has gone off or been cut (he learns), and the least there ever is. two: the two he lights at once
  shut: 0.5, blast: [7, 62], jab: [12, 92, 25, 54], slap: 66,   // shut: how long before it goes he shuts himself down. blast, jab: how high they are over the floor, from and to (jab: how far ahead first)
  reel: 4, cool: [1.9, 1.4], rest: [0.55, 0.35], leave: 1.2,    // reel: blows, one on another, that put him off what he is doing
};
// when a blow tells in full: he is on his knees at it, or thinking, or under the roof. He does not leave off for it
export const TELLS = ['set', 'fetch', 'cut', 'under', 'struck'];
const H = SHOT, RATE = 1 / 60, BLAST = 'Caught in the blast', ROD = 'Struck with his rod', HANDS = 'Struck by his hands', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rutAt = x => RUTS.some(([a, b]) => x > a && x < b);
// the one that is burning when he is first come down to from the camp: in the circles' own columns, and how fast it burns (pixels a second)
export const FIRST = { from: 43.5, to: 58.5, v: 30, sees: [57, 82], far: [40, 60] };

export function makeShotfirer(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'shotfirer'); if (!room) return null;
  const cx = (room.tx0 + POWDER.mid) * T, floor = room.y0 + POWDER.floor * T, x1 = room.x1 + 0.4, ci = LEVEL.rooms.find(r => r.name === 'circles'), cf = ci.y0 + POWDER.floor * T;
  const B = { id: 'shotfirer', name: 'The Shot-firer', room, cx, x: cx, floor, dead: ['The Shot-firer is still', 'His last charge has opened the roof. You can climb up through it to the water.'], get stageY(){ return floor; }, view: 5.95 };
  let E = [], fxs = null; const say = (type, more = {}) => E.push({ type, ...more }), wx = x => cx + x / 16, wy = y => floor + y / 16, at = (x, y) => ({ x: wx(x), y: wy(y) }), k2 = () => B.phase === 2 ? 1 : 0;
  B.alone = true;
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 && P.x < x1 && P.y > floor - 1.3 && P.y < room.y1 - 0.4;
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;

  const go = (m, move = m, rate = 1) => { B.mode = m; B.t = 0; B.told = 0; B.took = 0; const r = B.rig; r.rate = r.pace = rate; if (r.move !== move || !['stand', 'walk'].includes(move)) r.play(move); };
  const stand = (rest = H.rest[k2()]) => { B.rest = rest; go('stand'); };
  const spare = () => B.rig.sticks + B.rig.held - 1;             // how many he has to use: he keeps the sixth
  const burning = () => B.fuses.filter(F => F.lit && !F.cut), soonest = () => Math.min(99, ...burning().map(F => Math.abs(F.b - F.at) / F.v));
  const line = (i, a) => { const F = { i, a, at: a, b: RIDGES[i], v: 30, lit: 0, cut: 0, end: null, paying: 0 }; B.fuses.push(F); return F; };
  // where he kneels for a charge: on whichever side of it leaves him room to back off, the nearer of the two
  const side = i => { const g = RIDGES[i], L = [-1, 1].filter(f => Math.abs(g - f * H.near) <= H.limit && Math.abs(g - f * 100) <= H.limit); return L.sort((a, b) => Math.abs(g - a * H.near - B.rig.wx) - Math.abs(g - b * H.near - B.rig.wx))[0]; };
  const kneel = (i, job) => { const f = side(i); B.job = { ...job, i, f, x: RIDGES[i] - f * H.near }; go('walk', 'walk', H.walk[k2()]); };
  // which: one whose ridge is still there, if there is one; and not the same again
  const pick = () => { const L = B.ridges.map((o, i) => i).filter(i => !B.ridges[i].charge && i !== B.last), up = L.filter(i => B.ridges[i].up), Q = up.length ? up : L; return Q[Math.random() * Q.length | 0]; };
  const PAIRS = [[0, 2], [1, 3], [0, 3]];
  function next(P){
    const r = B.rig, n = spare(), left = B.ridges.findIndex(o => o.charge && o.cut); B.job = null;
    if (left >= 0) return kneel(left, { what: 'fetch' });
    if (B.phase === 2 && n >= 2){ const L = PAIRS.map(p => [p, p.filter(i => B.ridges[i].up).length + Math.random()]).sort((a, b) => b[1] - a[1])[0][0], q = L.slice().sort((a, b) => Math.abs(RIDGES[a] - r.wx) - Math.abs(RIDGES[b] - r.wx)); B.pair = q; return kneel(q[0], { what: 'set' }); }
    if (n >= 1){ B.pair = null; const i = pick(); B.last = i; return kneel(i, { what: 'set' }); }
    go('hunt', 'walk', H.hunt[k2()]); }
  // the match goes down: from here it burns at a pace that gives him who sees it the time
  const lightUp = () => { const L = B.fuses.filter(F => !F.lit && !F.cut); L.forEach((F, k) => { const d = Math.abs(F.b - F.at), full = B.phase === 2 && L.length > 1 ? H.two[(k + B.turn) % 2] : Math.max(H.burn[2], (H.burn[0] - H.burn[1] * B.gone) * Math.min(1, d / 90)); F.lit = 1; F.paying = 0; F.v = d / full; say('miniLight', { at: at(F.at, 3) }); }); B.turn++; };

  // ---- what of his hurts: the blast, level across the room and over the ruts; the rod; his hands on the floor
  const zone = (a, b, y0, y1, why, t = 0.1, from = 0) => B.hz.push({ x0: Math.min(a, b), x1: Math.max(a, b), y0, y1, why, t, from, n: why === BLAST ? 2 : 1 });
  function blow(F){
    const o = B.ridges[F.i], r = B.rig; F.out = 1; o.charge = 0; o.cut = 0; o.up = 0; B.gone++; B.fuses = B.fuses.filter(q => q !== F); say('miniBlast', { at: at(F.b, 14) }); if (B.D) B.D.blast(F.b); zone(-204, 240, H.blast[0], H.blast[1], BLAST, 0.34, F.b);
    const p = H.of[F.i], S = H.spans[p]; let on = false; if (!B.props[p].down){ B.props[p].down = 1; on = r.wx > S[0] && r.wx < S[1]; say('miniRoof', { at: at(PROPS[p], 90), on }); if (B.D) B.D.crush(p, on ? r : null); }
    if (B.st !== 'fight' || B.mode === 'half') return;
    if (on){ B.hp = Math.max(1, B.hp - H.roof); B.flash = 0.16; B.took = 0; turning(); go('under'); say('hit', { at: at(r.wx, 60), heavy: true }); }
    else if (!shut()){ B.hp = Math.max(1, B.hp - 1); B.flash = 0.11; go('struck'); } }
  const shut = () => (B.mode === 'brace' && B.rig.C.shut > 0.5) || B.mode === 'clang';
  const turning = () => { if (!B.halved && B.hp <= H.hp * H.half) B.halved = true; };   // (he finishes what he is about, and then it is half)

  // ---- blows. A blow that lands on him is spent on him; one that does not may cut a fuse
  B.tells = () => ({ line: !shut() && TELLS.includes(B.mode) });   // (hits.js: what is seen to be open)
  function body(dmg, dir, events){
    const r = B.rig, p = at(r.wx + r.f * 8, 52); if (B.st === 'dead' || B.st === 'die') return false; if (B.st === 'asleep') wake(events); if (B.mode === 'half') return true;
    if (shut()){ events.push({ type: 'miniOff', at: at(r.wx + r.f * 6, 56) }); if (B.mode === 'brace'){ B.kept = r.t; go('clang'); } else if (r.t > 0.12) r.t = 0; return true; }
    const full = TELLS.includes(B.mode); B.hp -= dmg * (full ? 1 : H.cold); B.flash = full ? 0.11 : 0.05; B.took += dmg; B.sore = 1.4; if (full) r.H.core = Math.min(4, r.H.core + 0.8); events.push({ type: 'hit', at: p, heavy: full && dmg >= 2 }, { type: 'miniChip', at: p, cold: !full });
    if (B.hp <= 0){ B.hp = 0; die(events); return true; }
    turning(); if (B.halved && B.phase === 1 && !burning().length && B.mode !== 'under'){ half(); return true; }
    if (B.mode === 'back'){ lit(1.35); return true; }             // struck as he backs off: he lights it where he is
    if (B.took >= H.reel && ['stand', 'wait', 'hunt', 'eye'].includes(B.mode)) reel();
    return true; }
  const lit = (rate = 1.2) => { for (const F of B.fuses) F.paying = 0; go('light', 'light', rate); };
  function reel(){ const r = B.rig; B.took = 0; B.was = B.mode; if (r.held){ r.held = 0; r.sticks = Math.min(6, r.sticks + 1); } go('struck'); }
  function half(){ const r = B.rig; B.phase = 2; B.took = 0; if (r.held){ r.held = 0; r.sticks++; } for (const F of B.fuses) if (!F.lit){ B.ridges[F.i].cut = 1; } B.fuses = B.fuses.filter(F => F.lit && !F.cut); go('half'); }
  function die(events){ const r = B.rig; B.st = 'die'; B.fuses = []; for (const o of B.ridges){ o.charge = 0; o.cut = 0; } r.hot = 1.4; if (r.held) r.held = 0; r.sticks = Math.max(1, r.sticks); B.hz = []; go('struck'); events.push({ type: 'miniDie', mini: B, at: at(r.wx, 56) }); }
  // a fuse, cut: anywhere on it that the spark has still to come to. The spark runs on to the cut, and goes out
  const cut = (a, b, events) => { let any = false; for (const F of B.fuses){ if (F.cut || F.out) continue; const d = Math.sign(F.b - F.at) || 1, lo = Math.min(F.at, F.b) - 4, hi = Math.max(F.at, F.b) + 5; if (b < lo || a > hi) continue; F.cut = 1; F.paying = 0; F.end = clamp(d > 0 ? Math.max(a, F.at) : Math.min(b, F.at), Math.min(F.at, F.b), Math.max(F.at, F.b)); B.ridges[F.i].cut = 1; B.gone++; events.push({ type: 'miniSnip', at: at(F.end, 4) }); any = true; } return any; };
  const wide = () => ['set', 'fetch', 'under', 'brace', 'clang', 'half'].includes(B.mode) ? [26, 86] : [22, 104];
  B.strike = (P, reach, dmg, events) => { if (P.x < room.x0 || P.x > x1) return false; const px = (P.x - cx) * 16, lo = (P.y - floor) * 16, hi = lo + 40, f = P.face || 1, a = f > 0 ? px - 8 : px - reach * 16 - 4, b = f > 0 ? px + reach * 16 + 4 : px + 8, r = B.rig, [w, h] = wide();
    if (hitsAhead(B, P, reach, r.wx + w > a && r.wx - w < b && lo < h && hi > 0) && body(dmg, f, events)) return true;
    return B.st === 'fight' && lo < (reach < 1 ? 22 : 13) && cut(a, b, events); };   // (an arrow goes over it breast high, and that will do)
  B.slam = (P, radius, dmg, events) => { if (P.x < room.x0 || P.x > x1) return false; const px = (P.x - cx) * 16, lo = (P.y - floor) * 16, w = radius * 16, r = B.rig, [w2, h] = wide(); let any = false; if (lo < -30) return false;
    if (hitsRound(B, P, radius, Math.abs(px - r.wx) < w + w2 && lo < h)) any = body(dmg, Math.sign(r.wx - px) || 1, events); if (B.st === 'fight' && lo < 20) any = cut(px - w, px + w, events) || any; return any; };
  function wake(events){ const first = !(G.minimet && G.minimet.shotfirer); B.st = 'fight'; B.away = 0; B.sour = 0; events.push({ type: 'miniWake', mini: B, first }); stand(first ? 0.9 : 0.4); }

  function said(e){
    const r = B.rig, f = r.f; if (e === 'take' && B.st !== 'die') say('miniTake', { at: at(r.wx, 56) });
    else if (e === 'put'){ const o = B.job && B.ridges[B.job.i]; if (o){ o.charge = 1; o.cut = 0; } }
    else if (e === 'ram') say('miniRam', { at: at(r.wx + f * H.near, 10) });
    else if (e === 'touch'){ if (B.st === 'fight') lightUp(); }
    else if (e === 'slap'){ say('miniSlap', { at: at(r.wx, 0) }); if (B.st === 'fight'){ zone(r.wx - H.slap, r.wx + H.slap, -20, 24, HANDS, 0.1, r.wx); if (B.mode === 'two') lightUp(); } }
    else if (e === 'shut') say('miniVisor', { at: at(r.wx, 60) });
    else if (e === 'grab'){ const o = B.job && B.ridges[B.job.i]; if (o){ o.charge = 0; o.cut = 0; B.fuses = B.fuses.filter(F => F.i !== B.job.i); } say('miniTake', { at: at(r.wx, 40) }); }
    else if (e === 'whoosh') say('miniTell', { at: at(r.wx, 40) });
    else if (e === 'ramhit'){ say('miniWhoosh', { at: at(r.wx + f * 50, 42) }); if (B.st === 'fight') zone(r.wx + f * H.jab[0], r.wx + f * H.jab[1], H.jab[2], H.jab[3], ROD, 0.09, r.wx); }
    else if (e === 'chips') say('miniChip', { at: at(r.wx, 60), n: 2 });
    else if (e === 'burst'){ r.slung = 1; say('miniRoar', { at: at(r.wx, 60) }); say('miniBurst', { at: at(r.wx, 60) }); }
    else if (e === 'heave'){ say('miniHeft', { at: at(r.wx, 60) }); if (B.D) B.D.heave(r); }
    else if (e === 'knee') say('miniPaw', { at: at(r.wx, 0), n: 2 });
    else if (e === 'door') say('miniTink', { at: r.cageAt ? at(r.cageAt.x, r.cageAt.y) : at(0, 0), d: 1 });
    else if (e === 'bird'){ const c = r.world(r.cageOut); B.bird = { t: 0, ox: c.x, oy: c.y, x: c.x, y: c.y, f: 1, fly: 1 }; say('miniBird', { at: at(c.x, c.y) }); }
    else if (e === 'wick') say('miniLight', { at: at(r.wx + f * 40, 80) });
    else if (e === 'last'){ B.props[2].down = 1; B.hole = 0.001; say('miniBlast', { at: at(132, 110), last: true }); say('miniRoof', { at: at(132, 100) }); if (B.D) B.D.last(); } }

  B.reset = () => { const gone = !!(G.mini && G.mini.shotfirer), r = new ShotfirerRig(); r.x = r.x0 = -30;
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'stand', t: 0, rest: 0.6, rig: r, ridges: RIDGES.map(x => ({ x, up: gone ? 0 : 1, charge: 0, cut: 0 })), props: PROPS.map((x, k) => ({ x, down: gone && k === 2 ? 1 : 0 })), fuses: [], pair: null, last: -1, job: null, gone: 0, turn: 0, took: 0, sore: 0, sour: 0, kept: 0, was: '', hz: [], flash: 0, away: 0, acc: 0, told: 0, hole: 0, bird: null, quiet: 0 });
    if (gone){ r.x = r.x0 = 98; r.sticks = 1; r.burn = 0.3; r.slung = 1; B.hole = 9; r.play('fall'); for (let k = 0; k < 800; k++) r.step(RATE); r.free = { t: 0 }; B.bird = { t: 99, ox: 0, oy: 0, x: r.crown.x, y: r.crown.y, f: 1, fly: 0 }; } else for (let k = 0; k < 10; k++) r.step(RATE);
    if (!B.first) B.first = { st: gone ? 'done' : 'wait', at: FIRST.from }; if (B.D) B.D.fresh(); };

  const slapped = () => k2() ? 0.95 : 0.85;
  function think(P, dt){
    const r = B.rig, m = B.mode, X = (P.x - cx) * 16, d = X - r.wx, ad = Math.abs(d), dir = Math.sign(d) || r.f; B.t += dt; B.sore = Math.max(0, B.sore - dt); if (B.sore <= 0) B.took = 0; B.cool = Math.max(0, (B.cool || 0) - dt); r.hot = B.st === 'die' ? 1.2 : k2() ? 1.5 : 0; r.burn = 0.3 + 0.7 * B.hp / H.hp;
    const face = f => { if (r.f !== f && r.turnT >= 1) r.turn(f); return r.f === f && r.turnT >= 1; };
    if (B.st === 'die'){ // he goes to the place he had marked for it, and then it is the sixth
      if (m === 'struck'){ if (r.done) go('last', 'walk', 1.9); } else if (m === 'last'){ const q = 98 - r.wx; if (Math.abs(q) < 4){ if (face(1)) go('fall'); else r.pace = 0; } else if (face(Math.sign(q))) r.pace = 1.9; else r.pace = 0; }
      else if (m === 'fall' && r.t > 8.7 && !B.told){ B.told = 1; B.st = 'dead'; say('miniDead', { mini: B, at: at(r.wx - 40, 4) }); } return; }
    if (B.st !== 'fight'){ if (B.mode !== 'stand') stand(); return; }
    const clear = (P.y - floor) * 16 < 70, low = rutAt(X);
    // come too near, and he strikes: with the rod in front of him, or his hands on the floor to either side
    const strike = () => { if (!clear || B.cool > 0 || ad > 100) return false; const rod = !k2() && !low && ad > 14 && ad < 84; if (!rod && ad > H.slap - 6) return false; if (rod && !face(dir)) return true; B.cool = H.cool[k2()]; if (rod) go('jab', 'jab', 1.05); else go('slap', 'two', slapped()); return true; };
    if (m === 'stand'){ B.rest -= dt; if (B.rest > 0) return; if (B.halved && B.phase === 1){ half(); return; } if (B.sour && strike()){ if (B.mode !== 'stand') B.sour = 0; return; } B.sour = 0; next(P); }
    else if (m === 'walk'){ const J = B.job, q = J.x - r.wx, s = Math.sign(q); if (B.pair) for (const F of B.fuses) if (F.paying) F.a = F.at = clamp(r.wx, -H.limit, H.limit);
      if (Math.abs(q) < 3 || B.t > 6){ r.pace = 0; if (face(J.f)) go(J.what, J.what, J.what === 'set' ? H.set[k2()] : 1.15); } else if (face(s)) r.pace = Math.min(H.walk[k2()], 0.4 + Math.abs(q) / 14); else r.pace = 0; }
    else if (m === 'set'){ if (r.done){ B.sour = 1; const J = B.job, F = line(J.i, r.wx + J.f * 22); F.paying = 1; if (B.pair && B.pair[0] === J.i && B.pair[1] !== J.i){ const j = B.pair[1]; B.pair = [j, j]; B.both = [J.i, j]; return kneel(j, { what: 'set' }); }
        if (B.pair){ go('middle', 'walk', H.walk[1]); return; } go('back', 'back', H.back); } }
    else if (m === 'back'){ const F = B.fuses[0]; if (!F || F.cut) return puzzled(); F.a = F.at = clamp(r.wx + r.f * 22, Math.min(F.b, r.wx), Math.max(F.b, r.wx)); if (Math.abs(r.wx - F.b) >= H.off || Math.abs(r.wx) >= H.limit) lit(); }
    else if (m === 'middle'){ const L = B.fuses.filter(F => !F.cut); if (!L.length) return puzzled(); const to = L.length > 1 ? (L[0].b + L[1].b) / 2 : r.wx + Math.sign(r.wx - L[0].b) * (Math.abs(r.wx - L[0].b) < 84 ? 20 : 0), q = clamp(to, -H.limit, H.limit) - r.wx; for (const F of L) F.a = F.at = r.wx + Math.sign(F.b - r.wx) * Math.min(34, Math.abs(F.b - r.wx)); if (Math.abs(q) < 3 || B.t > 4) go('two', 'two', 1); else if (face(Math.sign(q))) r.pace = H.walk[1]; else r.pace = 0; }
    else if (m === 'light' || m === 'two'){ if (!B.told && soonest() <= H.shut - 0.1 && r.t > 1.3){ go('brace'); } else if (r.done) go('wait', 'stand'); }
    else if (m === 'wait'){ const s = soonest(); if (s > 90) return puzzled(); if (s <= H.shut) go('brace'); else if (s > 1 && (B.sore > 0 || ad < 84 && dir === r.f) && strike()) return; else if (r.f !== Math.sign(burning()[0].b - r.wx) && ad > 90) face(-r.f); }
    else if (m === 'brace'){ const s = soonest(); if (s < 90 && r.t > 1.45) r.t = 1.45; if (r.done){ B.sour = 1; puzzled(); } }   // (shut until the last of them has gone)
    else if (m === 'clang'){ if (r.done){ go('brace'); r.mix = 1; r.t = soonest() < 90 ? Math.max(0.3, Math.min(1.4, B.kept)) : 1.6; } }
    else if (m === 'cut'){ if (r.done || (B.took >= 5 && r.t > 0.6)){ B.sour = 1; stand(0.05); } }
    else if (m === 'hunt'){ if (B.halved && B.phase === 1){ half(); return; } if (B.ridges.some(o => o.charge) || spare() > 0) return stand(0); const want = low ? 24 : k2() ? 40 : 66, q = clamp(X - dir * want, -H.limit, H.limit) - r.wx; if (ad < (k2() || low ? 58 : 82) && B.cool <= 0 && strike()) return; if (Math.abs(q) > 6 && ad > want && face(Math.sign(q))) r.pace = H.hunt[k2()]; else { r.pace = 0; if (r.move === 'walk'){ go('eye', 'stand'); } } }
    else if (m === 'eye'){ if (B.halved && B.phase === 1){ half(); return; } if (strike()) return; if (ad > 14) face(dir); if (B.t > 0.45) go('hunt', 'walk', H.hunt[k2()]); }
    else if (m === 'struck'){ if (r.done){ if (burning().length) go('wait', 'stand'); else { B.sour = 1; B.cool = Math.min(B.cool, 0.1); loose(); stand(0.05); } } }
    else if (m === 'under'){ if (r.done){ loose(); stand(0.2); } }
    else if (m === 'half'){ if (r.done){ B.took = 0; stand(0.1); } }
    else if (r.done){ if (burning().length) go('wait', 'stand'); else stand(); } }
  // what he had laid and not lit when he was put off it, he takes up again
  const loose = () => { for (const F of B.fuses) if (!F.lit) B.ridges[F.i].cut = 1; B.fuses = B.fuses.filter(F => F.lit); };
  // it has not gone off. He cannot think why
  const puzzled = () => { loose(); if (B.halved && B.phase === 1){ half(); return; } if (B.ridges.some(o => o.cut)){ const F = B.fuses.find(q => q.cut), r = B.rig, f = F ? Math.sign(F.b - r.wx) || r.f : r.f; if (r.f !== f){ r.turn(f); } go('cut', 'cut', k2() ? 1.7 : 1.3); } else stand(); };

  function burns(dt){ for (const F of B.fuses.slice()){ if (!F.lit || F.out) continue; const d = Math.sign(F.b - F.at) || 1; if (F.cut){ if (F.at !== F.end){ F.at += d * F.v * dt; if ((F.end - F.at) * d <= 0){ F.at = F.end; F.dead = 1; } } else F.dead = 1; continue; } F.at += d * F.v * dt; B.fizz = (B.fizz || 0) - dt; if (B.fizz <= 0){ B.fizz = 0.16; say('miniFizz', { at: at(F.at, 3), left: Math.abs(F.b - F.at) / F.v }); } if ((F.b - F.at) * d <= 0){ F.at = F.b; blow(F); } } }
  function bites(P, dt){ const X = (P.x - cx) * 16, y = (P.y - floor) * 16, h = P.h * 16; for (const z of B.hz){ if (!z.hit && X > z.x0 - 4 && X < z.x1 + 4 && y < z.y1 && y + h > z.y0) z.hit = hurt(P, z.n, wx(z.from), z.why); z.t -= dt; } B.hz = B.hz.filter(z => z.t > 0); }
  // the bird: about the room, and home to the crown of his helmet
  function flies(dt){ const b = B.bird, C = B.rig.crown; if (!b) return; b.t += dt; const u = b.t; if (u < 6.6){ const k = clamp(u / 1.2, 0, 1), a = u * 1.35, h = B.rig.wx - 60; let x = b.ox + (h + Math.sin(a) * 84 - b.ox) * k, y = b.oy + (100 + Math.sin(a * 2.1) * 13 - b.oy) * k * k * (3 - 2 * k); if (u > 5.4){ const z = (u - 5.4) / 1.2, e = z * z * (3 - 2 * z); x += (C.x - x) * e; y += (C.y + 1 - y) * e; } b.f = x >= b.x ? 1 : -1; b.x = x; b.y = y; b.fly = 1; } else { b.fly = 0; b.x = C.x; b.y = C.y; } }
  // ---- before he is met: from the camp's way down, a spark on its way along the floor to a ridge; and what it does
  function first(P, dt){ const q = B.first, c = (P.x - ci.x0) / T, y = P.y - cf; if (q.st === 'done') return; if (B.st !== 'asleep' || (G.minimet && G.minimet.shotfirer)){ if (q.st === 'wait') q.st = 'done'; return; }
    if (q.st === 'wait'){ if (P.hp > 0 && c > FIRST.sees[0] && c < FIRST.sees[1] && y > -1.2 && P.y < ci.y1) q.st = 'lit'; return; }
    if (q.st === 'lit'){ q.at += FIRST.v / 8 * dt; q.fz = (q.fz || 0) - dt; if (q.fz <= 0){ q.fz = 0.16; say('miniFizz', { at: { x: ci.x0 + q.at * T, y: cf + 0.2 }, left: 1 }); } if (q.at >= FIRST.to){ q.st = 'blown'; q.t = 0; const p = { x: ci.x0 + FIRST.to * T, y: cf + 0.8 }; say('miniBlast', { at: p }); if (B.D) B.D.blast((p.x - cx) * 16, (cf - floor) * 16, [(ci.x0 + FIRST.far[0] * T - cx) * 16, (ci.x0 + FIRST.far[1] * T - cx) * 16]); } }
    else if (q.st === 'blown'){ q.t += dt; if (q.t < 0.34 && !q.hit && c > FIRST.far[0] && c < FIRST.far[1] && y * 16 < H.blast[1] && (y + P.h) * 16 > H.blast[0]) q.hit = hurt(P, 1, ci.x0 + FIRST.to * T, BLAST); if (q.t > 1) q.st = 'done'; } }

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 40 || Math.abs(P.y - floor) > 26, by = ci && P.x > ci.x0 - 2 && P.x < ci.x0 + 55 && Math.abs(P.y - cf - 4) < 14; if (B.D) B.D.show(!far, by, !!(G.mini && G.mini.shotfirer)); E = events; fxs = fx; if (dt > 0 && by) first(P, dt);
    if (far && !by && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; }
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !B.near(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } }
    if (B.st === 'asleep' && B.near(P) && P.x < cx + 194 / 16 && P.hp > 0) wake(events);
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; if (B.st === 'dead' && B.quiet++ > 900) continue; const r = B.rig; think(P, RATE); r.step(RATE, said); if (Math.abs(r.wx) > 142) r.x = r.x0 = clamp(r.x, -142, 142); burns(RATE); flies(RATE); if (B.hole) B.hole += RATE; }
    B.x = wx(B.rig.wx); bites(P, dt); if (B.D) B.D.draw(dt, P);
  };
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
export { vault, RUTS, RUT };
