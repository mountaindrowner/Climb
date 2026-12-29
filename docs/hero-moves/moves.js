// His attacks, as poses in time (seconds). Each row of `K`: when, how he gets there, and what is asked of him: hips (hx, hy),
// back (lean), head (nod), feet (nx ny nr the near one, fx fy fr the far), the sword hand (ax, ay, from his shoulder) and
// the blade's angle (bl), the other hand (gx, gy), both hands on the hilt (tw), carried forward (mx), height off the
// ground (y), turned about (yw), head over heels (sp), fire in the blade (glow). What is not asked stays as it was.
// `cuts`: when the blade leaves its mark. `hits`: when it lands, from where to where (pixels before him), how hard (1 a
// nudge, 2 off its feet, 3 thrown), and what it does. `air`: his feet are counted from him and not from the ground.
// The shape of every one: a gathering, a held breath, a cut of three or four pictures, and a held ending.
const move = (o, ...rows) => { const keys = {}; for (const [t, e, c] of rows) for (const q in c) (keys[q] ||= []).push([t, c[q], e]); for (const q of ['tw', 'glow', 'ny', 'fy', 'nr', 'fr', 'nod', 'yw', 'sp']) if (!keys[q]) keys[q] = [[0.1, 0, 'io']]; return { cuts: [], hits: [], ...o, keys, end: o.end || rows[rows.length - 1][0] }; };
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
const rise = move({ air: 1, end: 0.98, cuts: [[0.2, 0.33]], hits: [{ t: 0.25, lo: -4, hi: 42, pow: 2, up: 1 }], step: [0.21], land: [0.72] },
  [0.11, out, { hx: -1, hy: 8.8, lean: 0.5, nod: 0.2, nx: -5, nr: -0.2, fx: 5, ax: -3, ay: -11.5, bl: -2.6, gx: 6, gy: -6, mx: 0, y: 0 }],
  [0.2, lin, { hy: 7.9, lean: 0.56, ax: -4.4, bl: -2.9, y: 0 }],
  [0.235, lin, { hy: 13, lean: 0.2, ax: 11, ay: -7, bl: -0.6, y: 3 }],
  [0.265, lin, { hy: 15.3, lean: 0, nx: -3, ny: 0, fx: 2, ax: 12.5, ay: 4, bl: 0.7, y: 14 }],
  [0.33, out, { lean: -0.18, nod: 0.3, nx: -4, ny: -1, nr: -0.8, fx: 4, fy: 6, fr: -0.4, ax: 3.5, ay: 13, bl: 1.75, gx: -8, gy: -5, mx: 8, y: 27 }],
  [0.5, out, { bl: 1.95, y: 36, mx: 11 }],
  [0.58, In, { y: 31, ax: 6, ay: 8, bl: 1.4, fy: 4 }],
  [0.72, In, { y: 0, mx: 13, hy: 14, lean: 0.1, nod: 0, nx: -4, ny: 0, nr: 0, fx: 5, fy: 0, fr: 0, ax: 7, ay: -8, bl: -0.3, gx: -5, gy: -8 }],
  [0.79, out, { hy: 9.6, lean: 0.4 }], [0.98, io, { hy: 13.4, lean: 0.12 }]);
const roll = move({ air: 1, end: 0.86, cuts: [[0.4, 0.5]], hits: [{ t: 0.445, lo: -46, hi: 34, pow: 2 }], step: [0.05, 0.34, 0.45], ghosts: [0.1, 0.46] },
  [0.07, io, { hx: 2, hy: 9.5, lean: 0.9, nx: -3, fx: 4, ax: 6, ay: -8, bl: -2.6, tw: 0, gx: 6, gy: -7, mx: 3, y: 0, sp: 0 }],
  [0.14, lin, { sp: 1.4, hy: 9, lean: 1.15, nod: -0.4, nx: 4, ny: 4, fx: 6, fy: 5, ax: 5, ay: -9, mx: 16, y: 3 }],
  [0.27, lin, { sp: 4.9, mx: 40, y: 3 }],
  [0.34, out, { sp: T2, mx: 50, y: 0, hy: 9, lean: 0.7, nod: 0, nx: -4, ny: 0, nr: -0.4, fx: 6, fy: 0, ax: -5, ay: -9, bl: -2.85, gx: 7, gy: -5 }],
  [0.4, lin, { hy: 8.6, mx: 54, ax: -6, bl: -3 }],
  [0.425, lin, { mx: 68, ax: 11, ay: -7, bl: -0.9 }],
  [0.45, lin, { mx: 84, hx: 5, hy: 9, lean: 0.6, nx: -8, nr: -0.6, fx: 11, ax: 12.8, ay: 1, bl: 0.3, gx: -8, gy: -4 }],
  [0.49, out, { mx: 92, lean: 0.34, ax: 7, ay: 10.4, bl: 1.35, gx: -9 }],
  [0.86, lin, { mx: 96, hy: 8.7, ax: 6.4, ay: 10.8, bl: 1.5 }]);
const air = move({ air: 1, end: 1.12, cuts: [[0.3, 0.38], [0.42, 0.84]], hits: [{ t: 0.345, lo: 0, hi: 44, pow: 1 }, { t: 0.56, lo: -16, hi: 44, pow: 1, up: 1 }, { t: 0.8, lo: -6, hi: 46, pow: 3 }], step: [0.1], land: [0.8] },
  [0.08, out, { hx: 0, hy: 9, lean: 0.4, nx: -4, fx: 4, ax: -3, ay: -9, bl: -2, tw: 0, gx: -4, gy: -9, mx: 0, y: 0 }],
  [0.13, lin, { hy: 15.2, lean: 0.1, y: 9, mx: 4 }],
  [0.24, out, { y: 34, mx: 12, lean: -0.25, ax: -3, ay: 9.5, bl: 3, nx: -5, ny: 2, nr: -0.9, fx: 4, fy: 6, fr: -0.4, gx: 8, gy: 3 }],
  [0.3, lin, { y: 40, mx: 15, bl: 3.2 }],
  [0.33, lin, { ax: 11, ay: 5, bl: 0.9, lean: 0.2 }], [0.37, out, { ax: 10, ay: -8.5, bl: -0.7, lean: 0.45, y: 43, mx: 19, gx: -7, gy: 2 }],
  [0.42, lin, { sp: 0, y: 44, mx: 22, ax: 12.4, ay: -3, bl: 0, nx: 2, ny: 5, nr: -0.6, fx: 5, fy: 7, fr: 0 }],
  [0.72, lin, { sp: T2, y: 24, mx: 40, lean: 0.5, ax: 11, ay: 5, bl: 0.7 }],
  [0.8, lin, { y: 0, mx: 45, hx: 4, hy: 9.4, lean: 0.62, nx: -6, ny: 0, nr: -0.5, fx: 10, fy: 0, ax: 11, ay: -7.4, bl: -0.5, gx: -8, gy: 0 }],
  [1.12, lin, { mx: 47, hy: 8.9, bl: -0.56 }]);
const plunge = move({ air: 1, end: 1.0, cuts: [[0.4, 0.46]], hits: [{ t: 0.455, lo: -40, hi: 46, pow: 3, up: 1 }], step: [0.1], land: [0.455], quake: 0.455, stuck: 0.45 },
  [0.08, out, { hx: 0, hy: 8.8, lean: 0.4, nx: -4, fx: 4, ax: -3, ay: -9, bl: -1, gx: -5, gy: -8, mx: 0, y: 0 }],
  [0.13, lin, { hy: 15.2, lean: 0, y: 10, mx: 2 }],
  [0.29, out, { y: 48, mx: 9, ax: 3, ay: 11, bl: 0.4, nx: -3, ny: 5, nr: -0.9, fx: 4, fy: 8, fr: -0.3, lean: -0.1 }],
  [0.35, out, { y: 52, ax: 5, ay: 7, bl: -1.57, tw: 1, lean: 0.25 }], [0.4, lin, { y: 52.5, ay: 8 }],
  [0.455, In, { y: 0, mx: 11, ax: 7, ay: -2, bl: -1.57, nx: -3, ny: 0, fx: 5, fy: 0, nr: 0, fr: 0, hy: 12 }],
  [0.49, out, { hy: 7, lean: 0.6, ax: 8, ay: -7, nx: -7, nr: -0.6, fx: 7, tw: 1 }], [1.0, lin, { hy: 7.3, lean: 0.55 }]);

const flurry = (() => { const rows = [[0.09, out, { hx: 1, hy: 11.5, lean: 0.2, nx: -6, fx: 6, ax: -1, ay: 8, bl: 2.6, tw: 0, gx: -7, gy: -5, mx: 0 }]], cuts = [], hits = []; let t = 0.13, m = 0; rows.push([t, lin, { ax: -1.5 }]);
  for (let i = 0; i < 6; i++){ const down = i % 2 === 0, lift = i % 3; cuts.push([t, t + 0.065]); hits.push({ t: t + 0.03, lo: 0, hi: 46, pow: 1, light: 1, up: !down });
    rows.push([t + 0.03, lin, { ax: 12.6, ay: lift === 1 ? 3 : 0, bl: 0.15, mx: m + 3 }]); m += 5; rows.push([t + 0.055, out, down ? { ax: 9.5, ay: -8.5, bl: -0.8, lean: 0.4, hy: 10.4, mx: m, hx: 3 } : { ax: 6, ay: 10.5, bl: 1.7, lean: 0.12, hy: 12, mx: m, hx: 1.5 }]); rows.push([t + 0.085, lin, { nx: m - 6, fx: m + 7 }]); t += 0.085; }
  rows.push([t + 0.07, out, { ax: -7, ay: -2.5, bl: 0.06, lean: -0.05, hx: -3, hy: 11, gx: 10, gy: 1, mx: m }], [t + 0.15, lin, { ax: -7.8, hx: -3.6, hy: 10.6 }], [t + 0.18, lin, { ax: 13, ay: -1.6, bl: 0.02, lean: 0.6, hx: 6, hy: 9.2, gx: -10, gy: 1, mx: m + 22, nx: m + 12, nr: -0.6, fx: m + 35 }], [t + 0.58, lin, { hy: 8.8, mx: m + 23.5 }]);
  cuts.push([t + 0.15, t + 0.185]); hits.push({ t: t + 0.175, lo: 0, hi: 52, pow: 3 }); return move({ cuts, hits, step: [t + 0.18], flurry: 1 }, ...rows); })();
const rush = move({ end: 1.2, ember: 1, hits: [{ t: 0.74, lo: -122, hi: 12, pow: 3, late: 1 }], gather: [0.08, 0.36], ghosts: [0.36, 0.44], line: [0.4, 0.74], step: [0.37, 0.43], safe: 1 },
  [0.13, out, { hx: -3, hy: 10.6, lean: 0.45, nx: -9, nr: -0.4, fx: 6, ax: -6, ay: -9, bl: -2.9, tw: 0, gx: -1, gy: -10, mx: 0, glow: 0 }],
  [0.36, lin, { hx: -3.6, hy: 9.4, lean: 0.55, glow: 1 }],
  [0.375, lin, { hx: 5, hy: 9, lean: 0.8, ax: 12.8, ay: 0, bl: 0.05, mx: 26, nx: 14, nr: -1, fx: 36 }],
  [0.425, lin, { mx: 108, nx: 98, fx: 119 }], [0.45, out, { mx: 113, nx: 101, nr: -0.6, fx: 124, lean: 0.66, hy: 8.6, ay: -2, bl: -0.12, gx: -10, gy: 1 }],
  [0.86, lin, { mx: 114, hy: 8.3, glow: 1 }], [0.93, out, { ax: 7, ay: -9.6, bl: -1, glow: 0 }], [1.2, io, { hy: 13, lean: 0.15, nx: 109, nr: 0, fx: 119, ay: -11.5, bl: -0.7 }]);
const gust = move({ air: 1, end: 1.5, ember: 1, cuts: [[0.22, 0.84]], hits: [{ t: 0.3, lo: -44, hi: 44, pow: 1, lift: 1 }, { t: 0.46, lo: -46, hi: 46, pow: 1, lift: 1 }, { t: 0.62, lo: -46, hi: 46, pow: 1, lift: 1 }, { t: 0.83, lo: -52, hi: 52, pow: 3, up: 1, high: 1 }], wind: [0.2, 1.0], step: [0.22], land: [1.24], safe: 1 },
  [0.13, out, { hx: -1, hy: 9.2, lean: 0.4, nx: -5, fx: 5, ax: -8, ay: -3, bl: 3.1, tw: 0, gx: 8, gy: -4, mx: 0, y: 0, yw: -0.4, glow: 0 }],
  [0.22, lin, { hy: 8.4, yw: -0.6, glow: 1 }], [0.26, lin, { hy: 14, lean: 0.08, ax: 12.6, ay: 1, bl: 0.12, y: 3, gx: -10, gy: 1, nx: -2, ny: 0, fx: 2 }],
  [0.76, lin, { yw: T2 * 3 - 0.2, y: 50, mx: 4, ax: 12.4, ay: 4, bl: 0.35, ny: 1, nr: -0.9, fy: 5, fr: -0.6 }],
  [0.83, out, { yw: T2 * 3, ax: 3, ay: 13, bl: 1.6, lean: -0.16, nod: 0.3, y: 56, gx: -9, gy: -3 }], [1.02, io, { y: 54, bl: 1.75, glow: 1 }],
  [1.24, In, { y: 0, mx: 6, hy: 13.5, lean: 0.15, nod: 0, nx: -4, ny: 0, nr: 0, fx: 5, fy: 0, fr: 0, ax: 7, ay: -8, bl: -0.3, glow: 0 }], [1.31, out, { hy: 9, lean: 0.42, gx: 3, gy: -10 }], [1.5, io, { hy: 13.4, lean: 0.12 }]);
const slam = move({ air: 1, end: 1.42, ember: 1, cuts: [[0.6, 0.7]], hits: [{ t: 0.7, lo: -26, hi: 40, pow: 3, up: 1 }], gather: [0.12, 0.52], wave: 0.71, land: [0.7], quake: 0.7, stuck: 0.69, safe: 1 },
  [0.16, out, { hx: 0, hy: 15.1, lean: -0.14, nod: 0.3, nx: -4, fx: 4, ax: 3, ay: 12.6, bl: 1.57, tw: 1, mx: 0, y: 0, glow: 0 }],
  [0.5, lin, { hy: 14.4, ay: 13, glow: 1 }], [0.59, out, { y: 18, mx: 4, ax: -1, ay: 11, bl: 2.7, lean: -0.3, nx: -4, ny: 4, nr: -0.9, fx: 5, fy: 7 }], [0.64, lin, { y: 19, bl: 2.9 }],
  [0.67, lin, { ax: 10, ay: 6, bl: 0.6, lean: 0.2, y: 10, mx: 8 }], [0.7, lin, { y: 0, mx: 11, ax: 10, ay: -6, bl: -1.2, lean: 0.6, hy: 9, nx: -7, ny: 0, nr: -0.5, fx: 8, fy: 0 }],
  [0.74, out, { hy: 7.2, lean: 0.68, ay: -8, bl: -1.3 }], [1.42, lin, { hy: 7.5, glow: 1 }]);
const counter = move({ air: 1, end: 1.2, cuts: [[0.72, 0.82]], hits: [{ t: 0.755, lo: -6, hi: 46, pow: 3, up: 1 }], slow: [0.16, 0.72], turn: 0.5, step: [0.2, 0.5, 0.74], ghosts: [0.2, 0.52], safe: 1, tell: 1 },
  [0.16, out, { hx: -2, hy: 13.4, lean: -0.1, nx: -4, fx: 4, ax: 4, ay: -11, bl: -0.3, gx: 3, gy: -9, mx: 0, y: 0, sp: 0 }],
  [0.22, io, { hx: 2, hy: 9.4, lean: 0.95, ax: 5, ay: -9, bl: -2.4, gx: 6, gy: -7, mx: 6 }], [0.29, lin, { sp: 1.4, y: 3, nx: 4, ny: 4, fx: 6, fy: 5, lean: 1.15, nod: -0.4, mx: 20 }], [0.43, lin, { sp: 4.9, y: 3, mx: 48 }],
  [0.5, out, { sp: T2, y: 0, mx: 58, hy: 9, lean: 0.55, nod: 0, nx: -5, ny: 0, fx: 6, fy: 0, ax: -5, ay: -10, bl: -2.7 }], [0.62, out, { hx: -1, hy: 8.4, lean: 0.5, nr: -0.3, ax: -5, ay: -10.6, bl: -2.8, gx: 7, gy: -5, mx: 60 }], [0.72, lin, { hy: 8, bl: -2.95 }],
  [0.745, lin, { hx: 3, hy: 11, lean: 0.35, ax: 11.5, ay: -5, bl: -0.5, mx: 52 }], [0.765, lin, { ax: 12, ay: 5, bl: 0.8, mx: 46, hy: 14, fx: 9 }],
  [0.81, out, { hx: 3, hy: 14, lean: -0.12, nod: 0.15, nx: -6, nr: -0.6, fx: 8, ax: 4.5, ay: 12.4, bl: 1.9, gx: -9, gy: -4, mx: 42 }], [1.2, lin, { bl: 2.1, lean: -0.17, mx: 41 }]);
const last = move({ end: 1.75, ember: 1, cuts: [[0.7, 0.8]], hits: [{ t: 0.75, lo: 0, hi: 130, pow: 4 }], gather: [0.2, 0.62], dark: [0.12, 1.5], glint: 0.56, flash: 0.75, step: [0.75], safe: 1 },
  [0.22, out, { hx: -1, hy: 15, lean: -0.08, nod: 0.24, nx: -5, fx: 4, ax: 3, ay: 13, bl: 1.57, tw: 1, mx: 0, glow: 0 }],
  [0.62, lin, { hy: 14.6, ay: 13.3, bl: 1.6, glow: 1 }], [0.69, out, { hx: -3.6, hy: 13.4, lean: -0.34, fy: 3, fx: 6, fr: 0.3, ax: -2.6, ay: 9.6, bl: 3.4 }],
  [0.72, lin, { ax: 9, ay: 9, bl: 1.4, lean: 0.1, mx: 6, fx: 20 }], [0.745, lin, { hx: 4, hy: 10, lean: 0.5, ax: 12.6, ay: 0, bl: 0.1, mx: 14, fx: 29, fy: 0, fr: 0, nx: 3 }],
  [0.79, out, { hx: 6, hy: 8.4, lean: 0.72, nod: -0.1, ax: 10, ay: -8.6, bl: -0.62, mx: 18, nx: 9, nr: -0.6 }], [1.5, lin, { hy: 8, glow: 1 }], [1.75, io, { hy: 9.5, lean: 0.55, glow: 0 }]);
export const MOVES = { cut1, cut2, cut3, rise, roll, air, plunge, flurry, rush, gust, slam, counter, last };
