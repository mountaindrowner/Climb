// The Hauler and his vault, drawn (hauler.js says what he does, hauler-rig.js where each piece of him is): the puppet; the
// light under his hood; the two draw-hatches with their lids and the chain that joins them; the water in the channel.
import { T, solidAt } from './level.js';
import { ATLAS } from './hauler-atlas.js';
import { makePuppet } from './puppet.js';
import { HOUSE, heightAt } from './regions/drawhouse.js';
const THREE = window.THREE;
const pix = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); }); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const INK = '#181425';
export function drawHauler(scene, R, B){
  const P0 = makePuppet(scene, 'assets/side/px_hauler/atlas.png', ATLAS), all = [], rig = B.rig;
  const flat = (map, w, h, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 16, h / 16), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: o.blending ? 0 : 0.5, depthWrite: false, ...o })); m.position.z = z; scene.add(m); all.push(m); return m; };
  // ---- the light he has: an eye under the hood, and what it throws
  const eye = flat(pix(4, 4, f => { f('#2ce8f5', 0, 0, 4, 4); f('#ffffff', 1, 1, 2, 2); }), 4, 4, 0.0365), halo = flat(pix(24, 24, f => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++){ const d = Math.hypot(x - 11.5, y - 11.5) / 12; if (d < 1 && B4[(y & 3) * 4 + (x & 3)] / 16 < (1 - d) * (1 - d) * 1.3) f('#0099db', x, y); } }), 24, 24, 0.0366, { blending: THREE.AdditiveBlending });
  // ---- the hatches: a kerb of the well's stone round each, that the bucket goes down behind; a lid of boards bound with
  // iron, hinged at its outer end; and the chain from one lid, over the roof, to the other
  const kerb = pix(64, 44, f => { f(INK, 2, 0, 60, 44); f('#5a6988', 3, 1, 58, 7); f('#8b9bb4', 3, 1, 58, 2); f('#c0cbdc', 6, 1, 14, 1); f('#c0cbdc', 38, 1, 9, 1); for (const x of [17, 33, 47]) f(INK, x, 1, 1, 7); f(INK, 3, 8, 58, 1);
    for (let r = 0; r < 4; r++){ const y = 9 + r * 9, off = r % 2 ? 8 : 0; f(r < 2 ? '#3a4466' : '#262b44', 5, y, 54, 8); f(r < 2 ? '#5a6988' : '#3a4466', 5, y, 54, 1); for (let x = off; x < 60; x += 17) if (x > 5) f(INK, x, y, 1, 8); f(INK, 5, y + 8, 54, 1); } for (const [x, w] of [[8, 5], [26, 7], [51, 4]]) { f('#265c42', x, 7, w, 2); f('#3e8948', x, 7, w - 2, 1); } });
  const lid = pix(48, 7, f => { f(INK, 0, 0, 48, 7); f('#733e39', 1, 1, 46, 4); f('#b86f50', 1, 1, 46, 1); f('#3e2731', 1, 5, 46, 1); for (const x of [12, 24, 36]) f('#3e2731', x, 1, 1, 4); for (const x of [6, 38]){ f(INK, x - 1, 0, 6, 7); f('#5a6988', x, 1, 4, 5); f('#8b9bb4', x, 1, 4, 1); } });
  const link = pix(4, 8, f => { f(INK, 0, 0, 4, 8); f('#8b9bb4', 1, 0, 2, 3); f('#5a6988', 1, 4, 1, 3); f('#5a6988', 2, 4, 1, 3); }); link.wrapT = THREE.RepeatWrapping;
  const chain = (x0, y0, x1, y1, z = 0.012) => { const len = Math.hypot(x1 - x0, y1 - y0), map = link.clone(); map.needsUpdate = true; map.wrapT = THREE.RepeatWrapping; map.repeat.set(1, len * 2); const m = flat(map, 4, len * 16, z); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; return m; };
  // the roof over a column of the vault: where its rock begins, over the walking floor
  const roof = c => { let y = heightAt(c) + 6; while (y < HOUSE.h && !solidAt((B.room.tx0 + c + 0.5) * T, (B.room.ty0 + y + 0.5) * T)) y++; return B.room.y0 + y * T; };
  const H2 = B.hatches.map(h => { const k = flat(kerb, 64, 44, 0.044), L = flat(lid, 48, 7, 0.0445), top = roof(HOUSE.hatch[h.k]) + 0.1; k.position.set(h.x, h.y + 9 / 16 - 22 / 16, 0.044); const C = chain(h.x, h.y + 1, h.x, top); return { h, L, C, top }; });
  // along the roof from the one to the other, on iron hooks
  const hook = pix(8, 10, f => { f(INK, 1, 0, 6, 5); f('#5a6988', 2, 0, 4, 4); f('#8b9bb4', 2, 0, 4, 1); f(INK, 2, 5, 5, 5); f('#8b9bb4', 3, 5, 1, 4); f('#5a6988', 4, 8, 2, 1); });
  { let was = null; const [a, b] = HOUSE.hatch; for (let k = 0; k <= 8; k++){ const c = Math.round(a + (b - a) * k / 8), x = (B.room.tx0 + c + 0.5) * T, y = roof(c) - 0.5; const m = flat(hook, 8, 10, 0.013); m.position.set(x, y + 0.3, 0.013);
      if (was){ let px = was.x, py = was.y; for (let s = 1; s <= 5; s++){ const u = s / 5, nx = was.x + (x - was.x) * u, ny = was.y + (y - was.y) * u - 0.45 * 4 * u * (1 - u); chain(px, py, nx, ny); px = nx; py = ny; } } was = { x, y }; } }   // (it hangs a little between them)
  // ---- the channel: a hand's depth of water across the lowest of the floor
  const wx0 = (B.room.tx0 + 49) * T, wx1 = (B.room.tx0 + 58) * T, wy = B.room.y0 + HOUSE.low * T, ww = (wx1 - wx0) * 16;
  const water = flat(pix(ww, 6, f => { f('#0099db', 0, 1, ww, 5); f('#2ce8f5', 0, 0, ww, 1); for (let x = 3; x < ww; x += 11) f('#ffffff', x, 0, 3, 1); }), ww, 6, 0.053, { opacity: 0.62, alphaTest: 0 }); water.position.set((wx0 + wx1) / 2, wy + 3 / 16, 0.053);
  // ---- drops off the buckets
  const drops = [], dropG = new THREE.PlaneGeometry(1 / 16, 2 / 16), dropM = new THREE.MeshBasicMaterial({ color: 0x9fe8ff });
  for (let k = 0; k < 14; k++){ const m = new THREE.Mesh(dropG, dropM); m.visible = false; scene.add(m); drops.push({ m, on: false }); }
  const D = {}; B.skin = [P0];   // (what of it is its body: hits.js)
  D.drip = w => { const d = drops.find(d => !d.on); if (d) Object.assign(d, { on: true, x: w.x, y: w.y, v: 0 }); };
  D.show = v => { P0.m.visible = v; for (const m of all) m.visible = v; };
  D.draw = (dt, P) => {
    P0.draw(rig.parts, rig.x, B.x, B.y, Math.abs(B.s) < 0.12 ? 0.12 * (B.s < 0 ? -1 : 1) : B.s);
    const f = B.flash > 0 ? 0.55 : B.shut > 0.2 ? 0.12 : 0; P0.mat.emissive.setRGB(f, f, f); if (f) P0.mat.emissive.setRGB(f, f * 0.96, f * 0.88);
    const e = rig.eye; if (e){ const x = B.x + B.s * (e.x - rig.x) / 16, y = B.y + e.y / 16, on = e.open > 0.08 && Math.abs(B.s) > 0.4; eye.visible = on; halo.visible = on && e.glow > 0.05; eye.position.set(x, y, 0.0365); eye.scale.y = Math.max(0.25, Math.min(1.25, e.open)); halo.position.set(x, y, 0.0366); halo.scale.setScalar(0.6 + e.glow * 0.8); halo.material.opacity = Math.min(1, 0.35 + e.glow * 0.5);
      if (on && R && R.glint && Math.abs(P.x - B.x) < 22) R.glint(x, y, 0x2ce8f5, 0.35 + e.glow * 0.5, 4.5, 0); }
    if (R && R.glint && Math.abs(P.x - B.x) < 24) R.glint(B.x, B.y + 3, 0x8b9bb4, B.st === 'dead' ? 0.3 : 0.55, 8, 0);   // (his own light, dim: so what he does is seen between the torches)
    for (const { h, L, C, top } of H2){ const a = h.a * 1.75, hx = h.x + h.side * 24 / 16, hy = h.y + 9.5 / 16, dir = -h.side; L.position.set(hx + dir * Math.cos(a) * 24 / 16, hy + Math.sin(a) * 24 / 16, 0.0445); L.rotation.z = dir > 0 ? a : -a;
      // the chain is made fast to the lid's free end
      const ex = hx + dir * Math.cos(a) * 2.7, ey = hy + Math.sin(a) * 2.7, len = Math.hypot(h.x - ex, top - ey); C.position.set((ex + h.x) / 2, (ey + top) / 2, 0.012); C.scale.y = len / C.geometry.parameters.height; C.material.map.repeat.y = len * 2; C.rotation.z = Math.atan2(top - ey, h.x - ex) - Math.PI / 2; }
    for (const d of drops) if (d.on){ d.v -= 22 * dt; d.y += d.v * dt; if (d.y < B.room.y0 + 1 || d.y < B.y - 0.1) d.on = false; d.m.visible = d.on; d.m.position.set(d.x, d.y, 0.046); }
    water.material.opacity = 0.58 + 0.06 * Math.sin(rig.time * 2.2);
  };
  return D;
}
