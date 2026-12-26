// ---- vehicles on the road and parked: types, colours, two detail levels ----
// models and the shared atlas: kit/vehicle_models.js. Every type is one mesh per detail level, so a street full of cars costs a few draws.
const vmV=VEH.material(),vmP=VEH.material();// moving (lamps on after dark) / parked
const VKIND={sedan:[l=>VEH.car('sedan',l),4.7],suv:[l=>VEH.car('suv',l),4.7],hatch:[l=>VEH.car('hatch',l),4],taxi:[l=>VEH.car('taxi',l),4.7],truck:[VEH.truck,5.3],bus:[l=>VEH.bus('bus',l),11.8],coach:[l=>VEH.bus('coach',l),12.2],bus2:[l=>VEH.bus('bus2',l),11.8],bus3:[l=>VEH.bus('bus3',l),11.8],ubus:[l=>VEH.bus('ubus',l),12.2],scooter:[VEH.scooter,1.9],rider:[VEH.rider,0],helmet:[VEH.helmet,0]};
const VGEO={};for(const k in VKIND)VGEO[k]=[VKIND[k][0](QN==='low'?1:0),VKIND[k][0](1)];
// what Taiwanese streets look like: mostly white, silver, grey and black, a few reds and blues
const CARC=[0xf2f3f3,0xf2f3f3,0xeef0f0,0xb4b8bb,0xa3a8ab,0x6a6f73,0x4b4f53,0x17181a,0x17181a,0x232a33,0x7d1a1c,0x1f3d6b,0x8c8471],SCC2=[0xf1f1ef,0xf1f1ef,0x1a1b1d,0x1a1b1d,0x5b6065,0xa9adb0,0xb3201f,0x24508c,0xd9b43a,0x2f6b58,0xc98f9b],BUSC=[0x1c78ad,0x1c78ad,0xb5302a],COAC=[0x1d4f9c,0xf0f1ef,0xa52a22],BUSW=new THREE.Color(0xf3f4f2),UGRN=new THREE.Color(0x86bd3a);
// operator of a bus, picked from a hash so the shared rnd() sequence stays as it was: electric city buses are the most common at the station
const busOp=(k,h)=>{const q=(h*23.7)%1;return k==='bus'?(q<.45?'bus2':q<.75?'bus3':'bus'):k==='coach'?(q<.5?'ubus':'coach'):k};
const RSHIRT=[0xe9e9e6,0x26292d,0x2c4a73,0x8a2f2c,0x6f6252,0x4c5f4a,0x8c9094],RHELM=[0xf2f2f0,0x1b1c1e,0xb8bcc0,0xb3262a,0x2e5c96,0xe6b9c2,0xd8bd4a];
const vc=(L,h)=>new THREE.Color(L[Math.floor(h*L.length)%L.length]);
const vcolor=(k,h)=>k==='bus2'||k==='bus3'?BUSW.clone():k==='ubus'?UGRN.clone():k==='taxi'?new THREE.Color(0xf2b200):k==='truck'?vc([0xf1f2f1,0xf1f2f1,0x2d5f9a],h):k==='bus'?vc(BUSC,h):k==='coach'?vc(COAC,h):vc(CARC,h);
cars.forEach(c=>{const h=kh(c.s,c.v*31),r=c.x?kh(c.v*17,c.s):rnd();c.type=c.big&&r<.12?busOp(h<.7?'bus':'coach',h):r<.2?'truck':r<.29?'taxi':r<.46?'hatch':r<.7?'suv':'sedan';c.len=VKIND[c.type][1];c.col=vcolor(c.type,kh(c.v*17,c.s))});
scs.forEach(c=>{const h=kh(c.s,c.v);c.len=1.9;c.col=vc(SCC2,h);c.shirt=vc(RSHIRT,(h*7.3)%1);c.helm=vc(RHELM,(h*13.7)%1)});
function vmesh(k,l,mat,n,shadow){const m=new THREE.InstancedMesh(VGEO[k][l],mat,Math.max(1,n));m.setColorAt(0,new THREE.Color(1,1,1));m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;S.add(m);return m}
const vpush=(m,c)=>{m.setMatrixAt(m.count,M4);m.setColorAt(m.count++,c)},vflush=m=>{m.visible=m.count>0;if(m.visible)sendRows(m,m.count)};
// moving fleet: near = full models, far = light models, each [mesh, colour key]; meshes = the near meshes (used by the test hook)
const VCAP=420,VCOLS={scooter:[['scooter','col'],['rider','shirt'],['helmet','helm']]};
const mkFleet=(k,list)=>{if(!list.length)return null;const n=Math.min(VCAP,list.length),P=l=>(VCOLS[k]||[[k,'col']]).map(([g,c])=>[vmesh(g,l,vmV,n,l===0),c]),near=P(0);return{list,act:[],near,far:P(1),meshes:near.map(p=>p[0])}};
const FLEET=['sedan','suv','hatch','taxi','truck','bus','bus2','bus3','coach','ubus'].map(k=>mkFleet(k,cars.filter(c=>c.type===k))).filter(Boolean),SCF=mkFleet('scooter',scs);
// parked vehicles, in 40 m cells: detail level re-picked whenever the camera has moved a few metres
const PKP=[];function parkPool(k,items,r0,r1){if(!items.length)return;const G2=new Map();items.forEach(p=>{const g=Math.floor(p.x/40)+','+Math.floor(p.z/40);(G2.get(g)||G2.set(g,[]).get(g)).push(p)});
 const cn=Math.min(items.length,300),cf=Math.min(items.length,1500);PKP.push({len:VKIND[k][1],wid:k==='scooter'?.7:k==='bus'||k==='coach'?2.5:1.8,cells:[...G2].map(([g,L])=>{const[a,b]=g.split(',').map(Number);return{x:a*40+20,z:b*40+20,L}}),r0,r1,cn,cf,near:vmesh(k,0,vmP,cn,true),far:vmesh(k,1,vmP,cf,false)})}
// far models are only kept where the camera looks (VIEW in core/loop.js), near ones all round, because they cast shadows
let pkX=1e9,pkZ=1e9,pkV=-1;function parkedLOD(){const x=cam.position.x,z=cam.position.z;if(Math.hypot(x-pkX,z-pkZ)<3&&pkV===VIEW.n)return;pkX=x;pkZ=z;pkV=VIEW.n;
 for(const P of PKP){P.near.count=P.far.count=0;for(const c of P.cells){if(Math.hypot(c.x-x,c.z-z)>P.r1+29)continue;const all=VIEW.sees(c.x,c.z,31);for(const p of c.L){const d=Math.hypot(p.x-x,p.z-z);if(d>P.r1||d>=P.r0&&!all)continue;const m=d<P.r0&&P.near.count<P.cn?P.near:P.far;if(m===P.far&&m.count>=P.cf)continue;Q.setFromAxisAngle(UP,p.ry);M4.compose(V.set(p.x,p.y,p.z),Q,SC.set(1,1,1));vpush(m,p.c)}}vflush(P.near);vflush(P.far)}}
{const rs=QN==='high'?[45,260]:QN==='mid'?[18,150]:[0,90],rc=QN==='high'?[70,420]:QN==='mid'?[32,260]:[0,170];
 // scooters: kerb rows and lots (PARK), street-house arcades (gen/streethouse.js ZPARK)
 parkPool('scooter',[...PARK.map(p=>({x:p[0],y:SWH,z:p[1],ry:p[2]+(rnd()-.5)*.16,c:vc(SCC2,kh(p[0],p[1]))})),...ZPARK.map(p=>({x:p[0],y:.19,z:p[1],ry:p[2],c:vc(SCC2,kh(p[1],p[0]))}))],...rs);
 const kinds=['sedan','suv','hatch','sedan','suv'],by={};PCAR.forEach(p=>{const h=kh(p[0],p[1]),k=p[3]||kinds[Math.floor(h*5)];(by[k]=by[k]||[]).push({x:p[0],y:.075,z:p[1],ry:p[2],c:vcolor(k,(h*17.3)%1)})});for(const k in by)parkPool(k,by[k],...rc);
 // buses standing at the bays
 const bb={bus:[],coach:[],bus2:[],bus3:[],ubus:[]};[...ZB.bus,...BUS].forEach(p=>{const h=kh(p[0],p[1]),k=p[3]||busOp(h<.5?'bus':'coach',h);bb[k].push({x:p[0],y:.07,z:p[1],ry:p[2],c:vcolor(k,(h*9.7)%1)})});for(const k in bb)parkPool(k,bb[k],rc[0]+20,rc[1]+100)}
// ---- rooftop water tanks and wall-mounted air-conditioner units ----
{const N=['position','normal','color'],low=QN==='low',vm=o=>low?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,...o});
 const T0=C(0xe3e6e8),T1=C(0x3f80c4),tset=(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,p[3]?T1:T0)},sset=(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)};
 const tm=vm({metalness:.55,roughness:.36}),pm=vm({metalness:.3,roughness:.6}),fr=low?300:600;
 inst2(PROP.tank,()=>vcol(new THREE.LatheGeometry([[0,.5],[.61,.5],[.61,1.84],[.2,1.98],[.2,2.05],[0,2.06]].map(q=>new THREE.Vector2(...q)),10),0xffffff),tm,WTANK,tset,true,low?fr:150);
 if(!low)inst(vcol(new THREE.LatheGeometry([[.61,.5],[.61,1.84],[0,2.06]].map(q=>new THREE.Vector2(...q)),6),0xffffff),tm,WTANK,tset,false,{r0:150,r1:fr}).frustumCulled=false;// a few pixels high from here on
 inst2(PROP.tankStand,()=>bx(1.1,.5,1.1,0,.25,0,0x6d6f72),pm,WTANK,sset,false,low?200:320);
 const aset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],p[2],p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)};
 inst2(PROP.ac,()=>mergeG([bx(.84,.58,.3,0,.33,.18,0xe9e7e1),vcol(new THREE.CircleGeometry(.24,10).translate(-.1,.33,.335),0x3a3d40)],N),vm({metalness:.05,roughness:.62}),ACU,aset,false,QN==='high'?260:QN==='mid'?170:110,false,QN==='high'?60:38)}
// moving traffic: everything in range drives; full models (with shadows) near the camera, light models beyond. [car near, car far, scooter near, scooter far]
const LODR={high:[70,480,45,200],mid:[38,450,22,170],low:[0,300,0,110]}[QN];
function moveTraffic(dt){const t=performance.now()/1000,grp=new Map();vmV.userData.lit.value=TOD==='day'?0:TOD==='dusk'?1.2:2.2;parkedLOD();
 [...FLEET,SCF].forEach(f=>f.act.forEach(m=>{let g=grp.get(m.path);if(!g)grp.set(m.path,g=[]);g.push(m)}));
 // keep the distance to the vehicle ahead in the same lane
 grp.forEach(g=>{g.sort((a,b)=>b.s-a.s);const last=new Map();g.forEach(m=>{const ah=last.get(m.lane);m.lim=ah&&ah.s>m.s?ah.s-m.s-(ah.len+m.len)/2-(m.sc?.8:1.8):1e9;last.set(m.lane,m)})});
 const step=m=>{let tv=m.v;for(const st of m.stops){const d=st.s-m.len/2-m.s;if(d<-.5)continue;if(d<55){const c=sigState(st.j,st.g,t);if(c==='R'||(c==='Y'&&d>9))tv=Math.min(tv,Math.max(0,d-.3)*.7)}break}
  tv=Math.min(tv,Math.max(0,m.lim)*.9,Math.max(0,yieldGap(m))*.9);m.cv+=(tv-m.cv)*Math.min(1,dt*(tv<m.cv?3.5:1.1));m.s+=m.cv*dt;if(m.s>m.L)m.s-=m.L;movePos(m);m.px=V.x;m.pz=V.z;m.py=V.y;m.hx=2*(Q.y*Q.w);m.hz=1-2*Q.y*Q.y};
 const cx=cam.position.x,cz=cam.position.z;[...FLEET,SCF].forEach(f=>{const nr=f===SCF?LODR[2]:LODR[0],all=[...f.near,...f.far];all.forEach(([m])=>m.count=0);
  f.act.forEach(m=>{step(m);const P=Math.hypot(V.x-cx,V.z-cz)<nr?f.near:f.far;if(P===f.far&&!VIEW.sees(V.x,V.z,8))return;M4.compose(V,Q,SC.set(1,1,1));for(const[ms,c]of P)vpush(ms,m[c])});all.forEach(([m])=>vflush(m))})}
// where a path runs [x0,x1,z0,z1], lane offset included: vehicles on streets out of reach need no look
const PBOX=new Map(),pathBox=p=>{let b=PBOX.get(p);if(!b){b=[1e9,-1e9,1e9,-1e9];for(const[x,z]of p){b[0]=Math.min(b[0],x-40);b[1]=Math.max(b[1],x+40);b[2]=Math.min(b[2],z-40);b[3]=Math.max(b[3],z+40)}PBOX.set(p,b)}return b};
function trafficWindow(fx,fz,Rr){[...FLEET,SCF].forEach(f=>{const r=Math.min(Rr,f===SCF?LODR[3]:LODR[1]);f.act.forEach(m=>{m.px=undefined});f.act=[];for(const m of f.list){const b=pathBox(m.path);if(fx<b[0]-r||fx>b[1]+r||fz<b[2]-r||fz>b[3]+r)continue;movePos(m);if(Math.max(Math.abs(V.x-fx),Math.abs(V.z-fz))<r&&f.act.length<VCAP)f.act.push(m)}})}
