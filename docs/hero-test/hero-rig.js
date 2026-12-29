// The third hero of the test page: him in moving parts (a trial; nothing in the game uses it). His own pixels, cut from
// his drawings into pieces, put on joints that are worked out afresh every redraw. The pieces are laid on a small
// picture at the game's own pixel size and the ink line is drawn round the whole of him last, so no seam shows and he is
// never smoother than pixels. Lengths are pixels, y runs up, his feet are at 0; angles as in rig.js.
import { clamp, lerp, reach, pose } from '../../src/side/rig.js';
const PAL = { a: '#be4a2f', b: '#d77643', c: '#ead4aa', d: '#e4a672', e: '#b86f50', f: '#733e39', g: '#3e2731', h: '#a22633', i: '#e43b44', t: '#ffffff', u: '#c0cbdc', v: '#8b9bb4', w: '#5a6988', x: '#3a4466', y: '#262b44', z: '#181425', F: '#c28569' };
const KEYS = Object.keys(PAL), RGB = KEYS.map(k => [1, 3, 5].map(i => parseInt(PAL[k].slice(i, i + 2), 16))), INK = KEYS.indexOf('z') + 1;
const DIM = { t: 'v', u: 'w', v: 'w', w: 'x', x: 'y', f: 'g', d: 'e' };   // a limb on his far side: a step darker
// a piece: its pixels, and the point in it that sits on its joint
const DRAW = {
  head: [4, 9.5, '.ttttu..', 'vtttttt.', 'vttttttt', 'vvtttvtt', 'vvvvtzzv', 'vvvvtzzt', 'zzvvvttt', '..zzvvtt', '....zvvv'],
  headF: [4, 9.5, '..tttu..', '.tttttt.', 'tttttttt', 'twttttvt', 'tzzttzzt', 'tzzttzzt', 'vttttttv', '.vttttv.', '..tzzt..'],
  collar: [3.5, 2.5, '..hhg..', '.hhhhgg', 'ghhhhhg', '.gghhh.'],
  collarF: [4, 2.5, 'hh....hh', 'ihhhhhhi', '.hhiihh.', '..hhhh..'],
  chest: [4.5, 9, '..xwvvw..', '.yxwvvvw.', 'yyxxwvvvw', 'yyyxwwvvw', 'yyyyxwwwx', '.yyyyxxx.', '.yyyyyyy.', '..yyxyy..', '..yyyyy..'],
  chestF: [6, 9, '..wvvvvvvw..', '.wwvvvvvvww.', '.xwvvvwvvwx.', '.yxxwwwwxxy.', '..yyxxxxyy..', '..yxxxxxxy..', '..yyyyyyyy..', '...yyyyyy...', '...yyyyyy...'],
  hip: [4, 3, '.gffdfg.', 'yyxxyyyx', 'yxwwxyyy', '.yxxyyy.', '..yyyy..'],
  hipF: [5.5, 3, '.gffdddffg.', '.yyyyyyyyy.', 'xwvwyyywvwx', '.xwwyyywwx.', '..yyy.yyy..'],
  sash: [1.5, 0.5, 'iih', 'iih', 'iii', 'iih', 'iih', '.ih', '.i.'],
  arm: [3.5, 2.5, '.xwvvw.', 'xwvvvuw', 'xwvvvvw', 'xxwwvww', '.xwwwx.', '.yyxyy.', '.xwvvx.', '.yxwwy.', '..yxy..'],
  fore: [2.5, 1, '.yxy.', 'ywvux', 'xwvuw', 'ywvvw', '.xwvx', '.yxwy', '.fffg', 'gfffg', '.gff.'],
  thigh: [3.5, 1.5, '.xwvvw.', 'xwwvvvw', 'xwvvvwx', 'yxwvwwx', 'yyxwwxy', '.yyxxy.', '.yyyyy.', '.yxwxy.', '..yyy..'],
  shin: [2.5, 1, '.xwx.', 'yxwxy', '.yyxy', '.gffg', '.gffg', '.gfff', '.gfff', '.gffg'],
  foot: [2, 0.5, 'gfff...', 'gffff..', 'ggffff.'],
  sword: [1, 1.5, '..d............', 'ffFuttttttt....', '..dvvuuutttttt.', '.......vvvuuutt'],
};
// each piece four times as fine, its steps kept as steps (Scale2x, twice), so that it can be turned without breaking up
function fine(rows, dim, times = 2){ let w = rows[0].length, h = rows.length, a = new Uint8Array(w * h); rows.forEach((r, y) => { for (let x = 0; x < w; x++){ const c = r[x]; a[y * w + x] = c === '.' ? 0 : KEYS.indexOf(dim && DIM[c] || c) + 1; } });
  for (let k = 0; k < times; k++){ const W = w * 2, o = new Uint8Array(W * h * 2), P = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const p = P(x, y), A = P(x, y - 1), B = P(x + 1, y), C = P(x - 1, y), D = P(x, y + 1), i = y * 2 * W + x * 2; o[i] = C === A && C !== D && A !== B ? A : p; o[i + 1] = A === B && A !== C && B !== D ? B : p; o[i + W] = D === C && D !== B && C !== A ? C : p; o[i + W + 1] = B === D && B !== A && D !== C ? D : p; }
    a = o; w = W; h *= 2; } return { a, w, h, k: 2 ** times }; }
const TEX = {}; for (const k in DRAW){ const [ax, ay, ...rows] = DRAW[k]; if (rows.some(r => r.length !== rows[0].length)) throw new Error('uneven piece ' + k); TEX[k] = { ax, ay, R: Math.hypot(Math.max(ax, rows[0].length - ax), Math.max(ay, rows.length - ay)) + 1, near: fine(rows), far: fine(rows, true), raw: fine(rows, false, 0) }; }
export const PIECES = Object.keys(DRAW).filter(k => !k.endsWith('F'));
const L = { arm: 6.6, fore: 7, thigh: 7, shin: 6.4, ankle: 2.5 }, N = 96, OX = 48, OY = 22;   // the picture he is put together on, and where his feet are in it (from below)

// ---- his poses: where his hips, feet and hands are. Everything between is worked out
const STAND = { hx: 0, hy: 15.3, lean: 0.02, nod: 0, nx: -2, ny: 0, nr: 0, fx: 2.5, fy: 0, fr: 0, ax: 3.6, ay: -12.6, bl: -0.42, gx: -0.5, gy: -12.8 };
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
// the overhead cut, over its three stages (0 to 1 the wind-up, 1 to 2 the cut, 2 to 3 the follow-through)
const CUT = { keys: {
  hx: [[1, -3.2], [2, 5.5, 'out'], [2.62, 6], [3, 0]], hy: [[0.4, 14.4], [1, 14], [2, 9.8, 'out'], [2.6, 9.4], [3, 15.3]], lean: [[0.35, 0.12], [1, -0.26], [2, 0.6, 'out'], [2.6, 0.66], [3, 0.02]], nod: [[1, 0.2], [2, -0.12], [2.6, -0.1], [3, 0]],
  nx: [[1, -4.5], [2, -8], [2.6, -8], [3, -2]], nr: [[1, 0], [2, -0.25], [2.6, -0.25], [3, 0]], ny: [[0, 0]], fx: [[0.5, 2.5], [1, 5.5], [1.6, 12.5, 'out'], [2.6, 12.5], [3, 2.5]], fy: [[0.5, 0], [1, 2.6], [1.6, 0, 'in'], [3, 0]], fr: [[0.5, 0], [1, 0.3], [1.6, 0], [3, 0]],
  ax: [[0.45, 9.5], [1, -2], [1.4, 8], [1.7, 12.6, 'lin'], [2, 11, 'out'], [2.6, 11], [3, 3.6]], ay: [[0.45, 1], [0.75, 8.5], [1, 9.4], [1.4, 9.5], [1.7, 1, 'lin'], [2, -8, 'out'], [2.6, -8.6], [3, -12.6]],
  bl: [[0.45, 1.1], [1, 3.15], [1.4, 1.7, 'in'], [1.7, 0.4, 'lin'], [2, -0.25, 'out'], [2.6, -0.34], [3, -0.42]], gx: [[0.45, 8], [1, 0], [1.4, 8], [1.7, 11, 'lin'], [2, -5, 'out'], [2.6, -6.5], [3, -0.5]], gy: [[0.45, 0], [0.75, 8], [1, 9], [1.4, 8.5], [1.7, 0, 'lin'], [2, -7], [2.6, -8], [3, -12.6]] } };

const TINT = ['#fee761', '#a22633', '#0099db', '#3e8948', '#ead4aa', '#8b9bb4', '#e43b44', '#feae34', '#b55088', '#ffffff', '#63c74d', '#2ce8f5'].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));   // each limb a flat colour, to see how he is made
export class HeroRig {
  constructor(){ this.yaw = 0; this.w = 0; this.skid = 0; this.lx = 0; this.t = 0; this.v = 0; this.buf = new Uint8Array(N * N); this.who = new Uint8Array(N * N); this.cape = null; this.neck = { x: 0, y: 28 }; this.tip = null; }
  // P: x (pixels), vx (pixels a second), face, dist (pixels run), cut (null, or where in the cut's three stages)
  step(dt, P){ this.t += dt; const top = 121.6, sp = clamp(Math.abs(P.vx) / top), slow = !P.go && this.w > 0.5 && !P.cut;
    if (slow && this.was) this.skid = 1; this.was = P.go; this.skid = Math.max(0, this.skid - dt / 0.3); this.w += ((P.go && P.cut == null ? 1 : 0) - this.w) * (1 - Math.exp(-dt * 16));
    const want = P.face > 0 ? 0 : Math.PI, s = dt / 0.15 * Math.PI; this.yaw = this.yaw < want ? Math.min(want, this.yaw + s) : Math.max(want, this.yaw - s);
    this.lx += ((P.go ? clamp((top - Math.abs(P.vx)) / top) * 0.25 : 0) - this.lx) * (1 - Math.exp(-dt * 18));
    const a = idle(this.t), b = run(P.dist / STRIDE), c = {}; const w = this.w * this.w * (3 - 2 * this.w), k = Math.sin(Math.min(1, this.skid * 1.15) * Math.PI / 2) ** 2 * (1 - w); for (const q in a){ c[q] = lerp(a[q], b[q] ?? 0, w); if (q in SKID) c[q] = lerp(c[q], SKID[q], k); } c.lean += this.lx;
    this.c = P.cut != null ? pose(CUT, P.cut, c) : c; this.joints(P); this.cloth(dt, P); }
  joints(P){ const c = this.c, cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), q = Math.abs(cs), T = [], J = {}; this.front = q < 0.62; this.f = cs >= 0 ? 1 : -1;
    const pj = (p, z) => ({ x: p.x * cs + z * sn, y: p.y }), put = (n, p, r, o = {}) => T.push({ n, x: p.x, y: p.y, r, ...o });
    const hip = { x: c.hx, y: c.hy }, up = (p, d, r) => ({ x: p.x + Math.sin(r) * d, y: p.y + Math.cos(r) * d }), waist = up(hip, 1.5, c.lean * 0.4), sh = up(waist, 10 + 0.35 * (c.br || 0), c.lean), nk = up(waist, 11.4 + 0.35 * (c.br || 0), c.lean);
    const twist = this.w * 1.6 * Math.cos((P.dist / STRIDE + 0.04) * 2 * Math.PI), limb = (from, to, l1, l2, bend, z) => { const k = reach(from, to, l1, l2, bend), A = pj(from, z), M = pj(k.mid, z * 1.12), E = pj(k.end, z); return { A, M, E, r1: Math.atan2(M.x - A.x, -(M.y - A.y)), r2: Math.atan2(E.x - M.x, -(E.y - M.y)), end: k.end }; };
    const F = this.f, sd = r => r * cs;
    const near = { x: sh.x - 0.6 - twist, y: sh.y - 0.8 }, far = { x: sh.x + 0.8 + twist, y: sh.y - 0.8 };
    const an = limb(near, { x: near.x + c.ax, y: near.y + c.ay }, L.arm, L.fore, -1, -6), af = limb(far, { x: far.x + c.gx, y: far.y + c.gy }, L.arm, L.fore, -1, 6);
    const lg = (x, y, r, z) => { const a = { x: x + Math.sin(-r) * 0.0 - 0.5, y: y + L.ankle + Math.abs(Math.sin(r)) * 1.2 }; return limb({ x: hip.x, y: hip.y - 0.6 }, a, L.thigh, L.shin, 1, z); }, ln = lg(c.nx, c.ny, c.nr, -2.4), lf = lg(c.fx, c.fy, c.fr, 2.4);
    const rn = c.nr * cs, rf = c.fr * cs, foot = { m: F }, fr = this.front;
    // from the back of him to the front
    put('arm', af.A, af.r1, { far: 1, g: 'fa' }); put('fore', af.M, af.r2, { far: 1, g: 'fa' });
    put('foot', lf.E, rf, { far: 1, g: 'fl', ...foot }); put('shin', lf.M, lf.r2, { far: 1, g: 'fl' }); put('thigh', lf.A, lf.r1, { far: 1, g: 'fl' });
    if (fr){ put('foot', ln.E, rn, { g: 'nl', ...foot }); put('shin', ln.M, ln.r2, { g: 'nl' }); put('thigh', ln.A, ln.r1, { g: 'nl' }); }
    const wp = pj(waist, 0), hp = pj(hip, 0); put(fr ? 'hipF' : 'hip', { x: hp.x, y: hp.y + 0.6 }, -sd(c.lean * 0.3)); put(fr ? 'chestF' : 'chest', wp, -sd(c.lean), { g: 'b' });
    this.sashAt = pj({ x: hip.x + 3 * q, y: hip.y + 0.2 }, 0); put('sash', this.sashAt, this.sash?.a ?? 0, { g: 's' });
    if (!fr){ put('foot', ln.E, rn, { g: 'nl', ...foot }); put('shin', ln.M, ln.r2, { g: 'nl' }); put('thigh', ln.A, ln.r1, { g: 'nl' }); }
    const n2 = pj(nk, 0), hr = -(c.lean * 0.45 + c.nod) * cs, hd = pj(up(nk, 0.2, c.lean), 0); put(fr ? 'collarF' : 'collar', { x: n2.x - 0.6 * cs, y: n2.y - 0.8 }, -sd(c.lean) * 0.6, { g: 'c' });
    put(fr ? 'headF' : 'head', { x: Math.round(hd.x + 0.4 * cs - 0.5) + 0.5 - 0.5, y: Math.round(hd.y) }, Math.round(hr / 0.12) * 0.12, { g: 'h' });   // his mask is moved by whole pixels, so it keeps its face
    const bd = { x: Math.cos(c.bl), y: Math.sin(c.bl) }, br = Math.atan2(bd.y, bd.x * cs + 0.25 * sn), hand = an.E; put('arm', an.A, an.r1, { g: 'na' }); put('sword', hand, F > 0 ? br : br - Math.PI, { g: 'sw', m: F }); put('fore', an.M, an.r2, { g: 'na' });
    this.tip = { x: hand.x + Math.cos(br) * 13, y: hand.y + Math.sin(br) * 13, br }; this.hand = hand; this.parts = T; this.neck = { x: n2.x - 1.5 * cs, y: n2.y - 0.4 }; this.back = { x: pj({ x: nk.x - 2.6, y: 0 }, 0).x, y: nk.y - 1.4 }; this.belly = hp; }
  // his cape: one chain of points down the middle of the cloth, which keeps its length, does not fold sharply and lies
  // behind his back; its width is laid out to either side of the chain, so it cannot twist. And the red sash at his belt
  cloth(dt, P){ const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), M = 10, S = 2.8, at = { x: P.x + this.back.x, y: this.back.y };
    if (!this.cape || Math.abs(this.cape[0].x - at.x) > 60) this.cape = Array.from({ length: M }, (_, i) => ({ x: at.x - cs * i * 0.55, y: at.y - i * S, px: at.x - cs * i * 0.55, py: at.y - i * S }));
    const n = Math.max(1, Math.ceil(dt * 200)), h = dt / n, C = this.cape, from = { x: C[0].x, y: C[0].y }, k = Math.exp(-6 * h), hot = Math.min(1, Math.abs(P.vx) / 122);
    this.side = (this.side ?? cs) + clamp(cs - (this.side ?? cs), -dt / 0.09, dt / 0.09);
    const hold = (a, b, len, stiff, only) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3; if (only && d >= len) return; const f = (d - len) / d * stiff; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; };
    for (let s = 0; s < n; s++){ const u = (s + 1) / n;
      for (let i = 1; i < M; i++){ const p = C[i], vx = clamp((p.x - p.px) * k, -190 * h, 190 * h), vy = clamp((p.y - p.py) * k, -260 * h, 45 * h), g = Math.sin(this.t * 1.7 + i * 0.5) * 12 + Math.sin(this.t * 14 - i * 0.95) * hot * 140; p.px = p.x; p.py = p.y; p.x += vx + (-cs * 26 + g * 0.3) * h * h; p.y += vy + (-285 + g) * h * h; }
      for (let q = 0; q < 4; q++){ C[0].x = C[0].px = lerp(from.x, at.x, u); C[0].y = C[0].py = lerp(from.y, at.y, u);
        for (let i = 2; i < M; i++) hold(C[i - 2], C[i], S * 1.88, 0.5, true); for (let i = 1; i < M; i++) hold(C[i - 1], C[i], S, 0.5);
        for (let i = 1; i < M; i++){ const p = C[i], over = (p.x - P.x - this.belly.x) * Math.sign(cs) + 2.6 + i * 0.36; if (over > 0){ const d = Math.min(over * 0.3, 0.7) * cs * cs * Math.sign(cs); p.x -= d; p.px -= d * 0.92; } const roof = C[0].y + 1 - i * 0.35; if (p.y > roof){ p.y += (roof - p.y) * 0.5; p.py = p.y; } if (p.y < 3){ p.y = p.py = 3; } } } }
    this.edge = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(M - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, w = (3.6 + 5 * i / M) / 2 * this.side + 0, o = Math.sqrt(1 - Math.min(1, this.side * this.side)) * (5 + 2 * i / M), nx = -dy / d, ny = dx / d; const W = Math.abs(w) + o, g = this.side < 0 ? -1 : 1; return [{ x: p.x - nx * W * g, y: Math.max(1, p.y - ny * W * g) }, { x: p.x + nx * W * g, y: Math.max(1, p.y + ny * W * g) }]; }); 
    const q = this.sash || (this.sash = { a: 0, v: 0, px: P.x, vx: 0 }), vx = (P.x + this.sashAt.x - q.px) / dt; q.px = P.x + this.sashAt.x; q.vx = lerp(q.vx, vx, 0.3); q.v += (-90 * q.a - 9 * q.v - q.vx * 0.55) * dt; q.a = clamp(q.a + q.v * dt, -1.3, 1.3); this.px = P.x; }
  // ---- him on his small picture: 1 to n a colour, 0 nothing
  paint(only){ const B = this.buf, W = this.who; B.fill(0); W.fill(0); let id = 1; const ids = {};
    if (!only) this.paintCape();
    for (const p of this.parts){ const g = p.g || p.n; id = ids[g] ||= Object.keys(ids).length + 2; this.stamp(p, id); }
    this.ink(); return B; }
  stamp(p, id){ const X = TEX[p.n], t = p.far ? X.far : p.g === 'h' && Math.abs(p.r) < 0.01 ? X.raw : X.near, B = this.buf, W = this.who, m = p.m || (p.n === 'head' || p.n === 'chest' || p.n === 'hip' || p.n === 'collar' || p.n === 'sash' || p.n === 'arm' || p.n === 'fore' || p.n === 'thigh' || p.n === 'shin' ? this.f : 1), c = Math.cos(p.r), s = Math.sin(p.r), hit = [], cx = p.x + OX, cy = p.y + OY, R = X.R;
    for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(N - 2, cy + R); y++) for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(N - 2, cx + R); x++){ const n = {}; let best = 0, bn = 0, none = 0;
      for (let k = 0; k < 9; k++){ const dx = x + (k % 3 + 0.5) / 3 - cx, dy = y + (Math.floor(k / 3) + 0.5) / 3 - cy, u = Math.floor((X.ax + (c * dx + s * dy) * m) * t.k), v = Math.floor((X.ay - (c * dy - s * dx)) * t.k), q = u < 0 || v < 0 || u >= t.w || v >= t.h ? 0 : t.a[v * t.w + u]; if (!q) none++; else if ((n[q] = (n[q] || 0) + (k === 4 ? 1.5 : 1)) > bn){ bn = n[q]; best = q; } }
      if (none < 5) hit.push(y * N + x, best); }
    // where it lies over another part of him, a line of ink between them
    for (let i = 0; i < hit.length; i += 2) for (const d of [1, -1, N, -N]){ const j = hit[i] + d; if (B[j] && W[j] !== id) B[j] = INK; }
    for (let i = 0; i < hit.length; i += 2){ B[hit[i]] = hit[i + 1]; W[hit[i]] = id; } }
  paintCape(){ const B = this.buf, W = this.who, a = this.edge.map(e => e[0]), b = this.edge.map(e => e[1]), K = [KEYS.indexOf('f') + 1, KEYS.indexOf('h') + 1, KEYS.indexOf('g') + 1], M = a.length, open = Math.abs(Math.sin(this.yaw)) > 0.5;
    for (let i = 0; i < M - 1; i++){ const wd = Math.hypot(b[i].x - a[i].x, b[i].y - a[i].y), n = Math.ceil(wd * 2.5) + 1; for (let v = 0; v < 8; v++) for (let k = 0; k <= n; k++){ const q = k / n, u = v / 8, x = Math.floor(lerp(lerp(a[i].x, a[i + 1].x, u), lerp(b[i].x, b[i + 1].x, u), q) - this.px + OX), y = Math.floor(lerp(lerp(a[i].y, a[i + 1].y, u), lerp(b[i].y, b[i + 1].y, u), q) + OY); if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        const e = q * wd; B[y * N + x] = open ? (q < 0.12 || q > 0.88 ? K[1] : K[2]) : e < 1.3 ? K[0] : e < 2.7 ? K[1] : K[2]; W[y * N + x] = 1; } } }
  ink(){ const B = this.buf, o = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++){ const i = y * N + x; if (!B[i] && (B[i - 1] || B[i + 1] || B[i - N] || B[i + N])) o.push(i); } for (const i of o) B[i] = INK; }
  // onto a picture's pixels (d: its data, w and h its size), his feet at (x, y) from its top left
  blit(d, w, h, x, y, tint){ const B = this.buf; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const q = B[j * N + i]; if (!q) continue; const X = Math.round(x) + i - OX, Y = Math.round(y) - 1 - (j - OY); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const c = tint && q !== INK ? TINT[this.who[j * N + i] % TINT.length] : RGB[q - 1], k = (Y * w + X) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
}
// one piece by itself, for the page's picture of his parts: { w, h, px(x, y) -> 'rgb' or null }
export const piece = n => { const rows = DRAW[n].slice(2); return { w: rows[0].length, h: rows.length, px: (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.' ? PAL[rows[y][x]] : null }; };
