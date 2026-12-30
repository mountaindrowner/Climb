// The weapon trial: the nine weapons as docs/weapon-balance-sheet.md proposes them, made out of the hero's drawn moves
// (docs/hero-gear). A blow lands when its drawing lands. Nothing here is in the game players get: trial.html opens it.
// Every number the sheet asks for is in KIT: `blows` is what each of the three presses does, hit by hit.
import { MOVES, COMBOS } from '../../../docs/hero-gear/moves.js';
import { ARTS } from '../../../docs/hero-gear/arts.js';

// low: down and attack. rise: up and attack. own: the ember key. (all three are his own attacks from the gear page)
export const KIT = {
  sword: { name: 'Sword', rule: 'Answer', say: 'Block at the last moment. Your next three cuts do double.', price: 'Ordinary reach.', dps: 3, blows: [[1], [1], [1, 1, 1]], low: 'thrust', rise: 'rise', own: 'draw' },
  greatsword: { name: 'Greatsword', rule: 'Hold it', say: 'Keep attack held and it charges, to two and a half times the blow. Small hits do not stop you while it does.', price: 'Slow to start and to stop.', dps: 3, blows: [[4], [2, 2], [2, 4]], low: 'haul', rise: 'plant', own: 'whirl', hold: true, heavy: { wide: true, knock: 0.8, stagger: 0.35 } },
  hammer: { name: 'Hammer', rule: 'Break', say: 'Every blow shakes the ground, and small things standing near lose their footing. The third goes through any guard.', price: 'Slow. You cannot turn once you swing.', dps: 4, blows: [[4], [1.5, 3.5], [7.5]], low: 'quarry', rise: 'loft', own: 'wheel', set: true, heavy: { wide: true, knock: 1.2, stagger: 0.4 } },
  spear: { name: 'Spear', rule: 'Meet it', say: 'Double to anything that is attacking or charging.', price: 'A narrow line, and only the shaft up close.', dps: 3, blows: [[1.5], [1.5], [0.8, 0.8, 0.8, 0.8]], low: 'flurry', rise: 'pole', own: 'cast', heavy: { narrow: true } },
  hooks: { name: 'Hooks', rule: 'Frenzy', say: 'Every five cuts without being hit adds damage, three times over. One hit loses it all.', price: 'The shortest reach. No block.', dps: 3, blows: [[0.8, 0.8], [0.8, 0.8, 0.8], [1.2, 1.2]], low: 'sawroll', rise: 'drill', own: 'haulover', guard: false },
  flail: { name: 'Flail', rule: 'The tip', say: 'The last stretch of the chain does double and stops them still.', price: 'Nothing up close.', dps: 2.5, blows: [[1.5], [1, 1], [0.8, 0.8, 0.8, 0.8]], low: 'comet', rise: 'windmill', own: 'quarters' },
  bow: { name: 'Bow', rule: 'Bring it down', say: 'A flying thing hit by the third shot, or by the rain (up and attack), falls and lies stunned.', price: 'The lowest damage. No embers.', dps: 2, blows: [[1], [1, 1], [3]], low: 'slide', rise: 'rain', own: 'fan' },
  scythe: { name: 'Scythe', rule: 'Reap', say: 'It pulls them in, and each one it finishes gives three embers.', price: 'Weak until they are half beaten.', dps: 2.5, blows: [[1.5, 0.5], [0.8, 0.8, 0.8], [1, 2.2]], low: 'harvest', rise: 'moon', own: 'reel', heavy: { wide: true } },
  shield: { name: 'Sword and shield', rule: 'Walk behind it', say: 'You can walk with it up. Each hit it stops makes your next blow stronger, three times over.', price: 'The lowest damage in the hand.', dps: 2, blows: [[1], [1], [1.15, 1.15]], low: 'ram', rise: 'drop', own: 'guard', walk: 0.75, trim: 0.35 },
};
export const ORDER = Object.keys(KIT);
export const FAST = { hammer: 1 };

// a drawn move as one of his swings: wind up to the first moment it lands, live to the last, the rest is recovery
function swing(w, id, dmg, free){
  const D = MOVES[id], K = KIT[w], at = [];
  for (const h of D.hits || []) at.push({ ...h, k: 'cut' });
  for (const [t, pow, a = 0] of D.shoot || []) at.push({ t, pow, a, k: 'shot' });
  if (D.throw) at.push({ t: D.throw[0], to: D.throw[1], pow: 2, k: 'throw', what: 'shield', far: 104 });
  if (D.fling) at.push({ t: D.fling[0], to: D.fling[1], pow: 3, k: 'throw', what: D.fling[2], far: D.fling[3], stays: D.fling[2] === 'spear' });
  if (D.rain) at.push({ t: D.rain[0], pow: 5, n: D.rain[1], k: 'rain' });
  if (D.rocks) at.push({ t: D.rocks[0], pow: 3, n: D.rocks[1], k: 'rocks' });
  at.sort((a, b) => a.t - b.t);
  const pow = at.reduce((s, h) => s + h.pow, 0);
  if (Array.isArray(dmg)) at.forEach((h, i) => { h.dmg = dmg[Math.min(i, dmg.length - 1)] * (h.k === 'throw' ? 1 : 1); }); else at.forEach(h => { h.dmg = Math.round(dmg * h.pow / pow * 10) / 10; });
  const t0 = at[0].t, t1 = at[at.length - 1].t + 0.05, chain = D.chain || D.end;
  return { move: id, at, wind: t0, active: t1 - t0, rec: Math.max(0.05, D.end - t1), next: Math.max(0.02, chain - t1), free: Math.max(0.05, free ? (D.end - t1) * 0.5 : chain - t1 + 0.02), lunge: 0, dmg: 1, end: D.end, big: !!D.big, trim: K.trim || 0 };
}
export function build(ARMS, BLADE){
  for (const w of ORDER){ const K = KIT[w], ids = COMBOS[w];
    ARMS[w] = { ...BLADE, id: w, name: K.name, title: K.name, pre: '', icon: { greatsword: 'blade', sword: 'blade' }[w] || 'blade', dash: null, down: null, digs: false, shoots: false, ring: 0, near: 0, round: false, narrow: false, reach: 2.4, guard: K.guard, walk: K.walk,
      combo: ids.map((id, i) => swing(w, id, i === 2 && w === 'shield' ? [2.3] : K.blows[i], i === 2)),
      low: swing(w, K.low, K.dps * MOVES[K.low].end * 1.1, true), rise: swing(w, K.rise, K.dps * MOVES[K.rise].end * 1.1, true), own: swing(w, K.own, K.dps * MOVES[K.own].end * 1.5, true), from: null }; }
}
// what it does a second with nothing but presses, on something that stands still (the sheet's plain column)
export const plain = w => { const c = COMBOS[w].map(id => MOVES[id]), t = c[0].chain + c[1].chain + c[2].end; return KIT[w].blows.flat().reduce((a, b) => a + b, 0) / t; };
export const artOf = (w, id) => (ARTS[w].find(a => a[0] === id) || [])[1] || id;
