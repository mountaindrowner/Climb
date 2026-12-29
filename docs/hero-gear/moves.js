// What he does with each weapon, and his abilities, as poses in time (seconds). Each row of `K`: when, how he gets there, and what is asked of him: hips (hx, hy),
// back (lean), head (nod), feet (nx ny nr the near one, fx fy fr the far), the sword hand (ax, ay, from his shoulder) and
// the blade's angle (bl), the other hand (gx, gy), both hands on the hilt (tw), carried forward (mx), height off the
// ground (y), turned about (yw), head over heels (sp), fire in the blade (glow), the angle of what his other
// hand holds (b2), the flail's ball: its angle and how far out (fa, fl; fk 1 when the blow moves it), the string drawn (dr). What is not asked stays as it was.
// `cuts`: when the blade leaves its mark. `hits`: when it lands, from where to where (pixels before him), how hard (1 a
// nudge, 2 off its feet, 3 thrown), and what it does. `air`: his feet are counted from him and not from the ground.
// The shape of every one: a gathering, a held breath, a cut of three or four pictures, and a held ending.
const move = (o, ...rows) => { const keys = {}; for (const [t, e, c] of rows) for (const q in c) (keys[q] ||= []).push([t, c[q], e]); for (const q of ['tw', 'glow', 'fk', 'dr', 'gone', 'ny', 'fy', 'nr', 'fr', 'nod', 'yw', 'sp']) if (!keys[q]) keys[q] = [[0.1, 0, 'io']]; return { cuts: [], hits: [], ...o, keys, end: o.end || rows[rows.length - 1][0] }; };
const T2 = Math.PI * 2, lin = 'lin', io = 'io', out = 'out', In = 'in';

const cut1 = move({ chain: 0.37, cuts: [[0.205, 0.28]], hits: [{ t: 0.24, lo: 0, hi: 44, pow: 1 }], step: [0.245] },
  [0.1, out, { hx: -3, hy: 14, lean: -0.26, nod: 0.2, nx: -4.5, fx: 5, fy: 2.6, fr: 0.3, ax: -2, ay: 9.4, bl: 3, tw: 1, mx: 0 }],
  [0.2, lin, { hx: -3.6, hy: 13.6, lean: -0.32, fx: 6, fy: 3, ax: -2.6, ay: 9.6, bl: 3.35, mx: 0 }],
  [0.225, lin, { lean: 0.1, fx: 20, fy: 1.5, fr: 0.2, ax: 8, ay: 9, bl: 1.5, mx: 5, nx: -3 }],
  [0.245, lin, { hx: 4, hy: 10.5, lean: 0.5, fx: 25, fy: 0, fr: 0, ax: 12.6, ay: 0, bl: 0.2, mx: 12 }],
  [0.275, out, { hx: 5.5, hy: 9.6, lean: 0.62, nod: -0.12, nx: 8, nr: -0.5, ax: 10.5, ay: -8.2, bl: -0.5, mx: 14 }],
  [0.46, lin, { hx: 6, hy: 9.2, lean: 0.66, ax: 10.2, ay: -8.8, bl: -0.58, mx: 14.6 }]);
const cut2 = move({ chain: 0.33, cuts: [[0.132, 0.21]], hits: [{ t: 0.165, lo: 0, hi: 44, pow: 1, up: 1 }], step: [0.175] },
  [0.07, out, { hx: 5, hy: 9.4, lean: 0.6, ax: 1, ay: -11.5, bl: -2.4, tw: 0, gx: 6, gy: -4, mx: 0, nx: -5, ny: 0, fx: 10.4 }],
  [0.13, lin, { hx: 4.6, hy: 9, ax: -1, ay: -12, bl: -2.75, nx: -2, ny: 3, nr: -0.4 }],
  [0.155, lin, { ax: 11, ay: -6, bl: -0.5, mx: 5, nx: 12, ny: 3 }],
  [0.175, lin, { hx: 3, hy: 14, lean: 0.05, ax: 11.5, ay: 5, bl: 0.8, mx: 9, nx: 17, ny: 0, nr: 0 }],
  [0.21, out, { hx: 2.5, hy: 14.9, lean: -0.2, nod: 0.15, ax: 4, ay: 12.4, bl: 2.2, mx: 11, fx: 7, fr: -0.4, gx: -7, gy: -7 }],
  [0.42, lin, { lean: -0.25, ax: 3, ay: 12.8, bl: 2.42, mx: 11.6 }]);
const cut3 = move({ end: 0.98, cuts: [[0.17, 0.555]], hits: [{ t: 0.24, lo: -40, hi: 40, pow: 1 }, { t: 0.37, lo: -40, hi: 42, pow: 1 }, { t: 0.515, lo: -10, hi: 50, pow: 3 }], step: [0.52] },
  [0.09, out, { hx: -2, hy: 12.4, lean: 0.1, nod: 0, nx: -5, fx: 6, fr: 0, ax: -8, ay: 3, bl: 3.3, tw: 0, gx: 8, gy: -2, mx: 0, yw: -0.3 }],
  [0.165, lin, { hy: 11.6, ax: -9, ay: 2.2, yw: -0.5 }],
  [0.21, lin, { hx: 0, hy: 12.6, lean: 0.12, ax: 12.5, ay: 1, bl: 0.1, nx: 0, fx: 5, gx: -9, gy: 0 }],
  [0.46, lin, { yw: T2 * 2 - 0.3, ax: 12.8, ay: 1, bl: 0.12, mx: 20, nx: 17, fx: 24, fy: 2 }],
  [0.53, out, { yw: T2 * 2, hx: 5.5, hy: 8.8, lean: 0.62, ax: 12, ay: -6, bl: -0.3, mx: 25, nx: 16, nr: -0.6, fx: 35, fy: 0, gx: -10, gy: 1 }],
  [0.98, lin, { hy: 8.4, lean: 0.65, ay: -6.8, bl: -0.36, mx: 25.6 }]);

// the same body with a heavier thing in its hands: every time stretched by k, and what is set in `set` put over it
const warp = (d, k, set = {}, o = {}) => { const keys = {}; for (const q in d.keys) keys[q] = d.keys[q].map(([t, v, e]) => [t * k, v, e]); for (const q in set) keys[q] = [[0.1, set[q], 'io']]; const w = v => v === undefined ? v : Array.isArray(v) ? v.map(w) : typeof v === 'number' ? v * k : v; return { ...d, keys, cuts: w(d.cuts), step: w(d.step), chain: w(d.chain), end: d.end * k, hits: d.hits.map(h => ({ ...h, t: h.t * k, ...(o.hit || {}) })), ...(o.def || {}) }; };

// ---- the greatsword: the sword's cuts, slower and with all of him in them; the third is held high, then comes down whole
const great1 = warp(cut1, 1.5, {}, { hit: { hi: 54, pow: 2 }, def: { chain: 0.6 } }), great2 = warp(cut2, 1.5, { tw: 1 }, { hit: { hi: 54, pow: 1 }, def: { chain: 0.52 } });
const great3 = move({ end: 1.4, cuts: [[0.5, 0.6]], hits: [{ t: 0.565, lo: -4, hi: 64, pow: 3 }], step: [0.55], quake: 0.57, glint: 0.4 },
  [0.2, out, { hx: -2, hy: 15, lean: -0.2, nod: 0.24, nx: -5, fx: 5, fy: 0, fr: 0, ax: 1, ay: 12.8, bl: 1.9, tw: 1, mx: 0 }], [0.49, lin, { hx: -3.4, hy: 13.8, lean: -0.36, fx: 6, fy: 3, fr: 0.3, ax: -2.4, ay: 10, bl: 3.1 }],
  [0.525, lin, { ax: 9, ay: 9, bl: 1.3, lean: 0.1, mx: 9, fx: 22 }], [0.56, lin, { hx: 4, hy: 10, lean: 0.55, ax: 12.4, ay: -2, bl: 0.1, mx: 18, fx: 30, fy: 0, fr: 0, nx: 6 }], [0.6, out, { hx: 6, hy: 8, lean: 0.74, nod: -0.1, ax: 10, ay: -8.6, bl: -0.36, mx: 22, nx: 11, nr: -0.6 }], [1.15, lin, { hy: 7.8 }], [1.4, io, { hy: 9.6, lean: 0.5 }]);
// ---- the hammer: over the shoulder and down; twice round; a leap
const ham1 = move({ end: 0.95, chain: 0.76, cuts: [[0.4, 0.5]], hits: [{ t: 0.485, lo: 0, hi: 50, pow: 2 }], step: [0.47], quake: 0.49 },
  [0.28, out, { hx: -3, hy: 13.6, lean: -0.3, nod: 0.2, nx: -5, fx: 5, fy: 2, fr: 0.3, ax: -4, ay: 9, bl: 2.7, tw: 1, mx: 0 }], [0.4, lin, { hx: -3.6, lean: -0.37, ax: -4.6, bl: 2.98 }],
  [0.44, lin, { ax: 7, ay: 10, bl: 1.4, lean: 0.1, mx: 7, fx: 20 }], [0.475, lin, { hx: 4, hy: 10, lean: 0.55, ax: 12, ay: -2, bl: 0.2, mx: 14, fx: 25, fy: 0, fr: 0 }], [0.5, out, { hx: 5.5, hy: 8.6, lean: 0.7, nod: -0.1, nx: 9, nr: -0.5, ax: 10.4, ay: -8.6, bl: -0.1, mx: 16 }], [0.95, lin, { hy: 8.3 }]);
const ham2 = move({ end: 1.2, chain: 1.0, cuts: [[0.32, 0.82]], hits: [{ t: 0.44, lo: -46, hi: 46, pow: 1 }, { t: 0.6, lo: -46, hi: 48, pow: 1 }, { t: 0.78, lo: -20, hi: 58, pow: 3 }], step: [0.34, 0.78] },
  [0.24, out, { hx: -1, hy: 11, lean: 0.2, nod: 0, nx: -6, nr: 0, fx: 6, fy: 0, ax: 9, ay: -5, bl: -0.1, tw: 1, mx: 0, yw: -0.9 }], [0.33, lin, { yw: -1.2, hy: 10.4 }], [0.4, lin, { ax: 10.6, ay: -2, bl: 0.02, hx: 0, hy: 12 }],
  [0.72, lin, { yw: T2 * 2 - 0.4, mx: 26, nx: 20, fx: 31, fy: 2 }], [0.8, out, { yw: T2 * 2, hx: 5, hy: 9, lean: 0.55, ax: 11.6, ay: -4, bl: 0.02, mx: 32, nx: 23, nr: -0.6, fx: 42, fy: 0 }], [1.2, lin, { hy: 8.7, mx: 32.6 }]);
const ham3 = move({ air: 1, end: 1.5, cuts: [[0.6, 0.73]], hits: [{ t: 0.72, lo: -44, hi: 60, pow: 3, up: 1 }], quake: 0.72, land: [0.72], step: [0.22], big: 1 },
  [0.17, out, { hx: 0, hy: 8.6, lean: 0.4, nod: 0, nx: -4, fx: 4, nr: 0, ax: 5, ay: -9, bl: 0.2, tw: 1, mx: 0, y: 0 }], [0.23, lin, { hy: 15, y: 8, mx: 4 }], [0.45, out, { y: 42, mx: 16, ax: -3, ay: 10, bl: 2.9, lean: -0.35, nx: -4, ny: 4, nr: -0.9, fx: 5, fy: 7 }], [0.6, lin, { y: 45, mx: 22, bl: 3.12 }],
  [0.66, In, { ax: 9, ay: 8, bl: 1.1, lean: 0.2, y: 28, mx: 27 }], [0.72, lin, { y: 0, mx: 32, hx: 2, hy: 8.6, ax: 10.4, ay: -8, bl: -0.1, lean: 0.7, nx: -7, ny: 0, nr: -0.5, fx: 9, fy: 0 }], [0.77, out, { hy: 7.4 }], [1.25, lin, { hy: 7.6 }], [1.5, io, { hy: 10, lean: 0.5 }]);
// ---- the spear: two thrusts, then twirled about his hand and driven right through
const spear1 = move({ end: 0.44, chain: 0.34, jab: [0.2], hits: [{ t: 0.2, lo: 4, hi: 62, pow: 1 }], step: [0.21] },
  [0.11, out, { hx: -3, hy: 13, lean: -0.08, nx: -5, fx: 5, fy: 0, ax: -2, ay: -6, bl: 0.06, tw: 1, mx: 0 }], [0.17, lin, { ax: -3, hx: -3.6 }], [0.195, lin, { ax: 12, ay: -2.4, bl: 0.02, lean: 0.42, hx: 5, hy: 10.8, mx: 10, fx: 23, nx: 2, nr: -0.5 }], [0.22, out, { mx: 13 }], [0.44, lin, { mx: 13.8 }]);
const spear2 = move({ end: 0.5, chain: 0.4, jab: [0.24], hits: [{ t: 0.24, lo: 4, hi: 66, pow: 1, up: 1 }], step: [0.25] },
  [0.12, out, { hx: 0, hy: 10.4, lean: 0.2, ax: -2, ay: -9, bl: 0.24, tw: 1, mx: 0, nx: -6, nr: 0, fx: 8 }], [0.2, lin, { ax: -3 }], [0.235, lin, { ax: 12, ay: 2, bl: 0.24, lean: 0.4, hx: 6, hy: 11.4, mx: 14, fx: 30, nx: 7, nr: -0.6 }], [0.27, out, { mx: 18 }], [0.5, lin, { mx: 18.8 }]);
const spear3 = move({ end: 1.35, cuts: [[0.08, 0.46]], jab: [0.6], hits: [{ t: 0.16, lo: -20, hi: 40, pow: 1, light: 1 }, { t: 0.28, lo: -20, hi: 40, pow: 1, light: 1 }, { t: 0.4, lo: -20, hi: 42, pow: 1, light: 1, up: 1 }, { t: 0.62, lo: -44, hi: 58, pow: 3 }], step: [0.58, 0.64], ghosts: [0.58, 0.68] },
  [0.08, out, { hx: 0, hy: 14, lean: -0.05, nod: 0, nx: -5, nr: 0, fx: 5, ax: 10, ay: 2, bl: 0.4, tw: 0, gx: -8, gy: -5, mx: 0 }], [0.44, lin, { bl: -T2 * 2 + 0.1, ax: 9.4, ay: 1, hy: 13.4 }], [0.52, out, { hx: -4, hy: 10.6, lean: 0.12, ax: -4, ay: -5, bl: -T2 * 2 + 0.03, tw: 1, nx: -8, fx: 6, mx: 0 }], [0.575, lin, { ax: -4.6 }],
  [0.6, lin, { ax: 12.6, ay: -2, lean: 0.62, hx: 6, hy: 9.4, mx: 22, nx: 10, nr: -0.8, fx: 34 }], [0.66, lin, { mx: 58, nx: 46, fx: 70 }], [0.7, out, { mx: 62, nx: 49, fx: 74, hy: 8.8 }], [1.15, lin, { mx: 63 }], [1.35, io, { hy: 11, lean: 0.3 }]);
// ---- the hooks: hand over hand, both crossed, and flung open
const hooks = (() => { const rows = [[0.08, out, { hx: 1, hy: 11.4, lean: 0.3, nx: -6, fx: 6, ax: -4, ay: 7, bl: 2.5, gx: 9, gy: -7, b2: -0.8, mx: 0 }]], cuts = [], cuts2 = [], hits = []; let t = 0.12, m = 0;
  for (let i = 0; i < 6; i++){ const n = i % 2 === 0, A = n ? ['ax', 'ay', 'bl'] : ['gx', 'gy', 'b2'], Z = n ? ['gx', 'gy', 'b2'] : ['ax', 'ay', 'bl'], k = (a, x, y, r) => ({ [a[0]]: x, [a[1]]: y, [a[2]]: r }); (n ? cuts : cuts2).push([t - 0.01, t + 0.07]); hits.push({ t: t + 0.03, lo: 0, hi: 38, pow: 1, light: 1, up: !n }); m += 4.6;
    rows.push([t + 0.03, lin, { ...k(A, 12.8, 2, 0.6), ...k(Z, 2, -8, 0.6), mx: m - 2 }], [t + 0.06, out, { ...k(A, 9, -9, -0.9), ...k(Z, -4, 7, 2.5), lean: n ? 0.42 : 0.3, hy: n ? 10.6 : 11.6, hx: 3, mx: m, nx: m - 6, fx: m + 7 }]); t += 0.082; }
  rows.push([t + 0.09, out, { ax: 6, ay: 5, bl: 2.1, gx: 7, gy: 3, b2: 1.0, lean: 0.05, hx: -3, hy: 10.4 }], [t + 0.19, lin, { hx: -3.6, hy: 9.8 }], [t + 0.215, lin, { ax: 12.6, ay: 0, bl: 0.2, gx: 12.6, gy: 2, b2: -0.2, lean: 0.5, hx: 5, mx: m + 16, nx: m + 6, nr: -0.6, fx: m + 28 }], [t + 0.26, out, { ax: 5, ay: -11, bl: -1.5, gx: 5, gy: 12, b2: 1.6, mx: m + 20, hy: 9.4, lean: 0.3 }], [t + 0.75, lin, { bl: -1.6, b2: 1.72, mx: m + 21 }]);
  cuts.push([t + 0.19, t + 0.27]); cuts2.push([t + 0.19, t + 0.27]); hits.push({ t: t + 0.22, lo: -4, hi: 48, pow: 3 }); return move({ cuts, cuts2, hits, step: [t + 0.2], cross: t + 0.22 }, ...rows); })();
// ---- the flail: out and down; right round under and over; whirled about him and let down
const flail1 = move({ end: 0.7, chain: 0.52, cuts: [[0.24, 0.42]], hits: [{ t: 0.33, lo: 6, hi: 70, pow: 1 }], step: [0.31] },
  [0.14, out, { hx: -3, hy: 14, lean: -0.24, nod: 0.15, nx: -5, fx: 5, fy: 2, fr: 0.3, ax: -3, ay: 8, bl: 2.6, gx: 8, gy: 0, fk: 1, fa: 2.5, fl: 12, mx: 0 }], [0.23, lin, { fa: 3.0, fl: 15 }], [0.28, lin, { ax: 8, ay: 8.6, bl: 1.1, fa: 1.75, fl: 22, lean: 0.1, mx: 5, fx: 19 }], [0.33, lin, { ax: 12.8, ay: 1, bl: 0.1, fa: 0.3, fl: 28, lean: 0.46, hx: 4, hy: 11, mx: 10, fx: 24, fy: 0, fr: 0, gx: -8, gy: -2 }], [0.4, out, { ax: 11, ay: -5, bl: -0.4, fa: -0.35, fl: 27, mx: 12 }], [0.56, io, { fa: -0.95, fl: 17 }], [0.7, io, { fa: -1.4, fl: 12 }]);
const flail2 = move({ end: 0.86, chain: 0.66, cuts: [[0.08, 0.5]], hits: [{ t: 0.22, lo: -40, hi: 0, pow: 1 }, { t: 0.42, lo: 4, hi: 72, pow: 2 }], step: [0.42] },
  [0.12, lin, { ax: 5, ay: -10, bl: -1.4, fk: 1, fa: -2.1, fl: 14, mx: 0, hx: 3, hy: 11, lean: 0.3, nx: -5, fx: 9 }], [0.22, lin, { ax: -8, ay: -5, bl: -2.9, fa: -3.3, fl: 22, lean: 0, hx: 0, hy: 13 }], [0.32, lin, { ax: -2, ay: 11, bl: -4.4, fa: -4.6, fl: 26, lean: -0.15, hx: -1, hy: 14.4, mx: 3 }], [0.41, lin, { ax: 12.4, ay: 3, bl: -6.1, fa: -6.0, fl: 29, lean: 0.45, hx: 5, hy: 10.6, mx: 13, fx: 27, nx: 4, nr: -0.5 }], [0.48, out, { ax: 11, ay: -6, bl: -6.8, fa: -6.75, mx: 15, hy: 9.6 }], [0.86, io, { fa: -7.4, fl: 15 }]);
const flail3 = move({ end: 1.5, cuts: [[0.16, 1.0]], hits: [{ t: 0.3, lo: -56, hi: 56, pow: 1, light: 1 }, { t: 0.46, lo: -56, hi: 56, pow: 1, light: 1 }, { t: 0.62, lo: -58, hi: 58, pow: 1 }, { t: 0.96, lo: 0, hi: 76, pow: 3, up: 1 }], quake: 0.97, step: [0.94], big: 1 },
  [0.16, out, { hx: 0, hy: 13, lean: 0.02, nod: 0, nx: -5, nr: 0, fx: 6, ax: 11, ay: 2, bl: 0.1, gx: -9, gy: -2, fk: 1, fa: 0.05, fl: 18, mx: 0, yw: -0.5 }], [0.7, lin, { yw: T2 * 3 - 0.2, fl: 29, fa: 0.05, ax: 12, ay: 3, bl: 0.1, lean: 0.02, hx: 0, mx: 8, nx: 3, fx: 14 }], [0.78, out, { yw: T2 * 3, ax: 0, ay: 12, bl: 2, fa: 2.2, fl: 26, lean: -0.25, hx: -2, hy: 14 }], [0.88, lin, { fa: 2.5, ax: -1 }],
  [0.93, lin, { ax: 10, ay: 8, bl: 0.8, fa: 0.9, fl: 30, lean: 0.3, mx: 20, fx: 33 }], [0.97, lin, { ax: 12, ay: -4, bl: -0.3, fa: -0.42, fl: 31, lean: 0.62, hx: 5, hy: 9, mx: 25, nx: 14, nr: -0.6, fx: 37 }], [1.3, lin, { hy: 8.7 }], [1.5, io, { fl: 18, fa: -0.9 }]);
// ---- the bow: one arrow; back out of reach and one from the air; the string held long, and one that goes through them all
const bow1 = move({ end: 0.66, chain: 0.54, shoot: [[0.4, 1]], recoil: 1 },
  [0.12, out, { hx: 0, hy: 14.6, lean: 0, nx: -5, fx: 6, gx: 13, gy: 0.6, b2: 0, ax: 9, ay: 0, mx: 0, dr: 0 }], [0.14, lin, { dr: 1 }], [0.3, out, { ax: -2.6, ay: 0.8, lean: -0.1, hx: -1.6, dr: 1 }], [0.395, lin, { ax: -3, dr: 1 }], [0.4, lin, { dr: 0 }], [0.45, out, { ax: -8, ay: 0, lean: -0.16 }], [0.66, lin, { ax: -7.4 }]);
const bow2 = move({ air: 1, end: 1.0, chain: 0.92, shoot: [[0.36, 1, -0.34], [0.5, 1, -0.4]], step: [0.1], land: [0.72] },
  [0.09, out, { hx: 0, hy: 9, lean: 0.35, nx: -4, fx: 4, ax: 8, ay: -4, gx: 10, gy: -5, b2: -0.3, mx: 0, y: 0, dr: 0 }], [0.15, lin, { hy: 15, y: 10, mx: -6 }], [0.2, lin, { gx: 12, gy: -4, b2: -0.34, ax: 7, ay: -2, dr: 1 }], [0.32, out, { y: 34, mx: -22, ax: -2.4, ay: 0.6, lean: -0.2, nx: 3, ny: 5, nr: -0.6, fx: 5, fy: 8, fr: 0.3 }], [0.355, lin, { dr: 1 }], [0.36, lin, { dr: 0, ax: -5 }], [0.41, lin, { ax: 7, ay: -3, y: 37, mx: -28 }], [0.42, lin, { dr: 1 }], [0.49, out, { ax: -2.4, ay: 0.6, b2: -0.4, dr: 1 }], [0.5, lin, { dr: 0, ax: -6, y: 34, mx: -34 }],
  [0.72, In, { y: 0, mx: -46, hy: 13, lean: 0.1, nx: -5, ny: 0, nr: 0, fx: 5, fy: 0, fr: 0 }], [0.79, out, { hy: 9, lean: 0.3 }], [1.0, io, { hy: 12, lean: 0.1 }]);
const bow3 = move({ end: 1.5, shoot: [[0.86, 3]], gather: [0.24, 0.8], glint: 0.72, recoil: 2, step: [0.87] },
  [0.14, out, { hx: 0, hy: 13, lean: 0.05, nod: 0, nx: -7, nr: -0.2, fx: 8, gx: 13, gy: 0.4, b2: 0, ax: 9, ay: 0, mx: 0, dr: 0 }], [0.16, lin, { dr: 1 }], [0.4, out, { ax: -3, ay: 0.8, lean: -0.12, hx: -2, hy: 11.6, dr: 1 }], [0.855, lin, { ax: -4, hy: 10.8, dr: 1 }], [0.86, lin, { dr: 0 }], [0.92, out, { ax: -9, ay: 1, lean: -0.24, mx: -7, hx: -3, gy: 2, b2: 0.12 }], [1.3, lin, { mx: -8 }], [1.5, io, { hy: 13, lean: 0 }]);
// ---- the scythe: over them and drawn back, bringing them; twice round; head over heels
const scy1 = move({ end: 0.86, chain: 0.68, cuts: [[0.28, 0.4], [0.44, 0.54]], hits: [{ t: 0.35, lo: 0, hi: 52, pow: 1 }, { t: 0.5, lo: 0, hi: 60, pow: 1, pull: 1 }], step: [0.34] },
  [0.18, out, { hx: -3, hy: 14, lean: -0.26, nod: 0.18, nx: -5, fx: 5, fy: 2, fr: 0.3, ax: -2, ay: 9, bl: 2.5, tw: 1, mx: 0 }], [0.28, lin, { bl: 2.75, ax: -3 }], [0.32, lin, { ax: 9, ay: 8, bl: 1.1, lean: 0.12, mx: 7, fx: 19 }], [0.36, lin, { ax: 12, ay: -1, bl: 0.1, lean: 0.52, hx: 5, hy: 10.4, mx: 13, fx: 26, fy: 0, fr: 0 }], [0.43, lin, { bl: 0 }], [0.54, out, { ax: 0, ay: -7, bl: 0.12, lean: -0.1, hx: -2, hy: 12, mx: 10, nx: -3 }], [0.86, lin, { hx: -2.4 }]);
const scy2 = move({ end: 1.0, chain: 0.86, cuts: [[0.18, 0.62]], hits: [{ t: 0.28, lo: -52, hi: 52, pow: 1 }, { t: 0.42, lo: -52, hi: 52, pow: 1 }, { t: 0.58, lo: -20, hi: 58, pow: 2, up: 1 }], step: [0.2, 0.6] },
  [0.12, out, { hx: -1, hy: 11, lean: 0.24, nod: 0, nx: -6, nr: 0, fx: 6, fy: 0, ax: 9, ay: -6, bl: 0.12, tw: 1, mx: 0, yw: -0.8 }], [0.19, lin, { yw: -1.1 }], [0.24, lin, { ax: 11, ay: -4, bl: 0.1 }], [0.54, lin, { yw: T2 * 2 - 0.4, mx: 18, nx: 13, fx: 23, fy: 2 }], [0.62, out, { yw: T2 * 2, hx: 3, hy: 9.6, lean: 0.4, ax: 11.6, ay: 1, bl: 0.5, mx: 23, nx: 14, nr: -0.6, fx: 33, fy: 0 }], [1.0, lin, { hy: 9.3, bl: 0.6 }]);
const scy3 = move({ air: 1, end: 1.5, cuts: [[0.32, 0.86]], hits: [{ t: 0.5, lo: -20, hi: 50, pow: 1, up: 1 }, { t: 0.84, lo: -10, hi: 60, pow: 3 }], step: [0.13], land: [0.84], quake: 0.84 },
  [0.12, out, { hx: 0, hy: 8.8, lean: 0.4, nx: -4, nr: 0, fx: 4, ax: 3, ay: -8, bl: 1.0, tw: 1, mx: 0, y: 0 }], [0.17, lin, { hy: 15, y: 9, mx: 4, lean: 0.1 }], [0.32, out, { y: 38, mx: 14, ax: 2, ay: 12, bl: 1.7, sp: 0, nx: 1, ny: 5, nr: -0.6, fx: 5, fy: 7 }], [0.38, lin, { y: 42, mx: 18 }], [0.42, lin, { ax: 11, ay: 5, bl: 0.9, y: 42 }], [0.74, lin, { sp: T2, y: 22, mx: 40, lean: 0.4, bl: 1.2, ax: 8, ay: 9 }],
  [0.84, lin, { y: 0, mx: 46, hx: 4, hy: 9, lean: 0.64, nx: -6, ny: 0, nr: -0.5, fx: 10, fy: 0, ax: 11.6, ay: -4, bl: 0.08 }], [0.88, out, { hy: 7.8, ay: -5 }], [1.28, lin, { hy: 8 }], [1.5, io, { hy: 10.4, lean: 0.4 }]);
// ---- the sword and shield: a cut behind the shield; the shield driven into them; thrown, and caught again
const SH = { gx: 7, gy: -4.5, b2: 0.05, tw: 0 }, shield1 = warp(cut1, 1, SH, { def: { chain: 0.36 } });
const shield2 = move({ end: 0.6, chain: 0.46, jab: [0.2], hits: [{ t: 0.2, lo: 0, hi: 36, pow: 2 }], step: [0.2], thud: 1 },
  [0.09, out, { hx: -2, hy: 11.6, lean: 0.24, nx: -6, nr: 0, fx: 6, ax: -4, ay: -10, bl: -2.7, gx: 3, gy: -3, b2: 0, mx: 0 }], [0.16, lin, { hx: -3, hy: 11 }], [0.195, lin, { gx: 12.8, gy: -1, lean: 0.5, hx: 6, hy: 10.2, mx: 24, nx: 14, nr: -0.7, fx: 36 }], [0.23, out, { mx: 28, nx: 17, fx: 40 }], [0.6, lin, { mx: 29 }]);
const shield3 = move({ end: 1.35, throw: [0.3, 0.98], hits: [], step: [0.3], recoil: 1 },
  [0.14, out, { hx: -2, hy: 12.4, lean: -0.05, nod: 0, nx: -6, nr: 0, fx: 6, ax: 5, ay: -8, bl: -0.2, gx: -9, gy: 1, b2: 2.8, mx: 0, yw: 0 }], [0.24, lin, { gx: -10, lean: -0.16, hx: -3 }], [0.29, lin, { gx: 10, gy: 3, b2: 0.4, lean: 0.4, hx: 4, hy: 11.4, mx: 6, fx: 16 }], [0.3, lin, { gone: 1 }], [0.36, out, { gx: 12.8, gy: -1, b2: 0, lean: 0.46, mx: 8, nr: -0.4 }], [0.8, io, { gx: 11, gy: 2, lean: 0.12, hx: 1, hy: 13.4, nr: 0 }], [0.97, lin, { gone: 1 }], [0.98, lin, { gone: 0 }], [1.05, out, { gx: 3, gy: -1, lean: -0.14, hx: -2, hy: 12.8 }], [1.35, io, { gx: 8, gy: -5, lean: 0.04, hy: 14.6, gone: 0 }]);

// ---- abilities: the same with anything in his hands
const lash = move({ end: 1.15, lash: [0.24, 0.52, 0.68], hits: [{ t: 0.745, lo: -4, hi: 34, pow: 3 }], step: [0.24, 0.74], jab: [0.74], safe: 1 },
  [0.12, out, { hx: -2.4, hy: 13, lean: -0.16, nod: 0, nx: -6, fx: 5, gx: -7, gy: 4, mx: 0 }], [0.2, lin, { hx: -3 }], [0.24, lin, { gx: 12.6, gy: 1, lean: 0.35, hx: 3, hy: 11.6 }], [0.5, lin, { lean: 0.38 }], [0.58, out, { gx: -5, gy: -2, lean: -0.3, hx: -4, hy: 11.4 }], [0.7, lin, { hx: -4.4 }], [0.735, lin, { gx: 13, gy: 0, lean: 0.52, hx: 6, hy: 10.4, mx: 9, nx: -2, nr: -0.6, fx: 21 }], [1.0, lin, { mx: 10 }], [1.15, io, { hy: 13, lean: 0.15 }]);
const frost = move({ end: 1.5, frost: [0.38, 1.06], step: [0.37], chill: [0.1, 0.36], safe: 1 },
  [0.17, out, { hx: -1.6, hy: 14.8, lean: -0.18, nod: 0.2, nx: -5, fx: 5, gx: 2, gy: 12, mx: 0 }], [0.32, lin, { lean: -0.22 }], [0.37, lin, { gx: 8, gy: -12.4, lean: 0.72, nod: -0.1, hx: 3, hy: 7.6, nx: -7, nr: -0.6, fx: 8 }], [0.92, lin, { hy: 7.4 }], [1.03, io, { gx: 10, gy: 4, hy: 12, lean: 0.2, hx: 1 }], [1.06, lin, { gx: 7, gy: -3 }], [1.5, io, { hy: 14.4, lean: 0.05, nr: 0 }]);
const bolt = move({ end: 1.4, bolt: [0.5, 0.68, 0.86], dark: [0.1, 1.05], glint: 0.42, safe: 1 },
  [0.2, out, { hx: -1, hy: 15, lean: -0.12, nod: 0.28, nx: -5, fx: 5, ax: 3, ay: 13, bl: 1.6, gx: 4, gy: 12.6, b2: 1.4, tw: 0, mx: 0 }], [0.46, lin, { hy: 14.8 }], [0.5, lin, { hy: 13.4, lean: -0.02 }], [0.64, lin, { hy: 14.8, lean: -0.12 }], [0.68, lin, { hy: 13.4 }], [0.82, lin, { hy: 14.8 }], [0.86, lin, { hy: 13.2, lean: 0 }], [1.05, lin, { hy: 14.4 }], [1.4, io, { ax: 6, ay: -9, bl: 0, gx: 2, gy: -11, b2: 0, nod: 0, lean: 0.03 }]);
const bell = move({ end: 1.7, bell: [0.12, 1.5], toll: [0.52, 1.02], safe: 1 },
  [0.2, out, { hx: -1, hy: 15, lean: -0.14, nod: 0.3, nx: -5, fx: 5, gx: 3, gy: 13, mx: 0 }], [0.44, lin, { lean: -0.18 }], [0.52, lin, { gx: 9, gy: -7, lean: 0.34, nod: 0, hx: 2, hy: 11.6 }], [0.7, lin, { hy: 11.4 }], [0.86, out, { gx: 3, gy: 13, lean: -0.16, nod: 0.3, hx: -1, hy: 15 }], [0.94, lin, { hy: 14.8 }], [1.02, lin, { gx: 8, gy: -11, lean: 0.62, nod: -0.05, hx: 3, hy: 8.6, nr: -0.5, nx: -6 }], [1.45, lin, { hy: 8.4 }], [1.7, io, { hy: 14, lean: 0.06, nr: 0 }]);
const vines = move({ end: 1.6, vines: [0.36, 1.1], step: [0.2], safe: 1 },
  [0.18, out, { hx: 1, hy: 9.6, lean: 0.5, nod: 0, nx: -6, nr: -0.3, fx: 6, gx: 8, gy: -11, mx: 0 }], [0.34, lin, { hy: 9.2 }], [0.6, out, { gx: 10, gy: 8, lean: -0.06, nod: 0.12, hx: -1, hy: 14.2, nr: 0 }], [1.0, lin, { gy: 9.4 }], [1.08, out, { gx: 3, gy: 1, lean: 0.12, hy: 12.4 }], [1.35, lin, { hy: 12.2 }], [1.6, io, { hy: 14.6, lean: 0.02 }]);
const echo = move({ end: 0.42, chain: 0.4, echo: 0.24, chill: [0.02, 0.2], safe: 1 },
  [0.12, out, { hx: 0, hy: 12.6, lean: 0.2, nx: -5, fx: 5, ax: 7, ay: -4, bl: 1.2, gx: 8, gy: -2, b2: 1.2, mx: 0 }], [0.22, lin, { hy: 12 }], [0.3, out, { hy: 14.6, lean: -0.06, ax: 4, ay: -10, bl: -0.4, gx: -4, gy: -9, b2: -0.4 }], [0.42, lin, { hy: 14.4 }]);
const don = move({ end: 0.86, don: 0.2 }, [0.14, out, { hy: 12.6, lean: 0.1, nx: -4, fx: 4, yw: -0.25, mx: 0 }], [0.2, lin, { yw: -0.3 }], [0.7, lin, { yw: T2, hy: 15.4, lean: 0 }], [0.86, io, { yw: T2 + 0.0 }]);

export const COMBOS = { sword: ['cut1', 'cut2', 'cut3'], greatsword: ['great1', 'great2', 'great3'], hammer: ['ham1', 'ham2', 'ham3'], spear: ['spear1', 'spear2', 'spear3'], hooks: ['hooks'], flail: ['flail1', 'flail2', 'flail3'], bow: ['bow1', 'bow2', 'bow3'], scythe: ['scy1', 'scy2', 'scy3'], shield: ['shield1', 'shield2', 'shield3'] };
export const MOVES = { cut1, cut2, cut3, great1, great2, great3, ham1, ham2, ham3, spear1, spear2, spear3, hooks, flail1, flail2, flail3, bow1, bow2, bow3, scy1, scy2, scy3, shield1, shield2, shield3, lash, frost, bolt, bell, vines, echo, don };
for (const k in MOVES) for (const q in MOVES[k].keys){ const a = MOVES[k].keys[q]; for (let i = 1; i < a.length; i++) if (!(a[i][0] > a[i - 1][0])) throw new Error(`${k}: ${q} out of order at ${a[i][0]}`); }
