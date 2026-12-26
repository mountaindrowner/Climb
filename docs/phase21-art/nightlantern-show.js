// The Night-Lantern in the dark room, for the page that shows him (page.py): his moves, and somebody under him. Not the
// fight: src/side/nightlantern.js will be that. The floor is at 0; the dome's wall is WALL out from the middle, and goes
// over from SPRING up; two steps of it go up on each side. The light goes out through the holes until it meets something.
import { clamp, lerp, D } from '../../src/side/rig.js';
import { NightlanternRig, POSES, wrap } from '../../src/side/nightlantern-rig.js';
export const WALL = 212, SPRING = 150, UPTO = 184, STEP = [[150, 38], [180, 80]];
export const solid = (x, y) => { const a = Math.abs(x); return y < 0 || a > STEP[0][0] && y < STEP[0][1] || a > STEP[1][0] && y < STEP[1][1] || a > WALL || y > SPRING && (a / WALL) ** 2 + ((y - SPRING) / UPTO) ** 2 > 1; };
export const MOVES = { tend: POSES.tend, seen: { name: POSES.seen.name, dur: 3.4 }, turn: { name: POSES.turn.name, dur: 7.6 }, snuff: { name: POSES.snuff.name, dur: 3.3 }, snip: { name: POSES.snip.name, dur: 2.7 }, flare: { name: POSES.flare.name, dur: 3 }, trim: { name: POSES.trim.name, dur: 5.4 }, struck: { name: 'Strike the lamp while he has it open', dur: 3.2 }, half: { name: POSES.half.name, dur: 5.6 }, back: { name: POSES.back.name, dur: 6.4 }, fall: { name: POSES.fall.name, dur: 24 } };
export class Nightlantern {
  constructor(){ this.hero = {}; this.play('tend'); }
  play(m){ const r = this.r = new NightlanternRig(), H = this.hero = { x: 999, y: 0, vx: 0, vy: 0, f: -1, pose: 'stand', t: 0 }, q = this.q = [], at = (t, f) => q.push([t, f]); this.move = m; this.t = 0; this.done = false; this.dome = 0; this.plug = null; this.wide = 0; this.follow = false;
    const pose = p => { H.pose = p; H.t = 0; }, stand = (x, f, y = 0) => { H.x = x; H.f = f; H.y = y; }, as = (k, t = 0) => { r.play(k); r.mix = 1; r.t = t; }, cut = (t, f) => { at(t, () => pose('cut')); at(t + .14, f); }, hit = () => { r.play('struck'); this.emit('hurtHim', r); }, go = (t, vx, p = 'stand') => at(t, () => { H.vx = vx; if (vx) H.f = Math.sign(vx); pose(p); }), jump = (t, vx, vy) => at(t, () => { H.vx = vx; H.vy = vy; H.air = 1; pose('air'); });
    r.spin = -2.3; as('tend');
    if (m === 'tend') r.spin = -1.9;
    if (m === 'seen'){ as('tend', 1); r.spin = -1.75; stand(196, -1, 80); at(.01, () => { H.vx = -60; }); at(.2, () => { H.vx = 0; r.play('seen'); }); }
    if (m === 'turn'){ as('turn'); r.spin = -2.35; r.wv = .6; this.follow = true; stand(-96, 1); at(2.7, () => { r.way = -1; }); at(5.9, () => { r.way = 1; }); }
    if (m === 'snuff'){ as('turn', 5); r.spin = -1.05; stand(74, -1); at(.05, () => r.play('snuff')); go(.78, 150, 'roll'); go(1.26, 0); at(1.3, () => { H.f = -1; }); at(3.1, () => r.play('tend')); }
    if (m === 'snip'){ as('tend', 8.6); r.spin = -2.7; stand(-164, 1, 38); at(.05, () => r.play('snip')); jump(.35, 58, 190); at(.93, () => { H.vx = -120; H.vy = 40; pose('hurt'); }); at(2.1, () => r.play('tend')); }
    if (m === 'flare'){ as('turn', 5); r.spin = -1.3; stand(96, -1); at(.04, () => { r.play('flare'); H.vx = -120; }); at(.52, () => { H.vx = 0; H.f = -1; }); at(2.7, () => r.play('turn')); }
    if (m === 'trim'){ as('turn', 5); r.spin = -1.5; r.aim = -1.02; stand(100, -1); r.play('trim'); go(1.5, -92); go(2.05, 0); }
    if (m === 'struck'){ as('trim', 2); r.spin = r.aim = -1.02; stand(50, -1); cut(.35, hit); at(1.15, () => { r.play('trim'); r.t = 1.7; }); cut(1.25, hit); at(2.1, () => { r.play('trim'); r.t = 3; }); go(2.3, 0); }
    if (m === 'half'){ as('struck', .6); r.spin = -1.02; r.aim = -1.02; r.C.low = 2.1; as('half'); r.C.low = 0; stand(64, -1); go(1.2, 100); go(1.75, 0); at(1.76, () => { H.f = -1; }); at(4, () => { r.aim = null; }); }
    if (m === 'back'){ r.half = true; as('back'); r.spin = -.72; r.wv = -.7; this.follow = true; stand(100, -1); at(2.3, () => { r.way = -1; }); at(5, () => { r.way = 1; }); }
    if (m === 'fall'){ r.half = true; as('back'); r.spin = r.aim = -1.25; as('fall'); stand(70, -1); go(1.6, 56); go(2.1, 0); at(2.12, () => { H.f = -1; }); at(13.4, () => { r.aim = .95; }); go(20.2, -60); go(20.75, 0); }
    if (r.wv) { const w = r.wv; r.settle(); r.wv = w; } else r.settle(); r.from = { ...r.C }; }
  get parts(){ return this.r.parts; }
  emit(){}
  // where the light that leaves at (x, y) comes down
  ray(x, y, a){ const c = Math.cos(a) * 2, s = Math.sin(a) * 2; let n = 0; while (!solid(x, y) && n++ < 220){ x += c; y += s; } return { x, y }; }
  under(x){ const a = Math.abs(x); return a > STEP[1][0] ? STEP[1][1] : a > STEP[0][0] ? STEP[0][1] : 0; }
  step(dt, emit = () => {}){ this.emit = (e, a) => emit(e, a, this); this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero, w0 = r.wv || 0;
    r.step(dt, (e, o) => { if (e === 'flare') this.wide = 1; if (e === 'dome') this.toDome = 1; if (e === 'lead') this.plug = { x: r.leadAt.x, y: r.leadAt.y, v: 0, a: 0 }; this.emit(e, o); });
    this.wide = Math.max(0, this.wide - dt * (this.move === 'half' ? .7 : .9)); if (this.move === 'fall'){ if (this.t > 4) this.dome = clamp((this.t - 4) / 3.6); r.lit = clamp(1 - (this.t - 10.2) / 2.4); r.smoke = this.t < 15; if (this.t > 12.8) r.asleep = 1; }
    if (this.plug){ const p = this.plug; p.v -= 560 * dt; p.y += p.v * dt; if (p.y < 5){ p.y = 5; if (p.v < -60) this.emit('thunk', p); p.v = p.v < -60 ? -p.v * .28 : 0; } else { p.a += dt * 3; p.x += dt * 9; } }
    // he keeps to where the stopped star falls
    H.t += dt; if (this.follow){ const a = wrap(r.spin), g = r.G, x = clamp(g.x + Math.cos(a) / Math.max(.2, -Math.sin(a)) * (g.y - 16), -140, 140), d = x - H.x; H.vx = Math.abs(d) < 3 ? 0 : clamp(d * 6, -100, 100); if (Math.abs(H.vx) > 12) H.f = Math.sign(H.vx); else H.vx *= .5; }
    H.x += H.vx * dt; if (H.air){ H.vy -= 560 * dt; H.y += H.vy * dt; const g = this.under(H.x); if (H.vy < 0 && H.y <= g){ H.y = g; H.air = 0; H.vx = H.vy = 0; H.pose = 'stand'; } } else if (H.x < 900) H.y = this.under(H.x);
    if (['cut'].includes(H.pose) && H.t > .5) H.pose = 'stand'; if (this.t >= MOVES[this.move].dur){ if (MOVES[this.move].loop) this.t -= MOVES[this.move].dur; else this.done = true; } if (this.move === 'tend' && this.t > 8.9) this.done = true; }
}
