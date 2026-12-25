// The way round the ring (regions/ring.js), as the Geode goes round it (geode.js). Its place is one number, `c`, in pixels
// from the west end of the lower gallery: along it, up the east end, back along the upper, and down the west end, and there
// it is 0 again. dir: 1 that way round, -1 the other.
//   An end is not the same way up as down. Going up it keeps to the rock, right round until it is nearly over, and drops on
//   to the island; going down it runs off the island's edge and is caught by the round of the end.
// Pixels: x from the ring's middle column, y from the lower gallery's floor.
import { RING } from './regions/ring.js';
import { RAD } from './geode-rig.js';
export const HALF = (RING.ends[1] - RING.ends[0]) * 4, ROUND = RING.rad * 8, MIDY = (RING.mid - RING.foot) * 8, TOPY = (RING.top - RING.foot) * 8, RUN = HALF * 2;
const PI = Math.PI, STEP = 2, R0 = ROUND - RAD;
function points(up){
  const out = [], put = (x, y) => out.push({ x, y }), G = 900;
  if (up){ const a1 = 74 * PI / 180; for (let a = -PI / 2; a < a1; a += STEP / R0) put(Math.cos(a) * R0, MIDY + Math.sin(a) * R0); const o = out[out.length - 1], v = 170, vx = -Math.sin(a1) * v, vy = Math.cos(a1) * v; for (let t = 0.012; ; t += 0.012){ const y = o.y + vy * t - G / 2 * t * t; if (y <= TOPY + RAD) break; put(o.x + vx * t, y); } const e = out[out.length - 1]; for (let x = e.x - STEP; x > -40; x -= STEP) put(x, TOPY + RAD); put(-40, TOPY + RAD); }
  else { for (let x = -40; x < 4; x += STEP) put(x, TOPY + RAD); let a = 0; for (let t = 0; ; t += 0.012){ const x = 4 + 150 * t, y = TOPY + RAD - G / 2 * t * t; if (Math.hypot(x, y - MIDY) >= R0){ a = Math.atan2(y - MIDY, x); break; } put(x, y); } for (; a > -PI / 2; a -= STEP / R0) put(Math.cos(a) * R0, MIDY + Math.sin(a) * R0); put(0, RAD); }
  // how far along each is, which way it is going there, and whether its floor has changed sides
  let s = 0, th = up ? 0 : 0; out.forEach((p, i) => { const q = out[Math.max(0, i - 1)]; s += Math.hypot(p.x - q.x, p.y - q.y); p.s = s; });
  const turned = up ? out.findIndex((p, i) => i > 4 && p.y < out[i - 1].y && p.x < 60) : out.findIndex(p => p.x > 14);
  out.forEach((p, i) => { const a = out[Math.max(0, i - 5)], b = out[Math.min(out.length - 1, i + 5)]; let d = Math.atan2(b.y - a.y, b.x - a.x); while (d - th > PI) d -= 2 * PI; while (d - th < -PI) d += 2 * PI; th = d; p.th = d; p.over = i >= turned; });
  return { pts: out, len: s }; }
const UP = points(true), DOWN = points(false);   // (the last 40 of the upper gallery belong to the end: it lands there)
export const END = Math.round((UP.len + DOWN.len) / 2), FLAT = RUN - 40 + 0, LAP = RUN + END * 2 + (RUN - 80);
const TOP0 = RUN + END, TOP1 = TOP0 + RUN - 80;
export const wrap = c => ((c % LAP) + LAP) % LAP;
export const ahead = (a, b, dir) => wrap((b - a) * dir);           // how far it is from a to b, going dir
export const inEnd = c => { c = wrap(c); return (c > RUN && c < TOP0) || c > TOP1; };
// where a place on either gallery is, as c
export const low = x => Math.max(0, Math.min(RUN, x + HALF)), high = x => TOP0 + Math.max(0, Math.min(RUN - 80, HALF - 40 - x));
// where it is: x, y of its middle; f, which way it faces; tilt, how far its floor is tipped from the level. scale: how many
// of c's pixels one of its own is
export function place(c, dir){
  c = wrap(c); if (c <= RUN) return { x: c - HALF, y: RAD, f: dir, tilt: 0, scale: 1, end: false }; if (c >= TOP0 && c <= TOP1) return { x: HALF - 40 - (c - TOP0), y: TOPY + RAD, f: -dir, tilt: 0, scale: 1, end: false };
  const east = c < TOP0, u = (c - (east ? RUN : TOP1)) / END, up = east === (dir > 0), P = up ? UP : DOWN, k = up === east ? u : 1 - u;   // k: along the way it is going
  const w = (dir > 0 ? u : 1 - u) * P.len; let a = 0, b = P.pts.length - 1; while (b - a > 1){ const m = (a + b) >> 1; if (P.pts[m].s <= w) a = m; else b = m; } const p = P.pts[a], q = P.pts[b], t = Math.max(0, Math.min(1, (w - p.s) / (q.s - p.s || 1))), m = east ? 1 : -1;
  const f0 = p.over ? -1 : 1, th = p.th + (q.th - p.th) * t; let tilt = f0 > 0 ? th : th - PI; tilt = Math.atan2(Math.sin(tilt), Math.cos(tilt));
  return { x: m * (HALF + p.x + (q.x - p.x) * t), y: p.y + (q.y - p.y) * t, f: f0 * m, tilt: tilt * m, scale: END / P.len, end: true, k }; }
// where on the ring the hero is: by the gallery he is in, or by how far round an end
export function whereIs(x, y){
  if (Math.abs(x) <= HALF) return y < TOPY - 10 ? low(x) : high(x);
  const a = Math.atan2(y + 16 - MIDY, Math.abs(x) - HALF), u = (a + PI / 2) / PI; return wrap(x > 0 ? RUN + u * END : TOP1 + (1 - u) * END); }
export { TOP0, TOP1 };
