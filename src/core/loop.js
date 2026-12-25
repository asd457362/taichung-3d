await LOAD.step(.82,'整理場景');
// ---------- loop ----------
CLERKS.forEach(([x,z,h,y])=>{const c=makeHuman(pick([0x0a7d3e,0xffffff,0x1d4f9c,0xc62828,0xf2c230]),0x222222);c.g.position.set(x,y||0,z);c.g.rotation.y=h;S.add(c.g)});
// ---- static merge: non-moving meshes are baked into a few big meshes so the GPU gets far fewer draw calls
// plain (untextured, opaque): one mesh per look per 600 m cell. Colour is baked into vertex colours, so boxes that differ only in colour share one draw.
//   Materials that are edited later by reference (night glow, async texture swaps) keep their own colour and identity.
// textured / see-through: meshes that share the very same material are merged per 120 m cell (uv kept), so night-mode edits on that material still apply.
//   glTF models (named nodes), LODs, hidden meshes and meshes with custom render hooks stay as they are.
const TSM=[];// merged small textured / glass cells: drawn only near the camera, like SMALL
await(async()=>{const keep=new Set([PL.g,PV.car.g,PV.scooter.g,skyDome,glowPts,...trains.map(t=>t.g)]),tileSet=new Set(TILES.map(t=>t.m)),buckets=new Map(),drop=[],hx=c=>c&&c.getHex?c.getHex():'',
  live=new Set([underM,metalM,...TXTM,...Object.values(MAT)]),baseHook=THREE.Object3D.prototype.onBeforeRender,
  sig=(m,col)=>[m.type,col?hx(m.color):'',hx(m.emissive),m.emissiveIntensity,m.side,m.flatShading,m.roughness,m.metalness,m.shininess,hx(m.specular),m.wireframe,m.opacity,m.envMapIntensity,m.fog].join(','),LIT=new THREE.Color(),TC=120;
 S.updateMatrixWorld(true);
 const all=[];S.traverse(o=>{all.push(o)});await LOAD.each(all,o=>{if(!o.isMesh||o.isInstancedMesh||tileSet.has(o)||o.isSkinnedMesh)return;let named=false;for(let q=o;q;q=q.parent){if(keep.has(q)||q.userData.dynamic||q.isLOD)return;if(q!==S&&q.name)named=true}
  const m=o.material,G0=o.geometry;if(Array.isArray(m)||m.isShaderMaterial||!G0.attributes.normal||G0.morphAttributes.position)return;
  const tex=!!(m.map||m.transparent||m.alphaTest);
  if(m.clippingPlanes)return;// a merged copy would lose the cut-out
  if(tex&&(named||!o.visible||o.onBeforeRender!==baseHook||o.renderOrder||m.clippingPlanes||m.lightMap||m.aoMap||m.alphaMap||m.displacementMap||G0.attributes.position.count>4000||(m.map&&!G0.attributes.uv)))return;
  const bake=!tex&&!live.has(m),want=['position','normal',...(tex&&G0.attributes.uv?['uv']:[]),...(m.vertexColors||bake?['color']:[])];
  const g=G0.clone();for(const a of Object.keys(g.attributes))if(!want.includes(a))g.deleteAttribute(a);g.morphAttributes={};
  const n=g.attributes.position.count;if((m.vertexColors||bake)&&!g.attributes.color)g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));
  if(bake){LIT.copy(m.color);const ca=g.attributes.color;for(let i=0;i<n;i++)ca.setXYZ(i,ca.getX(i)*LIT.r,ca.getY(i)*LIT.g,ca.getZ(i)*LIT.b)}
  g.applyMatrix4(o.matrixWorld);g.computeBoundingSphere();const c=g.boundingSphere.center,cs=tex?TC:GT;
  const k=(tex?'t'+m.uuid:bake?'b'+sig(m,false)+m.vertexColors:'p'+sig(m,true)+m.vertexColors)+'|'+Math.floor(c.x/cs)+','+Math.floor(c.z/cs)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+want.join();
  let b=buckets.get(k);if(!b)buckets.set(k,b={m,bake,tex,want,list:[],cast:o.castShadow,recv:o.receiveShadow});b.list.push(g);drop.push(o)});
 drop.forEach(o=>o.parent.remove(o));
 // indexed merge (no un-indexing): keeps memory close to the originals
 await LOAD.each([...buckets.values()],b=>{let nv=0,ni=0;for(const g of b.list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const geo=new THREE.BufferGeometry(),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  for(const a of b.want){const w=b.list[0].attributes[a].itemSize,A=new Float32Array(nv*w);let o=0;b.list.forEach(g=>{A.set(g.attributes[a].array,o*w);o+=g.attributes.position.count});geo.setAttribute(a,a==='normal'?pack8(A,Int8Array,127):a==='color'&&w===3?pack8(A,Uint8Array,255):new THREE.BufferAttribute(A,w))}// normals and colours in 4 bytes each instead of 12
  {let o=0,j=0;for(const g of b.list){const c=g.attributes.position.count;if(g.index){const src=g.index.array;for(let i=0;i<src.length;i++)I[j++]=src[i]+o}else for(let i=0;i<c;i++)I[j++]=i+o;o+=c}}
  geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();let mat=b.m;if(b.bake){mat=b.m.clone();mat.color.setRGB(1,1,1);mat.vertexColors=true}
  const mm=new THREE.Mesh(geo,mat);mm.castShadow=b.cast;mm.receiveShadow=b.recv;S.add(mm);const t={m:mm,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius};(b.tex?TSM:TILES).push(t);gpuWait(geo,1);for(const g of b.list){for(const k in g.attributes)abFree(g.attributes[k].array);if(g.index)abFree(g.index.array)}b.list.length=0});
 window.__merged=[drop.length,buckets.size]})();// a function of its own: what a bare block with an await in it holds (here every mesh before merging, 100 MB) is never let go
const SMALL=[];function buildSmall(){S.updateMatrixWorld(true);const skip=new Set([...TILES,...TSM].map(t=>t.m));skip.add(skyDome);/* it follows the camera, and is only shown when there is no photographed sky */const keep=[PL.g,PV.car.g,PV.scooter.g,...trains.map(t=>t.g)];S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o))return;for(let p=o;p;p=p.parent)if(keep.includes(p))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sp=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(sp.radius>45)return;SMALL.push({o,c:sp.center,r:sp.radius,sign:o.geometry.type==='PlaneGeometry'&&!!o.material.map})})}
// static instanced sets (trees, poles, stones, parked scooters…): only instances near the camera are drawn, re-picked with the window update below.
// Anything that rewrites its own instances later (signals, traffic, NPCs, windows) is left alone; if another writer is detected the set is handed back whole.
const SIM=[];function buildSIM(){const ex=new Set([...WIN.map(w=>w.m),...SIGL]),keep=[PL.g,PV.car.g,PV.scooter.g,...trains.map(t=>t.g)];
 S.traverse(o=>{if(!o.isInstancedMesh||o.count<24||o.instanceMatrix.usage!==THREE.StaticDrawUsage||ex.has(o))return;for(let q=o;q;q=q.parent)if(keep.includes(q)||q.userData.dynamic)return;
  const n=o.count,M=o.instanceMatrix.array.slice(0,n*16),Cc=o.instanceColor?o.instanceColor.array.slice(0,n*3):null,P=new Float32Array(n*2),e=o.matrixWorld.elements;
  for(let i=0;i<n;i++){const x=M[i*16+12],y=M[i*16+13],z=M[i*16+14];P[i*2]=e[0]*x+e[4]*y+e[8]*z+e[12];P[i*2+1]=e[2]*x+e[6]*y+e[10]*z+e[14]}
  o.computeBoundingSphere();o.computeBoundingBox();// from all instances: three computes these lazily, and a sphere taken while few instances are kept would cull the set for good
  SIM.push({o,n,M,Cc,P,ver:-1})})}
function cullOne(s,fx,fz,D){const o=s.o;if(s.dead)return;
 if(s.ver>=0&&o.instanceMatrix.version!==s.ver){s.dead=true;o.instanceMatrix.array.set(s.M);if(s.Cc)o.instanceColor.array.set(s.Cc);o.count=s.n;sendRows(o,s.n);return}
 const A=o.instanceMatrix.array,C=s.Cc&&o.instanceColor.array,{M,P,Cc}=s;let k=0;
 for(let i=0;i<s.n;i++)if(Math.abs(P[i*2]-fx)<D&&Math.abs(P[i*2+1]-fz)<D){for(let a=k*16,b=i*16,e=b+16;b<e;)A[a++]=M[b++];if(C)for(let a=0;a<3;a++)C[k*3+a]=Cc[i*3+a];k++}
 o.count=k;sendRows(o,k);s.ver=o.instanceMatrix.version}
// Which instances are near enough to draw is picked again every 25 m. On a train that is once a second and all sets together take 30-50 ms, which showed as a
// jerk: so the sets are worked through a few per frame. After a jump (tour, teleport, first frame) everything is done at once.
const sendRows=(m,n)=>{for(const[a,k]of[[m.instanceMatrix,16],[m.instanceColor,3]])if(a){a.clearUpdateRanges();if(n)a.addUpdateRange(0,n*k);a.needsUpdate=true}};// only the rows in use go to the card
const pickWin=(w,fx,fz,view)=>{let n=0;const r1=Math.min(w.r1===1e9?view*(QN==='low'?.6:.7):view,w.r1);const hit=[];for(const L of w.more?[w.list,...w.more.values()]:[w.list])if(L.a){const{n:N,k,a}=L;for(let i=0;i<N*k;i+=k){const d=Math.max(Math.abs(a[i]-fx),Math.abs(a[i+1]-fz));if(d<r1&&d>=w.r0)hit.push(a.subarray(i,i+k))}}else for(const it of L){const d=Math.max(Math.abs(it[0]-fx),Math.abs(it[1]-fz));if(d<r1&&d>=w.r0)hit.push(it)}n=hit.length;if(n>w.m.instanceMatrix.count)winGrow(w.m,Math.ceil(n*1.25));for(let i=0;i<n;i++)w.set(hit[i],i,w.m);w.m.count=n;w.m.boundingSphere=null;/* three keeps the first sphere; the set has moved, so let it recompute */sendRows(w.m,n)};
const REPICK={x:1e9,z:1e9,q:[],start(x,z,view){Object.assign(this,{x,z,view});this.q=[...WIN,...SIM]},run(ms){const T=performance.now(),{x,z,view,q}=this;while(q.length){const s=q.pop();s.o?cullOne(s,x,z,view*(QN==='low'?.6:.7)):pickWin(s,x,z,view);if(performance.now()-T>ms)return}}};
// ---- high quality adjusts itself to the machine, without a reload (measured on a GT 1030: shadows every frame 7-13 ms, AO and bloom 5-10 ms).
// tier 0: everything · 1: shadows redrawn now and then, as on mid · 2: no AO/bloom, edge smoothing instead · 3: mid view distances and a little less resolution
// The tier that holds is remembered, so the next visit starts there. It only goes up again after a long smooth stretch, one try per visit.
const TIER={n:0,up:0,lock:false,set(n,save=true){n=Math.max(0,Math.min(3,n));this.n=n;QP.shEvery=n?.4:.016;const o=n>1&&!!FXAA;if(FXAA)FXAA.on=o;QP.view=n>2?700:1100;QP.traffic=n>2?450:900;winV=0;shT=-1e9;
  PR=Math.min(devicePixelRatio,n>2?.85:n>1?1:n?1.25:QP.pr);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR);if(save)QSTORE.set('tc3dTier',String(n))}};
let last=performance.now(),t0=last;let shX=0,shZ=0,winT=-1e9,winX=1e9,winZ=1e9,winV=0,shT=0,fpsN=0,fpsT=0,slowN=0,slowF=0,slowT=0;setOrbitCam();
if(QN==='high'){const v=QSTORE.get('tc3dTier');TIER.lock=/!$/.test(v||'');/* '0!' in storage holds a tier: used by the tests */TIER.set(v?parseInt(v):gpuQuality(GPU.name)==='high'?0:2,false)}
// districts built later (core/chunks.js) can bring more items than the buffers were made for
function winGrow(m,n){m.dispose();m.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16);if(m.instanceColor)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3)}
function loop(now){const real=Math.min(1,(now-last)/1000),dt=Math.min(.1,real);last=now;
 if(MENU.open&&LOAD.done){t0+=real*1000;requestAnimationFrame(loop);return}// nothing is drawn behind the menu
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.d),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.position.lerpVectors(tween.fp,tween.tp,e);cam.quaternion.copy(tween.fq).slerp(tween.tq,e);if(k>=1)tween=null}
 else if(mode==='fly')setOrbitCam();
 moveTrains(window.__ft??(now-t0)/1000);if(mode==='walk')walk(dt);else if(!LFM||mode!=='walk')liftDraw();
 moveTraffic(dt);updateSignals(performance.now()/1000);trainHUD();sitHUD();moveNPC(dt);if(mode==='walk')drawMini();else{PL.g.visible=PV.car.g.visible=PV.scooter.g.visible=false}
 const fx=mode==='fly'?orbit.tx:cam.position.x,fz=mode==='fly'?orbit.tz:cam.position.z;
 // mid quality redraws shadows only now and then: the shadow box moves in 8 m steps, so between redraws shadows stay put instead of sliding
 const st=TRD.tr&&QN==='mid'?40:8,sx=QP.shEvery?Math.round(fx/st)*st:fx,sz=QP.shEvery?Math.round(fz/st)*st:fz;/* on a train 8 m would mean three redraws a second */sun.target.position.set(sx,0,sz);{const sr=mode==='fly'?180:QN==='high'?55:80,sc=sun.shadow.camera;if(sc.right!==sr){sc.left=sc.bottom=-sr;sc.right=sc.top=sr;sc.updateProjectionMatrix()}}skyDome.position.copy(cam.position);S.fog.density=FOGD*(mode==='fly'?.55:1);sun.position.set(sx+SUN.x,SUN.y,sz+SUN.z);
 if(CHUNKS.step&&SMALL.length)CHUNKS.step(cam.position.x,cam.position.z,cam.position.y);
 if(now-winT>700){winT=now;const view=mode==='fly'?Math.max(QP.view,orbit.r*(QN==='high'?1.4:1.05)):QP.view;
  if(Math.hypot(fx-winX,fz-winZ)>25||Math.abs(view-winV)>60){winX=fx;winZ=fz;winV=view;if(!SIM.built){SIM.built=1;buildSIM()}const far=Math.hypot(fx-REPICK.x,fz-REPICK.z)>120||!LOAD.done||mode!=='walk';REPICK.start(fx,fz,view);if(far&&!LOAD.hold)REPICK.run(1e9)}
  if(!SMALL.length)buildSmall();{const base=QN==='high'?320:QN==='mid'?170:110,sb=QN==='high'?140:QN==='mid'?100:70;SMALL.forEach(s=>{const d=cam.position.distanceTo(s.c);s.o.visible=s.sign?d<sb+s.r*6:d<base+s.r*35});TSM.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<base*1.6})}// signs are unreadable beyond ~100 m
  TILES.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<view+150});trafficWindow(fx,fz,Math.min(view,QP.traffic))}
 if(REPICK.q.length)REPICK.run(2);
 if(QP.shEvery&&(now-shT>QP.shEvery*2500||sx!==shX||sz!==shZ)){shT=now;shX=sx;shZ=sz;R.shadowMap.needsUpdate=true}
 // quality was picked for the visitor and it is still too slow soon after loading: go one step down and reload (a choice made with the button is never overridden)
 if(LOAD.done&&QAUTO&&QN==='mid'&&now-t0>6000&&now-t0<90000){slowF++;slowT+=real;if(slowT>2.5){slowN=slowF/slowT<20?slowN+1:0;slowF=slowT=0;if(slowN>=4){QSTORE.set('tc3dAuto','low');slowN=-1e9;MENU.keep();location.reload()}}}
 if(LOAD.done&&!document.hidden){fpsN++;fpsT+=real}if(TIER.lock)fpsT=0;if(QN==='high'&&fpsT>2){const fps=fpsN/fpsT;fpsN=0;fpsT=0;if(fps<48&&TIER.n<3){TIER.set(TIER.n+1);TIER.ok=0}else if(fps<26&&PR>.7){PR=.7;R.setPixelRatio(PR)}else if(fps>57&&TIER.n&&!TIER.up&&(TIER.ok=(TIER.ok||0)+1)>30){TIER.up=1;TIER.set(TIER.n-1)}}
 else if(fpsT>2.5){const fps=fpsN/fpsT;fpsN=0;fpsT=0;
  // still slow at the lowest resolution: shorten the view distance, then drop shadows (no reload needed)
  if(fps<26&&PR<=.75){if(QP.view>360){QP.view=Math.round(QP.view*.75);QP.traffic=Math.min(QP.traffic,QP.view);winV=0}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false;S.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}}
  if(FXAA)FXAA.on=FXAA.on?fps>38:fps>57;// smoothing only when there is time for it
  if(fps<28&&PR>.75){PR=Math.max(.75,PR-.2);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}else if(fps>55&&PR<Math.min(devicePixelRatio,QP.pr)){PR=Math.min(Math.min(devicePixelRatio,QP.pr),PR+.1);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}}
 cullLabels(now);cullProps();
 if(LOAD.hold)return;/* LOAD.warm wants everything placed but not drawn */gpuFlush(3);if(COMP&&TIER.n<2)COMP.render();else{R.render(S,cam);if(FXAA&&FXAA.on)FXAA.run()}requestAnimationFrame(loop)}// started by LOAD.finish below
// #fps in the address: frame counter, for checking a real machine (fps · longest frame in ms · resolution · smoothing)
if(location.hash==='#fps'){const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9;background:#000c;color:#7f7;font:16px monospace;padding:4px 8px';document.body.append(d);let n=0,t=performance.now(),l=t,mx=0;const f=a=>{n++;mx=Math.max(mx,a-l);l=a;if(a-t>1000){d.textContent=`${(n*1000/(a-t)).toFixed(0)} fps · ${mx.toFixed(0)} ms · ${QN}${QN==='high'?TIER.n:''} ×${PR.toFixed(2)}${FXAA&&FXAA.on?' AA':''}`;n=0;t=a;mx=0}requestAnimationFrame(f)};requestAnimationFrame(f)}

// test hook used by test.mjs
const TESTHOOK={SIT:{SIT,SITP,down:sitDown,up:sitUp,hud:sitHUD,seats:TRIN.seats,cam},TRAINS:{list:trains,TRD,TPF,TDW,CARL_,carP,carL,trDoors,keys,trainWalk,moveTrains,trainHUD,walk,useDoor,wait(n,k=20){const p=TPF.list.find(q=>q.id===n);p.tr.t=(p.st.t-k+p.tr.T)%p.tr.T},btn:()=>trBtn},R,S,CHUNKS,TIER,WALK,COL,OCOL,LIFTS,STAIRS,get NPCPOS(){const m=new THREE.Matrix4(),v=new THREE.Vector3();torsoIM.getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.y,v.z]},get CAR(){const f=FLEET.find(f=>f.act.length);const m=new THREE.Matrix4(),v=new THREE.Vector3();f.meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.z]},get SCO(){const m=SCF.act.find(m=>m.cv>3)||SCF.act[0];movePos(m);return[V.x,V.z,Math.atan2(Q.y,Q.w)*2]},get SIGH(){return SIGH},get STREET(){return{JN,RD,LAMPS,SIGJ,SIGH,SIGP,DRV,MEDTREE,SHRUB,TACT,GRATE,FENCEP,ZEBRA,MAJOR,kitArea,inHand,inTraffic,roadsAt,onGap}},tour:i=>{setMode('tour');go(i)},walk:i=>{setMode('walk');walkAt(POIS[i].walk)},night:setNight,setMode,cam,view:(p,l)=>{setMode('shot');tween=null;cam.position.set(...p);cam.lookAt(...l)},get POIS(){return POIS},get TRF2(){return TRF2&&{hole:TRF2.hole,w:[TRF2.toW(TRF2.hole[0]-3,(TRF2.hole[2]+TRF2.hole[3])/2),TRF2.toW(TRF2.hole[1],(TRF2.hole[2]+TRF2.hole[3])/2)]}},yaw:v=>{yaw=v},look:v=>{yaw=v},walkTo:(x,y,z,yw)=>{setMode('walk');walkAt([x,y,z,yw])},get DRIVE(){return{get ride(){return ride},DV,PV,HERO,setRide,others,solidPush,offRoad,outline,nearLane,kerbSpot,drive,keys,EDGE,RD,DRV}},get POS(){return[pos.x,pos.y,pos.z]},get TR(){return trains.map(t=>({vis:t.g.visible,T:+t.T.toFixed(0),head:[t.g.children[0].position.x,t.g.children[0].position.z].map(v=>+v.toFixed(1)),tail:[t.g.children[7].position.x,t.g.children[7].position.z].map(v=>+v.toFixed(1))}))},sim:(n,dt=1/30)=>{keys.KeyW=true;const tr=[];for(let i=0;i<n;i++){walk(dt);if(i%15===14)tr.push([pos.x,pos.y,pos.z].map(v=>+v.toFixed(1)))}keys.KeyW=false;return tr}}
// ---- end of loading: wait for the last file, compile every material, draw real frames under the cover, then lift it
// every static mesh gives up its CPU copy once it is on the GPU; the spheres and boxes three would work out later from the numbers are taken first
const gpuAll=async()=>{for(const l of[ZCAGE,ZHOOD,ZFR,ACU,WTANK]){const p=packRows(l);let u=0;for(const w of WIN)if(w.list===l){w.list=p;u=1}if(u)l.length=0}
 const seen=new Set(GPUQ),all=[];S.traverse(o=>{all.push(o)});await LOAD.each(all,o=>{const g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||!g||seen.has(g))return;seen.add(g);const A=[...Object.values(g.attributes),g.index].filter(Boolean);if(Object.keys(g.morphAttributes).length||A.some(a=>a.isInstancedBufferAttribute||!a.onUpload||!a.array||a.usage!==THREE.StaticDrawUsage))return;/* per-instance numbers may be rewritten (signals, station chairs) */
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();gpuWait(g)});while(GPUQ.length||TEXQ.length)await LOAD.yield()};
// first use of a mesh compiles its program and uploads its textures: done for all of them in one frame it blocks a phone for so long that the browser offers to close the page.
// So the programs are requested in small lots, and then the first view is drawn in small lots (the rest is on an empty layer), shadows included. The target only has to match the real one in kind, not in size
LOAD.warm=async()=>{const rt=COMP&&TIER.n<2?new THREE.WebGLRenderTarget(64,64,{type:THREE.HalfFloatType}):null,nap=ms=>new Promise(r=>setTimeout(r,ms)),drawn=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite,wait=[],
  lots=async(L,f)=>{for(let i=0,n=8;i<L.length;){const t=performance.now();R.setRenderTarget(rt);try{f(L.slice(i,i+n))}finally{R.setRenderTarget(null)}i+=n;const d=performance.now()-t;n=d<25?Math.min(256,n*2):d>60?Math.max(1,n>>2):n;await LOAD.breathe()}};
 const all=[];S.traverse(o=>{if(drawn(o))all.push(o)});
 await lots(all,b=>{wait.push(R.compileAsync({traverse:f=>b.forEach(f),traverseVisible(){}},cam,S).catch(()=>{}))});await Promise.race([Promise.all(wait),nap(12000)]);
 LOAD.hold=true;SIM.built=1;buildSIM();await LOAD.yield();last=performance.now();loop(last);LOAD.hold=false;await LOAD.yield();while(REPICK.q.length){REPICK.run(30);await LOAD.yield()}
 const see=[],keep=[];S.traverseVisible(o=>{if(drawn(o)){see.push(o);keep.push(o.layers.mask)}});see.forEach(o=>{o.layers.mask=0});let k=0;
 try{await lots(see,b=>{b.forEach((o,i)=>{o.layers.mask=keep[k+i]});if(R.shadowMap.enabled)R.shadowMap.needsUpdate=true;R.render(S,cam);b.forEach(o=>{o.layers.mask=0});k+=b.length})}finally{see.forEach((o,i)=>{o.layers.mask=keep[i]});if(rt)rt.dispose()}};
LOAD.finish=async()=>{const nap=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(r)),T0=performance.now(),late=()=>performance.now()-T0>45000;
 while(!late()&&(LOAD.mgr||LOAD.busy||performance.now()-LOAD.idle<400)){LOAD.show(Math.min(.93,LOAD.p+.004),'下載貼圖與模型');await nap(120)}
 await gpuAll();LOAD.show(.94,'準備畫面');try{await LOAD.warm()}catch(e){console.warn(e)}
 last=performance.now();requestAnimationFrame(loop);if(R.shadowMap.enabled)R.shadowMap.needsUpdate=true;for(let i=0;i<3;i++){LOAD.show(.96+i*.01,'準備畫面');await frame()}
 {const t=performance.now();let n=0;for(let l=await frame();n<3&&performance.now()-t<4000;){const a=await frame();n=a-l<120?n+1:0;l=a}}// the first frames upload textures: lift the cover once they run evenly
 LOAD.show(1,'完成');t0=performance.now();LOAD.done=true;if(LOAD.tried)LOAD.tried();window.__t=TESTHOOK;LOAD.el.classList.add('done');setTimeout(()=>LOAD.el.remove(),550);MENU.ready()};
LOAD.finish();
