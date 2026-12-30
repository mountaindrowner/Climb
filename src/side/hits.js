// Where a miniboss can be hit, and how it says so. One way for all ten:
//   what is hit is what is drawn: his blade against the pixels of its body (B.skin: the puppets drawn for it), not a box
//   gold round it: a blow from where he stands counts in full, now (B.tells(P)). A gold ring: only that place counts, or
//   that is the side to be on. Green round it: a blow cuts it down and does it no harm yet (the Topiary in leaf)
//   a blow is answered where the blade met it: in full (it goes white), in part (dull), or not at all (grey, and a clank)
// P.blade (src/side/hero/blows.js): the lines the drawn blade went along. With it, what those lines touch is what is
// hit; without it (a plunge, an ember art) a box of the reach given. HITS.on off: struck as before build 145 (?hero=old).
import { TRIAL } from './trial-hook.js';
export const HITS = { on: false };
const PX = 1 / 16, LOW = -0.3, HIGH = 3.0, GOLD = 0xfee761, AMBER = 0xfeae34, GREEN = 0x63c74d;

// ---- the drawing, as a thing to hit. A puppet's picture, read once: which of its pixels are there
const READ = new Map();
export function pixels(q){
  const map = q.mat.map, im = map && map.image; if (!im || !im.width || im.complete === false) return null; const key = im.src || im; let r = READ.get(key); if (r) return r;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  READ.set(key, r = { w: c.width, h: c.height, a, white: t }); return r; }
// the pixel of these puppets, inside this box of the world, that is nearest the point (nx, ny); null: none is in it
// (q.body: how many of its pieces are it. What has come off it is drawn after them, and is not)
function meet(skin, x0, x1, y0, y1, nx, ny, on = null){
  let best = null, bd = 1e9; for (const q of skin){ if (!q.m.visible) continue; const im = pixels(q); if (!im) continue; const pos = q.m.geometry.attributes.position.array, uv = q.m.geometry.attributes.uv.array, n = Math.min(q.body ?? 1e4, q.m.geometry.drawRange.count / 6), ox = q.m.position.x, oy = q.m.position.y;
    for (let k = 0; k < n; k++){ const p = k * 12, u = k * 8, ax = pos[p] + ox, ay = pos[p + 1] + oy, ex = pos[p + 3] - pos[p], ey = pos[p + 4] - pos[p + 1], fx = pos[p + 9] - pos[p], fy = pos[p + 10] - pos[p + 1];
      if (Math.min(ax, ax + ex, ax + fx, ax + ex + fx) > x1 || Math.max(ax, ax + ex, ax + fx, ax + ex + fx) < x0 || Math.min(ay, ay + ey, ay + fy, ay + ey + fy) > y1 || Math.max(ay, ay + ey, ay + fy, ay + ey + fy) < y0) continue;
      const ni = Math.max(1, Math.ceil(Math.hypot(ex, ey) / PX / 2)), nj = Math.max(1, Math.ceil(Math.hypot(fx, fy) / PX / 2));
      for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++){ const s = (i + 0.5) / ni, t = (j + 0.5) / nj, x = ax + ex * s + fx * t, y = ay + ey * s + fy * t; if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const d = (x - nx) ** 2 + (y - ny) ** 2; if (d >= bd) continue; const U = uv[u] + (uv[u + 2] - uv[u]) * s + (uv[u + 6] - uv[u]) * t, V = uv[u + 1] + (uv[u + 3] - uv[u + 1]) * s + (uv[u + 7] - uv[u + 1]) * t; if (!im.a[Math.min(im.h - 1, Math.floor((1 - V) * im.h)) * im.w + Math.min(im.w - 1, Math.floor(U * im.w))]) continue; if (on && !on(x, y)) continue; best = { x, y }; bd = d; } } }
  return best; }
// how much is given him: a blade that goes by this close has touched (units)
export const EASE = 2.5 / 16;
const off = (s, x, y) => { const dx = s.x1 - s.x0, dy = s.y1 - s.y0, u = Math.max(0, Math.min(1, ((x - s.x0) * dx + (y - s.y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - s.x0 - dx * u, y - s.y0 - dy * u) - s.r; };
const along = (blade, x, y) => blade.segs.some(s => off(s, x, y) <= EASE);
// a keeper's struck place is round: does his blade come to it? was: what the keeper's own box says, for all that is no blade
export const reaches = (P, x, y, r, was) => P.blade ? P.blade.segs.some(s => off(s, x, y) <= r + EASE) : was;
// and one that is a box: x0..x1, y0..y1
export const crosses = (P, x0, x1, y0, y1, was) => { if (!P.blade) return was; const e = EASE; return P.blade.segs.some(s => { const n = Math.max(1, Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0) * 6)); for (let i = 0; i <= n; i++){ const x = s.x0 + (s.x1 - s.x0) * i / n, y = s.y0 + (s.y1 - s.y0) * i / n; if (x + s.r + e > x0 && x - s.r - e < x1 && y + s.r + e > y0 && y - s.r - e < y1) return true; } return false; }); };
const ready = B => HITS.on && B.skin && B.skin.every(q => pixels(q));
// a blow forward, and a blow all round: does it meet the drawing? (was: what the miniboss's own box says, when this is off)
const byBlade = P => { const b = P.blade, e = EASE; let X = P.x, Y = P.y + 1.5, d = -1; for (const s of b.segs) if (s.tip){ const q = Math.hypot(s.x1 - P.x, s.y1 - P.y - 1.4); if (q > d){ d = q; X = s.x1; Y = s.y1; } } return [b.x0 - e, b.x1 + e, b.y0 - e, b.y1 + e, X, Y, (x, y) => along(b, x, y)]; };
const ahead = (P, reach) => { if (P.blade) return byBlade(P); const f = P.face || 1, a = P.x - 0.5 * f, b = P.x + (reach + 0.1) * f; return [Math.min(a, b), Math.max(a, b), P.y + LOW, P.y + HIGH, P.x + f * reach * 0.6, P.y + 1.5]; };
export const hitsAhead = (B, P, reach, was, skin = B.skin) => ready(B) ? !!meet(skin, ...ahead(P, reach)) : was;
export const hitsRound = (B, P, r, was, skin = B.skin) => ready(B) ? !!meet(skin, P.x - r, P.x + r, P.y - 1.2, P.y + 2.2, P.x, P.y) : was;
// the same, for those that work in a box of the room's own pixels
export const hitsBox = (B, P, x0, x1, was, skin = B.skin) => ready(B) ? !!meet(skin, ...(P.blade ? byBlade(P) : [B.cx + x0 * PX, B.cx + x1 * PX, P.y + LOW - 0.3, P.y + HIGH, P.x, P.y + 1.5])) : was;

// and the other way: is any of its drawing on his (within r)? all: with what has come off it, or hangs from it
export const onHim = (B, P, r = 0.15, skin = B.skin, all = false) => { if (!TRIAL.at || !ready(B)) return true; return !!meet(all ? skin.map(q => ({ m: q.m, mat: q.mat })) : skin, P.x - 2 - r, P.x + 2 + r, P.y - 0.3 - r, P.y + 3.4 + r, P.x, P.y + 1.2, (x, y) => TRIAL.at(x, y, r)); };

// ---- what a blow is answered with
const OWN = new Set(['block', 'miniRing', 'miniOff', 'miniRind', 'miniIron', 'miniSoft', 'miniThud', 'miniChip']), ELSE = new Set(['miniChain', 'miniZap', 'miniLid', 'miniYew', 'miniFlash', 'miniPoints', 'miniStuck', 'miniSnip', 'miniCut']);
const life = B => B.life ? B.life() : B.hp;
function answer(B, at, ev, n, was, dmg, hit){
  const new1 = ev.splice(n), did = was - life(B), told = B.always && hit, full = did >= dmg * 0.7 || told, live = B.st === 'fight' || B.st === 'die'; let own = false, other = false;
  for (const e of new1){ if (e.type === 'hit' && !e.other){ if (did <= 0 && !told) continue; if (at) e.at = at; if (!full){ e.type = 'miniPart'; own = true; } } else if (OWN.has(e.type)){ own = true; if (at) e.at = at; } else if (ELSE.has(e.type) || e.other) other = true; else if (e.type === 'miniLeaf'){ other = true; if (at) e.at = at; } ev.push(e); }
  if (full && (did > 0 || told)) B.white = 0.09;
  if (did <= 0 && !told && B.flash) B.flash = 0;
  if (did <= 0 && !told && at && live && !other){ ev.push({ type: 'miniNo', at, own }); return true; }
  return hit; }
export function readable(B){
  if (!B || !HITS.on) return B; const strike = B.strike, slam = B.slam;
  B.strike = (P, reach, dmg, ev) => { if (!ready(B)) return strike(P, reach, dmg, ev); const n = ev.length, was = life(B), at = B.st === 'dead' ? null : meet(B.skin, ...ahead(P, reach)); return answer(B, at, ev, n, was, dmg, strike(P, reach, dmg, ev)); };
  B.slam = (P, r, dmg, ev) => { if (!ready(B)) return slam(P, r, dmg, ev); const n = ev.length, was = life(B), at = B.st === 'dead' ? null : meet(B.skin, P.x - r, P.x + r, P.y - 1.2, P.y + 2.2, P.x, P.y); return answer(B, at, ev, n, was, dmg, slam(P, r, dmg, ev)); };
  return B; }

// ---- and what is seen: the line round it, the white of a blow, the ring
const flat = (map, color) => new THREE.MeshBasicMaterial({ map, color, alphaTest: 0.5, transparent: true, side: THREE.DoubleSide, depthWrite: false });
function coat(B, scene, q){
  const im = pixels(q); if (!im) return null; const own = new THREE.BufferGeometry(); for (const k of ['position', 'uv', 'normal']) own.setAttribute(k, q.m.geometry.attributes[k]); own.setIndex(q.m.geometry.index);   // (the same pieces, but only those that are it)
  const line = flat(im.white, GOLD), white = flat(im.white, 0xffffff), rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(o => { const m = new THREE.Mesh(own, line); m.frustumCulled = false; m.visible = false; m.renderOrder = q.m.renderOrder; scene.add(m); return { m, o }; });
  const w = new THREE.Mesh(own, white); w.frustumCulled = false; w.visible = false; scene.add(w); return { q, own, line, rim, w }; }
function ringTex(){ const c = document.createElement('canvas'); c.width = c.height = 33; const g = c.getContext('2d'); for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++){ const d = Math.hypot(x - 16, y - 16), a = Math.abs(((Math.atan2(y - 16, x - 16) / (Math.PI / 2)) % 1 + 1) % 1 - 0.5); if (a > 0.17 && d > 11.4 && d < 16.3){ g.fillStyle = d > 12.4 && d < 15.3 && a > 0.22 ? '#ffffff' : '#181425'; g.fillRect(x, y, 1, 1); } } const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
let RING = null, clock = 0;
export function show(B, P, scene, R, dt){
  if (!B || !HITS.on || !B.skin || !P) return; clock += dt; B.white = Math.max(0, (B.white || 0) - dt); if (!B.coats || B.coats.length < B.skin.length){ if (!ready(B)) return; B.coats = B.skin.map(q => coat(B, scene, q)); B.rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(33 * PX, 33 * PX), new THREE.MeshBasicMaterial({ map: RING ||= ringTex(), transparent: true, alphaTest: 0.5, depthWrite: false })); m.visible = false; scene.add(m); return m; }); }
  const on = B.st === 'fight' && B.near(P) && P.hp > 0, look = on ? B.tells(P) : {}, beat = Math.sin(clock * 7) > -0.2;
  B.coats.forEach((c, i) => { const k = look.each ? look.each[i] : look.line, m = c.q.m, z = m.position; c.own.setDrawRange(0, Math.min(c.q.body ?? 1e4, m.geometry.drawRange.count / 6) * 6); c.line.color.setHex(k === 'now' ? (Math.sin(clock * 26) > 0 ? 0xffffff : AMBER) : k === 'leaf' ? GREEN : beat ? GOLD : AMBER);
    for (const { m: r, o } of c.rim){ r.visible = !!k && m.visible; if (r.visible) r.position.set(z.x + o[0] * PX, z.y + o[1] * PX, z.z - 0.00015); }
    c.w.visible = m.visible && (look.each ? (B.whites ? B.whites(i) : false) : B.white > 0); if (c.w.visible) c.w.position.set(z.x, z.y, z.z + 0.00015); });
  B.rings.forEach((m, i) => { const r = look.ring && look.ring[i]; m.visible = !!r; if (!r) return; m.position.set(Math.round(r.x * 16) / 16, Math.round(r.y * 16) / 16, 0.07); m.material.color.setHex(beat ? GOLD : AMBER); m.rotation.z = Math.floor(clock * 6) * Math.PI / 8 % (Math.PI / 2) > 0.7 ? Math.PI / 4 : 0; if (R && R.glint) R.glint(r.x, r.y, AMBER, 0.7, 4, 0); }); }
