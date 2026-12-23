// One of the Precentor's four, put together and moved (pieces: tools/precentor-parts.py, 'ac_' in cloth and 'st_' in
// stone; strings: rig.js). He has no moves of his own: whoever keeps him (precentor.js) says how far his hammer is up
// (`lift`), whether it has come down (`down`), how far he is on his knees (`knee`), and walks him. He eases between them.
import { D, clamp, lerp, at, joint, reach, Hang } from './rig.js';
// where his upper hand is and which way the hammer points (degrees from upright, forward): on his shoulder, over his
// head, on the floor before him, dropped; and the four moments of one lift that are left in stone
const HOLD = { carry: [7, 19, -38], up: [3, 41, -34], down: [17, 13, 98], knee: [13, 8, 88] };
export const STILL = [[13, 14, 62], [13, 21, 30], [9, 31, 9], [4, 40, -9]];
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export class Acolyte {
  constructor(n = 0){ this.n = n; this.x = 0; this.time = n * 1.7; this.phase = n * .25; this.lift = 0; this.down = 0; this.knee = 0; this.still = 0; this.stone = false; this.go = 0; this.shake = 0; this.parts = []; this.H = [0, 0, 0]; this.q = null;
    const h = (k, damp) => new Hang({ k, damp, drag: .012 }); this.sk = [h(60, 5), h(74, 5), h(66, 5), h(52, 4)]; this.hang = [h(90, 3), h(70, 3), h(120, 2)]; }
  // the top of the hammer's head, over his feet: what can be stood on once he is stone
  static top(k){ const [x, y, r] = STILL[k], a = -r * D, L = 27; return { x: x - Math.sin(a) * L, y: y + Math.cos(a) * L + 7 + 3 * Math.abs(Math.sin(a)) }; }
  step(dt, vx = 0){ this.time += dt; this.x += vx * dt; this.go = lerp(this.go, vx ? 1 : 0, Math.min(1, dt * 9)); this.phase += Math.abs(vx) * dt / 22; this.solve(dt); }
  solve(dt){
    const out = [], p = (n, J, ax, ay, z, sx = 1, sy = 1) => out.push([(this.stone ? 'st_' : 'ac_') + n, J.x, J.y, J.r, ax, ay, sx, sy, z]), T = this.stone ? 0 : this.time, st = this.stone;
    const g = this.go, ph = this.phase * Math.PI * 2, L = clamp(this.lift), S = clamp(this.down), K = clamp(this.knee), q = clamp(this.still), br = st ? 0 : Math.sin(T * 2.1) * .5, sh = (Math.random() - .5) * this.shake;
    let h = mix(HOLD.carry, HOLD.up, L * L * (3 - 2 * L)); h = mix(h, HOLD.down, S); h = mix(h, HOLD.knee, K); h = mix(h, STILL[this.n], q);
    const lean = lerp(lerp(lerp(3 + g * 3, -7, L), 24, S), 30, K) * (1 - q) + q * [16, 8, 0, -6][this.n], low = S * 4 + K * 11 + (1 - q) * L * -1.5;
    const hip = { x: this.x + sh, y: 17 - low + g * Math.abs(Math.sin(ph)) * 1.4, r: -lean * .35 * D }, ch = joint(hip, 0, 12, -lean * .5 * D), nk = joint(ch, 1, 7 + br * .4);
    // feet, under the skirt
    for (const [o, x, z] of [[.5, 5, 1], [0, -4, 1.5]]){ const w = (((this.phase + o) % 1) + 1) % 1, a = w < .6 ? 6 - w / .6 * 12 : -6 + (w - .6) / .4 * 12, up = w < .6 ? 0 : Math.sin((w - .6) / .4 * Math.PI) * 3; p('shoe', { x: this.x + lerp(x + S * (o ? 3 : -3), a, g), y: lerp(0, up, g) + 5, r: 0 }, 5, 5, z); }
    const sk = (i, x, k, w, z, len = 1) => { const J = joint(hip, x, 1), a = st ? this.sk[i].a : this.sk[i].step(J.x, J.y, dt, g * Math.sin(ph + i) * .12 - S * .12); p('skirt' + k, { ...J, r: a }, w / 2, 0, z, 1, clamp((J.y - .5) / 16, .3, 1) * len); };
    sk(0, 5, 0, 10, 1.1); sk(1, -6, 2, 10, 1.6); sk(2, 0, 1, 12, 1.7); { const J = joint(hip, 4, 2), a = st ? this.sk[3].a : this.sk[3].step(J.x, J.y, dt, .05 + g * Math.sin(ph) * .1); p('front', { ...J, r: a }, 4, 0, 1.8, 1, clamp((J.y - .5) / 22, .3, 1)); }
    // the hammer: held by the upper hand and, below it, the lower
    const G = { x: this.x + h[0] + sh, y: h[1] - low * .4 * (1 - q) + br * .4 + g * Math.sin(ph * 2) * .7, r: -h[2] * D }, far = at(G, 0, -11), arm = (sx, sy, to, b, z, zh) => { const A = joint(ch, sx, sy), k = reach(A, to, 9, 10, b); p('uparm', { ...A, r: k.r1 }, 5, 4, z); p('sleeve', { ...k.mid, r: k.r2 }, 6, 2, z + .02); p('hand', { ...k.end, r: G.r }, 3.5, 3.5, zh); };
    arm(5, 3, G, G.y > 30 ? -1 : 1, 1.2, 1.3);
    p('robe', joint(hip, 0, -1), 9.5, 20, 2); p('girdle', joint(hip, 0, 2), 9, 2.5, 2.1); { const J = joint(hip, 6, 1), a = st ? this.hang[0].a : this.hang[0].step(J.x, J.y, dt); p('cord', { ...J, r: a }, 2, 0, 2.12, 1, clamp(J.y / 16, .4, 1)); const C = joint(hip, -7, 1); p('count', { ...C, r: st ? this.hang[2].a : this.hang[2].step(C.x, C.y, dt) }, 3, 0, 2.13); }
    { const J = joint(nk, -7, 6), a = st ? this.hang[1].a : this.hang[1].step(J.x, J.y, dt, -.15); p('tail', { ...J, r: a - .2 }, 5, 1, 2.2); }
    const hd = { ...nk, r: (-lean * .4 + g * Math.sin(ph * 2) * 2 + (S - L * .6 - K * .3) * -10) * D }; p('cape', joint(ch, 0, 9), 12, 1, 2.3); p('jaw', joint(hd, 5, 3), 3, 3, 2.35); p('hood', joint(hd, 0, 1), 9, 18, 2.4);
    this.eye = st ? null : { ...at(hd, 7.5, 7), glow: .3 + L * .7 };
    const behind = (h[2] < -14 && !S) ? 1.15 : 4; p('haft', joint(G, 0, 0), 2.5, 28, behind); this.head = joint(G, 0, 28); p('mace', this.head, 10.5, 7.5, behind + .01);
    arm(-3, 3, far, L > .4 || q && this.n > 1 ? -1 : 1, 4.1, 4.3);
    out.sort((a, b) => a[8] - b[8]); this.parts = out;
  }
}
