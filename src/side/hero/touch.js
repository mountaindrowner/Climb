// Does a blade touch a creature? The blade: lines with a thickness (sweep.js). The creature: its picture as it is drawn
// this moment, pixel by pixel. `EASE`: how much is given him, in units: a cut that passes two pixels off still counts.
import { pixels, EASE } from '../hits.js';
export { EASE };
// the creature's drawn body now: { x0, x1, y0, y1 } and has(x, y); without a picture, the box its definition gives
export function drawnOf(e){
  const s = e.sprite, m = s && s.g.visible && s.plane && s.mat.map, im = m && m.image && m.image.width ? pixels({ mat: s.mat }) : null;
  if (!im){ const w = e.d.w, y0 = e.d.fly ? e.y - e.d.h / 2 : e.y, y1 = e.y + (e.d.fly ? e.d.h / 2 : e.d.h); return { box: true, x0: e.x - w, x1: e.x + w, y0, y1, has: (x, y) => x > e.x - w && x < e.x + w && y > y0 && y < y1 }; }
  const p = s.plane, g = s.g, gr = g.rotation.z, c0 = Math.cos(gr), s0 = Math.sin(gr), cx = g.position.x + p.position.x * c0 - p.position.y * s0, cy = g.position.y + p.position.x * s0 + p.position.y * c0, r = gr + p.rotation.z, co = Math.cos(r), si = Math.sin(r), sx = p.scale.x * (g.scale ? g.scale.x : 1), sy = p.scale.y * (g.scale ? g.scale.y : 1), u0 = m.offset.x, uw = m.repeat.x;
  const has = (x, y) => { const dx = x - cx, dy = y - cy, a = (dx * co + dy * si) / sx + 0.5, b = (-dx * si + dy * co) / sy + 0.5; if (a < 0 || a >= 1 || b < 0 || b >= 1) return false; return !!im.a[Math.floor((1 - b) * im.h) * im.w + Math.floor((u0 + a * uw) * im.w)]; };
  const hw = (Math.abs(sx * co) + Math.abs(sy * si)) / 2, hh = (Math.abs(sx * si) + Math.abs(sy * co)) / 2;
  return { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh, has }; }
const RING = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
// where the blade met it, or null. tip: whether it was the part that hurts most
export function touches(B, D, ease = EASE){
  if (B.x0 - ease > D.x1 || B.x1 + ease < D.x0 || B.y0 - ease > D.y1 || B.y1 + ease < D.y0) return null;
  let n = 0, X = 0, Y = 0, tip = false;
  for (const s of B.segs){ const r = s.r + ease; if (Math.min(s.x0, s.x1) - r > D.x1 || Math.max(s.x0, s.x1) + r < D.x0 || Math.min(s.y0, s.y1) - r > D.y1 || Math.max(s.y0, s.y1) + r < D.y0) continue;
    const k = Math.max(1, Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0) * 16 / 2));
    for (let i = 0; i <= k; i++){ const x = s.x0 + (s.x1 - s.x0) * i / k, y = s.y0 + (s.y1 - s.y0) * i / k; for (const q of [1, 0.5]) for (const [a, b] of RING) if (D.has(x + a * r * q, y + b * r * q)){ n++; X += x + a * r * q; Y += y + b * r * q; if (s.tip) tip = true; } } }
  return n ? { x: X / n, y: Y / n, tip } : null; }
