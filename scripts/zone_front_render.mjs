// Photographs the 24 street fronts of src/gen/shopfront_models.js for the distance: public/tex/zone_front.webp (8 x 3 cells of 4 x 3.6 m) and zone_front_e.webp (what glows after dark).
// Run after changing a model: node scripts/zone_front_render.mjs   (needs playwright, CHROMIUM=path if it has no browser of its own, and esbuild, which comes with vite)
import {createRequire} from 'module';import {readFileSync,writeFileSync} from 'fs';import {fileURLToPath} from 'url';import path from 'path';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),req=createRequire(path.join(root,'x.js')),{chromium}=req('playwright'),esbuild=req('esbuild');
const rng=readFileSync(path.join(root,'src/kit/trees.js'),'utf8').match(/^const TS_rng=.*$/m)[0],models=readFileSync(path.join(root,'src/gen/shopfront_models.js'),'utf8');
const src=`import * as THREE from 'three';
${rng}
${models}
const CW=512,CH=512,SS=2,R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(CW*SS,CH*SS,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(),sun=new THREE.DirectionalLight(0xfff4e6,1.5);S.background=new THREE.Color(0x3a3c3e);S.add(new THREE.HemisphereLight(0xffffff,0xb8b2a8,2.1));
sun.position.set(-1.5,7,7);sun.target.position.set(2,1.2,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20});sun.shadow.normalBias=.02;S.add(sun,sun.target);
// lens shifted so that the wall plane fills the cell exactly: eye 1.7 m high, 9 m away
{const n=1,k=n/9,x=2,y=1.7;cam.position.set(x,y,9);cam.updateMatrixWorld();cam.projectionMatrix.makePerspective(-x*k,(4-x)*k,(3.6-y)*k,-y*k,n,30,R.coordinateSystem);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
const tiles=\`if(vFx.y>.5){vec2 c=vSM.xy/vec2(.21,.07);c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c),w=fwidth(c)+1e-4,j=smoothstep(vec2(0.),w+vec2(.035,.1),f)*smoothstep(vec2(0.),w+vec2(.035,.1),1.-f);diffuseColor.rgb*=.82+.18*j.x*j.y;}\`;
const G={value:0},mk=o=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,...o});m.onBeforeCompile=s=>{s.uniforms.G=G;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\\nattribute vec2 aFx;varying vec2 vFx;varying vec3 vSM;').replace('#include <project_vertex>','#include <project_vertex>\\nvFx=aFx;vSM=position;if(abs(aFx.y-.3)<.1&&normal.z<.9)vColor.rgb*=.84;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\\nvarying vec2 vFx;varying vec3 vSM;uniform float G;').replace('#include <color_fragment>','#include <color_fragment>\\n'+tiles).replace('#include <opaque_fragment>','if(G>.5)outgoingLight=diffuseColor.rgb*vFx.x*1.15;else outgoingLight+=diffuseColor.rgb*vFx.x*.45;\\n#include <opaque_fragment>')};return m};
const solid=mk({}),glass=mk({transparent:true,opacity:.16,color:0xaec4cc,depthWrite:false});
window.shot=(glow,W,H)=>{G.value=glow;S.background.set(glow?0:0x3a3c3e);glass.opacity=glow?.0:.16;const c=document.createElement('canvas');c.width=W*8;c.height=H*3;const x=c.getContext('2d');x.imageSmoothingQuality='high';
 SFM.forEach((m,i)=>{const o=new THREE.Mesh(m.o,solid);o.castShadow=o.receiveShadow=true;S.add(o);const g=m.g&&new THREE.Mesh(m.g,glass);if(g)S.add(g);R.render(S,cam);x.drawImage(R.domElement,i%8*W,Math.floor(i/8)*H,W,H);S.remove(o);if(g)S.remove(g)});return c.toDataURL('image/webp',.86)};window.ready=1;`;
const js=(await esbuild.build({stdin:{contents:src,resolveDir:root},bundle:true,write:false,format:'iife'})).outputFiles[0].text;
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
await p.setContent('<body>');await p.addScriptTag({content:js});await p.waitForFunction(()=>window.ready);
for(const[f,a]of[['zone_front',[0,512,512]],['zone_front_e',[1,256,256]]]){const d=Buffer.from((await p.evaluate(a=>shot(...a),a)).split(',')[1],'base64');writeFileSync(path.join(root,'public/tex',f+'.webp'),d);console.log(f,d.length)}
await b.close();
