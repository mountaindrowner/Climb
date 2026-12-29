// His nine bodies: one for each thing he can carry. A form is lengths (how long his legs, back and arms are against his
// own), pieces made thicker or thinner a column at a time (never scaled: docs/cast.md, rule 2), and a few pieces of its
// own. His mask and his red scarf are the same in all of them, so it is always him.
//   leg, back, arm: lengths. stance: how far apart he stands. hunch: bent forward (radians). grow: piece -> [columns,
//   rows]; `near`: the same for his sword arm only. cape: [how long, how wide, how torn]. p: pieces drawn afresh.
// The letters are colours (hero-rig.js, PAL); an armour's own colours go over them.
const BIG = { horn: [2, 9, '......t', '.....tu', '.....tu', '....tuv', '....tuv', '...tuvw', '..tuvw.', '.uuvwx.', 'uvvwwx.', 'vwwwx..'], spine: [6.5, 4, 't.......', 'tuu.....', '.uuvv...', '..vuvvw.', '...wvvwx', '....wwxx', '.....xx.'],
  hump: [5.5, 5, '...wvvuu...', '..wvvuuvw..', '.xwvuuuvvw.', 'xwwvuuvvwwx', 'xwwvvvvvwwx', 'zxxwwwwwxxz', 'yxwvvvvvwxy', '.yxxwwwxxy.'],
  gorget: [3.5, 7, '.....uv', '....wut', '....wut', '...xwut', '..xwwvt', '.xwwvuv', 'xxwwvvw', '.yxxwx.'],
  ruff: [5, 3, '..u..u.u..', '.uv.uvuvu.', 'uvwuvwvwvu', 'vwxvwxwxwv', '.x..x.x.x.'], plume: [12.5, 2, 'u............', 'vuuu.........', '.vvuuuuu.....', '..wvvvuuuuuuu', '....wwvvvvvvv', '.......wwww..'],
  hood: [8, 12, '......xx.....', '....xxwwxx...', '...xwwxxyyx..', '..xwxxyyyyyx.', '.xwxxyyyyyyy.', '.xwxyyyyyyy..', 'xwxxyyyyyy...', 'xwxyyyyyy....', 'xwxyyyyyy....', 'xwxxyyyyy....', '.xwxxyyyyy...', '.xwwxxyyyyx..', '..xxwxxyyxx..', '...xxxxxxx...'],
  rag: [3.5, 1, '.xwwxx.', 'xwxxxyx', 'xwxyxyx', 'xwxyxyy', 'xxxyxyy', 'xwxyyxy', 'xwxyyxy', 'xxyyyxy', 'xxyyyyy', 'xxyxyy.', 'xyyxyy.', 'xyyxyy.', 'xyyxy..', '.yyxy..', '.yyyy..', '.y.yy..', '.y.y...', '...y...'],
  spur: [1.5, 4.5, '.....t', '....tu', '..uuv.', 'uvvw..', 'vwwx..', '.xx...'], pads: [3, 3, '.wvuw..', 'xwvuuw.', 'xwvvuv.', 'xxwvvw.', '.zxxz..'] };
export const PIECES = BIG;
const plain = { leg: 1, back: 1, arm: 1, stance: 1, hunch: 0, grow: {}, p: {}, cape: [1, 1, 1], extra: [] };
const F = o => ({ ...plain, ...o });
export const FORMS = {
  sword: F({ id: 'sword' }),
  // the giant: half as tall again as himself, and all of him: head, hands, boots and blade. Horned at the shoulder
  greatsword: F({ id: 'greatsword', leg: 1.6, back: 1.72, arm: 1.6, ankle: 1, stance: 1.5, hunch: 0.12, cape: [1.45, 1.8, 1], tool: 12,
    grow: { chest: [6, 8], chestF: [8, 8], shoulder: [4, 3], arm: [3, 5], fore: [4, 5], thigh: [3, 5], shin: [3, 4], hip: [4, 2], hipF: [5, 2], collar: [2, 1], collarF: [2, 1], elbow: [2, 2], knee: [2, 1], tasset: [2, 4], foot: [2, 1], sash: [1, 5], head: [2, 2], headF: [2, 2], headB: [2, 2], horn: [1, 3], great: [12, 3], greatE: [12, 0] }, extra: ['horns'] }),
  // the block: no neck to speak of, a slab on his back, legs like posts
  hammer: F({ id: 'hammer', leg: 0.66, back: 1, arm: 1.12, stance: 1.7, hunch: 0.12, cape: [0.7, 1.3, 1],
    grow: { chest: [7, 0], chestF: [7, 0], shoulder: [4, 2], arm: [3, 1], fore: [5, 1], thigh: [4, -2], shin: [4, -2], hip: [6, 1], hipF: [4, 1], collar: [2, 0], elbow: [2, 1], knee: [2, 1], tasset: [2, 0], foot: [2, 1] }, extra: ['hump'] }),
  // on stilts: thin, most of him leg
  spear: F({ id: 'spear', leg: 1.9, back: 1, arm: 1.2, stance: 1.15, cape: [1.15, 0.75, 1],
    grow: { chest: [-1, 0], chestF: [-2, 0], shoulder: [-2, 0], arm: [-1, 1], fore: [0, 1], thigh: [-2, 7], shin: [-1, 6], hip: [-1, 0], hipF: [-2, 0] }, extra: ['spurs', 'plume'] }),
  // the beast: low, long in the arm, spined down the back
  hooks: F({ id: 'hooks', leg: 0.7, back: 0.92, arm: 1.34, stance: 1.7, hunch: 0.72, cape: [0.42, 0.7, 1.7],
    grow: { chest: [0, -1], chestF: [0, -1], shoulder: [-1, 0], arm: [-1, 2], fore: [1, 2], thigh: [1, -2], shin: [-1, -2] }, p: { foot: [2, 0.5, 'gffe....', 'gfffeu..', 'ggffftut'] }, extra: ['spines'] }),
  // one great arm, wound in the chain; the rest of him is what carries it
  flail: F({ id: 'flail', leg: 1.06, back: 1.2, arm: 1.2, stance: 1.3, hunch: 0.12, cape: [0.85, 1, 1.4],
    grow: { chest: [3, 2], chestF: [4, 2], thigh: [2, 1], shin: [1, 1], shoulder: [-1, 0], hip: [1, 0], hipF: [1, 0] }, near: { shoulder: [8, 5], arm: [6, 2], fore: [8, 3], elbow: [5, 4] }, extra: ['bound'] }),
  // hardly there: feathers and bone
  bow: F({ id: 'bow', leg: 1.14, back: 0.82, arm: 1.04, stance: 0.9, cape: [0.7, 0.55, 1.2],
    grow: { chest: [-2, -1], chestF: [-3, -1], shoulder: [-3, -1], arm: [-1, 0], fore: [-1, 0], thigh: [-2, 1], shin: [-1, 0], hip: [-2, 0], hipF: [-3, 0], tasset: [-1, -1] }, extra: ['ruff', 'feathers'] }),
  // the shade: a hood, a long torn cloak, and no feet
  scythe: F({ id: 'scythe', leg: 1.3, back: 1.42, arm: 1.36, stance: 0.8, hunch: 0.24, cape: [1.65, 1.6, 2.1], float: 3,
    grow: { chest: [-1, 4], chestF: [-1, 4], shoulder: [-2, 0], arm: [-2, 2], fore: [-1, 2], hip: [-1, 0], hipF: [-1, 0], rag: [0, 4] }, hide: ['foot', 'shin', 'knee', 'tasset', 'thigh'], extra: ['hood', 'rags'] }),
  // the wall: broad, square, shut up to the chin
  shield: F({ id: 'shield', leg: 1.04, back: 1.36, arm: 1.14, stance: 1.6, hunch: 0.02, cape: [1.1, 1.6, 1],
    grow: { chest: [8, 4], chestF: [9, 4], shoulder: [5, 4], arm: [3, 1], fore: [3, 1], thigh: [4, 1], shin: [4, 1], hip: [5, 1], hipF: [5, 1], knee: [2, 1], tasset: [4, 4], foot: [2, 0], elbow: [2, 2], shield: [4, 6] }, extra: ['gorget'] }),
};
// a blade made longer: columns put in between the guard and the point, so the grip stays in his hand
export function longer(d, [dw, dh]){ let [ax, ay, ...rows] = d; const w = rows[0].length, a = Math.floor(w * 0.45), b = w - 6; for (let i = 0; i < dw; i++){ const at = Math.floor(b - (b - a) * (i + 0.5) / dw); rows = rows.map(q => q.slice(0, at) + q[at] + q.slice(at)); } for (let i = 0; i < dh; i++){ const at = Math.floor(rows.length * (i + 1) / (dh + 1)); rows.splice(at, 0, rows[at]); if (at <= ay) ay++; } return [ax, ay, ...rows]; }
// a piece with columns and rows put in (or taken out) along its middle, so that its edge and its light stay as drawn
export function grown(d, [dw, dh] = [0, 0]){ let [ax, ay, ...rows] = d; const w = rows[0].length, h = rows.length, pick = (n, k) => { const o = Array.from({ length: n }, (_, i) => i); if (k > 0) for (let i = k - 1; i >= 0; i--){ const at = Math.min(n - 2, Math.max(1, Math.floor(1 + (i + 0.5) * (n - 2) / k))); o.splice(o.indexOf(at), 0, at); } for (let i = 0; i < -k && o.length > 2; i++) o.splice(o.length >> 1, 1); return o; };
  const C = pick(w, dw), R = pick(h, dh); rows = R.map(y => C.map(x => rows[y][x]).join('')); return [ax + (C.length - w) / 2, ay > h * 0.7 ? ay + R.length - h : ay > h * 0.3 ? ay + (R.length - h) / 2 : ay, ...rows]; }
