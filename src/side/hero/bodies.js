// A body for each weapon. The drawing of it is shapes.js; this is what it can do. When he
// changes weapon he changes, and what he gains by it he pays for somewhere else (docs/forms-sheet.md).
//   run, jump, second: his speed and his two jumps against his own. air: jumps in the air. fall: how fast he comes down.
//   grip: how quickly he gets up to speed and stops. tall: his height. hurt: what a hit costs him; front, behind: the same
//   by where it came from. leap: the most of his own speed he keeps in the air. firm: a hit does not throw him. thrown: how far it does. reach: added to every blow (units), as far as the drawing goes.
// It changes the motor's own numbers while a form is worn, and puts them back. No body of his goes higher off the ground
// than he does himself (HIGH: his two jumps together), and changing in the air does not either: the mountain is made to
// that height, and what it keeps for later is kept by it (tests/side-forms.test.mjs)
import { TUNE } from '../../config/tuning.js';
import { IN } from '../../core/input.js';
import { BODY, SCALE } from '../motor.js';
import { solidAt } from '../level.js';
import { as } from './weapons.js';
const MV = TUNE.move, OWN = { run: SCALE.run, jump: SCALE.jump, air: MV.airJumpHeight, accel: MV.accel, decel: MV.decel, airAccel: MV.airAccel, down: MV.gravityDown, max: MV.maxFall, apex: MV.apexMul, stand: BODY.stand };
// (an ordinary door is six rows, 3 units: the stilts and the shade are a hair under it, or they would be stopped at every one. build 148)
const plain = { run: 1, jump: 1, second: 1, air: 1, fall: 1, grip: 1, tall: OWN.stand, hurt: 1, thrown: 1, reach: 0 };
export const BODIES = {
  sword: { ...plain, name: 'Himself', gain: 'Nothing slows him and nothing hurts more.', pay: 'He is not the best at anything.' },
  greatsword: { ...plain, name: 'The giant', gain: 'Half as tall again. Every blow reaches much further, and higher.', pay: 'Slow, easy to hit, and he has to stoop in low places.', run: 0.76, jump: 0.93, grip: 0.6, tall: 3.5, reach: 1.7, high: 1 },
  hammer: { ...plain, name: 'The dwarf', gain: 'Hits cost half and never throw him. He hurts what he lands beside.', pay: 'The slowest. One low jump.', run: 0.74, jump: 0.8, air: 0, fall: 1.35, grip: 0.8, tall: 2.2, hurt: 0.5, firm: true, stamp: 1 },
  spear: { ...plain, name: 'The stilts', gain: 'A long stride, and a jump half as high again.', pay: 'No second jump. Hits cost half as much again.', run: 1.12, jump: 1.5, air: 0, tall: 2.98, hurt: 1.5, reach: 0.3 },
  hooks: { ...plain, name: 'The beast', gain: 'The fastest, and the smallest. Three quick jumps.', pay: 'Hits cost double.', run: 1.27, jump: 0.86, second: 0.58, air: 2, grip: 1.3, tall: 1.9, hurt: 2, reach: 0.25 },
  flail: { ...plain, name: 'The arm', gain: 'Runs up to a great speed. At full speed nothing throws him.', pay: 'Slow to start, he slides, and his speed stays on the ground.', run: 1.36, jump: 0.97, grip: 0.34, tall: 2.45, reach: 0.25, rush: true, leap: 1.05 },
  bow: { ...plain, name: 'The feather', gain: 'Hangs in the air, and falls slowly.', pay: 'Hits cost half as much again and throw him far.', run: 1.06, jump: 1.05, second: 0.94, fall: 0.6, tall: 2.35, hurt: 1.5, thrown: 1.7, hang: true },
  scythe: { ...plain, name: 'The shade', gain: 'Hold jump and he drifts down.', pay: 'Slow on the ground.', run: 0.82, jump: 1.08, tall: 2.98, reach: 0.45, drift: 2.4 },
  shield: { ...plain, name: 'The wall', gain: 'Hits from the front cost half and do not throw him.', pay: 'Slow. Hits from behind cost half as much again.', run: 0.8, jump: 0.88, second: 0.9, tall: 2.5, reach: 0.1, front: 0.5, behind: 1.5 },
};
export const FORM = { on: true, now: 'sword', was: true };
export const body = () => BODIES[FORM.on ? FORM.now : 'sword'];
const set = b => { SCALE.run = OWN.run * b.run; SCALE.jump = OWN.jump * b.jump; MV.airJumpHeight = OWN.air * b.second / b.jump; MV.accel = OWN.accel * b.grip; MV.decel = OWN.decel * b.grip; MV.airAccel = OWN.airAccel * Math.max(0.5, b.grip); MV.gravityDown = OWN.down * b.fall; MV.maxFall = OWN.max * b.fall; MV.apexMul = b.hang ? OWN.apex * 0.5 : OWN.apex; BODY.stand = b.tall; };
// how high his jumps are (units), and how much of HIGH he has used since he was last on the ground
const FIRST = MV.jumpHeight * OWN.jump, SECOND = OWN.air * OWN.jump; export const HIGH = FIRST + SECOND; let used = 0;
export const leapt = what => { used = what === 'jump' ? FIRST * body().jump : what === 'again' ? used + Math.min(SECOND * body().second, HIGH - used) : 0; return used; };
export const back = () => set(BODIES.sword);   // his own numbers again
// each step of play: the body that goes with what he holds. Says true the moment it changes
export function wear(P){ const w = as(P.weapon), want = FORM.on && BODIES[w] ? w : 'sword'; if (want === FORM.now) return false; FORM.now = want; set(BODIES[want]); return true; }
// is there room for him to be this tall where he is
const room = (P, h) => { for (let y = 0.1; y < h; y += 0.35) for (const d of [-BODY.hw + 0.02, BODY.hw - 0.02]) if (solidAt(P.x + d, P.y + y)) return false; for (const d of [-BODY.hw + 0.02, BODY.hw - 0.02]) if (solidAt(P.x + d, P.y + h)) return false; return true; };
export function move(P){ const b = body();
  // off the ground under a low roof he draws himself in, so growing never puts his head in the rock. (On the ground the game has him stoop)
  BODY.stand = P.grounded || room(P, b.tall) ? b.tall : [OWN.stand, 1.9].find(h => h < b.tall && room(P, h)) || BODY.crouch;
  if (FORM.was && !P.grounded && P.airJumps === 1) P.airJumps = b.air; FORM.was = P.grounded || !!P.mantle || !!P.cling;   // (the motor gives him one as he leaves the ground)
  if (P.grounded || P.mantle || P.cling || P.swim) used = 0; else { const left = HIGH - used; MV.airJumpHeight = Math.max(0.2, Math.min(SECOND * b.second, left)) / SCALE.jump; if (P.airJumps > b.air) P.airJumps = b.air; }   // (changed in the air: no more jumps than the new body has, nor higher in all)
  if (b.leap && !P.grounded && !(P.roll > 0) && !P.art){ const m = MV.run * OWN.run * b.leap; if (Math.abs(P.vx) > m) P.vx = Math.sign(P.vx) * m; }
  if (b.drift && !P.grounded && IN.held.jump && !P.dive && P.vy < -b.drift){ P.vy = -b.drift; P.airTop = Math.min(P.airTop, P.y + 0.5); } }
// what a hit costs this body, and whether it throws him
export function struck(P, n, fromX){ const b = body(), dir = fromX == null ? 0 : Math.sign(fromX - P.x), front = dir === P.face, k = b.front ? dir === 0 ? 1 : front ? b.front : b.behind : b.hurt; return { n: n * k, firm: !!(b.firm || b.front && front || b.rush && Math.abs(P.vx) > MV.run * SCALE.run * 0.85) }; }
