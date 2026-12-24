// The Lookout at the masthead, for the page that shows him (page.py): his moves, and what there is to look at. Not the
// fight: src/side/lookout.js will be that. x is 0 at his spindle; a mast stands at each side with a chain on it.
import { clamp, lerp, Hang } from '../../src/side/rig.js';
import { LookoutRig, POSES } from '../../src/side/lookout-rig.js';
export const MAST = 148, MOVES = { stand: POSES.stand, hunt: { name: POSES.hunt.name, dur: 4.6 }, point: { name: POSES.point.name, dur: 3.2 }, chain: { name: 'A chain is struck, and he turns to it', dur: 4.6 }, clang: { name: POSES.clang.name, dur: 2.4 }, struck: { name: POSES.struck.name, dur: 3 }, live: { name: POSES.live.name, dur: 4.6 }, twin: { name: POSES.twin.name, dur: 3.4 }, fall: POSES.fall };
export class Lookout {
  constructor(){ this.r = new LookoutRig(); this.chains = [-1, 1].map(s => ({ x: s * MAST, seg: Array.from({ length: 7 }, (_, i) => new Hang({ k: 26 + i, damp: .55, drag: 0 })) })); this.hero = { x: 96, y: 0, f: -1 }; this.play('stand'); }
  play(m){ const r = this.r, q = this.q = [], at = (t, f) => q.push([t, f]), H = this.hero; this.move = m; this.t = 0; this.done = false; this.on = 'hero'; H.v = 0; const face = f => { r.face = f; r.goal = f > 0 ? 0 : Math.PI; r.spun = 0; for (const k in r.T){ r.T[k].th = r.goal; r.T[k].v = 0; } }; r.wind = .15;
    if (m === 'stand'){ face(1); H.x = 112; r.play('stand'); }
    if (m === 'hunt'){ face(1); H.x = 70; r.play('stand'); at(.2, () => { H.v = -190; }); at(.75, () => { r.turn(-1); r.play('hunt'); }); at(1.12, () => { H.v = 0; }); at(2.4, () => { H.v = 190; }); at(2.85, () => { r.turn(1); r.play('hunt'); }); at(3.3, () => { H.v = 0; }); }
    if (m === 'point'){ face(1); H.x = 96; r.play('stand'); at(.3, () => r.play('point')); at(1.3, () => { H.v = 150; }); at(1.6, () => { H.v = 0; }); this.fix = 96; at(2.95, () => r.play('stand')); }
    if (m === 'chain'){ face(1); H.x = 60; r.play('stand'); at(.2, () => { H.v = -190; }); at(.55, () => { r.turn(-1); r.play('hunt'); }); at(1.08, () => { H.v = 0; this.kick(0); this.emit('ring', { x: -MAST, y: 30 }); this.on = 'chain'; }); at(1.5, () => { H.v = 160; }); at(1.9, () => r.play('point')); at(2.3, () => { H.v = 0; }); at(4.4, () => r.play('stand')); }
    if (m === 'clang'){ face(1); H.x = 40; r.play('point'); r.t = .5; at(.35, () => r.play('clang')); at(2.1, () => r.play('stand')); }
    if (m === 'struck'){ face(-1); H.x = 40; r.play('stand'); at(.3, () => { r.turn(1); r.play('hunt'); }); at(.62, () => r.play('struck')); at(1.2, () => r.play('struck')); at(2.3, () => r.play('stand')); }
    if (m === 'live'){ face(1); H.x = 104; r.play('live'); r.wind = .3; }
    if (m === 'twin'){ face(1); H.x = 92; r.play('twin'); r.wind = .3; this.fix = 92; at(1.0, () => { H.v = -20; }); at(3.1, () => r.play('stand')); }
    if (m === 'fall'){ face(1); H.x = 132; r.play('fall'); at(2, () => { r.wind = .1; }); } if (m !== 'point' && m !== 'twin') this.fix = null; }
  emit(){}
  kick(i){ this.chains[i].seg.forEach((s, k) => { s.v += 3.4 + k * .5; }); this.swung = 1; }
  end(c){ return c.end || { x: c.x, y: 20 }; }
  step(dt, emit = () => {}){ this.emit = emit; this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero; H.x += H.v * dt; if (H.v) H.f = Math.sign(H.v); else H.f = Math.sign(r.x - H.x) || 1;
    for (const c of this.chains){ let q = { x: c.x, y: 96 }, a0 = 0; c.links = []; c.seg.forEach((s, i) => { const a = s.step(c.x, 0, dt, -r.wind * .25); a0 = lerp(a0, a, .6); for (let k = 0; k < 3; k++){ c.links.push([q.x, q.y, a0]); q = { x: q.x + Math.sin(a0) * 3.6, y: q.y - Math.cos(a0) * 3.6 }; } }); c.end = q; }
    const on = this.on === 'chain' ? this.end(this.chains[0]) : { x: this.fix ?? H.x, y: 20 }; r.look = { x: lerp(r.look.x, on.x, Math.min(1, dt * 14)), y: lerp(r.look.y, on.y, Math.min(1, dt * 14)) };
    r.step(dt, (e, o) => this.emit(e, o, this)); if (this.t >= MOVES[this.move].dur && this.move !== 'fall') this.done = true; if (this.move === 'fall' && this.t > 10) this.done = true; }
  get parts(){ return this.r.parts; }
}
