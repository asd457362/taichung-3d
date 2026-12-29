// The scene is authored as ordered plain-JS fragments in src/ (see src/parts.json and docs/ARCHITECTURE.md).
// They share one module scope, so this plugin concatenates them into the virtual module /main.js that index.html loads.
// Between two parts the page gets a moment to answer touches (LOAD.breathe, core/setup.js).
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import zlib from 'zlib'
import {parseAst} from 'vite'
const ROOT=path.dirname(new URL(import.meta.url).pathname),SRC=path.join(ROOT,'src'),MAIN=path.join(ROOT,'main.js')
// A file in src/zones/ whose names no other file uses is put in `if(AREA.site(file)){…}`: a phone builds only the sites near the visitor (src/core/area.js).
const names=n=>n.type==='Identifier'?[n.name]:n.type==='ObjectPattern'?n.properties.flatMap(q=>names(q.value||q.argument)):n.type==='ArrayPattern'?n.elements.filter(Boolean).flatMap(names):n.type==='AssignmentPattern'?names(n.left):[]
export function local(p,code){if(!p.startsWith('zones/'))return false;const own=parseAst(code[p]).body.flatMap(n=>n.type==='VariableDeclaration'?n.declarations.flatMap(d=>names(d.id)):n.type==='FunctionDeclaration'?[n.id.name]:[])
 return!own.some(n=>{const r=new RegExp('(?<![\\w$.])'+n.replace(/\$/g,'\\$')+'(?![\\w$])');return Object.keys(code).some(q=>q!==p&&r.test(code[q]))})}
function scene(){
 return {name:'scene-parts',
  resolveId(id){if(id==='/main.js'||id===MAIN||id==='./main.js')return MAIN},
  load(id){if(id!==MAIN)return;const order=JSON.parse(fs.readFileSync(path.join(SRC,'parts.json'),'utf8'));this.addWatchFile(path.join(SRC,'parts.json'));
   const code={};return order.map(p=>{const f=path.join(SRC,p);this.addWatchFile(f);code[p]=fs.readFileSync(f,'utf8');return p}).map(p=>local(p,code)?`if(AREA.site(${JSON.stringify(p)})){\n${code[p]}\n}`:code[p]).join('\nawait LOAD.breathe(.002);\n')},
  handleHotUpdate({file,server}){if(file.startsWith(SRC)){server.ws.send({type:'full-reload'});return[]}}}}
// gzip copies of the models, read by packed() in src/core/preload.js
function packModels(){let out;return{name:'pack-models',apply:'build',configResolved(c){out=path.resolve(c.root,c.build.outDir)},
 closeBundle(){const d=path.join(out,'models');for(const f of fs.readdirSync(d))if(/\.(glb|bin)$/.test(f))fs.writeFileSync(path.join(d,f+'.pack'),zlib.gzipSync(fs.readFileSync(path.join(d,f)),{level:9}))}}}
// Packed pictures (scripts/ktx.mjs). One whose original has changed since is left out: the game then loads the original.
const PUB=path.join(ROOT,'public'),KTX=Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,'ktx/list.json'),'utf8'))).filter(([f,h])=>{const ok=fs.existsSync(path.join(PUB,f))&&crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB,f))).digest('hex').slice(0,12)===h;if(!ok)console.warn('貼圖改過，還沒重新壓縮（node scripts/ktx.mjs）：'+f);return ok}).map(e=>e[0]);
export default {base:'./',define:{KTX_LIST:JSON.stringify(KTX)},plugins:[scene(),packModels()],build:{target:'es2022'},preview:{allowedHosts:[".preview.chatgpt.site"]}}
