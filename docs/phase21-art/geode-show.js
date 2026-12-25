// The Geode in a gallery of the Vein, for the page that shows it (page.py): its moves, the two guild lamps, and him.
// Not the fight: src/side/geode.js will be that. The floor is 0; a guild lamp hangs at each end of the gallery, at LAMPS,
// and a lit one lights the floor POOL to each side of it; the roof is ROOF up.
import { clamp, lerp } from '../../src/side/rig.js';
import { GeodeRig, POSES, RAD } from '../../src/side/geode-rig.js';
export const LAMPS = [-190, 190], ROOF = 116, POOL = 42, LAMPY = 58;
export const MOVES = { stand: { name: POSES.stand.name, dur: 9, loop: true }, walk: { name: 'It walks on a little, after its lamp', dur: 6.4 }, away: { name: 'You come on: it goes on', dur: 7.4 }, shy: { name: POSES.shy.name, dur: 6.2 }, caught: { name: POSES.caught.name, dur: 6.8 },
  struck: { name: 'Struck in the crystal: a glimmer comes off it', dur: 4.8 }, thud: { name: 'Struck on the rind: nothing', dur: 3 }, flare: { name: POSES.flare.name, dur: 4.6 }, bolt: { name: POSES.bolt.name, dur: 6 },
  half: { name: POSES.half.name, dur: 5 }, pass: { name: 'Once, it goes through a lamp\'s light, and the lamp goes out', dur: 5.4 }, fall: { name: POSES.fall.name, dur: 14.2 } };
const NEXT = { uncurl: 'stand', caught: 'open', struck: 'open', flare: 'open', half: 'open', shy: 'stand' };
export class Geode {
  constructor(){ this.hero = {}; this.play('stand'); }
  play(m){ const r = this.r = new GeodeRig(), H = this.hero = { x: -150, y: 0, v: 0, f: 1, pose: 'stand', t: 0 }, q = this.q = [], at = (t, f) => q.push([t, f]); this.move = m; this.t = 0; this.done = false; this.lit = [0, 0]; this.vx = 0; this.goal = null; this.glims = []; this.out = 0;
    const pose = p => { H.pose = p; H.t = 0; }, put = (x, f = 1) => { r.f = f; r.x = r.x0 = r.lastX = x * f; }, as = (mv, t = 0) => { r.play(mv); r.mix = 1; r.t = t; }, run = (v, f) => { H.v = v; H.f = v ? Math.sign(v) : f || H.f; }, go = (x, v, then, hard) => { this.goal = { x, v, then, hard }; },
      cut = (t, mv = 'struck') => { at(t, () => pose('cut')); at(t + .12, () => r.play(mv)); }, away = (t, v, d) => { at(t, () => { H.f = Math.sign(v); pose('roll'); H.v = v; }); at(t + d, () => { H.v = 0; pose('stand'); }); };
    if (m === 'stand'){ put(34); as('stand'); }
    if (m === 'walk'){ put(-70); as('stand', 8.2); H.x = -400; at(.7, () => r.play('walk')); at(4.3, () => { r.x0 = r.x; r.play('stand'); }); }
    if (m === 'away'){ put(-60); as('stand', 5); H.x = -256; run(88); at(.15, () => { r.watch = 1; }); at(.5, () => { r.watch = 0; r.play('curl'); }); at(1.12, () => { r.play('roll'); go(96, 160, () => r.play('uncurl')); }); at(2.1, () => run(0)); }
    if (m === 'shy'){ this.lit[1] = 1; put(-135); as('roll'); this.vx = 160; go(48, 160, () => r.play('shy'), 1); H.x = -260; at(2.6, () => run(88)); at(4.3, () => run(0)); }
    if (m === 'caught'){ this.lit[1] = 1; put(84); as('stand', 5.7); H.x = -250; run(88); at(1.3, () => { r.watch = 1; }); at(1.9, () => { r.watch = 0; r.play('caught'); }); at(3.14, () => run(0)); }
    if (m === 'struck'){ this.lit[1] = 1; put(84); as('open'); H.x = 26; cut(.5); cut(1.8); cut(3.1); }
    if (m === 'thud'){ put(60); as('roll'); H.x = 6; cut(.5, 'thud'); cut(1.6, 'thud'); }
    if (m === 'flare'){ this.lit[1] = 1; put(84); as('open'); H.x = 26; at(.4, () => r.play('flare')); away(1.05, -170, .55); at(2.5, () => { H.f = 1; }); }
    if (m === 'bolt'){ this.lit[1] = 1; put(84); as('open'); H.x = 26; at(.5, () => r.play('bolt')); away(1.34, 170, .55); at(2.3, () => { H.f = -1; }); }
    if (m === 'half'){ this.lit[1] = 1; put(84); as('open'); H.x = 26; cut(.3, 'half'); at(.5, () => { pose('hurt'); H.v = -70; }); at(.95, () => { H.v = 0; }); }
    if (m === 'pass'){ this.lit[1] = 1; r.split = true; put(-70); as('roll'); H.x = -230; run(88); at(.25, () => r.play('thud')); at(.75, () => { r.play('roll'); go(330, 240, null, 1); }); at(3.9, () => run(0)); }
    if (m === 'fall'){ this.lit[1] = 1; put(84); as('open'); H.x = 26; cut(.3, 'fall'); at(.55, () => { pose('hurt'); H.v = -60; }); at(1.25, () => { H.v = 0; }); }
    for (let i = 0; i < 40; i++) r.step(1 / 60, () => {}); r.t = Math.max(0, r.t - 40 / 60); }
  emit(){}
  step(dt, emit = () => {}){ this.emit = (e, a) => emit(e, a, this); this.t += dt; for (const e of this.q) if (this.t >= e[0] && !e[2]){ e[2] = 1; e[1](); } const r = this.r, H = this.hero, G = this.goal;
    if (G){ const d = G.x - r.wx, s = Math.sign(d), want = s * (G.hard ? G.v : Math.min(G.v, Math.sqrt(2 * 520 * Math.abs(d)) + 6)); this.vx += clamp(want - this.vx, -900 * dt, 900 * dt); r.x += this.vx * r.f * dt;
      if (Math.abs(G.x - r.wx) < 1.2 || Math.sign(G.x - r.wx) !== s){ if (!G.hard){ r.x = G.x * r.f; this.vx = 0; } this.goal = null; if (G.then) G.then(); } }
    else if (this.vx && r.move !== 'roll') this.vx = 0;
    // a lit lamp's light, and what it is to it
    const lamp = this.lit[1] ? LAMPS[1] : null; r.blaze = lamp !== null && r.C.curl > .9 ? clamp(1.15 - Math.abs(r.wx - lamp) / 62) : Math.max(0, r.blaze - dt * 2);
    if (this.move === 'pass' && this.lit[1] && r.wx > LAMPS[1] - 4){ this.lit[1] = 0; this.out = 1; this.emit('lampout', { x: LAMPS[1], y: LAMPY }); }
    r.step(dt, (e, o) => { if (e === 'shed'){ const c = r.crownAt; this.glims.push({ x: c.x, y: c.y, vx: -30 - Math.random() * 40, vy: 70 + Math.random() * 40, t: 0 }); } if (e === 'bolt'){ r.about(-r.f); this.vx = 0; this.goal = { x: -92, v: 215, then: () => r.play('uncurl') }; r.play('roll'); } if (e === 'lamp') this.lit = [1, 1]; this.emit(e, o); });
    if (r.done && NEXT[r.move]) r.play(NEXT[r.move]);
    for (const g of this.glims){ g.t += dt; if (g.y > 0 || g.vy > 0){ g.vy -= 430 * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.y <= 0){ g.y = 0; g.vy = 0; g.land = 1; this.emit('glim', g); } } else g.x -= 44 * dt; } this.glims = this.glims.filter(g => g.x > -290);
    H.t += dt; H.x += H.v * dt; if (H.pose === 'cut' && H.t > .42) H.pose = 'stand'; if (H.pose === 'hurt' && H.t > .5) H.pose = 'stand';
    if (this.t >= MOVES[this.move].dur) this.done = true; }
  get parts(){ return this.r.parts; } get C(){ return this.r.C; }
}
