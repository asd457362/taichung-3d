// ---------- loop ----------
CLERKS.forEach(([x,z,h,y])=>{const c=makeHuman(pick([0x0a7d3e,0xffffff,0x1d4f9c,0xc62828,0xf2c230]),0x222222);c.g.position.set(x,y||0,z);c.g.rotation.y=h;S.add(c.g)});
// ---- static merge: untextured, opaque, non-moving meshes are baked into one mesh per material per 600 m cell (hundreds of draw calls → a few dozen)
// materials are matched by appearance, not identity (many props create their own copy of the same colour); night mode only edits textured/tile materials, so untextured ones are safe to share
{const keep=new Set([PL.g,SCOOT,skyDome,glowPts,...trains.map(t=>t.g)]),tileSet=new Set(TILES.map(t=>t.m)),buckets=new Map(),drop=[],hx=c=>c&&c.getHex?c.getHex():'',sig=m=>[m.type,hx(m.color),hx(m.emissive),m.vertexColors,m.side,m.flatShading,m.roughness,m.metalness,m.shininess,hx(m.specular),m.wireframe,m.opacity].join(',');S.updateMatrixWorld(true);
 S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||tileSet.has(o)||o.isSkinnedMesh)return;for(let q=o;q;q=q.parent)if(keep.has(q)||q.userData.dynamic)return;
  const m=o.material;if(Array.isArray(m)||m.map||m.transparent||m.isShaderMaterial||!o.geometry.attributes.normal)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','color'].includes(a))g.deleteAttribute(a);
  if(m.vertexColors&&!g.attributes.color){const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3))}if(!m.vertexColors&&g.attributes.color)g.deleteAttribute('color');
  g.applyMatrix4(o.matrixWorld);g.computeBoundingSphere();const c=g.boundingSphere.center,k=sig(m)+'|'+Math.floor(c.x/GT)+','+Math.floor(c.z/GT)+'|'+(o.castShadow?1:0);
  let b=buckets.get(k);if(!b)buckets.set(k,b={m,list:[],cast:o.castShadow,recv:o.receiveShadow});b.list.push(g);drop.push(o)});
 drop.forEach(o=>o.parent.remove(o));
 buckets.forEach(b=>{const n=b.list.reduce((a,g)=>a+g.attributes.position.count,0),hasC=!!b.list[0].attributes.color,P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=hasC?new Float32Array(n*3):null;let o=0;
  b.list.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(Cc)Cc.set(g.attributes.color.array,o*3);o+=g.attributes.position.count});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(Cc)geo.setAttribute('color',new THREE.BufferAttribute(Cc,3));geo.computeBoundingSphere();
  const mm=new THREE.Mesh(geo,b.m);mm.castShadow=b.cast;mm.receiveShadow=b.recv;S.add(mm);TILES.push({m:mm,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius})});
 window.__merged=[drop.length,buckets.size]}
const SMALL=[];function buildSmall(){S.updateMatrixWorld(true);const skip=new Set(TILES.map(t=>t.m));const keep=[PL.g,SCOOT,...trains.map(t=>t.g)];S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o))return;for(let p=o;p;p=p.parent)if(keep.includes(p))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sp=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(sp.radius>45)return;SMALL.push({o,c:sp.center,r:sp.radius,sign:o.geometry.type==='PlaneGeometry'&&!!o.material.map})})}
let last=performance.now();const t0=last;let winT=-1e9,winX=1e9,winZ=1e9,winV=0,shT=0,fpsN=0,fpsT=0;setOrbitCam();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.d),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.position.lerpVectors(tween.fp,tween.tp,e);cam.quaternion.copy(tween.fq).slerp(tween.tq,e);if(k>=1)tween=null}
 else if(mode==='fly')setOrbitCam();
 if(mode==='walk')walk(dt);
 moveTraffic(dt);updateSignals(performance.now()/1000);moveTrains(window.__ft??(now-t0)/1000);moveNPC(dt);if(mode==='walk')drawMini();else{PL.g.visible=SCOOT.visible=false}
 const fx=mode==='fly'?orbit.tx:cam.position.x,fz=mode==='fly'?orbit.tz:cam.position.z;sun.target.position.set(fx,0,fz);{const sr=mode==='fly'?180:QN==='high'?55:80,sc=sun.shadow.camera;if(sc.right!==sr){sc.left=sc.bottom=-sr;sc.right=sc.top=sr;sc.updateProjectionMatrix()}}skyDome.position.copy(cam.position);S.fog.density=FOGD*(mode==='fly'?.55:1);sun.position.set(fx+SUN.x,SUN.y,fz+SUN.z);
 if(now-winT>700){winT=now;const view=mode==='fly'?Math.max(QP.view,orbit.r*(QN==='high'?1.4:1.05)):QP.view;
  if(Math.hypot(fx-winX,fz-winZ)>25||Math.abs(view-winV)>60){winX=fx;winZ=fz;winV=view;WIN.forEach(w=>{let n=0;const r1=Math.min(view,w.r1);for(const it of w.list){const d=Math.max(Math.abs(it[0]-fx),Math.abs(it[1]-fz));if(d<r1&&d>=w.r0)w.set(it,n++,w.m)}w.m.count=n;w.m.instanceMatrix.needsUpdate=true;if(w.m.instanceColor)w.m.instanceColor.needsUpdate=true})}
  if(!SMALL.length)buildSmall();{const base=QN==='high'?320:QN==='mid'?170:110,sb=QN==='high'?140:QN==='mid'?100:70;SMALL.forEach(s=>{const d=cam.position.distanceTo(s.c);s.o.visible=s.sign?d<sb+s.r*6:d<base+s.r*35})}// signs are unreadable beyond ~100 m
  TILES.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<view+150});trafficWindow(fx,fz,Math.min(view,QP.traffic))}
 if(QP.shEvery&&now-shT>QP.shEvery*1000){shT=now;R.shadowMap.needsUpdate=true}
 fpsN++;fpsT+=dt;if(fpsT>2.5){const fps=fpsN/fpsT;fpsN=0;fpsT=0;
  // still slow at the lowest resolution: shorten the view distance, then drop shadows (no reload needed)
  if(fps<26&&PR<=.75){if(QP.view>360){QP.view=Math.round(QP.view*.75);QP.traffic=Math.min(QP.traffic,QP.view);winV=0}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false;S.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}}
  if(fps<28&&PR>.75){PR=Math.max(.75,PR-.2);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}else if(fps>55&&PR<Math.min(devicePixelRatio,QP.pr)){PR=Math.min(Math.min(devicePixelRatio,QP.pr),PR+.1);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}}
 if(COMP)COMP.render();else R.render(S,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// test hook used by test.mjs
window.__t={R,S,get NPCPOS(){const m=new THREE.Matrix4(),v=new THREE.Vector3();torsoIM.getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.y,v.z]},get CAR(){const f=FLEET.find(f=>f.act.length);const m=new THREE.Matrix4(),v=new THREE.Vector3();f.meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.z]},get SCO(){const m=SCF.act.find(m=>m.cv>3)||SCF.act[0];movePos(m);return[V.x,V.z,Math.atan2(Q.y,Q.w)*2]},get SIGH(){return SIGH},tour:i=>{setMode('tour');go(i)},walk:i=>{setMode('walk');walkAt(POIS[i].walk)},night:setNight,setMode,cam,view:(p,l)=>{setMode('shot');tween=null;cam.position.set(...p);cam.lookAt(...l)},get POIS(){return POIS},get TRF2(){return TRF2&&{hole:TRF2.hole,w:[TRF2.toW(TRF2.hole[0]-3,(TRF2.hole[2]+TRF2.hole[3])/2),TRF2.toW(TRF2.hole[1],(TRF2.hole[2]+TRF2.hole[3])/2)]}},walkTo:(x,y,z,yw)=>{setMode('walk');walkAt([x,y,z,yw])},get POS(){return[pos.x,pos.y,pos.z]},get TR(){return trains.map(t=>({vis:t.g.visible,T:+t.T.toFixed(0),head:[t.g.children[0].position.x,t.g.children[0].position.z].map(v=>+v.toFixed(1)),tail:[t.g.children[7].position.x,t.g.children[7].position.z].map(v=>+v.toFixed(1))}))},sim:(n,dt=1/30)=>{keys.KeyW=true;const tr=[];for(let i=0;i<n;i++){walk(dt);if(i%15===14)tr.push([pos.x,pos.y,pos.z].map(v=>+v.toFixed(1)))}keys.KeyW=false;return tr}}
