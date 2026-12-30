// The weapon trial's own way in (trial.html): it turns the trial on, then starts the game. The game itself never asks
// for any of this, so it is not in what players get.
import { TRIAL } from '../trial-hook.js';
import { HITS } from '../hits.js';
import { ARMS } from '../motor.js';
import { LEVEL, solidAt, tileAt, ROCK, LEDGE, T } from '../level.js';
import { build, KIT } from '../hero/weapons.js';
import { S, wire, calm } from '../hero/blows.js';
import { wireHero } from '../hero/draw.js';
import { FIGHTS } from './fights.js';
import * as MENU from './menu.js';
import * as IMP from '../hero/impact.js';
import * as FORMS from '../hero/bodies.js';
import { weaponIcon } from '../hero/icon.js';

const icon = (H, w) => { H.px('#262b44', 6, 31, 16, 16); weaponIcon(H.px, w, 6, 31); };
const HEARTS = 8; let X = null, WAIT = null, NOW = null, ended = 0;
TRIAL.on = TRIAL.hero = HITS.on = true; build(ARMS, ARMS.blade);
TRIAL.more = (e, { say, swapTo }) => { const P = X.P; if (e.type === 'swap'){ const to = S.pair[(S.pair.indexOf(P.weapon) + 1) % 2]; swapTo(P, to); X.sfx.block(); X.fx.ring({ x: P.x, y: P.y + 1.4 }, 0xffd27a); say(P.x, P.y + (FORMS.FORM.on ? FORMS.BODIES[to].tall : 2.4) + 1.1, KIT[to].name.toUpperCase(), 0); return true; }
  if (e.type === 'bossDead'){ if (X.ENT) X.ENT.open(); S.won = S.clock; return true; } if (e.type === 'miniDead'){ S.won = S.clock; return true; } return false; };
// somewhere he can stand in this room near x, at about the height y
function stand(r, x, y, tries = [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -8, 8]){ for (const d of tries) for (const h of [0, 0.5, -0.5, 1, -1, 1.5, 2, -2]){ const px = x + d, py = Math.round((y + h) / T) * T; if (px < r.x0 + 1 || px > r.x1 - 1) continue; const under = tileAt(Math.floor(px / T), Math.floor((py - 0.1) / T)); if ((under === ROCK || under === LEDGE) && !solidAt(px, py + 0.3) && !solidAt(px, py + 1.2) && !solidAt(px, py + 2)) return { x: px, y: py }; } return { x, y: y + 0.5 }; }
export function begin(f){
  MENU.playing(f); NOW = null; ended = 0; calm(); const G = X.G; X.OPT.hints = false;
  X.tryStart({ n: f.n, name: f.name, beat: f.at ? [f.n] : [], ...(f.boss && f.n === 10 ? {} : {}) }); G.keepers = Object.fromEntries(['roots', 'cloister', 'spires', 'tempest', 'gardens', 'firmament', 'hollow'].map(k => [k, 1])); G.mini = {}; G.slain = {}; G.minimet = {}; G.arms = [S.pair[1]]; G.edge = 0; G.worn = []; G.deepTold = 1; WAIT = { ...f, at0: null }; }
const stands = f => {   // where he starts, and in which room
  if (f.at){ const B = LEVEL.marks.find(m => m.type === 'boss') || { x: LEVEL.W >> 1, y: 10 }, r = LEVEL.rooms.find(q => B.x * T >= q.x0 && B.x * T < q.x1 && B.y * T >= q.y0 && B.y * T < q.y1), mid = (r.x0 + r.x1) / 2; return { r, mid, y: B.y * T, at: stand(r, mid - 1, B.y * T) }; }
  if (f.boss){ const B = X.BOSS; return { at: { x: Math.max(B.cx - 5, B.room.x0 + 10), y: B.stageY + 0.02 } }; }
  const M = X.MINI, at = stand(M.room, M.cx - 8, M.stageY, [0, -1, 1, -2, 2, 3, -3, 4, 16, 15, 17, 14, 5, 6]); return { at, face: at.x > M.cx ? -1 : 1 }; };
const put = (at, face = 1) => { const P = X.P = X.born(at.x, at.y); P.maxHp = P.hp = HEARTS; P.face = face; P.weapon = S.pair[0]; P.flaskMax = P.flask = 2; X.CAM.x = P.x; X.CAM.y = P.y + 2; X.CAM.lead = 0; return P; };
function place(){   // he stands in the hall while that country is painted, behind a curtain; then everything is set, and it lifts
  const f = WAIT; if (LEVEL.index !== f.n || (f.boss && !X.BOSS) || (f.mini && !X.MINI)) return; if (!X.R.isReady){ if (!WAIT.at0) WAIT.at0 = stands(f).at; if (!X.P || Math.abs(X.P.x - WAIT.at0.x) > 0.5) put(WAIT.at0); X.P.x = WAIT.at0.x; X.P.hp = HEARTS; X.P.vx = 0; return; }
  WAIT = null; X.clear(); const q = stands(f); if (f.boss){ X.BOSS.reset(); X.ENT.reset(); } else if (f.mini) X.MINI.reset();
  if (f.at){ const own = new Set(X.E.list.map(e => e.mk)); LEVEL.marks = LEVEL.marks.filter(m => !own.has(m)); for (const [type, dx] of f.at){ const s = stand(q.r, q.mid + dx * T, q.y); LEVEL.marks.push({ type, x: Math.floor(s.x / T), y: Math.round(s.y / T), dir: dx > 0 ? -1 : 1 }); } X.refill(); }
  X.G.hearts = HEARTS; const P = put(q.at, q.face); X.EMBER.n = 10; X.SCF.reset(P.x, P.y + 1.8); calm(); NOW = f; S.bossHp = f.at ? 0 : (f.boss ? X.BOSS : X.MINI).hp || 1; S.won = 0;
  X.banner(f.name, f.asks || `${KIT[S.pair[0]].name} and ${KIT[S.pair[1]].name}.`, 3); }
const finish = won => { S.stats.over = true; ended = 0; MENU.menu(won ? 'won' : 'lost'); };
TRIAL.boot = x => { X = x; X.touch = matchMedia('(pointer:coarse)').matches; wire(X); wireHero(X); X.OPT.hints = false; const sw = document.getElementById('swapbtn'); if (sw) sw.style.display = ''; MENU.make(X, begin); MENU.menu('first'); window.__trial = { S, IMP, FORMS, X, begin, FIGHTS, KIT, ARMS, MENU, get now(){ return NOW; }, get wait(){ return WAIT; } }; };
TRIAL.pause = on => { if (on && !MENU.open()) MENU.menu('pause'); else if (!on && NOW && !S.stats.over) MENU.hide(); };
TRIAL.raise = () => { if (NOW && !S.stats.over) finish(false); return true; };
// the picture over the play: what each blow did, the weapon in hand and how its rule stands, and how the fight is going
TRIAL.hud = (H, W, HH, project, dt) => {
  if (WAIT){ place(); if (WAIT){ H.dark(1); H.text('GETTING THE HALL READY', W >> 1, HH >> 1, H.C.cream, 1, 'center'); } } const sw = document.getElementById('swapbtn'); if (sw && sw.style.display === 'none') sw.style.display = ''; if (!NOW || MENU.open() || !X.P) return; const P = X.P, g = H.g, C = H.C, coming = X.BOSS && X.BOSS.st === 'rise';   // a keeper's entrance: nothing of ours over it, and it is not counted
  if (!X.paused && !S.stats.over && P.hp > 0){ if (!S.won && !coming) S.stats.t += dt; if (NOW.at){ if (!X.E.list.some(e => e.alive && !e.d.prop && !e.d.harmless)) S.won ||= S.clock; } if (S.won && S.clock - S.won > (NOW.at ? 1.1 : 2.2)){ finish(true); return; } }
  IMP.hud(H, W, HH, project);
  for (let i = S.texts.length - 1; i >= 0; i--){ const t = S.texts[i]; t.t += dt; const life = t.gold === 2 ? 0.95 : 0.7; if (t.t > life){ S.texts.splice(i, 1); continue; } const [x, y] = project(t.x + t.dx, t.y + t.t * 1.3); g.globalAlpha = t.t > life - 0.2 ? 0.6 : 1; H.text(t.str, x, y, t.gold ? C.fire3 || '#fee761' : '#ffffff', t.size || 1, 'center'); g.globalAlpha = 1; }
  const w = P.weapon, K = KIT[w]; if (!K || coming) return; icon(H, w); const x = 88, y = 32; let bar = null, pips = 0, of = 0;
  if (w === 'sword'){ pips = S.answer; of = 3; } else if (w === 'hooks'){ pips = S.frenzy; of = 3; bar = S.frenzy >= 3 ? 1 : S.cuts / 5; } else if (w === 'shield'){ pips = S.stored; of = 3; } else if (w === 'greatsword') bar = P.atk && P.atk.charge || 0; else if (w === 'hammer'){ pips = P.atk && !P.atk.special ? P.atk.i + 1 : 0; of = 3; } else if (w === 'bow'){ pips = P.atk && !P.atk.special ? P.atk.i + 1 : 0; of = 3; }
  const name = K.rule.toUpperCase(), tw = H.width(name); H.px('rgba(24,20,37,.62)', x - 3, y - 2, Math.max(tw, 36) + 6, 16); H.text(name, x, y, C.cream || '#fff2d0', 1, 'left'); for (let i = 0; i < of; i++){ H.px('#181425', x + i * 10, y + 9, 9, 4); H.px(i < pips ? '#feae34' : '#3a4466', x + i * 10 + 1, y + 10, 7, 2); } if (bar != null && w !== 'hooks'){ H.px('#181425', x, y + 9, 36, 4); H.px('#3a4466', x + 1, y + 10, 34, 2); H.px(bar >= 1 ? '#fee761' : '#f77622', x + 1, y + 10, Math.round(34 * bar), 2); } };
await import('../main.js');
