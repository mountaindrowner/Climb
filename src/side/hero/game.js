// The new hero in the game players get (build 145). main.js brings this in; it turns him on, gives the game's six weapons
// his moves, and ties his drawing, his blows and his bodies to the running game. The test page (trial.html) has turned
// itself on before this is read, and is left alone. ?hero=old: the hero he was, for setting the two side by side.
import { TRIAL } from '../trial-hook.js';
import { HITS } from '../hits.js';
import { ARMS } from '../motor.js';
import { dress } from './weapons.js';
import { S, wire, swapTo } from './blows.js';
import { wireHero } from './draw.js';
import { weaponIcon } from './icon.js';
import * as IMP from './impact.js';
import * as FORMS from './bodies.js';

if (!TRIAL.on && !(typeof location !== 'undefined' && /[?&]hero=old\b/.test(location.search))) begin();
export function begin(){
  TRIAL.hero = HITS.on = true; dress(ARMS); let X = null;
  TRIAL.boot = x => { X = x; wire(X); wireHero(X); window.__hero = { S, X, FORMS, IMP, ARMS }; };
  TRIAL.icon = weaponIcon;
  // round the weapons he has: the sword, then each a keeper has left him, in the order he got them. In the middle of a
  // string of blows too: the next blow of the string is the new weapon's
  TRIAL.more = e => { if (e.type !== 'swap') return false; const P = X.P, order = ['blade', ...(X.G.arms || [])]; if (order.length < 2) return false; const to = order[(Math.max(0, order.indexOf(P.weapon)) + 1) % order.length];
    swapTo(P, to); X.G.wield = to; X.store(); X.sfx.block(); X.sfx.whoosh(); X.fx.ring({ x: P.x, y: P.y + 1.2 }, 0xffd27a); X.banner('', ARMS[to].title, 1.4); return true; };
  // over the play: the marks his blows leave, and by the weapon's picture how far he is with what it asks for
  TRIAL.hud = (H, W, HH, project) => { const P = X.P; if (!P) return; IMP.hud(H, W, HH, project); if (X.paused || P.hp <= 0) return; const [n, of] = pips(P); for (let i = 0; i < of; i++){ H.px('#181425', 6 + i * 6, 49, 5, 3); H.px(i < n ? '#feae34' : '#3a4466', 7 + i * 6, 50, 3, 1); } };
}
// the sword's answers after a block just in time; the hooks' frenzy; how far down their string the hammer and the bow are
const pips = P => { switch (P.weapon){ case 'blade': return S.answer ? [S.answer, 3] : [0, 0]; case 'thorns': return S.frenzy || S.cuts > 1 ? [S.frenzy, 3] : [0, 0]; case 'spade': case 'bow': return P.atk && !P.atk.special ? [P.atk.i + 1, 3] : [0, 0]; } return [0, 0]; };
