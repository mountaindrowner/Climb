// The side view's regions, played with the real motor (tests/helpers/reach.mjs): from every place he can stand, the
// inputs a player has run through stepPlayer, and where he comes to rest is somewhere he can get to. Each region is
// played with the gifts he has when he first comes to it (the keepers below it) and with every gift:
//   - with what he has on arrival: every room not behind a gate, the shrine, the stage and the way out are reached
//     without a hurt. (No region may need a gift he is only given above it.)
//   - with every gift: every room is reached
//   - a room behind a gate (a wing) is shut without that gift, every other gift in hand
//   - and both ways, nowhere he can get to is a place he cannot get back out of toward where the region leads
//   - a fall raises him at the region's raising water, near where he comes in; from it, its keeper (or the way on) is a
//     real walk back but not a punishing one: within RUNBACK seconds at a run (phase 2: one raising pool a region)
// (A keeper's own gift is never needed to reach it: the first test plays each region without it.) tools/gifts-report.mjs
// writes what each gift opens from the same graphs, to docs/gifts-report.md
// (The four files, side-physics, -b, -c and -d, take the regions between them, so that they run side by side.)
import { play } from './helpers/physics.mjs';
play(0, 0);
