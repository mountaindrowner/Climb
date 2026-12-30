// Somebody who fights the Night-Lantern (tests/side-nightlantern.test.mjs), with the hero's real moves and no screen. `how`:
// 'reads' (keeps where it is dark, steps from under the cone, strikes the lamp by its door), 'late' (the same, but slow to
// see), 'stands' (stays where he is, and strikes the lamp when it comes), 'swings' (goes for the lamp whenever he can, and
// minds nothing)
import { clock } from './browser.mjs';
import * as LV from '../../src/side/level.js';
import * as M from '../../src/side/motor.js';
import * as I from '../../src/core/input.js';
import { G } from '../../src/side/state.js';
import { makeNightlantern } from '../../src/side/nightlantern.js';
import { DOME, under } from '../../src/side/regions/darkroom.js';
export const dt = 1 / 60, KEYS = ['left', 'right', 'down', 'jump'];
export const X = q => (q.P.x - q.B.cx) * 16, Y = q => (q.P.y - q.B.floor) * 16, names = ev => ev.map(e => e.type);
export const fresh = (o = {}) => { G.mini = {}; G.minimet = o.first ? {} : { nightlantern: 1 }; const hp = o.hearts || 60; delete o.first; delete o.hearts; G.gates = {}; LV.setGates(); LV.PHASE.t = clock.t = 0; I.release(); M.SIDE.pad = false; const B = makeNightlantern(null, null), P = M.newPlayer(B.cx + 100 / 16, B.floor + 0.02); P.hp = P.maxHp = hp; Object.assign(B, o); return { B, P, ev: [], get r(){ return B.rig; } }; };
export const put = (q, x, y = under(x)) => { q.P.x = q.B.cx + x / 16; q.P.y = q.B.floor + y / 16 + 0.02; q.P.vx = q.P.vy = 0; q.P.ride = null; q.P.grounded = false; q.P.airTop = q.P.y; };
export const step = (q, keys = '') => { for (const k of KEYS) I.hold(k, keys.includes(k)); if (keys.includes('tap')) I.tap('jump'); if (keys.includes('roll')) I.tap('roll'); for (let s = 0; s < 2; s++){ M.stepPlayer(q.P, dt / 2); clock.t += dt / 2; LV.PHASE.t += dt / 2; } I.endFrame(); q.P.events.length = 0; q.B.step(q.P, dt, null, q.ev); };
export const blow = (q, dmg = 1, face = 0) => { const n = q.ev.length; q.P.face = face || Math.sign(q.r.doorAt.x - X(q)) || 1; q.B.strike(q.P, 2.1, dmg, q.ev); return q.ev.slice(n); };
// how far, in degrees round the globe, somebody standing at x is from the nearest light. (Under nought: he is in one)
export function clear(q, x, spin = q.r.spin){
  const g = q.r.G, y = under(x), n = q.r.half ? 18 : 12; let a0 = 9, a1 = -9; for (const dx of [-7, 7]) for (const dy of [3, 23, 44]){ const a = Math.atan2(y + dy - g.y, x + dx - g.x), u = a > Math.PI / 2 ? a - 2 * Math.PI : a; a0 = Math.min(a0, u); a1 = Math.max(a1, u); } let best = 9;
  for (let i = 1; i < n; i++){ let a = spin + (i < 12 ? i : (i - 12) * 2 + 1.5) * Math.PI / 6; a = Math.atan2(Math.sin(a), Math.cos(a)); if (a > Math.PI / 2) a -= 2 * Math.PI; best = Math.min(best, a > a0 && a < a1 ? -Math.min(a - a0, a1 - a) : a <= a0 ? a0 - a : a - a1); }
  return best * 180 / Math.PI; }
// where to stand: in the dark, a little on in the way it is going, and out from under (x0)
export function shade(q, x0 = null, w = 30){
  const r = q.r, x = X(q), ahead = r.spin + Math.max(-0.16, Math.min(0.16, r.wv * 0.35)); let best = x, bk = -1e9; for (let c = -205; c <= 205; c += 5){ if (Math.abs(Math.abs(c) - DOME.step[0][0]) < 7 || Math.abs(Math.abs(c) - DOME.step[1][0]) < 7) continue; const k = Math.min(9, clear(q, c, ahead)) * 4 + Math.min(9, clear(q, c)) * 3 - Math.abs(c - x) * 0.22 - (x0 !== null && Math.abs(c - x0) < w ? 90 : 0) - Math.abs(under(c) - Y(q)) * 0.1; if (k > bk){ bk = k; best = c; } } return best; }
export function fight(q, how = 'reads', { dmg = 1, max = 300, seed = 1 } = {}){
  let n = 0, cool = 0, rnd = seed, to = X(q), see = 0; const rand = () => (rnd = rnd * 16807 % 2147483647) / 2147483647, S = q.S = { hurts: {}, trims: 0 };
  const go = (x, near = 4) => { const a = X(q), y = Y(q), dir = x > a ? 'right' : 'left', s = x > a ? 1 : -1; if (Math.abs(x - a) <= near) return ''; const up = under(a + s * 16) > y + 6 || !q.P.grounded && under(x) > y - 2; return dir + (up && (q.P.vy > 0 || q.P.grounded) ? ' jump' + (q.P.grounded ? ' tap' : '') : ''); };
  while (q.P.hp > 0 && q.B.st !== 'die' && q.B.st !== 'dead' && n++ < max * 60){
    const { B, P, r } = q, x = X(q), m = B.mode, hp = P.hp, k = q.ev.length; let keys = ''; cool -= dt; see -= dt;
    const strike = () => { const d = r.doorAt; if (cool <= 0 && P.hurtT <= 0 && P.roll <= 0 && P.grounded && Math.abs(d.x - x) < 46){ blow(q, dmg); cool = 0.42; } };
    if (how === 'swings'){ keys = go(r.doorAt.x + (x > r.doorAt.x ? 30 : -30), 8); strike(); }
    else if (B.open()){ const d = r.doorAt; if (how !== 'stands') keys = go(d.x + (x > d.x ? 30 : -30), 7); strike(); }
    else if (how !== 'stands'){ if (see <= 0){ const c = B.put && r.t > 0.35 && r.t < 1.05 ? B.put.x : null; to = shade(q, c, 34); see = how === 'late' ? 0.18 + rand() * 0.22 : 0.05; } keys = go(to); }
    step(q, keys); if (P.hp < hp) S.hurts[m] = (S.hurts[m] || 0) + hp - P.hp; for (const e of q.ev.slice(k)) if (e.type === 'miniWick') S.trims++; }
  S.t = n * dt; S.won = q.B.st === 'die' || q.B.st === 'dead'; S.hp = q.P.hp; I.release(); return S; }
