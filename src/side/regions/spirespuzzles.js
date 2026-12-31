// The Spires' three puzzles (phase 22, build 149; docs/phase22-sheet.md): one behind the ice cave, one in each wing. As
// the others are (regions/rootspuzzles.js): worked out, not fought and not jumped, made of what the place does already,
// and nobody says how. Each is cut into rock that was solid, or set down on a floor, so nothing that was there has moved.
//   blocks on the ice (the ice store, a new room behind the ice cave) two blocks of ice. Struck, a block slides until
//                                     something stops it, and drops into the first hole it reaches. There is a chest in one
//                                     of them. Nothing of his breaks it; the rocks at the bottom of the drop would. But there
//                                     is a pit on the way to the drop, just as wide as a block, and what goes into it stays
//   a cairn for a step (the fold, a new cave under the horn) a broad cairn with a flat stone on its top. As every cairn, it
//                                     comes after him while his back is to it and is only stones while he looks at it. The
//                                     chest is on a ledge higher than he gets up; from the top of the cairn he does
//   a fire in the ice (the deep ice)  the chest's ice answers to the fire nearest it, as all ice here does, and that fire is
//                                     itself shut in ice. Its own ice answers to another, a long way off on the far side of
//                                     the pane
// Solved, the first two are keys in his save (main.js 'solved'); the third is two fires lit, which it keeps already.
import { EMPTY, ROCK, MELT, room, mark } from '../rooms.js';
import { three, pix, mesh, INK, hash } from './rootspuzzles.js';

// where each is, in its room's own tiles
export const ICE = { room: 'icestore', w: 5, h: 3, floor: 6, pit: [11, 15], drop: [2, 7], foot: 1, shelf: [2, 10], over: 13, stumps: [3, 34], old: [27, 31], upper: 4, prize: 19, chest: 5, speed: 9, away: 6 };   // upper, prize: where each block stands (its west side). away: how far out of the door he has to be for both to be back where they were
export const STEP = { room: 'fold', floor: 12, tall: 4, w: 5, lie: 5, hall: [9, 16], rest: 12, ledge: 28, chest: 24, niche: [17, 27], wake: 10, chase: 4.2 };
export const FIRE = { room: 'deepice', open: 35, shut: 53, block: [51, 55], ice: [62, 66], chest: 64, floor: 2, h: 6 };
export const KEYS = ['blocks', 'step'];

// ---- the two new rooms. Their rock is worn like every room's as they are set in, and then cut true again (far.build)
function icestore(){
  const r = room(); for (const row of r.tiles) row.fill(ROCK); carveIce((x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; });
  mark(r, 'chest', ICE.chest, ICE.foot, { holds: 'shards', after: 'blocks' }); mark(r, 'deco', 7, ICE.foot, { kind: 'pack' });
  mark(r, 'crystal', 36, 6); mark(r, 'crystal', 9, ICE.over); mark(r, 'torch', 37, 10); mark(r, 'torch', 21, 13); mark(r, 'torch', 6, 9);
  r.look = 'glacier'; r.title = 'THE ICE STORE'; return r;
}
function carveIce(cut){ const I = ICE, F = I.floor;
  cut(8, F, 34, 11, EMPTY); cut(11, 12, 33, 20, EMPTY); cut(2, I.over, 10, 21, EMPTY); cut(11, 21, 22, 21, EMPTY); cut(28, 18, 33, 20, ROCK); cut(32, 14, 34, 20, ROCK);
  cut(I.drop[0], I.foot, I.drop[1], 11, EMPTY); cut(I.pit[0], F - I.h, I.pit[1], F - 1, EMPTY); cut(35, F, 39, F + 5, EMPTY);
  cut(I.shelf[0], I.over - 1, I.shelf[1], I.over - 1, ROCK); cut(I.stumps[0], I.over, I.stumps[0], I.over, ROCK); cut(I.stumps[1], F, I.stumps[1], F, ROCK); }
function fold(){
  const r = room(1, 2); for (const row of r.tiles) row.fill(ROCK); carveFold((x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) r.tiles[y][x] = v; });
  const S = STEP; mark(r, 'chest', S.chest, S.ledge, { holds: 'shards' });
  for (const [x, y] of [[4, S.floor], [36, S.floor + 3], [21, S.ledge], [26, S.ledge]]) mark(r, 'deco', x, y, { kind: 'cairn' });
  mark(r, 'crystal', 32, S.floor); mark(r, 'torch', 36, 32); mark(r, 'torch', 32, S.floor + 5); mark(r, 'torch', 10, S.floor + 9); mark(r, 'torch', 22, S.ledge + 4);
  r.title = 'THE PILGRIMS\' CAIRNS'; r.gate = 'glide'; return r;
}
function carveFold(cut){ const S = STEP, F = S.floor;
  cut(31, F, 37, S.ledge + 7, EMPTY); cut(38, S.ledge, 39, S.ledge + 5, EMPTY); cut(35, F, 37, F + 2, ROCK); cut(31, 22, 33, 22, ROCK);   // (down it by two steps of the rock, seven rows between them: the spear's body is six)
  cut(17, F, 30, F + 5, EMPTY); cut(S.hall[0], F, S.hall[1], S.ledge + 9, EMPTY); cut(2, F, S.hall[0] - 1, F + 5, EMPTY); cut(S.niche[0], S.ledge, S.niche[1], S.ledge + 6, EMPTY); cut(S.hall[0], S.ledge + 10, S.hall[1] - 2, S.ledge + 11, EMPTY); }

export const far = { left: 0, right: 0, build(X){
  const cutIn = R => (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => X.marks.push({ type, x: R.tx0 + x, y: R.ty0 + y, ...more });
  // ---- behind the ice cave: the rock between it and the reasons
  const ic = X.roomOf('icecave'); if (ic){ const I = ICE, R = X.addRoom((ic.tx0 - X.X0) / 40 - 1, (ic.ty0 - X.Y0) / 23, icestore), cut = cutIn(R);
    cut(0, 0, 39, 22, ROCK); carveIce(cut); cutIn(ic)(0, 6, 1, 11, EMPTY);
    put(R, 'iceyard', 20, I.floor, { key: 'blocks' }); put(R, 'iceblock', I.upper + 2, I.over, { what: 'plain' }); put(R, 'iceblock', I.prize + 2, I.floor, { what: 'prize' });
    put(R, 'mover', I.pit[0] + 2, I.floor, { kind: 'free', w: I.w, key: 'blocks', look: 'own', out: true }); put(R, 'mover', I.pit[0] + 2, I.floor, { kind: 'free', w: I.w, key: 'iceprize', look: 'own', out: true });
  }
  // ---- under the horn at the cairn-field's west end: its foot is cut through, and there is a cave in the shoulder behind it
  const fi = X.roomOf('field'); if (fi){ const S = STEP, R = X.addRoom((fi.tx0 - X.X0) / 40 - 1, (fi.ty0 - X.Y0) / 23 - 1, fold), cut = cutIn(R);
    cut(0, 0, 39, 45, ROCK); carveFold(cut); cutIn(fi)(0, 5, 2, 10, EMPTY);
    put(R, 'broadcairn', S.lie, S.floor, { key: 'step' }); put(R, 'mover', S.rest, S.floor + S.tall, { kind: 'free', w: S.w, key: 'step', look: 'own', out: true });
  }
  // ---- the deep ice's lowest floor
  const de = X.roomOf('deepice'); if (de){ const Q = FIRE, cut = cutIn(de), inRoom = m => m.x >= de.tx0 && m.x < de.tx1 && m.y >= de.ty0 && m.y < de.ty1;
    for (const [a, b] of [Q.block, Q.ice]) cut(a, Q.floor, b, Q.floor + Q.h - 1, MELT);
    put(de, 'brazier', Q.open, Q.floor); put(de, 'brazier', Q.shut, Q.floor, { iced: [de.tx0 + Q.block[0], de.ty0 + Q.floor, de.tx0 + Q.block[1], de.ty0 + Q.floor + Q.h - 1] }); put(de, 'chest', Q.chest, Q.floor, { holds: 'shards' });
    for (const m of X.marks) if (inRoom(m) && m.y === de.ty0 + Q.floor){ if (m.type === 'urn' && m.x === de.tx0 + 52) m.x = de.tx0 + 46; if (m.type === 'crystal' && m.x === de.tx0 + 66) m.x = de.tx0 + 58; }
  }
} };

// ---- what is in them, painted
let TEX = null;
const IW = ICE.w * 8, IH = ICE.h * 8;
// a block of the glacier's ice: as the ice a fire melts is painted (props.js), clear, white along its top, dark along its foot
const ice = (f, w, h, seed, body = '#8fd4f0') => { f(body, 0, 0, w, h); for (let k = 0; k < w * h / 13; k++) f(hash(k, seed) < 0.5 ? '#c8f0ff' : '#5aa8d8', Math.floor(hash(k, seed + 1) * w), Math.floor(hash(k, seed + 2) * h), 1 + Math.floor(hash(k, seed + 3) * 4), 1);
  for (const [x, l] of [[5, 7], [w - 13, 10]]) for (let k = 0; k < l; k++) f('#e0f8ff', x + k, 3 + l - k, 2, 1); };
const rim = (f, w, h) => { f(INK, 0, 0, w, 1); f(INK, 0, h - 1, w, 1); f(INK, 0, 0, 1, h); f(INK, w - 1, 0, 1, h); f('#ffffff', 1, 1, w - 2, 2); f('#e0f8ff', 1, 2, 1, h - 3); f('#3a78b0', w - 2, 3, 1, h - 4); f('#3a78b0', 1, h - 3, w - 2, 2); };
const texes = T3 => TEX || (TEX = {
  plain: pix(T3, IW, IH, f => { ice(f, IW, IH, 3); rim(f, IW, IH); }),
  // and the one with a chest in it, seen through it
  prize: pix(T3, IW, IH, f => { ice(f, IW, IH, 11); const x = 11, y = 7; f('#3a78b0', x - 1, y - 1, 20, 14); f('#274a72', x, y, 18, 12); f('#733e39', x + 1, y + 1, 16, 4); f('#5d3a4a', x + 1, y + 6, 16, 5); f('#b8936a', x + 1, y + 1, 16, 1); f('#274a72', x, y + 5, 18, 1); f('#c9a24a', x + 7, y + 4, 4, 4); f('#274a72', x + 8, y + 6, 2, 1); for (const a of [3, 13]) f('#8a7a5a', x + a, y + 1, 2, 10);
    for (const [a, b, l] of [[8, 5, 9], [24, 9, 8], [14, 16, 6]]) for (let k = 0; k < l; k++) f('#c8f0ff', a + k, b + l - k, 1, 1); rim(f, IW, IH); }),
  // one that went into a pit a long time ago: snow has filled the cracks beside it and lies on it
  old: pix(T3, IW + 4, IH, (f, no) => { ice((c, x, y, w = 1, h = 1) => f(c, Math.min(IW, x) + 2, y, w, h), IW, IH, 7, '#7cc0e4'); f('#3a78b0', 2, 3, 1, IH - 3); f('#3a78b0', IW + 1, 3, 1, IH - 3); f(INK, 1, 2, 1, IH - 2); f(INK, IW + 2, 2, 1, IH - 2); f('#3a78b0', 2, IH - 2, IW, 2); no(0, 2, 1, IH); no(IW + 3, 2, 1, IH);
    f('#ffffff', 0, 0, IW + 4, 2); for (let x = 0; x < IW + 4; x++) if (hash(x >> 1, 5) < 0.55) f(hash(x, 6) < 0.3 ? '#c0cbdc' : '#ffffff', x, 2, 1, 1 + Math.floor(hash(x >> 2, 8) * 3)); for (let y = 3; y < 9; y++){ f('#c8f0ff', 14 + y, y, 1, 1); f('#c8f0ff', 27 - y, y + 6, 1, 1); } }),
  // the ice of the floor: a thin bright skin over the rock
  skin: pix(T3, 8, 4, f => { f('#ffffff', 0, 0, 8, 1); f('#c8f0ff', 0, 1, 8, 1); f('#5aa8d8', 0, 2, 8, 1); f('#3a78b0', 0, 3, 8, 1); f('#e0f8ff', 2, 1, 3, 1); f('#c8f0ff', 5, 2, 2, 1); }),
  snow: pix(T3, IW, 8, (f, no) => { for (let x = 0; x < IW; x++){ const h = 3 + Math.round(1.6 * Math.sin(x * 0.17 + 1) + 1.2 * Math.sin(x * 0.4)); for (let y = 0; y <= h; y++) f(y === h ? '#ffffff' : y > h - 2 ? '#c0cbdc' : '#8b9bb4', x, 7 - y, 1, 1); } }),
  // the rocks at the bottom of the drop, and what is left of a block that went over before
  rocks: pix(T3, 48, 13, f => { for (const [x, h, w] of [[3, 7, 5], [11, 11, 6], [20, 8, 5], [29, 12, 6], [38, 9, 6], [45, 6, 4]]) for (let y = 0; y < h; y++){ const half = Math.max(0, Math.round((1 - y / h) * w / 2)); f(INK, x - half - 1, 12 - y, half * 2 + 3, 1); f(y > h - 3 ? '#c0cbdc' : '#5a6988', x - half, 12 - y, half * 2 + 1, 1); f('#8b9bb4', x - half, 12 - y, Math.max(1, half), 1); } }),
  shards: pix(T3, 40, 9, f => { for (const [x, y, w, h] of [[1, 4, 7, 5], [9, 2, 6, 7], [16, 5, 9, 4], [26, 3, 5, 6], [32, 5, 7, 4]]){ f(INK, x - 1, y - 1, w + 2, h + 1); f('#8fd4f0', x, y, w, h); f('#ffffff', x, y, w, 1); f('#c8f0ff', x, y + 1, 2, h - 2); f('#3a78b0', x + w - 1, y + 1, 1, h - 1); } }),
  // the broad cairn: three courses of big stones, and the flat one laid over them
  cap: pix(T3, 40, 8, f => { f(INK, 1, 0, 38, 8); f(INK, 0, 1, 40, 6); f('#8b9bb4', 1, 2, 38, 4); f('#c0cbdc', 1, 1, 38, 1); f('#ffffff', 4, 1, 14, 1); f('#5a6988', 1, 5, 38, 1); f('#5a6988', 25, 3, 5, 1); f('#3a4466', 2, 6, 36, 1); }),
  slab: pix(T3, 17, 9, f => { f(INK, 1, 0, 15, 9); f(INK, 0, 1, 17, 7); f('#8b9bb4', 1, 1, 15, 6); f('#c0cbdc', 2, 1, 12, 1); f('#5a6988', 1, 6, 15, 2); f('#5a6988', 11, 3, 4, 1); }),
  stone: pix(T3, 13, 9, f => { f(INK, 1, 0, 11, 9); f(INK, 0, 1, 13, 7); f('#5a6988', 1, 1, 11, 6); f('#8b9bb4', 2, 1, 9, 2); f('#c0cbdc', 2, 1, 5, 1); f('#3a4466', 1, 6, 11, 2); }),
});

const struck = { guard(e, P){ e.struck = true; e.from = P ? P.x : null; e.way = P ? P.face : 1; return true; }, onHit(e, dmg, P){ e.hp = e.d.hp; e.struck = true; if (P){ e.from = P.x; e.way = P.face; } } };
export const enemies = {
  iceyard: { ai: 'iceyard', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0x8fd4f0, fly: false },
  iceblock: { ai: 'iceblock', own: true, prop: true, hp: 99, w: 1.25, h: 1.5, color: 0x8fd4f0, fly: false, ...struck },
  broadcairn: { ai: 'broadcairn', own: true, prop: true, hp: 99, w: 1.0, h: 2.0, color: 0x8b9bb4, fly: false, word: 'Struck by stones', ...struck },
};
const HW = 0.34, free = mv => { if (mv) mv.out = false; return mv || null; };   // (from now on it is where it is put, not where its mark says)
export const ai = {
  iceblock(e){ e.st = 'idle'; },   // (the yard moves them both: each has to know where the other is)
  iceyard(e, P, dt, c){
    const T = c.T, I = ICE, R = c.RULE, key = e.mk.key, done = R.gates.has(key), ox = (e.mk.x - 20) * T, oy = (e.mk.y - I.floor) * T, X = t => ox + t * T, Y = t => oy + t * T, W = I.w * T, HH = I.h * T; e.st = 'idle';
    const own = k => (c.movers || []).find(m => m.key === k && Math.abs(m.cx - X(I.pit[0] + 2.5)) < 1), say = (what, b, more) => c.events.push({ type: 'ice', what, at: { x: b.x + W / 2, y: b.y + 0.7 }, ...more });
    // the two of them: x, the west side; y, the foot
    if (!e.B){ const list = c.E.list.filter(q => q.type === 'iceblock' && Math.abs(q.home.y - Y(I.floor)) < 9 && Math.abs(q.home.x - X(20)) < 12);
      e.B = ['plain', 'prize'].map(w => { const q = list.find(l => l.mk.what === w); return { w, e: q, mv: free(own(w === 'plain' ? key : 'iceprize')), x: 0, y: 0, vx: 0, vy: 0, st: 'on' }; });
      e.reset = () => { const [a, b] = e.B; Object.assign(a, { x: X(I.upper), y: Y(I.over), vx: 0, vy: 0, st: 'on' }); Object.assign(b, { x: X(I.prize), y: Y(I.floor), vx: 0, vy: 0, st: 'on' }); };
      e.reset(); if (done){ Object.assign(e.B[0], { x: X(I.pit[0]), y: Y(I.floor - I.h), st: 'in' }); e.B[1].st = 'gone'; } }
    const B = e.B, solid = (x, y) => c.solidAt(x, y), mate = b => B.find(q => q !== b && q.st !== 'gone');
    // what holds it up: rock under any of it, or the other block
    const borne = (b, x) => { for (let t = 0.05; t < W; t += T / 2) if (solid(x + t, b.y - 0.05)) return true; const m = mate(b); return !!m && Math.abs(m.y + HH - b.y) < 0.02 && m.x < x + W - 0.02 && m.x + W > x + 0.02; };
    const land = b => { b.vy = 0; b.fell = 0; const inPit = Math.abs(b.y - Y(I.floor - I.h)) < 0.05, over = b.y < Y(I.floor - I.h) - 0.05;
      if (over){ b.st = 'gone'; say('break', b); if (b.w === 'prize' && !R.gates.has(key)) c.events.push({ type: 'solved', key, at: { x: b.x + W / 2, y: b.y + 0.5 } }); }   // on the rocks at the bottom: it breaks
      else if (inPit){ b.st = 'in'; say('in', b); } else say('land', b); };
    for (const b of B){ const q = b.e; if (!q || b.st === 'gone') { if (q) q.struck = false; continue; } const m = mate(b);
      if (q.struck){ q.struck = false; if (b.st === 'on' && !b.vx){ const d = q.from == null || Math.abs(b.x + W / 2 - q.from) < 0.05 ? q.way || 1 : Math.sign(b.x + W / 2 - q.from); b.vx = d * I.speed; b.go = 0; say('knock', b); } }
      if (b.vx){ let left = Math.abs(b.vx) * dt; const d = Math.sign(b.vx);
        while (left > 1e-6 && b.vx){ const lead = d > 0 ? b.x + W : b.x, k = d > 0 ? Math.floor(b.x / T + 1e-4) + 1 : Math.ceil(b.x / T - 1e-4) - 1, to = Math.min(left, Math.abs(k * T - b.x)); let nx = b.x + d * to, stop = false;
          for (let h = 0.1; h < HH; h += 0.4) if (solid(lead + d * 0.04, b.y + h)) stop = true;
          if (m && Math.abs(m.y - b.y) < HH - 0.05 && (d > 0 ? m.x >= b.x + W - 0.02 && m.x < nx + W : m.x + W <= b.x + 0.02 && m.x + W > nx)){ stop = true; if (m.st === 'on' && !m.vx && b.go > 0.02){ m.vx = b.vx; m.go = 0; say('knock', m); } }   // it stops against the other, and the other goes on
          // somebody in its way is pushed along before it; pressed against something, he stops it
          if (!stop && P.y < b.y + HH - 0.3 && P.y + P.h > b.y + 0.05){ const edge = d > 0 ? nx + W : nx; if (d > 0 ? P.x + HW > b.x + W - 0.05 && P.x - HW < edge && P.x > b.x + W / 2 : P.x - HW < b.x + 0.05 && P.x + HW > edge && P.x < b.x + W / 2){ const px = edge + d * (HW + 0.01); if (solid(px + d * HW, P.y + 0.2) || solid(px + d * HW, P.y + 1.2)) stop = true; else P.x = px; } }
          if (stop){ say(b.go > 0.02 ? 'stop' : 'held', b); b.vx = 0; break; }
          b.x = nx; left -= to; b.go += to; if (Math.abs(b.x / T - Math.round(b.x / T)) < 1e-3){ b.x = Math.round(b.x / T) * T; if (!borne(b, b.x)){ b.vx = 0; b.st = 'fall'; b.vy = 0; say('over', b); } } } }
      else if (b.st === 'on' && !borne(b, b.x)) b.st = 'fall';   // (what it stood on has gone from under it)
      if (b.st === 'fall'){ b.vy = Math.min(16, b.vy + 38 * dt); let dy = b.vy * dt;
        const under = Math.abs(P.x - b.x - W / 2) < W / 2 + HW - 0.05 && P.y < b.y && P.y + P.h > b.y - dy; if (under){ if (c.hurt(P, 1, b.x + W / 2 + 0.01, 'Under the ice')) P.vy = 0; P.y = b.y + HH + 0.02; P.vy = 0; }   // (he is thrown up on to it)
        while (dy > 0){ const s = Math.min(dy, 0.1); b.y -= s; dy -= s; if (borne({ ...b, y: b.y + 0.05, e: q }, b.x) || borneBy(b, m, HH, W)){ b.y = Math.round(b.y / T) * T; b.st = 'on'; land(b); break; } } }
      if (b.st === 'gone'){ q.x = b.x + W / 2; q.y = -99; continue; }
      q.x = b.x + W / 2; q.y = b.st === 'in' ? -99 : b.y;   // (one that lies in the pit is floor, and there is nothing of it to strike)
      // it is a thing of weight: he does not walk through it
      const half = W / 2 + HW, off = P.x - q.x; if (b.st !== 'in' && Math.abs(off) < half && P.y < b.y + HH - 0.3 && P.y + P.h > b.y + 0.05 && !P.mantle){ const s = Math.sign(off) || -P.face; P.x = q.x + s * half; if (P.vx * s < 0) P.vx = 0; }
    }
    for (const b of B) if (b.mv){ b.mv.fx = b.x + W / 2; b.mv.fy = b.st === 'gone' ? -99 : b.y + HH; }
    // he has gone out, and nothing has come of it: they are back where they stood
    if (!done && !R.gates.has(key)){ const out = P.x > X(40) + I.away || P.x < X(0) - 2 || P.y < Y(0) - 2 || P.y > Y(23) + 2; e.out = out ? (e.out || 0) + dt : 0; if (e.out > 0.6 && (B[0].st !== 'on' || B[1].st !== 'on' || B[0].x !== X(I.upper) || B[1].x !== X(I.prize))) e.reset(); }
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X3 = texes(T3), S = c.E.scene, add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; }; e.g = {};
      for (const b of B){ const m = add(mesh(T3, X3[b.w], IW, IH), 0, 0, 0.0465); m.material.opacity = 0.93; e.g[b.w] = m; }
      add(mesh(T3, X3.old, IW + 4, IH, c.lit), X((I.old[0] + I.old[1] + 1) / 2), Y(I.floor) - HH / 2, 0.0121);
      const skin = (a, b, y) => { for (let x = a; x <= b; x++) add(mesh(T3, X3.skin, 8, 4), X(x + 0.5), Y(y) - 2 / 16, 0.0119); }; skin(8, 10, I.floor); skin(16, 26, I.floor); skin(32, 33, I.floor); skin(4, 10, I.over);
      add(mesh(T3, X3.snow, IW, 8, c.lit), X((I.pit[0] + I.pit[1] + 1) / 2), Y(I.floor - I.h) + 0.25, 0.0125); add(mesh(T3, X3.rocks, 48, 13, c.lit), X((I.drop[0] + I.drop[1] + 1) / 2), Y(I.foot) + 6.5 / 16, 0.0125); add(mesh(T3, X3.shards, 40, 9), X(I.drop[0] + 3.4), Y(I.foot) + 4.5 / 16, 0.021); e.bits = add(mesh(T3, X3.shards, 40, 9), X(I.drop[0] + 2.6), Y(I.foot) + 4.5 / 16, 0.0215); e.bits.scale.x = -1; }
    for (const b of B){ const m = e.g[b.w]; m.visible = b.st !== 'gone'; m.position.set(b.x + W / 2, b.y + HH / 2, b.st === 'in' ? 0.0126 : 0.0465); } e.bits.visible = B[1].st === 'gone' || B[0].st === 'gone';
  },
  broadcairn(e, P, dt, c){
    const T = c.T, S = STEP, R = c.RULE, key = e.mk.key, { dx, dy, go, events } = c, over = Math.abs(dx) < S.w * T / 2 + 0.1, mv = e.mv || (e.mv = free((c.movers || []).find(m => m.key === key))), ox = (e.mk.x - S.lie) * T, top = S.tall * T;
    if (e.dead == null){ e.dead = R.gates.has(key); if (e.dead && mv) e.x = e.home.x = mv.cx; }   // worked out: it is where it was left, and does not stir again
    const watched = over || Math.sign(e.x - P.x) === P.face, near = Math.abs(dx) < S.wake && Math.abs(dy) < 4; if (e.struck){ e.struck = false; e.jolt = 0.25; } e.jolt = Math.max(0, (e.jolt || 0) - dt);
    if (e.dead) e.st = 'idle';
    else if (e.st === 'idle'){ if (near && !watched && Math.abs(dx) > 1.8){ go('loose'); e.face = Math.sign(dx) || 1; events.push({ type: 'notice', e }); } }
    else if (e.st === 'loose'){ e.face = Math.sign(dx) || e.face; const nx = e.x + e.face * S.chase * dt, w = S.w * T / 2 - 0.1;
      if (Math.abs(dx) > 0.3 && !c.solidAt(nx + e.face * w, e.y + 0.3) && c.ground(nx, e.y + 0.3) > e.y - 0.1) e.x = nx;
      if (watched || !near) go('settle'); else if (Math.abs(dx) < 1.5 && c.hit(e.x - 1.15, e.y, e.x + 1.15, e.y + 1.4, e.d.word, e.x)) go('settle'); }
    else if (e.st === 'settle'){ if (e.tm > 0.35){ go('idle'); events.push({ type: 'cairn', at: { x: e.x, y: e.y + 0.3 } }); } }
    else go('idle');
    const whole = e.st === 'idle'; if (mv){ mv.fx = e.x; mv.fy = whole ? e.y + top : -99; }
    // on the ledge: it has done what it was for, and it stays where he left it
    if (!e.dead && P.grounded && P.y > e.y + (S.ledge - S.floor) * T - 0.1 && P.x > ox + S.niche[0] * T && P.x < ox + (S.niche[1] + 1) * T && P.y < e.y + (S.ledge - S.floor + 2) * T){ e.dead = true; if (mv) mv.cx = e.x; events.push({ type: 'solved', key, at: { x: e.x, y: e.y + top } }); }
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), P0 = [['slab', 17, -1.0, 0.27], ['slab', 17, 0.05, 0.27], ['slab', 17, 1.0, 0.27], ['stone', 13, -0.72, 0.8], ['slab', 17, 0.18, 0.8], ['stone', 13, 0.95, 0.8], ['slab', 17, -0.55, 1.3], ['slab', 17, 0.5, 1.3], ['cap', 40, 0, 1.76]];
      e.g = P0.map(([k, w, x, y], i) => { const m = mesh(T3, X[k], w, k === 'cap' ? 8 : 9); c.E.scene.add(m); return { m, at: [x, y], i, x: e.x + x, y: e.y + y, r: 0 }; }); }
    const loose = e.st === 'loose'; for (const s of e.g){ const cap = s.i === 8, tx = loose ? e.x - e.face * (s.i % 3 - 1) * 0.75 : e.x + s.at[0] + (e.jolt ? Math.sin(e.jolt * 60 + s.i) * 0.03 : 0), ty = loose ? e.y + (cap ? 1.35 : 0.3 + Math.floor(s.i / 3) * 0.42) + Math.abs(Math.sin(e.tm * 9 + s.i * 1.3)) * (cap ? 0.2 : 0.4) : e.y + s.at[1], u = Math.min(1, dt * (loose ? 14 : 12));
      s.x += (tx - s.x) * u; s.y += (ty - s.y) * u; s.r = loose ? (cap ? Math.sin(e.tm * 8) * 0.12 : s.r + dt * 6 * (s.i % 2 ? 1 : -1)) : s.r * (1 - u); s.m.position.set(s.x, s.y, 0.035 + s.i * 0.0005); s.m.rotation.z = s.r; s.m.material.color.setHex(loose ? 0xffe8d8 : 0xffffff); }
  },
};
const borneBy = (b, m, HH, W) => !!m && m.st !== 'fall' && b.y <= m.y + HH + 0.02 && b.y > m.y + HH - 0.3 && m.x < b.x + W - 0.02 && m.x + W > b.x + 0.02;
