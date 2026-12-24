// The Roped on their bridge, for the page that shows them (page.py): the moves, and the weights on the rope. Not the
// fight: src/side/roped.js will be that. x is 0 at the middle of the span; its ends are at -EDGE and EDGE.
import { clamp, lerp } from '../../src/side/rig.js';
import { Climber, Line } from '../../src/side/roped-rig.js';
export const EDGE = 128, MOVES = {
  stand: { name: 'Stopped on the bridge', dur: 5, loop: true }, walk: { name: 'They come along', dur: 5, loop: true }, axe: { name: 'The axe', dur: 2.2 }, shove: { name: 'The shove', dur: 2.2 }, struck: { name: 'Struck: the ice comes off', dur: 3.4 },
  over: { name: 'One over, and hauled back', dur: 8.4 }, taut: { name: 'The rope, drawn taut', dur: 5.4 }, gust: { name: 'The gust down the pass', dur: 5.4 }, all: { name: 'Two over, and the third goes', dur: 9 } };
const LEN = 88, G = 420, up = x => Math.abs(x) <= EDGE ? 0 : null;
export class Roped {
  constructor(){ this.C = [0, 1, 2].map(k => new Climber(k)); this.move = 'stand'; this.wind = 0; this.gust = 0; this.cam = { x: 0, y: 0 }; this.play('stand'); }
  put(...xs){ this.L = [new Line(LEN), new Line(LEN)]; this.pin = null; this.C.forEach((c, k) => { const [x, f] = xs[k]; c.turn(f); c.X = x; c.y = 0; c.vx = 0; c.hang = 0; c.end = null; c.state = 'up'; c.gather = 0; c.line = c.hold = null; c.pull = 0; c.free = false; c.off = []; c.shake = 0; c.slide = 0; c.play('stand'); c.want = null; c.ice = c.ice.map(() => 1); for (const h of [...c.hem, ...c.scarf, ...c.swings, ...c.legs, ...c.cic]) h.px = null; }); }
  play(m){ this.move = m; this.t = 0; this.done = false; this.goal = { x: 0, y: 0 }; this.gust = .06; const [A, B, Z] = this.C, q = this.q = [], at = (t, f) => q.push([t, f]), hit = (c, d) => { c.play('hit'); const s = c.crack(d * c.face); this.emit('chips', { ...c.out(s || c.hipJ), d }); };
    if (m === 'stand') this.put([80, 1], [8, 1], [-66, 1]);
    if (m === 'walk'){ this.put([26, 1], [-46, 1], [-120, 1]); A.vx = B.vx = Z.vx = 27; at(4.2, () => { for (const c of this.C) c.vx = 0; }); }
    if (m === 'axe'){ this.put([48, 1], [-26, 1], [-100, 1]); at(.25, () => A.play('chop')); at(.95, () => this.emit('bite', A.out(A.point))); }
    if (m === 'shove'){ this.put([-54, 1], [16, 1], [-108, 1]); at(.25, () => B.play('shove')); at(.8, () => { B.vx = 110; }); at(.98, () => { B.vx = 0; this.emit('shove', { x: B.X + 46, y: 30 }); }); }
    if (m === 'struck'){ this.put([80, 1], [8, 1], [-66, 1]); at(.3, () => hit(A, -1)); at(.75, () => hit(A, -1)); at(1.15, () => hit(B, -1)); at(1.5, () => hit(Z, 1)); at(1.8, () => hit(Z, 1)); at(2.1, () => hit(Z, 1)); at(2.5, () => hit(B, -1)); }
    if (m === 'over'){ this.put([100, 1], [28, 1], [-46, 1]); at(.3, () => { hit(A, 1); }); at(.55, () => A.play('reel')); at(1.0, () => this.off(A, 1)); }
    if (m === 'taut'){ this.put([34, 1], [0, 1], [-34, 1]); at(.1, () => { A.vx = 80; Z.turn(-1); Z.vx = 80; }); at(.95, () => { A.vx = 0; Z.vx = 0; A.turn(-1); Z.turn(1); A.play('low'); B.play('low'); Z.play('low'); }); at(1.5, () => { this.stretch = true; this.emit('twang', 0); }); at(4.6, () => { this.stretch = false; for (const c of this.C){ c.play('stand'); c.line = c.hold = null; } }); }
    if (m === 'gust'){ this.put([80, 1], [8, 1], [-66, 1]); at(.3, () => { this.flat = 1; }); at(1.5, () => { this.gust = 1; for (const c of this.C) c.play('brace'); this.emit('gust', 0); }); at(4.1, () => { this.gust = .06; this.flat = 0; }); at(4.5, () => { for (const c of this.C) c.play('stand'); }); } else this.flat = 0;
    if (m === 'all'){ this.put([100, 1], [28, 1], [-46, 1]); at(.2, () => A.play('reel')); at(.6, () => this.off(A, 1)); at(2.7, () => { hit(B, 1); }); at(2.95, () => B.play('reel')); at(3.35, () => this.off(B, 1)); }
    this.stretch = false; this.last = null; this.bit = 0; this.PL = null; }
  emit(){}
  off(c, side){ c.state = 'fall'; c.side = side; const r = c.out(c.ring); c.pos = { ...r }; c.v = { x: side * 62, y: 46 }; c.free = true; c.line = null; c.play('hung'); c.vx = 0; c.gather = -34; c.ang = 0; c.av = 0; }
  // what holds him: the next on the rope who is still up; or, between, one who hangs above him; or the stake at the edge
  holder(k){ if (this.pin === k) return { pin: true }; const o = this.C; if (k === 0) return { c: o[1], l: 0 }; if (k === 1) return o[2].state === 'up' || this.pin === 2 ? { c: o[2], l: 1 } : { c: o[0], l: 0 }; return { c: o[1], l: 1 }; }
  step(dt, emit = () => {}){ this.emit = emit; this.t += dt; for (const e of this.q) if (e && this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } this.wind = lerp(this.wind, this.gust, Math.min(1, dt * (this.gust > this.wind ? 5 : 2.4))); if (this.t >= MOVES[this.move].dur) this.done = true;
    const edge = s => ({ x: s * (EDGE + 2), y: 2 }), via = [null, null];
    for (const k of [2, 1, 0]){ const c = this.C[k]; if (c.state === 'up') continue; const h = this.holder(k), P = h.pin ? { x: c.side * (EDGE - 7), y: 9 } : h.c.out(h.c.ring), over = h.pin || h.c.state === 'up', E = over ? edge(c.side) : P, len = h.pin ? 30 : this.L[h.l].len, L = Math.max(5, len - (over ? Math.hypot(P.x - E.x, P.y - E.y) : 0) - c.gather); if (over && !h.pin) via[h.l] = E;
      if (c.state === 'fall'){ c.v.y -= G * dt; c.pos.x += c.v.x * dt; c.pos.y += c.v.y * dt; c.hang = Math.min(1, c.hang + dt * 5); const d = Math.hypot(c.pos.x - E.x, c.pos.y - E.y); if (c.v.y < 0 && d >= L && c.pos.y < E.y){ c.state = 'hang'; c.ang = Math.atan2(c.pos.x - E.x, E.y - c.pos.y); c.av = clamp(c.v.x / L, -2.4, 2.4); c.hung = 0; c.bob = 9; this.jerk(k, h); } if (via[h ? h.l : 0] && d < L * .97) via[h.l] = null; }
      if (c.state === 'hang'){ if (this.pin !== null && !h.pin) c.gather = lerp(c.gather, 8, dt * 1.6); c.hung += dt; c.av += (-G / Math.max(20, L) * Math.sin(c.ang - c.side * .1) - c.av * 1.5 + this.wind * 2) * dt; c.ang += c.av * dt; c.bob *= Math.exp(-dt * 5); const l = L + c.bob * Math.cos(c.hung * 22); c.pos = { x: E.x + Math.sin(c.ang) * l, y: E.y - Math.cos(c.ang) * l }; c.hang = Math.min(1, c.hang + dt * 5);
        if (over && !h.pin && this.haul(k, h, dt) && L < 9){ c.state = 'up'; c.play('mantle'); c.turn(-c.side); c.X = c.side * (EDGE - 17); c.free = false; c.rising = 1; this.emit('scrape', { x: c.X, n: 8 }); } }
      if (c.state !== 'up'){ if (c.face === c.side && c.hang > .5) c.turn(-c.side); c.end = { x: c.pos.x * c.face, y: c.pos.y }; c.swing = c.ang * c.face * .8; } }
    for (const c of this.C){ if (c.rising){ c.hang = Math.max(0, c.hang - dt * 2.4); if (c.t > 1.5){ c.rising = 0; this.rest(); } }
      if (c.slide){ c.X += c.slide * dt; c.slide *= Math.exp(-dt * 5); if (Math.abs(c.slide) < 4) c.slide = 0; else if (Math.random() < .5) this.emit('scrape', { x: c.X + Math.sign(c.slide) * 8, n: 1 }); }
      c.wind = this.wind * c.face; c.step(dt, (e, o) => this.emit(e, c.out(o))); }
    this.drag(dt);
    if (this.stretch){ const K = this.C; K[0].hold = { x: K[0].x + 19, y: 12 }; K[2].hold = { x: K[2].x + 19, y: 12 }; K[0].pull = K[2].pull = .5 + .3 * Math.sin(this.t * 9); }
    for (const l of [0, 1]){ const a = this.C[l], b = this.C[l + 1], end = c => !this.stretch ? c.out(c.ring) : c.hold ? c.out(c.hold) : { x: c.X, y: 12 }; if (this.stretch && this.t > 1.75) via[l] = { x: (end(a).x + end(b).x) / 2, y: 12 }; this.L[l].step(end(a), end(b), dt, up, this.wind, via[l]); if (this.stretch) this.L[l].len = lerp(this.L[l].len, Math.abs(end(a).x - end(b).x) + .5, dt * 9); }
    if (this.pin !== null){ const c = this.C[this.pin]; (this.PL = this.PL || new Line(30, 4)).step(c.out(c.ring), { x: c.side * (EDGE - 7), y: 9 }, dt, () => null, 0, { x: c.side * (EDGE + 2), y: 4 }); } else this.PL = null;
    this.cam.x = lerp(this.cam.x, this.goal.x, Math.min(1, dt * 2.5)); this.cam.y = lerp(this.cam.y, this.goal.y, Math.min(1, dt * 1.6)); }
  up(){ return this.C.filter(c => c.state === 'up'); }
  // a weight comes on the rope: those still up are pulled toward the edge, and dig in
  jerk(k, h){ const c = this.C[k]; this.emit('jerk', c.pos); if (h.pin) return; const H = this.up(), n = 3 - H.length; H.forEach((o, i) => { o.side = c.side; o.turn(c.side); o.slide = c.side * (n > 1 ? 120 : 95 - i * 20); o.play('dig'); o.t = 0; }); if (n > 1 && H.length){ this.going = .25; this.last = H[0]; } }
  haul(k, h, dt){ if (this.up().length < 2) return false; const c = this.C[k]; if (c.hung < 1.1) return false; const w = (c.hung * 1.15) % 1, pull = w < .55 ? Math.sin(w / .55 * Math.PI) : 0; c.gather += pull * 78 * dt; this.up().forEach(o => { const first = o === h.c, to = first ? { x: c.side * (EDGE + 2), y: 2 } : h.c.out(h.c.ring); o.line = { x: to.x * o.face, y: to.y }; o.pull = lerp(o.pull, pull, dt * 14); if (first) o.grip += pull * dt * 1.6; else o.grip += pull * dt * .6; }); return true; }
  // the third, alone: he drives the stake in, it scores the planks, and he goes
  drag(dt){ const c = this.last; if (this.move !== 'all' || !c || c.state !== 'up') return; this.going -= dt; if (this.going > 0) return; if (c.pose !== 'stab'){ c.play('stab'); c.line = null; this.speed = 0; } if (c.t < .34) return; if (!this.bit){ this.bit = 1; this.emit('bite', c.out(c.point)); } const e = c.side * (EDGE - 4); this.speed = lerp(this.speed, c.t < 1.2 ? 34 : 92, dt * 3); c.X += c.side * this.speed * dt; if (c.point) this.emit('score', c.out(c.point));
    if ((e - c.X) * c.side <= 0){ this.off(c, c.side); c.v = { x: c.side * 40, y: 20 }; this.pin = this.C.indexOf(c); this.last = null; this.bit = 0; this.goal = { x: c.side * 70, y: -146 }; } }
  rest(){ for (const c of this.C){ c.line = null; c.pull = 0; c.gather = 0; c.play('stand'); } this.C.forEach((c, k) => { c.turn(1); }); this.L = [new Line(LEN), new Line(LEN)]; }
  get parts(){ const o = []; for (const l of this.L) o.push(...l.parts); if (this.PL) o.push(...this.PL.parts); for (const k of [2, 1, 0]) o.push(...this.C[k].world()); return o; }
}
