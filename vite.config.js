// The scene is authored as ordered plain-JS fragments in src/ (see src/parts.json and docs/ARCHITECTURE.md).
// They share one module scope, so this plugin concatenates them into the virtual module /main.js that index.html loads.
// Between two parts the page gets a moment to answer touches (LOAD.breathe, core/setup.js).
import fs from 'fs'
import path from 'path'
import zlib from 'zlib'
const ROOT=path.dirname(new URL(import.meta.url).pathname),SRC=path.join(ROOT,'src'),MAIN=path.join(ROOT,'main.js')
function scene(){
 return {name:'scene-parts',
  resolveId(id){if(id==='/main.js'||id===MAIN||id==='./main.js')return MAIN},
  load(id){if(id!==MAIN)return;const order=JSON.parse(fs.readFileSync(path.join(SRC,'parts.json'),'utf8'));this.addWatchFile(path.join(SRC,'parts.json'));
   return order.map(p=>{const f=path.join(SRC,p);this.addWatchFile(f);return fs.readFileSync(f,'utf8')}).join('\nawait LOAD.breathe(.002);\n')},
  handleHotUpdate({file,server}){if(file.startsWith(SRC)){server.ws.send({type:'full-reload'});return[]}}}}
// gzip copies of the models, read by packed() in src/core/preload.js
function packModels(){let out;return{name:'pack-models',apply:'build',configResolved(c){out=path.resolve(c.root,c.build.outDir)},
 closeBundle(){const d=path.join(out,'models');for(const f of fs.readdirSync(d))if(/\.(glb|bin)$/.test(f))fs.writeFileSync(path.join(d,f+'.pack'),zlib.gzipSync(fs.readFileSync(path.join(d,f)),{level:9}))}}}
export default {base:'./',plugins:[scene(),packModels()],build:{target:'es2022'},preview:{allowedHosts:[".preview.chatgpt.site"]}}
