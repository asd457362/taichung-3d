// Where every hand-made site stands, and every stop of the tours → src/core/areas.json (read by src/core/area.js: a phone builds only the sites near the visitor).
// Run after adding or moving a file in src/zones/ or a stop:  node scripts/areas.mjs
// It builds the whole city once in a browser and notes what each file adds: boxes to bump into, meshes, stops.
import fs from 'node:fs'
import path from 'node:path'
import {build, preview} from 'vite'
import cfg from '../vite.config.js'
import {ROOT, launch} from './qa/lib.mjs'

const OUT = '/tmp/areas_dist', PORT = 3017, SRC = path.join(ROOT, 'src')
const parts = JSON.parse(fs.readFileSync(path.join(SRC, 'parts.json'), 'utf8'))
const mark = p => `;__mark(${JSON.stringify(p)});`
const HEAD = `const __box={},__at={c:0,o:0,s:0,h:0};window.__box=__box;
const __mark=p=>{if(p==='core/loop.js')window.__tours=DISTRICTS.map(d=>({id:d.id,list:d.list.map(i=>POIS[i].n)}));if(!p.startsWith('zones/')){try{__at.c=COL.length;__at.o=OCOL.length;__at.s=S.children.length}catch(e){}try{__at.h=HZP.length}catch(e){}return}
 const X=[],Z=[],add=(x,z)=>{if(Number.isFinite(x+z)){X.push(x);Z.push(z)}},R=new THREE.Box3();
 for(const c of COL.slice(__at.c)){add(c.x0,c.z0);add(c.x1,c.z1)}for(const c of OCOL.slice(__at.o))add(c.cx,c.cz);
 let H=[];try{H=HZP}catch(e){}for(const q of H.slice(__at.h))add(q[2][0],q[2][2]);
 for(const o of S.children.slice(__at.s))try{R.setFromObject(o);if(!R.isEmpty()&&R.max.x-R.min.x<900&&R.max.z-R.min.z<900){add(R.min.x,R.min.z);add(R.max.x,R.max.z)}}catch(e){}
 __at.c=COL.length;__at.o=OCOL.length;__at.s=S.children.length;__at.h=H.length;
 if(X.length){X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);__box[p]=[X[0],X.at(-1),Z[0],Z.at(-1)].map(Math.round)}};
`
const plugin = {...cfg.plugins[0], load(id) {
  if (!id.endsWith('main.js') || id.includes('node_modules')) return
  return HEAD + parts.map(p => fs.readFileSync(path.join(SRC, p), 'utf8') + '\n' + mark(p)).join('\nawait LOAD.breathe(.002);\n')
}}
await build({...cfg, root: ROOT, configFile: false, logLevel: 'error', plugins: [plugin, ...cfg.plugins.slice(1)], build: {...cfg.build, outDir: OUT, emptyOutDir: true}})
const srv = await preview({root: ROOT, configFile: false, logLevel: 'error', build: {outDir: OUT}, preview: {port: PORT, strictPort: true}})
const b = await launch(), p = await b.newPage()
p.on('pageerror', e => { console.error(String(e)); process.exitCode = 1 })
await p.addInitScript(() => localStorage.setItem('tc3dQ', 'low'))
await p.goto(`http://localhost:${PORT}/?area=all`)
await p.waitForFunction(() => window.__t, null, {timeout: 240000})
const {box, stops, tours} = await p.evaluate(() => {
  const r = v => Array.isArray(v) ? v.map(r) : typeof v === 'number' ? +v.toFixed(3) : v
  return {box: window.__box, tours: window.__tours, stops: __t.POIS.map(q => ({n: q.n, t: q.t, cam: r(q.cam), look: r(q.look), walk: r(q.walk)}))}
})
await b.close(); await new Promise(r => srv.httpServer.close(r))
// rooms that cannot be seen from outside and make nothing for other files: measured on their own, before the boxes of a place are joined
const inner = Object.fromEntries(['zones/station/station_hall.js'].map(f => [f, box[f]]))
// places made of several files that rely on each other are built together: each file gets the box round all of them
const UNITS = ['station/|east/transfer', 'central/(qianyue|fareast)', 'west/(museum|museum_park|art_greenway|meichuan)', 'west/(caowu_square|caowu_plaza|parklane|cmp_block)', 'west/(nmns|nmns_garden|jindian_sogo)', 'south/nchu', 'south/daqing']
for (const u of UNITS) {
  const L = Object.keys(box).filter(k => new RegExp('^zones/' + (u.includes('|') && !u.includes('(') ? `(${u})` : u) + (u.endsWith(')') ? '\\.js$' : '')).test(k)), B = L.map(k => box[k])
  const q = [Math.min(...B.map(b => b[0])), Math.max(...B.map(b => b[1])), Math.min(...B.map(b => b[2])), Math.max(...B.map(b => b[3]))]
  for (const k of L) box[k] = q
}
// groups: neighbours on a tour that a phone builds together, all within SPAN metres of their middle
const SPAN = 600, by = Object.fromEntries(stops.map(s => [s.n, s])), size = {}
for (const {id, list} of tours) {
  let g = 0, L = []
  for (const n of list) {
    const M = [...L, n].map(n => by[n].look), c = [0, 2].map(k => (Math.min(...M.map(p => p[k])) + Math.max(...M.map(p => p[k]))) / 2)
    if (L.length && M.some(p => Math.hypot(p[0] - c[0], p[2] - c[1]) > SPAN)) { g++; L = [] }
    L.push(n); by[n].g = id + g; size[id + g] = L.length
  }
}
console.log(size)
const file = path.join(SRC, 'core/areas.json'), rows = o => o.map(q => '  ' + JSON.stringify(q)).join(',\n')
fs.writeFileSync(file, `{\n "sites": {\n${Object.entries(box).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n },\n "inner": ${JSON.stringify(inner)},\n "stops": [\n${rows(stops)}\n ]\n}\n`)
console.log(`${Object.keys(box).length} 個檔案、${stops.length} 站 → ${path.relative(ROOT, file)}`)
process.exit()
