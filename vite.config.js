// The scene is authored as ordered plain-JS fragments in src/ (see src/parts.json and docs/ARCHITECTURE.md).
// They share one module scope, so this plugin concatenates them into the virtual module /main.js that index.html loads.
// Between two parts the page gets a moment to answer touches (LOAD.breathe, core/setup.js).
import fs from 'fs'
import path from 'path'
const ROOT=path.dirname(new URL(import.meta.url).pathname),SRC=path.join(ROOT,'src'),MAIN=path.join(ROOT,'main.js')
function scene(){
 return {name:'scene-parts',
  resolveId(id){if(id==='/main.js'||id===MAIN||id==='./main.js')return MAIN},
  load(id){if(id!==MAIN)return;const order=JSON.parse(fs.readFileSync(path.join(SRC,'parts.json'),'utf8'));this.addWatchFile(path.join(SRC,'parts.json'));
   return order.map(p=>{const f=path.join(SRC,p);this.addWatchFile(f);return fs.readFileSync(f,'utf8')}).join('\nawait LOAD.breathe(.002);\n')},
  handleHotUpdate({file,server}){if(file.startsWith(SRC)){server.ws.send({type:'full-reload'});return[]}}}}
export default {base:'./',plugins:[scene()],build:{target:'es2022'},preview:{allowedHosts:[".preview.chatgpt.site"]}}
