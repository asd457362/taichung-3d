import * as THREE from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {N8AOPass} from 'n8ao'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import ZONE from './zones/station.js'
import EAST from './zones/east.js'
import SHOPS from './zones/shops.js'
// ---------- loading screen ----------
// It stays up until every file has arrived, every material is compiled and a few finished frames have been drawn (LOAD.finish, called at the end of loop.js).
// step() also hands the main thread back for a moment, so the bar really moves while the city is being built.
// breathe() does the same, but only when the page has been busy for a while. A phone says 「網頁無回應」 when a touch waits about five seconds, so no stretch of building may be long:
// vite.config.js puts one between all parts, and loops that take longer than about 0.1 s on a PC call it themselves.
const LOAD={el:document.getElementById('load'),p:0,busy:0,idle:performance.now(),done:false,
 show(p,t){if(!this.el)return;this.p=Math.max(this.p,p);this.el.querySelector('#lbar i').style.transform=`scaleX(${this.p})`;if(t)this.el.querySelector('#ltxt').textContent=`${t} ${Math.round(this.p*100)}%`},
 rest:performance.now(),
 yield(){return new Promise(r=>{const go=()=>{this.rest=performance.now();r()};if(!document.hidden)return setTimeout(go,0);const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();go()};c.port2.postMessage(0)})},// timers of a tab in the background run once a second
 async step(p,t){this.t=t;this.show(p,t);await this.yield()},
 breathe(d=0){if(performance.now()-this.rest<40)return;if(d)this.show(this.p+d,this.t);return this.yield()},
 // forEach that breathes, for long lists at the top level of a part; run() does it for a generator (function*), at each of its yields
 async each(L,f){const n=L.length;for(let i=0;i<n;i++){f(L[i],i);if(performance.now()-this.rest>40)await this.breathe()}},
 async run(g){for(;;){const r=g.next();if(r.done)return r.value;if(performance.now()-this.rest>40)await this.breathe()}},
 track(pr){this.busy++;const e=()=>{this.busy--;this.idle=performance.now()};pr.then(e,e);return pr}};
THREE.DefaultLoadingManager.onStart=()=>{LOAD.mgr=true};THREE.DefaultLoadingManager.onLoad=()=>{LOAD.mgr=false;LOAD.idle=performance.now()};
LOAD.show(.04,'讀取地圖資料');
const WORLD=await (await fetch('world.json')).json();
await LOAD.step(.1,'鋪設道路');

const $=id=>document.getElementById(id);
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
const QP={high:{pr:2,aa:false,log:true,sh:2048,shEvery:.016,cards:true,view:1100,traffic:900,far:3000},mid:{pr:1.25,aa:false,log:false,sh:1024,shEvery:.5,cards:false,view:650,traffic:450,far:1600},low:{pr:1,aa:false,log:false,sh:0,shEvery:0,cards:false,view:420,traffic:300,far:1000}}[QN];
// far precision on high: reversed depth where the browser has it, because the logarithmic buffer writes gl_FragDepth and so turns off early depth rejection
const R=new THREE.WebGLRenderer({antialias:QP.aa,logarithmicDepthBuffer:QP.log&&!GPU.clip,reversedDepthBuffer:QP.log&&GPU.clip,powerPreference:'high-performance'});
let PR=Math.min(devicePixelRatio,QP.pr);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=QP.sh>0;R.shadowMap.type=THREE.PCFShadowMap;/* r187: PCFSoftShadowMap was folded into PCFShadowMap; softness comes from shadow.radius */if(QP.shEvery)R.shadowMap.autoUpdate=false;

document.body.prepend(R.domElement);
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,QP.log?0.3:0.6,QP.far);
const ANISO=R.capabilities.getMaxAnisotropy();

