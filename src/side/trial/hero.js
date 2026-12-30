// The weapon trial: the hero in moving parts, in the running game. docs/hero-gear draws him; this hands it his speed,
// his height and the move he is in, sixty times a second, and shows its small picture where the old drawing stood.
// Moves the gear page never needed (jump, fall, roll, guard, plunge, crouch, climb) are the few poses below.
import { TRIAL } from '../trial-hook.js';
import { HeroRig, SIZE } from '../../../docs/hero-gear/hero-rig.js';
import { MOVES } from '../../../docs/hero-gear/moves.js';
import { solidAt, tileAt, LEDGE, T } from '../level.js';
import { S, flight } from './rules.js';
import { weaponOf } from '../motor.js';
import { KIT } from './weapons.js';
import * as IMP from './impact.js';
import { TRAIL } from './marks.js';
import { FORM, wear, move } from './forms.js';

const { N, OX, OY } = SIZE, TAU = Math.PI * 2, SINK = 2 / 16;
let worn = null, X = null, rig = null, cv = null, g = null, img = null, tex = null, mesh = null, mv = null, dist = 0, trail = [], trail2 = [], ghosts = [], lastX = 0; const Q = { x: 0, y: 0, vx: 0, face: 1, dist: 0, go: 0, mv: null };
export const wireHero = x => { X = x; };
const hold = (c, ease = 0.07, more = {}) => ({ keys: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Array.isArray(v) ? v : [[ease, v, 'out']]])), end: 9, ...more });
const two = w => w === 'greatsword' || w === 'hammer' || w === 'spear' || w === 'scythe', off = w => w === 'hooks' || w === 'bow' || w === 'shield';
// where his arms go, by what he carries: [near hand, its blade], [the other hand, what is in it]
const arms = (w, ax, ay, bl, gx, gy, b2) => two(w) ? { ax, ay, bl, tw: 1 } : { ax, ay, bl, tw: 0, gx, gy, ...(off(w) ? { b2: b2 ?? 0 } : {}) };
// and in the air: going up, and coming down
const AIR = { sword: [{ ax: -5, ay: -8, bl: -2.7 }, { ax: 5, ay: 6, bl: 1.6 }], greatsword: [{ ax: -7, ay: -8, bl: -2.2, lean: 0.3 }, { ax: -3, ay: 7, bl: 2.7 }], hammer: [{ ax: 5, ay: -6, bl: 2.2 }, { ax: 3, ay: 6, bl: 2.2 }], spear: [{ ax: 4, ay: -6, bl: 0.5 }, { ax: 6, ay: 3, bl: -0.7 }], hooks: [{ ax: -8, ay: -4, bl: 2.9, gx: -6, gy: -2, b2: 2.6, lean: 0.4 }, { ax: 8, ay: 7, bl: 1.1, gx: 10, gy: 4, b2: 0.7 }],
  scythe: [{ ax: 1, ay: -6, bl: 2.7, roll: 2 }, { ax: 3, ay: 8, bl: 2.2 }], shield: [{ ax: -6, ay: -8, bl: -2.7, gx: 8, gy: 0, b2: 0.2 }, { ax: -4, ay: 6, bl: 1.3, gx: 9, gy: -6, b2: -0.2 }] };
const POSES = {};
export const posesOf = w => POSES[w] ||= {
  up: hold({ hx: 0, hy: 15.8, lean: 0.14, nod: -0.12, nx: 3.5, ny: 6.5, nr: -0.25, fx: -5, fy: 1.2, fr: -0.7, ...arms(w, 4.6, -8.6, two(w) ? 1.0 : 0.35, -4, -8, 0.2), ...(AIR[w] || [])[0] }, 0.06, { air: 1 }),
  down: hold({ hx: 0, hy: 15, lean: 0.05, nod: 0.12, nx: -3.4, ny: 2.6, nr: -0.55, fx: 5, fy: 4.6, fr: 0.1, ...arms(w, 5.4, -4.5, two(w) ? 1.3 : 0.9, -7, -3, 0.7), ...(AIR[w] || [])[1] }, 0.12, { air: 1 }),
  flip: hold({ hx: 0, hy: 11, lean: 0.95, nod: 0.5, nx: 3, ny: 5.5, nr: -0.6, fx: 5.4, fy: 7.4, fr: -0.4, ...arms(w, 4, -7, 0.5, 5, -7, 0.4), sp: [[0, 0, 'lin'], [0.36, TAU, 'lin']] }, 0.05, { air: 1 }),
  roll: hold({ hx: 0, hy: 6.4, lean: 1.05, nod: 0.6, nx: 1.4, ny: 1.2, nr: -0.5, fx: 4.4, fy: 2.8, fr: -0.3, ...arms(w, 4.6, -5, 0.35, 5, -5, 0.3), sp: [[0.03, 0, 'lin'], [0.37, TAU, 'lin']] }, 0.05, { air: 1 }),
  guard: hold(w === 'shield' ? { hx: -1, hy: 12.8, lean: 0.14, nod: 0.06, nx: -6, fx: 5.4, ax: -4, ay: -9, bl: 0.35, gx: 10.6, gy: -3.6, b2: 0, tw: 0 } : { hx: -1.4, hy: 13, lean: -0.1, nod: 0.08, nx: -6, fx: 5.4, ...(w === 'bow' ? { ax: -1, ay: -10, bl: 0, gx: 10, gy: -4, b2: 0.5 } : w === 'spear' || w === 'scythe' ? { ax: 9, ay: -4, bl: 1.25, tw: 1 } : { ax: 9, ay: -3.4, bl: w === 'hammer' ? 1.05 : 1.2, tw: 1 }) }, 0.05),
  hurt: hold({ hx: -2, hy: 13.6, lean: -0.42, nod: -0.3, nx: 2, ny: 1.4, nr: -0.2, fx: 7.4, fy: 2.4, fr: 0.4, ...arms(w, 7.4, -3, 1.2, 6.5, -2, 1.0) }, 0.03, { air: 1 }),
  dive: hold({ hx: 0, hy: 16, lean: 0.4, nod: 0.3, nx: -4.4, ny: 6, nr: -1.0, fx: 0.6, fy: 8.6, fr: -0.7, ...(two(w) ? { ax: 6, ay: -7, bl: -1.45, tw: 1 } : { ax: 6, ay: -8, bl: -1.45, tw: off(w) ? 0 : 1, gx: 7, gy: -7, b2: -1.3 }) }, 0.05, { air: 1 }),
  land: hold({ hx: -0.6, hy: 8.6, lean: 0.52, nod: 0.1, nx: -6, fx: 5.6, ...arms(w, 7, -8, -0.5, -5, -5, 0) }, 0.03),
  crouch: hold({ hx: -1, hy: 8.8, lean: 0.36, nod: -0.16, nx: -6, nr: -0.4, fx: 4.6, ...arms(w, 5.6, -8, two(w) ? 0.45 : -0.2, 3, -9, 0.1) }, 0.08),
  hang: hold({ hx: -3, hy: 14.6, lean: 0.05, nod: -0.3, nx: 0, ny: 3, nr: -0.6, fx: 2, fy: 7, fr: -0.5, ax: 6, ay: 8.5, bl: 1.6, gx: 6.4, gy: 9, tw: 0, away: 1, gone: 1 }, 0.05, { air: 1 }),
  float: hold({ hx: 0, hy: 15.4, lean: -0.04, nod: -0.1, nx: -2.6, ny: 1.5, nr: -0.7, fx: 2.8, fy: 3.6, fr: -0.4, ax: 3, ay: 10, bl: 1.6, gx: 4.6, gy: 10, tw: 0, away: 1, gone: 1 }, 0.1, { air: 1 }),
};
function which(P){
  if (P.atk && P.atk.T != null){ const sw = P.atk.special ? weaponOf(P)[P.atk.special] : weaponOf(P).combo[P.atk.i]; if (sw && sw.move) return [MOVES[sw.move], P.atk.T, P.atk]; }
  const Z = posesOf(P.weapon), at = k => [Z[k], null, k];
  if (P.hurtT > 0) return at('hurt'); if (P.mantle || P.cling) return at('hang'); if (P.roll > 0) return at('roll'); if (P.dive) return at('dive'); if (P.plant > 0) return at('land'); if (P.glide) return at('float');
  if (!P.grounded) return at(P.flip > 0 ? 'flip' : P.vy > 1.5 ? 'up' : 'down');
  if (P.blocking) return at('guard'); if (P.crouch) return at('crouch'); if (P.landT > 0.1 && Math.abs(P.vx) < 2) return at('land'); return null;
}
const over = P => { if (P.grounded) return 0; for (let d = 0; d < 6; d += 0.1){ if (solidAt(P.x, P.y - d) || tileAt(Math.floor(P.x / T), Math.floor((P.y - d) / T)) === LEDGE) return d * 16; } return 96; };
export function setUp(){
  rig = new HeroRig(S.armour, S.pair[0]); rig.become(FORM.now); worn = FORM.now; cv = document.createElement('canvas'); cv.width = cv.height = N; g = cv.getContext('2d'); img = g.createImageData(N, N);
  tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  const mat = X.drawn && X.drawn.mat ? X.drawn.mat.clone() : new THREE.MeshBasicMaterial({}); if (X.drawn && X.drawn.mat) mat.onBeforeCompile = X.drawn.mat.onBeforeCompile;
  mat.map = tex; mat.normalMap = null; mat.transparent = true; mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; mat.needsUpdate = true; if (mat.emissive) mat.emissive.setHex(0);
  mesh = new THREE.Mesh(new THREE.PlaneGeometry(N / 16, N / 16), mat); mesh.position.z = 0.05; X.R.scene.add(mesh);
}
// the light a blade leaves: from its root to its tip, bright where it is now and thinning behind it
const RAMP = ['#ffffff', '#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988'], GOLD = ['#ffffff', '#fee761', '#feae34', '#f77622', '#a22633'], RED = ['#ffffff', '#e43b44', '#e43b44', '#a22633', '#733e39'];
function light(list, ramp, px, py, root = 0.3, gone = 0.13){ for (let i = 1; i < list.length; i++){ const p = list[i - 1], q = list[i]; if (!p || !q) continue; const age = Math.min(1, q.t / gone), from = root + (0.85 - Math.min(0.85, root)) * age; if (q.t > gone) continue; g.fillStyle = ramp[Math.min(ramp.length - 1, Math.floor(age * ramp.length))];
  const n = Math.min(40, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 1.2) + 1); for (let k = 0; k <= n; k++){ const u = k / n, ax = p.a + (q.a - p.a) * u, ay = p.b + (q.b - p.b) * u, bx = p.x + (q.x - p.x) * u, by = p.y + (q.y - p.y) * u, m = Math.ceil(Math.hypot(bx - ax, by - ay) * (1 - from)); for (let j = 0; j <= m; j++){ const v = from + (1 - from) * j / (m || 1); if (age > 0.45 && (j + k) % 2) continue; g.fillRect(Math.round(ax + (bx - ax) * v - px) + OX, N - OY - 1 - Math.round(ay + (by - ay) * v - py), 1, 1); } } } }
const mark = (l, on, a, b, px, py) => { if (on) l.push({ a: px + a.x, b: py + a.y, x: px + b.x, y: py + b.y, t: 0 }); else if (l.length && l[l.length - 1]) l.push(null); };
const age = (l, dt) => { for (const p of l) if (p) p.t += dt; while (l.length && (!l[0] || l[0].t > 0.13)) l.shift(); };

// one of them is close enough for him to stand ready
const near = P => { const F = X.FOE; if (F && F.hp > 0 && (F.st === 'fight' || F === X.BOSS)) return true; for (const e of X.E.list) if (e.alive && !e.asleep && !e.d.harmless && Math.abs(e.x - P.x) < 7.5 && Math.abs(e.y - P.y) < 3.5) return true; return false; };
TRIAL.draw = (dt, sdt, gone) => {
  const P = X.P; if (!P || !X.drawn) return; if (!rig) setUp(); if (mesh.parent !== X.R.scene) X.R.scene.add(mesh); X.drawn.g.visible = false;   // (a new country is a new scene)
  const step = X.paused ? 0 : Math.min(0.05, sdt); if (step > 0){ S.clock += step; flight(step); }
  if (step > 0 && KIT[P.weapon]){ if (wear(P) && worn && X.P.hp > 0 && S.stats.t > 0.05){ X.FEEL_FX.hitstop = Math.max(X.FEEL_FX.hitstop, 0.045); if (X.sfx.gust) X.sfx.gust(); X.fx.kick({ x: P.x, y: P.y + 0.1 }, 1, 6, 2.4); X.fx.kick({ x: P.x, y: P.y + 0.1 }, -1, 6, 2.4); rig.become(FORM.now, 0.34); } else if (worn !== FORM.now) rig.become(FORM.now); worn = FORM.now; move(P); }
  if (rig.weapon !== P.weapon && KIT[P.weapon]){ rig.wield(P.weapon); trail.length = trail2.length = 0; } if (rig.A !== S.armour) rig.wear(S.armour);
  const W = which(P), px = P.x * 16, py = P.y * 16; if (Math.abs(px - lastX) > 60){ rig.cape = null; rig.links = null; dist = 0; trail.length = 0; } dist += Math.abs(px - lastX) * (P.grounded ? 1 : 0); lastX = px;
  if (!W) mv = null; else if (!mv || mv.key !== W[2]) mv = { key: W[2], def: W[0], t: 0, face: P.face };
  if (step > 0.0005){
    Object.assign(Q, { x: px, y: over(P), vx: P.vx * 16, face: P.face, dist, go: P.grounded && Math.abs(P.vx) > 1.2 && !W ? 1 : 0, mv, near: near(P) });
    if (Q.go && rig.W.drag && rig.w > 0.8){ const tx = P.x + rig.tip.x / 16; if (Math.random() < step * 26 && solidAt(tx, P.y - 0.2)){ X.fx.kick({ x: tx, y: P.y }, -P.face, 1, 1.6); if (Math.random() < 0.35) X.R.glint(tx, P.y + 0.08, 0xffd27a, 0.25, 2.2, 0.1); } }
    const n = mv && W[1] != null ? Math.max(1, Math.ceil(step / 0.009)) : 1, t0 = mv ? mv.t : 0;
    for (let i = 1; i <= n; i++){ if (mv) mv.t = W[1] != null ? t0 + (W[1] - t0) * i / n : mv.t + step / n; rig.step(step / n, Q);
      if (mv && W[1] != null){ const D = mv.def, on = l => !!l && l.some(c => mv.t >= c[0] && mv.t <= c[1]); mark(trail, on(D.cuts), rig.hand, rig.tip, px, py); if (rig.tip2 && rig.in2) mark(trail2, on(D.cuts2), rig.in2, rig.tip2, px, py);
        for (const j of D.jab || []) if (mv.t >= j && mv.t - step / n < j) ghosts.push({ x: px + rig.tip.x, y: py + rig.tip.y, d: P.face, t: 0 }); } }
    age(trail, step); age(trail2, step); for (let i = ghosts.length - 1; i >= 0; i--) if ((ghosts[i].t += step) > 0.12) ghosts.splice(i, 1); }
  if (!rig.parts) return;
  // his picture
  img.data.fill(0); rig.paint(); rig.blit(img.data, N, N, OX, N - OY, false); g.putImageData(img, 0, 0);
  const A = P.atk, hot = A && (A.answer || A.charge > 0.5 || A.stored), TR = IMP.I.on && TRAIL[P.weapon] || {}, ramp = P.weapon === 'hooks' && S.frenzy ? RED : hot ? GOLD : TR.ramp || RAMP; g.globalCompositeOperation = 'destination-over'; light(trail, ramp, px, py, TR.from, TR.gone); light(trail2, ramp, px, py, TR.from, TR.gone);
  for (const q of ghosts){ g.fillStyle = q.t < 0.05 ? '#ffffff' : '#8b9bb4'; const L = 26 * (1 - q.t / 0.14); for (const [dy, k] of [[0, 1], [-2, 0.6], [2, 0.6]]) g.fillRect(Math.round(q.x - px + OX - (q.d > 0 ? L * k : 0)), N - OY - 1 - Math.round(q.y - py) + dy, Math.max(1, Math.round(L * k)), 1); }
  g.globalCompositeOperation = 'source-over';
  if (A && A.holding || S.answer && P.weapon === 'sword'){ const tip = rig.tip, h = rig.hand, k = A && A.holding ? A.charge : 1; for (let i = 0; i < 3 + k * 8; i++){ const u = Math.random(); g.fillStyle = GOLD[Math.floor(Math.random() * 4)]; g.fillRect(Math.round(h.x + (tip.x - h.x) * u + (Math.random() - 0.5) * 6) + OX, N - OY - 1 - Math.round(h.y + (tip.y - h.y) * u + Math.random() * 5), 1, 1); } }
  tex.needsUpdate = true; mesh.visible = !gone; mesh.position.x = P.x; mesh.position.y = P.y - SINK + (N / 2 - OY) / 16;
  if (mesh.material.emissive) mesh.material.emissive.setHex(P.inv > 0 && P.roll <= 0 && Math.floor(X.time * 20) % 2 ? 0x803030 : 0);
  { const tx = P.x + rig.tip.x / 16, ty = P.y - SINK + rig.tip.y / 16, was = TRIAL.tip, dx = was ? tx - was.x : 0, dy = was ? ty - was.y : 0; if (Math.hypot(dx, dy) > 0.12) TRIAL.edge = mv && mv.def.jab ? (P.face > 0 ? 0 : Math.PI) : Math.atan2(dy, dx); TRIAL.tip = { x: tx, y: ty }; }   // the way the blade is going: the light of a cut lies along it
  IMP.draw(dt, sdt); TRIAL.neck = { x: P.x + rig.neck.x / 16, y: P.y - SINK + rig.neck.y / 16 };
};
export const redress = () => { if (rig){ rig.wear(S.armour); rig.cape = null; } };
