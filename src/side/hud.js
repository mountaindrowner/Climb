// What is drawn over the game: his life (the scarf, a length for each heart) and embers, the flask, the boss's bar,
// the map and how high he is, a creature's tell, the words that come up (a region's name, a boss's, a shrine), the bars
// that close in for a boss, the dark between regions. All of it is drawn small, at the game's own resolution, and
// scaled up whole with it, so the HUD is made of the same pixel as the world; its lettering is pixelfont.js.
import { text, width, fine } from './pixelfont.js';
const C = { ink: '#181425', deep: '#262b44', dark: '#3a4466', mid: '#5a6988', light: '#8b9bb4', pale: '#c0cbdc', white: '#ffffff', bone: '#ead4aa', cream: '#fff2d0',
  red0: '#a22633', red1: '#e43b44', fire1: '#f77622', fire2: '#feae34', fire3: '#fee761', teal: '#193c3e', cyan: '#2ce8f5', blue: '#0099db', navy: '#124e89', rust: '#d77643', wood1: '#733e39' };
const MASK = ['.#####.', '#######', '#.###.#', '#.###.#', '#######', '.##.##.', '.#####.', '..###..'];   // his mask, for beside his life
export function makeHud(hud){
  const hx = hud.getContext('2d'), lo = document.createElement('canvas'), g = lo.getContext('2d');
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const H = { W: 320, Hh: 180, bossLag: 1, bars: 0, hintT: 0 };
  // start a frame: the small canvas cleared, sized to the game's picture
  H.begin = (w, hh = 180) => { const W = Math.max(160, Math.round(w)); if (lo.width !== W || lo.height !== hh){ lo.width = W; lo.height = hh; } H.W = W; H.Hh = hh; g.clearRect(0, 0, W, hh); g.globalAlpha = 1; g.imageSmoothingEnabled = false; return g; };
  // end it: up onto the screen, whole pixels
  H.end = () => {
    const w = hud.clientWidth, h = hud.clientHeight, dpr = devicePixelRatio || 1; if (hud.width !== Math.round(w * dpr) || hud.height !== Math.round(h * dpr)){ hud.width = Math.round(w * dpr); hud.height = Math.round(h * dpr); }
    hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, hud.width, hud.height); hx.imageSmoothingEnabled = false; hx.drawImage(lo, 0, 0, hud.width, hud.height);
  };
  H.g = g; H.px = px; H.text = (...a) => text(g, ...a); H.width = width; H.C = C;
  // a line with a diamond at its middle: under a name
  H.rule = (cx, y, half, col) => { px(col, cx - half, y, half - 4, 1); px(col, cx + 5, y, half - 4, 1); for (let k = 0; k < 3; k++){ px(col, cx - k, y - 2 + k, 1 + k * 2, 1); px(col, cx - k, y + 2 - k, 1 + k * 2, 1); } };

  // his life, embers and flask, top left
  H.status = (P, embers, emberMax, flaskMax, t, measure = emberMax, showEmbers = true, keys = {}) => {
    for (let r = 0; r < MASK.length; r++) for (let c = 0; c < 7; c++) if (MASK[r][c] === '#') px(r >= 2 && r <= 3 && (c === 1 || c === 5) ? C.ink : C.white, 6 + c, 5 + r);
    px(C.ink, 5, 5, 1, 7); px(C.ink, 13, 5, 1, 7); px(C.ink, 6, 4, 7, 1); px(C.ink, 7, 13, 5, 1); px(C.ink, 7, 7, 1, 2); px(C.ink, 11, 7, 1, 2);
    const x0 = 16;
    for (let i = 0; i < P.maxHp; i++){
      const x = x0 + i * 8, on = i < P.hp, last = i === Math.ceil(P.hp) - 1, low = P.hp <= 1 && on && Math.floor(t * 5) % 2;
      px(C.ink, x, 6, 8, 6); px(on ? (low ? C.fire2 : C.red1) : C.deep, x, 7, 7, 4); if (on){ px(low ? C.fire3 : C.rose || '#f6757a', x, 7, 7, 1); px(C.red0, x, 10, 7, 1); if (last){ px(C.ink, x + 6, 7, 1, 1); px(C.ink, x + 6, 10, 1, 1); } if (P.hp - i < 0.99){ const w = P.hp - i > 0.3 ? Math.max(2, Math.round(7 * (P.hp - i))) : 2; px(C.ink, x + w, 7, 1, 4); px(C.deep, x + w + 1, 7, 6 - w, 4); } }   // (part of a heart: some of his bodies are hurt by halves)
    }
    // the embers (build 83, docs/screens-sheet.md): a flame at the head of a bar in parts, a part to a power. A part
    // filling is orange; a full one is bright and a light runs along it; and the key that spends it stands beside the
    // bar for as long as there is a part to spend. (It was three thin yellow lines that nobody could read)
    if (showEmbers){   // hidden until he has something to spend them on (teach.js)
      const segs = Math.max(1, Math.round(emberMax / measure)), sw = 15, gx = x0 + 8, full = Math.floor(embers / measure);
      px(C.ink, x0, 14, 6, 7); px(C.fire1 || '#f77622', x0 + 1, 16, 4, 4); px(C.fire2, x0 + 2, 15, 2, 4); px(C.fire3, x0 + 2, 17 + (Math.floor(t * 6) % 2), 2, 2); px(C.fire2, x0 + 2 + (Math.floor(t * 4) % 2), 14, 1, 1);
      px(C.ink, gx - 1, 15, segs * (sw + 1) + 1, 6);
      for (let k = 0; k < segs; k++){ const sx = gx + k * (sw + 1), have = Math.max(0, Math.min(1, (embers - k * measure) / measure)); px(C.deep, sx, 16, sw, 4);
        if (have >= 1){ px(C.fire3, sx, 16, sw, 4); px(C.cream, sx, 16, sw, 1); px(C.fire2, sx, 19, sw, 1); px(C.white, sx + Math.floor((t * 14 + k * 5) % sw), 16, 2, 4); }
        else if (have > 0){ const w = Math.max(1, Math.round(sw * have)); px(C.fire1 || '#f77622', sx, 16, w, 4); px(C.fire2, sx, 16, w, 1); } }
      H.emberEnd = gx + segs * (sw + 1) + 2;
      if (full > 0 && keys.art) H.cap(H.emberEnd + 1, 13, keys.art);
    } else H.emberEnd = x0;
    let fx = x0 + P.maxHp * 8 + 5;
    for (let i = 0; i < flaskMax; i++){ const on = i < P.flask, x = fx + i * 8;
      px(C.ink, x + 1, 5, 3, 2); px(C.ink, x, 7, 5, 6); px(C.light, x + 2, 5, 1, 2); px(on ? C.cyan : C.deep, x + 1, 8, 3, 4); if (on){ px(C.white, x + 1, 8, 1, 1); px(C.blue, x + 1, 11, 3, 1); } }
    H.flaskAt = fx; H.flaskEnd = fx + flaskMax * 8;
  };
  // what he has gathered, after the flask: shards (the number comes forward when it changes) and the threads toward a heart
  H.purse = (P, flaskMax, shards, pop, threads, per, flaskKey = null) => {
    let x = 16 + P.maxHp * 8 + 5 + flaskMax * 8 + 3; if (flaskKey) x += H.cap(x, 4, flaskKey) + 4; else x += 2;
    H.shardAt = x;
    for (let k = 0; k < 3; k++){ px(C.ink, x + 2 - k - 1, 6 + k, k * 2 + 3, 1); px(C.ink, x + 2 - k - 1, 11 - k, k * 2 + 3, 1); } for (let k = 0; k < 3; k++){ px(k ? C.cyan : C.white, x + 2 - k, 6 + k + 0, k * 2 + 1, 1); px(C.blue, x + 2 - k, 11 - k, k * 2 + 1, 1); }
    g.globalAlpha = pop > 0 ? 1 : 0.75; text(g, String(shards), x + 8, 6, pop > 0 ? C.cream : C.pale, 1, 'left'); g.globalAlpha = 1;
    // red strands toward the next heart: pieces of his ribbon, after the embers' bar; not drawn until he has found one
    H.strandAt = null; if (threads > 0){ const sx0 = Math.max(H.emberEnd || 16, 16) + 16; H.strandAt = sx0; for (let k = 0; k < per; k++){ const tx = sx0 + k * 6, on = k < threads; px(C.ink, tx - 1, 15, 6, 6); px(on ? C.red1 : C.deep, tx, 16, 4, 4); if (on){ px(C.rose || '#f6757a', tx, 16, 4, 1); px(C.red0, tx, 19, 4, 1); } } }
  };
  // a key, drawn as a key: its name in a bone frame (x, y its top left); gives its width
  // (build 82: a pale cap with its letter in ink and a darker foot, so that it reads as a key to press and not as a
  // word in a box; a mouse button is a mouse with that button lit. Asked for in both playtests: "R to switch does not
  // stand out to me as a button")
  const MOUSE = { 'CLICK': 0, 'RIGHT CLICK': 1, 'WHEEL': 2 };
  H.capW = label => label in MOUSE ? 9 : width(label) + 4;
  H.cap = (x, y, label) => { const mb = MOUSE[label];
    if (mb != null){ px(C.ink, x, y, 9, 9); px(C.pale, x + 1, y, 7, 8); px(C.mid, x + 1, y + 8, 7, 1); px(C.ink, x + 1, y + 4, 7, 1); px(C.ink, x + 4, y, 1, 4); if (mb === 2) px(C.red1, x + 4, y + 1, 1, 2); else px(C.red1, mb === 0 ? x + 1 : x + 5, y, 3, 4); return 9; }
    const w = width(label) + 4; px(C.pale, x, y, w, 8); px(C.white, x + 1, y, w - 2, 1); px(C.mid, x, y + 8, w, 1); px(C.ink, x, y, 1, 1); px(C.ink, x + w - 1, y, 1, 1); text(g, label, x + 2, y + 1, C.ink, 1, 'left', null); return w; };
  // small print with keys in it: "[E] USES A POWER" draws the E as a key. x, y: where the words' top is (a key stands
  // two pixels over that). richW: how wide it will be
  const parts = s => String(s).split(/(\[[^\]]+\])/).filter(Boolean);
  H.richW = s => parts(s).reduce((n, p) => n + (p[0] === '[' ? H.capW(p.slice(1, -1)) + 1 : width(p, 1, true) + 1), 0);
  H.rich = (s, x, y, col = C.pale, align = 'left') => { const w = H.richW(s); let cx = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
    for (const p of parts(s)){ if (p[0] === '[') cx += H.cap(cx, y - 2, p.slice(1, -1)) + 1; else { text(g, p, cx, y, col, 1, 'left', false, true); cx += width(p, 1, true) + 1; } } return w; };
  // over something he can use: the key, and what it does
  H.prompt = (sx, sy, str, t, key) => { const kw = key ? H.capW(key) + 4 : 0, w = kw + width(str) + 6, x = Math.round(sx - w / 2), y = Math.round(sy + Math.sin(t * 3) * 1.5);
    px(C.ink, x, y, w, 13); px(C.bone, x, y, w, 1); px(C.bone, x, y + 12, w, 1); if (key) H.cap(x + 3, y + 2, key); text(g, str, x + 3 + kw, y + 3, C.cream, 1, 'left', null); px(C.ink, sx - 1, y + 13, 3, 1); px(C.ink, sx, y + 14, 1, 1); };
  // a hint (teach.js): keys and words on a dark plate, centred on sx; parts [[key, word]], a word '+' joins two keys
  H.lesson = (parts, sx, y, a, t) => { if (a <= 0) return; const gap = 10;
    const wOf = ([k, w]) => (k ? H.capW(k) + (w === '+' ? 2 : 4) : 0) + width(w), tw = parts.reduce((n, p, i) => n + wOf(p) + (i && parts[i - 1][1] !== '+' ? gap : 2), 0);
    let x = Math.round(sx - tw / 2) ; g.globalAlpha = a * 0.7; px(C.ink, x - 4, y - 2, tw + 8, 13); g.globalAlpha = a; px(C.bone, x - 4, y - 2, tw + 8, 1);
    parts.forEach(([k, w], i) => { if (i) x += parts[i - 1][1] !== '+' ? gap : 2; if (k){ x += H.cap(x, y, k) + (w === '+' ? 2 : 4); } text(g, w, x, y + 1, w === '+' ? C.pale : C.cream, 1, 'left', null); x += width(w); });
    g.globalAlpha = 1; };
  // the weapon in his hand, under his life; with two, the key that swaps them
  H.weapon = (icon, key, draw) => { const x = 5, y = 30; px(C.ink, x, y, 18, 18); px(C.deep, x + 1, y + 1, 16, 16); draw(px, icon, x + 1, y + 1, 1);
    if (key){ const w = H.cap(x + 21, y + 5, key); fine(g, 'SWAP', x + 21 + w + 3, y + 7, C.pale, 'left'); } };
  // a part of the HUD pointed out, the first time it appears: a gold frame round the part itself, blinking, and its
  // name on a gold-edged plate under the HUD's block, where nothing else is drawn
  H.point = (x, y, w, h, str, a, t = 0) => { if (a <= 0) return; g.globalAlpha = a * (Math.floor(t * 3) % 2 ? 1 : 0.55); px(C.fire3, x - 2, y - 2, w + 4, 1); px(C.fire3, x - 2, y + h + 1, w + 4, 1); px(C.fire3, x - 2, y - 2, 1, h + 4); px(C.fire3, x + w + 1, y - 2, 1, h + 4);
    g.globalAlpha = a; const tw = width(str, 1, true); px(C.ink, 5, 51, tw + 8, 11); px(C.fire2, 5, 51, tw + 8, 1); px(C.fire2, 5, 61, tw + 8, 1); text(g, str, 9, 54, C.fire3, 1, 'left', false, true); g.globalAlpha = 1; };
  H.fine = (...a) => fine(g, ...a);
  H.place = (name, alpha) => { g.globalAlpha = alpha; fine(g, name, 6, 23, C.pale); g.globalAlpha = 1; };
  // the boss's bar: its name, its health, and behind that what it has just lost, running down after
  H.boss = (b, dt) => {
    if (!b){ H.bossLag = 1; return; }
    H.bossLag = Math.max(b.frac, H.bossLag - dt * 0.35); const w = Math.min(170, H.W - 150), x = Math.round((H.W - w) / 2), y = H.Hh - (b.low ? 9 : 20);   // (low: lower still, in the rock under the floor, where he and all of the fight are over it) at the foot of the picture, over where a hint goes (build 87: at the top its name lay over his shards and its bar ran under the map)
    g.globalAlpha = 0.55; px(C.ink, x - 12, y - 14, w + 24, 22); g.globalAlpha = 1; text(g, b.name, H.W / 2, y - 11, C.cream, 1, 'center');
    px(C.ink, x - 2, y - 2, w + 4, 8); px(C.deep, x, y, w, 4); px(C.white, x, y, Math.round(w * H.bossLag), 4); px(b.phase === 2 ? C.fire1 : C.red1, x, y, Math.round(w * b.frac), 4); px(b.phase === 2 ? C.fire3 : '#f6757a', x, y, Math.round(w * b.frac), 1);
    px(b.phase === 2 ? C.fire2 : C.pale, x + Math.round(w / 2), y - 1, 1, 6);   // the mark at half: where it turns
    for (const sx of [x - 5, x + w + 4]) for (let k = 0; k < 3; k++){ px(C.bone, sx - k, y - 1 + k, 1 + k * 2, 1); px(C.bone, sx - k, y + 4 - k, 1 + k * 2, 1); }
  };
  // the map (each room once he has been in it) and how high on the mountain he is, top right
  // the map in the corner: the rooms he has been in, at one scale whatever the size of the region (a pixel for two
  // tiles), centred on him and scrolling with him; `at` is where he is in the world
  // cloud: a room he has not been in, but knows is there (a way into it from a room he has been in). A dither of the
  // map's own dark, so that it is plainly not a room and plainly not nothing
  let CLOUDP = null; const cloudFill = (x, y, w, h) => { if (!CLOUDP){ const c = document.createElement('canvas'); c.width = c.height = 2; const q = c.getContext('2d'); q.fillStyle = C.dark; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); CLOUDP = g.createPattern(c, 'repeat'); } g.fillStyle = CLOUDP; g.fillRect(x, y, w, h); px(C.dark, x, y, w, 1); px(C.dark, x, y, 1, h); };
  H.map = (mapCanvas, LW, LH, seen, room, T, dots, height, span, index, t, at, cloud = []) => {
    const k = 0.5, mw = 64, mh = 50, mx = H.W - mw - 16, my = 6;
    const ox = Math.round(mx + mw / 2 - (at ? at.x / T : LW / 2) * k), oy = Math.round(my + mh / 2 - (LH - (at ? at.y / T : LH / 2)) * k);
    px(C.ink, mx - 2, my - 2, mw + 4, mh + 4); px(C.deep, mx - 1, my - 1, mw + 2, mh + 2); px(C.ink, mx, my, mw, mh);
    g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip();
    for (const r of cloud){ const sx = r.x0 / T, sy = LH - r.y1 / T, sw = (r.x1 - r.x0) / T, sh = (r.y1 - r.y0) / T; cloudFill(ox + Math.round(sx * k), oy + Math.round(sy * k), Math.round(sw * k), Math.round(sh * k)); }
    for (const r of seen){ const sx = r.x0 / T, sy = LH - r.y1 / T, sw = (r.x1 - r.x0) / T, sh = (r.y1 - r.y0) / T; g.globalAlpha = r === room ? 1 : 0.6; g.drawImage(mapCanvas, sx, sy, sw, sh, ox + Math.round(sx * k), oy + Math.round(sy * k), Math.round(sw * k), Math.round(sh * k)); }
    g.globalAlpha = 1;
    for (const d of dots) if (!d.blink || Math.floor(t * 3) % 2 === 0) px(d.c, ox + Math.round(d.x / T * k) - (d.r || 0), oy + Math.round((LH - d.y / T) * k) - (d.r || 0), 1 + (d.r || 0) * 2, 1 + (d.r || 0) * 2);
    g.restore();
    // the mountain: a length for each region, one over the other, and a mark
    const gx = H.W - 9, gy = my, gh = Math.max(40, mh), f = span[index][0] + (span[index][1] - span[index][0]) * height;
    px(C.ink, gx - 1, gy - 1, 5, gh + 2);
    [C.blue, C.rust, C.pale, C.mid, '#63c74d', C.fire3].forEach((c, n) => { const a = span[n]; if (!a) return; g.globalAlpha = n === index ? 1 : 0.4; px(c, gx, gy + Math.round(gh * (1 - a[1])), 3, Math.max(1, Math.round(gh * (a[1] - a[0])) - 1)); }); g.globalAlpha = 1;
    const yy = gy + Math.round(gh * (1 - f)); px(C.ink, gx - 3, yy - 2, 9, 3); px(C.fire3, gx - 2, yy - 1, 7, 1);
    fine(g, Math.round(f * 1000) + ' M', H.W - 5, gy + gh + 4, C.pale, 'right');
  };
  // the whole map (from the pause): the region fitted to the picture, the rooms he has been in, the room he is in
  // outlined, and what is marked on it, with a key
  H.fullmap = (mapCanvas, LW, LH, seen, room, T, dots, t, name, cloud = [], frame = null) => {
    H.dark(0.86);
    if (frame) frame(6, 3, H.W - 12, 142); else { text(g, name.toUpperCase(), H.W / 2, 8, C.cream, 1, 'center'); H.rule(Math.round(H.W / 2), 18, 50, C.bone); }
    const top = frame ? 22 : 24, room0 = frame ? 118 : 116;
    const k = Math.min((H.W - 40) / LW, room0 / LH, 2), mw = Math.round(LW * k), mh = Math.round(LH * k), mx = Math.round((H.W - mw) / 2), my = top + Math.round((room0 - mh) / 2);
    px(C.ink, mx - 2, my - 2, mw + 4, mh + 4); px(C.deep, mx - 1, my - 1, mw + 2, mh + 2); px(C.ink, mx, my, mw, mh);
    g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip();
    for (const r of cloud){ const sx = r.x0 / T, sy = LH - r.y1 / T, sw = (r.x1 - r.x0) / T, sh = (r.y1 - r.y0) / T; cloudFill(mx + Math.round(sx * k), my + Math.round(sy * k), Math.round(sw * k), Math.round(sh * k)); }
    g.restore();
    for (const r of seen){ const sx = r.x0 / T, sy = LH - r.y1 / T, sw = (r.x1 - r.x0) / T, sh = (r.y1 - r.y0) / T; g.globalAlpha = r === room ? 1 : 0.75; g.drawImage(mapCanvas, sx, sy, sw, sh, mx + Math.round(sx * k), my + Math.round(sy * k), Math.round(sw * k), Math.round(sh * k)); }
    g.globalAlpha = 1;
    if (room){ const x0 = mx + Math.round(room.x0 / T * k), y0 = my + Math.round((LH - room.y1 / T) * k), w = Math.round((room.x1 - room.x0) / T * k), h = Math.round((room.y1 - room.y0) / T * k);
      px(C.cream, x0 - 1, y0 - 1, w + 2, 1); px(C.cream, x0 - 1, y0 + h, w + 2, 1); px(C.cream, x0 - 1, y0, 1, h); px(C.cream, x0 + w, y0, 1, h); }
    for (const d of dots) if (!d.blink || Math.floor(t * 3) % 2 === 0){ const r = d.blink ? 1 : 1; px(C.ink, mx + Math.round(d.x / T * k) - r - 1, my + Math.round((LH - d.y / T) * k) - r - 1, r * 2 + 3, r * 2 + 3); px(d.c, mx + Math.round(d.x / T * k) - r, my + Math.round((LH - d.y / T) * k) - r, r * 2 + 1, r * 2 + 1); }
    // the key: every mark on the map, named (build 84: the beating gold mark and the cloud were not explained, and a
    // playtest asked what the flashing was). Two rows where one will not hold it
    const KEY = [['#ffffff', 'YOU'], ['#0099db', 'WATER'], ['#feae34', 'ORDRIC'], ['#63c74d', 'MIREL'], ['#2ce8f5', 'CORWEN'], ['#e43b44', 'KEEPER']];
    if (cloud.length) KEY.push(['cloud', 'NOT BEEN THERE YET']);
    if (dots.some(d => d.way === 'shut')) KEY.push(['#8b9bb4', 'A WAY STILL SHUT']); if (dots.some(d => d.way === 'open')) KEY.push(['#fee761', 'BEATING: A WAY YOU CAN OPEN NOW']); else if (dots.some(d => d.way === 'quick')) KEY.push(['#fee761', 'A QUICK WAY']);
    if (dots.some(d => d.find)) KEY.push(['#f6757a', 'NOT FOUND YET']);
    const wOf = ([, s]) => width(s, 1, true) + 12, rows = [[]]; for (const e of KEY){ const r = rows[rows.length - 1]; if (r.length && r.reduce((a, q) => a + wOf(q), 0) + wOf(e) > H.W - 24) rows.push([e]); else r.push(e); }
    rows.forEach((r, j) => { let kx = Math.round(H.W / 2 - r.reduce((a, q) => a + wOf(q), 0) / 2); const ky = (frame ? 148 : 146) + j * 8;
      for (const [c, str] of r){ px(C.ink, kx - 1, ky, 5, 5); if (c === 'cloud') cloudFill(kx, ky + 1, 3, 3); else px(c, kx, ky + 1, 3, 3); text(g, str, kx + 6, ky, C.pale, 1, 'left', false, true); kx += wOf([c, str]); } });
    H.keyRows = rows.length;
  };
  // words that come up in the middle: a name large, a line under it
  H.banner = (a, b, alpha) => {
    if (alpha <= 0) return; g.globalAlpha = Math.min(1, alpha);
    const big = width(a, 2) <= H.W - 24 ? 2 : 1; text(g, a, H.W / 2, 50, C.cream, big, 'center');
    if (b){ if (a) H.rule(Math.round(H.W / 2), 50 + 7 * big + 5, Math.min(70, Math.round(width(a, big) / 2) + 8), C.bone);
      // the line under it, wrapped to the picture (build 77: a long one ran off both sides), on a dark band so it reads over anything; with no name over it, under the row of touch buttons (build 136)
      const lines = []; let ln = ''; for (const w of String(b).split(' ')){ const t = ln ? ln + ' ' + w : w; if (width(t) > H.W - 28 && ln){ lines.push(ln); ln = w; } else ln = t; } if (ln) lines.push(ln);
      const y0 = a ? 50 + 7 * big + 11 : 72, wide = Math.max(...lines.map(l => width(l)));
      g.globalAlpha = Math.min(1, alpha) * 0.55; px(C.ink, Math.round(H.W / 2 - wide / 2) - 4, y0 - 3, wide + 8, lines.length * 9 + 4); g.globalAlpha = Math.min(1, alpha);
      lines.forEach((l, k) => text(g, l, H.W / 2, y0 + k * 9, C.pale, 1, 'center')); }
    g.globalAlpha = 1;
  };
  // a boss comes: black closes in above and below, and its name is set out
  H.cinema = (on, dt, name, epithet, t) => {
    H.bars += ((on ? 1 : 0) - H.bars) * Math.min(1, dt * 5); const hgt = Math.round(H.bars * 16);
    if (hgt > 0){ px(C.ink, 0, 0, H.W, hgt); px(C.ink, 0, H.Hh - hgt, H.W, hgt); }
    if (on && name && t > 0.5){ const a = Math.min(1, (t - 0.5) / 0.5); g.globalAlpha = a; text(g, name, H.W / 2, H.Hh - 58, C.cream, 3, 'center'); H.rule(Math.round(H.W / 2), H.Hh - 32, 80, C.bone); text(g, epithet, H.W / 2, H.Hh - 26, C.pale, 1, 'center'); g.globalAlpha = 1; }
  };
  H.tell = (sx, sy, col = C.red1) => { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 5.2) px(Math.hypot(x, y) > 4 ? col : C.ink, sx + x, sy + y); px(col, sx, sy - 3, 1, 4); px(col, sx, sy + 2, 1, 1); };   // red: it is about to strike; yellow: it has seen him
  // (a line too long for the picture is broken at one of its dots: build 78)
  H.hint = (lines, alpha) => { if (alpha <= 0) return; const out = [];
    for (const l of lines){ let cur = ''; for (const part of String(l).split(' · ')){ const t = cur ? cur + ' · ' + part : part; if (cur && H.richW(t) > H.W - 8){ out.push(cur); cur = part; } else cur = t; } if (cur) out.push(cur); }
    g.globalAlpha = alpha * 0.6; px(C.ink, 0, H.Hh - 5 - out.length * 11, H.W, out.length * 11 + 5); g.globalAlpha = alpha; out.forEach((l, i) => H.rich(l, H.W / 2, H.Hh - 10 - (out.length - 1 - i) * 11, C.pale, 'center')); g.globalAlpha = 1; };
  // the edges of the picture closing in (a keeper's entrance): bands of its colour (ink; the Wyrm's, frost), thickest at the edge
  H.vignette = (a, col = C.ink) => { if (a <= 0) return; for (let k = 0; k < 12; k++){ g.globalAlpha = Math.min(1, a) * 0.5 * (1 - k / 12); const w = 4; px(col, k * w, 0, w, H.Hh); px(col, H.W - (k + 1) * w, 0, w, H.Hh); px(col, 0, k * 3, H.W, 3); px(col, 0, H.Hh - (k + 1) * 3, H.W, 3); } g.globalAlpha = 1; };
  // something huge passing over (the Wyrm, before it comes): a shadow across the top of the picture, f 0 to 1
  H.sweep = f => { if (f < 0 || f > 1) return; const cx = -H.W * 0.6 + f * H.W * 2.2, a = 0.7 * Math.sin(f * Math.PI);
    // a long body and two swept wings, soft-edged: three passes, each smaller and darker
    for (const [k, al] of [[1.15, 0.25], [1, 0.35], [0.8, 0.5]]){ g.globalAlpha = a * al; for (let y = 6; y < 110; y++){ const u = (y - 46) / 40, body = Math.sqrt(Math.max(0, 1 - u * u)) * H.W * 0.14, wing = Math.max(0, 1 - Math.abs(y - 40) / 18) * H.W * 0.36, w = Math.round(Math.max(body, wing) * k); if (w > 0) px(C.ink, Math.round(cx - w), y, w * 2, 1); } }
    g.globalAlpha = 1; };
  // a keeper's name, big (entrance.js title): it slams in with a flash, a line over it says what it keeps, a rule runs
  // out under it and its words come up; held, then gone. Scaled whole pixels to fit the width
  H.title = T => {
    if (!T || T.t < 0 || T.t > 4.4) return;   // t < 0: the blow it comes on is seen first
    const t = T.t, a = t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) / 0.8), cx = Math.round(H.W / 2), up = Math.round((180 - H.Hh) / 2);   // large text: the picture is shorter, so it is set higher
    const s = Math.max(2, Math.min(5, Math.floor((H.W - 24) / Math.max(1, width(T.name, 1))))), slam = t < 0.16 ? 1 - t / 0.16 : 0, sc = s + (slam > 0.5 ? 1 : 0), y = 92 - up - Math.round(slam * 4);
    g.globalAlpha = a * 0.6; px(C.ink, 0, 78 - up, H.W, 7 * s + 40);                                         // a band to set it on
    if (t < 0.3){ g.globalAlpha = (1 - t / 0.3) * 0.85; px('#ffffff', 0, y - 3, H.W, 7 * sc + 6); }     // the flash it comes in on
    g.globalAlpha = a * 0.45; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0]]) text(g, T.name, cx + dx, y + dy, T.glow, sc, 'center', null);   // its glow
    g.globalAlpha = a; text(g, T.name, cx, y, T.color, sc, 'center', C.ink);
    g.globalAlpha = a * Math.min(1, t / 0.35); fine(g, T.role, cx, 82 - up, C.light, 'center');
    const half = Math.round(Math.min(1, Math.max(0, (t - 0.12) / 0.45)) * Math.min(H.W / 2 - 16, width(T.name, sc) / 2 + 16)); g.globalAlpha = a; if (half > 6) H.rule(cx, y + 7 * sc + 6, half, T.glow);
    g.globalAlpha = a * Math.min(1, Math.max(0, (t - 0.5) / 0.5)); text(g, T.epithet, cx, y + 7 * sc + 12, C.pale, 1, 'center');
    g.globalAlpha = 1;
  };
  // Corwen's seal on a full page: red wax, pressed, a star in it
  H.seal = (cx, cy) => { for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++){ const d = Math.hypot(x, y) + ((x * 7 + y * 13) % 3 === 0 ? 0.6 : 0); if (d < 8.3) px(d > 7 ? C.ink : d > 5.6 ? C.red0 : C.red1, cx + x, cy + y); }
    for (const [x, y, w, h] of [[-1, -5, 3, 11], [-5, -1, 11, 3], [-3, -3, 7, 7]]) px(C.red0, cx + x, cy + y, w, h); px(C.fire3, cx - 1, cy - 4, 3, 9); px(C.fire3, cx - 4, cy - 1, 9, 3); px(C.cream, cx, cy, 1, 1); };
  H.dark = (alpha, col = C.ink) => { if (alpha <= 0) return; g.globalAlpha = Math.min(1, alpha); px(col, 0, 0, H.W, H.Hh); g.globalAlpha = 1; };
  // where the game is: two small lines (over the pause screen; the title and the opening draw their own, story.js)
  H.version = (lines, alpha = 0.8, x = H.W - 4, align = 'right', y = 4) => { g.globalAlpha = alpha; lines.forEach((s, k) => fine(g, s, x, y + k * 7, k ? C.light : C.pale, align)); g.globalAlpha = 1; };
  H.label = (str) => { g.globalAlpha = 0.35; fine(g, str, H.W - 3, H.Hh - 7, C.light, 'right'); g.globalAlpha = 1; };
  return H;
}
