// The Topiary (phase 21, build 139; docs/phase21-sheet.md 5): the Gardens' miniboss. The gardeners clipped a hedge into a
// hound to sit by the wall. When they left nobody clipped it; it kept its shape by clipping everything round it.
//   One idea: it is only as large as it has grown. Large, it is slow, reaches a long way, and nothing hurts it: a blow
//   takes leaf off it, and enough of them a whole size (a plunge from the wall takes one at once). Cut small it is quick, and
//   the frame it grows on shows, with the pot in its ribs: that is what is hurt.
//   It grows by eating the four yews (regions/walledgarden.js), one to a meal, two sizes for the large ones. A yew he has cut
//   down is one it cannot eat. With none left it swells by itself, and that takes it longer.
//   He has the wall, and it has the floor: at the two larger sizes it stands up against the wall and bites along the top.
//   At half its frame is bent. From then it is hungry twice as fast, and takes the large yews first.
// It is moved by topiary-rig.js; what it and its garden look like is topiary-draw.js.
import { T, LEVEL } from './level.js';
import { hurt } from './motor.js';
import { G } from './state.js';
import { hitsAhead, hitsRound } from './hits.js';
import { TopiaryRig } from './topiary-rig.js';
import { WALLED, YEWS } from './regions/walledgarden.js';
// by size, 0 to 3. In pixels, but for need (how much of a blow takes a size off) and the times
export const TOPIARY = {
  hp: 18, half: 0.5, need: [0, 5, 6, 7], plunge: 5,             // plunge: a fall from so high (units) on to it takes a size at once
  v: [170, 118, 66, 46], back: [18, 28, 42, 58], front: [28, 42, 62, 84], top: [46, 62, 86, 116], room: [186, 176, 160, 142],   // v: how fast; back, front, top: what of it can be struck; room: how far from the middle it goes
  bite: [60, 88, 125, 170], under: [0, 30, 48, 64], quick: [1.25, 1.2, 1, 0.86], eats: [50, 74, 104, 150],                      // bite: how far ahead its shears close; under: nearer than this, it is the paw; quick: how fast it does it
  hungry: [[4.6, 7.5, 9.5], [2.6, 4, 5]], alone: 1.7,           // how long before it goes to eat, uncut: before half, and after. alone: so much longer with no yew left
  rest: [[0.75, 0.4, 0.45, 0.5], [0.6, 0.3, 0.3, 0.35]], many: 3, yew: [2, 3], leave: 1.2,                                      // many: blows to its frame before it breaks away. yew: blows to cut one down: small, large
};
const H = TOPIARY, RATE = 1 / 60, SHEARS = 'Caught in its shears', PAW = 'Under its paw', clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeTopiary(scene, R, DRAW = null){
  const room = LEVEL.rooms.find(r => r.mini === 'topiary'); if (!room) return null;
  const cx = (room.tx0 + WALLED.mid + 0.5) * T, floor = room.y0 + WALLED.floor * T, wall = floor + (WALLED.walk - WALLED.floor) * T, x0 = (room.tx0 + 2) * T, x1 = (room.tx0 + 78) * T, inside = (room.tx0 + 62) * T;
  const B = { id: 'topiary', name: 'The Topiary', room, cx, x: cx, floor, x0, x1, dead: ['The Topiary is still', 'The hedge has grown up the canopy\'s wall. You can climb over it now.'], get stageY(){ return floor; }, view: WALLED.floor * T + 4.9 };
  let E = [], fxs = null; const say = (type, more = {}) => E.push({ type, ...more }), at = (x, y) => ({ x, y }), k2 = () => B.phase === 2 ? 1 : 0, wx = x => cx + x / 16, wy = y => floor + y / 16;
  B.alone = true;   // nothing else comes in: it clips whatever does
  B.active = () => B.st === 'fight' || B.st === 'die';
  B.near = P => P.x > room.x0 + 0.5 && P.x < x1 && P.y > floor - 0.8 && P.y < room.y1 - 0.5;
  B.peek = P => B.st === 'asleep' && B.near(P) && P.y > wall - 0.6 && P.x > inside ? { x: cx + 4.8, y: floor + 6.4 } : null;   // from the top of the wall: the view goes down to it
  B.hud = () => B.st === 'fight' ? { name: B.name, frac: Math.max(0, B.hp / H.hp), phase: B.phase } : null;

  const go = (m, move = m, rate = 1) => { B.mode = m; B.t = 0; B.hit = false; B.rig.rate = rate; if (B.rig.move !== move || !['stand', 'dart'].includes(move)) B.rig.play(move); };
  const stand = (rest = H.rest[k2()][B.rig.size]) => { B.rest = rest; go('stand'); };
  const fed = () => { B.hunger = H.hungry[k2()][Math.min(2, B.rig.size)] * (standing().length ? 1 : H.alone); };
  const standing = () => B.yews.filter(y => y.k < 3);
  // which yew: the nearest; after half, the large ones first
  const choose = () => { const L = standing(), d = y => Math.abs(y.x - B.rig.x) - (B.phase === 2 && y.big ? 1000 : 0); return L.sort((a, b) => d(a) - d(b))[0] || null; };
  const spot = y => { const e = H.eats[B.rig.size], lim = H.room[B.rig.size], s = Math.sign(B.rig.x - y.x) || 1; return Math.abs(y.x + s * e) <= lim ? y.x + s * e : y.x - s * e; };
  const feed = () => { B.food = choose(); if (B.food){ go('seek', B.rig.size > 1 ? 'walk' : 'dart', B.rig.size > 1 ? 1.5 : 1); say('miniHungry', { at: at(wx(B.rig.x), wy(40)) }); } else go('swell', 'swell', B.rig.size ? 0.85 : 0.6); };

  // ---- blows. What he has struck: a yew, its leaf, or its frame
  const cutYew = (y, dmg, dir, events) => { y.hp -= dmg; y.sh = 0.35; y.dir = dir; const p = at(wx(y.x), floor + 2.2); if (y.hp > 0){ events.push({ type: 'miniYew', at: p }); return; } y.k = 3; y.cut = dir; events.push({ type: 'miniYew', at: p, down: true }); if (B.D) B.D.fell(y, dir); if (B.food === y && (B.mode === 'eat' || B.mode === 'seek')){ B.food = null; stand(0.5); } };
  const down = (dir, events) => { const r = B.rig; if (!r.cut(dir)) return; B.leaf = 0; B.food = null; B.more = 0; go('cut'); events.push({ type: 'miniCut', at: at(wx(r.x), wy(34 * r.s * 0.8)), n: r.size, bare: r.size === 0 }); B.took = 0; B.safe = 0.22; fed(); };
  B.tells = () => ({ line: B.mode === 'bend' ? false : B.rig.size ? 'leaf' : true });   // (hits.js: what is seen to be open)
  function body(dmg, dir, events, whole = false){
    const r = B.rig, n = r.size, p = at(wx(r.x + r.face * 6), wy(n ? 22 * r.s : r.heart.y)); if (B.st === 'dead' || B.st === 'die') return false; if (B.st === 'asleep') wake(events); if (B.safe > 0 || B.mode === 'bend') return true;
    if (n > 0){ B.leaf += dmg; B.flash = 0.08; events.push({ type: 'hit', at: p, heavy: whole || dmg >= 2 }, { type: 'miniLeaf', at: p }); for (let k = 0; k < 2; k++){ const L = r.leaf.filter(q => q.at && q.k > 0.8); if (L.length) r.fling(L[Math.random() * L.length | 0], dir); } if (whole || B.leaf >= H.need[n]) down(dir, events); return true; }
    B.hp -= dmg; B.took++; B.flash = 0.11; events.push({ type: 'hit', at: p, heavy: dmg >= 2 }, { type: 'miniWire', at: p }); B.more = 0;
    if (B.hp <= 0){ B.hp = 0; B.st = 'die'; r.vx = 0; go('fall'); events.push({ type: 'miniDie', mini: B, at: p }); return true; }
    if (!B.halved && B.hp <= H.hp * H.half){ B.halved = true; r.vx = 0; go('bend'); return true; }
    if (B.mode === 'eat' || B.mode === 'swell') B.hunger = Math.max(B.hunger, 1.6);
    if (B.mode !== 'leap' && B.mode !== 'seek' && B.mode !== 'flee' && (B.took === 1 || B.took >= H.many)){ r.vx = 0; go('struck'); } return true; }
  B.strike = (P, reach, dmg, events) => { let any = false; const px = (P.x - cx) * 16, lo = (P.y - floor) * 16, hi = lo + 40, f = P.face || 1, a = f > 0 ? px - 10 : px - reach * 16 - 4, b = f > 0 ? px + reach * 16 + 4 : px + 10; if (P.x < room.x0 || P.x > x1) return false;
    if (B.st !== 'dead') for (const y of B.yews) if (y.k < 3 && lo < 60 && y.x + 14 > a && y.x - 14 < b){ cutYew(y, dmg, f, events); any = true; }
    const r = B.rig, n = r.size, u = r.face, l = r.x - (u > 0 ? H.back[n] : H.front[n]), q = r.x + (u > 0 ? H.front[n] : H.back[n]); if (hitsAhead(B, P, reach, q > a && l < b && lo < H.top[n] && hi > 0)) any = body(dmg, f, events) || any; return any; };
  B.slam = (P, radius, dmg, events) => { let any = false; const px = (P.x - cx) * 16, lo = (P.y - floor) * 16, w = radius * 16; if (P.x < room.x0 || P.x > x1 || lo < -30) return false;
    if (B.st !== 'dead') for (const y of B.yews) if (y.k < 3 && lo < 40 && Math.abs(y.x - px) < w + 8){ cutYew(y, dmg, Math.sign(y.x - px) || 1, events); any = true; }
    const r = B.rig, n = r.size, u = r.face, l = r.x - (u > 0 ? H.back[n] : H.front[n]), q = r.x + (u > 0 ? H.front[n] : H.back[n]); if (hitsRound(B, P, radius, px + w > l && px - w < q && lo < H.top[n])) any = body(dmg, Math.sign(r.x - px) || 1, events, P.grounded && B.high - P.y >= H.plunge && n > 0) || any; return any; };
  function wake(events){ const first = !(G.minimet && G.minimet.topiary); B.st = 'fight'; B.away = 0; B.toy = null; B.saw = true; events.push({ type: 'miniWake', mini: B, first }); if (B.rig.size < 3) go('swell'); else stand(0.4); }

  // ---- what of it hurts: its shears, along the reach of them; its paw; itself, as it springs
  const zone = (a, b, y0, y1, why, t = 0.1) => B.hz.push({ x0: Math.min(a, b), x1: Math.max(a, b), y0, y1, why, t });
  function said(e, P){
    const r = B.rig, s = r.s, f = r.face, hear = Math.abs(P.x - cx) < 26, tip = r.tip; if (!hear && B.st !== 'fight') return;
    if (e === 'snip') say('miniClip', { at: at(wx(tip.x), wy(tip.y)), soft: true });
    else if (e === 'snap'){ say('miniClip', { at: at(wx(tip.x), wy(tip.y)), n: r.size }); if (B.toy){ if (fxs) fxs.burst(at(wx(B.toy.x), wy(B.toy.y)), 18, 0x63c74d); B.toy = null; say('miniYew', { at: at(wx(tip.x), wy(tip.y)), down: true }); } if (B.st !== 'fight') return;
      if (B.mode === 'bite') zone(r.x + f * 16 * s, tip.x + f * 8, 0, tip.y + 12 * s, SHEARS); else if (B.mode === 'rear') zone(r.x + f * 14 * s, tip.x + f * 10, tip.y - 40, tip.y + 24, SHEARS); }
    else if (e === 'slam'){ const p = r.pawAt; say('miniPaw', { at: at(wx(p.x), floor), n: r.size }); if (B.st === 'fight' && B.mode !== 'rear') zone(p.x - f * (18 + 15 * r.size), p.x + f * (14 + 7 * r.size), 0, 20, PAW); }
    else if (e === 'rustle') say('miniRustle', { at: at(wx(r.x), wy(30 * s)), n: r.size });
    else if (e === 'grow'){ say('miniGrow', { at: at(wx(r.x), wy(24 * s)), n: r.size }); if (B.mode === 'eat' && B.food){ B.food.k = 3; if (B.food.big) B.more = 0.4; B.food = null; } B.leaf = 0; fed(); }
    else if (e === 'chew'){ if (B.food){ B.food.k = Math.min(2, B.food.k + 1); B.food.sh = 0.3; B.food.dir = f; } say('miniChew', { at: at(wx(tip.x), wy(tip.y)) }); }
    else if (e === 'howl') say('miniRoar', { at: at(wx(r.x), wy(40)) });
    else if (e === 'crack') say('miniBent', { at: at(wx(r.x), wy(r.heart.y)) });
    else if (e === 'spring') say('miniWhoosh', { at: at(wx(r.x), wy(16)) });
    else if (e === 'land' || e === 'sit') say('miniPad', { at: at(wx(r.x), floor) });
    else if (e === 'drop') say('miniShears', { at: at(wx(tip.x), floor) });
    else if (e === 'leaf' || e === 'bloom') say(e === 'leaf' ? 'miniRustle' : 'miniBloom', { at: at(wx(r.x), wy(34)), n: 2 }); }

  B.reset = () => { const gone = !!(G.mini && G.mini.topiary), met = B.saw || !!(G.minimet && G.minimet.topiary), n = gone ? 0 : met ? 2 : 1, r = new TopiaryRig(n); r.x = -92; r.lift = 1;
    Object.assign(B, { st: gone ? 'dead' : 'asleep', hp: H.hp, phase: 1, halved: false, mode: 'rest', t: 0, rest: 0.5, rig: r, yews: YEWS.map(y => ({ ...y, hp: H.yew[y.big ? 1 : 0], k: 0, sh: 0, dir: 1, cut: 0 })), hunger: 6, leaf: 0, took: 0, safe: 0, more: 0, food: null, flee: 0, twice: 0, hz: [], hit: false, flash: 0, away: 0, acc: 0, high: 0, toy: null, wait: 0, quiet: 0, told: false });
    if (gone){ r.x = -10; r.bent = 1; r.play('fall'); for (let k = 0; k < 720; k++) r.step(RATE); r.loose.length = 0; } else { r.play('rest'); r.mix = 1; for (let k = 0; k < 10; k++) r.step(RATE); } if (B.D) B.D.fresh(); };

  // ---- before it has seen anyone: a Rot-pod comes over the wall, and what becomes of it; and it grows a size
  function watch(P, dt){
    const r = B.rig, here = !!B.peek(P) && P.hp > 0; if (B.mode === 'rest'){ if (!B.saw && here){ B.wait += dt; if (B.wait > 1.1 && !B.toy) B.toy = { x: 96, y: 84, t: 0 }; }
      if (B.toy){ const q = B.toy, to = r.x + 82; q.t += dt; q.x += (to - q.x > 0 ? 1 : -1) * Math.min(52, Math.abs(to - q.x) * 3) * dt; q.y = 26 + Math.max(0, q.x - to) * 0.32 + Math.sin(q.t * 2.6) * 4; if (Math.abs(q.x - to) < 5){ go('clip', 'bite', 1.1); r.look = { x: q.x, y: q.y }; } } return; }
    if (B.mode === 'clip'){ if (r.done) stand(0.5); } else if (B.mode === 'stand'){ B.rest -= dt; if (B.rest <= 0){ if (r.size < 2) go('swell'); else { B.saw = true; go('rest'); } } } else if (r.done) stand(1.1); }

  function think(P, dt){
    const r = B.rig, n = r.size, m = B.mode, d = (P.x - cx) * 16 - r.x, ad = Math.abs(d), side = Math.sign(d) || r.face, high = P.y - floor > 5.2; B.t += dt; if (B.safe > 0) B.safe -= dt; let v = 0;
    if (B.st === 'die'){ r.vx = 0; if (!B.told && r.t > 8.6){ B.told = true; B.st = 'dead'; say('miniDead', { mini: B, at: at(wx(r.x), floor + 1) }); } return; }
    if (B.st === 'asleep'){ watch(P, dt); return; }
    if (B.more > 0 && m !== 'eat'){ B.more -= dt; if (B.more <= 0 && r.grow()) { say('miniGrow', { at: at(wx(r.x), wy(24 * r.s)), n: r.size }); fed(); } } else if (B.more > 0){ B.more -= dt; if (B.more <= 0 && r.grow()) say('miniGrow', { at: at(wx(r.x), wy(24 * r.s)), n: r.size }); }
    if (n < 3 && m !== 'eat' && m !== 'swell' && m !== 'bend') B.hunger -= dt * (high && n < 2 ? 3 : 1);   // (out of its reach on the wall, it does not wait for him)
    // a move, once begun, is seen out; when it is done it stands, and is open, and then:
    if (m === 'stand'){ B.rest -= dt; if (B.rest > 0) return act(0); if (n < 3 && B.hunger <= 0) return feed(); if (B.took >= H.many && n === 0){ const s0 = Math.abs(r.x - side * 150) < H.room[0] ? -side : side; B.took = 0; B.hunger -= standing().length ? 3.4 : 0.8; B.safe = 0.7; B.far = 165; r.turn(s0); r.c = s0 * 0.4; go('break', 'leap', 1.15); return; }
      if (high){ if (n >= 2){ if (side !== r.face && ad > 14){ r.turn(side); return go('turn', 'stand'); } if (ad < [0, 0, 92, 116][n]){ r.lift = n === 3 ? 0.36 : 0.98; return go('rear', 'rear', n === 3 ? 0.9 : 1); } return go('come', 'walk', 1.3); } B.hunger = Math.min(B.hunger, 0.4); return act(0); }
      if (side !== r.face && ad > (n ? H.back[n] * 0.3 : 8)){ r.turn(side); return go('turn', 'stand'); }
      if (n === 0) return ad < 128 ? go('leap') : go('come', 'dart'); if (n === 1) return ad < 78 ? go('bite', 'bite', H.quick[1]) : ad < 140 && Math.random() < 0.5 ? go('leap', 'leap', 0.92) : go('come', 'dart');
      return ad < H.under[n] ? go('paw', 'paw', H.quick[n]) : ad < H.bite[n] - 6 ? go('bite', 'bite', H.quick[n]) : go('come', 'walk', 1); }
    else if (m === 'turn'){ if (!r.turning){ B.rest = 0; B.mode = 'stand'; } }
    else if (m === 'come'){ const far = high ? 80 : n === 0 ? 112 : n === 1 ? 70 : H.bite[n] - 26; if (n < 3 && B.hunger <= 0) return feed(); if (side !== r.face && ad > H.back[n]){ r.turn(side); } if (n > 1 && r.t > 3.9) r.t = 0.5; v = H.v[n] * (n > 1 ? r.C.gait * r.rate : Math.min(1, B.t / 0.15)) * (r.turning ? 0.3 : 1); if (ad < far || B.t > 3.2 || Math.abs(r.x + r.face * 4) > H.room[n]) stand(n === 1 ? 0.12 : 0.05); }
    else if (m === 'seek'){ const y = B.food; if (!y || y.k >= 3) return stand(0.3); const to = spot(y), q = to - r.x, s = Math.sign(q); if (Math.abs(q) < 5 || B.t > 6){ const f = Math.sign(y.x - r.x) || 1; if (r.face !== f) r.turn(f); if (!r.turning) go('eat', 'eat', (n ? 1.15 : 1.5) * (k2() ? 1.25 : 1)); else r.vx = 0; return; } if (r.face !== s) r.turn(s); if (n > 1 && r.t > 3.9) r.t = 0.5; v = Math.min(H.v[n] * (n > 1 ? 1.5 * Math.max(0.3, r.C.gait) : 1), Math.abs(q) * 8 + 12) * (r.turning ? 0.3 : 1); }
    else if (m === 'flee'){ const s = Math.abs(r.x + -side * 60) < H.room[0] ? -side : side; if (B.t < 0.05 && Math.abs(r.x + r.face * 60) > H.room[0]) r.turn(s); v = H.v[0] * 1.15; if (B.t > B.flee || Math.abs(r.x) > H.room[0] - 4) stand(0.35); }
    else if (m === 'leap'){ if (B.t < 0.02) B.far = clamp(ad + 30, 60, 150); if (r.t > 0.24 && r.t < 0.72) v = B.far / 0.48 * r.rate; if (r.t > 0.3 && r.t < 0.74 && !B.hit){ const s = r.s, X = (P.x - cx) * 16, y = (P.y - floor) * 16; if (Math.abs(X - r.x - r.face * 14 * s) < 20 * s && y < (r.C.dy + 26) * s && y + 36 > r.C.dy * s * 0.6) B.hit = hurt(P, 1, wx(r.x), SHEARS); } if (r.done){ if (k2() && n === 0 && !B.twice){ B.twice = 1; r.turn(side); stand(0.16); } else { B.twice = 0; stand(); } } }
    else if (m === 'break'){ if (r.t > 0.24 && r.t < 0.72) v = B.far / 0.48 * r.rate; if (r.done){ B.flee = 0.35; go('flee', 'dart'); } }
    else if (m === 'struck'){ if (r.t > (B.took >= H.many ? 0.3 : 0.55)) stand(B.took >= H.many ? 0 : 0.25); }
    else if (m === 'bend'){ if (r.done){ B.phase = 2; B.took = 0; fed(); stand(0.3); } }
    else if (r.done){ if (m === 'eat' || m === 'swell') B.food = null; if (m === 'cut'){ B.took = 0; if (n === 0){ r.turn(-side); B.flee = 0.6; go('flee', 'dart'); } else stand(0.05); } else stand(m === 'swell' || m === 'eat' ? 0.25 : undefined); }
    act(v); }
  // it goes no further than the brick at either end
  const act = v => { const r = B.rig, lim = H.room[r.size]; r.vx = r.face * v; r.x += r.vx * RATE; if (Math.abs(r.x) > lim) r.x += clamp(Math.sign(r.x) * lim - r.x, -1.6, 1.6); };
  function bites(P, dt){ const X = (P.x - cx) * 16, y = (P.y - floor) * 16; for (const h of B.hz){ if (!h.hit && X > h.x0 - 5 && X < h.x1 + 5 && y < h.y1 && y + 38 > h.y0) h.hit = hurt(P, 1, wx(B.rig.x), h.why); h.t -= dt; } B.hz = B.hz.filter(h => h.t > 0); }

  B.step = (P, dt, fx, events) => {
    const far = Math.abs(P.x - cx) > 40 || Math.abs(P.y - floor) > 30; if (B.D) B.D.show(!far, B.st === 'dead' || !!(G.mini && G.mini.topiary)); if (far && !B.active()) return; if (dt <= 0){ if (B.D) B.D.draw(0, P); return; } E = events; fxs = fx;
    B.high = P.grounded && P.vy === 0 ? Math.max(P.y, B.high - dt * 30) : Math.max(B.high, P.y);
    if (B.st === 'fight'){ B.away = P.hp <= 0 || !B.near(P) ? B.away + dt : 0; if (B.away > H.leave){ B.reset(); return; } }
    if (B.st === 'asleep' && B.near(P) && P.x < inside + 0.3 && P.hp > 0) wake(events);
    B.flash = Math.max(0, B.flash - dt); B.acc = Math.min(0.1, B.acc + dt);
    while (B.acc >= RATE){ B.acc -= RATE; if (B.st === 'dead' && B.quiet++ > 600) continue; const r = B.rig; r.vx = 0; think(P, RATE); if (B.toy) r.look = { x: B.toy.x, y: B.toy.y }; else r.look = { x: (P.x - cx) * 16, y: (P.y - floor) * 16 + 24 }; r.step(RATE, e => said(e, P)); for (const y of B.yews) if (y.sh > 0) y.sh -= RATE; }
    B.x = wx(B.rig.x); bites(P, dt); if (B.D) B.D.draw(dt, P);
  };
  B.reset(); if (scene && DRAW) B.D = DRAW(scene, R, B);
  return B;
}
