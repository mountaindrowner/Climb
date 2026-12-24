// The Roped, put together and moved: three climbers and the rope they are tied by (pieces: tools/roped-parts.py; strings:
// rig.js). A Climber stands at (x, y), feet on the ground, or hangs from the rope (`hang`, `end`, `swing`). `play` starts
// a pose; `line` is where the rope pulls from, when his hands are on it; `wind` is the pass's, to the right. His ice comes
// off plate by plate (`crack`) and grows back (`rime`). A Line is the rope between two of them: a real one, that sags,
// lies on the planks, goes over an edge, and is straight when it is pulled straight.
import { D, clamp, lerp, at, joint, reach, Hang, pose } from './rig.js';
export const BODY = [
  { hip: 39, l1: 15.4, l2: 16.6, tr: 4.8, sr: 4.2, tw: 11, sw: 10, bw: 19, ank: 9, coat: [11, 31], sh: [1, 23], nk: [2, 28], a1: 15.2, a2: 16, ar: 4.4, aw: 10, belt: [10.5, 21, 3], ring: 9, sp: 8 },
  { hip: 29, l1: 10, l2: 10, tr: 7, sr: 6, tw: 15, sw: 13, bw: 21, ank: 10, coat: [18, 30], sh: [2, 19], nk: [10, 23], a1: 10.4, a2: 11, ar: 6.4, aw: 14, belt: [18.5, 37, 3], ring: 16, sp: 9 },
  { hip: 33, l1: 13, l2: 14, tr: 6, sr: 5, tw: 13, sw: 11, bw: 19, ank: 9, coat: [13, 30], sh: [2, 22], nk: [5, 27], a1: 15.2, a2: 16, ar: 5.4, aw: 12, belt: [13, 26, 3], ring: 11, sp: 9 }];
// what his hands are on: `line`, a rope pulled toward that mark, hand over hand; `hold`, a place he keeps them.
// lean and head in degrees, forward; crouch in pixels; n, f: the near and the far hand from his feet; tool: which way what
// he carries points, from upright, forward; two: the far hand on it as well; light: how bright what is left in him is
export const REST = [
  { lean: 5, head: 0, cr: 0, hx: 0, nx: 7, ny: 34, fx: 13, fy: 43, tool: 158, two: 0, sp: 1, jaw: 0, light: .42 },
  { lean: 14, head: -6, cr: 0, hx: 0, nx: 13, ny: 38, fx: 18, fy: 38, tool: 0, two: 0, sp: 1, jaw: 0, light: .42 },
  { lean: 34, head: -22, cr: 1, hx: -3, nx: 27, ny: 35, fx: 22, fy: 24, tool: 17, two: 0, sp: 1, jaw: 0, light: .42 }];
export const POSES = [{
  stand: {}, dig: { keys: { lean: [[.16, -26, 'out']], cr: [[.16, 9]], sp: [[.16, 1.7]], head: [[.2, 16]], hx: [[.16, -8]], light: [[.1, .8]], tool: [[.2, 200]] } },
  chop: { keys: { lean: [[.42, -14, 'out'], [.6, -17], [.7, 38, 'in'], [1.1, 36], [1.3, 8, 'out'], [1.7, 5]], cr: [[.45, 2], [.6, 3], [.7, 12, 'in'], [1.1, 12], [1.34, 0], [1.7, 0]], nx: [[.42, -4], [.6, -7], [.7, 27, 'in'], [1.1, 26], [1.3, 16, 'back'], [1.7, 7]], ny: [[.42, 78], [.6, 80], [.7, 21, 'in'], [1.1, 21], [1.3, 44, 'back'], [1.7, 34]], fx: [[.42, 6], [.6, 3], [.7, 22, 'in'], [1.1, 21], [1.7, 14]], fy: [[.42, 70], [.6, 72], [.7, 34, 'in'], [1.1, 34], [1.7, 40]],
    tool: [[.42, -48], [.6, -62], [.7, 113, 'in'], [1.1, 113], [1.3, 60, 'back'], [1.7, 158]], two: [[.3, 1], [1.2, 1], [1.4, 0]], head: [[.45, 14], [.7, -14, 'in'], [1.1, -10], [1.5, 0]], hx: [[.45, -4], [.7, 9, 'in'], [1.1, 9], [1.6, 0]], sp: [[.5, 1], [.7, 1.8, 'in'], [1.1, 1.8], [1.6, 1]], light: [[.3, 1], [.7, 1], [1.2, .35]], jaw: [[.5, 0], [.68, 1], [1.1, .2]] } },
  hit: { keys: { lean: [[.06, -18, 'out'], [.34, 5]], head: [[.06, -22, 'out'], [.4, 0]], hx: [[.06, -6, 'out'], [.4, 0]], jaw: [[.05, 1], [.35, 0]], light: [[.04, 0], [.14, 1], [.2, .1], [.4, .35]] } },
  reel: { keys: { lean: [[.14, -30, 'out'], [.34, 20], [.5, 56, 'in']], nx: [[.14, -20], [.36, 24]], ny: [[.14, 62], [.4, 66]], fx: [[.2, 26], [.4, 32]], fy: [[.14, 66], [.4, 52]], tool: [[.2, -70], [.45, 40]], head: [[.14, -24], [.4, 10]], hx: [[.14, -6], [.5, 13, 'in']], cr: [[.5, 5]], jaw: [[.1, 1]], light: [[.1, 1]] } },
  hung: { keys: { lean: [[.3, -34]], head: [[.3, -16]], nx: [[.2, 6]], ny: [[.2, 40]], fx: [[.2, 9]], fy: [[.2, 52]], tool: [[.3, 168]], jaw: [[.2, .7]], light: [[.2, .9]] } },
  mantle: { keys: { lean: [[.2, 40], [.7, 62], [1.1, 34], [1.5, 5]], nx: [[.2, 16], [.8, 16], [1.4, 7]], ny: [[.2, 40], [.7, 24], [1.1, 14], [1.5, 32]], fx: [[.2, 20], [.8, 20], [1.4, 14]], fy: [[.2, 44], [.7, 28], [1.1, 18], [1.5, 40]], cr: [[.2, 0], [.8, 16], [1.5, 0]], tool: [[.3, 100], [1.1, 96], [1.5, 152]], sp: [[.8, 1.6], [1.5, 1]], light: [[1, .8], [1.5, .35]] } },
  brace: { keys: { lean: [[.3, -22, 'out']], cr: [[.3, 7]], sp: [[.3, 1.7]], head: [[.3, 18]], hx: [[.3, -4]], fx: [[.3, 17]], fy: [[.3, 60]], nx: [[.3, 6]], ny: [[.3, 26]], light: [[.3, .6]] } },
  sit: { keys: { lean: [[.35, 30], [.9, 17]], cr: [[.35, 26, 'in'], [.6, 30]], hx: [[.4, -13]], sp: [[.4, 1.5]], head: [[.5, -8], [1.6, -26]], nx: [[.5, 8]], ny: [[.5, 14]], fx: [[.5, 14]], fy: [[.5, 17]], tool: [[.5, 112]], jaw: [[.3, .4], [1.4, 0]], light: [[.3, .8], [2.2, -.3]] } },
  low: { keys: { lean: [[.3, 26]], cr: [[.3, 21]], sp: [[.3, 1.9]], head: [[.3, -20]], hx: [[.3, 2]], nx: [[.3, 14]], ny: [[.3, 16]], tool: [[.3, 118]], fx: [[.3, 3]], fy: [[.3, 20]], light: [[.3, .9]] } },
}, {
  stand: {}, dig: { keys: { lean: [[.14, -30, 'out']], cr: [[.14, 7]], sp: [[.14, 1.75]], head: [[.2, 20]], hx: [[.14, -9]], jaw: [[.1, .6]], light: [[.1, .9]] } },
  shove: { keys: { lean: [[.4, -12, 'out'], [.58, -16], [.72, 48, 'in'], [1, 46], [1.5, 14]], cr: [[.4, 3], [.58, 7], [.72, 8, 'in'], [1.05, 8], [1.5, 0]], hx: [[.4, -8], [.58, -11], [.72, 26, 'in'], [1.05, 25], [1.5, 0]], head: [[.4, 12], [.7, -26, 'in'], [1.1, -24], [1.5, -6]], sp: [[.55, 1.2], [.72, 2.3, 'in'], [1.05, 2.3], [1.5, 1]], nx: [[.4, 6], [.72, 41, 'in'], [1.05, 41], [1.5, 13]], ny: [[.4, 36], [.72, 25, 'in'], [1.05, 25], [1.5, 38]], fx: [[.4, 12], [.72, 45, 'in'], [1.05, 45], [1.5, 18]], fy: [[.4, 38], [.72, 31, 'in'], [1.05, 31], [1.5, 38]], jaw: [[.4, 0], [.66, 1], [1.2, 0]], light: [[.3, 1], [.8, 1], [1.4, .35]] } },
  hit: { keys: { lean: [[.06, -4, 'out'], [.4, 14]], head: [[.06, -30, 'out'], [.4, -6]], hx: [[.06, -4, 'out'], [.4, 0]], jaw: [[.05, 1], [.35, 0]], light: [[.04, 0], [.14, 1], [.2, .1], [.4, .35]] } },
  reel: { keys: { lean: [[.14, -24, 'out'], [.34, 16], [.5, 58, 'in']], nx: [[.14, -12], [.36, 30]], ny: [[.14, 52], [.4, 56]], fx: [[.2, 24], [.4, 36]], fy: [[.14, 56], [.4, 46]], head: [[.14, -24], [.4, 10]], hx: [[.14, -6], [.5, 14, 'in']], cr: [[.5, 5]], jaw: [[.1, 1]], light: [[.1, 1]] } },
  hung: { keys: { lean: [[.3, -48]], head: [[.3, -10]], nx: [[.2, 6]], ny: [[.2, 26]], fx: [[.2, 10]], fy: [[.2, 34]], jaw: [[.2, 1]], light: [[.2, .9]] } },
  brace: { keys: { lean: [[.3, 2, 'out']], cr: [[.3, 7]], sp: [[.3, 1.6]], head: [[.3, 10]], nx: [[.3, 15]], ny: [[.3, 30]], light: [[.3, .6]] } },
  mantle: { keys: { lean: [[.2, 44], [.7, 64], [1.1, 40], [1.5, 14]], nx: [[.2, 20], [.8, 20], [1.4, 13]], ny: [[.2, 34], [.7, 20], [1.1, 12], [1.5, 38]], fx: [[.2, 26], [.8, 26], [1.4, 18]], fy: [[.2, 36], [.7, 22], [1.1, 14], [1.5, 38]], cr: [[.2, 0], [.8, 10], [1.5, 0]], sp: [[.8, 1.6], [1.5, 1]], light: [[1, .8], [1.5, .35]] } },
  sit: { keys: { lean: [[.35, 24], [.9, 10]], cr: [[.35, 17, 'in'], [.6, 20]], hx: [[.4, -8]], sp: [[.4, 1.6]], head: [[.5, -14], [1.6, -30]], nx: [[.5, 15]], ny: [[.5, 14]], fx: [[.5, 20]], fy: [[.5, 14]], jaw: [[.3, .4], [1.4, 0]], light: [[.3, .8], [2.2, -.3]] } },
  low: { keys: { lean: [[.3, 26]], cr: [[.3, 12]], sp: [[.3, 1.8]], head: [[.3, -22]], nx: [[.3, 20]], ny: [[.3, 16]], fx: [[.3, 25]], fy: [[.3, 17]], light: [[.3, .9]] } },
}, {
  stand: {}, dig: { keys: { lean: [[.14, -20, 'out']], cr: [[.14, 10]], sp: [[.14, 1.8]], head: [[.2, 20]], hx: [[.14, -12]], tool: [[.2, -24]], light: [[.1, .9]] } },
  plant: { keys: { lean: [[.45, 4, 'out'], [.68, 0], [.78, 44, 'in'], [2.6, 44], [3, 34]], cr: [[.45, 0], [.78, 13, 'in'], [2.6, 13], [3, 1]], nx: [[.45, 20], [.68, 18], [.78, 26, 'in'], [2.6, 26], [3, 27]], ny: [[.45, 74], [.68, 78], [.78, 34, 'in'], [2.6, 34], [3, 34]], fx: [[.45, 20], [.78, 26, 'in'], [3, 22]], fy: [[.45, 66], [.78, 26, 'in'], [2.6, 26], [3, 24]], two: [[.3, 1], [2.6, 1], [3, 0]], tool: [[.45, -4], [.78, 2, 'in'], [3, 17]], head: [[.45, 0], [.78, -30, 'in'], [2.6, -28], [3, -22]], sp: [[.6, 1], [.78, 1.8, 'in'], [2.6, 1.8], [3, 1]], hx: [[.5, 0], [.78, 1], [3, -3]], light: [[.3, 1], [2.4, .9], [3, .35]], jaw: [[.6, 0], [.75, 1], [1.1, 0]] } },
  hit: { keys: { lean: [[.06, 14, 'out'], [.4, 34]], head: [[.06, -44, 'out'], [.4, -22]], hx: [[.06, -9, 'out'], [.4, -3]], jaw: [[.05, 1], [.35, 0]], light: [[.04, 0], [.14, 1], [.2, .1], [.4, .35]] } },
  reel: { keys: { lean: [[.14, 0, 'out'], [.34, 20], [.5, 60, 'in']], nx: [[.14, -8], [.36, 30]], ny: [[.14, 60], [.4, 56]], fx: [[.2, 24], [.4, 36]], fy: [[.14, 60], [.4, 46]], head: [[.14, -30], [.4, 6]], hx: [[.14, -6], [.5, 14, 'in']], cr: [[.5, 5]], light: [[.1, 1]], tool: [[.3, 30]] } },
  hung: { keys: { lean: [[.3, -30]], head: [[.3, -10]], nx: [[.2, 8]], ny: [[.2, 40]], fx: [[.2, 9]], fy: [[.2, 50]], tool: [[.3, 40]], jaw: [[.2, 1]], light: [[.2, .9]] } },
  brace: { keys: { lean: [[.3, 14, 'out']], cr: [[.3, 7]], sp: [[.3, 1.6]], head: [[.3, -4]], light: [[.3, .6]], nx: [[.3, 25]], ny: [[.3, 36]] } },
  mantle: { keys: { lean: [[.2, 50], [.7, 68], [1.1, 50], [1.5, 34]], nx: [[.2, 20], [.8, 20], [1.4, 27]], ny: [[.2, 36], [.7, 22], [1.1, 14], [1.5, 35]], fx: [[.2, 26], [.8, 26], [1.4, 22]], fy: [[.2, 38], [.7, 24], [1.1, 14], [1.5, 24]], cr: [[.2, 0], [.8, 13], [1.5, 1]], sp: [[.8, 1.6], [1.5, 1]], tool: [[.3, 60], [1.1, 56], [1.5, 17]], light: [[1, .8], [1.5, .35]] } },
  sit: { keys: { lean: [[.35, 44], [.9, 34]], cr: [[.35, 21, 'in'], [.6, 25]], hx: [[.4, -14]], sp: [[.4, 1.6]], head: [[.5, -20], [1.6, -44]], nx: [[.5, 16]], ny: [[.5, 34]], fx: [[.5, 14]], fy: [[.5, 14]], tool: [[.5, 14]], jaw: [[.3, .4], [1.4, 0]], light: [[.3, .8], [2.2, -.3]] } },
  low: { keys: { cr: [[.3, 13]], sp: [[.3, 1.8]], light: [[.3, .9]] } },
  stab: { keys: { lean: [[.22, -10, 'out'], [.34, 70, 'in']], cr: [[.2, 6], [.34, 19, 'in']], nx: [[.22, 6], [.34, 22, 'in']], ny: [[.22, 66], [.34, 21, 'in']], fx: [[.22, 8], [.34, 24, 'in']], fy: [[.22, 60], [.34, 15, 'in']], two: [[.1, 1]], tool: [[.22, 12], [.34, -6, 'in']], head: [[.3, -34]], sp: [[.3, 1.8]], light: [[.1, 1]] } },
}];
// where the ice on each is: the picture, what it is on, where, the picture's own middle, how high it is drawn
const ICE = [[['plateb', 'chest', 1, 15, 10, 9, 2.6], ['platec', 'thigh', 0, -8, 6, 8, 1.92], ['platea', 'hood', -5, 13, 8, 7, 3.6], ['plated', 'arm', 0, -3, 7, 5, 5.1], ['platec', 'fore', 0, -7, 6, 8, 5.2]],
  [['plateb', 'chest', -8, 17, 10, 9, 2.6], ['platea', 'chest', 6, 5, 8, 7, 2.61], ['platea', 'arm', 1, -12, 8, 7, 5.12], ['plated', 'arm', 0, -3, 7, 5, 5.1], ['platec', 'thigh', 0, -7, 6, 8, 1.92]],
  [['fin0', 'chest', -7, 19, 14, 42, 2.4], ['fin1', 'chest', -9, 7, 14, 34, 2.38], ['fin2', 'chest', -3, 27, 12, 25, 2.36], ['plated', 'arm', 0, -3, 7, 5, 5.1], ['platec', 'thigh', 0, -8, 6, 8, 1.92]]];
const FIN = [22, 40, 4];   // how far back each blade of the fin lies

export class Climber {
  constructor(k){ this.k = k; this.K = BODY[k]; this.x = 0; this.face = 1; this.pull = 0; this.free = false; this.y = 0; this.vx = 0; this.time = k * 2.3; this.phase = k * .37; this.go = 0; this.wind = 0; this.hang = 0; this.end = null; this.swing = 0; this.line = null; this.grip = 0; this.tool = true; this.shake = 0;
    this.C = { ...REST[k] }; this.from = { ...REST[k] }; this.pose = 'stand'; this.t = 9; this.parts = []; this.off = []; this.ice = ICE[k].map(() => 1); this.give = ICE[k].map(() => 0); this.ring = { x: 0, y: 30 };
    const h = (s, d, drag = .012) => new Hang({ k: s, damp: d, drag }); this.hem = [0, 1, 2, 3].map(i => h(70 + i * 9, 5)); this.scarf = [0, 1, 2, 3, 4, 5].map(i => h(26 + i * 5, 3.4, .016)); this.swings = [0, 1, 2, 3, 4, 5].map(i => h(60 + i * 17, 2.2)); this.legs = [h(40, 2), h(34, 2), h(30, 1.6), h(36, 1.6)]; this.cic = [0, 1, 2, 3, 4, 5].map(i => h(190 + i * 40, 3, .005)); }
  play(n){ if (n === this.pose && this.t < 9 && n !== 'hit') return; this.from = { ...this.C }; this.pose = n; this.t = 0; }
  // he works in his own space, where he always faces right: x there is `face` times x in the world. These go between them
  get X(){ return this.x * this.face; } set X(v){ this.x = v * this.face; }
  turn(f){ if (f === this.face) return; this.face = f; this.x = -this.x; this.swing = -this.swing; if (this.end) this.end.x = -this.end.x; for (const o of this.off){ o.x = -o.x; o.vx = -o.vx; o.r = -o.r; } for (const h of [...this.hem, ...this.scarf, ...this.swings, ...this.legs, ...this.cic]){ h.a = -h.a; h.v = -h.v; h.px = null; h.pvx = 0; } }
  out(q){ return { x: q.x * this.face, y: q.y }; }
  world(){ const f = this.face; return f > 0 ? this.parts : this.parts.map(q => [q[0], -q[1], q[2], -q[3], q[4], q[5], -q[6], q[7], q[8]]); }
  // a plate comes off, thrown to `dir`; which one it was, or nothing if none is left
  crack(dir = -1, i = this.ice.findIndex(v => v > .5)){ if (i < 0 || this.ice[i] < .5) return null; const s = this.spots && this.spots[i], w = ICE[this.k][i]; this.ice[i] = 0; if (s) this.off.push({ n: w[0], x: s.x, y: s.y, r: s.r, ax: w[4], ay: w[5], vx: dir * (50 + Math.random() * 60), vy: 70 + Math.random() * 60, vr: dir * -(3 + Math.random() * 5), t: 0 }); return s; }
  rime(dt, i = this.ice.findIndex(v => v < 1)){ if (i >= 0) this.ice[i] = Math.min(1, this.ice[i] + dt); }
  step(dt, emit = () => {}){
    const K = this.K, R = REST[this.k]; this.time += dt; this.t += dt; const mv = POSES[this.k][this.pose], goal = mv.keys ? pose(mv, this.t, R) : { ...R }, u = clamp(this.t / .16), e = u * u * (3 - 2 * u); for (const c in goal) this.C[c] = lerp(this.from[c], goal[c], e);
    this.x += this.vx * dt; this.go = lerp(this.go, Math.abs(this.vx) > 3 ? 1 : 0, Math.min(1, dt * 8)); this.phase += this.vx * dt / (this.k === 1 ? 30 : 38);
    for (const o of this.off){ o.t += dt; o.vy -= 420 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; if (o.y < this.y + 3 && o.vy < 0 && !this.free){ o.t = 9; emit('smash', o); } } this.off = this.off.filter(o => o.t < 2.4);
    this.solve(dt);
  }
  solve(dt){
    const k = this.k, K = this.K, C = this.C, T = this.time, out = [], p = (n, J, ax, ay, z, sx = 1, sy = 1) => out.push([n, J.x, J.y, J.r, ax, ay, sx, sy, z]), H = clamp(this.hang), g = this.go * (1 - H), W = this.wind, sh = (Math.random() - .5) * this.shake, ph = this.phase * Math.PI * 2;
    const br = Math.sin(T * 1.5 + k) * .6, gust = W * (Math.sin(T * 13 + k * 2) * .5 + Math.sin(T * 7.3) * .5), lean = (C.lean - this.pull * 9 + g * 4 + Math.sin(T * .9 + k * 2) * .8 + gust * 1.6) * D;
    // ---- the hips: over his feet, or under the end of the rope he hangs by
    let hip = { x: this.x + C.hx - this.pull * 4 + sh, y: this.y + K.hip - C.cr - this.pull * 2 + g * Math.abs(Math.sin(ph)) * 1.6 + br * .3, r: -lean * .3 };
    if (H > 0 && this.end){ const r = this.swing + .35, c = Math.cos(r), s = Math.sin(r), rx = K.ring, ry = 3, hh = { x: this.end.x - (c * rx - s * ry), y: this.end.y - (s * rx + c * ry), r }; hip = { x: lerp(hip.x, hh.x, H), y: lerp(hip.y, hh.y, H), r: lerp(hip.r, hh.r, H) }; }
    const ch = joint(hip, 0, 0, -lean * .7), nk = joint(ch, K.nk[0], K.nk[1] + br * .4), hd = { ...nk, r: lerp(0, ch.r, .35) - C.head * D + g * Math.sin(ph * 2) * .03 + gust * .02 }; this.ring = joint(hip, K.ring, 3); this.hipJ = hip;
    // ---- legs
    const leg = (n, o, sfx, z, i) => { const A = joint(hip, n * 3, -1); let w = (((this.phase + o) % 1) + 1) % 1, a = w < .6 ? 9 - w / .6 * 18 : -9 + (w - .6) / .4 * 18, up = w < .6 ? 0 : Math.sin((w - .6) / .4 * Math.PI) * 5; const S = K.sp * C.sp * n;
      let F = { x: lerp(this.x + S, this.x + a + n * 2, g), y: this.y + K.ank + up * g };
      if (H > 0){ const u1 = this.legs[i].step(A.x, A.y, dt, .25 + n * .22 + Math.sin(T * 5.2 + i * 2) * .3), J1 = { x: A.x + Math.sin(u1) * K.l1, y: A.y - Math.cos(u1) * K.l1 }, u2 = this.legs[i + 2].step(J1.x, J1.y, dt, -.35 + Math.sin(T * 5.2 + i * 2 - 1) * .4); F = { x: lerp(F.x, J1.x + Math.sin(u2) * K.l2, H), y: lerp(F.y, J1.y - Math.cos(u2) * K.l2, H) }; }
      const q = reach(A, F, K.l1, K.l2, 1), TJ = { ...A, r: q.r1 }; p(`shin${k}${sfx}`, { ...q.mid, r: q.r2 }, K.sw / 2, K.sr, z); p(`thigh${k}${sfx}`, TJ, K.tw / 2, K.tr, z + .02); const tilt = H > 0 ? H * (q.r2 * .8 - .4) : (w > .6 ? -Math.sin((w - .6) / .4 * Math.PI) * .4 * g : 0) + (C.sp > 1.5 && n < 0 && C.lean > 20 ? -.25 : 0) + (C.sp > 1.5 && n > 0 && C.lean < -8 ? .3 : 0); p(`boot${k}${sfx}`, { ...q.end, r: tilt }, 7, 3, z + .03); return TJ; };
    leg(1, .5, '_far', 1.0, 1); const thighN = leg(-1, 0, '', 1.8, 0);
    // ---- hands: where the pose puts them, or on the rope
    const base = H > 0 ? { x: lerp(this.x, hip.x, H), y: lerp(this.y, hip.y - 14, H) } : { x: this.x, y: this.y }; let hn = { x: base.x + C.nx + sh, y: base.y + C.ny - C.cr * .0 }, hf = { x: base.x + C.fx + sh, y: base.y + C.fy };
    const wv = (1 - H) * g; hn.x += Math.sin(ph) * 3 * wv; hf.x -= Math.sin(ph) * 3 * wv; let gr = 0; if (this.line){ const L = this.line, d = Math.hypot(L.x - this.ring.x, L.y - this.ring.y) || 1, ux = (L.x - this.ring.x) / d, uy = (L.y - this.ring.y) / d, s = q => { const f = ((this.grip + q) % 1 + 1) % 1; return f < .7 ? [lerp(23, 9, f / .7), 0] : [lerp(9, 23, (f - .7) / .3), Math.sin((f - .7) / .3 * Math.PI) * 6]; }, a = s(0), b = s(.5), m = Math.min(1, this.lineK = (this.lineK || 0) + dt * 7); gr = m; hn = { x: lerp(hn.x, this.ring.x + ux * a[0], m), y: lerp(hn.y, this.ring.y + uy * a[0] + a[1], m) }; hf = { x: lerp(hf.x, this.ring.x + ux * b[0] + 2, m), y: lerp(hf.y, this.ring.y + uy * b[0] + b[1], m) }; } else this.lineK = 0;
    if (this.hold){ const m = this.holdK = Math.min(1, (this.holdK || 0) + dt * 5); hn = { x: lerp(hn.x, this.hold.x - 1, m), y: lerp(hn.y, this.hold.y + 5, m) }; hf = { x: lerp(hf.x, this.hold.x - 7, m), y: lerp(hf.y, this.hold.y + 5, m) }; gr = m; } else this.holdK = 0;
    const tr = -C.tool * D, carry = this.tool && k !== 1; if (C.two > 0 && carry){ const G = at({ x: hn.x, y: hn.y, r: tr }, 0, k ? -10 : -11); hf = { x: lerp(hf.x, G.x, C.two), y: lerp(hf.y, G.y, C.two) }; }
    const arm = (A, to, sfx, z, bend) => { const q = reach(A, to, K.a1, K.a2, bend); p(`forearm${k}${sfx}`, { ...q.mid, r: q.r2 }, K.aw / 2, K.ar, z + .01); p(`uparm${k}${sfx}`, { ...A, r: q.r1 }, K.aw / 2, K.ar + .5, z); p(`mitt${k}${sfx}`, { ...q.end, r: q.r2 }, (K.aw + 1) / 2, 2, z + .02); return [{ ...A, r: q.r1 }, { ...q.mid, r: q.r2 }, q.end]; };
    arm(joint(ch, K.sh[0] + 3, K.sh[1]), hf, '_far', 1.3, hf.y > hip.y + 34 ? -1 : 1);
    // ---- what is on his back
    const cicle = (i, J, n, z) => { const w = [4, 4, 5, 6][n], a = this.cic[i].step(J.x, J.y, dt); p('cicle' + n, { x: J.x, y: J.y, r: a * .7 }, w / 2, 0, z); };
    if (k === 1){ const B = joint(ch, -16, 2, .02 + Math.sin(T * 1.5) * .008), s = this.swings, sw = (i, J, r = 0) => ({ x: J.x, y: J.y, r: s[i].step(J.x, J.y, dt, r + W * .5 * (.6 + .4 * Math.sin(T * 9 + i))) });
      p('poles', joint(B, -13, 0), 4, 60, 1.4); p('coil', sw(0, joint(B, -17, 30)), 11, 2, 1.45); p('sack', B, 17, 44, 1.5); p('flap', joint(B, -1, 44, s[5].step(B.x, B.y, dt) * .05), 17, 8, 1.55); p('roll', joint(B, 1, 51, .03), 20, 7, 1.6); p('pan', sw(1, joint(B, -8, 19)), 8.5, 1, 1.62); p('spare', sw(2, joint(B, 5, 22)), 8, 0, 1.61); p('lamp', sw(3, joint(B, 18, 46)), 6, 0, 1.63); p('pegs', sw(4, joint(B, -14, 6)), 6, 0, 1.64); cicle(0, joint(B, -12, 41), 3, 1.65); cicle(1, joint(B, 6, 41), 2, 1.65); cicle(2, joint(B, -4, 1), 3, 1.65); cicle(3, joint(B, 9, 2), 2, 1.65); }
    if (k === 0){ const J = joint(ch, -9, 14), a = this.swings[0].step(J.x, J.y, dt, W * .4); p('coil', { x: J.x, y: J.y, r: a - .15 }, 11, 3, 2.05, .8, .8); }
    // ---- hems, coat, belt
    const HE = [[11, 24], [15, 14], [13, 18]][k], hw = [6, 12, 8][k]; for (const [i, x, z, j] of [[0, hw * .7, 1.2, 0], [1, -hw, 1.95, 1], [2, 0, 1.96, 2], [3, hw * .8, 1.94, 0]]){ const J = joint(hip, x, 0), a = this.hem[i].step(J.x, J.y, dt, W * (.7 + .25 * Math.sin(T * 12 + i * 2)) + g * Math.sin(ph + i) * .12); p(`hem${k}${j}`, { x: J.x, y: J.y, r: a }, HE[0] / 2, 1, z, 1, k ? 1 : clamp((J.y - this.y - 4) / 26, .5, 1)); }
    p(`coat${k}`, ch, K.coat[0], K.coat[1], 2.2); p(`belt${k}`, joint(hip, 0, K.belt[2]), K.belt[0], 3.5, 2.7); if (k === 2){ const J = joint(hip, -6, 0); p('pegs', { x: J.x, y: J.y, r: this.swings[1].step(J.x, J.y, dt, W * .4) }, 6, 0, 2.71); } p('ring', { ...this.ring, r: 0 }, 4.5, 4.5, 2.75); p('knot', joint(this.ring, 0, 0), 5, 4.5, 2.8);
    // ---- scarf, hood and face
    { const w = 18 + (k === 1) * 6, S = joint(nk, [-7, -11, -8][k], 1); let J = S; for (let i = 0; i < 3; i++){ const a = this.scarf[i].step(J.x, J.y, dt, W * (1.35 + .3 * Math.sin(T * 15 - i * 1.3)) - .12 + Math.sin(T * 1.7 - i) * .06); p(`scarf${k}${'abc'[i]}`, { x: J.x, y: J.y, r: a }, 4, 1, W > .2 ? 3.7 : 2.3 - i * .01); J = { x: J.x + Math.sin(a) * 12.4, y: J.y - Math.cos(a) * 12.4 }; } p(`wrap${k}`, joint(nk, 0, 0), w / 2, 5, 3.05); }
    const L = clamp(C.light + Math.sin(T * 3.1 + k) * .06), lv = L > .72 ? 2 : L > .3 ? 1 : 0, on = L > .06, jaw = C.jaw * 3.4;
    if (k === 0){ p('beard0', joint(hd, 12, 2.5 - jaw, -.04 - C.jaw * .22), 6, 1, 3.15); p('hood0', hd, 18, 23, 3.1); p('jaw0', joint(hd, 11, 6 - jaw, -C.jaw * .12), 6.5, 2, 3.2); p('face0', joint(hd, 11, 12), 7, 6, 3.25); p('strap', joint(hd, 1, 12.5, -.05), 6, 2, 3.35); p('goggles', joint(hd, 11.5, 12.5), 7, 4, 3.4); if (on) p('slit' + lv, joint(hd, 14.5, 12), [2.5, 3, 3.5][lv], .5, 3.45); cicle(0, joint(hd, 5, 3), 1, 3.42); cicle(1, joint(hd, -3, 3), 2, 3.41); }
    else if (k === 1){ p('hood1', hd, 13, 21, 3.1); p('dark1', joint(hd, 7, 10), 7, 8, 3.15); if (on) for (const [x, y] of [[6, 12.5], [11, 12]]) p('lit' + lv, joint(hd, x, y), [1.5, 2, 2.5][lv], [1.5, 2, 2.5][lv], 3.2); p('brow1', joint(hd, 8, 16 + C.jaw * 1.5), 7, 3, 3.25); p('beard1', joint(hd, 7, 6.5 - jaw, this.swings[5].a * .2 - C.jaw * .1), 10, 2, 3.3); }
    else { p('hood2', hd, 12, 21, 3.1); p('jaw2', joint(hd, 11, 4 - jaw, -C.jaw * .14), 6.5, 1, 3.18); p('face2', joint(hd, 10, 10), 8.5, 7, 3.2); if (on) p('lit' + lv, joint(hd, 14.5, 10.5), [1.5, 2, 2.5][lv], [1.5, 2, 2.5][lv], 3.25); if (on) p('lit' + Math.max(1, lv), joint(hd, 8.5, 10.5), 2, 2, 3.24); cicle(0, joint(hd, 6, 1), 2, 3.18); cicle(1, joint(hd, 1, 0), 1, 3.18); cicle(4, joint(hd, 12, 1.5 - jaw), 2, 3.19); }
    // ---- the near arm and what it carries. The axe's hand is a third up its haft; the stake's, at its binding
    const AN = arm(joint(ch, K.sh[0] - 2, K.sh[1] - 1), hn, '', 5, hn.y > hip.y + 34 ? -1 : 1), G = { x: AN[2].x, y: AN[2].y, r: tr };
    cicle(5, joint(AN[1], 0, -5), 1, 4.99);
    if (carry && k === 0){ const J = gr > .5 ? joint(ch, -7, 2, .38) : G, z = gr > .5 ? 2.02 : 4.6; p('haft', J, 3, 31, z); this.tip = joint(J, 0, 30); p('axe', this.tip, 16.5, 5.5, z + .01); this.point = at(this.tip, 19, -8); }
    if (carry && k === 2){ const J = gr > .5 ? joint(ch, -2, 14, .5) : G, z = gr > .5 ? 2.3 : 4.6; p('stake', J, 4, 22, z); p('eyering', joint(J, 0, 26), 6.5, 6.5, z - .01); p('head', joint(J, 0, 21), 7, 4, z + .01); this.point = at(J, 0, -36); }
    // ---- the ice on him
    const on2 = { chest: ch, thigh: thighN, hood: hd, arm: AN[0], fore: AN[1] }; this.spots = ICE[k].map(([n, w, x, y, ax, ay, z], i) => { const J = joint(on2[w], x, y, n.startsWith('fin') ? FIN[i] * D : 0), v = this.ice[i]; if (v > .04) p(n, J, ax, ay, z, v, v); return J; });
    out.sort((a, b) => a[8] - b[8]); for (const o of this.off) out.push([o.n, o.x, o.y, o.r, o.ax, o.ay, 1, 1, 9]); this.parts = out;
  }
}

export class Line {
  constructor(len, n = Math.round(len / 7)){ this.len = len; this.n = n; this.P = null; this.taut = 0; this.hum = 0; this.parts = []; }
  // from A to B; ground(x): how high what is under it stands there, or null for nothing; edge: where the planks end
  step(A, B, dt, ground, wind = 0, via = null){
    const n = this.n, s = this.len / n; if (!this.P) this.P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u) - 8 * Math.sin(u * Math.PI); return { x, y, ox: x, oy: y }; });
    if (via){ const a = Math.hypot(via.x - A.x, via.y - A.y), b = Math.hypot(B.x - via.x, B.y - via.y), m = clamp(Math.round(n * a / (a + b || 1)), 1, n - 1); this.P.forEach((q, i) => { const u = i <= m ? i / m : (i - m) / (n - m), [S, E] = i <= m ? [A, via] : [via, B]; q.ox = q.x; q.oy = q.y; q.x = lerp(S.x, E.x, u); q.y = lerp(S.y, E.y, u); }); }
    const P = this.P, dt2 = dt * dt; if (!via) for (const q of P){ const vx = clamp((q.x - q.ox) * .985, -14, 14), vy = clamp((q.y - q.oy) * .985, -14, 14); q.ox = q.x; q.oy = q.y; q.x += vx + wind * 260 * dt2 * (1 + .6 * Math.sin(q.y * .2 + q.x * .05)); q.y += vy - 520 * dt2; }
    if (!via) for (let it = 0; it < 22; it++){ P[0].x = A.x; P[0].y = A.y; P[n].x = B.x; P[n].y = B.y; for (let i = 0; i < n; i++){ const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d <= s) continue; const f = (d - s) / d / 2, wa = i ? 1 : 0, wb = i + 1 < n ? 1 : 0, w = 2 / (wa + wb || 1); a.x += dx * f * wa * w; a.y += dy * f * wa * w; b.x -= dx * f * wb * w; b.y -= dy * f * wb * w; }
      for (const q of P){ const gy = ground(q.x); if (gy !== null && q.y < gy + 2){ q.y = gy + 2; q.ox = lerp(q.ox, q.x, .4); } } }
    const d = Math.hypot(B.x - A.x, B.y - A.y), was = this.taut; this.taut = via ? 1 : clamp((d / this.len - .9) / .1); if (this.taut > .9 && was < .9) this.hum = 1; this.hum = Math.max(0, this.hum - dt * 2.2); this.t = (this.t || 0) + dt;
    const out = []; for (let i = 0; i < n; i++){ const a = P[i], b = P[i + 1], w = Math.sin((i + .5) / n * Math.PI) * this.hum * 2.4 * Math.sin(this.t * 70), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2 + w, r = Math.atan2(b.y - a.y, b.x - a.x); out.push(['rope' + (i * 7 % 3), x, y, r, 5.5, 2.5, Math.max(.75, Math.hypot(b.x - a.x, b.y - a.y) / 8.4), 1, 0]); if (i % 3 === 1 && this.taut < .8) out.push(['cicle' + (i % 2), x, y - 1, 0, 2, 0, 1, 1, 0]); } this.parts = out;
  }
}
