// The minibosses (phase 21, docs/phase21-sheet.md): one in each level, in an arena of its own. By level: the maker, which
// is given the scene and the renderer and gives back what main.js runs:
//   id, name, room       who it is (G.mini[id]: it has fallen; G.minimet[id]: he has met it), and its arena
//   st                   'asleep' (at its own work; it has not seen him), 'fight', 'die', 'dead'
//   step, strike, slam   as a keeper's are (keepers.js). hud: its bar, while it fights
//   near(P)              he is in its arena
//   dead                 what is said when it has fallen
// None shuts its room: he can leave, and then it goes back to its work, whole.
import { makeHauler } from './hauler.js';
import { drawHauler } from './hauler-draw.js';
import { makePrecentor } from './precentor.js';
import { drawPrecentor } from './precentor-draw.js';
import { makeRoped } from './roped.js';
import { drawRoped } from './roped-draw.js';
import { makeLookout } from './lookout.js';
import { drawLookout } from './lookout-draw.js';
import { makeTopiary } from './topiary.js';
import { drawTopiary } from './topiary-draw.js';
import { makeShotfirer } from './shotfirer.js';
import { drawShotfirer } from './shotfirer-draw.js';
import { makeHoistman } from './hoistman.js';
import { drawHoistman } from './hoistman-draw.js';
import { makeGeode } from './geode.js';
import { drawGeode } from './geode-draw.js';
import { makeLid } from './lid.js';
import { drawLid } from './lid-draw.js';
import { makeShiftboss } from './shiftboss.js';
import { drawShiftboss } from './shiftboss-draw.js';
import { makeNightlantern } from './nightlantern.js';
import { drawNightlantern } from './nightlantern-draw.js';
export const MINIS = { 0: (scene, R) => makeHauler(scene, R, drawHauler), 1: (scene, R) => makePrecentor(scene, R, drawPrecentor), 2: (scene, R) => makeRoped(scene, R, drawRoped),
  3: (scene, R) => makeLookout(scene, R, drawLookout), 4: (scene, R) => makeTopiary(scene, R, drawTopiary), 5: (scene, R) => makeNightlantern(scene, R, drawNightlantern),
  6: (scene, R) => makeShiftboss(scene, R, drawShiftboss), 7: (scene, R) => makeGeode(scene, R, drawGeode), 8: (scene, R) => makeLid(scene, R, drawLid), 9: (scene, R) => makeHoistman(scene, R, drawHoistman), 10: (scene, R) => makeShotfirer(scene, R, drawShotfirer) };
export const MINI_IDS = ['hauler', 'precentor', 'roped', 'lookout', 'topiary', 'shotfirer', 'hoistman', 'geode', 'lid', 'shiftboss', 'nightlantern'];
