// The Lid over its water, for the page that shows it (page.py): its moves, the three drowned lamps, a Sunk, and him.
// Not the fight: src/side/lid.js will be that. The water's top is 0; the bottom is DEEP down; a ledge of rock each side, LEDGE
// up, from BANK out; a drowned lamp on a post at each of LAMPS.
import { clamp, lerp } from '../../src/side/rig.js';
import { LidRig, POSES } from '../../src/side/lid-rig.js';
export const DEEP = -150, BANK = 138, LEDGE = 12, LAMPS = [-104, 14, 118], LAMPY = DEEP + 30;
export const MOVES = { lie: { name: POSES.lie.name, dur: 9, loop: true }, peek: { name: POSES.peek.name, dur: 7.4 }, take: { name: 'What comes up, it puts back', dur: 5.6 }, reach: { name: POSES.reach.name, dur: 4.4 }, shy: { name: POSES.shy.name, dur: 5.8 }, struck: { name: 'Strike the bud under it, from below', dur: 5.4 }, thud: { name: POSES.thud.name, dur: 2.6 },
  letgo: { name: POSES.letgo.name, dur: 6 }, grasp: { name: 'Its hands come up after you: strike them', dur: 5 }, rise: { name: POSES.rise.name, dur: 5 }, fall: { name: POSES.fall.name, dur: 19 } };
const NEXT = { peek: 'lie', reach: 'lie', take: 'lie', shy: 'lie', struck: 'open', thud: 'lie', letgo: 'hang', grasp: 'hang', cut: 'hang', rise: 'lie' };
export class Lid {
  constructor(){ this.hero = {}; this.play('lie'); }
  play(m){ const r = this.r = new LidRig({ floor: DEEP }), H = this.hero = { x: -400, y: LEDGE, vx: 0, vy: 0, f: 1, rot: 0, pose: 'stand', t: 0 }, q = this.q = [], at = (t, f) => q.push([t, f]); this.move = m; this.t = 0; this.done = false; this.flare = [0, 0, 0]; this.sunk = null; this.follow = null;
    const pose = (p, rot = 0) => { H.pose = p; H.t = 0; H.rot = rot; }, go = (vx, vy = 0) => { H.vx = vx; H.vy = vy; if (vx) H.f = Math.sign(vx); }, as = (mv, t = 0) => { r.play(mv); r.mix = 1; r.t = t; }, swim = (vx, vy) => { go(vx, vy); H.pose = Math.abs(vy) > 30 ? 'tread' : 'swim'; H.rot = H.pose === 'tread' ? -.25 : 0; }, still = () => { go(0, 0); H.pose = 'tread'; H.rot = 0; };
    const sink = () => { r.y = r.y0 = -66; r.chains = 1; r.boardOff = true; r.hatOff = true; r.loose.push({ n: 'board', x: -86, y: DEEP + 7, r: .09, still: true }, { n: 'helmet', x: 92, y: DEEP, r: 0, still: true }, { n: 'lump', x: -64, y: DEEP + 4, r: 1.4, still: true }); };
    if (m === 'lie') as('lie');
    if (m === 'peek'){ as('lie', 3); H.x = -236; go(88); at(.75, () => { go(0); r.play('peek'); r.side = 1; }); }
    if (m === 'take'){ as('lie', 1); this.sunk = { x: 78, y: DEEP, t: 0, st: 'up' }; at(1.3, () => { r.aim = { 7: { x: 74, y: -46, bow: .5 }, 9: { x: 84, y: -34, bow: -.4, turn: .3 } }; r.play('take'); }); }
    if (m === 'reach'){ as('lie', 5); H.x = -150; H.y = -128; swim(62, 6); at(.6, () => { r.aim = { 8: { x: -62, y: -112, bow: .3 } }; r.play('reach'); }); at(1.46, () => { pose('roll'); H.vx = 170; H.vy = -10; }); at(1.95, () => swim(20, 2)); at(2.6, still); }
    if (m === 'shy'){ as('lie', 5.6); H.x = 60; H.y = -138; swim(60, 0); at(.6, () => { still(); H.x = 96; H.f = 1; }); at(.8, () => pose('cut')); at(.92, () => { this.flare[2] = 3.4; this.emit('flare', { x: LAMPS[2], y: LAMPY }); r.play('shy'); }); at(1.5, () => swim(14, 78)); at(3.05, () => { pose('air'); go(74, 116); H.g = 330; }); at(3.9, () => { H.g = 0; H.y = LEDGE; go(0); pose('stand'); H.f = -1; }); }
    if (m === 'struck'){ as('open'); H.x = -10; H.y = -112; still(); for (const t of [.6, 1.8, 3]){ at(t, () => pose('cut', 1.1)); at(t + .13, () => r.play('struck')); at(t + .5, still); } }
    if (m === 'thud'){ as('lie', 5.6); H.x = -10; H.y = 112; pose('plunge'); H.vy = -230; H.plunge = 1; at(1.05, () => 0); }
    if (m === 'letgo'){ as('open'); H.x = -10; H.y = -112; still(); at(.4, () => pose('cut', 1.1)); at(.53, () => { r.play('letgo'); }); at(.9, () => { swim(-96, -8); H.f = -1; }); at(2, () => swim(-40, 40)); at(3, still); }
    if (m === 'grasp'){ sink(); as('hang', 1.4); H.x = 160; H.f = -1; at(.5, () => { r.aim = { 9: { x: 158, y: 30, bow: -.75, turn: -1.5 }, 8: { x: -156, y: 30, bow: .75, turn: 1.5 } }; r.play('grasp'); }); at(1.5, () => { H.f = 1; pose('roll'); H.vx = 74; }); at(1.95, () => { go(0); pose('stand'); H.f = -1; }); at(2.45, () => pose('cut')); at(2.57, () => { r.play('cut'); }); }
    if (m === 'rise'){ sink(); as('hang', 1.4); H.x = -70; H.y = -140; still(); at(.3, () => r.play('rise')); at(1.9, () => swim(46, 14)); at(3, () => { still(); pose('cut', 1.1); }); at(3.13, () => { r.mix = 1; this.emit('hit', r); r.stir(14); r.ring(0, 6); }); at(3.5, still); }
    if (m === 'fall'){ sink(); r.y = r.y0 = 0; as('open'); H.x = -10; H.y = -112; still(); at(.4, () => pose('cut', 1.1)); at(.53, () => r.play('fall')); at(1, () => swim(-70, 10)); at(2, () => swim(-24, 52)); at(3.95, () => { pose('air'); go(-50, 116); H.g = 330; }); at(4.78, () => { H.g = 0; H.y = LEDGE; go(0); pose('stand'); H.f = 1; });
      r.aim = { 8: { x: -52, y: 0, bow: 1.5, turn: -1.2 }, 9: { x: 52, y: 0, bow: -1.5, turn: 1.2 } }; }
    for (let i = 0; i < 80; i++) r.step(1 / 60, () => {}); r.t = Math.max(0, r.t - 80 / 60); }
  emit(){}
  step(dt, emit = () => {}){ this.emit = (e, a) => emit(e, a, this); this.t += dt; const r = this.r, H = this.hero; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); }
    if (r.move === 'fall' && r.I){ r.aim[8].y = r.aim[9].y = r.I.y + 4; }   // its hands are on the rim, and go down with it
    r.step(dt, (e, o) => this.emit(e, o)); if (r.done && NEXT[r.move]) { r.play(NEXT[r.move]); }
    this.flare = this.flare.map(v => Math.max(0, v - dt));
    // the Sunk: it comes up; it is caught; it is put back on the bottom
    const S = this.sunk; if (S){ S.t += dt; if (S.st === 'up'){ S.y += (S.t < .4 ? 0 : 46) * dt; if (r.move === 'take' && r.t > .76){ S.st = 'held'; } } else if (S.st === 'held'){ const t = r.t, u = clamp((t - 1) / 1.5), ty = lerp(S.y0 ?? (S.y0 = S.y), DEEP, u * u * (3 - 2 * u)); S.y = ty; r.aim[7].y = ty + 34; r.aim[9].y = ty + 46; if (t > 2.6 || r.move !== 'take'){ S.st = 'down'; S.t = 0; this.emit('settle', S); } } }
    H.t += dt; if (H.g) H.vy -= H.g * dt; H.x += H.vx * dt; H.y += H.vy * dt; if (H.plunge && H.y < 40){ H.plunge = 0; H.y = 40; H.vx = -78; H.vy = 118; H.g = 330; H.pose = 'air'; H.t = 0; r.play('thud'); } if (this.move === 'thud' && H.g && H.y < LEDGE && H.x < -BANK){ H.g = 0; H.vx = H.vy = 0; H.y = LEDGE; H.pose = 'stand'; H.f = 1; } else if (this.move === 'thud' && H.g && H.y < -30){ H.g = 0; H.vy = 0; H.vx = 0; H.pose = 'tread'; }
    if (H.pose === 'cut' && H.t > .42) H.rot = 0, H.pose = H.y > 0 ? 'stand' : 'tread';
    if (this.t >= MOVES[this.move].dur) this.done = true; }
  get parts(){ return this.r.parts; } get C(){ return this.r.C; }
}
