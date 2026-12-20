// ---- assign types & build instanced meshes ----
const CC=[0xf5f5f5,0xc0c0c0,0x1c1c1c,0x8b0000,0x1e3a8a,0x9e9e9e,0x2f4f4f,0x6b7a8f];
cars.forEach(c=>{const r=rnd();c.type=c.big&&r<.12?'bus':r<.2?'truck':r<.36?'taxi':r<.6?'suv':'sedan'});
const VT={sedan:carType('sedan'),suv:carType('suv'),taxi:carType('taxi'),bus:busType(),truck:truckType()},vmBody=new THREE.MeshPhongMaterial({color:0xffffff,shininess:80,specular:0x666666}),vmDet=QN==='low'?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25});
const FLEET=Object.entries(VT).map(([k,t])=>{const list=cars.filter(c=>c.type===k);if(!list.length)return null;const b=new THREE.InstancedMesh(t.body,vmBody,list.length),d=new THREE.InstancedMesh(t.det,vmDet,list.length);
 list.forEach((c,i)=>{c.type=k;c.col=C(k==='taxi'?0xf5c518:k==='bus'?pick([0x2e8b57,0xf4f4f4,0x1f5fa8]):pick(CC));b.setColorAt(i,c.col)});[b,d].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});return{list,act:list,meshes:[b,d],cols:[[b,'col']]}}).filter(Boolean);
const ST=scootType(),RP=riderParts(),SCC2=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa,0xf48fb1];
const scB=new THREE.InstancedMesh(ST.body,vmBody,scs.length),scD=new THREE.InstancedMesh(ST.det,vmDet,scs.length),rB=new THREE.InstancedMesh(RP.base,vmDet,scs.length),rT=new THREE.InstancedMesh(RP.torso,new THREE.MeshLambertMaterial({vertexColors:true}),scs.length),rH=new THREE.InstancedMesh(RP.helmet,new THREE.MeshPhongMaterial({color:0xffffff,shininess:90}),scs.length);
scs.forEach((c,i)=>{c.col=C(pick(SCC2));c.shirt=C(pick([0xffffff,0x263238,0x1e88e5,0xe53935,0x8d6e63,0x43a047]));c.helm=C(pick([0xffffff,0xfdd835,0xe53935,0x212121,0x1e88e5,0xf48fb1]));scB.setColorAt(i,c.col);rT.setColorAt(i,c.shirt);rH.setColorAt(i,c.helm)});
const SCF={list:scs,act:scs,meshes:[scB,scD,rB,rT,rH],cols:[[scB,'col'],[rT,'shirt'],[rH,'helm']]};
[scB,scD,rB,rT,rH].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
// parked scooters use the same model
{const pb=new THREE.InstancedMesh(ST.body,vmBody,PARK.length),pd=new THREE.InstancedMesh(ST.det,vmDet,PARK.length);PARK.forEach(p=>{p[3]=p[2]+(rnd()-.5)*.3;p[4]=C(pick(SCC2))});const pset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],.16,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);if(m===pb)m.setColorAt(i,p[4])};PARK.forEach((p,i)=>{pset(p,i,pb);pset(p,i,pd)});[pb,pd].forEach(m=>{m.castShadow=true;S.add(m)});WIN.push({m:pb,list:PARK,set:pset,r0:0,r1:QN==='high'?400:200},{m:pd,list:PARK,set:pset,r0:0,r1:QN==='high'?400:200})}
// manhole covers: moved to kit/road_surface.js (PBR cast-iron lid on each road's own surface height)
// scooters parked in the street-house arcades (gen/streethouse.js ZPARK; own hash, no rnd() draws)
if(ZPARK.length){const pb=new THREE.InstancedMesh(ST.body,vmBody,ZPARK.length),pd=new THREE.InstancedMesh(ST.det,vmDet,ZPARK.length),cc=new THREE.Color();const pset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]);M4.compose(V.set(p[0],.19,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);if(m===pb)m.setColorAt(i,cc.set(SCC2[p[3]]))};ZPARK.forEach((p,i)=>{pset(p,i,pb);pset(p,i,pd)});[pb,pd].forEach(m=>{m.castShadow=true;m.frustumCulled=false;S.add(m)});WIN.push({m:pb,list:ZPARK,set:pset,r0:0,r1:QN==='high'?90:60},{m:pd,list:ZPARK,set:pset,r0:0,r1:QN==='high'?90:60})}
// parked cars, rooftop water tanks and wall-mounted air-conditioner units
{const kinds=['sedan','sedan','suv','sedan','taxi'],CC=[0xf2f2f2,0x1d1d1f,0x9aa0a6,0xc62828,0x1565c0,0x8d6e63,0xe0e0e0,0x37474f];PCAR.forEach(p=>{p[3]=p[3]||pick(kinds);p[4]=C(p[3]==='taxi'?0xfdd835:pick(CC))});
 for(const kd of['sedan','suv','taxi']){const L=PCAR.filter(p=>p[3]===kd);if(!L.length)continue;const set=(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]);M4.compose(V.set(p[0],.06,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);if(m.material===vmBody)m.setColorAt(i,p[4])};
  const r1=QN==='high'?420:QN==='mid'?260:170;inst(VT[kd].body,vmBody,L,set,QP.sh>0,{r1});inst(VT[kd].det,vmDet,L,set,false,{r1})}}
{const tg=new THREE.CylinderGeometry(.62,.62,1.5,12);tg.translate(0,1.25,0);const sg=new THREE.BoxGeometry(1.4,.5,1.4);sg.translate(0,.25,0);
 const tm=new THREE.MeshPhongMaterial({color:0xffffff,shininess:90,specular:0x888888});
 const set=(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4);if(m.geometry===tg)m.setColorAt(i,C(p[3]?0x2f6fb0:0xd6dade))};
 inst(tg,tm,WTANK,set,QP.sh>0,{r1:QN==='low'?300:600});inst(sg,new THREE.MeshLambertMaterial({color:0x6d6f72}),WTANK,set,false,{r1:QN==='low'?300:600});
 const ag=new THREE.BoxGeometry(.85,.6,.32);ag.translate(0,.3,.16);const fan=new THREE.CircleGeometry(.21,10);fan.translate(.12,.3,.33);
 const acM=new THREE.MeshLambertMaterial({color:0xe9e7e1}),fanM=new THREE.MeshBasicMaterial({color:0x3a3d40});
 const aset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],p[2],p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)};
 const r1=QN==='high'?260:QN==='mid'?170:110;inst(ag,acM,ACU,aset,false,{r1});inst(fan,fanM,ACU,aset,false,{r1})}
// traffic LOD: full models (with shadows) only near the camera; farther cars are 12-triangle boxes without shadows; farther scooters are not drawn
const LODR={high:[260,200],mid:[170,130],low:[120,90]}[QN];
const FARC=(()=>{const g=new THREE.BoxGeometry(1.9,1.45,4.4);g.translate(0,.78,0);const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(),Math.max(1,cars.length));m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;S.add(m);return m})();
function moveTraffic(dt){const t=performance.now()/1000,grp=new Map();
 [...FLEET,SCF].forEach(f=>[f.act,f.far||[]].forEach(L=>L.forEach(m=>{const k=m.path;let g=grp.get(k);if(!g)grp.set(k,g=[]);g.push(m)})));
 grp.forEach(g=>{g.sort((a,b)=>b.s-a.s);let lc=null,ls=null;g.forEach(m=>{const ah=m.sc?ls:lc;m.lim=ah&&ah.s>m.s?ah.s-m.s-(m.sc?2.6:7.5):1e9;if(m.sc)ls=m;else lc=m})});
 const step=m=>{let tv=m.v;for(const st of m.stops){const d=st.s-m.s;if(d<-.5)continue;if(d<55){const c=sigState(st.j,st.g,t);if(c==='R'||(c==='Y'&&d>9))tv=Math.min(tv,Math.max(0,d-.3)*.7)}break}
  tv=Math.min(tv,Math.max(0,m.lim)*.9);m.cv+=(tv-m.cv)*Math.min(1,dt*(tv<m.cv?3.5:1.1));m.s+=m.cv*dt;if(m.s>m.L)m.s-=m.L;movePos(m)};
 [...FLEET,SCF].forEach(f=>{f.act.forEach((m,i)=>{step(m);M4.compose(V,Q,SC.set(1,1,1));f.meshes.forEach(ms=>ms.setMatrixAt(i,M4))});f.meshes.forEach(m=>{m.count=f.act.length;m.instanceMatrix.needsUpdate=true})});
 let n=0;FLEET.forEach(f=>(f.far||[]).forEach(m=>{step(m);M4.compose(V,Q,SC.set(1,1,m.type==='bus'?2.6:1));FARC.setMatrixAt(n,M4);FARC.setColorAt(n,m.col);n++}));FARC.count=n;FARC.instanceMatrix.needsUpdate=true;if(FARC.instanceColor)FARC.instanceColor.needsUpdate=true}
function trafficWindow(fx,fz,Rr){[...FLEET,SCF].forEach(f=>{const nr=f===SCF?LODR[1]:LODR[0];f.act=[];f.far=[];f.list.forEach(m=>{movePos(m);const d=Math.max(Math.abs(V.x-fx),Math.abs(V.z-fz));if(d<nr)f.act.push(m);else if(d<Rr&&f!==SCF)f.far.push(m)});f.act.forEach((m,i)=>f.cols.forEach(([ms,k])=>ms.setColorAt(i,m[k])));f.cols.forEach(([ms])=>{if(ms.instanceColor)ms.instanceColor.needsUpdate=true})})}
// trains
