// The hero in moving parts, third trial: he can put on any armour and take up any weapon (gear.js, moves.js). Nothing in the game
// uses it yet. His pieces sit on joints that are worked out afresh every redraw; they are laid on a small picture at the
// game's own pixel size and the ink line is drawn round the whole of him last, so no seam shows and he is never smoother
// than pixels. Lengths are pixels, y runs up, his feet are at 0; angles as in rig.js.
import { clamp, lerp, reach, pose } from '../../src/side/rig.js'; import { WEAPONS, THINGS, ARMOURS } from './gear.js';
const PAL = { a: '#be4a2f', b: '#d77643', c: '#ead4aa', d: '#e4a672', e: '#b86f50', f: '#733e39', g: '#3e2731', h: '#a22633', i: '#e43b44', t: '#ffffff', u: '#c0cbdc', v: '#8b9bb4', w: '#5a6988', x: '#3a4466', y: '#262b44', z: '#181425', F: '#c28569', Y: '#fee761', O: '#feae34', R: '#f77622', C: '#2ce8f5', B: '#0099db', D: '#124e89', G: '#63c74d', M: '#3e8948', N: '#265c42' };
const KEYS = Object.keys(PAL), RGB = KEYS.map(k => [1, 3, 5].map(i => parseInt(PAL[k].slice(i, i + 2), 16))), INK = KEYS.indexOf('z') + 1;
const DIM = { t: 'v', u: 'w', v: 'w', w: 'x', x: 'y', f: 'g', d: 'e', c: 'd', C: 'B', B: 'D', D: 'y', O: 'b', Y: 'O', b: 'a' };   // a limb on his far side: a step darker
// a piece: its pixels, and the point in it that sits on its joint
const DRAW = {
  head: [4, 9.5, '.ttttu..', 'uttttttu', 'uttttttt', 'vutttttt', 'vuuvtzzv', 'vvuvtzzt', 'zzvvvttt', '..zzvvtt', '....zvvv'],
  headF: [4, 9.5, '..tttu..', '.tttttt.', 'tttttttt', 'twttttvt', 'tzzttzzt', 'tzzttzzt', 'vttvvttv', '.vttttv.', '..tvvt..'],
  headB: [4, 9.5, '..tttu..', '.tttttu.', 'tttttuuv', 'ttttuuuv', 'tttuuuvv', 'gffffffg', 'uuuuvvvw', '.uuvvvw.', '..vvww..'],
  collar: [4.5, 3, '...hhhg..', '.ffhhhhg.', 'ffhhihhhg', 'fhhgghhg.', '.fgg.gg..'],
  collarF: [4.5, 2.5, 'hh.....hh', 'ihhhhhhhi', 'fhhiiihhf', '.fhhhhhf.', '...fhf...'],
  chest: [4.5, 9, '..xwvvw..', '.yxwvuvw.', 'yyxwvuuvw', 'ygfxwvvvw', 'yyffxwwwx', '.yygdfxx.', '.yxwwffy.', '..zzzzzf.', '..yxwxy..'],
  chestF: [6, 9, '..wvvuuvvw..', '.wwvvuuvvww.', '.xwvvuuvvwx.', '.yfxvuuvwxy.', '..ffxwwwxx..', '..xxffwxxy..', '..ywwfdwwy..', '...zzzffz...', '...yxwwxy...'],
  hip: [4.5, 3, 'gffedffg.', 'gfgxzyyxx', 'zggwwxyyy', '.yxxyyyy.', '..yyyyy..'],
  hipF: [5.5, 3, '.gffedeffg.', '.yyyyyyyyy.', '.yxyyyyyxy.', '..xyyyyyx..', '..yyy.yyy..'],
  sash: [1.5, 0.5, 'iih', 'iih', 'hii', 'iih', 'iih', '.ih', '.hf', '.i.'],
  arm: [3, 1.5, '.xwwx.', '.xwwx.', 'yxwwxy', 'yxyxyx', 'yyxyxy', '.gffg.', '.gdfg.', '.yxxy.', '.xwwx.'],
  shoulder: [4, 3, '..xwvw..', '.xwvuvw.', 'xwvutuvw', 'xwvvuvvw', 'zxwvvvwz', '.zzzzzz.', '.xwvuvw.', '.yxwwwy.'],
  elbow: [2, 2, '.wv.', 'wvuv', 'xwvw', '.xx.'],
  fore: [2.5, 0.5, '.yxy.', '.xwx.', 'xwvuw', 'xwvtw', 'xwvuw', '.xwx.', 'gfeeg', 'gfffg', '.gff.'],
  thigh: [3.5, 1.5, '.xwvvw.', 'xwwvuvw', 'xwvvuwx', 'yxwvvwx', 'yyxwwxy', '.gfffg.', '.yyyyy.', '.yyxyy.', '..yyy..'],
  knee: [2.5, 2, '.xwv.', 'xwvuv', 'xwvtv', '.xwv.', '..x..'],
  tasset: [2.5, 0, 'xwvvw', 'xwvuw', 'xwvvw', 'zxwwz', '.zzz.', '.xwx.'],
  shin: [2.5, 1, '.yyy.', '.yyy.', 'gfeeg', '.gffe', '.gffg', '.ggdf', '.gffg', '.gffg'],
  foot: [2, 0.5, 'gffe...', 'gfffe..', 'ggfffff'],
  sword: [2, 2, '...cc...........', '...cdttttttt....', 'eFfOuvvuuutttttt', '...cdvvvvvuuuut.', '...ee...........'],
};
// each piece four times as fine, its steps kept as steps (Scale2x, twice), so that it can be turned without breaking up
function fine(rows, dim, times = 2, map = null, square = false){ let w = rows[0].length, h = rows.length, a = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < w; x++){ let c = r[x]; if (map && map[c]) c = map[c]; a[y * w + x] = c === '.' ? 0 : KEYS.indexOf(dim && DIM[c] || c) + 1; } });
  for (let k = 0; k < times; k++){ const W = w * 2, o = new Uint8Array(W * h * 2), P = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const p = P(x, y), A = P(x, y - 1), B = P(x + 1, y), C = P(x - 1, y), D = P(x, y + 1), i = y * 2 * W + x * 2; if (square){ o[i] = o[i + 1] = o[i + W] = o[i + W + 1] = p; continue; } o[i] = C === A && C !== D && A !== B ? A : p; o[i + 1] = A === B && A !== C && B !== D ? B : p; o[i + W] = D === C && D !== B && C !== A ? C : p; o[i + W + 1] = B === D && B !== A && D !== C ? D : p; }
    a = o; w = W; h *= 2; } return { a, w, h, k: 2 ** times }; }
for (const k in WEAPONS) if (WEAPONS[k].d) DRAW[WEAPONS[k].main || WEAPONS[k].off] = WEAPONS[k].d; Object.assign(DRAW, THINGS);
const GEAR = new Set(['sword', 'great', 'hammer', 'spear', 'hook', 'handle', 'bow', 'scythe', 'short', 'shield', 'ball']), TEX = {};
const rowsOf = (A, n) => ARMOURS[A].p[n] ? [ARMOURS[A].p[n], null] : [DRAW[n], GEAR.has(n) || n.startsWith('head') || n.startsWith('collar') || n === 'sash' ? null : ARMOURS[A].map];
function tex(A, n){ return TEX[A + n] ||= (() => { const [d, map] = rowsOf(A, n), [ax, ay, ...rows] = d; if (rows.some(r => r.length !== rows[0].length)) throw new Error('uneven piece ' + A + ' ' + n + ' ' + rows.map(r => r.length)); for (const r of rows) for (const c of r) if (c !== '.' && !PAL[c]) throw new Error('no colour ' + c + ' in ' + A + ' ' + n); return { ax, ay, R: Math.hypot(Math.max(ax, rows[0].length - ax), Math.max(ay, rows.length - ay)) + 1, near: fine(rows, false, 2, map, n === 'great' || n === 'hammer'), far: fine(rows, true, 2, map, n === 'great' || n === 'hammer'), raw: fine(rows, false, 0, map) }; })(); }
const ci = c => KEYS.indexOf(c) + 1, COOL = new Uint8Array(KEYS.length + 1).map((_, i) => i === ci('R') ? ci('h') : i === ci('O') ? ci('R') : i === ci('Y') ? ci('O') : i);   // the fire in his armour, burning low
export const LUM = [0, ...RGB.map(c => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255)];
const nearest = (a, to) => a + 2 * Math.PI * Math.round((to - a) / (2 * Math.PI));   // the same angle, by the short way
const HOT = new Uint8Array(KEYS.length + 1).map((_, i) => ({ t: 'Y', u: 'O', v: 'R' })[KEYS[i - 1]] ? KEYS.indexOf({ t: 'Y', u: 'O', v: 'R' }[KEYS[i - 1]]) + 1 : i);   // the blade with fire in it
export const SIZE = { N: 160, OX: 80, OY: 30 };
const L = { arm: 6.6, fore: 7, thigh: 7, shin: 6.4, ankle: 2.5 }, N = 160, OX = 80, OY = 30;   // the picture he is put together on, and where his feet are in it (from below)

// ---- his poses: where his hips, feet and hands are. Everything between is worked out
const STAND = { hx: 0, hy: 15.3, lean: 0.02, nod: 0, nx: -2, ny: 0, nr: 0, fx: 2.5, fy: 0, fr: 0, ax: 3.6, ay: -12.6, bl: -0.42, gx: -0.5, gy: -12.8, tw: 0, b2: 0 };
function idle(t){ const b = Math.sin(t * 1.9), s = Math.sin(t * 0.83 + 1); return { ...STAND, hx: 0.35 * s, hy: 15.3 - 0.25 + 0.25 * b, lean: 0.02 - 0.02 * b, nod: 0.03 * Math.sin(t * 1.9 - 0.9), ay: -12.6 + 0.5 * Math.sin(t * 1.9 - 0.6), ax: 3.6 + 0.3 * s, bl: -0.42 + 0.05 * Math.sin(t * 1.9 - 1.1) + 0.03 * s, gy: -12.6 + 0.4 * b, br: b }; }
const spline = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const p = K[Math.max(0, i - 1)], a = K[i], b = K[i + 1], n = K[Math.min(K.length - 1, i + 2)], h = b[0] - a[0], v = (u - a[0]) / h, o = [];
  for (let j = 1; j < a.length; j++){ const ma = (b[j] - p[j]) / (b[0] - p[0] || 1) * h, mb = (n[j] - a[j]) / (n[0] - a[0] || 1) * h, v2 = v * v, v3 = v2 * v; o.push((2 * v3 - 3 * v2 + 1) * a[j] + (v3 - 2 * v2 + v) * ma + (3 * v2 - 2 * v3) * b[j] + (v3 - v2) * mb); } return o; };
export const STRIDE = 2.6 * 16, DOWN = 0.36;   // the ground covered by two steps (as the game's run), and how much of it each foot is down for
// a foot through one stride: on the ground it goes back exactly as fast as the ground does, so it never slides
const LAND = 8.6, OFF = LAND - DOWN * STRIDE, SWING = [[0, OFF, 0, -0.35], [0.14, OFF - 5, 3.6, -1.0], [0.4, -7.5, 9, -1.35], [0.66, 3.5, 7, -0.5], [0.87, 11.5, 3, 0.25], [1, LAND, 0, 0.12]];
const footAt = p => { p -= Math.floor(p); if (p < DOWN) return [LAND - p * STRIDE, 0, p < 0.06 ? 0.12 * (1 - p / 0.06) : p > DOWN - 0.12 ? -0.35 * (p - DOWN + 0.12) / 0.12 : 0]; return spline(SWING, (p - DOWN) / (1 - DOWN)); };
function run(p){ const n = footAt(p), f = footAt(p + 0.5), c = Math.cos((p + 0.04) * 2 * Math.PI), up = -0.22 - 0.8 * c, el = 1.2 - 0.3 * c, u2 = 0.05 + 0.95 * c, e2 = 1.5 + 0.3 * c, lean = 0.34 + 0.04 * Math.cos((p - 0.1) * 4 * Math.PI);
  const h = (u, e, k) => [Math.sin(u) * L.arm + Math.sin(u + e) * L.fore, -Math.cos(u) * L.arm - Math.cos(u + e) * L.fore][k];
  return { hx: -0.5, hy: 14.4 - 1.5 * Math.cos((p - 0.15) * 4 * Math.PI), lean, nod: 0.05 * Math.cos((p - 0.02) * 4 * Math.PI), nx: n[0], ny: n[1], nr: n[2], fx: f[0], fy: f[1], fr: f[2], ax: h(up, el, 0), ay: h(up, el, 1), bl: up + el - 1.571 + 0.75, gx: h(u2, e2, 0), gy: h(u2, e2, 1), br: 0 }; }
const SKID = { hx: -3, hy: 13.2, lean: -0.24, nod: 0.12, nx: -4, ny: 0, nr: 0, fx: 8.5, fy: 0, fr: 0.3, ax: 6.5, ay: -10, bl: 0.05, gx: -7, gy: -7 };
const NONE = { yw: 0, sp: 0, tw: 0, mx: 0, y: 0, glow: 0, b2: 0, bend: 0, tr: 0, fk: 0, fa: -1.57, fl: 9, dr: 0, gone: 0 };   // what only a move uses: turned about, tumbling, both hands on it, carried forward, in the air, fire in the blade
const TINT = ['#fee761', '#a22633', '#0099db', '#3e8948', '#ead4aa', '#8b9bb4', '#e43b44', '#feae34', '#b55088', '#ffffff', '#63c74d', '#2ce8f5'].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));   // each limb a flat colour, to see how he is made
const ss = v => { v = clamp(v); return v * v * (3 - 2 * v); };
// How his body answers a blow, so that he is not a plank with an arm on it. The hips sit down and stay back; the back
// bends in the middle and the chest goes out over the front knee; the shoulders turn with the sword hand. h: what is
// asked of him a moment from now, so that hips and chest set off before the hand does. k: how much of it (1 in a blow).
const follow = (c, h, a, k, air) => { const lu = clamp((h.lean - 0.12) / 0.4) * k, ba = clamp(-h.lean / 0.3) * k * (1 - clamp(h.hy - 14)), g = air ? 0 : 1, hand = clamp((a.ax - 4) / 8.6, -1, 1), high = clamp((a.ay - 1) / 10, -1, 1);
  return { hx: h.hx - (4.2 * lu + 2 * ba) * g, hy: Math.max(Math.min(h.hy, 7.4), h.hy - (0.6 * lu + 2.6 * ba) * g), lean: h.lean > 0.5 ? 0.5 + (h.lean - 0.5) * 0.55 : h.lean, bend: c.bend + (a.bend || 0) * k + k * (high > 0 ? -(h.lean < 0 ? 0.42 + h.lean * 0.5 : 0.42) * high : -0.26 * high), tr: k * (hand * 3.4 + (a.tr || 0)), nod: h.nod }; };
export class HeroRig {
  constructor(armour = 'plate', weapon = 'sword'){ this.A = armour; this.weapon = weapon; this.pa = 0; this.pv = 0; this.yaw = 0; this.w = 0; this.skid = 0; this.lx = 0; this.t = 0; this.v = 0; this.buf = new Uint8Array(N * N); this.who = new Uint8Array(N * N); this.cape = null; this.neck = { x: 0, y: 28 }; this.tip = null; }
  wear(a){ this.A = a; this.cape = null; } wield(w){ this.weapon = w; }
  // P: x, y (pixels; y off the ground), vx (pixels a second), face, dist (pixels run), go (running), mv (null, or the move
  // he is in: { def, t, face })
  step(dt, P){ this.t += dt; this.dt = dt; const top = 121.6, slow = !P.go && this.w > 0.5 && !P.mv;
    if (slow && this.was) this.skid = 1; this.was = P.go; this.skid = Math.max(0, this.skid - dt / 0.3); this.w += ((P.go && !P.mv ? 1 : 0) - this.w) * (1 - Math.exp(-dt * 16));
    const want = P.face > 0 ? 0 : Math.PI, s = dt / 0.15 * Math.PI; this.yaw = this.yaw < want ? Math.min(want, this.yaw + s) : Math.max(want, this.yaw - s);
    this.lx += ((P.go ? clamp((top - Math.abs(P.vx)) / top) * 0.25 : 0) - this.lx) * (1 - Math.exp(-dt * 18));
    const W = this.W = WEAPONS[this.weapon], a = Object.assign(idle(this.t), W.hold), b = Object.assign(run(P.dist / STRIDE), W.run), c = { ...NONE }; if (W.hold){ a.ay += 0.45 * Math.sin(this.t * 1.9 - 0.6); a.bl += 0.03 * Math.sin(this.t * 1.9 - 1.1); if (W.off) a.gy += 0.4 * Math.sin(this.t * 1.9 - 0.2); } if (W.run && W.run.ay !== undefined) b.ay += 0.8 * Math.cos((P.dist / STRIDE + 0.2) * 4 * Math.PI); const w = this.w * this.w * (3 - 2 * this.w), k = Math.sin(Math.min(1, this.skid * 1.15) * Math.PI / 2) ** 2 * (1 - w); for (const q in a){ c[q] = lerp(a[q], b[q] ?? 0, w); if (q in SKID && !(W.hold && q in W.hold)) c[q] = lerp(c[q], SKID[q], k); } c.lean += this.lx;
    let bk = 0, h = c, ah = c; const air = P.y > 0.5;
    if (P.mv){ const D = P.mv.def, T1 = P.mv.t; if (P.mv !== this.mv){ this.snap = { ...c, ...this.raw, yw: 0, sp: 0, mx: 0, y: 0 }; for (const q of ['bl', 'b2', 'fa']) if (D.keys[q]) this.snap[q] = nearest(this.snap[q], D.keys[q][0][1]); this.mv = P.mv; }
      const m = pose(D, T1, this.snap); if (!D.air){ m.nx -= m.mx; m.fx -= m.mx; } if (!(P.y > 0)){ m.ny = Math.max(0, m.ny); m.fy = Math.max(0, m.fy); } h = pose(D, T1 + 0.06, this.snap); ah = pose(D, T1 + 0.045, this.snap); bk = 1; this.c = m; this.out = 1; this.last = m; this.raw = m; }
    else { this.mv = null; this.out = Math.max(0, (this.out || 0) - dt / (P.go ? 0.17 : 0.44)); const u = this.out; if (u > 0){ for (const q of ['bl', 'b2', 'fa']) this.last[q] = nearest(this.last[q] ?? 0, c[q]);
        // back to himself from the ground up: the back foot, the hips, his spine, the other foot, and the blade last
        const legs = ss((u - 0.35) / 0.65), back = ss((u - 0.2) / 0.72), arms = ss(u / 0.84), n = ss((u - 0.48) / 0.52), f = ss((u - 0.08) / 0.5), O = { hx: legs, hy: legs, lean: back, nod: arms, nx: n, ny: n, nr: n, fx: f, fy: f, fr: f };
        for (const q in c) if (!(q === 'yw' || q === 'sp' || q === 'mx' || q === 'y')) c[q] = lerp(c[q], this.last[q] ?? c[q], O[q] ?? arms); c.ny += Math.sin(n * Math.PI) * 2.2; c.fy += Math.sin(f * Math.PI) * 1.6; bk = back; } this.c = c; this.raw = { ...c }; }
    { const b = follow(this.c, h, ah, bk, air), s = this.sp ||= {}, n = Math.max(1, Math.ceil(dt * 300)), q1 = dt / n, w0 = lerp(95, 36, bk), z = lerp(1, 0.56, bk); this.c = { ...this.c }; for (const q in b){ const v = s[q] ||= [b[q], 0], w = q === 'nod' ? w0 * 0.75 : q[0] === 'h' ? w0 * 1.1 : w0; for (let i = 0; i < n; i++){ v[1] += (w * w * (b[q] - v[0]) - 2 * z * w * v[1]) * q1; v[0] += v[1] * q1; } this.c[q] = v[0]; }
      // a longer stance for a lunge: the foot behind stays where it was, and the leg stretches
      const lu = clamp((this.c.lean - 0.15) / 0.38) * bk * (air ? 0 : 1), sg = clamp((this.c.fx - this.c.nx) / 6, -1, 1), nb = Math.max(0, sg), fb = Math.max(0, -sg); this.c.nx += lu * (0.4 * fb - 4.4 * nb); this.c.fx += lu * (0.4 * nb - 4.4 * fb); this.c.hy = Math.max(6.6, this.c.hy);
      // a foot that moves is picked up and put down
      for (const [x, y] of [['nx', 'ny'], ['fx', 'fy']]){ const X = this.c[x] + P.x, was = this['w' + x] ?? X, v = Math.abs(X - was) / dt, up = bk * (air ? 0 : 1) * clamp((v - 40) / 320) * 3.2; this['w' + x] = X; const q = this['l' + x] = lerp(this['l' + x] || 0, up, 1 - Math.exp(-dt * (up > (this['l' + x] || 0) ? 60 : 26))); this.c[y] += q; } }
    this.turned = P.mv ? (P.mv.face || 1) * this.c.yw : 0; this.Y = this.yaw + this.turned; if (W.chain) this.swing(dt, P); this.joints(P); this.cloth(dt, P); }
  // the bell's tongue hanging from its chain when no blow moves it
  swing(dt, P){ const X = P.x + (this.ht ? this.ht.x : 0), v = clamp((X - (this.hx0 ?? X)) / dt, -400, 400); this.hx0 = X; const a = clamp((v - (this.hv ?? v)) / dt, -1600, 1600); this.hv = lerp(this.hv ?? v, v, 0.25); const n = Math.ceil(dt * 240), h = dt / n; for (let i = 0; i < n; i++){ this.pv += (-95 * Math.sin(this.pa) - a * 0.055 * Math.cos(this.pa) - 2.6 * this.pv) * h; this.pa = clamp(this.pa + this.pv * h, -1.7, 1.7); } }
  joints(P){ const c = this.c, cs = Math.cos(this.Y), sn = Math.sin(this.Y), q = Math.abs(cs), T = []; this.front = q < 0.62; this.rear = this.front && sn < 0; this.f = cs >= 0 ? 1 : -1;
    const pj = (p, z) => ({ x: p.x * cs + z * sn, y: p.y }), put = (n, p, r, o = {}) => T.push({ n, x: p.x, y: p.y, r, ...o });
    const hip = { x: c.hx, y: c.hy }, RL = L.thigh + L.shin - 0.15, y0 = hip.y; for (const [x, y, r] of [[c.nx, c.ny, c.nr], [c.fx, c.fy, c.fr]]) { const d = x - 0.5 - hip.x; hip.y = Math.min(hip.y, 0.6 + L.ankle + y * 5 + Math.abs(Math.sin(r)) * 1.2 + Math.sqrt(Math.max(4, RL * RL - d * d))); } this.sunk = Math.max(y0 - hip.y, (this.sunk || 0) * Math.exp(-(this.dt || 0) * 17)); hip.y = y0 - this.sunk; const up = (p, d, r) => ({ x: p.x + Math.sin(r) * d, y: p.y + Math.cos(r) * d }), top = c.lean + c.bend, waist = up(hip, 1.5, c.lean * 0.4), mid = up(waist, 4.6, c.lean), sh = up(mid, 5.4 + 0.35 * (c.br || 0), top), nk = up(mid, 6.8 + 0.35 * (c.br || 0), top);
    const twist = this.w * 1.6 * Math.cos((P.dist / STRIDE + 0.04) * 2 * Math.PI), limb = (from, to, l1, l2, bend, z) => { const k = reach(from, to, l1, l2, bend), A = pj(from, z), M = pj(k.mid, z * 1.12), E = pj(k.end, z); return { A, M, E, r1: Math.atan2(M.x - A.x, -(M.y - A.y)), r2: Math.atan2(E.x - M.x, -(E.y - M.y)), end: k.end }; };
    const F = this.f, sd = r => r * cs;
    const near = { x: sh.x - 0.6 - twist + c.tr, y: sh.y - 0.8 - Math.abs(c.tr) * 0.12 }, far = { x: sh.x + 0.8 + twist + c.tr * lerp(-0.8, 0.45, c.tw), y: sh.y - 0.8 };
    const an = limb(near, { x: near.x + c.ax, y: near.y + c.ay }, L.arm, L.fore, -1, -6), G2 = this.W.g2, gp = { x: near.x + c.ax - Math.cos(c.bl) * G2, y: near.y + c.ay - Math.sin(c.bl) * G2 }, af = limb(far, { x: lerp(far.x + c.gx, gp.x, c.tw), y: lerp(far.y + c.gy, gp.y, c.tw) }, L.arm, L.fore, -1, 6);
    const dip = 0.24 * sn; for (const l of [an, af]){ const e = l.end.x * dip; l.E.y -= e; l.M.y -= e * 0.5; l.r1 = Math.atan2(l.M.x - l.A.x, -(l.M.y - l.A.y)); l.r2 = Math.atan2(l.E.x - l.M.x, -(l.E.y - l.M.y)); }   // seen a little from above, so an arm swung round goes round
    const lg = (x, y, r, z) => { const a = { x: clamp(x - 0.5, hip.x - 12.9, hip.x + 12.9), y: y + L.ankle + Math.abs(Math.sin(r)) * 1.2 }; return limb({ x: hip.x + (z < 0 ? -0.3 : 0.3) * c.tr, y: hip.y - 0.6 }, a, L.thigh, L.shin, 1, z); }, ln = lg(c.nx, c.ny, c.nr, -2.4), lf = lg(c.fx, c.fy, c.fr, 2.4);
    const rn = c.nr * cs, rf = c.fr * cs, foot = { m: F }, fr = this.front;
    const leg = (l, r, o, kn) => { put('foot', l.E, r, { ...o, ...foot }); put('shin', l.M, l.r2, o); put('thigh', l.A, l.r1, o); put('knee', { x: l.M.x + 0.6 * cs, y: l.M.y }, (l.r1 + l.r2) / 2, o); };
    const arm = (l, o) => { put('arm', l.A, l.r1, o); put('fore', l.M, l.r2, o); put('elbow', l.M, (l.r1 + l.r2) / 2, o); }, plate = (l, o) => put('shoulder', { x: l.A.x, y: l.A.y + 0.8 }, clamp(Math.atan2(Math.sin(l.r1), Math.cos(l.r1)) * 0.5, -1.1, 1.1), o);
    const wp = pj(waist, 0), hp = pj(hip, 0), FA = { far: 1, g: 'fa' }, FL = { far: 1, g: 'fl' }, NL = { g: 'nl' }, tas = (l, z, o) => { const p = pj({ x: hip.x + 0.6, y: hip.y + 1 }, z); put('tasset', p, l.r1 * 0.55, o); };
    // what is in the other hand
    const W = this.W, offs = () => { if (!W.off || c.gone > 0.5) return; const ox = Math.cos(c.b2), oy = Math.sin(c.b2), X = ox * cs + 0.1 * sn, Yo = oy - ox * dip, m = Math.abs(cs) > 0.2 ? F : X >= 0 ? 1 : -1, r = Math.atan2(Yo, X), r2 = m > 0 ? r : r - Math.PI, flat = W.off === 'shield', E = af.E;
      if (W.string){ const ln = Math.max(0.3, q), t = s => ({ x: E.x + (-5 * Math.cos(r2) * ln * m - s * 10 * Math.sin(r2)), y: E.y + (-5 * Math.sin(r2) * m + s * 10 * Math.cos(r2)) }), a = t(1), b = t(-1), h = c.dr > 0.05 ? an.E : null; T.push({ line: h ? [a, { ...h }, b] : [a, b], c: 't', g: 'str', x: 0, y: 0, r: 0 }); if (h){ const u = { x: E.x + 5 * X, y: E.y + 5 * Yo }; T.push({ line: [{ ...h }, u], c: 'C', g: 'arr', x: 0, y: 0, r: 0 }, { line: [{ x: u.x - 2 * X, y: u.y - 2 * Yo }, u], c: 't', wide: 1, g: 'arr', x: 0, y: 0, r: 0 }); } put('bow', E, r2, { g: 'of', m, len: ln }); }
      else { put(W.off, E, r2, { g: 'of', m, len: flat ? lerp(1, W.offLen, q) : clamp(Math.hypot(X, Yo), 0.35, 1) }); this.tip2 = { x: E.x + X * W.len, y: E.y + Yo * W.len }; this.in2 = { x: E.x + X * W.inner, y: E.y + Yo * W.inner }; } };
    // from the back of him to the front
    if (!W.offTop) offs(); arm(af, FA); plate(af, { far: 1, g: 'fp' }); leg(lf, rf, FL); if (fr) leg(ln, rn, NL);
    put(fr ? 'hipF' : 'hip', { x: hp.x, y: hp.y + 0.6 }, -sd(c.lean * 0.3)); const cn = fr ? 'chestF' : 'chest', md = pj(mid, 0); put(cn, wp, -sd(c.lean), { g: 'b', lo: 1 }); put(cn, md, -sd(top), { g: 'b', hi: 1 });   // his back in two halves, so that it bends
    this.sashAt = pj({ x: hip.x + 3 * q, y: hip.y + 0.2 }, 0); if (!this.rear) put('sash', this.sashAt, this.sash?.a ?? 0, { g: 's' });
    if (!fr) leg(ln, rn, NL); else tas(lf, 4.4, { g: 'ft', far: 1 }); tas(ln, fr ? -4.4 : 0, { g: 'nt' });
    const n2 = pj(nk, 0), hr = -(top * 0.4 + c.nod) * cs, hd = pj(up(nk, 0.2, top), 0); put(fr ? 'collarF' : 'collar', { x: n2.x - 0.6 * cs, y: n2.y - 0.8 }, -sd(top) * 0.6, { g: 'c' });
    put(this.rear ? 'headB' : fr ? 'headF' : 'head', { x: Math.round(hd.x + 0.4 * cs), y: Math.round(hd.y) }, Math.round(hr / 0.12) * 0.12, { g: 'h' });   // his mask is moved by whole pixels, so it keeps its face
    const bx = Math.cos(c.bl), by = Math.sin(c.bl), dx = bx * cs + 0.1 * sn, dy = by - bx * dip, br = Math.atan2(dy, dx), len = clamp(Math.hypot(dx, dy), 0.35, 1), hand = an.E, F2 = Math.abs(cs) > 0.2 ? F : dx >= 0 ? 1 : -1;
    if (W.offTop) offs(); put('arm', an.A, an.r1, { g: 'na' }); if (W.main) put(W.main, hand, F2 > 0 ? br : br - Math.PI, { g: 'sw', m: F2, len, hot: c.glow > 0.5 }); if (W.back && !P.mv && (this.out || 0) < 0.5 && c.bl > 1.2){ const s = T.pop(); T.splice(T.findIndex(p => p.g === 'b'), 0, s); } /* carried on his shoulder, it lies behind him */ put('fore', an.M, an.r2, { g: 'na' }); put('elbow', an.M, (an.r1 + an.r2) / 2, { g: 'na' }); plate(an, { g: 'np' });
    let ball = null; if (W.chain){ const H = { x: hand.x + dx * 6, y: hand.y + dy * 6 }, sw = { x: Math.sin(this.pa) * 9, y: -Math.cos(this.pa) * 9 }, kx = Math.cos(c.fa) * c.fl, ky = Math.sin(c.fa) * c.fl, B = { x: H.x + lerp(sw.x, kx * cs + 0.1 * sn, c.fk), y: H.y + lerp(sw.y, ky - kx * dip, c.fk) }; if (B.y + (P.y || 0) < 3.4) B.y = 3.4 - (P.y || 0); this.ht = H; const ddx = B.x - H.x, ddy = B.y - H.y, pv = this.pb || B, bend = clamp(((pv.x - B.x) * -ddy + (pv.y - B.y) * ddx) / (Math.hypot(ddx, ddy) || 1) * 0.5, -5, 5) * c.fk; this.pb = { x: lerp(pv.x, B.x, 0.12), y: lerp(pv.y, B.y, 0.12) }; const d = Math.hypot(ddx, ddy) || 1, line = []; for (let i = 0; i <= 8; i++){ const u = i / 8, k = Math.sin(u * Math.PI) * bend / d; line.push({ x: H.x + ddx * u - ddy * k, y: H.y + ddy * u + ddx * k }); } T.push({ line, c: 'u', c2: 'w', g: 'ch', x: 0, y: 0, r: 0 }); put('ball', B, Math.atan2(ddy, ddx) + Math.PI / 2, { g: 'ba', m: 1 }); ball = T[T.length - 1]; ball.d = { x: ddx / d, y: ddy / d }; }
    this.depth = (an.end.x + bx * 13) * sn; let pts = [hand, this.hd = { ...hd }, n2, hp]; this.back = { x: pj({ x: nk.x - 2.6, y: 0 }, 0).x, y: nk.y - 1.4 }; pts.push(this.back); let bb = br;
    if (c.sp){ const an = -c.sp * (P.mv ? P.mv.face : P.face), co = Math.cos(an), si = Math.sin(an), X = hp.x + 2.5 * F, Yy = hip.y + 4.5, seen = new Set(), R = p => { if (seen.has(p)) return; seen.add(p); if (p.line){ for (const l of p.line) R(l); return; } const a = p.x - X, b = p.y - Yy; p.x = X + a * co - b * si; p.y = Yy + a * si + b * co; }; for (const p of T){ R(p); p.r += an; } for (const p of pts) R(p); bb += an; }   // head over heels
    this.tip = ball ? { x: ball.x + ball.d.x * 3, y: ball.y + ball.d.y * 3, br: bb } : { x: hand.x + Math.cos(bb) * W.len * len, y: hand.y + Math.sin(bb) * W.len * len, br: bb }; this.hand = ball ? { x: ball.x - ball.d.x * 7, y: ball.y - ball.d.y * 7 } : { x: hand.x + Math.cos(bb) * W.inner * len, y: hand.y + Math.sin(bb) * W.inner * len }; this.fist = { ...af.E }; this.parts = T; this.neck = { x: n2.x - 1.5 * cs, y: n2.y - 0.4 }; this.belly = hp; }
  // his cape: one chain of points down the middle of the cloth, which keeps its length, does not fold sharply and lies
  // behind his back; its width is laid out to either side of the chain, so it cannot twist. And the red sash at his belt
  cloth(dt, P){ const cs = Math.cos(this.yaw), Cp = ARMOURS[this.A].cape, M = 10, S = 2.8 * (Cp.len || 1), H = P.y || 0, pin = { x: P.x + this.back.x, y: H + this.back.y };
    if (!this.cape || Math.abs(this.cape[0].x - pin.x) > 60) this.cape = Array.from({ length: M }, (_, i) => ({ x: pin.x - cs * i * 0.55, y: pin.y - i * S, px: pin.x - cs * i * 0.55, py: pin.y - i * S }));
    const n = Math.max(1, Math.ceil(dt * 200)), h = dt / n, C = this.cape, from = { x: C[0].x, y: C[0].y }, k = Math.exp(-6 * h), hot = Math.min(1, Math.abs(P.vx) / 122);
    this.side = (this.side ?? cs) + clamp(cs - (this.side ?? cs), -dt / 0.09, dt / 0.09);
    const hold = (a, b, len, stiff, only) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3; if (only && d >= len) return; const f = (d - len) / d * stiff; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; };
    for (let s = 0; s < n; s++){ const u = (s + 1) / n;
      for (let i = 1; i < M; i++){ const p = C[i], vx = clamp((p.x - p.px) * k, -190 * h, 190 * h), vy = clamp((p.y - p.py) * k, -420 * h, (45 + (P.mv ? 90 : 0)) * h), g = Math.sin(this.t * 1.7 + i * 0.5) * 12 + Math.sin(this.t * 14 - i * 0.95) * hot * 140; p.px = p.x; p.py = p.y; p.x += vx + (-cs * 26 + g * 0.3) * h * h; p.y += vy + (-285 + g) * h * h; }
      for (let q = 0; q < 4; q++){ C[0].x = C[0].px = lerp(from.x, pin.x, u); C[0].y = C[0].py = lerp(from.y, pin.y, u);
        for (let i = 2; i < M; i++) hold(C[i - 2], C[i], S * 1.88, 0.5, true); for (let i = 1; i < M; i++) hold(C[i - 1], C[i], S, 0.5);
        for (let i = 1; i < M; i++){ const p = C[i], over = (p.x - P.x - this.belly.x) * Math.sign(cs) + 2.6 + i * 0.36; if (over > 0){ const d = Math.min(over * 0.3, 0.7) * cs * cs * Math.sign(cs); p.x -= d; p.px -= d * 0.92; } const roof = C[0].y + (H > 2 ? 40 : 1) - i * 0.35; if (p.y > roof){ p.y += (roof - p.y) * 0.5; p.py = p.y; } if (p.y < 3){ p.y = p.py = 3; } } } }
    this.py = H; this.edge = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(M - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, w = (3.6 + 5 * i / M) / 2 * this.side * (Cp.wide || 1), o = Math.sqrt(1 - Math.min(1, this.side * this.side)) * (5 + 2 * i / M), nx = -dy / d, ny = dx / d; const W = Math.abs(w) + o, g = this.side < 0 ? -1 : 1; return [{ x: p.x - nx * W * g, y: Math.max(1, p.y - ny * W * g) }, { x: p.x + nx * W * g, y: Math.max(1, p.y + ny * W * g) }]; }); 
    const q = this.sash || (this.sash = { a: 0, v: 0, px: P.x, vx: 0 }), vx = (P.x + this.sashAt.x - q.px) / dt; q.px = P.x + this.sashAt.x; q.vx = lerp(q.vx, vx, 0.3); q.v += (-90 * q.a - 9 * q.v - q.vx * 0.55) * dt; q.a = clamp(q.a + q.v * dt, -1.3, 1.3); this.px = P.x; }
  // ---- him on his small picture: 1 to n a colour, 0 nothing
  paint(only){ const B = this.buf, W = this.who; B.fill(0); W.fill(0); let id = 1; const ids = {};
    if (!only && !this.rear) this.paintCape();
    this.pm = ARMOURS[this.A].pulse && Math.sin(this.t * 3.1) + 0.4 * Math.sin(this.t * 7.7) < -0.25 ? COOL : null; for (const p of this.parts){ const g = p.g || p.n; id = ids[g] ||= Object.keys(ids).length + 2; if (p.line) this.thread(p, id); else this.stamp(p, id); if (this.rear && !only && p.g === 'b') this.paintCape(); }
    this.ink(); return B; }
  thread(p, id){ const B = this.buf, W = this.who, C = ci(p.c), D = p.c2 ? ci(p.c2) : C, hit = []; let n = 0; for (let i = 1; i < p.line.length; i++){ const a = p.line[i - 1], b = p.line[i], k = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let s = 0; s <= k; s++){ const x = Math.floor(lerp(a.x, b.x, s / k) + OX), y = Math.floor(lerp(a.y, b.y, s / k) + OY); if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue; hit.push(y * N + x, n++ % 3 === 2 ? D : C); if (p.wide) hit.push((y + 1) * N + x, C, (y - 1) * N + x, C); } }
    for (let i = 0; i < hit.length; i += 2) for (const d of [1, -1, N, -N]){ const j = hit[i] + d; if (B[j] && W[j] !== id) B[j] = INK; } for (let i = 0; i < hit.length; i += 2){ B[hit[i]] = hit[i + 1]; W[hit[i]] = id; } }
  stamp(p, id){ const X = tex(this.A, p.n), pm = p.hot || GEAR.has(p.n) ? null : this.pm, t = p.far ? X.far : p.g === 'h' && Math.abs(p.r) < 0.01 ? X.raw : X.near, B = this.buf, W = this.who, m = p.m || (/F$|B$/.test(p.n) ? 1 : this.f), hot = p.hot, ln = p.len || 1, ay = X.ay - (p.hi ? 4.6 : 0), v0 = p.lo ? (X.ay - 4.6 - 1.8) * t.k : -1, v1 = p.hi ? (X.ay - 4.6 + 1.2) * t.k : 1e9, c = Math.cos(p.r), s = Math.sin(p.r), hit = [], cx = p.x + OX, cy = p.y + OY, R = X.R;
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++){ const n = {}; let best = 0, bn = 0, none = 0;
      for (let k = 0; k < 9; k++){ const dx = x + (k % 3 + 0.5) / 3 - cx, dy = y + (Math.floor(k / 3) + 0.5) / 3 - cy, u = Math.floor((X.ax + (c * dx + s * dy) * m / ln) * t.k), v = Math.floor((ay - (c * dy - s * dx)) * t.k), q = u < 0 || v < 0 || v < v0 || v > v1 || u >= t.w || v >= t.h ? 0 : t.a[v * t.w + u]; if (!q) none++; else if ((n[q] = (n[q] || 0) + (k === 4 ? 1.5 : 1)) > bn){ bn = n[q]; best = q; } }
      if (none < 5) hit.push(y * N + x, hot ? HOT[best] : pm ? pm[best] : best); }
    // where it lies over another part of him, a line of ink between them
    for (let i = 0; i < hit.length; i += 2) for (const d of [1, -1, N, -N]){ const j = hit[i] + d; if (B[j] && W[j] !== id) B[j] = INK; }
    for (let i = 0; i < hit.length; i += 2){ B[hit[i]] = hit[i + 1]; W[hit[i]] = id; } }
  paintCape(){ const B = this.buf, W = this.who, a = this.edge.map(e => e[0]), b = this.edge.map(e => e[1]), Cp = ARMOURS[this.A].cape, K = [...Cp.K].map(ci), torn = Cp.torn || 1, M = a.length, open = Math.abs(Math.sin(this.Y)) > 0.5, sway = this.t * 2.2;
    for (let i = 0; i < M - 1; i++){ const wd = Math.hypot(b[i].x - a[i].x, b[i].y - a[i].y), n = Math.ceil(wd * 2.5) + 1; for (let v = 0; v < 8; v++) for (let k = 0; k <= n; k++){ const q = k / n, u = v / 8, x = Math.floor(lerp(lerp(a[i].x, a[i + 1].x, u), lerp(b[i].x, b[i + 1].x, u), q) - this.px + OX), y = Math.floor(lerp(lerp(a[i].y, a[i + 1].y, u), lerp(b[i].y, b[i + 1].y, u), q) - this.py + OY); if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        const e = q * wd, dn = i + u; if (dn > M - 1 - 0.75 * torn * torn && Math.sin(q * 9 + 1.3 + (torn > 1 ? Math.sin(q * 23) * 0.8 : 0)) > 0.25 + (M - 1 - dn) / (torn * torn)) continue;   // a worn hem
        const fold = Math.sin(e * 1.5 - dn * 0.32 + Math.sin(sway) * 0.5), hem = dn > M - (Cp.burn ? 2.6 + Math.sin(e * 2 + this.t * 5) * 0.7 : 2.3); B[y * N + x] = Cp.burn && hem ? (dn > M - 1.7 ? K[3] : K[0]) : open ? (e < 1.2 || wd - e < 1.2 ? K[1] : fold > 0.55 ? K[1] : K[2]) : e < 1.2 ? K[0] : e < 2.7 ? (hem ? K[3] : K[1]) : fold > 0.62 ? K[1] : K[2]; W[y * N + x] = 1; } } }
  ink(){ const B = this.buf, o = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++){ const i = y * N + x; if (!B[i] && (B[i - 1] || B[i + 1] || B[i - N] || B[i + N])) o.push(i); } for (const i of o) B[i] = INK; }
  // onto a picture's pixels (d: its data, w and h its size), his feet at (x, y) from its top left
  blit(d, w, h, x, y, tint, floor = -99){ const B = this.buf; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const q = B[j * N + i]; if (!q || j - OY < floor) continue; const X = Math.round(x) + i - OX, Y = Math.round(y) - 1 - (j - OY); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const c = tint && q !== INK ? TINT[this.who[j * N + i] % TINT.length] : RGB[q - 1], k = (Y * w + X) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
}
// one piece by itself, for the page's pictures: { w, h, px(x, y) -> 'rgb' or null }
export const piece = n => { const rows = DRAW[n].slice(2); return { w: rows[0].length, h: rows.length, px: (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.' ? PAL[rows[y][x]] : null }; };
