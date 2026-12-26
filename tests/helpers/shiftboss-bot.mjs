// Somebody who fights the Shift-boss (tests/side-shiftboss.test.mjs), with the hero's real moves and no screen. `how`: 'reads'
// (goes by its nose, sets the points, strikes when he has no breath), 'late' (the same, but slow to see), 'stands' (never
// rolls), 'swings' (stands and strikes and nothing else)
import { clock } from './browser.mjs';
import * as LV from '../../src/side/level.js';
import * as M from '../../src/side/motor.js';
import * as I from '../../src/core/input.js';
import { G } from '../../src/side/state.js';
import { makeShiftboss, LEV, NOSE, PIT, UP } from '../../src/side/shiftboss.js';
import { LINE } from '../../src/side/regions/shuntingyard.js';
export const dt = 1 / 60, KEYS = ['left', 'right', 'down', 'jump'];
export const X = q => (q.P.x - q.B.cx) * 16, Y = q => (q.P.y - q.B.floor) * 16, names = ev => ev.map(e => e.type);
export const fresh = (o = {}) => { G.mini = {}; G.minimet = o.first ? {} : { shiftboss: 1 }; const hp = o.hearts || 60; delete o.first; delete o.hearts; G.gates = {}; LV.setGates(); LV.PHASE.t = clock.t = 0; I.release(); M.SIDE.pad = false; const B = makeShiftboss(null, null), P = M.newPlayer(B.cx + 100 / 16, B.floor + 0.02); P.hp = P.maxHp = hp; Object.assign(B, o); return { B, P, ev: [], get r(){ return B.rig; }, get c(){ return B.rig.cart; } }; };
export const put = (q, x, y = 0) => { q.P.x = q.B.cx + x / 16; q.P.y = q.B.floor + y / 16 + 0.02; q.P.vx = q.P.vy = 0; q.P.ride = null; q.P.grounded = false; q.P.airTop = q.P.y; };
export const step = (q, keys = '') => { for (const k of KEYS) I.hold(k, keys.includes(k)); if (keys.includes('tap')) I.tap('jump'); if (keys.includes('roll')) I.tap('roll'); for (let s = 0; s < 2; s++){ M.stepPlayer(q.P, dt / 2); clock.t += dt / 2; LV.PHASE.t += dt / 2; } I.endFrame(); q.P.events.length = 0; q.B.step(q.P, dt, null, q.ev); };
export const blow = (q, dmg = 1, face = 0) => { const n = q.ev.length; q.P.face = face || Math.sign(q.r.wx - X(q)) || 1; q.B.strike(q.P, 2.1, dmg, q.ev); return q.ev.slice(n); };
export function fight(q, how = 'reads', { dmg = 1, max = 300, seed = 1 } = {}){
  let n = 0, cool = 0, rolled = 0, rnd = seed; const rand = () => (rnd = rnd * 16807 % 2147483647) / 2147483647; let slip = rand(); const S = q.S = { runs: 0, pits: 0, buffers: 0, hurts: {} };
  const go = (x, near = 6) => X(q) < x - near ? 'right' : X(q) > x + near ? 'left' : '';
  while (q.P.hp > 0 && q.B.st !== 'die' && q.B.st !== 'dead' && n++ < max * 60){
    const { B, P, r, c } = q, x = X(q), m = B.mode, f = r.f, d = (x - r.wx) * f, loose = !c.off && Math.abs(c.v) > 40, dir = Math.sign(c.v), gap = (x - c.x) * dir - NOSE, meet = gap / (Math.abs(c.v) + 112); let keys = ''; cool -= dt; rolled -= dt; const hp = P.hp, k = q.ev.length;
    const roll = to => { if (rolled <= 0 && P.roll <= 0){ keys = to + ' roll'; rolled = 0.5; slip = rand(); } }, late = how === 'late' ? slip * 0.12 : 0;
    const strike = (face = 0) => { if (cool <= 0 && P.hurtT <= 0 && P.roll <= 0){ blow(q, dmg, face); cool = 0.42; } };
    if (how === 'swings'){ keys = go(r.wx + 34 * f, 10); if (Math.abs(x - r.wx) < 60) strike(); }
    else { const dodge = how !== 'stands';
      if (dodge && loose && meet > -0.02 && meet < (how === 'late' ? 0.19 - slip * 0.2 : 0.1)) roll(dir > 0 ? 'left' : 'right');
      else if (dodge && m === 'call' && r.t > 0.97 + late && r.t < 1.07 && d > -8) roll(f > 0 ? 'left' : 'right');
      else if (dodge && m === 'shovel' && r.t > 0.84 + late && r.t < 1 && d > -8) roll(f > 0 ? 'left' : 'right');
      else if (B.open() && m !== 'shovel' || m === 'shovel' && d < -4){ const near = B.foot && m === 'walk' ? 52 : 30; if (Math.abs(x - r.wx) < near + 8) strike(); else keys = go(r.wx + Math.sign(x - r.wx) * (near - 6), 4); }
      else if (!B.foot && P.roll <= 0){ // the points: as they must lie for him to go where he should
        const two = B.phase === 2, i = two && !B.sunk && f < 0 && m !== 'under' ? 1 : 0, want = (B.phase === 1 ? 1 : B.meant && m === 'ride' && r.move === 'ride' ? 0 : r.move === 'points' ? B.want[i] : 1), at = LEV[i], tell = B.phase === 1 || m === 'ride' && r.t > 0.12 + late;
        if (tell && B.want[i] !== want && !(i && B.pinned)){ if (Math.abs(x - at) < 26 && Math.abs(x - at) > 3) strike(Math.sign(at - x)); else keys = go(at + (x < at ? -14 : 14), 6); } else keys = go(B.phase === 1 ? (c.x > 40 ? 20 : 60) : -85, 14); } }
    step(q, keys); if (P.hp < hp) S.hurts[m] = (S.hurts[m] || 0) + hp - P.hp; for (const e of q.ev.slice(k)) if (e.type === 'miniBuffers') S.buffers++; }
  S.t = n * dt; S.won = q.B.st === 'die' || q.B.st === 'dead'; S.hp = q.P.hp; S.foot = q.B.foot; I.release(); return S; }
