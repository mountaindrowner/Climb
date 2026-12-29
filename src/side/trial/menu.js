// The weapon trial: choosing two weapons, an armour and a fight; what the menu says when one is over. Plain page parts
// over the game's picture, big enough for a thumb.
import { HeroRig, piece } from '../../../docs/hero-gear/hero-rig.js';
import { MOVES, COMBOS } from '../../../docs/hero-gear/moves.js';
import { ARMOURS } from '../../../docs/hero-gear/gear.js';
import { KIT, ORDER, artOf } from './weapons.js';
import { FIGHTS } from './fights.js';
import { S } from './rules.js';
import { I, clear } from './impact.js';
import { FORM, BODIES } from './forms.js';

const PIC = { sword: 'sword', greatsword: 'great', hammer: 'hammer', spear: 'spear', hooks: 'hook', flail: 'ball', bow: 'bow', scythe: 'scythe', shield: 'shield' };
const WORN = { plate: 'Plate', pilgrim: 'Pilgrim', bone: 'Bone', bronze: 'Bronze' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const css = `#trial{font-variant-ligatures:none;position:absolute;inset:0;z-index:30;display:none;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(18,16,28,.93);color:#c0cbdc;font:400 16px/1.35 "Pixelify Sans",monospace;touch-action:pan-y;user-select:none;-webkit-user-select:none}
#trial .in{max-width:1080px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 40px;display:grid;grid-template-columns:minmax(280px,1fr) minmax(300px,1.25fr);gap:20px 28px;align-items:start}
#trial h1{font-size:26px;line-height:1.1;margin:0 0 4px;color:#fff2d0;font-weight:700}#trial h2{font-size:17px;margin:16px 0 8px;color:#ead4aa;font-weight:600}#trial p{margin:0 0 8px}
#trial button{font:inherit;color:#fff2d0;background:#262b44;border:2px solid #3a4466;border-radius:0;min-height:44px;padding:6px 10px;cursor:pointer;text-align:left}
#trial button:hover{border-color:#8b9bb4}#trial button:focus-visible{outline:3px solid #2ce8f5;outline-offset:1px}#trial button[aria-pressed=true]{background:#733e39;border-color:#feae34}
#trial .arms{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#trial .arms button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-height:78px;text-align:center;font-size:14px;line-height:1.1;position:relative}
#trial .arms canvas{image-rendering:pixelated;max-width:92%;height:auto}#trial .arms .no{position:absolute;left:0;top:0;background:#feae34;color:#181425;padding:0 6px;font-size:14px}
#trial .row{display:flex;flex-wrap:wrap;gap:6px}#trial .row button{flex:1 1 auto;text-align:center}#trial .show{background:#181425;border:2px solid #3a4466;position:relative;height:200px;overflow:hidden}#trial .show canvas{image-rendering:pixelated;width:416px;height:416px;flex:none;position:absolute;left:50%;bottom:-38px;margin-left:-190px}
#trial .fights{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}#trial .fights small{display:block;color:#8b9bb4;font-size:13px;line-height:1.2;margin-top:2px}
#trial .card{max-width:none;width:auto;text-align:left;box-shadow:none;border-radius:0;background:#181425;border:2px solid #3a4466;padding:10px 12px;margin-top:8px}#trial .card b{color:#fee761;font-weight:600}#trial .big{background:#a22633;border-color:#e43b44;font-size:18px;text-align:center;flex:1 1 160px}
#trial table{border-collapse:collapse;width:100%;font-size:15px}#trial .n{font:400 15px ui-monospace,Menlo,Consolas,monospace}
#trial th{font-weight:400;color:#8b9bb4;text-align:right;padding:3px 6px}#trial td{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;text-align:right;padding:5px 6px;border-top:1px solid #3a4466;color:#fff2d0}#trial td:first-child{font-family:inherit;font-size:inherit}
#trial td:first-child,#trial th:first-child{text-align:left;padding-left:0}
#trial .keys{font-size:14px;color:#8b9bb4}@media (max-width:760px){#trial .in{grid-template-columns:1fr}}`;
let again = null, box, X, start, cur = null, slot = 0, show = null, raf = 0;
const pics = {}; const pic = w => { const q = piece(PIC[w]), c = el('canvas'); c.width = q.w; c.height = q.h; const g = c.getContext('2d'); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++){ const v = q.px(x, y); if (v){ g.fillStyle = v; g.fillRect(x, y, 1, 1); } } const k = Math.min(2, Math.max(1, Math.floor(84 / q.w) || 1)); c.style.width = q.w * k + 'px'; c.setAttribute('aria-hidden', 'true'); return c; };
const press = (b, fn) => { b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
export function make(x, go){
  X = x; start = go; const st = el('style'); st.textContent = css; document.head.appendChild(st); box = el('div'); box.id = 'trial'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Weapon trial');
  for (const t of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'wheel']) box.addEventListener(t, e => e.stopPropagation(), { passive: true }); document.getElementById('app').appendChild(box);
  addEventListener('keydown', e => { if (!open()) return; const B = [...box.querySelectorAll('button')], i = B.indexOf(document.activeElement);
    if (e.code === 'Escape'){ if (cur && !S.stats.over){ e.preventDefault(); e.stopImmediatePropagation(); resume(); } return; }
    const to = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code]; if (to){ e.preventDefault(); const b = B[(i + to + B.length) % B.length]; b.focus(); b.scrollIntoView({ block: 'nearest' }); } e.stopImmediatePropagation(); if (e.code === 'Space' && i >= 0){ e.preventDefault(); B[i].click(); } }, true); }
export const open = () => box && box.style.display === 'block';
export function hide(){ box.style.display = 'none'; cancelAnimationFrame(raf); raf = 0; X.paused = false; if (document.activeElement) document.activeElement.blur(); }
export const resume = hide;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function stage(){   // him, going through the three blows of the weapon last chosen
  const wrap = el('div', 'show'), c = el('canvas'); c.width = c.height = 208; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'The hero with the chosen weapon'); wrap.appendChild(c); const g = c.getContext('2d'), r = new HeroRig(S.armour, S.pair[slot]), P = { x: 0, y: 0, vx: 0, face: 1, dist: 0, go: 0, mv: null }; let i = -1, prev = 0, wait = 0.5;
  const draw = () => { const d = g.createImageData(208, 208); r.paint(); r.blit(d.data, 208, 208, 96, 178, false); g.putImageData(d, 0, 0); };
  const shape = d => r.become(FORM.on ? S.pair[slot] : 'sword', d); shape(0); show = () => { r.wear(S.armour); r.wield(S.pair[slot]); shape(still ? 0 : 0.34); r.links = null; P.mv = null; i = -1; wait = 0.4; }; for (let k = 0; k < 40; k++) r.step(1 / 60, P); draw();
  const tick = t => { raf = requestAnimationFrame(tick); const dt = Math.min(0.04, prev ? (t - prev) / 1000 : 0); prev = t; if (!(dt > 0)) return; const C = COMBOS[S.pair[slot]];
    if (P.mv){ P.mv.t += dt; if (P.mv.t >= (i < 2 && P.mv.def.chain || P.mv.def.end)){ if (i < 2){ i++; P.mv = { def: MOVES[C[i]], t: 0, face: 1 }; } else { P.mv = null; i = -1; wait = 1; } } } else if (!still && (wait -= dt) <= 0){ i = 0; P.mv = { def: MOVES[C[0]], t: 0, face: 1 }; }
    r.step(dt, P); draw(); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); return wrap; }
function card(w){ const K = KIT[w], d = el('div', 'card'), p = el('p'), b = el('b', '', K.rule + '. '); p.append(b, K.say); const q = el('p', '', 'The price: ' + K.price[0].toLowerCase() + K.price.slice(1)), a = el('p', 'keys', `Down and attack: ${artOf(w, K.low)}. Up and attack: ${artOf(w, K.rise)}. Embers: ${artOf(w, K.own)}.`); a.style.margin = '0'; d.append(p, q); if (FORM.on){ const B = BODIES[w], f = el('p'), n = el('b', '', B.name + '. '); f.append(n, B.gain + ' ' + B.pay); d.append(f); } d.append(a); return d; }
function loadout(){ const L = el('div'); L.append(stage()); const h = el('h2', '', 'Two weapons'), A = el('div', 'arms'), info = el('div'); L.append(h, A, info);
  const paint = () => { A.innerHTML = ''; for (const w of ORDER){ const i = S.pair.indexOf(w), b = el('button'); b.append(pic(w), el('span', '', KIT[w].name)); b.setAttribute('aria-pressed', String(i >= 0)); if (i >= 0) b.append(el('span', 'no', String(i + 1)));
      press(b, () => { const at = S.pair.indexOf(w); if (at < 0){ slot = 1 - slot; S.pair[slot] = w; } else slot = at; paint(); show(); const f = [...A.children][ORDER.indexOf(w)]; f.focus({ preventScroll: true }); }); A.append(b); } info.innerHTML = ''; info.append(card(S.pair[slot])); }; paint(); again = paint;
  L.append(el('h2', '', 'Armour')); const R = el('div', 'row'); const ids = Object.keys(ARMOURS); const dress = () => { R.innerHTML = ''; for (const a of ids){ const b = el('button', '', WORN[a] || a[0].toUpperCase() + a.slice(1)); b.setAttribute('aria-pressed', String(a === S.armour)); press(b, () => { S.armour = a; dress(); show(); }); R.append(b); } }; dress(); L.append(R); L.append(el('p', 'keys', 'Armour is only for looks here.')); return L; }
function hits(){ const D = el('div'), R = el('div', 'row'); D.append(el('h2', '', 'Hits'), R); const paint = () => { R.innerHTML = ''; for (const [on, name] of [[true, 'New, heavier'], [false, 'As before']]){ const b = el('button', '', name); b.setAttribute('aria-pressed', String(I.on === on)); press(b, () => { I.on = on; clear(); paint(); R.children[on ? 0 : 1].focus({ preventScroll: true }); }); R.append(b); } }; paint(); D.append(el('p', 'keys', 'Same damage either way. Switch in the middle of a fight to compare.')); D.lastChild.style.marginTop = '6px'; return D; }
function shapes(){ const D = el('div'), R = el('div', 'row'); D.append(el('h2', '', 'His body'), R); const paint = () => { R.innerHTML = ''; for (const [on, name] of [[true, 'Changes with the weapon'], [false, 'Stays the same']]){ const b = el('button', '', name); b.setAttribute('aria-pressed', String(FORM.on === on)); press(b, () => { FORM.on = on; paint(); show(); if (again) again(); R.children[on ? 0 : 1].focus({ preventScroll: true }); }); R.append(b); } }; paint(); return D; }
function fights(){ const F = el('div'); for (const grp of ['Creatures', 'Minibosses', 'Keepers']){ F.append(el('h2', '', grp)); if (grp === 'Minibosses'){ const n = el('p', '', 'A gold line round one means your hits count now. A gold ring marks the only place that counts.'); n.style.margin = '0 0 10px'; F.append(n); } const G = el('div', 'fights'); for (const f of FIGHTS.filter(q => q.group === grp)){ const b = el('button', '', f.name); if (f.asks) b.append(el('small', '', f.asks)); press(b, () => begin(f)); G.append(b); } F.append(G); } return F; }
export const playing = f => { cur = f; };
const begin = f => { hide(); start(f); };
function result(won){ const s = S.stats, D = el('div'); D.style.gridColumn = '1 / -1'; const n = Math.round(s.t), beat = won ? `Beaten in <b class="n">${n}</b> second${n === 1 ? '' : 's'}.` : `After <b class="n">${n}</b> second${n === 1 ? '' : 's'}.`;
  const SAID = el('p'); SAID.innerHTML = `${beat} You were hit <b class="n">${s.taken}</b> time${s.taken === 1 ? '' : 's'}.`;   // numbers and our own words only
  D.append(el('h1', '', won ? cur.name : 'He fell'), SAID); const used = Object.entries(s.by).filter(([, v]) => v.swings);
  if (used.length){ const wrap = el('div', 'card'), t = el('table'), hr = el('tr'); for (const h of ['Weapon', 'Swings', 'That hit', 'Damage', 'Its rule worked']) hr.append(el('th', '', h)); t.append(hr); for (const [w, v] of used){ const r = el('tr'); for (const c of [KIT[w].name, v.swings, v.landed, Math.round(v.dmg * 10) / 10, v.rule]) r.append(el('td', '', c)); t.append(r); } wrap.append(t); D.append(wrap); }
  return D; }
export function menu(kind, won){
  X.paused = true; box.innerHTML = ''; const IN = el('div', 'in'); box.append(IN); const over = kind === 'won' || kind === 'lost';
  const top = el('div'); top.style.gridColumn = '1 / -1';
  if (kind === 'first') top.append(el('h1', '', 'Weapon trial'), el('p', '', 'Pick two weapons, then a fight. Nothing here touches your save.')); else if (kind === 'pause') top.append(el('h1', '', cur ? cur.name : 'Weapon trial'), el('p', '', cur && cur.asks || 'The fight is waiting.')); if (over) top.append(result(kind === 'won'));
  if (cur){ const r = el('div', 'row'); r.style.marginTop = '10px'; if (kind === 'pause') r.append(press(el('button', 'big', 'Go on'), hide)); r.append(press(el('button', kind === 'pause' ? '' : 'big', 'Fight again'), () => begin(cur))); top.append(r); }
  const right = el('div'); right.append(shapes(), hits(), fights()); IN.append(top, loadout(), right); const k = el('p', 'keys', X.touch ? 'Swap changes weapon, even in the middle of a combo. Hold B to block.' : `Move: arrows or A D. Jump: Space. Attack: J. Block: K. Roll: L or Shift. Swap weapon: ${X.kname('swap')}. Ember attack: ${X.kname('art')}. Esc: this page.`); k.style.gridColumn = '1 / -1'; IN.append(k);
  box.style.display = 'block'; box.scrollTop = 0; const f = box.querySelector('.big'); if (f) f.focus({ preventScroll: true }); }
export const current = () => cur;
