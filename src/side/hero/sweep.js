// Where a blow really goes. Each drawn move is played once, unseen, and the thing in his hand is written down at every
// moment it cuts: a line from where it can hurt to its tip, and how thick it is. A blow touches what those lines touch
// and nothing else, so what is hit is what the drawing went through.
//   sweep(w, move, form) -> for each blow of the move { t, to, segs: [{ x0, y0, x1, y1, r, tip, mx, my }] }, in pixels from
//   his feet, facing right. mx, my: how far the move had carried him by then
import { HeroRig } from './hero-rig.js';
import { MOVES } from './moves.js';
import { WEAPONS } from './gear.js';
const DT = 1 / 120, THICK = { sword: 2.5, greatsword: 4, hammer: 2, spear: 2.5, hooks: 3.5, flail: 6, bow: 2, scythe: 3.5, shield: 2.5 }, DONE = {};
const inside = (L, t, e = 0.004) => (L || []).find(c => t >= c[0] - e && t <= c[1] + e);
const at = (D, q, t) => { const K = D.keys[q]; if (!K) return 0; if (t <= K[0][0]) return K[0][1] * (K[0][0] ? t / K[0][0] : 1); for (let i = 1; i < K.length; i++) if (t < K[i][0]){ const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * u; } return K[K.length - 1][1]; };
export function sweep(w, id, form = w){
  return DONE[w + id + form] ||= (() => {
    const D = MOVES[id], W = WEAPONS[w], rig = new HeroRig('plate', w), hits = D.hits || [], out = hits.map(h => ({ t: h.t, to: h.t, segs: [] })); rig.become(form);
    const Q = { x: 0, y: 0, vx: 0, face: 1, dist: 0, go: 0, mv: null, near: true }; for (let i = 0; i < 40; i++) rig.step(1 / 60, Q);
    // which blow a moment belongs to: the nearest one inside the same stretch of cutting
    const L = [...(D.cuts || []), ...(D.cuts2 || [])], own = (t, cuts) => { const c = inside(cuts, t); let best = -1, bd = 1e9; hits.forEach((h, i) => { const near = c ? inside([c], h.t, 0.03) : null, d = Math.abs(h.t - t); if (near && d < bd){ bd = d; best = i; } }); return best; };
    const mv = { def: D, t: 0, face: 1 }, last = []; Q.mv = mv; let px = 0;
    for (let t = DT; t <= D.end; t += DT){ mv.t = t; const mx = at(D, 'mx', t), my = Math.max(0, at(D, 'y', t)); Q.x = mx; Q.y = my; Q.vx = (mx - px) / DT; px = mx; rig.step(DT, Q);
      const put = (i, a, b, r, tip = 1, what = 0) => { if (i < 0) return; const o = out[i], n = { x0: a.x, y0: a.y, x1: b.x, y1: b.y, r, tip, mx, my, t, what };
        // a quick one is a hand's breadth further on each time it is looked at: what it went through between is filled in, so nothing small slips by
        const l = last[what]; if (l && l.i === i && t - l.n.t < DT * 1.5){ const k = Math.min(8, Math.ceil(Math.hypot(n.x1 + mx - l.n.x1 - l.n.mx, n.y1 - l.n.y1) / 6)); for (let q = 1; q < k; q++){ const u = q / k, m = {}; for (const z of ['x0', 'y0', 'x1', 'y1', 'mx', 'my', 't']) m[z] = l.n[z] + (n[z] - l.n[z]) * u; o.segs.push({ ...n, ...m }); } }
        last[what] = { i, n }; o.segs.push(n); if (t > o.to) o.to = t; };
      const i = own(t, D.cuts), j = own(t, D.cuts2);
      if (i >= 0 && W.main){ put(i, rig.hand, rig.tip, W.chain ? THICK.flail : THICK[w]); if (W.chain && rig.ht) put(i, rig.ht, rig.hand, 1.5, 0, 1);
        if (w === 'hammer' && W.thick){ const k = W.thick[1] / W.len, dx = rig.tip.x - rig.hand.x, dy = rig.tip.y - rig.hand.y, d = Math.hypot(dx, dy) || 1, c = { x: rig.tip.x - dx / d * 7, y: rig.tip.y - dy / d * 7 }; put(i, c, { x: c.x + dx / d * 2, y: c.y + dy / d * 2 }, W.thick[0], 1, 2); } }
      if (j >= 0 && rig.tip2 && rig.in2) put(j, rig.in2, rig.tip2, THICK[w], 1, 3); }
    // a blow with no cut drawn for it is struck with his body: what the move says of it, as high as he is
    out.forEach((o, i) => { if (o.segs.length) return; const h = hits[i], mx = at(D, 'mx', h.t), my = Math.max(0, at(D, 'y', h.t)); o.body = true; for (const y of [4, 11, 18, 25]) o.segs.push({ x0: Math.max(h.lo, -40), y0: y, x1: h.hi - 14, y1: y, r: 4, tip: 1, mx, my, t: h.t }); });
    return out; })();
}
// the same as places in the world, for him where he is now. when: the moment it is asked at (he has moved on since the
// blade was there, or not come to it yet). still: the move is not carrying him (in the air)
export function placed(P, S, when, D, still = false, sink = 2){
  const f = P.face || 1, X = P.x * 16, Y = P.y * 16 - sink, mx = still ? 0 : at(D, 'mx', when), my = still ? 0 : Math.max(0, at(D, 'y', when));
  const segs = S.segs.map(s => { const dx = still ? 0 : s.mx - mx, dy = still ? 0 : s.my - my; return { x0: (X + (s.x0 + dx) * f) / 16, y0: (Y + s.y0 + dy) / 16, x1: (X + (s.x1 + dx) * f) / 16, y1: (Y + s.y1 + dy) / 16, r: s.r / 16, tip: s.tip }; });
  const B = { segs, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }; for (const s of segs){ B.x0 = Math.min(B.x0, s.x0 - s.r, s.x1 - s.r); B.x1 = Math.max(B.x1, s.x0 + s.r, s.x1 + s.r); B.y0 = Math.min(B.y0, s.y0 - s.r, s.y1 - s.r); B.y1 = Math.max(B.y1, s.y0 + s.r, s.y1 + s.r); }
  return B; }
