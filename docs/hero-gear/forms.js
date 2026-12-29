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
// a rounded plate, drawn pixel by pixel at its own size: its edge as [row, left, right] marks, its bands (each band catches
// the light along its top and is dark along its foot), and any pixels set by hand afterwards ([x, y, letters])
const RAMP = { steel: 'tuvvwwxxyy', hide: 'defffggggy', dark: 'wxxxyyyyyy' };
export function plate({ at, marks, bands = [], mat = 'steel', lit = 0.3, set = [] }){ const h = marks[marks.length - 1][0] + 1, w = Math.max(...marks.map(m => m[2])) + 1, rows = [], cut = [0, ...bands.map(b => b[0] ?? b), h], mats = [mat, ...bands.map(b => b[1] || mat)];
  for (let y = 0; y < h; y++){ let i = 0; while (i < marks.length - 2 && marks[i + 1][0] <= y) i++; const a = marks[i], b = marks[i + 1] || a, k = b[0] === a[0] ? 0 : (y - a[0]) / (b[0] - a[0]), l = Math.round(a[1] + (b[1] - a[1]) * k), r = Math.round(a[2] + (b[2] - a[2]) * k); let n = 0; while (cut[n + 1] <= y) n++; const y0 = cut[n], y1 = cut[n + 1], v = y1 - y0 < 2 ? 0 : (y - y0) / (y1 - y0 - 1); let o = '';
    for (let x = 0; x < w; x++){ if (x < l || x > r){ o += '.'; continue; } const u = r === l ? 0 : (x - l) / (r - l) * 2 - 1, d = Math.abs(u - lit) / (1 + Math.abs(lit)); let q = 0.12 + d * d * 0.62 + v * v * 0.34 + (v < 0.2 && y1 - y0 > 3 ? 0.06 : 0); if (n < cut.length - 2 && y === y1 - 1) q = Math.max(q, 0.82); o += RAMP[mats[n]][Math.max(0, Math.min(9, Math.floor(q * 10)))]; } rows.push(o); }
  for (const [x, y, t] of set) rows[y] = [...rows[y]].map((c, i) => i >= x && i < x + t.length && t[i - x] !== '.' ? t[i - x] : c).join('');
  return [...at, ...rows]; }
const plain = { leg: 1, back: 1, arm: 1, stance: 1, hunch: 0, grow: {}, p: {}, cape: [1, 1, 1], extra: [] };
const F = o => ({ ...plain, ...o });
export const FORMS = {
  sword: F({ id: 'sword' }),
  // the giant: a wedge. A head no bigger than his own, set low and forward between the shoulders; a great barrel of a
  // chest and back; long heavy arms, big fists; thick legs, shorter than the rest of him asks for
  greatsword: F({ id: 'greatsword', leg: 1.86, back: 2.12, arm: 1.96, ankle: 2, stance: 1.8, spread: 6, sink: 3, hunch: 0.18, neck: [7, -4.5], sit: [-3, -0.5], over: 1, cape: [1.75, 2.2, 1], tool: 12,
    grow: { great: [12, 3], greatE: [12, 0], sash: [1, 6], elbow: [4, 4], knee: [4, 4] },
    p: { chest: plate({ at: [12, 23], lit: 0.45, marks: [[0, 7, 17], [2, 3, 21], [5, 0, 24], [10, 0, 25], [15, 3, 21], [19, 7, 17], [25, 7, 17]], bands: [14, [19, 'dark']], set: [[18, 3, 'y'], [18, 4, 'y'], [19, 5, 'y'], [19, 6, 'y'], [18, 7, 'y'], [18, 8, 'y'], [17, 9, 'y'], [17, 10, 'y'], [16, 11, 'y'], [16, 12, 'y']] }),
      chestF: plate({ at: [15, 23], lit: 0.1, marks: [[0, 7, 23], [2, 2, 28], [6, 0, 30], [11, 3, 27], [17, 9, 21], [25, 9, 21]], bands: [14, [19, 'dark']] }),
      shoulder: plate({ at: [9, 7.5], marks: [[0, 6, 11], [1, 3, 14], [3, 1, 16], [6, 0, 17], [11, 0, 18], [15, 2, 17], [17, 4, 15]], bands: [9, 13], set: [[4, 8, 't'], [14, 8, 'u'], [4, 12, 'u'], [14, 12, 'v']] }),
      arm: plate({ at: [5.5, 2], marks: [[0, 1, 9], [3, 0, 10], [10, 1, 10], [16, 2, 9]], bands: [[12, 'hide']] }),
      fore: plate({ at: [6, 1.5], marks: [[0, 2, 9], [3, 0, 11], [9, 1, 11], [12, 1, 11], [16, 1, 11], [18, 3, 9]], bands: [[11, 'hide']], set: [[2, 11, 'dddddd']] }),
      thigh: plate({ at: [6.5, 2.5], marks: [[0, 1, 11], [4, 0, 12], [11, 1, 11], [16, 2, 10]], bands: [[11, 'dark']] }),
      shin: plate({ at: [5, 1.5], marks: [[0, 1, 8], [3, 0, 9], [9, 1, 9], [14, 1, 9]], bands: [[9, 'hide']], set: [[1, 9, 'ddddddd']] }),
      foot: plate({ at: [5, 1], mat: 'hide', marks: [[0, 0, 9], [2, 0, 11], [4, 0, 13]] }),
      hip: plate({ at: [6.5, 4], mat: 'hide', marks: [[0, 1, 12], [2, 0, 13], [8, 2, 11]], bands: [[3, 'dark']] }), hipF: plate({ at: [8.5, 4], mat: 'hide', lit: 0, marks: [[0, 1, 15], [2, 0, 16], [8, 2, 14]], bands: [[3, 'dark']] }),
      tasset: plate({ at: [5, 0], marks: [[0, 1, 9], [4, 0, 10], [12, 1, 9]], bands: [6] }) } }),
  // the block: no neck to speak of, a slab on his back, legs like posts
  hammer: F({ id: 'hammer', leg: 0.76, back: 1.08, arm: 1.2, ankle: 1, stance: 1.6, spread: 4, sink: 1, hunch: 0.16, neck: [4.5, -3], sit: [-2, 0], over: 1, cape: [0.75, 1.7, 1], grow: { elbow: [2, 2], knee: [2, 1] },
    p: { chest: plate({ at: [10, 12], lit: 0.45, marks: [[0, 5, 14], [2, 1, 19], [4, 0, 20], [9, 0, 20], [12, 2, 18]], bands: [7, [10, 'dark']] }), chestF: plate({ at: [12, 12], lit: 0.1, marks: [[0, 5, 18], [2, 1, 22], [4, 0, 23], [9, 0, 23], [12, 2, 21]], bands: [7, [10, 'dark']] }),
      shoulder: plate({ at: [6.5, 5], marks: [[0, 4, 9], [1, 2, 11], [3, 0, 13], [7, 0, 13], [9, 1, 12]], bands: [6], set: [[3, 5, 't'], [10, 5, 'u']] }), arm: plate({ at: [4.5, 1.5], marks: [[0, 1, 7], [2, 0, 8], [9, 1, 8]] }),
      fore: plate({ at: [5, 1], marks: [[0, 1, 8], [2, 0, 9], [6, 0, 9], [10, 1, 9], [11, 2, 8]], bands: [[6, 'hide']] }), thigh: plate({ at: [5, 2], marks: [[0, 1, 9], [2, 0, 9], [8, 1, 9]] }), shin: plate({ at: [4.5, 1], marks: [[0, 0, 7], [2, 0, 8], [7, 0, 8]], bands: [[4, 'hide']] }),
      foot: plate({ at: [4.5, 0.5], mat: 'hide', marks: [[0, 0, 8], [1, 0, 9], [3, 0, 11]] }), hip: plate({ at: [8, 3], mat: 'hide', marks: [[0, 0, 15], [5, 2, 14]], bands: [[2, 'dark']] }), hipF: plate({ at: [9, 3], mat: 'hide', lit: 0, marks: [[0, 0, 17], [5, 2, 15]], bands: [[2, 'dark']] }), tasset: plate({ at: [4, 0], marks: [[0, 0, 8], [6, 1, 7]], bands: [3] }) }, extra: ['hump'] }),
  // on stilts: thin, most of him leg
  spear: F({ id: 'spear', leg: 1.9, back: 1, arm: 1.2, stance: 1.15, cape: [1.15, 0.75, 1],
    grow: { chest: [-1, 0], chestF: [-2, 0], shoulder: [-2, 0], arm: [-1, 1], fore: [0, 1], thigh: [-2, 7], shin: [-1, 6], hip: [-1, 0], hipF: [-2, 0] }, extra: ['spurs'] }),
  // the beast: low, long in the arm, spined down the back
  hooks: F({ id: 'hooks', leg: 0.7, back: 0.92, arm: 1.34, stance: 1.7, hunch: 0.72, cape: [0.42, 0.7, 1.7],
    grow: { chest: [0, -1], chestF: [0, -1], shoulder: [-1, 0], arm: [-1, 2], fore: [1, 2], thigh: [1, -2], shin: [-1, -2] }, p: { foot: [2, 0.5, 'gffe....', 'gfffeu..', 'ggffftut'] }, extra: ['spines'] }),
  // one great arm, wound in the chain; the rest of him is what carries it
  flail: F({ id: 'flail', leg: 1.06, back: 1.2, arm: 1.3, stance: 1.3, spread: 3, sink: 1, hunch: 0.18, neck: [3.5, -2], sit: [-1.5, 0], over: 1, cape: [0.9, 1.1, 1.4],
    grow: { thigh: [2, 1], shin: [1, 1], arm: [0, 2], fore: [0, 2], hip: [1, 0], hipF: [1, 0] },
    p: { chest: plate({ at: [7, 13], lit: 0.45, marks: [[0, 4, 10], [2, 1, 13], [4, 0, 14], [7, 0, 14], [11, 3, 11], [14, 3, 11]], bands: [8, [11, 'dark']] }), chestF: plate({ at: [9, 13], lit: 0.1, marks: [[0, 4, 14], [2, 1, 17], [6, 0, 18], [11, 4, 14], [14, 4, 14]], bands: [8, [11, 'dark']] }) },
    nearP: { shoulder: plate({ at: [6.5, 5], marks: [[0, 4, 9], [1, 2, 11], [3, 0, 12], [7, 0, 13], [9, 1, 12]], bands: [5, 7], set: [[3, 4, 't'], [10, 4, 'u']] }), arm: plate({ at: [5, 2], marks: [[0, 1, 8], [3, 0, 9], [8, 0, 9], [11, 1, 9]] }), elbow: plate({ at: [4, 4], marks: [[0, 2, 5], [2, 0, 7], [5, 0, 7], [7, 2, 5]] }),
      fore: plate({ at: [6.5, 1.5], marks: [[0, 3, 9], [2, 1, 11], [5, 0, 12], [8, 0, 12], [9, 1, 12], [13, 1, 12], [14, 3, 10]], bands: [[8, 'hide']] }) }, extra: ['bound'] }),
  // hardly there: feathers and bone
  bow: F({ id: 'bow', leg: 1.14, back: 0.82, arm: 1.04, stance: 0.9, cape: [0.7, 0.55, 1.2],
    grow: { chest: [-2, -1], chestF: [-3, -1], shoulder: [-3, -1], arm: [-1, 0], fore: [-1, 0], thigh: [-2, 1], shin: [-1, 0], hip: [-2, 0], hipF: [-3, 0], tasset: [-1, -1] }, extra: ['ruff', 'feathers'] }),
  // the shade: a hood, a long torn cloak, and no feet
  scythe: F({ id: 'scythe', leg: 1.3, back: 1.42, arm: 1.36, stance: 0.8, hunch: 0.24, cape: [1.65, 1.6, 2.1], float: 3,
    grow: { chest: [-1, 4], chestF: [-1, 4], shoulder: [-2, 0], arm: [-2, 2], fore: [-1, 2], hip: [-1, 0], hipF: [-1, 0], rag: [0, 4] }, hide: ['foot', 'shin', 'knee', 'tasset', 'thigh'], extra: ['hood', 'rags'] }),
  // the wall: broad, square, shut up to the chin
  shield: F({ id: 'shield', leg: 1.06, back: 1.42, arm: 1.2, ankle: 1, stance: 1.5, spread: 4, sink: 1.5, hunch: 0.06, neck: [3.5, -3], sit: [-2.5, 0], over: 1, cape: [1.15, 1.8, 1], grow: { elbow: [2, 2], knee: [2, 2], shield: [4, 6] },
    p: { chest: plate({ at: [9, 15], lit: 0.45, marks: [[0, 4, 13], [2, 1, 17], [4, 0, 18], [11, 1, 17], [16, 3, 15]], bands: [5, 9, [13, 'dark']] }), chestF: plate({ at: [11, 15], lit: 0.1, marks: [[0, 4, 17], [2, 1, 20], [4, 0, 21], [11, 1, 20], [16, 3, 18]], bands: [5, 9, [13, 'dark']] }),
      shoulder: plate({ at: [6.5, 5.5], marks: [[0, 3, 10], [1, 1, 12], [3, 0, 13], [9, 0, 13], [12, 1, 12]], bands: [4, 8], set: [[3, 3, 't'], [10, 3, 'u'], [3, 7, 'u'], [10, 7, 'v']] }), arm: plate({ at: [4.5, 1.5], marks: [[0, 1, 7], [2, 0, 8], [10, 1, 8]] }),
      fore: plate({ at: [4.5, 1], marks: [[0, 1, 7], [2, 0, 8], [6, 1, 8], [7, 0, 8], [10, 1, 8], [11, 2, 7]], bands: [[7, 'hide']] }), thigh: plate({ at: [5, 2], marks: [[0, 1, 9], [2, 0, 9], [10, 1, 8]] }), shin: plate({ at: [4, 1], marks: [[0, 0, 6], [2, 0, 7], [9, 0, 7]], bands: [[5, 'hide']] }),
      foot: plate({ at: [4, 0.5], mat: 'hide', marks: [[0, 0, 7], [1, 0, 8], [3, 0, 10]] }), hip: plate({ at: [7, 3.5], mat: 'hide', marks: [[0, 0, 13], [6, 2, 12]], bands: [[3, 'dark']] }), hipF: plate({ at: [8, 3.5], mat: 'hide', lit: 0, marks: [[0, 0, 15], [6, 2, 13]], bands: [[3, 'dark']] }), tasset: plate({ at: [4, 0], marks: [[0, 0, 7], [4, 0, 8], [9, 1, 7]], bands: [4] }) } }),
};
// a blade made longer: columns put in between the guard and the point, so the grip stays in his hand
export function longer(d, [dw, dh]){ let [ax, ay, ...rows] = d; const w = rows[0].length, a = Math.floor(w * 0.45), b = w - 6; for (let i = 0; i < dw; i++){ const at = Math.floor(b - (b - a) * (i + 0.5) / dw); rows = rows.map(q => q.slice(0, at) + q[at] + q.slice(at)); } for (let i = 0; i < dh; i++){ const at = Math.floor(rows.length * (i + 1) / (dh + 1)); rows.splice(at, 0, rows[at]); if (at <= ay) ay++; } return [ax, ay, ...rows]; }
// a piece with columns and rows put in (or taken out) along its middle, so that its edge and its light stay as drawn
export function grown(d, [dw, dh] = [0, 0]){ let [ax, ay, ...rows] = d; const w = rows[0].length, h = rows.length, pick = (n, k) => { const o = Array.from({ length: n }, (_, i) => i); if (k > 0) for (let i = k - 1; i >= 0; i--){ const at = Math.min(n - 2, Math.max(1, Math.floor(1 + (i + 0.5) * (n - 2) / k))); o.splice(o.indexOf(at), 0, at); } for (let i = 0; i < -k && o.length > 2; i++) o.splice(o.length >> 1, 1); return o; };
  const C = pick(w, dw), R = pick(h, dh); rows = R.map(y => C.map(x => rows[y][x]).join('')); return [ax + (C.length - w) / 2, ay > h * 0.7 ? ay + R.length - h : ay > h * 0.3 ? ay + (R.length - h) / 2 : ay, ...rows]; }
