// The first three puzzles (phase 22, build 147; docs/phase22-sheet.md): one in the Roots, one in each of its wings. Each
// is worked out, not fought and not jumped; it is made of what the place does already; and nobody says how. Set into the
// rooms after they are worn and after every other room of the region is built, so nothing that was there has moved.
//   the delver's crust (tunnel)       a stretch of the tunnel's floor is dried silt over a hollow. It bears him, and
//                                     nothing of his breaks it. The delver comes up where he stands. Beside it, a hole
//                                     where it has come up before, and its run in the rock between the two
//   the float (the drowned hall)      the keepers' water-measure: a float on the water, and hung on its chain the stone lid
//                                     of a dry pit in the floor. High water lifts both. At low water, when the pit is dry,
//                                     the lid is down. On the column beside the float, a hook, where only high water comes
//   counted (the sorting)             a Tallyman lays the sorted on a bier and hauls it up through a hatch in the roof, to
//                                     where the counted lie. It takes whatever lies still on the bier
// What each opens is a gate (rooms.js SLUICE) with a key; solved, the key is in his save as a windlass turned is
// (main.js 'solved'), and it is open from then on.
import { EMPTY, ROCK, SLUICE } from '../rooms.js';

// where each is, in its room's own tiles
export const CRUST = { room: 'tunnel', x: 25, w: 4, h: 2, floor: 14, old: 31, oldw: 3, run: [16, 33], hollow: [21, 5, 29, 11] };
export const FLOAT = { room: 'drownedhall', x: 40, w: 4, floor: 8, pit: 2, lifts: 0.5, high: 24, hook: 39 };   // lifts: how high the water is (0 low, 1 high) when the chain comes taut and the lid leaves the floor
export const BIER = { room: 'sorting', x: 31, w: 3, floor: 2, hatch: [30, 34], under: 12, loft: 14, box: [23, 39], in: [24, 34], top: 20, teller: 36, chest: 26 };
export const KEYS = ['crust', 'float', 'counted'];

export const far = { left: 0, right: 0, build(X){
  const at = (R, x, y) => [R.tx0 + x, R.ty0 + y];
  const fill = (R, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.set(R.tx0 + x, R.ty0 + y, v); };
  const put = (R, type, x, y, more = {}) => { const [a, b] = at(R, x, y); X.marks.push({ type, x: a, y: b, ...more }); };
  const gate = (R, x, y, w, h, key, more = {}) => { fill(R, x, y, x + w - 1, y + h - 1, SLUICE); put(R, 'gate', x, y, { w, h, key, puzzle: true, ...more }); };
  // ---- the tunnel
  const tu = X.roomOf('tunnel'); if (tu){ const C = CRUST, top = C.floor - 1;
    // the roof goes up sooner than it did: over the crust and beside it there is room to stand, and to get clear
    // (for the tallest of him: with the spear he is six tiles and more, and he has to get up out of the hollow under it)
    // And room to land on its far side: this is the way up to the Warden, and with the crust gone it is a leap
    fill(tu, 22, 17, 30, 19, EMPTY); fill(tu, 23, 20, 30, 20, EMPTY);
    // the hollow, a boulder in it to climb out by; the crust over it; and the hole that is there already
    fill(tu, ...C.hollow, EMPTY); fill(tu, C.hollow[2] - 1, C.hollow[1], C.hollow[2], C.hollow[1] + 2, ROCK);
    fill(tu, C.old, C.floor - 2, C.old + C.oldw - 1, top, EMPTY);
    gate(tu, C.x, C.floor - C.h, C.w, C.h, 'crust');
    put(tu, 'crust', C.x, C.floor, { key: 'crust' }); put(tu, 'chest', C.hollow[0] + 2, C.hollow[1], { holds: 'shards' }); put(tu, 'crystal', C.hollow[0] + 5, C.hollow[1]);
    // the delver keeps the inner stretch now: the old hole ends its run on the door's side
    for (const m of X.marks) if (m.type === 'burrower' && m.x >= tu.tx0 && m.x < tu.tx1 && m.y >= tu.ty0 && m.y < tu.ty1) m.x = tu.tx0 + 22;
  }
  // ---- the drowned hall
  const ha = X.roomOf('drownedhall'); if (ha){ const F = FLOAT;
    fill(ha, F.x, F.pit, F.x + F.w - 1, F.floor - 2, EMPTY); gate(ha, F.x, F.floor - 1, F.w, 1, 'float', { float: F.lifts });
    put(ha, 'water', F.x, F.pit, { w: F.w, h: F.floor - F.pit, key: 'breath', gain: 6 });   // (as the drain is: full as soon as the water is over the floor)
    put(ha, 'gauge', F.x, F.floor, { key: 'float' }); put(ha, 'catch', F.hook, F.high - 1, { key: 'float' });
    put(ha, 'chest', F.x + 2, F.pit, { holds: 'shards' });
    // the floor's picture is not laid over the lid: the piece of it that would be is not there
    for (let k = X.marks.length - 1; k >= 0; k--){ const m = X.marks[k]; if (m.type === 'deco' && m.kind === 'mosaic' && m.x === ha.tx0 + 39 && m.y === ha.ty0 + F.floor) X.marks.splice(k, 1); }
  }
  // ---- the sorting
  const so = X.roomOf('sorting'); if (so){ const B = BIER;
    fill(so, B.box[0], B.under, B.box[1], 21, ROCK); fill(so, B.in[0], B.loft, B.in[1], B.top, EMPTY);
    gate(so, B.hatch[0], B.under, B.hatch[1] - B.hatch[0] + 1, B.loft - B.under, 'counted');
    fill(so, B.x, B.floor - 1, B.x + B.w - 1, B.floor - 1, EMPTY);   // the bier lies in a tray in the floor, its top level with it
    put(so, 'mover', B.x + 1, B.floor, { kind: 'free', w: B.w, key: 'bier', look: 'own' });
    put(so, 'teller', B.teller, B.floor, { key: 'counted', up: B.loft - B.floor });
    put(so, 'chest', B.chest, B.loft, { holds: 'shards' }); put(so, 'crystal', B.in[0], B.loft);
  }
} };

// ---- what is in them, painted
export const three = () => { const T3 = typeof window !== 'undefined' && window.THREE; return T3 && T3.Group && T3.CanvasTexture && typeof document !== 'undefined' ? T3 : null; };
export const pix = (T3, w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, (x, y, ww = 1, hh = 1) => g.clearRect(x, y, ww, hh)); const t = new T3.CanvasTexture(c); t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; return t; };
export const mesh = (T3, map, w, h, lit) => new T3.Mesh(new T3.PlaneGeometry(w / 16, h / 16), lit ? lit({ map, transparent: true, alphaTest: 0.5 }) : new T3.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5 }));
export const INK = '#181425', hash = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let TEX = null;
const texes = T3 => TEX || (TEX = {
  // the crust: dried silt, split into plates that have curled at their edges, ragged underneath
  crust: pix(T3, CRUST.w * 8, CRUST.h * 8, f => { const W = CRUST.w * 8, H = CRUST.h * 8, P = [[3, 3], [10, 2], [17, 4], [25, 2], [31, 5], [0, 10], [6, 9], [13, 10], [21, 11], [28, 12], [9, 16], [17, 17], [25, 18]];
    const near = (x, y) => { let a = 99, b = 99, n = 0; P.forEach(([u, v], k) => { const d = Math.hypot((x - u) * 0.85, y - v); if (d < a){ b = a; a = d; n = k; } else if (d < b) b = d; }); return [n, b - a]; };
    const foot = x => H - 1 - Math.round(1.2 + 1.4 * Math.sin(x * 0.9) + (hash(x >> 1, 7) < 0.3 ? 2 : 0));
    for (let x = 0; x < W; x++) for (let y = 0; y <= foot(x); y++){ const [n, d] = near(x, y), [, up] = near(x, y - 1), lit2 = y > 0 && up < 1.1 && d >= 1.1; f(y === 0 || y === foot(x) ? INK : d < 1.1 ? '#3e2731' : lit2 || y === 1 ? '#e8b796' : y > H - 5 ? '#8a5a4a' : hash(n, 9) < 0.45 ? '#b8836a' : '#c28569', x, y); } }),
  // what is left of one at either side, once it has gone
  stub: pix(T3, 7, 12, (f, no) => { for (let y = 0; y < 12; y++){ const w = 6 - Math.floor(y / 2) + (hash(y, 3) < 0.4 ? 1 : 0); for (let x = 0; x < w; x++) f(y < 1 || x === w - 1 ? INK : y < 3 ? '#e4a672' : '#c28569', x, y); } }),
  // its run in the rock: a bore as wide as it is, soft dark earth, the rock pushed up along its edges
  run: pix(T3, (CRUST.run[1] - CRUST.run[0]) * 8, 16, f => { const W = (CRUST.run[1] - CRUST.run[0]) * 8; for (let x = 0; x < W; x++){ const c = 8 + Math.round(Math.sin(x * 0.075) * 1.6), r = 4 + (hash(x >> 2, 1) < 0.35 ? 1 : 0); for (let y = c - r; y <= c + r; y++){ const e = Math.abs(y - c); f(e === r ? (y < c ? '#8b9bb4' : INK) : e >= r - 1 ? '#3e2731' : hash(x >> 1, y) < 0.16 ? '#733e39' : INK, x, y); } if (x % 9 === 4) f('#5a6988', x, c - r - 1, 3, 1); } }),
  // broken silt at the bottom of a hole
  rubble: pix(T3, 24, 7, f => { for (const [cx, w, h] of [[4, 4, 4], [10, 5, 6], [16, 4, 3], [21, 3, 4]]) for (let y = 0; y <= h; y++){ const half = Math.max(1, Math.round(w * Math.sqrt(1 - (y / (h + 1)) ** 2))) - (y === h ? 1 : 0), l = cx - half + (hash(cx, y) < 0.4 ? 1 : 0), r = cx + half - (hash(cx, y + 9) < 0.4 ? 1 : 0); f(INK, l - 1, 6 - y, r - l + 3, 1); if (y < h) f(y > h - 2 ? '#e4a672' : y > 1 ? '#c28569' : '#8a5a4a', l, 6 - y, r - l + 1, 1); } }),
  // the keepers' float: a drum of copper gone green, a band round it, a ring over and under
  drum: pix(T3, 30, 26, f => { for (let y = 0; y < 18; y++){ const in0 = y < 2 || y > 15 ? 4 : y < 4 || y > 13 ? 2 : 1; f(INK, in0 - 1, y + 4, 30 - (in0 - 1) * 2, 1); if (y > 0 && y < 17) f(y < 5 ? '#6fa392' : y > 12 ? '#265c42' : '#3f6f62', in0, y + 4, 30 - in0 * 2, 1); }
    f('#b86f50', 1, 11, 28, 3); f('#feae34', 1, 11, 28, 1); f('#733e39', 1, 13, 28, 1); for (let x = 3; x < 28; x += 5) f(INK, x, 12, 1, 1); f('#8fd3c0', 4, 6, 7, 1); f('#8fd3c0', 3, 7, 3, 1);
    f(INK, 11, 0, 8, 5); f('#c0cbdc', 12, 1, 6, 1); f('#8b9bb4', 12, 1, 1, 4); f('#8b9bb4', 17, 1, 1, 4); f(INK, 13, 22, 4, 4); f('#8b9bb4', 14, 22, 2, 3); }),
  // the lid: the keepers' pale stone, cut to fit, a ring in the middle of it
  lid: pix(T3, FLOAT.w * 8 + 2, 12, f => { const W = FLOAT.w * 8 + 2; f(INK, 0, 3, W, 9); f('#c0cbdc', 1, 4, W - 2, 2); f('#8b9bb4', 1, 6, W - 2, 4); f('#5a6988', 1, 10, W - 2, 1); for (const x of [8, 25]) f('#5a6988', x, 5, 1, 5); f('#0099db', 3, 7, 3, 1); f('#0099db', W - 6, 7, 3, 1); f(INK, W / 2 - 4, 0, 8, 4); f('#feae34', W / 2 - 3, 1, 6, 1); f('#b86f50', W / 2 - 3, 1, 1, 3); f('#b86f50', W / 2 + 2, 1, 1, 3); }),
  link: pix(T3, 4, 8, (f, no) => { f(INK, 0, 0, 4, 8); f('#c0cbdc', 1, 1, 2, 2); no(1, 0, 2, 1); f('#5a6988', 1, 5, 2, 2); }),
  // the hook on the column: its plate, and its arm, which hangs on a pin at one end
  plate: pix(T3, 12, 18, f => { f(INK, 0, 0, 12, 18); f('#3a4466', 1, 1, 10, 16); f('#5a6988', 1, 1, 10, 2); for (const y of [3, 14]) for (const x of [2, 9]) f('#c0cbdc', x, y, 1, 1); }),
  arm: pix(T3, 28, 9, f => { f(INK, 0, 2, 24, 5); f('#b86f50', 1, 3, 22, 3); f('#feae34', 1, 3, 22, 1); f(INK, 20, 0, 8, 4); f(INK, 23, 2, 5, 7); f('#feae34', 24, 3, 3, 5); f('#fee761', 24, 3, 1, 5); f(INK, 0, 1, 6, 7); f('#c0cbdc', 2, 3, 2, 2); }),
  // the bier: a litter of dark wood, two poles, a rail at either end
  bier: pix(T3, 30, 14, f => { f(INK, 0, 6, 30, 6); f('#733e39', 1, 7, 28, 4); f('#b86f50', 1, 7, 28, 1); for (let x = 5; x < 28; x += 6) f(INK, x, 8, 1, 3); for (const x of [1, 26]){ f(INK, x - 1, 0, 5, 8); f('#8b9bb4', x, 1, 3, 6); f('#c0cbdc', x, 1, 1, 6); } }),
  bones: pix(T3, 16, 9, f => { f(INK, 0, 5, 16, 4); f('#ead4aa', 1, 6, 14, 2); f(INK, 0, 4, 3, 5); f('#ead4aa', 1, 5, 1, 3); f(INK, 5, 0, 8, 7); f('#ead4aa', 6, 1, 6, 5); f('#fff2d0', 6, 1, 4, 1); f(INK, 10, 3, 1, 2); f(INK, 8, 5, 1, 1); f('#b86f50', 6, 5, 2, 1); }),
  heap: pix(T3, 40, 12, f => { for (const [x, y] of [[0, 5], [9, 3], [18, 5], [27, 4], [5, 0], [15, -1], [24, 0]]){ f(INK, x, y + 1, 11, 8); f(INK, x + 1, y, 9, 10); f('#ead4aa', x + 1, y + 2, 9, 5); f('#fff2d0', x + 2, y + 1, 6, 1); f(INK, x + 6, y + 4, 2, 2); f(INK, x + 3, y + 7, 1, 1); } }),
  // a leaf of the hatch: old boards on a strap
  leaf: pix(T3, 21, 16, f => { f(INK, 0, 0, 21, 16); f('#733e39', 1, 1, 19, 14); for (const y of [1, 6, 11]) f('#b86f50', 1, y, 19, 1); for (const y of [5, 10]) f(INK, 1, y, 19, 1); for (const x of [4, 15]){ f('#5a6988', x, 1, 2, 14); f('#8b9bb4', x, 1, 1, 14); } }),
});
// a run of chain between two heights, drawn link by link; only as much of it as there is room for
const chain = (e, k, T3, scene, x, y0, y1, z, n) => { const L = e.links = e.links || {}, A = L[k] = L[k] || []; while (A.length < n){ const m = mesh(T3, texes(T3).link, 4, 8); scene.add(m); A.push(m); } A.forEach((m, i) => { const y = y1 - 0.25 - i * 0.5; m.visible = y >= y0; m.position.set(x, y, z); }); };

export const BIERS = { haul: 1.9, lower: 2.6, still: 0.9, count: 0.8, slack: 0.12 };   // still: how long he has to lie without moving; slack: how long a movement may last before it is noticed
export const enemies = {
  crust: { ai: 'crust', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0xc28569, fly: false },
  gauge: { ai: 'gauge', own: true, prop: true, harmless: true, hp: 99, w: 1, h: 0.2, color: 0x3f6f62, fly: false },
  catch: { ai: 'catch', own: true, prop: true, hp: 99, w: 0.7, h: 1.4, color: 0xb86f50, fly: false, guard(e){ e.struck = true; return true; }, onHit(e){ e.hp = e.d.hp; e.struck = true; } },
  // the Tallyman at the bier. He fights nobody: he has the count to keep, and he does not look up from it
  teller: { ai: 'teller', harmless: true, hp: 99, w: 0.6, h: 1.9, color: 0xa22633, fly: false, art: 'px_acolyte', tint: 0xd8cfc0, glow: 0x201a14 },
};
export const ai = {
  crust(e, P, dt, c){
    const T = c.T, key = e.mk.key, gone = c.RULE.gates.has(key), x0 = e.mk.x * T, x1 = x0 + CRUST.w * T; e.st = 'idle';
    // the delver has burst up under it: that breaks it, and nothing else does
    if (!gone && !e.told) for (const q of c.E.list) if (q.type === 'burrower' && q.alive && q.st === 'up' && Math.abs(q.y - e.y) < 0.3 && q.x > x0 - 0.3 && q.x < x1 + 0.3){ e.told = true; q.run = null; c.events.push({ type: 'solved', key, at: { x: (x0 + x1) / 2, y: e.y - 0.3 } }); break; }
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene, add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; }, ox = (e.mk.x - CRUST.x) * T, W8 = CRUST.run[1] - CRUST.run[0];
      add(mesh(T3, X.run, W8 * 8, 16, c.lit), ox + (CRUST.run[0] + W8 / 2) * T, e.y - 0.5, 0.0105);
      e.g = add(mesh(T3, X.crust, CRUST.w * 8, CRUST.h * 8, c.lit), (x0 + x1) / 2, e.y - CRUST.h * T / 2, 0.012);
      e.left = []; const stub = (x, d, own) => { const m = add(mesh(T3, X.stub, 7, 12, c.lit), x + d * 3.5 / 16, e.y - 6 / 16, 0.0121); m.scale.x = d; if (own) e.left.push(m); };
      const o0 = ox + CRUST.old * T, o1 = o0 + CRUST.oldw * T; stub(o0, 1); stub(o1, -1); stub(x0, 1, true); stub(x1, -1, true);
      add(mesh(T3, X.rubble, 24, 7, c.lit), (o0 + o1) / 2, e.y - 1 + 3.5 / 16, 0.0122); e.left.push(add(mesh(T3, X.rubble, 24, 7, c.lit), (x0 + x1) / 2 + 0.3, e.y + (CRUST.hollow[1] - CRUST.floor) * T + 3.5 / 16, 0.0122)); }
    e.g.visible = !gone; for (const m of e.left) m.visible = gone;
  },
  gauge(e, P, dt, c){
    const T = c.T, key = e.mk.key, b = c.RULE.gates.has(key) ? 1 : c.breath(), x = (e.mk.x + FLOAT.w / 2) * T, base = e.y, span = (FLOAT.high - FLOAT.floor) * T, lids = b * span - FLOAT.lifts * span; e.st = 'idle';
    // somebody swimming through where the lid comes down: it rests on them, and does not shut
    c.RULE.lift[key] = Math.abs(P.x - x) < FLOAT.w * T / 2 + 0.3 && P.y < base && P.y + (P.h || 2.4) > base - T ? 1 : 0;
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), S = c.E.scene; e.g = mesh(T3, X.drum, 30, 26); e.lid = mesh(T3, X.lid, FLOAT.w * 8 + 2, 12, c.lit); S.add(e.g); S.add(e.lid); }
    const fy = base + b * span + (c.RULE.gates.has(key) ? 0 : Math.sin(e.age * 1.7) * 0.05), ly = base + Math.max(0, lids);
    e.g.position.set(x, fy + 0.35, 0.042); e.lid.position.set(x, ly - 0.25 + 1.5 / 16 - 0.0, 0.0125);
    chain(e, 'c', T3, c.E.scene, x, ly + 0.05, fy - 0.35, 0.041, Math.ceil(FLOAT.lifts * span / 0.5) + 1);
  },
  catch(e, P, dt, c){
    const key = e.mk.key, held = c.RULE.gates.has(key); e.st = 'idle'; e.cool = Math.max(0, (e.cool || 0) - dt);
    if (e.struck){ e.struck = false; if (!held && e.cool <= 0){ e.cool = 0.5; if (c.breath() > 0.85) c.events.push({ type: 'solved', key, at: { x: e.x + 0.7, y: e.y + 0.7 } }); else c.events.push({ type: 'missed', at: { x: e.x, y: e.y + 0.7 } }); } }
    // its arm: up beside the column until it is struck; then over, and into the float's ring
    const to = held ? 0 : 1.25; e.a = e.a == null ? to : e.a + (to - e.a) * Math.min(1, dt * 9);
    const T3 = three(); if (!T3) return;
    if (!e.g){ const X = texes(T3), g = new T3.Group(), pl = mesh(T3, X.plate, 12, 18), pin = new T3.Group(), arm = mesh(T3, X.arm, 28, 9); pl.position.y = 0.7; arm.position.set(11 / 16, 0, 0.001); pin.position.set(0, 0.95, 0); pin.add(arm); g.add(pl); g.add(pin); g.position.set(e.x, e.y, 0.043); c.E.scene.add(g); e.g = g; e.pin = pin; }
    e.pin.rotation.z = e.a + (e.cool > 0 && !held ? Math.sin(e.cool * 40) * 0.12 : 0);
  },
  teller(e, P, dt, c){
    const T = c.T, mk = e.mk, key = mk.key, B = e.B || (e.B = (c.movers || []).find(m => m.key === 'bier')); if (!B) return;
    const lo = mk.y * T, hi = lo + mk.up * T, near = Math.abs(P.x - e.x) < 16 && Math.abs(P.y - e.y) < 10, say = (what, more) => { if (near) c.events.push({ type: 'bier', what, at: { x: B.fx, y: B.fy }, ...more }); };
    if (!e.job){ e.job = 'fetch'; e.jt = 0; B.fx = B.cx; B.fy = lo; e.vy = 0; }
    const go = j => { e.job = j; e.jt = 0; }; e.jt += dt;
    const hatch = [BIER.hatch[0] - BIER.x - 1, BIER.hatch[1] - BIER.x - 1].map((v, i) => (B.cx / T - 0.5 + v + i) * T), under = lo + (BIER.under - BIER.floor) * T;
    const on = P.grounded && Math.abs(P.x - B.fx) < B.w / 2 + 0.2 && Math.abs(P.y - B.fy) < 0.2, stir = !P.crouch || Math.abs(P.vx) > 0.1 || !!P.atk || P.roll > 0;
    e.lain = on && !stir ? (e.lain || 0) + dt : 0; e.stir = on && stir ? (e.stir || 0) + dt : 0;
    const rest = B.fy <= lo + 1e-4;
    // he is laid square on it before it is hauled, clear of the floor's edge and the hatch's sides; and somebody standing in the tray is not let down on to
    const square = () => { const off = B.fx - P.x; if (on && Math.abs(off) > 0.35) P.x += Math.sign(off) * Math.min(1.5 * dt, Math.abs(off) - 0.35); };
    const below = Math.abs(P.x - B.fx) < B.w / 2 + 0.34 && P.y < B.fy - 0.05 && P.y + (P.h || 2.4) > B.fy - 0.5;
    let show = ['stand', 0]; e.face = -1;
    if (e.job === 'fetch'){ e.face = 1; show = ['attack', Math.min(0.5, e.jt * 0.6)]; if (e.jt > 1.1){ e.bone = 1; go('bring'); } }   // he stoops to the pile
    else if (e.job === 'bring'){ if (on) go('look'); else if (e.jt > 0.5){ e.on = 1; e.bone = 0; say('laid'); go('haul'); } }
    // somebody is on the bier. Standing, they are not to be counted: he waits. Lying still, they are
    else if (e.job === 'look'){ if (!on) go('bring'); else if (e.lain > BIERS.still) go('count'); }
    else if (e.job === 'count'){ show = ['attack', 0.2 + e.jt * 0.2]; square(); if (!on) go('bring'); else if (e.stir > BIERS.slack) go('look'); else if (e.jt > BIERS.count){ e.rider = true; say('haul'); go('haul'); } }
    else if (e.job === 'haul'){ if (e.jt - dt <= 0 && !e.rider) say('haul'); show = ['walk', e.jt * 0.9];
      B.fy = Math.min(hi, B.fy + BIERS.haul * dt);
      if (on && !e.rider && e.lain < 0.02) e.stir += dt;
      if (e.rider) square();
      if (e.stir > BIERS.slack || (e.rider && !on && B.fy < hi - 0.05)){ e.vy = 0; go('drop'); say('drop'); }
      else if (B.fy >= hi - 1e-4){ B.fy = hi; if (e.rider && on && !c.RULE.gates.has(key)) c.events.push({ type: 'solved', key, at: { x: B.fx, y: hi } }); else say('up'); e.on = 0; go('tip'); } }
    else if (e.job === 'tip'){ if (e.jt > 0.9 && !on){ e.rider = false; go('lower'); } }
    else if (e.job === 'lower'){ show = ['walk', 1 - (e.jt * 0.9) % 1]; if (!below) B.fy = Math.max(lo, B.fy - BIERS.lower * dt); if (rest){ say('down'); go('fetch'); } }
    // they moved: he lets go of the chain
    else if (e.job === 'drop'){ e.vy += 26 * dt; const was = B.fy; B.fy = Math.max(lo, B.fy - e.vy * dt); if (Math.abs(P.x - B.fx) < B.w / 2 && P.y > was - 0.6 && P.y < B.fy) P.y = B.fy; e.rider = false; if (rest && e.jt > 0.1){ if (!e.thud){ e.thud = true; say('thud'); e.on = 0; } if (e.jt > 1.6){ e.thud = false; go(on ? 'look' : 'fetch'); } } }
    // the hatch's leaves are pushed up by what comes under them, and fall to behind it (never on somebody in the way)
    const passing = B.fy > under - 2.2 && e.job !== 'drop', inGap = P.x + 0.34 > hatch[0] && P.x - 0.34 < hatch[1] && P.y < hi && P.y + (P.h || 2.4) > under;
    c.RULE.lift[key] = passing || inGap ? BIER.loft - BIER.under : 0; e.st = rest ? 'idle' : 'work';
    c.anim(e, show[0], show[1] % 1);
    const T3 = three(); if (!T3) return; const S = c.E.scene;
    if (!e.g){ const X = texes(T3); e.g = mesh(T3, X.bier, 30, 14); e.bn = mesh(T3, X.bones, 16, 9); e.hd = mesh(T3, X.bones, 16, 9); S.add(e.g); S.add(e.bn); S.add(e.hd); const ox = B.cx / T - 0.5 - BIER.x - 1;
      for (const [x, y] of [[BIER.teller + 1.4, BIER.floor], [BIER.in[0] + 5.2, BIER.loft]]){ const h = mesh(T3, X.heap, 40, 12); if (y === BIER.floor) h.scale.x = 0.62; h.position.set((ox + x) * T, lo + (y - BIER.floor) * T + 6 / 16, 0.021); S.add(h); }
      e.leaves = [-1, 1].map(d => { const p = new T3.Group(), m = mesh(T3, X.leaf, 21, 16, c.lit); m.position.x = -d * 10.5 / 16; p.position.set(d < 0 ? hatch[0] : hatch[1], hi - 0.5, 0.0125); p.add(m); S.add(p); return p; }); }
    e.g.position.set(B.fx, B.fy - 0.02, 0.049); e.bn.visible = !!e.on; e.bn.position.set(B.fx, B.fy + 4.5 / 16, 0.05); e.hd.visible = !!e.bone; e.hd.position.set(e.x - 0.55, e.y + 1.0, 0.05);
    const up = c.RULE.lift[key] > 0 || c.RULE.gates.has(key); e.sw = (e.sw || 0) + ((up ? 1 : 0) - (e.sw || 0)) * Math.min(1, dt * 7); e.leaves[0].rotation.z = e.sw * 1.45; e.leaves[1].rotation.z = -e.sw * 1.45;
    for (const s of [-1, 1]) chain(e, 'b' + s, T3, S, B.fx + s * 0.78, B.fy + 0.3, Math.min(under, hi) - 0.02 < B.fy ? B.fy : under, 0.0118, 14);   // up to the roof at either end
    chain(e, 'pull', T3, S, e.x - 0.42, e.y + 0.9, under, 0.048, 12);   // and down again to his hands
  },
};
