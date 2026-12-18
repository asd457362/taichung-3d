import * as THREE from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {N8AOPass} from 'n8ao'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import ZONE from './zones/station.js'
import EAST from './zones/east.js'
import SHOPS from './zones/shops.js'
const WORLD=await (await fetch('world.json')).json();

const $=id=>document.getElementById(id);
const mobile='ontouchstart' in window;
let QN;try{QN=localStorage.getItem('tc3dQ')}catch(e){}if(!['high','mid','low'].includes(QN))QN=mobile?((navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||8)<=4?'low':'mid'):'high';// first visit: phones get mid, low-memory phones low
const QP={high:{pr:2,aa:true,log:true,sh:2048,shEvery:0,cards:true,view:1100,traffic:900,far:3000},mid:{pr:1.25,aa:false,log:false,sh:1024,shEvery:.5,cards:false,view:650,traffic:450,far:1600},low:{pr:1,aa:false,log:false,sh:0,shEvery:0,cards:false,view:420,traffic:300,far:1000}}[QN];
const R=new THREE.WebGLRenderer({antialias:QP.aa,logarithmicDepthBuffer:QP.log,powerPreference:'high-performance'});
let PR=Math.min(devicePixelRatio,QP.pr);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=QP.sh>0;R.shadowMap.type=THREE.PCFShadowMap;/* r187: PCFSoftShadowMap was folded into PCFShadowMap; softness comes from shadow.radius */if(QP.shEvery)R.shadowMap.autoUpdate=false;

document.body.prepend(R.domElement);$('load').remove();
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,QP.log?0.3:0.6,QP.far);
const ANISO=R.capabilities.getMaxAnisotropy();

