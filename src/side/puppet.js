// A miniboss is a puppet of many pieces (decision 0.39): its rig (rig.js, and a file of its own) says where each piece is,
// and this draws them all, back to front, in one go: one picture with every piece on it (tools/atlas.py), one mesh whose
// corners are moved every frame. Ninety pieces cost the phone what one creature does.
import { lit, pixTex } from './render.js';
const THREE = window.THREE, PX = 1 / 16;
export function makePuppet(scene, url, atlas, max = 128, z = 0.036){
  const pos = new Float32Array(max * 12), uv = new Float32Array(max * 8), nrm = new Float32Array(max * 12), idx = new Uint16Array(max * 6);
  for (let k = 0; k < max; k++){ idx.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6); for (let c = 0; c < 4; c++) nrm[k * 12 + c * 3 + 2] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mat = lit({ map: pixTex(url), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x000000 }), m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.position.z = z; scene.add(m);
  // parts: [picture, x, y, angle, anchor x, anchor y, scale x, scale y], in pixels, facing right. x0: the rig's own place.
  // (ox, oy): where that is in the world. s: which way he faces, 1 or -1, and on the way round between them
  const draw = (parts, x0, ox, oy, s) => { let n = 0; m.position.x = ox; m.position.y = oy;
    for (const [name, x, y, r, ax, ay, sx, sy] of parts){ const A = atlas.at[name]; if (!A || n >= max) continue; const [u, v, w, h] = A, c = Math.cos(r), q = Math.sin(r), l = -ax * sx, rt = (w - ax) * sx, t = ay * sy, b = (ay - h) * sy;
      // (the corners go round the other way for a piece that is mirrored, so its face is always to the light)
      const turn = s * sx * sy < 0, C = turn ? [[rt, b, 1, 1], [l, b, 0, 1], [l, t, 0, 0], [rt, t, 1, 0]] : [[l, b, 0, 1], [rt, b, 1, 1], [rt, t, 1, 0], [l, t, 0, 0]];
      for (let k = 0; k < 4; k++){ const [px, py, cu, cv] = C[k], p = n * 12 + k * 3, o = n * 8 + k * 2; pos[p] = (x - x0 + c * px - q * py) * PX * s; pos[p + 1] = (y + q * px + c * py) * PX; uv[o] = (u + cu * w) / atlas.w; uv[o + 1] = 1 - (v + cv * h) / atlas.h; }
      n++; }
    g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; };
  return { m, mat, draw, off(){ scene.remove(m); g.dispose(); mat.dispose(); } };
}
