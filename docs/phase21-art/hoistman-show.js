// The Hoistman in his winding-shaft, for the page that shows him (page.py): his moves, the kibble and who is in it.
// Not the fight: src/side/hoistman.js will be that. The floor of his stage is 0 and its edge is EDGE; the shaft goes from
// there to WALL, where there is a way in, and down to the water.
import { clamp, lerp } from '../../src/side/rig.js';
import { HoistmanRig, POSES } from '../../src/side/hoistman-rig.js';
export const EDGE = 32, WALL = 166, WATER = -94, HOME = -27;
export const MOVES = { stand: POSES.stand, look: { name: POSES.look.name, dur: 5 }, loose: { name: POSES.loose.name, dur: 4 }, struck: { name: POSES.struck.name, dur: 2.7 }, cover: { name: POSES.cover.name, dur: 3.6 }, thud: { name: POSES.thud.name, dur: 2.2 }, crank: { name: POSES.crank.name, dur: 3.6 }, sweep: { name: POSES.sweep.name, dur: 3.8 }, half: { name: POSES.half.name, dur: 5.2 }, swing: { name: POSES.swing.name, dur: 6.8 }, fall: POSES.fall };
export class Hoistman {
  constructor(){ this.hero = {}; this.play('stand'); }
  play(m){ const r = this.r = new HoistmanRig(), H = this.hero = { x: 186, y: 0, v: 0, vy: 0, f: -1, pose: 'stand', t: 0, ride: 0, a: 0 }, q = this.q = [], at = (t, f) => q.push([t, f]); this.move = m; this.t = 0; this.done = false; this.up = 0; this.auto = null; r.water = WATER - 16; r.all = 152; r.x = r.x0 = HOME;
    const pose = p => { H.pose = p; H.t = 0; }, rope = L => { r.L = L; r.K.x = null; r.K.len = L; r.K.low = 74; }, ride = () => { H.ride = 1; H.f = -1; }, off = (vx, vy) => { H.ride = 0; H.v = vx; H.vy = vy; H.air = 1; H.f = Math.sign(vx); pose('air'); }, on = x => { H.x = x; H.f = -1; }, burnt = () => { r.burst = true; r.heartK = 2; };
    if (m === 'stand'){ rope(122); r.play('stand'); at(.05, () => { r.haul = -23; }); at(4.6, () => { r.haul = 0; }); at(8.1, () => { r.haul = 38; }); at(10.85, () => { r.haul = 0; }); }
    if (m === 'look'){ rope(128); ride(); r.play('stand'); r.haul = -44; at(2.5, () => { r.haul = 0; r.play('look'); }); }
    if (m === 'loose'){ rope(18); ride(); r.play('look'); r.t = 1.5; r.mix = 1; at(.6, () => r.play('loose')); at(1.22, () => off(-108, 138)); at(2.1, () => { H.v = -30; }); at(2.35, () => { H.v = 0; pose('cut'); }); at(2.5, () => r.play('struck')); at(3.7, () => r.play('cover')); }
    if (m === 'struck'){ rope(150); on(17); r.play('stand'); r.t = 9; at(.3, () => pose('cut')); at(.45, () => r.play('struck')); at(.95, () => pose('cut')); at(1.1, () => r.play('struck')); at(2.2, () => r.play('cover')); }
    if (m === 'cover'){ rope(150); on(17); r.play('cover'); r.haul = -44; at(3, () => { r.haul = 0; r.play('stand'); }); }
    if (m === 'thud'){ rope(18); on(17); r.play('stand'); at(.35, () => pose('cut')); at(.5, () => r.play('thud')); at(1.05, () => pose('cut')); at(1.2, () => r.play('thud')); }
    if (m === 'crank'){ rope(18); on(23); r.play('stand'); at(.25, () => r.play('crank')); at(1.22, () => { pose('hurt'); H.v = 20; this.emit('hurt', { x: H.x, y: 24 }); }); at(1.55, () => { H.v = 0; }); at(1.72, () => pose('crouch')); at(2.6, () => pose('stand')); }
    if (m === 'sweep'){ rope(20); on(24); r.play('stand'); at(.2, () => r.play('sweep')); at(1.36, () => { this.emit('hurt', { x: H.x, y: 24 }); off(118, 120); H.f = -1; H.pose = 'hurt'; H.keep = 1; }); }
    if (m === 'half'){ rope(20); r.play('half'); r.mix = 1; }
    if (m === 'swing'){ rope(96); burnt(); ride(); r.play('swing'); r.haul = -19; this.auto = 'swing'; at(4.2, () => { r.haul = 0; }); at(5.3, () => { off(-84, 140); }); }
    if (m === 'fall'){ rope(152); burnt(); on(10); r.play('fall'); r.mix = 1; at(1, () => { H.v = 22; }); at(1.35, () => { H.v = 0; }); at(6.4, () => { r.haul = -33; r.lit = 1; }); at(10.45, () => { r.haul = 0; }); at(12.35, () => { off(74, 132); H.into = 1; }); }
    r.from = r.from || { ...r.C }; for (let i = 0; i < 40; i++) r.solve(r.C, 1 / 60, () => {}, r.L); }
  emit(){}
  step(dt, emit = () => {}){ this.emit = (e, a) => emit(e, a, this); this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero;
    if (this.auto === 'swing') r.drive = lerp(.1, .37, clamp(this.t / 1.2)) + .4 * Math.sin((r.t / 3.1 + .02) * Math.PI * 2) * clamp(this.t / 1.2);
    r.step(dt, (e, o) => { if (e === 'still'){ this.up = 1; } this.emit(e, o); });
    H.t += dt; if (H.ride){ const k = r.kibAt; H.x = k.x; H.y = k.y; H.a = r.kibR; }
    else if (H.air){ H.a = 0; H.x += H.v * dt; H.vy -= 430 * dt; H.y += H.vy * dt; if (H.into && H.vy < 0 && H.y < r.kibAt.y + 3){ H.air = 0; H.into = 0; H.ride = 1; H.f = -1; H.pose = 'stand'; r.K.oy += 2.4; r.stir(3, ['weight', 'checks', 'bell']); } else if (H.y <= 0 && H.vy < 0 && (H.x < EDGE + 4 || H.x > WALL)){ H.y = 0; H.air = 0; H.vy = 0; H.pose = 'stand'; H.v = 0; H.f = -1; } else if (H.y < WATER - 22 && !H.gone){ H.gone = 1; H.air = 0; H.v = 0; this.emit('plop', { x: H.x }); } }
    else H.x += H.v * dt; if (H.pose === 'cut' && H.t > .42) H.pose = 'stand'; if (H.pose === 'hurt' && H.t > .5 && !H.keep) H.pose = 'stand';
    if (this.t >= MOVES[this.move].dur) this.done = true; }
  get parts(){ return this.r.parts; } get C(){ return this.r.C; }
}
