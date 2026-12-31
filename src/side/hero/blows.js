// How his weapons land, and the one rule each has. It answers the calls the game makes through trial-hook.js (swing,
// hurt, event). A blow is worked out creature by creature, because most of the rules ask something of the one being
// struck: is it attacking, how far down the chain is it, how fresh is it. What a blow touches is what its drawing went
// through (sweep.js, touch.js), against the creature's own drawn pixels.
import { TRIAL } from '../trial-hook.js';
import { piece } from './hero-rig.js';
import { pose, clamp } from '../rig.js';
import { strikeEnemies, hitBox } from '../enemies.js';
import { solidAt } from '../level.js';
import { ARMS, isRollInv, ARTS } from '../motor.js';
import { IN } from '../../core/input.js';
import { KIT, MADE, make, as } from './weapons.js';
import { sweep, placed } from './sweep.js';
import { drawnOf, touches } from './touch.js';
import * as IMP from './impact.js';
import { kindOf } from './marks.js';
import { FORM, BODIES, body as formOf, struck, leapt } from './bodies.js';
import { MOVES } from './moves.js';

export const S = { pair: ['sword', 'hammer'], armour: 'plate', clock: 0, tell: 0, texts: [], shots: [], loose: [], later: [], stats: null, inBlow: false };
export const fresh = () => ({ t: 0, taken: 0, lost: 0, by: {}, over: false });
const of = w => (S.stats.by[w] ||= { swings: 0, landed: 0, dmg: 0, rule: 0, kills: 0 });
export function calm(){ Object.assign(S, { answer: 0, frenzy: 0, cuts: 0, stored: 0, tell: 0, charge: 0 }); S.texts.length = 0; for (const s of S.shots) X.R.scene.remove(s.m); S.shots.length = 0; S.loose.length = 0; S.later.length = 0; S.stats = fresh(); IMP.clear(); }
let X = null; export const wire = x => { X = x; IMP.wire(x); calm(); };

const say = (x, y, str, gold, size = 1) => { if (!TRIAL.on) return; if (IMP.I.on){ if (/^[A-Z ]+$/.test(str) && S.texts.some(t => t.str === str && t.t < 0.7)) return; if (/^[\d.]+$/.test(str)) y += size > 1 ? 1.5 : 0.9; }   // (clear of the mark the blow leaves)
  if (size > 1) for (let k = 0; k < 4 && S.texts.some(t => t.t < 0.1 && Math.abs(t.x - x) < 1.1 && Math.abs(t.y - y) < 0.7); k++) y += 1; else if (/[A-Z]/.test(str)) for (let k = 0; k < 4 && S.texts.some(t => t.t < 0.3 && Math.abs(t.x - x) < 2.5 && Math.abs(t.y - y) < 0.5); k++) y += 0.55; S.texts.push({ x, y, str, gold, size, t: 0, dx: (S.texts.length % 3 - 1) * 0.3 }); if (S.texts.length > 24) S.texts.shift(); };
const rule = (w, x, y) => { of(w).rule++; const last = S.said || 0; if (S.clock - last > 0.35){ S.said = S.clock; say(x, y + 0.9, KIT[w].rule.toUpperCase(), 2); } };
// what a creature is doing when it is on its way to hurting him
const COMING = new Set(['windup', 'lunge', 'dive', 'launch', 'charge', 'swat', 'rush', 'rise', 'up', 'wind', 'tell', 'strike', 'thrust', 'swing', 'lash', 'swell', 'burst', 'bar', 'slash', 'slam', 'sweep']);
export const coming = e => COMING.has(e.st) || !!e.warn;
const small = e => (e.d.hp || 0) < 12 && !e.d.own && !e.d.cling && !e.d.perch;
const heartOf = e => e.d.hp || 1;

// how much more this blow does to this one, and whether that was the weapon's rule
function worth(w, P, A, e, d, met){
  if (w === 'sword' && A.answer) return [2, true];
  if (w === 'greatsword' && A.charge > 0.15) return [1 + 1.5 * A.charge, A.charge > 0.6];
  if (w === 'spear'){ const k = e && d < 1.35 ? 0.6 : 1; return (e ? coming(e) : S.tell > S.clock) ? [2 * k, true] : [k, false]; }   // inside the point there is only the shaft
  if (w === 'hooks' && S.frenzy) return [1 + 0.4 * S.frenzy, true];
  if (w === 'flail' && (met ? met.tip && d > 1.7 : d > (A.span || 4.2) - 1.3)) return [2, true];   // its head, at the end of the chain; the chain itself only stings
  if (w === 'scythe'){ const h = e ? e.hp / heartOf(e) : X.FOE && S.bossHp ? X.FOE.hp / S.bossHp : 1; return h > 0.5 ? [0.85, false] : [1.8, true]; }
  if (w === 'shield' && A.stored) return [1 + 0.67 * A.stored, true];
  return [1, false];
}
// what the game's own gifts add to a blow: the sword's tempering (its last cut, then every cut), the whetstone (any
// weapon's last). Shared out over a blow that lands several times
function gifts(P, A, w, sw, h){ if (TRIAL.on || !A || !sw || !X.has) return 0; const last = A.special || A.i === 2, n = sw.at.length || 1, e = w === 'sword' ? X.G.edge || 0 : 0; return ((e >= 2 || e && last ? 1 : 0) + (last && X.has('whetstone') ? 1 : 0)) / n; }
// one blow, over everything it could touch. blade: the lines it went along (sweep.js); or o.box, a place. from: where it
// is struck from. front, back: how far it goes either way, for what is not a creature
// a thing that stands where it is (a fire, a lever, a rope: prop) and that his own step took him through on the way to this
// blow: it is struck. The blade comes down past it, and he had it in front of him when he began (build 149; a creature is not
// a thing: what gets past his guard there is the fight)
export const ranThrough = (P, A, e) => { if (!A || A.x0 == null || !e.d.prop) return false; const y0 = e.d.fly ? e.y - e.d.h / 2 : e.y, y1 = e.y + (e.d.fly ? e.d.h / 2 : e.d.h), f = P.face || 1; return (e.x - A.x0) * f > 0 && (P.x - e.x) * f > -0.2 && Math.abs(P.x - A.x0) > 0.2 && y1 > P.y && y0 < P.y + 2.2; };
export function strikeAll(P, A, w, h, front, back, dmg, o = {}){
  const K = KIT[w], out = [], H = { ...(K.heavy || {}), sure: true }, third = A && !A.special && A.i === 2 && w === 'hammer', seen = o.seen || new Set(); let any = false; const sw = A && MADE[w] ? A.special ? MADE[w][A.special] : MADE[w].combo[A.i] : null, moved = []; let wt = 0, ruled = false, touched = null; const kind = kindOf(w, sw, h), slam = !!(h && (h.k === 'rocks' || sw && MOVES[sw.move].quake && Math.abs(MOVES[sw.move].quake - h.t) < 0.09));
  H.near = 0; if (third){ H.knock = 1.8; H.stagger = 1.3; } dmg += gifts(P, A, w, sw, h);
  const Q = P, E = X.E, blade = o.blade || null;
  for (const e of [...E.list]){ if (!e.alive || seen.has(e) || Math.abs(e.x - P.x) > 14 || Math.abs(e.y - P.y) > 12) continue;
    let met = blade ? touches(blade, drawnOf(e)) : null; if (!met && blade && ranThrough(P, A, e)) met = { x: e.x, y: e.y + (e.d.fly ? 0 : e.d.h * 0.6), tip: false }; if (!met && !o.box) continue;
    const d = Math.abs((met ? met.x : e.x) - P.x), [m, by] = worth(w, P, A || {}, e, d, met), hp = e.hp, x0 = e.x, one = { ...E, list: [e] }, one0 = out.length; let guard = null, was = false;
    if (third && e.d.guard){ guard = e.d.guard; was = guard(e, P); if (was) e.d.guard = null; }
    let hit = false;
    if (o.box) { const s2 = new Set(); hitBox(one, o.box[0], o.box[1], o.box[2], o.box[3], dmg * m, out, s2, o.box[4] ?? P.x); hit = s2.size > 0; for (let i = one0; i < out.length; i++) if (out[i].type === 'hit') out[i].heavy = dmg * m >= 2; }
    else { const behind = (e.x - P.x) * P.face < -0.2; hit = strikeEnemies(one, behind ? { ...Q, face: -P.face } : Q, front, dmg * m, out, false, H); }
    if (guard) e.d.guard = guard;
    if (!hit) continue; seen.add(e); any = true; const did = hp - e.hp, x = e.x, y = e.y + (e.d.fly ? 0.4 : e.d.h);
    if (did > 0){ of(w).dmg += Math.min(hp, did); { const k = IMP.weigh(A, sw, h, dmg, m); wt = Math.max(wt, k); ruled ||= by; say(x, y + 0.3, String(Math.round(did * 10) / 10), by ? 1 : 0, IMP.I.on && k >= 3 ? 2 : 1); } if (by) rule(w, x, y); }
    if (was){ rule('hammer', x, y); }
    if (third && did > 0 && e.alive && small(e)){ e.stilled = Math.max(e.stilled || 0, 1.3); if (!was) rule('hammer', x, y); }
    if (w === 'flail' && by && e.alive && !e.d.own){ e.stilled = Math.max(e.stilled || 0, small(e) ? 0.8 : 0.3); X.fx.ring({ x, y: e.y + e.d.h * 0.5 }, 0xffd27a); }
    if (e.alive && small(e)){
      if (h && h.pull || w === 'scythe' && !A.special){ const to = P.x + Math.sign(e.x - P.x || P.face) * 1.0, k = clamp(to - e.x, -1.6, 1.6); for (let i = 0; i < 8; i++){ const nx = e.x + k / 8; if (solidAt(nx, e.y + 0.4)) break; e.x = nx; } e.stilled = Math.max(e.stilled || 0, 0.3); }
      if (h && h.carry){ const nx = P.x + P.face * 1.3; if (!solidAt(nx, e.y + 0.4)) e.x = nx; e.stilled = Math.max(e.stilled || 0, 0.25); }
      if (h && (h.loft || h.toss)) S.loose.push({ e, vy: h.toss ? 7 : 11, floor: e.y, t: 0, vx: h.toss ? -P.face * 5 : 0 });
      if (o.third && e.d.fly && !S.loose.some(l => l.e === e)){ S.loose.push({ e, vy: -2, floor: null, t: 0, vx: 0, down: 1.9 }); rule('bow', x, y); } }
    if (!e.alive){ of(w).kills++; if (w === 'scythe'){ X.EMBER.n = Math.min(X.EMBER.cap, X.EMBER.n + 3); say(P.x, P.y + P.h + 0.2, '+3 EMBERS', 1); of(w).rule++; } }
    if (did > 0) moved.push({ e, x0, dead: !e.alive, at: met }); }
  // a keeper, or a miniboss
  const F = X.FOE; if (F && F.strike && !seen.has(F)){
    const hp = F.hp, from = { ...(o.from || Q), blade }, n0 = out.length, go = (p, r, m) => { F.strike(p, r, dmg * m, out); return out.length > n0; };
    const [m, by] = worth(w, P, A || {}, null, 0); let tip = false, ok = false;
    if (w === 'flail' && A && !A.special && !o.from){ const inner = Math.max(0.5, front - 1.3); ok = go(from, inner, 1); if (!ok){ ok = go(from, front, 2); tip = ok; } } else ok = go(from, front, m);
    if (!ok && back) ok = go({ ...from, face: -from.face }, back, m); if (!ok && A && A.up) ok = go({ ...from, y: from.y + 1.6 }, Math.max(1, front - 1), m);
    if (ok) seen.add(F);
    const did = hp - F.hp; if (did > 0){ any = true; of(w).dmg += did; const q = (out.find((v, i) => i >= n0 && v.at) || {}).at || { x: P.x + P.face * front, y: P.y + 1.6 }; { const k = IMP.weigh(A, sw, h, dmg, tip ? 2 : m); wt = Math.max(wt, k); ruled ||= by || tip; touched = { x: q.x, y: q.y }; say(q.x, q.y + 0.6, String(Math.round(did * 10) / 10), by || tip ? 1 : 0, IMP.I.on && k >= 3 ? 2 : 1); } if (by || tip) rule(w, q.x, q.y); }
    else if (ok && out.slice(n0).some(v => v.type === 'hit')) any = true; }
  if (X.ITEMS && !o.late) X.ITEMS.strike(o.from || P, front, out);
  const way = o.box ? Math.sign((o.from ? o.from.face : P.face) || 1) : P.face || 1; for (const q of moved) q.way = back && q.e.x < P.x !== way < 0 ? -way : way;
  S.inBlow = true; for (const v of out) if (!(v.type === 'kill' && IMP.body(v, (moved.find(q => q.e === v.e) || {}).way || way, wt, kind, slam))) X.onEvent(v); S.inBlow = false;
  if (IMP.I.on){ if (wt){ const dead = F && touched && F.hp <= 0 ? 2 : X.E.list.length && moved.some(q => q.dead) && !(F && F.hp > 0) && !X.E.list.some(e => e.alive && !e.d.prop && !e.d.harmless) ? 1 : 0; IMP.landed({ P, wt, hits: moved, foe: touched, way, rule: ruled, end: dead, own: !!(A && A.special === 'own' && wt === 4), kind, slam, count: h && sw ? sw.at.indexOf(h) + (A.special ? 0 : A.i) : 0, ...(o.a != null ? { a: o.a } : {}) }); } else { const v = out.find(v => v.at && /^(block|mini(No|Ring|Off|Rind|Iron|Thud))$/.test(v.type)); if (v) IMP.turned(P, v.at); } }
  else if (any) X.FEEL_FX.hitstop = Math.min(X.FEEL_FX.hitstop, dmg >= 3 || h && h.pow >= 3 ? 0.07 : 0.025);   // the world stops a breath: longer for the heavy ones, or a weapon of many small cuts is a slow one
  if (any && A){ if (!A.paid){ A.paid = true; of(w).landed++; if (w !== 'bow' && A.special !== 'own') X.EMBER.n = Math.min(X.EMBER.cap, X.EMBER.n + (X.has && X.has('flint') ? 2 : 1)); }
    if (w === 'hooks'){ S.cuts++; if (S.cuts >= 5 && S.frenzy < 3){ S.cuts = 0; S.frenzy++; say(P.x, P.y + P.h + 0.3, 'FASTER', 1); X.fx.ring({ x: P.x, y: P.y + 1.2 }, 0xe43b44); } } }
  return any;
}
// it has come down on the ground, whether or not on anyone. k: 1 the greatsword, 2 the hammer, 3 the hammer with all of him
// behind it. Under the hammer small things that stand near are thrown off their feet a moment
function quake(P, x, k, any){
  const F = X.FEEL_FX, y = P.y, fx = X.fx; if (!solidAt(x, y - 0.2)) return; F.shake = Math.max(F.shake, [0, 0.2, 0.3, 0.46][k]); X.R.shock(x, y + 0.15, true); if (IMP.I.on && !any) IMP.crack(x, y, k + 1, P.face, k > 1 ? 'crunch' : 'cleave');
  for (const d of [1, -1]){ fx.kick({ x, y }, d, 8 + k * 5, 2.4 + k * 1.3); for (let i = 1; i <= k * 2; i++) S.later.push({ t: i * 0.045, f: () => { const q = x + d * i * 0.75; if (solidAt(q, y - 0.2) && !solidAt(q, y + 0.3)) fx.kick({ x: q, y }, d, 4, 1.6 + k * 0.4); } }); }
  if (X.sfx.slam) X.sfx.slam(); else X.sfx.impact(true); if (k > 1) X.sfx.crack(); X.buzz(...[[], [0.4, 0.5, 90], [0.8, 0.8, 160], [1, 1, 260]][k]);
  if (k < 2) return; const far = k === 3 ? 5.5 : 3.6; for (const e of X.E.list) if (e.alive && !e.d.fly && !e.d.own && !e.d.harmless && !e.d.cling && !e.d.perch && (e.d.hp || 0) < 12 && Math.abs(e.x - x) < far && Math.abs(e.y - y) < 0.6){ e.stilled = Math.max(e.stilled || 0, k === 3 ? 0.55 : 0.32); IMP.I.on && IMP.hop(e); }
}
// where the blade of this blow goes, from where he is now (late: at the end of the stroke, for what has come into it since)
function bladeOf(P, A, sw, w, h, when){ const i = sw.at.filter(q => q.k === 'cut').indexOf(h), L = sweep(w, sw.move, FORM.on ? w : 'sword')[i]; return L && L.segs.length ? { ...placed(P, L, when, MOVES[sw.move], A.sky), to: L.to } : null; }
function land(P, A, sw, w, h){
  const blade = bladeOf(P, A, sw, w, h, h.t), f = P.face || 1, front = Math.max(0.8, (f > 0 ? blade.x1 - P.x : P.x - blade.x0)), back = Math.max(0, f > 0 ? P.x - blade.x0 : blade.x1 - P.x) > 1.4 ? (f > 0 ? P.x - blade.x0 : blade.x1 - P.x) : 0; A.span = Math.max(A.span || 0, front);
  const seen = new Set(); if (blade.to > h.t + 0.02) (A.late ||= []).push({ t: blade.to, h, seen });
  const big = h.pow >= 3 || sw.big, any = strikeAll(P, A, w, h, front, back, h.dmg, { blade, seen }), fx = X.fx, F = X.FEEL_FX;
  X.sfx.swing(big); const gx = P.x + P.face * Math.min(2.6, front * 0.7), gy = P.y + 1.3;
  X.R.glint(gx, gy, big ? 0xffd27a : 0xbfe8ff, big ? 0.8 : 0.5, 4.5, 0.2); if (big) X.R.shock(gx, gy - 0.1, true);
  if (P.grounded) fx.kick({ x: P.x, y: P.y }, -P.face, big ? 10 : 5, big ? 3 : 2.2);
  F.shake = Math.max(F.shake, big ? 0.16 : 0.05); F.kick = P.face * (big ? 0.22 : 0.1);
  X.breakRock(P.x + P.face * Math.min(1.8, front * 0.6), P.y + 0.9, 1.5, w === 'hammer');
  if (!TRIAL.on && w === 'hammer' && A.i === 2 && !A.special && P.grounded && X.waves) X.waves(P.x + P.face * 1.6, P.y, [P.face], 0.38);   // its third runs on along the ground
  const D = MOVES[sw.move]; if (D && D.quake && Math.abs(D.quake - h.t) < 0.06 && !D.skim && (w === 'hammer' || w === 'greatsword')) quake(P, P.x + P.face * Math.min(4.6, Math.max(1.6, front * 0.72)), w === 'hammer' ? (A.i === 2 || A.special ? 3 : 2) : 1, any);
  return any;
}
// ---- what leaves his hand
const TEX = {}; function picture(name){ return TEX[name] ||= (() => { const c = document.createElement('canvas'); let q = null;
  if (name === 'arrow'){ const R = ['b.........u..', 'ddffffffffuut', 'b.........u..'], C = { b: '#2ce8f5', d: '#0099db', f: '#ead4aa', u: '#c0cbdc', t: '#ffffff' }; q = { w: 13, h: 3, px: (x, y) => C[R[y][x]] || null }; } else q = piece(name);
  c.width = q.w; c.height = q.h; const g = c.getContext('2d'); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++){ const v = q.px(x, y); if (v){ g.fillStyle = v; g.fillRect(x, y, 1, 1); } }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return { t, w: q.w / 16, h: q.h / 16 }; })(); }
function body(name){ const p = picture(name), m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshBasicMaterial({ map: p.t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.z = 0.07; X.R.scene.add(m); return m; }
function shoot(P, A, w, h){
  const plumb = Math.abs(h.a || 0) > 1.5;
  const third = A && !A.special && A.i === 2, up = A && A.up && !A.special, a = up ? 1.45 : h.a || 0, v = 30, rise = P.y + 1.05;
  const s = { k: 'arrow', x: P.x + P.face * (plumb ? 0.3 : 0.9), y: plumb ? P.y + (a > 0 ? 2.7 : -0.1) : P.crouch ? P.y + 0.5 : rise, vx: Math.cos(a) * v * P.face, vy: Math.sin(a) * v, g: Math.abs(a) > 0.2 && !up ? 6 : 0, dmg: h.dmg, third, pierce: third, seen: new Set(), left: 22, A, w, m: body('arrow') }; if (h.a > 1 && !plumb && TRIAL.on){ s.show = true; s.left = 14; }
  if (a < -1.5) P.vy = Math.max(P.vy, 5);   // (shot straight down: its kick holds him up a moment)
  S.shots.push(s); X.sfx.swing(third); if (X.sfx.crackle) X.sfx.crackle(); X.fx.ring({ x: s.x, y: s.y }, 0x2ce8f5); X.R.glint(s.x, s.y, 0xdff4ff, third ? 1.1 : 0.6, 4.5, 0.2); }
function go(P, A, sw, w, h){
  if (h.k === 'cut') land(P, A, sw, w, h);
  else if (h.k === 'shot') shoot(P, A, w, h);
  else if (h.k === 'throw') S.shots.push({ k: 'disc', what: h.what, x0: P.x + P.face * 0.8, y: P.y + (h.what === 'shield' ? 1.3 : 1.5), face: P.face, far: h.far / 16, t: 0, dur: h.to - h.t, stays: h.stays, dmg: h.what === 'shield' ? h.dmg / 2 : h.dmg * 0.75, seen: new Set(), back: false, A, w, m: body(h.what), P }), X.sfx.swing(true);
  else if (h.k === 'rain') for (let i = 0; i < h.n; i++) S.later.push({ t: i * 0.045, f: () => { const x = P.x + P.face * (1.6 + Math.random() * 7.5); S.shots.push({ k: 'arrow', x, y: P.y + 9, vx: P.face * 3, vy: -26, g: 0, dmg: h.dmg / h.n * 3, third: true, seen: new Set(), left: 12, A, w, m: body('arrow') }); } });
  else if (h.k === 'rocks') for (let i = 0; i < h.n; i++) S.later.push({ t: i * 0.07, f: () => { const x = P.x + P.face * (2 + i * 0.9), y = P.y; X.fx.kick({ x, y }, P.face, 12, 5); X.fx.burst({ x, y: y + 0.5 }, 8, 0x8b9bb4); X.FEEL_FX.shake = Math.max(X.FEEL_FX.shake, 0.12); if (i % 2 === 0) X.sfx.crack(); strikeAll({ ...P, x: x - P.face * 0.5 }, A, w, h, 0.6, 0, h.dmg / 2, { seen: A.stones ||= new Set(), box: [x - 0.6, x + 0.6, y - 0.4, y + 2.4, x - P.face], from: { ...P, x: x - P.face * 0.4, y } }); } });
}
export function flight(dt){   // arrows, what he has thrown, what he has knocked into the air
  for (let i = S.later.length - 1; i >= 0; i--){ const l = S.later[i]; if ((l.t -= dt) <= 0){ S.later.splice(i, 1); l.f(); } }
  for (let i = S.shots.length - 1; i >= 0; i--){ const s = S.shots[i]; let done = false;
    if (s.k === 'arrow'){ s.vy -= (s.g || 0) * dt; const v = Math.hypot(s.vx, s.vy), n = Math.max(1, Math.ceil(v * dt / 0.3)), h = dt / n; s.m.rotation.z = Math.atan2(s.vy, s.vx);
      for (let k = 0; k < n && !done; k++){ s.x += s.vx * h; s.y += s.vy * h; s.left -= v * h; const was = s.seen.size, dir = Math.sign(s.vx) || 1;
        if (!s.show) strikeAll({ x: s.x, y: s.y - 1.3, face: dir, grounded: true }, s.A, s.w, null, 0.8, 0, s.dmg, { seen: s.seen, third: s.third, a: Math.atan2(s.vy, s.vx), box: [s.x - 0.45, s.x + 0.45, s.y - 0.25, s.y + 0.25, s.x - dir], from: { x: s.x - dir * 0.4, y: s.y - 1.3, face: dir, grounded: true } });
        if (s.seen.size > was){ X.fx.burst({ x: s.x, y: s.y }, 8, 0x2ce8f5); if (!s.pierce) done = true; }
        if (s.left <= 0) done = true; else if (solidAt(s.x, s.y)){ X.fx.burst({ x: s.x, y: s.y }, 6, 0xdff4ff); done = true; } } }
    else { s.t += dt; const u = Math.min(1, s.t / s.dur), out = s.stays ? Math.min(1, u * 3.2) : Math.sin(u * Math.PI); if (!s.back && u > 0.5){ s.back = true; s.seen = new Set(); }
      let x = s.x0 + s.face * s.far * out; if (!s.stays && u > 0.5) x = s.P.x + s.P.face * 0.8 + (s.x0 + s.face * s.far - s.P.x) * out; const step = Math.sign(x - (s.x ?? x)) * 0.3; if (solidAt(x + s.face * 0.3, s.y)) x = s.x ?? s.x0; s.x = x; s.m.rotation.z = s.what === 'spear' ? (s.face > 0 ? 0 : Math.PI) : -s.face * s.t * (s.what === 'shield' ? 0 : 24); if (s.what === 'shield') s.m.rotation.y = s.t * 26;
      if (!(s.stays && u > 0.32)) strikeAll({ x: s.x, y: s.y - 1.3, face: s.face, grounded: true }, s.A, s.w, null, 1.1, 0, s.dmg, { seen: s.seen, box: [s.x - 0.9, s.x + 0.9, s.y - 0.9, s.y + 0.9, s.x - s.face], from: { x: s.x - s.face * 0.5, y: s.y - 1.3, face: s.face, grounded: true } });
      if (u >= 1 || !s.P || s.P !== X.P) done = true; }
    s.m.position.x = s.x; s.m.position.y = s.y; if (done){ X.R.scene.remove(s.m); s.m.geometry.dispose(); S.shots.splice(i, 1); } }
  for (let i = S.loose.length - 1; i >= 0; i--){ const l = S.loose[i], e = l.e; if (!e.alive){ S.loose.splice(i, 1); continue; }
    if (l.floor == null){ let y = e.y; for (let k = 0; k < 80 && !solidAt(e.x, y - 0.1); k++) y -= 0.1; l.floor = y + (e.d.fly ? 0.45 : 0); }
    l.t += dt; e.stilled = 0.25; if (!l.at){ l.vy -= 34 * dt; e.y += l.vy * dt; const nx = e.x + l.vx * dt; if (!solidAt(nx, e.y + 0.4)) e.x = nx; e.rot = e.d.fly ? l.t * 9 : 0; if (e.y <= l.floor){ e.y = l.floor; l.at = l.t; X.fx.dust({ x: e.x, y: e.y }, 14, 3); X.sfx.impact(false); } }
    else { if (e.d.fly) e.rot = 0.5; if (l.t - l.at > (l.down || 0.5)){ e.rot = 0; S.loose.splice(i, 1); } } }
}

// ---- what the game asks
const ROOT = {}; const root = id => ROOT[id] ||= (() => { const k = MOVES[id].keys; return { keys: { ...(k.mx ? { mx: k.mx } : {}), ...(k.y ? { y: k.y } : {}) } }; })();
const HOLD = 0.55, most = 2.6;   // seconds to a full charge; and how long he can stand with it
TRIAL.swing = (P, A, sw, dt) => {
  const w = as(P.weapon); if (!KIT[w] || !sw.move) return; make(w);
  if (A.T == null){ A.T = 0; A.charge = 0; A.held = 0; A.face = P.face; A.sky = !P.grounded; of(w).swings++;
    if (A.special === 'rise'){ A.up = false; if (A.sky && MADE[w].sky){ A.special = 'sky'; sw = MADE[w].sky; } }   // (in the air the bow shoots straight up; every other weapon has its rising blow there too)
    if (w === 'sword' && S.answer > 0){ A.answer = true; S.answer--; }
    if (w === 'shield' && S.stored > 0){ A.stored = S.stored; S.stored = 0; } }
  const K = KIT[w], dir = (IN.held.right ? 1 : 0) - (IN.held.left ? 1 : 0);
  if (dir && dir !== P.face && A.phase === 'wind' && A.t < sw.wind * 0.7 && !K.set && !(K.hold && A.held)) P.face = A.face = dir;
  if (K.set && P.face !== A.face) P.face = A.face;
  // the greatsword, held behind him
  if (K.hold && !A.special && A.phase === 'wind' && IN.held.attack && A.held < most && A.t >= sw.wind * 0.68){ A.held += dt; const was = A.charge; A.charge = Math.min(1, A.held / HOLD); A.t -= dt; A.holding = true; A.drive = 0; A.lift = null;
    if (was < 1 && A.charge >= 1){ X.fx.ring({ x: P.x - P.face * 1.2, y: P.y + 1.4 }, 0xffd27a); X.R.glint(P.x - P.face, P.y + 1.6, 0xffd27a, 1.2, 5, 0.3); X.sfx.parry(); } return; }
  A.holding = false; if (A.x0 == null) A.x0 = P.x; const t0 = A.T, t1 = A.T = t0 + dt, D = root(sw.move), a = pose(D, t0, { mx: 0, y: 0 }), b = pose(D, t1, { mx: 0, y: 0 });
  if (A.sky){ A.drive = null; A.lift = null; } else {
    A.drive = (b.mx - a.mx) / dt / 16 * P.face; const y0 = a.y || 0, y1 = b.y || 0;
    if (y1 > 0 && P.grounded && y0 < y1){ P.grounded = false; P.airTop = P.y; }
    A.lift = y0 > 0 || y1 > 0 ? (P.grounded && y1 <= y0 ? null : (y1 - y0) / dt / 16) : null; if (A.lift != null) P.airTop = Math.min(P.airTop, P.y + 0.5); }
  if (sw.dash && A.phase !== 'rec') A.drive = P.face * sw.dash;
  A.bait = MOVES[sw.move].bait && t1 >= MOVES[sw.move].bait[0] && t1 <= MOVES[sw.move].bait[1];
  for (const h of sw.at){ if (h.k !== 'rain' && h.t - 0.17 > t0 && h.t - 0.17 <= t1 && IMP.weigh(A, sw, h, h.dmg) >= 3) IMP.gleam(); if (h.t > t0 && h.t <= t1) go(P, A, sw, w, h); }
  if (A.late) for (let i = A.late.length - 1; i >= 0; i--){ const l = A.late[i]; if (l.t > t1) continue; A.late.splice(i, 1); const b = bladeOf(P, A, sw, w, l.h, l.t); if (b) strikeAll(P, A, w, l.h, A.span, 0, l.h.dmg, { blade: b, seen: l.seen, late: true }); }   // what came into the stroke after it landed
};
// what a hit does to him. true: it has been dealt with. Otherwise { n: what it costs him, firm: he is not thrown }
TRIAL.hurt = (P, n, fromX, msg) => {
  const A = P.atk, w = as(P.weapon); S.from = fromX;
  if (A && A.bait){ S.stored = 3; A.stored = 3; P.inv = 0.4; X.sfx.parry(); X.fx.ring({ x: P.x + P.face * 0.6, y: P.y + 1.3 }, 0x9fd0ff); say(P.x, P.y + P.h + 0.2, 'STOPPED', 1); return true; }
  if (w === 'greatsword' && A && (A.holding || A.charge > 0.15 && A.phase === 'wind') && n <= 1 && P.hp > n){ rule('greatsword', P.x, P.y + 2.2); return { n, firm: true }; }
  const c = struck(P, n, fromX); return { n: Math.min(3, c.n), firm: c.firm }; };
export const blocked = () => {
  const P = X.P, w = as(P.weapon), late = performance.now() / 1000 - (P.blockAt || -9) < 0.19;
  if (w === 'sword' && late){ S.answer = 3; say(P.x, P.y + P.h + 0.2, 'NOW ANSWER', 1); X.fx.ring({ x: P.x + P.face * 0.6, y: P.y + 1.3 }, 0xffd27a); }
  if (w === 'shield' && S.stored < 3){ S.stored++; say(P.x, P.y + P.h + 0.2, 'STORED ' + S.stored, 1); }
};
const lost = P => { if (S.frenzy || S.cuts){ if (S.frenzy) say(P.x, P.y + P.h + 0.3, 'LOST', 0); S.frenzy = 0; S.cuts = 0; } };
// his ember attack: the weapon's own, on the ground. True: it has begun
function ownBlow(P, cost){ if (X.EMBER.n < cost) return false; X.EMBER.n -= cost; P.atk = { i: 0, t: 0, phase: 'wind', queued: false, special: 'own', up: false }; X.fx.ring({ x: P.x, y: P.y + 1.3 }, 0xff7030); return true; }
export function swapTo(P, to){ const A = P.atk; P.weapon = to; if (A){ const mid = A.phase !== 'wind' && !A.special; P.atk = mid ? { i: Math.min(2, A.i + 1), t: 0, phase: 'wind', queued: false, special: null, up: false } : null; } }   // (begun in the middle of a string of blows: the new weapon goes on from there)
TRIAL.event = e => {
  const P = X.P;
  switch (e.type){
    case 'jump': leapt('jump'); return false; case 'doubleJump': leapt('again'); return false; case 'pogo': case 'bloom': case 'surface': leapt(''); return false;
    case 'hit': return IMP.I.on && S.inBlow;   // (one round burst whatever struck it: each weapon has its own now, marks.js)
    case 'strike': return true;   // (the blow is struck above, when the drawing lands)
    case 'parry': if (!S.inBlow){ blocked(); } return false;
    case 'block': if (!S.inBlow) blocked(); return false;
    case 'land': { const b = formOf(); if (b.stamp && e.drop > 1.1 && !P.dive){ X.sfx.slam ? X.sfx.slam() : X.sfx.impact(true); X.R.shock(P.x, P.y + 0.2, true); X.fx.kick({ x: P.x, y: P.y }, 1, 10, 3); X.fx.kick({ x: P.x, y: P.y }, -1, 10, 3); X.FEEL_FX.shake = Math.max(X.FEEL_FX.shake, 0.18); for (const d of [1, -1]) strikeAll({ ...P, face: d }, null, 'hammer', { k: 'rocks', pow: e.drop > 2.4 ? 3 : 2 }, 1.9, 0, b.stamp, { box: d > 0 ? [P.x, P.x + 1.7, P.y - 0.3, P.y + 1.3, P.x] : [P.x - 1.7, P.x, P.y - 0.3, P.y + 1.3, P.x], from: { ...P, face: d } }); } return false; }
    case 'hurt': if (e.firm){ S.stats.taken++; S.stats.lost += e.n || 1; X.sfx.hurt(); X.sfx.impact(false); IMP.hurt(P, S.from); X.fx.burst({ x: P.x, y: P.y + 1.3 }, 8, 0xff6060); X.fx.ring({ x: P.x, y: P.y + 1.2 }, 0xc0cbdc); say(P.x, P.y + P.h + 0.3, 'STANDS', 0); lost(P); return true; }
      P.vx *= formOf().thrown; IMP.hurt(P, S.from); S.stats.taken++; S.stats.lost += e.n || 1; lost(P); return false;
    case 'bossTell': case 'miniTell': S.tell = S.clock + 1.3; return false;
    case 'art': if (TRIAL.on){ if (!P.grounded || P.atk) return true; if (!ownBlow(P, 8)) say(P.x, P.y + P.h + 0.3, 'NEEDS 8 EMBERS', 0); return true; }
      return !!(e.up && P.grounded && !P.atk && ownBlow(P, ARTS.cost));   // up and the ember key: the weapon's own. (The rest are his gifts': main.js)
  }
  return TRIAL.more ? TRIAL.more(e, { S, X, say, swapTo }) : false;
};
export { isRollInv };
