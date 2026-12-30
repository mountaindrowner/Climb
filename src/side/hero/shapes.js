// His nine bodies: one for each thing he can carry. A form is lengths (how long his legs, back and arms are against his
// own), pieces made thicker or thinner a column at a time (never scaled: docs/cast.md, rule 2), and a few pieces of its
// own. His mask and his red scarf are the same in all of them, so it is always him.
//   leg, back, arm: lengths. stance: how far apart he stands. hunch: bent forward (radians). grow: piece -> [columns,
//   rows]; `near`: the same for his sword arm only. cape: [how long, how wide, how torn]. p: pieces drawn afresh.
// The letters are colours (hero-rig.js, PAL); an armour's own colours go over them.
const BIG = { horn: [2, 9, '......t', '.....tu', '.....tu', '....tuv', '....tuv', '...tuvw', '..tuvw.', '.uuvwx.', 'uvvwwx.', 'vwwwx..'], spine: [6.5, 4, 't.......', 'tuu.....', '.uuvv...', '..vuvvw.', '...wvvwx', '....wwxx', '.....xx.'],
  hump: [4.5, 3, '..wvvuu..', '.xwvuuvw.', 'xwvvuvvwx', 'zxxwwwxxz', '.yxwwwxy.'],
  gorget: [3.5, 7, '.....uv', '....wut', '....wut', '...xwut', '..xwwvt', '.xwwvuv', 'xxwwvvw', '.yxxwx.'],
  ruff: [5, 3, '..u..u.u..', '.uv.uvuvu.', 'uvwuvwvwvu', 'vwxvwxwxwv', '.x..x.x.x.'], plume: [12.5, 2, 'u............', 'vuuu.........', '.vvuuuuu.....', '..wvvvuuuuuuu', '....wwvvvvvvv', '.......wwww..'],
  hood: [8, 12, '......xx.....', '....xxwwxx...', '...xwwxxyyx..', '..xwxxyyyyyx.', '.xwxxyyyyyyy.', '.xwxyyyyyyy..', 'xwxxyyyyyy...', 'xwxyyyyyy....', 'xwxyyyyyy....', 'xwxxyyyyy....', '.xwxxyyyyy...', '.xwwxxyyyyx..', '..xxwxxyyxx..', '...xxxxxxx...'],
  rag: [3.5, 1, '.xwwxx.', 'xwxxxyx', 'xwxyxyx', 'xwxyxyy', 'xxxyxyy', 'xwxyyxy', 'xwxyyxy', 'xxyyyxy', 'xxyyyyy', 'xxyxyy.', 'xyyxyy.', 'xyyxyy.', 'xyyxy..', '.yyxy..', '.yyyy..', '.y.yy..', '.y.y...', '...y...'],
  spur: [1.5, 4.5, '.....t', '....tu', '..uuv.', 'uvvw..', 'vwwx..', '.xx...'], pads: [3, 3, '.wvuw..', 'xwvuuw.', 'xwvvuv.', 'xxwvvw.', '.zxxz..'] };
// the dwarf's beard: it hangs from under the mask, in one thick plait, with a gold band at the end
Object.assign(BIG, { beard: [3, 0, 'fadba..', 'eabdba.', 'fabadb.', '.eabba.', '.fadab.', '..ebda.', '..fabe.', '..OYO..', '..eba..', '..fae..', '...f...'],
  beardF: [4.5, 0, 'fab...bae', 'eadbabdaf', 'fabdbdbaf', '.eadbdae.', '.fabdbaf.', '..eadae..', '..fabaf..', '..OYYYO..', '...eba...', '...fae...', '....f....'] });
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
  greatsword: F({ id: 'greatsword', leg: 1.96, back: 1.84, arm: 1.8, ankle: 1, stance: 1.7, spread: 5, sink: 2.5, hunch: 0.14, neck: [3.5, -2], sit: [-1.5, -0.5], over: 1, cape: [1.75, 1.5, 1], tool: 12,
    grow: { great: [12, 3], greatE: [12, 0], sash: [0, 6], elbow: [1, 1], knee: [1, 1] },
    p: { chest: plate({ at: [7, 19], lit: 0.45, marks: [[0, 4, 10], [2, 1, 13], [5, 0, 14], [9, 0, 14], [13, 2, 12], [17, 3, 10], [20, 3, 10]], bands: [12, [15, 'dark']], set: [[9, 4, 'y'], [9, 5, 'y'], [8, 6, 'y'], [8, 7, 'y'], [7, 8, 'y'], [7, 9, 'y']] }),
      chestF: plate({ at: [9, 19], lit: 0.1, marks: [[0, 4, 14], [2, 1, 17], [5, 0, 18], [10, 1, 17], [15, 4, 14], [20, 4, 14]], bands: [12, [15, 'dark']], set: [[9, 3, 'y'], [9, 4, 'y'], [9, 5, 'y'], [9, 6, 'y'], [9, 7, 'y'], [9, 8, 'y']] }),
      shoulder: plate({ at: [5.5, 4.5], marks: [[0, 3, 7], [1, 1, 9], [3, 0, 10], [6, 0, 11], [9, 1, 10]], bands: [6], set: [[2, 5, 't'], [9, 5, 'u']] }),
      arm: plate({ at: [3.5, 1.5], marks: [[0, 1, 6], [2, 0, 7], [7, 1, 7], [13, 1, 6]], bands: [[9, 'hide']] }),
      fore: plate({ at: [3.5, 1], marks: [[0, 1, 6], [2, 0, 7], [7, 1, 7], [10, 1, 6], [12, 0, 7], [15, 1, 7]], bands: [[11, 'hide']] }),
      thigh: plate({ at: [4.5, 2], marks: [[0, 1, 8], [3, 0, 8], [9, 1, 8], [15, 2, 7]], bands: [[9, 'dark']] }),
      shin: plate({ at: [3.5, 1], marks: [[0, 1, 6], [3, 0, 7], [9, 1, 6], [13, 1, 6]], bands: [[7, 'hide']], set: [[1, 7, 'ddddd']] }),
      foot: plate({ at: [3.5, 0.5], mat: 'hide', marks: [[0, 0, 6], [2, 0, 9], [3, 0, 10]] }),
      hip: plate({ at: [5, 3], mat: 'hide', marks: [[0, 1, 9], [2, 0, 10], [6, 2, 9]], bands: [[2, 'dark']] }), hipF: plate({ at: [6.5, 3], mat: 'hide', lit: 0, marks: [[0, 1, 11], [2, 0, 12], [6, 2, 10]], bands: [[2, 'dark']] }),
      tasset: plate({ at: [3.5, 0], marks: [[0, 1, 6], [3, 0, 7], [10, 1, 6]], bands: [5] }) } }),
  // the dwarf: short thick legs under a long back, wide in the shoulder and not deep; big gloves and boots, a broad belt
  // with a gold buckle, and his beard
  hammer: F({ id: 'hammer', leg: 0.8, back: 1.36, arm: 1.2, stance: 1.2, spread: 1.6, sink: 0, hunch: 0.03, neck: [2, -1.5], sit: [-0.5, 0], over: 1, cape: [0.85, 1, 1], grow: { knee: [1, 0], sash: [0, -3] },
    p: { chest: plate({ at: [5.5, 14], lit: 0.45, marks: [[0, 3, 8], [2, 1, 10], [4, 0, 11], [9, 0, 11], [14, 1, 10]], bands: [7, 11] }), chestF: plate({ at: [8, 14], lit: 0.1, marks: [[0, 3, 13], [2, 1, 15], [4, 0, 16], [9, 1, 15], [14, 2, 14]], bands: [7, 11] }),
      shoulder: plate({ at: [4, 3.5], marks: [[0, 2, 6], [1, 1, 7], [2, 0, 8], [5, 0, 8], [6, 1, 8]], bands: [4], set: [[2, 3, 'O'], [6, 3, 'O']] }), arm: plate({ at: [3, 1.5], marks: [[0, 1, 4], [2, 0, 5], [8, 1, 5]], bands: [[5, 'hide']] }),
      fore: plate({ at: [3.5, 1], marks: [[0, 1, 5], [2, 1, 6], [4, 0, 7], [6, 0, 7], [7, 0, 7], [10, 1, 7]], bands: [[4, 'hide']], set: [[1, 4, 'ddddd']] }), thigh: plate({ at: [3.5, 1.5], marks: [[0, 1, 6], [2, 0, 7], [7, 1, 6]], mat: 'dark' }), shin: plate({ at: [3, 1], mat: 'hide', marks: [[0, 0, 5], [2, 0, 6], [6, 0, 6]], set: [[0, 0, 'eddde.'], [0, 1, 'geddde']] }),
      foot: plate({ at: [3.5, 0.5], mat: 'hide', marks: [[0, 0, 6], [1, 0, 7], [2, 0, 9]] }), hip: plate({ at: [5, 3], mat: 'hide', marks: [[0, 0, 10], [5, 1, 9]], bands: [[3, 'dark']], set: [[7, 0, 'OYO'], [7, 1, 'OgO'], [7, 2, 'bOb']] }), hipF: plate({ at: [6.5, 3], mat: 'hide', lit: 0, marks: [[0, 0, 12], [5, 1, 11]], bands: [[3, 'dark']], set: [[5, 0, 'OYO'], [5, 1, 'OgO'], [5, 2, 'bOb']] }), tasset: plate({ at: [3, 0], marks: [[0, 0, 5], [5, 1, 4]], bands: [3] }) }, extra: ['beard'] }),
  // on stilts: thin, most of him leg
  spear: F({ id: 'spear', leg: 1.9, back: 1, arm: 1.2, stance: 1.15, cape: [1.15, 0.75, 1],
    grow: { chest: [-1, 0], chestF: [-2, 0], shoulder: [-2, 0], arm: [-1, 1], fore: [0, 1], thigh: [-2, 7], shin: [-1, 6], hip: [-1, 0], hipF: [-2, 0] }, extra: ['spurs'] }),
  // the beast: low, long in the arm, spined down the back
  hooks: F({ id: 'hooks', leg: 0.7, back: 0.92, arm: 1.34, stance: 1.7, hunch: 0.72, cape: [0.42, 0.7, 1.7],
    grow: { chest: [0, -1], chestF: [0, -1], shoulder: [-1, 0], arm: [-1, 2], fore: [1, 2], thigh: [1, -2], shin: [-1, -2] }, p: { foot: [2, 0.5, 'gffe....', 'gfffeu..', 'ggffftut'] }, extra: ['spines'] }),
  // one great arm, wound in the chain; the rest of him is what carries it
  flail: F({ id: 'flail', leg: 1.04, back: 1.08, arm: 1.24, stance: 1.3, spread: 2.5, sink: 1, hunch: 0.16, neck: [2, -1], sit: [-0.5, 0], over: 1, cape: [0.9, 1, 1.4], grow: { arm: [0, 2], fore: [0, 2], chest: [0, 1], chestF: [0, 1] },
    nearP: { shoulder: plate({ at: [4.5, 4], marks: [[0, 2, 7], [1, 1, 8], [3, 0, 9], [5, 0, 10], [7, 1, 9]], bands: [5], set: [[2, 4, 't'], [8, 4, 'u']] }), arm: plate({ at: [4, 1.5], marks: [[0, 1, 6], [2, 0, 7], [9, 0, 7], [10, 1, 7]] }), elbow: plate({ at: [3, 3], marks: [[0, 1, 4], [1, 0, 5], [4, 0, 5], [5, 1, 4]] }),
      fore: plate({ at: [5, 1], marks: [[0, 2, 7], [2, 1, 9], [4, 0, 9], [8, 1, 9], [11, 1, 9], [12, 2, 8]], bands: [[7, 'hide']] }) }, extra: ['bound'] }),
  // hardly there: feathers and bone
  bow: F({ id: 'bow', leg: 1.14, back: 0.82, arm: 1.04, stance: 0.9, cape: [0.7, 0.55, 1.2],
    grow: { chest: [-2, -1], chestF: [-3, -1], shoulder: [-3, -1], arm: [-1, 0], fore: [-1, 0], thigh: [-2, 1], shin: [-1, 0], hip: [-2, 0], hipF: [-3, 0], tasset: [-1, -1] }, extra: ['ruff', 'feathers'] }),
  // the shade: a hood, a long torn cloak, and no feet
  scythe: F({ id: 'scythe', leg: 1.3, back: 1.42, arm: 1.36, stance: 0.8, hunch: 0.24, cape: [1.65, 1.6, 2.1], float: 3,
    grow: { chest: [-1, 4], chestF: [-1, 4], shoulder: [-2, 0], arm: [-2, 2], fore: [-1, 2], hip: [-1, 0], hipF: [-1, 0], rag: [0, 4] }, hide: ['foot', 'shin', 'knee', 'tasset', 'thigh'], extra: ['hood', 'rags'] }),
  // the wall: broad, square, shut up to the chin
  shield: F({ id: 'shield', leg: 1.12, back: 1.3, arm: 1.14, stance: 1.4, spread: 3.5, sink: 1.5, hunch: 0.05, neck: [2, -1.5], sit: [-1.5, 0], over: 1, cape: [1.15, 1.35, 1], grow: { elbow: [1, 1], knee: [1, 1], shield: [4, 6] },
    p: { chest: plate({ at: [6, 14], lit: 0.45, marks: [[0, 3, 9], [2, 1, 11], [4, 0, 12], [9, 1, 11], [14, 2, 10]], bands: [8, [11, 'dark']] }), chestF: plate({ at: [8, 14], lit: 0.1, marks: [[0, 3, 13], [2, 1, 15], [4, 0, 16], [9, 1, 15], [14, 2, 14]], bands: [8, [11, 'dark']] }),
      shoulder: plate({ at: [4.5, 4], marks: [[0, 2, 7], [1, 1, 8], [2, 0, 9], [6, 0, 9], [8, 1, 8]], bands: [5], set: [[2, 4, 't'], [7, 4, 'u']] }), arm: plate({ at: [3.5, 1.5], marks: [[0, 1, 5], [2, 0, 6], [9, 1, 6]] }),
      fore: plate({ at: [3.5, 1], marks: [[0, 1, 5], [2, 0, 6], [6, 1, 6], [7, 0, 6], [10, 1, 6]], bands: [[7, 'hide']] }), thigh: plate({ at: [4, 1.5], marks: [[0, 1, 7], [2, 0, 7], [10, 1, 6]], bands: [[7, 'dark']] }), shin: plate({ at: [3, 1], marks: [[0, 0, 5], [2, 0, 6], [8, 0, 5]], bands: [[4, 'hide']] }),
      foot: plate({ at: [3, 0.5], mat: 'hide', marks: [[0, 0, 5], [1, 0, 6], [2, 0, 8]] }), hip: plate({ at: [5, 3], mat: 'hide', marks: [[0, 0, 10], [5, 1, 9]], bands: [[2, 'dark']] }), hipF: plate({ at: [6.5, 3], mat: 'hide', lit: 0, marks: [[0, 0, 12], [5, 1, 11]], bands: [[2, 'dark']] }), tasset: plate({ at: [3, 0], marks: [[0, 0, 5], [3, 0, 6], [7, 1, 5]], bands: [4] }) } }),
};
// a blade made longer: columns put in between the guard and the point, so the grip stays in his hand
export function longer(d, [dw, dh]){ let [ax, ay, ...rows] = d; const w = rows[0].length, a = Math.floor(w * 0.45), b = w - 6; for (let i = 0; i < dw; i++){ const at = Math.floor(b - (b - a) * (i + 0.5) / dw); rows = rows.map(q => q.slice(0, at) + q[at] + q.slice(at)); } for (let i = 0; i < dh; i++){ const at = Math.floor(rows.length * (i + 1) / (dh + 1)); rows.splice(at, 0, rows[at]); if (at <= ay) ay++; } return [ax, ay, ...rows]; }
// a piece with columns and rows put in (or taken out) along its middle, so that its edge and its light stay as drawn
export function grown(d, [dw, dh] = [0, 0]){ let [ax, ay, ...rows] = d; const w = rows[0].length, h = rows.length, pick = (n, k) => { const o = Array.from({ length: n }, (_, i) => i); if (k > 0) for (let i = k - 1; i >= 0; i--){ const at = Math.min(n - 2, Math.max(1, Math.floor(1 + (i + 0.5) * (n - 2) / k))); o.splice(o.indexOf(at), 0, at); } for (let i = 0; i < -k && o.length > 2; i++) o.splice(o.length >> 1, 1); return o; };
  const C = pick(w, dw), R = pick(h, dh); rows = R.map(y => C.map(x => rows[y][x]).join('')); return [ax + (C.length - w) / 2, ay > h * 0.7 ? ay + R.length - h : ay > h * 0.3 ? ay + (R.length - h) / 2 : ay, ...rows]; }
