// The weapon trial: how a blow feels when it lands. What was learned from the user's recording (docs/weapon-balance-sheet.md,
// "What makes a hit land"), made our own way. Four weights: 1 a cut, 2 a good one, 3 a heavy blow, 4 the end of an ember
// attack or a full charge. By weight: how long everything stops, how far the light of the cut runs, how far they go.
// No blow does more or less than it did (rules.js); I.on = false puts back how it was.
import { solidAt } from '../level.js';
import { TRIAL } from '../trial-hook.js';
const THREE = window.THREE, PX = 1 / 16;
export const I = { on: true };
export const STOP = [0, 0.028, 0.055, 0.12, 0.19], KICK = [0, 0.07, 0.13, 0.24, 0.34], SHAKE = [0, 0.05, 0.08, 0.16, 0.28];
const FIRE = ['#ffffff', '#fee761', '#feae34', '#f77622', '#a22633'], IRON = ['#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988'];
let X = null, lines = [], chips = [], stars = [], slides = [], thrown = [], bodies = [], dark = null, dim = 0, ink = 0, rest = 0, jolt = 0, since = 9, frame = 0, spot = null;
export const wire = x => { X = x; clear(); };
export function clear(){ for (const b of bodies) hideBody(b); for (const l of [lines, chips, stars, slides, thrown, bodies]) l.length = 0; dim = ink = rest = jolt = 0; if (X && X.R) X.R.ink = 0; }
const small = e => (e.d.hp || 0) < 12 && !e.d.own && !e.d.cling && !e.d.perch, mid = e => e.y + (e.d.fly ? 0 : e.d.h * 0.5);

// how heavy a blow is. h: the hit in the move (null: something that has left his hand)
export function weigh(A, sw, h, dmg, m = 1){
  if (h && h.light) return 1; const pow = h ? h.pow || 1 : dmg >= 3 ? 3 : 1, end = !!(sw && h && sw.at && sw.at[sw.at.length - 1] === h);
  if (A && (A.special === 'own' && end && pow >= 2 || A.charge > 0.9 && dmg >= 2)) return 4;
  return pow >= 3 || dmg * m >= 3 ? 3 : pow >= 2 || dmg * m >= 2 ? 2 : 1; }

const line = (x, y, a, len, w, life, col = '#fee761') => { lines.push({ x, y, a, len, w, life, t: 0, col }); if (lines.length > 30) lines.shift(); };
const spray = (x, y, a, n, v, ramp = FIRE) => { for (let i = 0; i < n; i++){ const q = a + (Math.random() - 0.5) * 1.1, s = v * (0.35 + Math.random() * 0.9); chips.push({ x, y, vx: Math.cos(q) * s, vy: Math.sin(q) * s + 1.5, t: 0, life: 0.18 + Math.random() * 0.22, ramp, big: Math.random() < 0.3 }); } if (chips.length > 130) chips.splice(0, chips.length - 130); };
export const gleam = (dx, dy) => { if (I.on) stars.push({ t: 0, life: 0.17, dx, dy }); };

// a blow has landed. hits: [{ e, x0, dead }], foe: { x, y } on a keeper or a miniboss, or null. way: 1 or -1. a: the way the blade was going
export function landed({ P, wt, hits, foe, way, rule, end, own }){
  if (!I.on || !X) return; const F = X.FEEL_FX, n = hits.length, flat = way > 0 ? 0.1 : Math.PI - 0.1, col = rule ? '#feae34' : wt >= 3 ? '#fee761' : '#c0cbdc';
  let cx = 0, cy = 0; const pts = hits.map(({ e, x0 }) => ({ x: x0, y: mid(e) })); if (foe) pts.push(foe); for (const q of pts){ cx += q.x / pts.length; cy += q.y / pts.length; } spot = { x: cx, y: cy };
  const a0 = (cx - P.x) * P.face < -0.7 || TRIAL.edge == null ? flat : TRIAL.edge;   // (what is behind him he has gone through: the light lies along the way he went)
  // the stop. A run of small cuts is not made slow by it
  F.hitstop = wt === 1 && since < 0.22 ? 0.018 : STOP[wt]; since = 0; F.shake = Math.max(Math.min(F.shake, 0.1), SHAKE[wt]); F.kick = way * KICK[wt];
  X.sfx.impact(wt >= 3); if (wt === 4) X.sfx.slam(); X.buzz(...[[], [0.15, 0.3, 50], [0.3, 0.4, 70], [0.6, 0.6, 130], [1, 0.8, 220]][wt]);
  // the light of the cut, through what it met, and the sparks going on the way it went
  if (wt >= 3) line(cx, cy, a0, wt === 4 ? 30 : 3.6 + n * 0.4, wt === 4 ? 7 : 5, wt === 4 ? 0.34 : 0.22, col);   // (one for them all: three side by side were a fence)
  for (const q of pts.slice(0, 4)){ const a = a0 + (Math.random() - 0.5) * 0.5; if (wt < 3 || pts.length > 1) line(q.x, q.y, a, wt < 2 ? 1.1 : 1.7, wt < 2 ? 2 : 3, wt < 2 ? 0.1 : 0.15, col); spray(q.x, q.y, way > 0 ? 0.25 : Math.PI - 0.25, [0, 5, 8, 14, 20][wt], [0, 7, 9, 13, 16][wt]); }
  if (wt >= 3) for (let i = 0; i < (wt === 4 ? 5 : 3); i++) line(cx, cy, a0 + 0.5 + i * (wt === 4 ? 0.55 : 0.8) + Math.random() * 0.25, (wt === 4 ? 6 : 2.2) * (0.7 + Math.random() * 0.6), 2, 0.16 + Math.random() * 0.1, '#c0cbdc');
  X.R.glint(cx, cy, 0xffffff, [0, 0.8, 1, 1.5, 2][wt], [0, 3.5, 4, 6, 9][wt], 0.12 + wt * 0.04);
  if (wt === 4) dim = foe && X.FOE === X.BOSS ? 0.25 : 0.6;
  if ((own || end || wt === 4 && hits.some(h => h.dead)) && rest <= 0 && X.OPT.flash){ ink = 0.075; rest = 1.6; }   // ink on bone, for a blink: only for an ember attack's last blow, a full charge that kills, and the blow that ends a fight; never twice close together, and not at all with Flashes off
  if (end){ F.hitstop = Math.max(F.hitstop, 0.2); X.slow(end === 2 ? 0.9 : 0.35); dim = Math.max(dim, 0.4); }
  if (foe) jolt = way * [0, 1, 2, 4, 6][wt];
  // and they are moved: not put somewhere else, but sent there
  for (const { e, x0, dead } of hits){ if (dead) continue; e.flash = Math.max(e.flash, 0.1); const go = e.x - x0; e.x = x0;
    if (wt >= 3 && small(e) && !e.d.fly && Math.sign(go) === way && !thrown.some(t => t.e === e)) thrown.push({ e, vx: Math.min(2.2, Math.max(1, Math.abs(go))) / 0.4 * way, vy: 6.8, floor: e.y, t: 0, hit: new Set([e]) });
    else if (Math.abs(go) > 0.02) slides.push({ e, left: go, fast: wt >= 3, hit: new Set([e]) }); } }
// one that has just been beaten is not gone yet: it is thrown, and goes to pieces where it comes down. True: it has been kept back
export function body(ev, way, wt){
  const e = ev.e; if (!I.on || !e || !e.sprite || e.d.own || e.d.prop || !e.sprite.g.parent) return false; const g = e.sprite.g, k = small(e) ? 1 : 0.5; g.visible = true; e.sprite.mat.emissive.setHex(0xffffff);
  bodies.push({ ev, e, g, x: g.position.x, y: g.position.y, vx: way * (3.4 + wt * 1.5) * k, vy: (4.5 + wt * 1.1) * (k < 1 ? 0.7 : 1), spin: -way * (5 + wt * 2.4) * k, r: 0, t: 0, h: e.d.h * 0.4, hit: new Set([e]) }); return true; }
const hideBody = b => { b.g.visible = false; b.g.rotation.z = 0; };
function burst(b){ hideBody(b); const F = X.FEEL_FX, hs = F.hitstop, sh = F.shake; b.ev.at = { x: b.x, y: b.y }; X.onEvent(b.ev); F.hitstop = hs; F.shake = Math.max(sh, 0.1); spray(b.x, b.y, Math.PI / 2, 10, 8); }
// one thing thrown into another knocks it over too. It takes nothing from it
function knock(x, y, way, hit){ for (const o of X.E.list){ if (!o.alive || hit.has(o) || !small(o) || o.d.harmless || Math.abs(o.x - x) > 0.45 + o.d.w / 2 || Math.abs(mid(o) - y) > 1.2) continue; hit.add(o); o.flash = 0.06; o.stilled = Math.max(o.stilled || 0, 0.4); slides.push({ e: o, left: way * 0.9, fast: false, hit: new Set([o]) }); X.sfx.impact(false); X.fx.burst({ x: (x + o.x) / 2, y }, 8, 0xffe0a8); } }
const wall = (e, nx, way, y) => solidAt(nx + way * (e.d.w || 0.5) * 0.5, y + (e.d.fly ? 0 : 0.35));
function thud(x, y, way){ X.sfx.crack(); X.fx.dust({ x: x + way * 0.4, y }, 14, 3.5); X.FEEL_FX.shake = Math.max(X.FEEL_FX.shake, 0.16); spray(x + way * 0.4, y, way > 0 ? Math.PI : 0, 6, 6, IRON); }

function step(dt){
  for (let i = slides.length - 1; i >= 0; i--){ const s = slides[i], e = s.e, way = Math.sign(s.left); if (!e.alive){ slides.splice(i, 1); continue; }
    const d = s.left * (1 - Math.exp(-dt * 15)), nx = e.x + d; if (wall(e, nx, way, e.y)){ if (s.fast && Math.abs(s.left) > 0.4) thud(e.x, mid(e), way); slides.splice(i, 1); continue; }
    e.x = nx; s.left -= d; if (s.fast) knock(e.x, mid(e), way, s.hit); if (!e.d.fly && Math.random() < 0.3) X.fx.kick({ x: e.x, y: e.y }, -way, 1, 1.4); if (Math.abs(s.left) < 0.03) slides.splice(i, 1); }
  for (let i = thrown.length - 1; i >= 0; i--){ const s = thrown[i], e = s.e, way = Math.sign(s.vx) || s.way; if (!e.alive){ thrown.splice(i, 1); continue; } if (s.vx) s.way = way;
    s.t += dt; s.vy -= 34 * dt; e.y = Math.max(s.floor, e.y + s.vy * dt); const nx = e.x + s.vx * dt; e.stilled = Math.max(e.stilled || 0, 0.32);
    if (s.vx && wall(e, nx, way, e.y)){ thud(e.x, mid(e), way); s.vx = 0; e.stilled = 0.7; } else if (s.vx && !solidAt(nx, s.floor - 0.2)) s.vx = 0; else e.x = nx;
    knock(e.x, mid(e), way, s.hit); e.tilt = -way * 0.55 * Math.sin(Math.min(1, s.t / 0.4) * Math.PI);
    if (e.y <= s.floor && s.vy < 0){ e.tilt = 0; X.fx.puff({ x: e.x, y: e.y }, 10, 2.6); X.sfx.step(); thrown.splice(i, 1); } }
  for (let i = bodies.length - 1; i >= 0; i--){ const b = bodies[i], way = Math.sign(b.vx) || 1; if (!b.g.parent){ bodies.splice(i, 1); continue; }
    b.t += dt; b.vy -= 26 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.spin * dt; knock(b.x, b.y, way, b.hit); if (b.t > 0.03) b.e.sprite.mat.emissive.setHex(b.t < 0.07 ? 0x808080 : 0x200808);
    b.g.position.x = Math.round(b.x * 16) / 16; b.g.position.y = Math.round(b.y * 16) / 16; b.g.rotation.z = Math.round(b.r / 0.2618) * 0.2618; b.g.visible = true;
    const hitWall = solidAt(b.x + way * 0.45, b.y), low = b.vy < 0 && solidAt(b.x, b.y - b.h); if (hitWall) thud(b.x, b.y, way); if (hitWall || low || b.t > 0.75){ bodies.splice(i, 1); burst(b); } }
}
// every frame, after everything has been put where it is
export function draw(dt, sdt){
  if (!X || X.paused) return; frame++; since += dt; rest = Math.max(0, rest - dt); const F = X.FEEL_FX, held = F.hitstop > 0; if (sdt > 0) step(Math.min(0.05, sdt));
  // (the game does not draw again what has been stopped a breath: a heavy blow, that stops them, was the one that showed least)
  for (const e of X.E.list){ if (!e.alive || !e.sprite || e.d.own || e.asleep) continue; const g = e.sprite.g; if (!(e.stilled > 0)){ e.drawn = g.position.y - e.y; if (g.rotation.z) g.rotation.z = 0; continue; } if (e.drawn == null) continue;
    g.position.x = Math.round(e.x * 16) / 16; g.position.y = Math.round((e.y + e.drawn) * 16) / 16; g.rotation.z = Math.round(((e.tilt || 0) + (e.d.fly && !e.d.cling ? e.rot || 0 : 0)) / 0.13) * 0.13; e.sprite.mat.emissive.setHex(e.flash > 0 ? 0xffffff : e.d.glow || 0); }
  // held at the blow, what was struck shivers. A miniboss gives a little, and comes back
  if (held) for (const e of X.E.list) if (e.alive && e.flash > 0 && e.sprite) e.sprite.g.position.x += (frame >> 1) % 2 ? PX : -PX;
  if (!held) jolt *= Math.exp(-dt * 16); const M = X.MINI; if (M && ink > 0) for (const c of M.coats || []){ c.w.visible = false; for (const r of c.rim) r.m.visible = false; } if (M && M.st === 'fight' && M.skin && Math.abs(jolt) > 0.4){ const o = Math.round(jolt + (held ? ((frame >> 1) % 2 ? 1 : -1) : 0)) * PX; for (const q of M.skin) q.m.position.x += o; for (const c of M.coats || []){ for (const r of c.rim) r.m.position.x += o; c.w.position.x += o; } }
  // the country behind goes dark for the heaviest, so that nothing is seen but the blow
  if (!held) dim = Math.max(0, dim - dt * 1.7); if (dim > 0 && !dark){ dark = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshBasicMaterial({ color: 0x0b0810, transparent: true, depthWrite: false })); dark.renderOrder = 0; }
  // the ink: a sheet is hung behind them all, and they are black on it. (A keeper is part of the back wall: for that one the picture itself is inked)
  ink = Math.max(0, ink - dt); if (ink > 0) X.flash(-1); const sheet = ink > 0 && !(X.FOE && X.FOE === X.BOSS); X.R.ink = ink > 0 ? sheet ? -1 : 0.3 : 0; if (sheet) for (const e of X.E.list) if (e.sprite && e.sprite.g.visible) e.sprite.mat.emissive.setHex(0);
  if (dark){ if (dark.parent !== X.R.scene && dim > 0) X.R.scene.add(dark); dark.visible = dim > 0.02; dark.material.color.setHex(sheet ? 0x00ff00 : 0x0b0810); dark.material.opacity = sheet ? 1 : dim; dark.position.set(X.CAM.x, X.CAM.y, 0.026); }
  const slow = held ? 0.2 : 1; for (const l of [lines, stars]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt * (l === lines ? slow : 1)) > l[i].life) l.splice(i, 1);
  for (let i = chips.length - 1; i >= 0; i--){ const c = chips[i], k = dt * (held ? 0.35 : 1); if ((c.t += k) > c.life){ chips.splice(i, 1); continue; } c.vy -= 22 * k; c.x += c.vx * k; c.y += c.vy * k; }
}
// the light itself is drawn over the picture, dot by dot, so the dark of a cave does not swallow it
function stroke(H, x, y, a, len, w, col, core = '#ffffff'){ const c = Math.cos(a), s = -Math.sin(a), flatways = Math.abs(c) >= Math.abs(s), n = Math.round(len * Math.max(Math.abs(c), Math.abs(s)));
  for (let i = -n; i <= n; i++){ const u = Math.abs(i) / (n || 1), th = Math.max(1, Math.round(w * (1 - u * u))), px = flatways ? x + i * Math.sign(c || 1) : x + i * c / Math.abs(s), py = flatways ? y + i * s / Math.abs(c) * 1 : y + i * Math.sign(s); if (px < -4 || px > H.W + 4 || py < -4 || py > H.Hh + 4) continue;
    if (w <= 1 && u > 0.7 && i % 2) continue; const o = th >> 1, q = th >> 2; if (flatways){ H.px(col, px, py - o, 1, th); if (th > 2) H.px(core, px, py - o + q, 1, th - q * 2 || 1); else if (u < 0.7) H.px(core, px, py, 1, 1); } else { H.px(col, px - o, py, th, 1); if (th > 2) H.px(core, px - o + q, py, th - q * 2 || 1, 1); else if (u < 0.7) H.px(core, px, py, 1, 1); } } }
export function hud(H, W, HH, project){
  if (!I.on) return;
  if (ink > 0 && spot){ const [x, y] = project(spot.x, spot.y); for (let k = 0; k < 22; k++){ const a = k / 22 * Math.PI * 2 + (k * 7 % 5) * 0.05, r0 = 58 + (k * 37 % 40), dx = Math.cos(a), dy = Math.sin(a); for (let r = r0; r < 330; r += 2){ const px = x + dx * r, py = y + dy * r; if (px < 0 || py < 0 || px > W || py > HH) break; if (py < 64 && (px < 135 || px > W - 74)) break; const th = Math.min(9, 1 + (r - r0) / 14 | 0); H.px('#181425', px - (th >> 1), py - (th >> 1), th, th); } } }
  for (const l of lines){ const u = l.t / l.life, [x, y] = project(l.x, l.y), w = Math.max(1, Math.round(l.w * (u < 0.25 ? 1 : 1 - (u - 0.25) / 0.75))); stroke(H, x, y, l.a, l.len * 16 * (0.55 + 0.45 * Math.min(1, u * 5)), w, ink > 0 ? '#181425' : l.col, ink > 0 ? '#e43b44' : '#ffffff'); }
  for (const c of chips){ const [x, y] = project(c.x, c.y), col = c.ramp[Math.min(c.ramp.length - 1, Math.floor(c.t / c.life * c.ramp.length))], b = c.big && c.t < c.life * 0.6 ? 2 : 1; H.px(col, x, y, b, b); if (c.t < c.life * 0.5) H.px(col, x - Math.sign(c.vx) * b, y, 1, 1); }
  for (const s of stars){ const q = TRIAL.tip || X.P, [x, y] = project(q.x + (s.dx || 0), q.y + (s.dy || 0)), n = Math.round(9 * Math.sin(Math.min(1, s.t / s.life) * Math.PI)); H.px('#c0cbdc', x - n, y, n * 2 + 1, 1); H.px('#c0cbdc', x, y - n, 1, n * 2 + 1); const m = n >> 1; H.px('#ffffff', x - m, y, m * 2 + 1, 1); H.px('#ffffff', x, y - m, 1, m * 2 + 1); if (n > 5) H.px('#ffffff', x - 1, y - 1, 3, 3); }
}
// he is hit: it is felt from the side it came from. And a blow turned aside comes back up his arm
export function hurt(P, fromX){ if (!I.on) return; const way = Math.sign(P.x - (fromX ?? P.x - P.face)) || 1, F = X.FEEL_FX; F.hitstop = Math.max(F.hitstop, 0.09); F.kick = way * 0.22; F.shake = Math.max(F.shake, 0.2); line(P.x, P.y + 1.3, way > 0 ? 0.3 : Math.PI - 0.3, 2.4, 4, 0.18, '#e43b44'); spray(P.x, P.y + 1.3, way > 0 ? 0.3 : Math.PI - 0.3, 10, 9, ['#ffffff', '#f6757a', '#e43b44', '#a22633']); X.sfx.impact(true); }
export function turned(P, at){ if (!I.on) return; const F = X.FEEL_FX; F.hitstop = Math.max(F.hitstop, 0.045); F.kick = -P.face * 0.12; spray(at.x, at.y, P.face > 0 ? Math.PI - 0.5 : 0.5, 8, 8, IRON); }
export const state = () => ({ lines: lines.length, thrown: thrown.length, bodies: bodies.length, slides: slides.length, ink, dim, jolt });
