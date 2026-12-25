// The Shift-boss in the shunting yard, for the page that shows him (page.py): his moves, the points, the buffers and the
// pit. Not the fight: src/side/shiftboss.js will be that. The line is at 0. A length of it at SPUR is on a hinge, and goes
// up onto the spur, which ends at the buffers; another at PIT lets down over the pit. Each has its lever. The other line
// goes over the first one, UP above it, on trestles.
import { clamp, lerp } from '../../src/side/rig.js';
import { ShiftbossRig, POSES } from '../../src/side/shiftboss-rig.js';
export const SPUR = 60, RAMP = 44, BANK = 12, STOP = 236, PIT = [-332, -196], DEEP = -56, LEV = [-6, -168], UP = 166, UPX = [-150, 34];
export const MOVES = { roll: POSES.roll, heard: { name: POSES.heard.name, dur: 2.6 }, ride: { name: POSES.ride.name, dur: 3.2 }, call: { name: POSES.call.name, dur: 3.3 }, jab: { name: POSES.jab.name, dur: 2.6 }, thud: { name: POSES.thud.name, dur: 2.1 }, thrown: { name: 'Throw the points: the buffers have him', dur: 5.4 }, struck: { name: 'Strike him while he is out of breath', dur: 3 }, back: { name: POSES.back.name, dur: 4.1 },
  half: { name: POSES.half.name, dur: 5 }, points: { name: POSES.points.name, dur: 3.2 }, pit: { name: 'Send him into the pit', dur: 6 }, shovel: { name: POSES.shovel.name, dur: 6.4 }, fall: { name: POSES.fall.name, dur: 21.6 } };
export class Shiftboss {
  constructor(){ this.hero = {}; this.play('roll'); }
  play(m){ const r = this.r = new ShiftbossRig(), H = this.hero = { x: 999, y: 0, vx: 0, vy: 0, f: -1, pose: 'stand', t: 0, floor: 0 }, q = this.q = [], at = (t, f) => q.push([t, f]), c = r.cart; this.move = m; this.t = 0; this.done = false; this.spur = this.toSpur = 0; this.drop = this.toDrop = 0; this.fly = null; this.lights = 0; this.waves = []; this.cam = this.camTo = 0;
    r.track = x => this.line(x); r.ground = x => this.spurOn && x > SPUR + RAMP && x < STOP + 8 ? BANK : x > PIT[0] && x < PIT[1] ? -4 : 0; this.spurOn = 0;
    const pose = p => { H.pose = p; H.t = 0; }, put = (x, f = 1) => { c.x = x; r.f = f; }, as = (k, t = 0) => { r.play(k); r.mix = 1; r.t = t; }, burnt = () => { r.burst = r.crack = true; }, jump = (vx, vy) => { H.vx = vx; H.vy = vy; H.air = 1; pose('air'); }, stand = (x, f, y = 0) => { H.x = x; H.f = f; H.y = H.floor = y; }, off = (x, y, a) => { c.off = true; c.x = x; c.y = y; c.r = a; c.v = 0; }, cut = (t, f) => { at(t, () => pose('cut')); at(t + .14, f); }, hit = () => { r.play('struck'); this.emit('hurtHim', r); };
    if (m === 'roll'){ put(-20); as('roll'); at(1.44, () => this.wave(1)); }
    if (m === 'heard'){ put(-20); as('roll', 5.2); stand(196, -1); at(.01, () => { H.vx = -70; }); at(.36, () => { H.vx = 0; r.play('heard'); }); }
    if (m === 'ride'){ put(-250); as('ride'); c.v = 175; stand(62, -1); H.vx = 0; this.camTo = 0; this.cam = -60; at(1.12, () => { H.vx = -150; pose('roll'); }); at(1.62, () => { H.vx = 0; pose('stand'); H.f = 1; }); at(2.2, () => { this.brake = 1; }); }
    if (m === 'call'){ put(-70); as('ride', .2); stand(76, -1); at(.05, () => r.play('call')); at(1.1, () => { this.wave(3); }); at(1.26, () => { H.vx = 125; pose('hurt'); }); at(1.75, () => { H.vx = 0; }); }
    if (m === 'jab'){ put(-80); as('roll', 9.8); stand(-52, -1, UP); this.camTo = this.cam = -40; at(.1, () => r.play('jab')); at(.75, () => jump(74, 120)); at(2.1, () => r.play('roll')); }
    if (m === 'thud'){ put(-40); as('roll', 9.6); stand(44, -1); cut(.3, () => r.play('thud')); cut(1.1, () => r.play('thud')); }
    if (m === 'thrown'){ put(-160); as('ride'); c.v = 165; stand(30, -1); this.cam = 0; this.camTo = 118; at(.02, () => pose('cut')); at(.16, () => this.lever(0)); at(.62, () => { H.vx = -150; pose('roll'); }); at(1.12, () => { H.vx = 0; pose('stand'); H.f = 1; }); at(2.2, () => { H.vx = 92; }); at(2.7, () => { H.vx = 0; }); }
    if (m === 'struck'){ this.set(1); this.crashed(); this.cam = this.camTo = 140; as('winded'); stand(232, -1); cut(.4, hit); cut(1.05, hit); at(1.9, () => r.play('winded')); }
    if (m === 'back'){ this.set(1); this.crashed(); this.cam = this.camTo = 110; as('winded'); stand(262, -1); at(.1, () => r.play('back')); at(.62, () => r.turn(-1)); at(1.7, () => { this.fly = { t: 0, a: [c.x, c.y, c.r], b: [128, BANK, 0], h: 13, T: .42 }; }); }
    if (m === 'half'){ put(-20); burnt(); r.burst = r.crack = false; as('half'); stand(118, -1); at(1.64, () => { this.wave(5); H.vx = 90; pose('hurt'); }); at(2.1, () => { H.vx = 0; }); }
    if (m === 'points'){ burnt(); this.set(1); put(-231); as('ride'); c.v = 150; stand(150, -1); this.cam = -90; this.camTo = 30; at(.02, () => r.play('points')); at(1.02, () => this.lever(0)); at(1.3, () => { H.vx = 0; }); at(1.72, () => { H.vx = -150; pose('roll'); }); at(2.2, () => { H.vx = 0; pose('stand'); H.f = 1; }); at(2.35, () => r.play('ride')); }
    if (m === 'pit'){ burnt(); put(-10, -1); as('ride'); c.v = -150; stand(-150, 1); this.cam = -110; this.camTo = -240; at(.12, () => { pose('cut'); H.f = -1; }); at(.26, () => this.lever(1)); at(.42, () => jump(40, 235)); at(3.4, () => r.play('plod')); at(3.5, () => r.turn(1)); at(4.2, () => { H.f = -1; H.vx = -150; }); at(4.6, () => { H.vx = 0; }); }
    if (m === 'shovel'){ burnt(); this.set(0, 1); this.sunk(); r.foot.x = -384; as('plod'); r.walk = 34; stand(-196, -1); this.cam = this.camTo = -262; at(1.1, () => { H.vx = -92; }); at(2, () => { H.vx = 0; }); at(2.1, () => { r.walk = 0; r.play('shovel'); }); at(2.92, () => { H.vx = 170; pose('roll'); H.f = 1; }); at(3.35, () => { H.vx = 0; H.f = -1; pose('stand'); }); at(3.9, () => { H.vx = 0; }); at(5, () => { r.play('plod'); r.walk = 20; }); }
    if (m === 'fall'){ burnt(); this.set(0, 1); this.sunk(); r.foot.x = -352; as('plod'); r.play('fall'); r.mix = 1; stand(-158, -1); this.cam = this.camTo = -262; at(6.1, () => this.wave(2)); at(7.4, () => this.wave(2)); at(8.6, () => this.wave(2)); }
    if (m === 'jab') r.walk = 0; r.C.gait = 0; r.from = { ...r.C }; r.solveCart(r.C, 1 / 60); r.settle(); if (m === 'half') r.burst = r.crack = false; }
  emit(){}
  set(s, d = 0){ this.spur = this.toSpur = this.spurOn = s; this.drop = this.toDrop = d; }
  crashed(){ const r = this.r, c = r.cart; c.off = true; c.x = 74; c.y = 1; c.r = .13; r.f = 1; r.foot.x = 184; }
  sunk(){ const c = this.r.cart; c.off = true; c.x = -264; c.y = DEEP; c.r = -.03; }
  lever(i){ if (i) this.toDrop = 1 - this.toDrop; else this.toSpur = 1 - this.toSpur; this.emit('clunk', { x: LEV[i], y: 34 }); }
  wave(n){ for (let i = 0; i < n; i++) this.waves.push({ t: -i * .11 }); }
  // the line under a wheel at x: up the spur when it is set for it; the lit length of the pit's is a bridge until it is let down
  line(x){ if (this.spurOn && x > SPUR) return BANK * clamp((x - SPUR) / RAMP); return 0; }
  step(dt, emit = () => {}){ this.emit = (e, a) => emit(e, a, this); this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero, c = r.cart, to = (a, b, k) => a < b ? Math.min(b, a + dt * k) : Math.max(a - dt * k, b);
    this.spur = to(this.spur, this.toSpur, 7); this.drop = to(this.drop, this.toDrop, 6); if (!c.off && (c.x < SPUR - 60 || this.move === 'back')) this.spurOn = this.spur > .5 ? 1 : 0; if (this.brake) c.v = to(c.v, 0, 260); this.cam = lerp(this.cam, this.camTo, 1 - Math.exp(-dt * 2.6));
    // the buffers: he stops; the cart goes back from under him. The pit: its nose goes in, and it sticks
    if (this.move === 'thrown' && !c.off && c.x > STOP - 64){ c.off = true; r.foot.x = 184; r.play('thrown'); this.fly = { t: 0, a: [c.x, c.y, c.r], b: [74, 1, .13], h: 26, T: .8, k: -.34 }; c.v = 0; this.after = 1.72; }
    if (this.move === 'pit' && !c.off && c.x < PIT[1] - 14 && this.drop > .5){ c.off = true; r.foot.x = -360; r.play('thrown'); this.fly = { t: 0, a: [c.x, c.y, c.r], b: [-264, DEEP, -.03], h: 6, T: .42, k: .42 }; c.v = 0; this.after = 1.72; }
    if (this.fly){ const F = this.fly, u = clamp((F.t += dt) / F.T), e = this.move === 'pit' ? u : 1 - (1 - u) ** 2, y = this.move === 'pit' ? u * u : u; c.x = lerp(F.a[0], F.b[0], e); c.y = lerp(F.a[1], F.b[1], y) + Math.sin(u * Math.PI) * F.h; c.r = lerp(F.a[2], F.b[2], u) + Math.sin(u * Math.PI) * (F.k || 0); c.spin += dt * 9 * (1 - u); if (u >= 1){ this.fly = null; this.emit('crash', { x: c.x, y: c.y }); r.jump(150); r.stir(6, ['cart', 'chain']); if (this.move === 'back'){ c.off = false; c.v = 0; } } }
    if (this.after && (this.after -= dt) <= 0){ this.after = 0; if (r.move === 'thrown') r.play('winded'); }
    r.step(dt, (e, o) => { if (e === 'tag') this.lights = Math.max(this.lights, o.i + 1); this.emit(e, o); }); for (const w of this.waves) w.t += dt; this.waves = this.waves.filter(w => w.t < 1.1);
    H.t += dt; H.x += H.vx * dt; if (H.air){ H.vy -= 560 * dt; H.y += H.vy * dt; const g = this.under(H.x, H.y); if (H.vy < 0 && H.y <= g){ H.y = g; H.air = 0; H.vx = H.vy = 0; H.pose = 'stand'; if (this.move === 'pit') H.f = -1; } } else if (H.floor < UP) H.y = this.under(H.x, H.y); if (H.pose === 'cut' && H.t > .42) H.pose = 'stand'; if (H.pose === 'hurt' && H.t > .6) H.pose = 'stand';
    if (this.t >= MOVES[this.move].dur) this.done = true; }
  under(x, y){ const c = this.r.cart; if (y > UP - 6 && x > UPX[0] - 8 && x < UPX[1] + 8) return UP; if (x > PIT[0] && x < PIT[1]) return this.drop > .5 ? (c.off && Math.abs(x - c.x) < 48 ? c.y + 56 : 0) : 0; return this.spurOn && x > SPUR && x < STOP + 6 ? BANK * clamp((x - SPUR) / RAMP) : 0; }
  get parts(){ return this.r.parts; } get C(){ return this.r.C; }
}
