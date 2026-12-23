// The Precentor, put together and moved: his pieces are tools/precentor-parts.py's, his strings rig.js's. A cracked bell
// hung on a spine over two thin legs; a mask on a long neck out of its crown; two long arms; the staff he beats time with.
// `parts` is every piece in the order it is drawn: [picture, x, y, angle, anchor x, anchor y, scale x, scale y]. The page
// that shows him (docs/phase21-art/page.py) and the game move him with this same file. The game sets `pace`, `rate`, and
// `glow` (how much shows in his crack, over what the move says).
import { D, clamp, lerp, at, joint, reach, Hang, pose } from './rig.js';
// degrees; lean, nod and crane are forward. The staff: its shoe is at sx (from him) and sy (over the floor), leaning st,
// and he holds it sg along; own: 1 when it goes with his hand. fx, fy: the other hand. drop: the bell let down over him
export const BASE = { dx: 0, hx: 0, hy: 33, lean: 4, swing: 0, drop: 0, crane: 0, neck: 1, nod: 0, mouth: 0.25, brow: 0, eye: 1, glow: 0, sx: 27, sy: 0, st: -3, sg: 52, fx: 24, fy: 52, curlN: 1, curlF: 0.35, hold: 1,
  footN: -7, footF: 9, liftN: 0, liftF: 0, toeN: 0, toeF: 0, gait: 0, stride: 40, shake: 0, ring: 0, breath: 1, lit: 1 };
const RAISE = { sy: 30, sx: 33, st: 0 };   // the staff up: everything waits on it
export const MOVES = {
  stand: { name: 'Stand', dur: 5, loop: true, keys: { nod: [[0, 0], [1.1, 7], [1.3, 0, 'out'], [2.4, 7], [2.6, 0, 'out'], [3.2, -12], [4.2, -10], [5, 0]], crane: [[0, 0], [3.2, 6], [5, 0]], eye: [[0, 1], [1.9, 1], [1.96, 0], [2.06, 1], [4, 1], [4.05, 0], [4.15, 1]],
    fy: [[0, 38], [1.1, 44], [1.3, 33, 'out'], [2.4, 44], [2.6, 33, 'out'], [3.6, 40], [5, 38]], fx: [[0, 24], [3.4, 30], [5, 24]], curlF: [[0, .3], [1.1, .1], [1.3, .7], [2.4, .1], [2.6, .7], [5, .3]], lean: [[0, 4], [3.2, 0], [5, 4]], st: [[0, -3], [3, -5], [5, -3]] } },
  walk: { name: 'Walk the hours', dur: 4, loop: true, walk: 26, keys: { gait: [[0, 1]], lean: [[0, 7]], nod: [[0, 4]], fx: [[0, 20]], fy: [[0, 46]], curlF: [[0, .2]] } },
  beat: { name: 'The beat', dur: 2.5, keys: {   // up: the four lift. down: the four strike
    sy: [[0, 0], [.55, RAISE.sy, 'out'], [.98, RAISE.sy + 3], [1.1, 0, 'in']], sx: [[0, 27], [.55, RAISE.sx], [1.0, RAISE.sx - 1], [1.1, 30, 'in'], [2.2, 27]], st: [[0, -3], [.55, -8], [1.0, -4], [1.1, -9, 'in'], [1.5, -4], [2.4, -3]],
    hy: [[0, 33], [.5, 36], [1.0, 37], [1.12, 26, 'in'], [1.5, 30], [2.1, 33]], lean: [[0, 4], [.55, -6], [1.0, -8], [1.12, 15, 'in'], [1.6, 8], [2.3, 4]], swing: [[0, 0], [.6, -6], [1.0, -9], [1.14, 13, 'in'], [1.3, 0]], nod: [[0, 0], [.55, -20], [1.0, -24], [1.14, 16, 'in'], [1.7, 4], [2.3, 0]],
    crane: [[0, 0], [.6, -8], [1.12, 12, 'in'], [1.9, 0]], mouth: [[0, .25], [.5, .1], [1.0, .1], [1.1, 1.1, 'out'], [1.55, .9], [1.9, .25]], brow: [[0, 0], [.6, 1], [1.05, 1], [1.2, -.6], [2, 0]], glow: [[0, 0], [1.08, 0], [1.12, 1, 'out'], [1.7, .3], [2.2, 0]],
    fx: [[0, 24], [.55, 32], [1.0, 34], [1.12, 38, 'in'], [1.8, 24]], fy: [[0, 38], [.55, 86], [1.0, 92], [1.12, 26, 'in'], [1.8, 38]], curlF: [[0, .35], [.5, 0], [1.0, 0], [1.12, 1], [1.8, .35]], shake: [[1.09, 0], [1.12, 1], [1.4, 0]] }, ev: [[.55, 'raise'], [1.1, 'beat']] },
  hold: { name: 'The hold (from half)', dur: 3.4, keys: {   // the same, and he does not bring it down. Then he does
    sy: [[0, 0], [.5, RAISE.sy + 4, 'out'], [2.0, RAISE.sy + 8], [2.1, 0, 'in']], sx: [[0, 27], [.5, 33], [1.2, 35], [2.0, 31], [2.1, 32, 'in'], [3.2, 27]], st: [[0, -3], [.5, -8], [1.2, -14], [2.0, -3], [2.1, -11, 'in'], [2.6, -4], [3.4, -3]],
    hy: [[0, 33], [.5, 37], [2.0, 38], [2.12, 24, 'in'], [2.6, 30], [3.2, 33]], lean: [[0, 4], [.5, -8], [2.0, -12], [2.12, 18, 'in'], [2.7, 8], [3.3, 4]], swing: [[0, 0], [.6, -7], [2.0, -12], [2.14, 16, 'in'], [2.3, 0]], nod: [[0, 0], [.5, -22], [1.0, 10], [1.8, 14], [2.0, -20], [2.14, 20, 'in'], [2.8, 0]],
    crane: [[0, 0], [.6, -8], [1.2, 14], [1.8, 16], [2.0, -8], [2.12, 14, 'in'], [3, 0]], mouth: [[0, .25], [.5, .1], [2.0, .05], [2.1, 1.2, 'out'], [2.6, 1], [3, .25]], brow: [[0, 0], [.6, 1], [1.2, -1], [1.9, 1], [2.2, -.6], [3, 0]], glow: [[0, 0], [.6, .15], [2.0, .5], [2.12, 1.2, 'out'], [2.8, .3], [3.3, 0]],
    fx: [[0, 24], [.5, 34], [2.0, 32], [2.12, 38, 'in'], [2.8, 24]], fy: [[0, 38], [.5, 88], [1.2, 82], [2.0, 94], [2.12, 26, 'in'], [2.8, 38]], curlF: [[0, .35], [.5, 0], [1.2, .9], [1.3, 0], [2.0, 0], [2.12, 1], [2.8, .35]], shake: [[.6, .15], [1.9, .5], [2.08, .5], [2.12, 1], [2.5, 0]] }, ev: [[.5, 'raise'], [2.1, 'beat']] },
  shut: { name: 'Lets the bell down', dur: 3.2, keys: {   // struck too often: the bell comes down over him, and what hits it rings
    drop: [[0, 0], [.16, -.08], [.36, 1, 'in'], [2.2, 1], [2.7, 0]], hy: [[0, 33], [.16, 38], [.36, 17, 'in'], [2.2, 17], [2.75, 36, 'out'], [3.1, 33]], lean: [[0, 4], [.36, 0, 'in'], [2.2, 0], [2.7, 4]], swing: [[0, 0], [.36, 0], [2.3, 0], [2.6, 10], [3, 0]], neck: [[0, 1], [.12, 1], [.36, .05, 'in'], [1.0, .05], [1.3, .42], [2.1, .42], [2.6, 1, 'back']],
    nod: [[0, 0], [.36, 10], [1.2, 6], [1.5, -8], [1.9, 8], [2.6, -10], [3.1, 0]], brow: [[0, -1], [1.2, -1], [2, 1], [3, 0]], mouth: [[0, .9], [.36, 0], [2.3, 0], [2.7, .7], [3.1, .25]], fx: [[0, 24], [.3, 8, 'in'], [2.3, 8], [2.8, 24]], fy: [[0, 38], [.3, 2, 'in'], [2.3, 2], [2.8, 38]], curlF: [[0, 1], [2.3, 1], [2.8, .35]],
    st: [[0, -3], [.36, 2], [2.3, 2], [3, -3]], sg: [[0, 52], [.36, 38, 'in'], [2.3, 38], [2.8, 52]], sx: [[0, 27], [.36, 38, 'in'], [2.3, 38], [2.9, 27]], glow: [[.3, 0], [.37, .8, 'out'], [1.2, .25], [2.2, .25], [2.6, 0]], shake: [[.34, 0], [.37, 1], [.7, 0]] }, ev: [[.36, 'shut'], [2.3, 'open']] },
  sing: { name: 'Sings (the turn, at half)', dur: 3.8, keys: {
    hy: [[0, 33], [.7, 25], [1.0, 38, 'out'], [2.9, 37], [3.6, 33]], lean: [[0, 4], [.7, 20], [1.05, -13, 'back'], [2.9, -10], [3.6, 4]], swing: [[0, 0], [.7, 12], [1.05, -14, 'back'], [1.5, 6], [2.0, -8], [2.5, 6], [3.3, 0]], crane: [[0, 0], [.7, 16], [1.05, -10, 'back'], [2.9, -8], [3.6, 0]], nod: [[0, 0], [.7, 24], [1.05, -34, 'back'], [2.9, -30], [3.5, 0]],
    mouth: [[0, .25], [.8, .05], [1.05, 1.5, 'out'], [1.8, 1.2], [2.1, 1.5], [2.8, 1.4], [3.2, .2]], brow: [[0, 0], [.7, 1], [1.1, -1], [2.9, -1], [3.5, 0]], glow: [[0, 0], [.8, .2], [1.05, 1.5, 'out'], [2.8, 1.3], [3.6, .2]], shake: [[.95, 0], [1.05, 1], [2.8, .8], [3.1, 0]], sy: [[0, 0], [.7, 0], [1.05, 10.5, 'out'], [2.85, 9], [3.0, 0, 'in']], sx: [[0, 27], [1.05, 38, 'out'], [2.8, 38], [3.1, 27]], st: [[0, -3], [1.05, -26, 'back'], [2.8, -22], [3.1, -3]],
    fx: [[0, 24], [.7, 16], [1.05, -34, 'out'], [2.9, -32], [3.5, 24]], fy: [[0, 38], [.7, 28], [1.05, 78, 'out'], [2.9, 74], [3.5, 38]], curlF: [[0, .4], [.7, 1], [1.05, 0], [2.9, .05], [3.5, .35]], footN: [[0, -7], [.6, -15], [3.2, -15], [3.6, -7]], liftN: [[0, 0], [.35, 6], [.6, 0]] }, ev: [[1.05, 'sing'], [3.0, 'beat']] },
  struck: { name: 'Struck', dur: .95, keys: { swing: [[0, 0], [.06, 22, 'out'], [.3, 0]], lean: [[0, 4], [.06, -7, 'out'], [.9, 4]], nod: [[0, 0], [.08, 26, 'out'], [.35, -12], [.9, 0]], crane: [[0, 0], [.08, 16, 'out'], [.4, -4], [.9, 0]], hx: [[0, 0], [.06, -5, 'out'], [.8, 0]], mouth: [[0, .3], [.06, 1, 'out'], [.5, .7], [.9, .25]], brow: [[0, -1], [.6, -1], [.95, 0]], glow: [[0, 1], [.5, .2], [.95, 0]],
    fx: [[0, 24], [.08, 38, 'out'], [.8, 24]], fy: [[0, 38], [.08, 58, 'out'], [.8, 38]], curlF: [[0, 0], [.6, .1], [.9, .35]] }, ev: [[0, 'chips']] },
  fall: { name: 'Falls: the last beat is not given', dur: 9, hold: true, keys: {   // he lifts it once more. It does not come down. He goes down round it, and the lights go out
    sy: [[0, 0], [1.4, 0], [2.4, 19.5, 'out'], [4.2, 18], [5.6, 0]], sx: [[0, 27], [2.4, 32], [4.2, 33], [5.6, 38], [9, 38]], st: [[0, -3], [.5, -12], [1.2, -4], [2.4, -7], [4.2, -5], [5.6, -2], [9, -2]], sg: [[0, 52], [2.4, 52], [4.4, 50], [5.8, 42], [7.6, 40]],
    hy: [[0, 33], [.4, 25], [1.2, 29], [2.4, 37], [4.0, 36], [5.7, 17], [7, 13]], hx: [[0, 0], [.4, -5], [1.2, 0], [5.7, -2]], lean: [[0, 4], [.4, 16], [1.2, 8], [2.4, -8], [4.0, -6], [5.7, 6], [7, 7]], swing: [[0, 14], [.5, -10], [1.0, 6], [1.6, 0], [2.4, -6], [4.2, -4], [5.6, 6], [6.2, 0]], drop: [[0, 0], [4.4, 0], [6.6, .8]],
    nod: [[0, 0], [.4, 22], [1.2, 8], [2.4, -26], [4.1, -24], [5.0, -4], [7.2, 40]], crane: [[0, 0], [.4, 12], [2.4, -8], [4.2, -6], [7.2, 30]], neck: [[0, 1], [4.4, 1], [7.2, .8]], mouth: [[0, 1], [.8, .3], [2.4, .15], [3.0, .9], [3.6, 1], [4.4, .4], [6, .1]], brow: [[0, -1], [2.2, -.4], [3, -1]], eye: [[0, 1], [4.6, 1], [6.8, .45], [7.4, 0]], glow: [[0, 1], [.8, .3], [2.6, .8], [4.2, .7], [6.4, 0]],
    fx: [[0, 30], [.6, 18], [2.4, 30], [4.2, 30], [5.6, 24], [9, 24]], fy: [[0, 56], [.6, 26], [2.4, 84], [4.2, 80], [5.6, 26], [7.4, 2]], curlF: [[0, 0], [2.4, 0], [4.4, .1], [5.6, .5], [9, .7]], footN: [[0, -7], [4.6, -7], [5.4, -13]], breath: [[0, 1], [6, .5], [8, 0]], lit: [[0, 1], [5.4, 1], [5.5, 0]], shake: [[0, .4], [.5, 0], [2.6, .2], [4.2, .3], [5, 0]] }, ev: [[0, 'chips'], [2.4, 'raise'], [6.2, 'thud']] },
};
export class Precentor {
  constructor(){ this.t = 0; this.x = 0; this.x0 = 0; this.time = 0; this.phase = 0; this.C = { ...BASE }; this.move = 'stand'; this.mix = 1; this.from = { ...BASE }; this.parts = []; this.done = false; this.pace = 1; this.rate = 1; this.glow = 0; this.eyeColor = ['#f77622', '#feae34', '#ffffff'];
    const h = (k, damp, o = {}) => new Hang({ k, damp, ...o }); this.bell = h(38, 1.5, { drag: .0035 }); this.clap = h(30, .8, { drag: .012 }); this.small = h(110, 1.6, { drag: .02 });
    this.hem = Array.from({ length: 12 }, (_, i) => h([66, 46][i % 2] + i * 2, 4.4)); this.stole = Array.from({ length: 6 }, (_, i) => h([80, 58, 44][i % 3], 4.6)); this.slv = [h(60, 5), h(66, 5), h(58, 3.4), h(44, 3.4)]; this.crot = Array.from({ length: 6 }, (_, i) => h(120 + i * 9, 2)); this.spin = 0; this.whirl = 0; this.tal = [h(90, 2.2), h(104, 2.2)]; }
  play(m){ this.from = { ...this.C, dx: 0, gait: 0 }; this.move = m; this.t = 0; this.mix = 0; this.x0 = this.x; this.done = false; }
  step(dt, emit = () => {}){
    const M = MOVES[this.move], t0 = this.t; this.time += dt; this.t += dt * (M.walk ? this.pace : this.rate); if (this.t >= M.dur){ if (M.loop) this.t -= M.dur; else { this.t = M.dur; if (!M.hold) this.done = true; } }
    for (const [t, e] of M.ev || []) if ((t === 0 ? t0 === 0 && this.mix === 0 : t0 < t) && this.t >= t){ emit(e, this); if (e === 'beat' || e === 'shut') { this.clap.v += 9; this.whirl = 9; } if (e === 'chips') this.clap.v -= 7; }
    this.mix = Math.min(1, this.mix + dt / 0.2); const C = pose(M, this.t, BASE), u = this.mix * this.mix * (3 - 2 * this.mix); for (const k in C) if (k !== 'dx' && k !== 'gait') C[k] = lerp(this.from[k], C[k], u);
    const px = this.x; if (M.walk) this.x += M.walk * this.pace * dt * u; else this.x = this.x0 + C.dx; this.phase += (this.x - px) / C.stride; this.C = C; this.solve(C, dt, emit); }
  solve(C, dt, emit){
    const out = [], T = this.time, p = (n, J, ax, ay, z, sx = 1, sy = 1, dr = 0) => out.push([n, J.x, J.y, J.r + dr, ax, ay, sx, sy, z]);
    const br = Math.sin(T * 1.7) * C.breath, sh = () => (Math.random() - .5) * C.shake * 1.7, g = C.gait, ph = this.phase * Math.PI * 2, at2 = (o, r, x, y) => ({ ...at({ ...o, r }, x, y), r });
    const foot = (o, x, lift, toe) => { const q = (((this.phase + o) % 1) + 1) % 1, st = .62, S = C.stride * st; let fx, fy = 0, fr = 0; if (q < st) fx = S / 2 - q / st * S; else { const w = (q - st) / (1 - st); fx = -S / 2 + (w * w * (3 - 2 * w)) * S; fy = Math.sin(w * Math.PI) * 8; fr = (w < .5 ? -26 : 14) * Math.sin(w * Math.PI) * D; }
      return { x: this.x + lerp(x, fx + 1, g), y: lerp(lift, fy, g) + 5, r: lerp(toe * D, fr, g) }; };
    const fN = foot(0, C.footN, C.liftN, C.toeN), fF = foot(.5, C.footF, C.liftF, C.toeF);
    // the spine: hips, and the point over them the bell hangs from. The bell swings about it; so does all that is on it
    const hip = { x: this.x + C.hx + sh(), y: C.hy + g * Math.cos(ph * 2) * 1.8 + br * .5, r: -C.lean * .5 * D }, top = joint(hip, 0, 46, 0);
    const sw = this.bell.step(top.x, top.y, dt, 0) * (1 - C.drop) + C.swing * D + g * Math.sin(ph) * 2.4 * D, B = { x: top.x, y: top.y - C.drop * 15, r: hip.r * .8 + sw };   // (y: its crown)
    const lip = (x, y = -47) => joint(B, x, y);
    const leg = (h, f, s, z) => { const a = { x: f.x - 5, y: f.y + 1.5 }, k = reach(h, a, 15, 16, 1); p('thigh' + s, { ...h, r: k.r1 }, 6.5, 4, z + .02); p('shin' + s, { ...k.mid, r: k.r2 }, 6, 4, z); p('foot' + s, { ...k.end, r: f.r }, 6, 3, z + .03); };
    leg(joint(hip, 6, 0), fF, '_far', 1); 
    // ---- the hem under the lip, each two joints; what he keeps the count on
    const two = (H, i, a, b, w, h, J, z, rest = 0) => { const A = H[i].step(J.x, J.y, dt, rest + br * .02), mid = { x: J.x + Math.sin(A) * (h - 1) * room, y: J.y - Math.cos(A) * (h - 1) * room }; p(a, { ...J, r: A }, w / 2, 0, z, 1, room); p(b, { ...mid, r: A * .5 + H[i + 1].step(mid.x, mid.y, dt, rest) * .75 }, w / 2, 1, z - .001, 1, room); };
    const hem = (i, k, x, z, rest) => two(this.hem, i * 2, `hem${k}a`, `hem${k}b`, [13, 11, 15, 12][k], [10, 7, 12, 9][k], lip(x, -46), z, rest), room = clamp((lip(0).y - 1) / 15);   // (what hangs under the lip folds up as the bell comes down)
    if (room > .12){ hem(0, 1, -17, .8, -.06); hem(1, 3, 14, .8, .06); hem(2, 2, -3, .8, 0); }
    p('inside', lip(0, -46.5), 29, 4, .9);
    const ca = this.clap.step(top.x, top.y, dt, 0), CL = joint(B, 0, -21, 0); p('clapper', { x: CL.x, y: CL.y + C.drop * 14, r: clamp(ca, -.55, .55) }, 8, 1, 1.6); this.clapAt = Math.abs(ca);
    // ---- the far arm, out from behind the bell: the hand that conducts
    const hands = (w, s, z, curl) => { p('palm' + s, w, 5, 1, z + .05); for (const [i, fx] of [[0, -2.6], [1, 0], [2, 2.6]]){ const J = joint(w, fx, -8.5, curl * (1.35 + i * .12) + .16 * (i - 1) * (1 - curl)); p('finger' + s, J, 2.5, 1.5, z + .06 + i * .002); p('tip' + s, joint(J, 0, -6.4, curl * 1.3 + .1), 2.5, 1.5, z + .055 + i * .002); } const th = joint(w, 3.6, -2.5, .75 + curl * .5); p('finger' + s, th, 2.5, 1.5, z + .07); p('tip' + s, joint(th, 0, -6, .3 + curl * .4), 2.5, 1.5, z + .068); };
    const arm = (S, hand, bend, curl, s, z, i, flat) => { const k = reach(S, hand, 26, 27, bend), w = { ...k.end, r: flat ?? k.r2 }; p('uparm' + s, { ...S, r: k.r1 }, 6, 4, z); p('forearm' + s, { ...k.mid, r: k.r2 }, 5.5, 4, z - .02); const q = at2(k.mid, k.r2, 0, 3); p('sleeve' + s, { ...q, r: lerp(k.r2, this.slv[i].step(q.x, q.y, dt, 0), .55) }, 7, 3, z + .01); hands(w, s, z, curl); return w; };
    if (C.drop < .7) arm(joint(B, 11, -13), { x: this.x + C.fx + sh() * .5, y: C.fy }, C.fy > 74 || C.drop > .3 ? -1 : 1, C.curlF, '_far', 1.5, 0);
    // ---- the bell, and what is on it
    const nk0 = joint(B, 3, -1), rn = clamp(C.neck);
    p('crown', joint(B, 0, 8), 14, 0, 1.9); p('bell', B, 32, 1, 2); const gl = Math.max(C.glow, this.glow); this.crack = { ...joint(B, -9, -34), k: gl }; if (gl > .12 && (gl > .6 || Math.sin(T * 47) > -gl)) p('crackglow', B, 32, 1, 2.01);
    [[-12, -3.5, 0], [-19, -9.5, 1], [-7, 0, 2]].forEach(([x, y, k], i) => { const h = [13, 8, 10][k], J = joint(B, x, y - 1); p(`candle${k}`, { ...J, r: B.r * .5 }, 4, h + 1, 2.05 + i * .01); const w = at2(J, B.r * .5, 0, h - .5); if (C.lit > .5) p(`flame${Math.floor(T * 9 + k * 1.3) % 3}`, { ...w, r: clamp(-(this.bell.v || 0) * .12, -.6, .6) }, 2.5, 5, 2.06 + i * .01, 1, 1); else if (Math.random() < dt * 5) emit('smoke', w); });
    [[-24, 0], [-20, 1]].forEach(([x, k]) => { const J = lip(x, -42); if (room > .7) p(`tally${k}`, { ...J, r: this.tal[k].step(J.x, J.y, dt, 0) }, 4, 0, 2.02 + k * .01); });
    const stole = (i, x, y, n, h, z) => { let q = joint(B, x, y), r0 = B.r; for (let k = 0; k < 3; k++){ const a = lerp(r0, this.stole[i * 3 + k].step(q.x, q.y, dt, B.r * .4 + (k ? .03 * br : 0)), [.35, .6, .8][k]); p(n + 'abc'[k], { ...q, r: a }, 4, k ? 1 : 0, z - k * .001); q = { x: q.x + Math.sin(a) * h, y: q.y - Math.cos(a) * h }; r0 = a; } };
    stole(0, 12, -5, 'stole0', 11.4, 2.2);
    // ---- the neck: bones, bending; it draws in when the bell comes down
    const base = joint(nk0, 0, 2), cr = C.crane * D, N = []; let q = { ...base, r: B.r * .5 + .12 - cr * .4 }; for (let i = 0; i < 7; i++){ N.push(q); q = joint(q, 0, 4.7 * rn, -(cr * .15) - [-.1, .1, .3, .42, .44, .36, .2][i]); }
    N.forEach((n, i) => p('neck', n, 8, 6, 2.25 + i * .002)); const hd = { x: q.x, y: q.y, r: B.r * .25 - (C.nod + g * Math.sin(ph * 2 + .8) * 2.5) * D };
    p('collar', joint(B, 3, 3), 10, 5, 2.4); 
    const face = joint(hd, 6, 2), hub = joint(face, -8, 4); this.spin += (g * .5 + clamp(Math.abs(C.shake), 0, 1) * 5 + this.whirl) * dt; this.whirl *= Math.exp(-dt * 1.6);
    p('wheel', { ...hub, r: hub.r + this.spin }, 18.5, 18.5, 2.2); for (let i = 0; i < 6; i++){ const w = at({ ...hub, r: hub.r + this.spin }, Math.cos(i * Math.PI / 3) * 18, Math.sin(i * Math.PI / 3) * 18); p('crotal', { ...w, r: this.crot[i].step(w.x, w.y, dt, 0) }, 3.5, 0, 2.21 + i * .001); }
    { const v = joint(hub, -4, -4), a = this.slv[2].step(v.x, v.y, dt, 0), m = { x: v.x + Math.sin(a) * 14, y: v.y - Math.cos(a) * 14 }; p('veilb', { ...m, r: a * .4 + this.slv[3].step(m.x, m.y, dt, 0) * .8 }, 5, 1, 2.215); p('veila', { ...v, r: a }, 5, 0, 2.216); }
    p('back', joint(face, -5, 2), 9, 15, 2.24); p('mask', face, 12, 17, 2.5); p('brow', joint(face, 3.4, 8.6 + (C.brow > 0 ? -C.brow * 1.4 : -C.brow * 1.6), C.brow * -.34), 6, 3, 2.52); const mo = clamp(C.mouth, 0, 1.6);
    p('chin', joint(face, 3, -10.5 - mo * 3.6, -mo * .12), 8, 1, 2.49); p('mouth', joint(face, 7, -7 - mo * 1.6), 5, 5.5, 2.51, .75 + mo * .2, .45 + mo * .5);
    this.eye = { ...at(face, 4, 5), open: clamp(C.eye, 0, 1.4), glow: .3 + gl * .5, r: hd.r, brow: C.brow }; out.push(['EYE', 0, 0, 0, 0, 0, 1, 1, 2.53]); this.mouthAt = at(face, 11, -8);
        // ---- the staff. Its shoe is where the move says (or a stride ahead, walking), and he holds it where he can
    const wq = (((this.phase + .12) % 1) + 1) % 1, sws = wq < .62 ? [18 - wq / .62 * 24.8 + 16, 0] : [18 - 24.8 + (wq - .62) / .38 * 24.8 + 16, Math.sin((wq - .62) / .38 * Math.PI) * 9];
    const S = { x: this.x + lerp(C.sx, sws[0] + 12, g), y: lerp(C.sy, sws[1], g), r: lerp(C.st, -(sws[0] - 24) * .3 - 6, g) * D + sh() * .01 }; this.shoe = S;
    p('shoe', joint(S, 0, 0), 5, 10, 4.99); p('pole', joint(S, 0, 9), 3.5, 40, 5); p('pole2', joint(S, 0, 47), 3.5, 40, 5); p('grip', joint(S, 0, C.sg), 4.5, 7, 5.02); p('knob', joint(S, 0, 48), 5.5, 4.5, 5.01); p('knob', joint(S, 0, 86), 5.5, 4.5, 5.03);
    p('crook', joint(S, 0, 87), 7.5, 30, 5.02); const hk = at(S, 14.5, 102), sa = this.small.step(hk.x, hk.y, dt, 0), SB = { ...hk, r: sa }; p('bead', at2(SB, sa * 1.5, 0, -12), 2.5, 1.5, 5.03); p('smallbell', SB, 6.5, 0, 5.04); this.smallAt = hk; if (Math.abs(sa) > .5 && Math.abs(this._sa || 0) <= .5) emit('tink', hk); this._sa = sa;
    // ---- near side
    leg(joint(hip, -5, 0), fN, '', 1.7); if (room > .12){ hem(3, 0, -23, 1.8, -.1); hem(4, 2, -10, 1.81, 0); hem(5, 0, 20, 1.8, .1); }
    const G = at(S, -1, C.sg + 2); arm(joint(B, 1, -14), G, -1, C.curlN, '', 5.2, 1, C.hold > .5 ? Math.PI / 2 + S.r - .25 : undefined);
    out.sort((a, b) => a[8] - b[8]); this.parts = out;
  }
}
