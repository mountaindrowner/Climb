// The Topiary in its garden, for the page that shows it (page.py): its moves, and what there is for them to be about. Not
// the fight: src/side/topiary.js will be that. x is 0 in the middle of the floor; a clipped yew stands at one side.
import { clamp, lerp } from '../../src/side/rig.js';
import { TopiaryRig, POSES } from '../../src/side/topiary-rig.js';
const P = POSES;
export const MOVES = { rest: P.rest, sizes: { name: 'The four sizes', dur: 9.4 }, walk: P.walk, bite: { name: P.bite.name, dur: 2.6 }, paw: { name: P.paw.name, dur: 2.7 }, eat: { name: P.eat.name, dur: 4.2 }, cut: { name: 'Cut, and cut, and cut: down to the wire', dur: 4.6 }, dart: { name: P.dart.name, dur: 5 }, struck: { name: P.struck.name, dur: 2.6 }, bend: { name: P.bend.name, dur: 5 }, fall: { name: P.fall.name, dur: 11 } };
export class Topiary {
  constructor(){ this.hero = { x: 100, y: 0, f: -1, v: 0 }; this.play('rest'); }
  start(n, x, m, o = {}){ const r = this.r = new TopiaryRig(n); r.x = x; Object.assign(r, o); if (o.face) r.c = o.face; r.play(m); r.mix = 1; return r; }
  play(m){ const q = this.q = [], at = (t, f) => q.push([t, f]), H = this.hero; this.move = m; this.t = 0; this.done = false; this.yew = null; Object.assign(H, { v: 0, y: 0, vy: 0, sw: 0 }); const hit = d => { H.sw = .22; const r = this.r; if (r.size){ r.cut(d); r.play('cut'); } else r.play('struck'); };
    if (m === 'rest'){ this.start(1, -20, 'rest'); H.x = 140; }
    if (m === 'sizes'){ this.start(0, -14, 'stand'); H.x = 160; [1, 3.4, 5.8].forEach(t => at(t, () => this.r.play('swell'))); [2.9, 5.3, 7.7].forEach(t => at(t, () => this.r.play('stand'))); }
    if (m === 'walk'){ this.start(3, -78, 'walk'); H.x = 150; }
    if (m === 'bite'){ this.start(3, -60, 'stand'); H.x = 82; at(.4, () => this.r.play('bite')); at(1.02, () => { H.v = 220; H.vy = 150; }); at(1.35, () => { H.v = 0; }); at(2.3, () => this.r.play('stand')); }
    if (m === 'paw'){ this.start(3, -60, 'stand'); H.x = 62; at(.4, () => this.r.play('paw')); at(1.05, () => { H.v = 240; H.vy = 170; }); at(1.45, () => { H.v = 0; }); at(2.4, () => this.r.play('stand')); }
    if (m === 'eat'){ this.start(1, -44, 'stand'); H.x = 160; this.yew = { x: 26, k: 0 }; at(.5, () => this.r.play('eat')); at(3.9, () => this.r.play('stand')); }
    if (m === 'cut'){ this.start(3, -30, 'stand'); H.x = 78; [[.6, 78], [1.7, 48], [2.8, 32]].forEach(([t, x]) => { at(t - .3, () => { H.go = x; }); at(t, () => hit(-1)); at(t + .95, () => this.r.play('stand')); }); }
    if (m === 'dart'){ const r = this.start(0, -150, 'dart'); H.x = 60; r.vx = 150; at(1.0, () => { r.play('leap'); r.vx = 190; H.vy = 230; }); at(1.95, () => { r.play('dart'); r.vx = 130; }); at(2.2, () => { r.turn(-1); r.vx = -40; }); at(2.45, () => { r.vx = -150; H.f = 1; }); at(3.0, () => { r.play('leap'); r.vx = -190; H.vy = 230; }); at(3.95, () => { r.play('dart'); r.vx = -140; }); }
    if (m === 'struck'){ this.start(0, 10, 'stand'); H.x = 44; at(.4, () => hit()); at(1.3, () => { hit(); }); at(2.3, () => this.r.play('stand')); }
    if (m === 'bend'){ this.start(0, 0, 'stand'); H.x = 36; at(.3, () => { H.sw = .22; this.r.play('bend'); }); at(1.6, () => { H.v = 130; }); at(2.4, () => { H.v = 0; }); at(4.75, () => this.r.play('stand')); }
    if (m === 'fall'){ this.start(0, -10, 'stand', { bent: 1 }); H.x = 28; at(.3, () => { H.sw = .22; this.r.play('fall'); }); at(1.6, () => { H.v = 80; }); at(2.5, () => { H.v = 0; }); } }
  step(dt, emit = () => {}){ this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero;
    if (this.move === 'walk') r.vx = r.C.gait * 26 * Math.min(1, r.s / 3); if (H.go != null){ H.x += (H.go - H.x) * Math.min(1, dt * 12); if (Math.abs(H.go - H.x) < .5) H.go = null; } H.x = clamp(H.x + H.v * dt, -170, 176); H.y += (H.vy || 0) * dt; H.vy = H.y > 0 || H.vy > 0 ? H.vy - 620 * dt : 0; if (H.y < 0){ H.y = 0; H.vy = 0; } H.sw = Math.max(0, H.sw - dt); if (this.move !== 'dart') H.f = Math.sign(r.x - H.x) || -1; else H.f = r.x > H.x ? 1 : -1;
    r.x += r.vx * dt; r.look = { x: H.x, y: 24 }; r.step(dt, (e, o) => { if (e === 'chew' && this.yew) this.yew.k++; emit(e, o, this); }); if (this.t >= MOVES[this.move].dur) this.done = true; }
  get parts(){ return this.r.parts; }
}
