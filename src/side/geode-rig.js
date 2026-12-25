// The Geode, put together and moved: its pieces are tools/geode-parts.py's, its strings rig.js's. `parts` is every piece in
// the order it is drawn: [picture, x, y, angle, anchor x, anchor y, scale x, scale y, depth], as if it faced right about
// `x`; `f` is the way it does face, and what draws it mirrors it by that.
// It is a ball, 32 to its edge, and the bearer in it: a great rock crab, out of the door in the front of it. `curl` is how
// far it has shut: at 1 it is a ball and can roll, and the ball turns by as far as it has come (`roll`). Its light is in
// eight parts round it, and goes round (`run`). The bar on its boss turns freely, so the lamp stays before it.
// watch: its near eye, on who is behind it (0 to 1). blaze: more light, all of it (0 to 1): what it is going through.
import { D, clamp, lerp, at, joint, reach, Hang, pose } from './rig.js';
import { MARK, CS, LIE } from './geode-marks.js';
export const RAD = 32;
// a piece that lies along its joint is turned about it until none of these points of it is under the floor
const over = (J, pts, min = 1) => { const low = () => Math.min(...pts.map(([lx, ly]) => J.y + lx * Math.sin(J.r) + ly * Math.cos(J.r))); if (low() >= min) return J; let d = (Math.PI / 2 - J.r) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const way = d >= 0 ? 1 : -1; for (let i = 0; i < 40 && low() < min; i++) J.r += .08 * way; return J; };   // toward straight up, by the shorter way
const HAND = [[26.3, 4], [26.3, -2], [23.9, -3], [19.5, -6.6], [13.5, -8.6], [7.5, -8], [-1.5, -9.5], [-4.5, 0], [-4.5, 8], [-3.5, 9], [4, 13], [10, 13], [16, 10], [22, 8], [21.5, 13.5], [30.5, 9]].map(q => [q[0] * CS, q[1] * CS]), NIP = [[16.7, .4], [5.4, -5.3], [11.4, -3.8], [3, 5], [10, 5]];
// a plate that has come off: it tumbles as a thing as wide as it is, and then lies down, on its back or on its face
const lying = (n, a) => { const [back, face, wide] = LIE[n] || [7, 10, 13]; return { rest: wide, flat: [[-Math.PI / 2 - a * D, back], [Math.PI / 2 - a * D, face]] }; };
const TAU = Math.PI * 2, ease = u => u * u * (3 - 2 * u), dir = a => [Math.cos(a * D), Math.sin(a * D)], up = (J, r) => ({ x: J.x, y: J.y, r });
const RIM = [-67.5, -22.5, 22.5, 67.5, 112.5, 157.5, 202.5, 247.5], SCU = [18, 90, 162, 234, 306];
const BLADE = [[172, 24, 39], [163, 33, 45], [153, 40, 50], [143, 36, 47], [133, 30, 42], [122, 23, 37]];   // which way, how long, how far out its point comes
const STUD = [[100, 0, 4], [128, 1, 4], [150, 2, 5], [172, 1, 5], [214, 0, 6], [262, 2, 7], [300, 1, 0], [62, 2, 3], [33, 0, 2], [-12, 1, 1]];   // where on the rim, which kind, which plate it is on
const STUDLEN = [5, 4, 6];
const LEG = [[6.5, -6.5, 53, 1], [0, -7, 10, -1]];   // each leg: its hip on the bearer, where its foot stands (from the ball's middle), which way its knee goes
// curl: 0 out, 1 shut. lift: how high its legs hold the ball. squat: down on the floor. open: the lid at its back. rise: the
// crown out of it. head: how far out of its door it is. visor: the door, slid up. nod: its shield, down (degrees).
// eye: 0 shut, 1, 1.5 wide; ex, ey: where it looks; odd: its far eye apart from its near one. perk: its stalks, -1 laid
// down, 1 straight up. claw: its great claw, -1 tucked, 0 at rest, 1 up before its eyes; jaw: the claw, open.
// feel: its feelers, -1 laid back, 1 forward. fear: it is still, and shakes. glow: its light, 0 to 4; amp: how much more
// where the light is as it goes round; chase: how fast it goes, turns a second; all: every part at once. count: how many
// of the crown are lit, one after another (0: they go with the rest). spike: its needles, out
export const BASE = { curl: 0, lift: 11, squat: 0, open: 0, rise: 0, head: 1, nod: 0, visor: 1, eye: 1, ex: 1, ey: 0, odd: 0, perk: 0, claw: 0, jaw: .15, feel: 0, fear: 0, glow: 1, amp: 1.7, chase: .22, all: 0, count: 0, lean: 0, dx: 0, hop: 0, shake: 0, gait: 0, stride: 16, spike: 0, breath: 1, lamp: 0 };
export const POSES = {
  stand: { name: 'It waits, a little further on', dur: 9, loop: true, keys: {
    ey: [[0, 0], [2, 0], [2.4, -.6], [4.4, -.6], [5, 0]], odd: [[0, 0], [5.2, 0], [5.5, 1], [7, 1], [7.4, 0]], eye: [[0, 1], [3.1, 1], [3.16, 0], [3.3, 1], [7.9, 1], [7.96, 0], [8.1, 1], [9, 1]],
    perk: [[0, 0], [2, 0], [2.4, .5], [4.4, .5], [5, 0], [5.4, .8], [7, .8], [7.5, 0]], feel: [[0, 0], [2.4, .8], [4.4, .8], [5.4, -.4], [7, -.4], [7.6, 0]], jaw: [[0, .15], [1, .5], [1.3, .1], [1.6, .5], [2, .15], [8, .15], [8.3, .6], [8.6, .15]],
    nod: [[0, 0], [2.4, -5], [4.4, -5], [5, 2], [9, 0]], lift: [[0, 11], [5.2, 11], [5.6, 9], [7, 9], [7.5, 11]] } },
  walk: { name: 'It walks on', dur: .9, loop: true, walk: 22, keys: { gait: [[0, 1]], feel: [[0, .15], [.45, -.1], [.9, .15]], nod: [[0, 1], [.22, 4], [.45, 1], [.67, 4], [.9, 1]], lift: [[0, 11], [.22, 9.8], [.45, 11], [.67, 9.8], [.9, 11]], jaw: [[0, .1]], perk: [[0, .2]] } },
  back: { name: 'It backs off', dur: .9, loop: true, walk: -18, keys: { gait: [[0, 1]], feel: [[0, -.8]], fear: [[0, .7]], eye: [[0, 1.5]], perk: [[0, .9]], nod: [[0, -4]], lean: [[0, -3]], claw: [[0, .6]], glow: [[0, 1.8]], chase: [[0, 1]] } },
  curl: { name: 'In', dur: .6, hold: true, keys: { curl: [[0, 0], [.3, 0], [.56, 1]], head: [[0, 1], [.34, 0, 'in']], visor: [[0, 1], [.3, 1], [.5, 0, 'in']], perk: [[0, 0], [.14, -1]], eye: [[0, 1], [.1, .4]], claw: [[0, 0], [.2, -1]], feel: [[0, -1]],
    lean: [[0, 0], [.3, 5], [.56, 0]], hop: [[0, 0], [.4, 0], [.48, 2, 'out'], [.58, 0, 'in']] }, ev: [[.5, 'clack'], [.58, 'thump']] },
  roll: { name: 'It runs', dur: 1, loop: true, free: true, keys: { curl: [[0, 1]], head: [[0, 0]], visor: [[0, 0]], glow: [[0, 1.4]], chase: [[0, .9]], amp: [[0, 2.2]] } },
  uncurl: { name: 'Out', dur: 1.1, keys: { curl: [[0, 1], [.15, .96], [.6, 0, 'out']], visor: [[0, 0], [.22, 0], [.42, 1, 'back']], head: [[0, 0], [.4, 0], [.75, 1, 'back']], perk: [[0, 1], [.75, 1], [1.1, 0]], eye: [[0, 1.5], [.9, 1.5], [1.1, 1]],
    claw: [[0, -1], [.6, -1], [.95, 0]], feel: [[0, -1], [.6, -1], [1, 0]], hop: [[0, 0], [.3, 0], [.42, 2.5, 'out'], [.6, 0, 'in']] }, ev: [[.24, 'clack'], [.6, 'step']] },
  shy: { name: 'A lit lamp: it will not pass', dur: 3, keys: {   // it comes rolling, and its legs go out to stop it
    dx: [[0, 0], [.5, 18, 'out'], [1.7, 18], [3, -10]], curl: [[0, 1], [.2, .5, 'out'], [.5, 0]], visor: [[0, 0], [.12, 1, 'out']], head: [[0, 0], [.14, 0], [.4, 1, 'out'], [1.3, 1], [1.42, .45, 'in'], [1.75, .45], [2.1, 1]],
    eye: [[0, 1.5], [1.34, 1.5], [1.4, 0], [1.66, 0], [1.76, 1.5], [3, 1.4]], ey: [[0, 0], [.6, 1], [3, 1]], perk: [[0, 1], [1.3, 1], [1.4, -.8], [1.7, -.8], [1.9, .7], [3, .6]], claw: [[0, -1], [.4, -.2], [1.3, 0], [1.42, 1, 'out'], [3, .8]],
    feel: [[0, -1], [.8, 0], [1.1, .9], [1.3, -1]], fear: [[0, 0], [1.3, 0], [1.4, 1], [3, .8]], nod: [[0, 0], [.6, -12, 'out'], [1.3, -8], [1.42, 5], [3, -3]], glow: [[0, 2.6], [1.3, 2.6], [3, 1.8]], chase: [[0, 1.8]],
    lean: [[0, 0], [.3, -9, 'out'], [.9, -5], [1.7, -2], [3, -3]], gait: [[0, 0], [1.75, 0], [1.9, 1], [3, 1]], shake: [[0, 0], [1.3, 0], [1.4, .8], [1.7, .5], [2, 0]], lift: [[0, 7], [.4, 4], [1, 7]] }, ev: [[.03, 'skid'], [1.4, 'gasp']] },
  caught: { name: 'Caught: its rind opens', dur: 3, keys: {
    ex: [[0, 1], [.25, -1]], odd: [[0, 0], [.5, 0], [.62, 1], [.9, 1], [1, 0]], eye: [[0, 1.5], [1.3, 1.5], [1.4, .5], [3, 1.3]], perk: [[0, .9], [1.2, .9], [1.36, -.5], [2.3, -.5], [2.7, .1]], fear: [[0, .6], [1.2, 1], [3, .8]], claw: [[0, .3], [1.2, .3], [1.38, 1, 'out']],
    shake: [[0, .3], [1.1, .9], [1.4, 0], [2, 0], [2.1, .6], [2.5, 0]], squat: [[0, 0], [1.1, 0], [1.4, 1, 'in']], nod: [[0, -3], [1.4, 6]], feel: [[0, -1]],
    open: [[0, 0], [1.5, 0], [1.66, .3, 'out'], [2, .3], [2.4, 1, 'back']], rise: [[0, 0], [2.1, 0], [2.85, 1, 'out']], count: [[0, 0], [2.1, 0], [2.9, 6, 'lin'], [3, 6]], glow: [[0, 1.6], [1.5, 1.6], [2.4, 2.4]], chase: [[0, 1.4], [3, .6]], amp: [[0, 1.7], [3, 2]],
    lean: [[0, 0], [1.4, -2], [2, -2], [2.2, 3], [3, 0]] }, ev: [[1.4, 'thump'], [1.6, 'clack'], [2.05, 'crack'], [2.4, 'cry']] },
  open: { name: 'Open', dur: 3, loop: true, keys: { squat: [[0, 1]], nod: [[0, 6]], open: [[0, 1], [1.5, .93], [3, 1]], rise: [[0, 1]], ex: [[0, -1]], eye: [[0, 1.3], [1.9, 1.3], [1.96, 0], [2.1, 1.3]], perk: [[0, .1], [1, -.2], [2, .2], [3, .1]], fear: [[0, .8]], claw: [[0, 1]], feel: [[0, -.7]],
    glow: [[0, 2]], chase: [[0, .55]], amp: [[0, 2]] } },
  flare: { name: 'Its light, one part after another: then all of it', dur: 2.3, keys: {   // 1.2 of it is the warning
    squat: [[0, 1]], rise: [[0, 1]], count: [[0, 0], [.18, 1], [.36, 2], [.54, 3], [.72, 4], [.9, 5], [1.08, 6], [2.3, 6]], glow: [[0, 1], [1.2, 1.4], [1.26, 4], [1.6, 4], [2.3, 2]], amp: [[0, .6], [1.2, .6], [2.3, 2]], all: [[0, 0], [1.2, 0], [1.26, 1, 'out'], [1.6, 1], [1.95, 0]],
    spike: [[0, 0], [1.2, 0], [1.3, 1, 'out'], [1.62, 1], [1.9, 0, 'in']], open: [[0, 1], [1.1, .8], [1.26, 1.15, 'out'], [1.7, 1.1], [2.3, 1]], ex: [[0, -1]], eye: [[0, 1.3], [.9, .5], [1.1, 0], [1.9, 0], [2.1, 1.4]], perk: [[0, 0], [1, -1], [1.9, -1], [2.2, .2]], claw: [[0, 1]], fear: [[0, 1]], feel: [[0, -1]], nod: [[0, 6], [1, 11], [2.3, 6]],
    lean: [[0, 0], [1.15, 4], [1.27, -5, 'out'], [1.8, -1], [2.3, 0]], shake: [[0, 0], [.3, .3], [1.15, 1.3], [1.3, 0]], chase: [[0, 2]] }, ev: [[.18, 'tick'], [.36, 'tick'], [.54, 'tick'], [.72, 'tick'], [.9, 'tick'], [1.08, 'tick'], [1.26, 'flare']] },
  struck: { name: 'Struck in the crystal', dur: .7, keys: { squat: [[0, 1]], lean: [[0, 0], [.06, 8, 'out'], [.4, -3], [.7, 0]], open: [[0, 1], [.08, .55, 'out'], [.45, .65], [.7, 1]], rise: [[0, 1], [.08, .6, 'out'], [.4, .65], [.7, 1]], ex: [[0, -1]], nod: [[0, 6], [.07, 14, 'out'], [.7, 6]],
    eye: [[0, 0], [.5, 0], [.6, 1.5], [.7, 1.3]], perk: [[0, -1], [.5, -1], [.7, .1]], claw: [[0, 1]], fear: [[0, 1]], feel: [[0, -1]], all: [[0, 1], [.14, 0]], glow: [[0, 3.6], [.7, 2]], shake: [[0, 2.2], [.3, 0]], chase: [[0, 2]] }, ev: [[.01, 'hit'], [.12, 'shed']] },
  thud: { name: 'Struck on the rind', dur: .45, hold: true, keys: { curl: [[0, 1]], head: [[0, 0]], visor: [[0, 0]], lean: [[0, 0], [.05, 7, 'out'], [.25, -3], [.45, 0]], shake: [[0, 1.2], [.2, 0]], glow: [[0, 2.4], [.45, 1.4]], chase: [[0, 1.6]], hop: [[0, 0], [.08, 1.5], [.2, 0]] }, ev: [[.01, 'thud']] },
  bolt: { name: 'It shuts, and breaks loose', dur: 1.3, hold: true, keys: {   // 1 of it is the warning
    open: [[0, 1], [.22, 0, 'in']], rise: [[0, 1], [.2, 0, 'in']], squat: [[0, 1], [.5, 1], [.66, 0]], head: [[0, 1], [.22, 1], [.42, 0, 'in']], visor: [[0, 1], [.4, 1], [.56, 0, 'in']], curl: [[0, 0], [.4, 0], [.66, 1]], eye: [[0, .5]], perk: [[0, -1]], claw: [[0, 1], [.2, -1]], fear: [[0, 1]], feel: [[0, -1]],
    hop: [[0, 0], [.66, 0], [.84, 6, 'out'], [1, 0, 'in']], lean: [[0, 0], [.22, -3], [.66, 0], [.84, 16, 'out'], [1, -4, 'in'], [1.3, 0]], glow: [[0, 2], [.66, 3], [1.3, 2]], chase: [[0, 2.4]], shake: [[0, .5], [.6, .8], [.84, 0]], dx: [[0, 0], [.66, 0], [.84, 7, 'out'], [1, 3, 'in'], [1.3, -8, 'in']] },
    ev: [[.22, 'clack'], [.56, 'clack'], [1, 'bolt']] },
  half: { name: 'At half: its rind breaks', dur: 3.4, keys: {
    squat: [[0, 1]], shake: [[0, 0], [.3, 2.6], [1, 1], [1.7, 0]], all: [[0, 0], [.3, 0], [.34, 1], [.75, 0]], glow: [[0, 2], [.3, 4], [1.2, 3], [3.4, 2.6]], open: [[0, 1], [.3, .3, 'out'], [1.5, .25], [2.3, 1, 'back']], rise: [[0, 1], [.3, .3, 'out'], [1.5, .3], [2.5, 1]],
    ex: [[0, -1]], eye: [[0, 0], [1.75, 0], [1.9, 1.5], [3.4, 1.4]], perk: [[0, -1], [1.7, -1], [1.95, 1, 'back'], [2.8, 1], [3.4, .2]], odd: [[0, 0], [2.2, 0], [2.4, 1], [2.9, 1], [3.1, 0]], claw: [[0, 1], [1.7, 1], [2.1, .2], [3, .2], [3.4, 1]], fear: [[0, 1]], feel: [[0, -1]],
    lean: [[0, 0], [.34, 12, 'out'], [.9, -6], [1.5, 3], [2.2, 0]], hop: [[0, 0], [.3, 0], [.42, 6, 'out'], [.62, 0, 'in']], chase: [[0, .5], [.3, 2.4], [3.4, 1.3]], amp: [[0, 2], [3.4, 2.4]], nod: [[0, 6], [2.2, -8], [2.9, -8], [3.4, 6]] }, ev: [[.3, 'break'], [.62, 'thump'], [2.3, 'cry']] },
  fall: { name: 'Its end', dur: 13, hold: true, keys: {
    squat: [[0, 1], [4.4, 1], [5.6, 0], [10.2, 0], [11.4, 1]], lift: [[0, 11], [5.6, 11], [6.2, 13, 'out'], [10.2, 12], [11.2, 11]], open: [[0, 1], [.1, 1.2, 'out'], [1.2, 1.2]], rise: [[0, 1], [1.2, 1]], all: [[0, 1], [.2, 0], [2.7, 0], [2.8, 1], [3.2, 1], [4.4, 0]], glow: [[0, 4], [.6, 2.4], [2.6, 1.4], [2.8, 4], [3.4, 4], [5, 1.2], [13, 1]], amp: [[0, 0], [5, 0], [7, .8]], chase: [[0, 2], [2.6, 3], [5, .12]],
    shake: [[0, 2.5], [.4, .6], [2.6, 1.6], [2.9, 3], [3.3, 0]], head: [[0, 1], [.08, .3, 'out'], [4.4, .3], [5.4, 1]], visor: [[0, 1]], claw: [[0, 1], [5, 1], [5.8, 0], [8.4, 0], [8.8, .5], [10, 0]], fear: [[0, 1], [5, 1], [6.4, 0]],
    eye: [[0, 0], [4.9, 0], [5.1, .5], [5.7, 1], [6.6, 1], [6.66, 0], [6.8, 1], [8.4, 1.5], [9.6, 1], [11.4, 1], [12, .5], [13, .5]], ex: [[0, -1], [6.3, -1], [7.3, -1], [7.7, 1]], odd: [[0, 0], [5.6, 0], [5.8, 1], [6.3, 0]], ey: [[0, 0], [8.1, 0], [8.4, -.5], [13, -.5]],
    perk: [[0, -1], [4.9, -1], [5.4, .3], [6, 1], [7.3, .6], [8.4, 1, 'back'], [9.8, .6], [11.4, .2], [12.4, -.25]], feel: [[0, -1], [5.6, -1], [6.4, 0], [8.4, 1], [11, 0]],
    nod: [[0, 6], [5.4, 8], [6, -6], [7.3, -6], [7.7, 0], [8.4, -8, 'out'], [10, -6], [11.4, 3]], lamp: [[0, 0], [8.2, 0], [8.25, 1]], lean: [[0, 0], [.06, 8, 'out'], [.5, -2], [2.8, 0], [5, 0], [5.8, -4], [7, 0]], hop: [[0, 0], [2.78, 0], [2.9, 4, 'out'], [3.1, 0, 'in']], jaw: [[0, .15], [8.6, .15], [9, .7], [9.5, .15]] },
    ev: [[.01, 'hit'], [.3, 'shatter'], [.5, 'shatter'], [.7, 'shatter'], [.9, 'shatter'], [1.1, 'shatter'], [1.3, 'shatter'], [1.6, 'lid'], [1.9, 'lid'], [2.2, 'door'], [2.8, 'split'], [5.6, 'step'], [8.25, 'lamp'], [12.4, 'still']] },
};
const near = (k, damp = 3) => new Hang({ k, damp, drag: .012 });
export class GeodeRig {
  constructor(){ this.t = 0; this.x = 0; this.x0 = 0; this.lastX = 0; this.vx = 0; this.f = 1; this.time = 0; this.phase = 0; this.rate = 1; this.pace = 1; this.move = 'stand'; this.mix = 1; this.C = { ...BASE }; this.from = { ...BASE }; this.parts = []; this.done = false;
    this.roll = 0; this.run = 0; this.rest = RAD; this.barA = 0; this.barV = 0; this.split = false; this.gone = 0; this.lids = 2; this.door = true; this.broken = false; this.halfT = 0; this.loose = []; this.glints = []; this.rope = null; this.lit = Array(8).fill(1); this.watch = 0; this.blaze = 0;
    this.eyeAt = this.lampAt = this.coreAt = this.crownAt = { x: 0, y: RAD };
    this.hangs = { stalk: [near(120, 5), near(120, 5)], feel: Array.from({ length: 6 }, (_, i) => near(90 - (i % 3) * 18, 2.6)), lamp: [near(46, 1.5), near(40, 1.6)], ring: [near(60, 2)], tag: [near(70, 2), near(64, 2), near(52, 1.8)], pick: [new Hang({ k: 220, damp: 5, drag: .02 })], arm: [near(140, 6)] }; }
  play(m){ this.from = { ...this.C, dx: 0 }; this.move = m; this.t = 0; this.mix = 0; this.x0 = this.x; this.done = false; }
  // it turns round: only when it is shut. The bar comes over the top
  about(f){ if (f === this.f) return; this.f = f; this.x = -this.x; this.x0 = -this.x0; this.lastX = -this.lastX; this.roll = -this.roll; this.barA = Math.PI - this.barA; this.barV = -7;
    for (const k in this.hangs) for (const h of this.hangs[k]){ if (h.px !== null) h.px = -h.px; h.a = -h.a; h.v = -h.v; h.pvx = -h.pvx; } if (this.rope) for (const n of this.rope){ n.x = -n.x; n.ox = -n.ox; }
    for (const b of this.loose){ b.x = -b.x; b.vx = -b.vx; b.r = -b.r; b.vr = -b.vr; b.flip = !b.flip; } }
  get wx(){ return this.x * this.f; }
  world(P){ return { x: P.x * this.f, y: P.y }; }
  stir(q, ks){ for (const k of ks || Object.keys(this.hangs)) for (const s of this.hangs[k]) s.v += (Math.random() - .5) * q; this.barV += (Math.random() - .5) * q * .25; }
  step(dt, emit = () => {}){
    const M = POSES[this.move], t0 = this.t; this.time += dt; this.t += dt * (M.walk ? this.pace : this.rate); if (this.t >= M.dur){ if (M.loop) this.t -= M.dur; else { this.t = M.dur; this.done = true; } }
    this.mix = Math.min(1, this.mix + dt / (M.blend || .16)); const C = pose(M, this.t, BASE), u = ease(this.mix); for (const k in C) if (k !== 'dx') C[k] = lerp(this.from[k], C[k], u);
    if (M.walk) this.x += M.walk * this.pace * dt * u; else if (!M.free) this.x = this.x0 + C.dx;
    const moved = this.x - this.lastX; this.lastX = this.x; const v = moved / dt, acc = clamp((v - this.vx) / dt, -4000, 4000); this.vx = v;
    if (C.curl > .97) this.roll -= moved / RAD; else { this.phase += moved / C.stride; this.roll = lerp(this.roll, Math.round(this.roll / TAU) * TAU, Math.min(1, dt * 16)); }
    this.barV += (-70 * Math.sin(this.barA) - 5.5 * this.barV - acc * .0016 * Math.cos(this.barA)) * dt; this.barA += this.barV * dt;
    this.C = C;
    for (const [t, e] of M.ev || []) if (t0 < t && this.t >= t){ this.on(e, emit); emit(e, this); }
    this.solve(C, dt, emit); }
  on(e){
    if (e === 'hit' || e === 'break' || e === 'split') this.stir(14); else if (e === 'thud' || e === 'thump' || e === 'clack' || e === 'flare') this.stir(6);
    if (e === 'break' && !this.split){ this.split = true; this.shed('rim6y', 202.5, 27, -60, 100, 2.03); this.shed('scute2y', 162, 15, -40, 70, 3.6); }
    if (e === 'shatter') this.gone = Math.min(6, this.gone + 1);
    if (e === 'lid' && this.lids){ const i = this.lids === 2 ? 5 : 4; this.lids--; this.drop('rim' + i, i, -40 - 50 * (i - 4), 150, 5, 2.3); }
    if (e === 'door' && this.door){ this.door = false; this.drop('rim1', 1, 60, 90, -4, 3.3); }
    if (e === 'split' && !this.broken){ this.broken = true; this.halfT = 0; SCU.forEach((a, k) => this.shed(this.split && k === 2 ? 'scute2x' : this.split && k === 1 ? 'scute1x' : 'scute' + k, a, 14, dir(a)[0] * 70 + (Math.random() - .5) * 30, 90 + dir(a)[1] * 60, 3.5 + k * .001)); this.shed('hub', 0, 0, -20, 120, 3.9); this.shed('tag', -90, 14, 15, 60, 4.1); } }
  // a piece of the ball comes off it: from where it sits, or from its plate's frame
  shed(n, a, r, vx, vy, z){ const B = this.B, c = dir(a), w = at(B, c[0] * r, c[1] * r); this.loose.push({ n, x: w.x, y: w.y, r: B.r, vx, vy, vr: (Math.random() - .5) * 9, ox: c[0] * r, oy: c[1] * r, z, ...(n === 'hub' ? { rest: 8.5 } : n === 'tag' ? { rest: 5.5 } : lying(n, a)) }); }
  drop(n, i, vx, vy, vr, z){ const F = this.frames[i], c = dir(RIM[i]), w = at(F.J, c[0] * 26 - F.hx, c[1] * 26 - F.hy); this.loose.push({ n, x: w.x, y: w.y, r: F.J.r, vx, vy, vr, ox: c[0] * 26, oy: c[1] * 26, z, ...lying(n, RIM[i]) }); }
  solve(C, dt, emit){
    const out = [], T = this.time, S = this.hangs, p = (n, J, z, ox = 0, oy = 0) => { const m = MARK[n]; if (!m){ if (!this.bad){ this.bad = 1; console.error('no mark', n); } return; } out.push([n, J.x, J.y, J.r, m[0] + ox, m[1] - oy, 1, 1, z]); };
    const cu = C.curl, sh = () => (Math.random() - .5) * C.shake * 1.5, X = this.x, sq = C.squat, ho = clamp(C.head * (1 - cu * 1.4)), legs = clamp((ho - .3) / .5) * (1 - cu), tr = C.fear * Math.sin(T * 47) * .5;
    // ---- the ball: it stands on its legs, or it lies on its studs
    const lean = C.lean * D, br = Math.sin(T * 1.9) * C.breath * legs * (1 - sq) * .6; let lie = RAD; for (const [a, kind] of STUD){ const d = -(31 + STUDLEN[kind]) * Math.sin(a * D + this.roll + lean); if (d > lie) lie = d; } this.rest = lerp(this.rest, lie, Math.min(1, dt * 30));
    const B = this.B = { x: X + sh(), y: Math.max(this.rest, RAD + C.lift * legs * (1 - sq) + br) + C.hop + sh() * .4, r: this.roll + lean }, whole = !this.broken;
    // ---- its light: eight parts, and where the light is as it goes round
    this.run = (this.run + C.chase * dt) % 1; const lv = RIM.map(a => { const w = Math.max(0, Math.cos((a / 360 - this.run) * TAU)) ** 3; return clamp(Math.floor(C.glow + C.amp * w + (C.all + this.blaze) * 4 + (C.shake > .5 ? Math.random() * 1.4 : 0)), 0, 4); }); this.lit = lv;
    const frames = this.frames = [], vz = ease(clamp(Math.min(C.visor, 1 - cu * 1.2) * 1.2));
    if (whole){
      for (let k = 0; k < 8; k++) p('core' + k + '_' + lv[k], B, 1 + k * .001);
      // ---- the crown, out of its back when the lid is up
      BLADE.forEach(([a, ln, tip], i) => { if (i < this.gone) return; const o = ease(clamp(C.rise * 1.5 - i * .1)), r1 = lerp(17, tip, o), c = dir(a), L = C.count > .02 ? (i < C.count ? 4 : 1) : Math.min(4, Math.max(lv[5], o > .5 ? 2 : 0) + (o > .5 && (T * 3 + i * .37) % 1 < .5 ? 1 : 0)); p('blade' + i + '_' + L, joint(B, c[0] * (r1 - ln), c[1] * (r1 - ln), (a - 90) * D), 1.2 + i * .01); });
      // ---- the rim: five plates that stay, the lid of two at its back, the door in front
      for (const i of [0, 7, 6, 3, 2]){ frames[i] = { J: B, hx: 0, hy: 0 }; p(i === 6 && this.split ? 'rim6x' : 'rim' + i, B, 2 + i * .001); }
      const o4 = ease(clamp(C.open * 1.5 - .5)) * 58 * D + Math.max(0, C.open - 1) * .5, o5 = ease(clamp(C.open * 2.4)) * 16 * D + Math.max(0, C.open - 1) * .5, J4 = joint(B, 0, 30, -o4), J5 = joint(J4, -21.2, -8.8, -o5); frames[4] = { J: J4, hx: 0, hy: 30 }; frames[5] = { J: J5, hx: -21.2, hy: 21.2 };
      if (this.lids > 1) p('rim5', J5, 2.3, -21.2, 21.2); if (this.lids > 0) p('rim4', J4, 2.2, 0, 30);
      const dc = dir(-22.5 + vz * 41), J1 = { x: B.x + dc[0] * 2.6 * vz, y: B.y + dc[1] * 2.6 * vz, r: B.r + vz * 41 * D }; frames[1] = { J: J1, hx: 0, hy: 0 };
      if (vz > .02) p('den', B, 1.9); if (this.door) p('rim1', J1, 3.3);
    } else {   // ---- what is left of it: the half it keeps, and the half that fell away
      this.halfT += dt; const u = clamp(this.halfT / 1.4), th = (1 - (1 - u) ** 2 + (u >= 1 ? Math.sin((this.halfT - 1.4) * 6) * Math.exp(-(this.halfT - 1.4) * 2) * .07 : 0)) * Math.PI / 2, L = this.halfT < .5 ? 4 : this.halfT < 2 ? 3 : this.halfT < 3.6 ? 2 : 1;
      frames[0] = frames[2] = frames[3] = { J: B, hx: 0, hy: 0 }; p('halfF' + L, B, 2); const hb = { x: X - RAD * th, y: Math.max(RAD, -(31 + STUDLEN[2]) * Math.sin(262 * D + th)), r: th }; p('halfB' + L, hb, .5); frames[7] = { J: hb, hx: 0, hy: 0 }; this.halves = { u, L, f: this.world(B), b: this.world(hb), th };   // the half that fell away goes over its own stud
    }
    // ---- the bearer, out of its door: its head, and what is on it. What is written here is at the size it was first drawn; it is CS times that
    const K = { ...at(B, lerp(7, 25, ease(ho)), lerp(-9, -15, ease(ho)) - sq * 1), r: B.r - C.nod * D * ho }, ka = (x, y) => at(K, x * CS, y * CS), kj = (x, y, r = 0) => joint(K, x * CS, y * CS, r);
    if (ho > .04){
      p('trunk', kj(-5, .5), 2.85); p('shield', { ...K, x: K.x + tr }, 3);
      // its eyes: two stalks, and they need not look the same way
      const pk = lerp(-1, C.perk, clamp((ho - .35) / .4));
      [[20, 4.2, 2.9, '_far', lerp(C.ex, 1, C.odd), 1], [12.5, 6.2, 3.3, '', lerp(C.ex, -1, Math.max(C.odd, this.watch)), 0]].forEach(([sx, sy, z, suf, fw, i]) => {
        let a1 = (i ? -14 - 14 * fw : 2 - 11 * fw) * D, a2 = (i ? -8 - 8 * fw : -8 * fw) * D; if (pk > 0){ a1 *= 1 - pk * .6; a2 *= 1 - pk * .6; } else { a1 = lerp(a1, 80 * D, -pk); a2 = lerp(a2, 64 * D, -pk); }
        const b0 = ka(sx, sy), w = S.stalk[i].step(b0.x, b0.y, dt) * .5 + tr * .12 * (i ? 1 : -1), A = up(b0, K.r + a1 + w), b1 = at(A, 0, 8), Bq = up(b1, A.r + a2 + w * .6), e = at(Bq, 0, 8.5);
        p('stalkA' + suf, A, z); p('stalkB' + suf, Bq, z + .001); const en = C.eye < .15 ? 'eye0' : C.eye < .7 ? 'eye1' : C.eye > 1.3 ? 'eye3' : 'eye2'; p(en, up(e, 0), z + .002);
        if (en === 'eye2' || en === 'eye3') p('pupil', up({ x: e.x + clamp(fw, -1, 1) * 1.1, y: e.y + clamp(C.ey, -1, 1) - (en === 'eye2' ? 1 : 0) }, 0), z + .003); else if (en === 'eye1') p('pupil1', up({ x: e.x + clamp(fw, -1, 1) * 1.5, y: e.y - 1.5 }, 0), z + .003);
        if (!i) this.eyeAt = { ...this.world(e), k: C.eye }; });
      // its feelers, and its mouth
      for (let k = 0; k < 2; k++){ let q = ka(22 + k * 1.3, -.2 + k * .9), a = ((C.feel < 0 ? lerp(118, 228, -C.feel) : lerp(118, 160, C.feel)) + k * 10) * D + K.r; const bw = C.feel < 0 ? -C.feel : 0; for (let i = 0; i < 3; i++){ const w = S.feel[k * 3 + i].step(q.x, q.y, dt) * .5 + Math.sin(T * (2.1 + k * .4) + i * .9 + k) * .12 * (1 - C.fear) + tr * .1, ln = [11, 10, 9][i]; a += w + i * (-.22 - .1 * Math.max(0, C.feel) + bw * .5); let e = at(up(q, a), 0, -ln); if (e.y < 1.5 && q.y > 1.5){ const dy = 1.5 - q.y, dx = Math.sign(e.x - q.x || 1) * Math.sqrt(Math.max(0, ln * ln - dy * dy)); a = Math.atan2(dx, -dy); e = at(up(q, a), 0, -ln); } p('feel' + (i + 1), up(q, a), 2.95 + k * .12); q = e; } p('bead' + clamp(Math.round(C.glow * .6), 0, 2), up(q, 0), 2.96 + k * .12); }
      [[16.4, -3.4], [18.8, -3]].forEach(([x, y], i) => p('maxi', kj(x, y, .3 + Math.sin(T * (7 + i) + i * 2) * .35 * (1 - C.fear) * (.4 + C.jaw)), 3.02));
      // its great claw, and the small one on its far side
      const cl = C.claw, aa = (cl < 0 ? lerp(60, 30, -cl) : lerp(60, 128, cl)) * D + S.arm[0].step(K.x, K.y, dt) * .2 + tr * .05, pa = (cl < 0 ? lerp(-14, 150, -cl) : lerp(-14, 72, cl)) * D, sh0 = ka(13, -3), A = up(sh0, K.r + aa); if (sh0.y - 10.3 * CS * Math.cos(A.r) < 8) A.r = (Math.sin(A.r) < 0 ? -1 : 1) * Math.acos(clamp((sh0.y - 8) / (10.3 * CS), -1, 1));   // its elbow stays over the floor, and so does its hand
      const el = at(A, 0, -10.3 * CS), Pm = up(el, K.r + pa); over(Pm, HAND, 1.5);
      p('arm', A, 3.4); p('palm', Pm, 3.45); p('thumb', joint(Pm, 13.5 * CS, 6 * CS, -.12 + C.jaw * .8), 3.46); this.clawAt = this.world(at(Pm, 20 * CS, 0));
      const fid = (1 - C.fear) * (1 - Math.abs(cl)), fa = (48 + Math.sin(T * 1.3) * 22 * fid + (cl > 0 ? cl * 50 : cl * 60)) * D, s1 = ka(15.5, -4), A2 = up(s1, K.r + fa); if (s1.y - 7 * CS * Math.cos(A2.r) < 3) A2.r = (Math.sin(A2.r) < 0 ? -1 : 1) * Math.acos(clamp((s1.y - 3) / (7 * CS), -1, 1));
      const e2 = at(A2, 0, -7 * CS), P2 = up(e2, K.r + (-20 + Math.sin(T * 1.3 + .8) * 30 * fid + cl * 40) * D); over(P2, NIP);
      if (s1.y > 2){ p('arm_far', A2, 1.96); p('nip', P2, 1.97); p('nipthumb', joint(P2, 5.5 * CS, 2 * CS, (.3 + Math.max(0, Math.sin(T * 5.2)) * .5 * fid)), 1.965); }
      // ---- its four legs: a pair before, a pair behind
      if (legs > .02){ const g = C.gait, st = .62;
        const leg = ([hx, hy, fx0, bend], idx, far) => { const h = ka(hx + (far ? 3.6 : 0), hy + (far ? .6 : 0)), o = ((idx + (far ? 1 : 0)) % 2) * .5, q = (((this.phase + o) % 1) + 1) % 1, L = C.stride * st; let fx, fy = 0;
          if (q < st) fx = L / 2 - q / st * L; else { const w = (q - st) / (1 - st); fx = -L / 2 + ease(w) * L; fy = Math.sin(w * Math.PI) * 5; }
          const rx = X + fx0 + (far ? 6 : 0) + (bend > 0 ? sq * 5 : -sq * 6), foot = { x: lerp(h.x + 3, rx + fx * g, legs), y: lerp(h.y - 6, 1 + fy * g, legs) }, ank = { x: foot.x - bend * 2.6 * CS, y: foot.y + 12 * CS }, s = (bend < 0 ? '_b' : '') + (far ? '_far' : ''), z = far ? 1.93 + idx * .003 : 3.1 + idx * .01; let k = reach(h, ank, 11.8 * CS, 15.2 * CS, bend);
          if (k.mid.y < 7 && h.y > 7){ const r1 = (Math.sin(k.r1) < 0 ? -1 : 1) * Math.acos(clamp((h.y - 7) / (11.8 * CS), -1, 1)), mid = at(up(h, r1), 0, -11.8 * CS), r2 = Math.atan2(ank.x - mid.x, -(ank.y - mid.y)); k = { r1, r2, mid, end: at(up(mid, r2), 0, -15.2 * CS) }; }   // folded, its knee stays over the floor
          if (k.end.y < 9){ k.r2 = Math.atan2(k.end.x - k.mid.x, -(9 - k.mid.y)); k.end = { x: k.end.x, y: 9 }; }
          p('toe' + s, up(k.end, Math.atan2(foot.x - k.end.x, -(foot.y - k.end.y)) ), z); p('tibia' + s, up(k.mid, k.r2), z + .001); p('femur' + s, up(h, k.r1), z + .002); p('coxa' + (far ? '_far' : ''), up(h, 0), z + .003); };
        LEG.forEach((l, i) => leg(l, i, true)); LEG.forEach((l, i) => leg(l, i, false)); }
    } else this.eyeAt = { ...this.world(at(B, 30, -10)), k: 0 };
    if (whole){
      // ---- the near side of it
      SCU.forEach((a, k) => p(this.split && k === 2 ? 'scute2x' : this.split && k === 1 ? 'scute1x' : 'scute' + k, B, 3.5 + k * .001));
      const pk = joint(B, -13, 8); p('pick', { ...pk, r: pk.r - 1.1 + S.pick[0].step(pk.x, pk.y, dt) * .25 }, 3.8);
      p('hub', B, 3.9); p('lens' + clamp(Math.round(C.glow + Math.max(0, Math.sin(T * 4.2)) ** 4 * 1.5 + C.all * 4), 0, 4), up(B, 0), 3.95);
    }
    // studs, each on its plate
    for (const [a, kind, i] of STUD){ const F = frames[i]; if (!F || (i === 1 && !this.door) || (i === 4 && this.lids < 1) || (i === 5 && this.lids < 2) || (i === 6 && this.split && a < 220)) continue; const c = dir(a), w = at(F.J, c[0] * 31 - F.hx, c[1] * 31 - F.hy); p('stud' + kind + '_' + (whole ? lv[i] : 1), up(w, F.J.r + (a - 90) * D), i === 1 ? 3.31 : 2.05); }
    // ---- the bar on its boss: the crook and the lamp before it, the rope behind. And its ring, and its check
    { const Y = whole ? up(B, this.barA) : this.barLoose || (this.barLoose = { x: B.x, y: B.y, r: this.barA, vy: 60, vr: 2 });
      if (!whole && !Y.still){ Y.vy -= 520 * dt; Y.y += Y.vy * dt; Y.r += Y.vr * dt; const lvl = Math.round(Y.r / TAU) * TAU, need = 3.5 + Math.abs(Math.sin(Y.r)) * 35;   // an end of it is down first, and the rest of it comes down after
        if (Y.y < need){ if (!Y.hit || Y.vy < -90) emit('clatter', Y); Y.hit = 1; Y.y = need; Y.vy = Y.vy < -90 ? -Y.vy * .22 : 0; Y.vr = 0; Y.r = lerp(Y.r, lvl, Math.min(1, dt * 10)); if (Math.abs(Y.r - lvl) < .03){ Y.r = lvl; Y.y = 3.5; Y.still = true; } } }
      const bz = whole ? 3.7 : 2.98; p('bar', joint(Y, 6, 0), bz); p('bar', joint(Y, -6, 0, Math.PI), bz); p('crook', joint(Y, 33, 0), bz + .002); this.Y = Y; }   // fallen, it lies behind its legs and its claw
    { const Y = this.Y, ck = joint(Y, 33, 0), tip = at(ck, 28.4, 19), a1 = S.lamp[0].step(tip.x, tip.y, dt), q1 = up(tip, a1); let lq = at(q1, 0, -3), a2 = S.lamp[1].step(lq.x, lq.y, dt, a1 * .5); if (lq.y < 14.5){ lq = { x: lq.x, y: 14.5 }; a2 = 0; }
      p('lchain', q1, 4.28); p('lantern' + (C.lamp > .5 ? 1 : 0), up(lq, a2), 4.3); this.lampAt = { ...this.world(at(up(lq, a2), 0, -8)), k: C.lamp };
      const hubW = whole ? { x: B.x, y: B.y - 6 } : { x: Y.x - 2, y: Y.y }, ra = S.ring[0].step(hubW.x, hubW.y, dt), rq = up(hubW, ra); if (whole){ p('ring', rq, 4); let q = at(rq, 0, -5), a = ra; for (let i = 0; i < 3; i++){ a = S.tag[i].step(q.x, q.y, dt, a * .4); p(i < 2 ? 'link' : 'tag', up(q, a), 4.1 + i * .01); q = at(up(q, a), 0, -3.6); } }
      const N0 = 13, SEG = 6.6, e0 = at(Y, -34, 0); if (!this.rope) this.rope = Array.from({ length: N0 }, (_, i) => ({ x: e0.x - i * 3, y: Math.max(2, e0.y - i * SEG), ox: e0.x - i * 3, oy: Math.max(2, e0.y - i * SEG) }));
      const P = this.rope; P[0].x = e0.x; P[0].y = Math.max(2, e0.y); const lim = 700 * dt;
      for (let i = 1; i < N0; i++){ const n = P[i], on = n.y <= 2.1, vx = clamp((n.x - n.ox) * (on ? .86 : .985), -lim, lim), vy = clamp((n.y - n.oy) * .985, -lim, lim); n.ox = n.x; n.oy = n.y; n.x += vx; n.y += vy - 520 * dt * dt; }
      for (let it = 0; it < 4; it++){ for (let i = 1; i < N0; i++){ const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - SEG) / d; if (i === 1){ b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } } for (let i = 1; i < N0; i++) if (P[i].y < 2) P[i].y = 2; }
      for (let i = 0; i < N0 - 1; i++){ const a = P[i], b = P[i + 1], r = Math.atan2(b.x - a.x, -(b.y - a.y)), lp = i === 5 || i === 9; p(lp ? 'loop' : 'rope', { x: a.x, y: lp ? Math.max(a.y, 5 * Math.abs(Math.sin(r)) + Math.max(0, 9.5 * Math.cos(r))) : a.y, r }, 4.2 + i * .001); } const a = P[N0 - 2], b = P[N0 - 1], fr = Math.atan2(b.x - a.x, -(b.y - a.y)); p('fray', { x: b.x, y: Math.max(b.y, 3 * Math.abs(Math.sin(fr)) + Math.max(0, 6 * Math.cos(fr))), r: fr }, 4.22); }
    // ---- what has come off it, and lies where it fell
    for (const b of this.loose){ if (!b.still && !b.down){ b.vy -= 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; if (b.y < b.rest){ b.y = b.rest; if (Math.abs(b.vy) > 70){ b.vy *= -.32; b.vx *= .55; b.vr *= .5; emit('clatter', b); } else if (b.flat){ b.down = b.flat.map(([t, h]) => [t + Math.round((b.r - t) / TAU) * TAU, h]).sort((p, q) => Math.abs(p[0] - b.r) - Math.abs(q[0] - b.r))[0]; } else { b.still = true; b.vr = 0; } } }
      if (b.down && !b.still){ const u = Math.min(1, dt * 11); b.r = lerp(b.r, b.down[0], u); b.y = b.rest = lerp(b.rest, b.down[1], u); b.x += b.vx * dt; b.vx *= .9; if (Math.abs(b.r - b.down[0]) < .03){ b.r = b.down[0]; b.y = b.down[1]; b.still = true; } }
      const m = MARK[b.n]; if (m) out.push([b.n, b.x, b.y, b.r, m[0] + b.ox, m[1] - b.oy, b.flip ? -1 : 1, 1, b.z]); }
    // ---- glints on it, and its needles
    if (whole && Math.random() < dt * (3 + C.glow * 3)){ const a = Math.random() * 360, c = dir(a); this.glints.push({ x: c[0] * 31, y: c[1] * 31, t: 0, n: Math.random() < .4 ? 'glint0' : 'glint1' }); }
    for (const g of this.glints){ g.t += dt; const w = at(B, g.x, g.y); if (g.t < .16 && whole) out.push([g.n, w.x, w.y, 0, MARK[g.n][0], MARK[g.n][1], 1, 1, 4.5]); } this.glints = this.glints.filter(g => g.t < .16);
    if (C.spike > .02 && whole){ const sp = (a, r0, z) => { const c = dir(a), r = r0 + C.spike * 27, w = at(B, c[0] * r, c[1] * r), tipY = at(B, c[0] * (r + 30), c[1] * (r + 30)).y; if (tipY > 3) p('spine' + (C.spike > .8 ? 4 : 3), up(w, B.r + (a - 90) * D), z); }; for (const [a, , i] of STUD) if (frames[i] && i !== 4 && i !== 5) sp(a, 2, 1.5); BLADE.forEach(([a, , tip], i) => { if (i >= this.gone) sp(a + (i % 2 ? 4 : -4), tip - 26, 1.19); }); }
    this.reach = C.spike > .3 && whole ? RAD + 2 + C.spike * 27 : 0; this.coreAt = { ...this.world(B), k: C.glow }; this.crownAt = this.world(at(B, -30, 24));
    out.sort((a, b) => a[8] - b[8]); this.parts = out;
  }
}
