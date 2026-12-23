// The minibosses' puppet strings (phase 21, decision 0.39). Sums only: nothing here draws, so the page that shows them and
// the game can both use it. Lengths are pixels, y runs up, angles are radians and turn anticlockwise; he faces right (a
// rig is mirrored when it is drawn). A piece hangs straight down from its joint when its angle is 0.
export const D = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const EASE = { in: u => u * u * u, out: u => 1 - (1 - u) ** 3, io: u => u * u * (3 - 2 * u), lin: u => u, back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 };
// a point in a joint's own space, in the world
export const at = (J, x, y) => { const c = Math.cos(J.r), s = Math.sin(J.r); return { x: J.x + c * x - s * y, y: J.y + s * x + c * y }; };
export const joint = (J, x, y, r = 0) => ({ ...at(J, x, y), r: J.r + r });
// two bones from a to a mark: the angle of each, and the elbow. bend: 1 or -1, which way it breaks
export function reach(a, to, l1, l2, bend){
  const dx = to.x - a.x, dy = to.y - a.y, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.01), dir = Math.atan2(dx, -dy);
  const k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), r1 = dir + k * bend, mid = { x: a.x + Math.sin(r1) * l1, y: a.y - Math.cos(r1) * l1 };
  const ex = a.x + Math.sin(dir) * d, ey = a.y - Math.cos(dir) * d; return { r1, r2: Math.atan2(ex - mid.x, -(ey - mid.y)), mid, end: { x: ex, y: ey } };
}
// something that hangs: it swings when what it hangs from moves, and settles
export class Hang {
  constructor(o = {}){ Object.assign(this, { k: 60, damp: 5, drag: 0.011, len: 1, a: 0, v: 0, px: null, pvx: 0 }, o); }
  step(x, y, dt, rest = 0){ if (this.px === null){ this.px = x; this.py = y; } const vx = (x - this.px) / dt, vy = (y - this.py) / dt, ax = clamp((vx - this.pvx) / dt, -6000, 6000); this.px = x; this.py = y; this.pvx = vx;
    this.v += (-this.k * Math.sin(this.a - rest) - this.damp * this.v - ax * this.drag * Math.cos(this.a) - vx * 0.05 + vy * 0.02 * Math.sin(this.a)) * dt; this.a = clamp(this.a + this.v * dt, -2.4, 2.4); return this.a; }
}
// a load on a rope: it can go slack, rest on the floor, or be driven to an angle (a swing he means)
export class Load {
  constructor(len, low){ this.len = len; this.low = low; this.x = null; this.r = 0; this.taut = 1; }
  step(E, dt, drive, k, floor){ if (this.x === null){ this.x = this.ox = E.x; this.y = this.oy = E.y - this.len; }
    let vx = (this.x - this.ox) * 0.994, vy = (this.y - this.oy) * 0.994; const lim = 900 * dt; vx = clamp(vx, -lim, lim); vy = clamp(vy, -lim, lim); this.ox = this.x; this.oy = this.y; this.x += vx; this.y += vy - 620 * dt * dt;
    if (k > 0){ const tx = E.x + Math.sin(drive) * this.len, ty = E.y - Math.cos(drive) * this.len, u = 1 - (1 - k) ** (dt * 60); this.x = lerp(this.x, tx, u); this.y = lerp(this.y, ty, u); }
    this.hit = 0; const min = floor + this.low; if (this.y < min){ this.hit = this.oy - this.y; this.y = min; this.ox = lerp(this.ox, this.x, 0.35); }
    const dx = this.x - E.x, dy = this.y - E.y, d = Math.hypot(dx, dy) || 1; this.taut = d / this.len; if (d > this.len){ this.x = E.x + dx / d * this.len; this.y = E.y + dy / d * this.len; if (this.y < min) this.y = min; }
    const want = this.taut > 0.93 && this.y > min + 0.5 ? Math.atan2(this.x - E.x, E.y - this.y) : 0; this.r += (want - this.r) * Math.min(1, dt * 16); }
}
// a move: for each control, its keys [time, value, how it gets there]
export function pose(move, t, base){ const o = { ...base }; for (const c in move.keys){ const K = move.keys[c]; let v = base[c]; if (t <= K[0][0]) v = K[0][0] === 0 ? K[0][1] : lerp(base[c], K[0][1], (EASE[K[0][2] || 'io'])(t / K[0][0]));
  else { v = K[K.length - 1][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]){ const [t0, a] = K[i - 1], [t1, b, e] = K[i]; v = lerp(a, b, EASE[e || 'io']((t - t0) / (t1 - t0))); break; } } o[c] = v; } return o; }
