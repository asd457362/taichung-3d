import * as THREE from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {N8AOPass} from 'n8ao'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import ZONE from './zones/station.js'
import EAST from './zones/east.js'
import STOPINFO from './src/core/areas.json'
// the room this page is in, when it is one (index.html): {at: what to build, back: underneath another one, still being walked in}. ROOMS: what holds them
const ROOM=(()=>{try{const f=window.frameElement;return f&&f.className==='room'?f:null}catch(e){return null}})(),ROOMS=ROOM&&parent.ROOMS;
// ---------- loading screen ----------
// It stays up until every file has arrived, every material is compiled and a few finished frames have been drawn (LOAD.finish, called at the end of loop.js).
// step() also hands the main thread back for a moment, so the bar really moves while the city is being built.
// breathe() does the same, but only when the page has been busy for a while. A phone says 「網頁無回應」 when a touch waits about five seconds, so no stretch of building may be long:
// vite.config.js puts one between all parts, and loops that take longer than about 0.1 s on a PC call it themselves.
const LOAD={el:document.getElementById('load'),p:0,busy:0,idle:performance.now(),done:false,
 show(p,t){if(!this.el)return;this.p=Math.max(this.p,p);if(ROOMS)ROOMS.progress(ROOM,this.p);this.el.querySelector('#lbar i').style.transform=`scaleX(${this.p})`;if(t)this.el.querySelector('#ltxt').textContent=`${t} ${Math.round(this.p*100)}%`},
 rest:performance.now(),
 send:null,// set in core/geometry.js: finished geometry and pictures go to the graphics card and their copies here are dropped
 halt:false,// set when the page is about to start again (core/area.js): stop building
 // underneath a room somebody walks in: short stretches, one after each picture of that room, longer ones the closer the visitor is to the edge (hurry 0…1); at 1 the visitor stands waiting
 get back(){return!!ROOM&&ROOM.back&&!(ROOM.hurry>=1)},get slice(){return this.back?Math.max(9,Math.min(40,this.gap*.3))+22*(ROOM.hurry||0):40},gap:16/* between two pictures of that room */,
 yield(){if(this.halt)return new Promise(()=>{});if(this.send)this.send();return new Promise(r=>{this.wake.push(()=>{this.rest=performance.now();r()});const go=()=>this.bell.port2.postMessage(0);if(this.back){const t=performance.now();requestAnimationFrame(()=>{this.gap+=(Math.min(200,performance.now()-t)-this.gap)*.1;go()})}else go()})},
 wake:[],bell:new MessageChannel(),// a message instead of a timer: timers wait at least 4 ms each (a second in a tab in the background), and there are hundreds of these pauses
 // sweep: building the city leaves hundreds of MB of used-up objects, which Chrome clears late: just when the graphics card needs its share, and on a phone both come out of the same memory.
 // There is no call for it, but asking for WebAssembly memory (never touched, so it costs nothing) makes Chrome clear up first
 async sweep(n){if(!performance.memory||!window.WebAssembly)return;const held=[];try{for(let i=0;i<n;i++){held.push(new WebAssembly.Memory({initial:16384,maximum:16384}));await this.yield()}}catch(e){}},
 async step(p,t){this.t=t;this.show(p,t);if(p>.45&&SLIM)await this.sweep(1);await this.yield()},
 breathe(d=0){if(performance.now()-this.rest<Math.min(this.slice,this.full&&this.full()?12:40))return;if(d)this.show(this.p+d,this.t);return this.yield()},
 // forEach that breathes, for long lists at the top level of a part; run() does it for a generator (function*), at each of its yields
 async each(L,f){const n=L.length;for(let i=0;i<n;i++){f(L[i],i);if(performance.now()-this.rest>this.slice)await this.breathe()}},
 async run(g){for(;;){const r=g.next();if(r.done)return r.value;if(performance.now()-this.rest>this.slice)await this.breathe()}},
 track(pr){this.busy++;const e=()=>{this.busy--;this.idle=performance.now()};pr.then(e,e);return pr}};
LOAD.bell.port1.onmessage=()=>LOAD.wake.shift()();
THREE.DefaultLoadingManager.onStart=()=>{LOAD.mgr=true};THREE.DefaultLoadingManager.onLoad=()=>{LOAD.mgr=false;LOAD.idle=performance.now()};
LOAD.show(.04,'讀取地圖資料');
const WORLD=await (await fetch('world.json')).json();
await LOAD.step(.1,'鋪設道路');

// the captured mouse: with rooms the outer page holds it
const LOCK={get doc(){return ROOMS?parent.document:document},get on(){return!!this.doc.pointerLockElement},off(){if(this.on)this.doc.exitPointerLock()}};
const $=id=>ROOMS&&(id==='stick'||id==='knob')?ROOMS.$(id):document.getElementById(id);// the joystick belongs to the outer page
const mobile='ontouchstart' in window;
// ---------- quality ----------
// tc3dQ: the visitor's own choice (quality button). tc3dAuto: a step down that loop.js made because this machine was too slow.
// Where storage is blocked (sandboxed previews) window.name carries the same two values across a reload.
const QSTORE={get(k){try{const v=localStorage.getItem(k);if(v)return v}catch(e){}return(window.name.match(new RegExp(k+'=(\\w+)'))||[])[1]||null},
 set(k,v){try{localStorage.setItem(k,v);if(localStorage.getItem(k)===v)return}catch(e){}window.name=window.name.replace(new RegExp(k+'=\\w+;?'),'')+k+'='+v+';'}};
const GPU=(()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return{name:'',clip:false};const x=g.getExtension('WEBGL_debug_renderer_info'),o={name:String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),clip:!!g.getExtension('EXT_clip_control')};g.getExtension('WEBGL_lose_context')?.loseContext();return o}catch(e){return{name:'',clip:false}}})();
// 'high' costs about ten times 'mid' (measured on a GT 1030: 6 fps against 60), so only cards known to be fast start there; anything unknown starts at mid.
function gpuQuality(n){if(/SwiftShader|llvmpipe|Basic Render|Intel.*HD Graphics|GeForce (GT )?[4-9]\d\dM?\b/i.test(n))return'low';
 return/RTX (?![234]050)|Radeon RX (6[6-9]|7[6-9]|90)\d\d|Apple M\d+ (Pro|Max|Ultra)|Arc.* B\d{3}/i.test(n)?'high':'mid'}
const QS=['high','mid','low'];let QN=QSTORE.get('tc3dQ');const QAUTO=!QS.includes(QN);
if(QAUTO){QN=QSTORE.get('tc3dAuto');if(!QS.includes(QN))QN=mobile?((navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||8)<=4?'low':'mid'):gpuQuality(GPU.name)}
// tc3dTry: the quality being loaded on a phone. It is taken away 20 s after loading ends (the first seconds need the most memory) or when the visitor leaves; when it is still there at the start, the last load crashed the page (too little memory): go one step down.
if(/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)&&!(ROOM&&ROOM.back)){const q=QSTORE.get('tc3dTry');if(QS.includes(q)){LOAD.fell=true;QN=QS[Math.min(2,Math.max(QS.indexOf(QN),QS.indexOf(q)+1))];if(!QAUTO)QSTORE.set('tc3dQ',QN);else QSTORE.set('tc3dAuto',QN)}
 const mark=()=>QSTORE.set('tc3dTry',LOAD.safe||document.hidden?'':QN);mark();document.addEventListener('visibilitychange',mark);addEventListener('pagehide',()=>QSTORE.set('tc3dTry',''));LOAD.tried=()=>setTimeout(()=>{LOAD.safe=true;mark()},20000)}
const QP={high:{pr:2,aa:false,log:true,sh:2048,shEvery:.016,cards:true,view:1100,traffic:900,far:3000},mid:{pr:1.25,aa:false,log:false,sh:1024,shEvery:.5,cards:false,view:650,traffic:450,far:1600},low:{pr:1,aa:false,log:false,sh:0,shEvery:0,cards:false,view:420,traffic:300,far:1000}}[QN];
// far precision on high: reversed depth where the browser has it, because the logarithmic buffer writes gl_FragDepth and so turns off early depth rejection
const R=new THREE.WebGLRenderer({antialias:QP.aa,logarithmicDepthBuffer:QP.log&&!GPU.clip,reversedDepthBuffer:QP.log&&GPU.clip,powerPreference:'high-performance'});
let PR=Math.min(devicePixelRatio,QP.pr);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=QP.sh>0;R.shadowMap.type=THREE.PCFShadowMap;/* r187: PCFSoftShadowMap was folded into PCFShadowMap; softness comes from shadow.radius */if(QP.shEvery)R.shadowMap.autoUpdate=false;

document.body.prepend(R.domElement);
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,QP.log?0.3:0.6,QP.far);
const ANISO=R.capabilities.getMaxAnisotropy();
// a canvas that gets letters is marked: core/sharp.js draws what carries them again at the full size of the screen
{const P=CanvasRenderingContext2D.prototype,F=P.fillText;P.fillText=function(...a){this.canvas.letters=true;return F.apply(this,a)}}
// ---------- pictures: kept in one place only ----------
// A picture drawn on a canvas stays in memory twice, on the canvas and on the graphics card: 700 MB of canvases for the whole city, and a phone closes a page that takes too much.
// cvTex(canvas) makes the texture of a finished drawing (one that is drawn again later must use THREE.CanvasTexture): once it is on the card the canvas is emptied.
// A phone (SLIM) also gets large pictures at half the size, and sends them while the city is being built instead of when they are first seen.
const SLIM=/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,TEXQ=[];
if(SLIM)R.debug.checkShaderErrors=false;// asking for each program's log makes the page wait for the graphics card; a PC (tests, development) still checks
// pictures that also exist as the small copy a phone ends up with (x_h, scripts/load_pack.py): a phone fetches those, and does not have to shrink them itself
const HALF=new Set(['tex/ph/asphalt_02_c.webp','tex/ph/white_plaster_02_c.webp','tex/ph/roof_slates_02_c.webp','tex/ph/red_brick_c.webp','tex/ph/large_grey_tiles_c.webp','bake/station_hall_lm.jpg','tex/tc_conc_n.jpg','tex/tc_pave_n.jpg','tex/zone_win.png','tex/zone_tile_n.jpg','tex/zone_mosaic_n.jpg','models/people.webp']),
 halfOf=u=>{const[f,q]=u.split('?');return SLIM&&HALF.has(f)?f.replace(/\.\w+$/,/_lm\./.test(f)?'_h.jpg':'_h.webp')+(q?'?'+q:''):u};
// cvNew(w,h,full) = [canvas, context] for a drawing of w × h. On a phone a large one is made at half the size from the start (unless `full`), with the context scaled to match, so the drawing code stays the same (it must not read the canvas's own width).
const CVMAX=6e4,cvNew=(w,h,full)=>{const c=document.createElement('canvas'),k=c.getContext('2d');if(!SLIM||full||w*h<=CVMAX){c.width=w;c.height=h;return[c,k]}
  c.width=Math.max(1,w>>1);c.height=Math.max(1,h>>1);c.halved=true;k.scale(.5,.5);
  // what the scale of a context does not reach: absolute transforms, blur, raw pixels
  const T=k.setTransform,P=k.putImageData,B=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');k.setTransform=(a,b,c,d,e,f)=>T.call(k,a/2,b/2,c/2,d/2,e/2,f/2);
  k.putImageData=(im,x,y)=>{const o=document.createElement('canvas');o.width=im.width;o.height=im.height;P.call(o.getContext('2d'),im,0,0);k.drawImage(o,x,y)};Object.defineProperty(k,'shadowBlur',{get:()=>B.get.call(k)*2,set:v=>B.set.call(k,v/2)});return[c,k]};
// at exactly half the size plain smoothing already averages each 2 × 2 pixels
const texHalf=(t,max)=>{const c=t.image,w=c.width,h=c.height;if(w*h<=max||c.halved)return;const d=document.createElement('canvas'),k=d.getContext('2d');d.letters=c.letters;d.width=Math.max(1,w>>1);d.height=Math.max(1,h>>1);k.imageSmoothingQuality=w%2||h%2?'high':'low';k.drawImage(c,0,0,d.width,d.height);t.image=d;if(c.getContext)c.width=c.height=0},
 texFree=t=>{t.onUpdate=()=>{t.onUpdate=null;const c=t.source.data;if(t.source.shared||!c||!c.getContext||c.width*c.height<6e4)return;t.source.gone=true;c.width=c.height=0}},
 cvTex=c=>{const t=new THREE.CanvasTexture(c);texFree(t);if(SLIM)TEXQ.push(t);return t},
 texSend=()=>{let px=LOAD.back?1.2e6:6e6;while(TEXQ.length&&px>0){const t=TEXQ.shift();if(!t.image||!t.image.width||t.source.shared)continue;texHalf(t,CVMAX);px-=t.image.width*t.image.height;R.initTexture(t)}};
{const P=THREE.Texture.prototype,copy=P.copy;P.copy=function(s){if(s.source.gone)console.warn('copy of a texture whose canvas is gone');s.source.shared=true;return copy.call(this,s)};
 if(SLIM){const L=THREE.TextureLoader.prototype,load=L.load;L.load=function(u,ok,...a){const h=halfOf(u);return load.call(this,h,t=>{if(h===u&&!u.startsWith('sky/')){texHalf(t,/_(n|r|h|nor\w*|rough|arm)(_s)?\.\w+$/.test(u)?3e5:1.1e6);texFree(t);if(t.image.getContext)TEXQ.push(t)}if(ok)ok(t)},...a)}}}
// Pictures that scripts/ktx.mjs has packed (KTXF: vite.config.js lists the ones whose original has not changed since) stay packed on the graphics card and take a quarter of the room there.
// Every TextureLoader does this by itself, so the parts keep asking for the original file. A phone leaves out the largest size, as texHalf does. When it fails the original is loaded.
const KTXF=new Set(KTX_LIST),ktxOf=u=>KTXF.has(u)?'ktx/'+u.replace(/\.\w+$/,'.ktx2'):u;
// have: the files core/preload.js has fetched or is about to fetch (address → promise). Asking the browser for each once more cost 20 ms a time, a second in all. done: unpacked pictures; a second part that wants one gets the same (one copy on the card)
const KTX={k:null,have:new Map(),done:new Map(),
 get(f){const u=ktxOf(f),d=this.done.get(u),max=!SLIM||/_h\.\w+$/.test(f)?1/0:/_(n|r)(_s)?\.\w+$/.test(f)?3e5:1.1e6;if(d)return d;if(!this.k){this.k=new KTX2Loader().setTranscoderPath('basis/').setWorkerLimit(SLIM?2:3);this.k.detectSupport(R)}
  const p=(this.have.get(u)||Promise.resolve()).then(b=>b||fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()})).then(b=>new Promise((ok,no)=>this.k.parse(b,ok,no)))
   .then(c=>{const m=c.mipmaps;if(m.length>1&&m[0].width*m[0].height>max)m.shift();c.image={width:m[0].width,height:m[0].height};return c});this.have.delete(u);this.done.set(u,p);return LOAD.track(p)},
 rest(){this.have.clear();this.done.clear();if(this.k){this.k.dispose();this.k=null}}};// the unpackers keep memory of their own: LOAD.finish sends them away
{const L=THREE.TextureLoader.prototype,load=L.load;L.load=function(u,ok,pr,no){const f=halfOf(u);if(!KTXF.has(f))return load.call(this,u,ok,pr,no);const t=new THREE.CompressedTexture([],1,1);
  KTX.get(f).then(c=>{const m=t.mipmaps=c.mipmaps;t.source=c.source;t.format=c.format;t.type=c.type;t.minFilter=m.length>1?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
   // once on the card the copy here goes, so it can't be sent twice or cloned
   t.onUpdate=()=>{t.onUpdate=null;t.mipmaps=[];t.source.gone=true;Object.defineProperty(t,'needsUpdate',{set(){}})};if(ok)ok(t)},
   e=>{console.warn(e);KTXF.delete(f);load.call(this,u,q=>{t.isCompressedTexture=false;t.image=q.image;t.generateMipmaps=t.flipY=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;if(ok)ok(t)},pr,no)});return t}}

