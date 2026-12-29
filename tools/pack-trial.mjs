// Packs the weapon trial into a few files, for its page: dist/trial/. Run after `TRIAL=1 node tools/build-side-artifact.mjs`,
// which says what it needs. The code becomes one script (and the painter's worker), the pictures, their data and the short
// sounds one pack (pack.js), the music stays as it is. ESBUILD: where esbuild is installed (it is not kept in this repo).
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), out = root + 'dist/trial/';
if (!process.env.ESBUILD) throw new Error('ESBUILD=<folder of an installed esbuild>/lib/main.js');
const esbuild = await import(pathToFileURL(process.env.ESBUILD).href), build = esbuild.build || esbuild.default.build;
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
// names are left as they are: the levels look their pieces up by name
const opts = { bundle: true, format: 'esm', target: 'es2022', minifyWhitespace: true, legalComments: 'none', charset: 'utf8', logLevel: 'error' };
// both entries of the game are the same main.js: start.js switches the trial on, then brings it in
// (kept as two parts, or the order they start in is lost)
await build({ ...opts, splitting: true, entryPoints: { game: root + 'src/side/trial/start.js' }, outdir: out, chunkNames: 'part-[hash]' });
await build({ ...opts, entryPoints: [root + 'src/side/paintworker.js'], outfile: out + 'paintworker.js' });
const files = JSON.parse(readFileSync(root + 'dist/trial-files.json', 'utf8')), PACK = {}, whole = [];
for (const [k, src] of Object.entries(files)){ const as = k.slice(k.indexOf('/') + 1), ext = as.split('.').pop(); if (!as.startsWith('assets/')) continue;
  if (ext === 'mp3'){ mkdirSync(out + as.slice(0, as.lastIndexOf('/')), { recursive: true }); copyFileSync(root + src, out + as); whole.push(as); }
  else if (ext === 'json') PACK[as] = JSON.stringify(JSON.parse(readFileSync(root + src, 'utf8')));
  else PACK[as] = `data:${ext === 'png' ? 'image/png' : 'audio/wav'};base64,` + readFileSync(root + src).toString('base64'); }
// a picture asked for by its path gets the one in the pack; so does a fetch
const shim = `{const P=window.PACK,key=u=>{u=String(u).split('?')[0];const i=u.indexOf('assets/');return i<0?u:u.slice(i)};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:true,get(){return d.get.call(this)},set(u){d.set.call(this,P[key(u)]||u)}});
const f=window.fetch.bind(window);window.fetch=(u,o)=>{const v=P[key(typeof u==='string'?u:u&&u.url||u)];if(v==null)return f(u,o);if(!v.startsWith('data:'))return Promise.resolve(new Response(v,{headers:{'content-type':'application/json'}}));
const b=atob(v.slice(v.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return Promise.resolve(new Response(a));};}`;
writeFileSync(out + 'pack.js', 'window.PACK=' + JSON.stringify(PACK) + ';\n' + shim);
for (const v of ['three.min.js', 'GLTFLoader.js']) copyFileSync(root + 'vendor/three/' + v, out + v);
let page = readFileSync(root + 'dist/trial-artifact.html', 'utf8').replace(/<base [^>]+>\n?/, '').replace(/vendor\/three\//g, '').replace(/src="src\/side\/trial\/start\.js"/, 'src="game.js"');
const first = page.search(/<script/); page = page.slice(0, first) + '<script src="pack.js"></script>\n' + page.slice(first); writeFileSync(out + 'index.html', page);
let n = 0, size = 0; (function add(dir){ for (const f of readdirSync(dir)){ const p = dir + f, st = statSync(p); if (st.isDirectory()) add(p + '/'); else { n++; size += st.size; } } })(out);
console.log('dist/trial/', n, 'files,', (size / 1e6).toFixed(1), 'MB;', Object.keys(PACK).length, 'in the pack;', whole.length, 'pieces of music');
