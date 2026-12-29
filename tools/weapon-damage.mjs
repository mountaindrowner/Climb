// what each weapon really does, in the running game: he stands still and attacks for eight seconds, at a thing that does
// not move or die. Alone, with the sword sharpened once and twice, and with three of them in a row (docs/weapon-balance-sheet.md).
// NODE_PATH=$(npm root -g) node tools/weapon-damage.mjs blade,spade   (each weapon takes about 40 seconds; run pairs side by side)
import { createRequire } from 'module'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; const { chromium } = createRequire('/')('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
async function open(o = {}){
  const PORT = 8300 + Math.floor(Math.random() * 600), srv = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: root, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const c = await b.newContext({ viewport: o.vp || { width: 1280, height: 720 }, deviceScaleFactor: o.dsf || 1, hasTouch: !!o.touch, isMobile: !!o.touch }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 400))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
  await p.goto(`http://localhost:${PORT}/side.html?play&level=${o.level||0}`); await p.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, o.save || {}); await p.reload();
  await p.waitForFunction(() => window.__side && window.__side.P && window.__side.LEVEL, null, { timeout: 60000 });
  return { p, errs, close: async () => { await b.close(); srv.kill(); } };
}
const W = process.argv[2].split(','), D = { blade: 1.4, spade: 1.4, clapper: 2.6, tooth: 1.8, bow: 3, thorns: 1.1 }, SECS = 8, out = {};
const { p, errs, close } = await open({ level: 1, vp: { width: 640, height: 360 } });
await p.evaluate(() => { const S = window.__side; S.OPT.hints = false; });
for (let i = 0; i < 24; i++){ await p.keyboard.press('Space'); await p.waitForTimeout(200); if (await p.evaluate(() => window.__side.R.isReady) && i > 8) break; }
await p.waitForTimeout(800);
for (const w of W) for (const [name, edge, spots] of [['one', 0, [0]], ['edge1', 1, [0]], ['edge2', 2, [0]], ['crowd', 0, [0, 0.8, 1.6]]]){
  out[w + ' ' + name] = await p.evaluate(async ([w, edge, spots, d0, secs]) => {
    const S = window.__side, P = S.P, C = S.CAPTURE || S.capture; S.G.edge = edge; S.G.arms = ['spade', 'clapper', 'tooth', 'bow', 'thorns']; P.weapon = w; P.atk = null; P.face = 1; P.hp = P.maxHp; S.ember.n = 0;
    window.base = window.base || S.E.list.find(e => e.alive && e.d.ai === 'crawler') || S.E.list[0]; const b = window.base, x0 = window.px = window.px ?? P.x, y0 = window.py = window.py ?? P.y; S.E.list.length = 0;
    const log = []; let n = 0; for (const s of spots){ const e = Object.create(b); for (const k of Object.keys(b)) if (!['x', 'y', 'hp'].includes(k)) e[k] = b[k]; e.d = { ...b.d, ai: 'none', hp: 99, w: 0.6, h: 1.2, fly: false, guard: undefined, onHit: undefined, own: true, harmless: false }; let hp = 9999; const ex = x0 + d0 + s;
      Object.defineProperties(e, { x: { get: () => ex, set(){} }, y: { get: () => y0, set(){} }, hp: { get: () => hp, set(v){ if (v < hp) log.push([n, hp - v]); hp = v; } }, alive: { value: true, writable: true }, st: { value: 'idle', writable: true }, stilled: { value: 0, writable: true }, met: { value: true, writable: true } }); S.E.list.push(e); }
    const em = []; let last = 0; P.x = x0; P.y = y0; P.vx = P.vy = 0; C.on = true; C.dt = 1 / 60; C.left = 0; let g = 0;
    const total = secs * 60; while (n < total){ C.left = 1; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyJ', bubbles: true })); await new Promise(r => { const f = () => C.left <= 0 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyJ', bubbles: true })); n++; P.x = x0; P.y = y0; P.vx = 0; P.vy = 0; P.hp = P.maxHp; P.face = 1; if (S.ember.n >= 30){ g += 30; S.ember.n = 0; } }
    C.on = false; return { log, embers: g + S.ember.n, grounded: P.grounded, wields: P.weapon }; }, [w, edge, spots, D[w], SECS]);
}
console.log(W.join(), 'errors', errs.length, errs.slice(0, 2), Object.entries(out).map(([k, v]) => `${k}: ${v.log.reduce((a, l) => a + l[1], 0)} in ${v.log.length} hits, ${v.embers} embers`).join('\n')); await close();
