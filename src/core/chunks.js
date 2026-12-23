// ---------- districts built near the player (中區; data: scripts/zone_central.py) ----------
// Far away a plot is one plain block (all of them in a single mesh). Within CK.r1 metres its 300 m cell gets the full street houses, built a few per frame,
// and beyond CK.r0 the cell is thrown away again, so a new district costs memory only while somebody is there.
// Other kits can hang their own things on a cell: CHUNKS.hooks.push({on(cell){…return anything},off(cell,thing){…}}); cell = {gx,gz,x,z,plots}, x/z = centre, CHUNKS.size = 300.
const CHUNKS={size:300,cells:new Map(),hooks:[],queue:[],busy:null};
if(CENTRAL){const CS=CHUNKS.size,R1={high:420,mid:300,low:170}[QN],R0=R1+90,DD={high:320,mid:200,low:90}[QN],HB=b=>b.rec.H;
 for(const b of CENTRAL.b){const[x,z]=cen(b.p),gx=Math.floor(x/CS),gz=Math.floor(z/CS),k=gx+','+gz;let c=CHUNKS.cells.get(k);if(!c)CHUNKS.cells.set(k,c={k,gx,gz,x:(gx+.5)*CS,z:(gz+.5)*CS,plots:[],shops:[],near:[],state:0,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});c.plots.push(b);
  for(const[px,pz]of b.p){c.x0=Math.min(c.x0,px);c.x1=Math.max(c.x1,px);c.z0=Math.min(c.z0,pz);c.z1=Math.max(c.z1,pz)}}
 // shop names hang on mapped houses too, so a cell also knows the ones that stand in it
 for(const s of CENTRAL.shops){const c=CHUNKS.cells.get(Math.floor(s[0]/CS)+','+Math.floor(s[1]/CS));if(c)c.shops.push(s)}
 for(const b of WORLD.buildings){if(b.s||!b.ty)continue;const[x,z]=cen(b.p),c=CHUNKS.cells.get(Math.floor(x/CS)+','+Math.floor(z/CS));if(c)c.near.push(b)}
 // ---- far blocks: walls with a painted window grid, flat roof
 {const T0=ctex(128,128,k=>{k.fillStyle='#fff';k.fillRect(0,0,128,128);k.fillStyle='#d8d4cc';k.fillRect(0,0,128,7);for(const x of[10,74]){k.fillStyle='#e9e9e6';k.fillRect(x-3,33,50,62);k.fillStyle='#56636b';k.fillRect(x,36,44,56);k.fillStyle='#7f8d94';k.fillRect(x+21,36,3,56);k.fillStyle='#8a979d';k.fillRect(x,36,21,24)}});T0.wrapS=T0.wrapT=THREE.RepeatWrapping;T0.anisotropy=ANISO;
  const p=[],n=[],u=[],c=[],PAL=[0xe9dcc6,0xe7cdb9,0xdcc3a4,0xd8b59c,0xcfc3b4,0xe6e0d3,0xeeeae0,0xdfe3df,0xe8d9c9,0xd9cdb8,0xefece5,0xd8d6d0].map(h=>C(h).multiplyScalar(.86)),RC=[0x9b9893,0x8fa6b6,0x7f9a8c,0xb4b0a6].map(C);let nv=0;
  for(const cell of CHUNKS.cells.values()){cell.f0=nv;for(const b of cell.plots){const P=b.p,H=HB(b)+.9,[cx,cz]=cen(P),w=PAL[Math.floor(zh(cx,cz,6)*PAL.length)],r=RC[Math.floor(zh(cx,cz,8)*RC.length)],ccw=pArea(P)>0?1:-1,put=(x,y,z,nx,ny,nz,s,t,q)=>{p.push(x,y,z);n.push(nx*127,ny*127,nz*127,0);u.push(s,t);c.push(q.r*255,q.g*255,q.b*255,255);nv++};
    for(let i=0;i<P.length;i++){const a=P[i],d=P[(i+1)%P.length],L=Math.hypot(d[0]-a[0],d[1]-a[1]);if(L<.4)continue;const nx=(d[1]-a[1])/L*ccw,nz=-(d[0]-a[0])/L*ccw,U=Math.max(1,Math.round(L/6)),W=H/3.1;for(const[q,y,s,t]of ccw>0?[[a,0,0,0],[a,H,0,W],[d,0,U,0],[d,0,U,0],[a,H,0,W],[d,H,U,W]]:[[a,0,0,0],[d,0,U,0],[a,H,0,W],[d,0,U,0],[d,H,U,W],[a,H,0,W]])put(q[0],y,q[1],nx,0,nz,s,t,w)}
    for(const t of THREE.ShapeUtils.triangulateShape(P.map(q=>new THREE.Vector2(q[0],q[1])),[])){const[A,B,D]=t.map(i=>P[i]),s=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]);for(const q of s>0?[A,D,B]:[A,B,D])put(q[0],H-.8,q[1],0,1,0,0,.02,r)}}cell.f1=nv}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),4,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(c),4,true));g.computeBoundingSphere();gpuOnly(g);
  const I=new THREE.BufferAttribute(new Uint32Array(nv),1);I.setUsage(THREE.DynamicDrawUsage);g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:T0,vertexColors:true}));m.userData.dynamic=true;m.castShadow=false;S.add(m);CHUNKS.far=m;
  // at dusk and night some of the painted windows are lit
  if(QN!=='low'){const E0=ctex(256,256,k=>{k.fillStyle='#000';k.fillRect(0,0,256,256);for(let j=0;j<2;j++)for(let i=0;i<4;i++)if(zh(i,j,5)<.45){k.fillStyle=['#ffd9a0','#fff1d6','#dfe9ff'][Math.floor(zh(i,j,6)*3)];k.fillRect(5+i*32*2%256+(i%2)*0,j*128+18+18,22,28)}});E0.wrapS=E0.wrapT=THREE.RepeatWrapping;let tod;m.onBeforeRender=()=>{if(tod===TOD)return;tod=TOD;const w=TODS[TOD].win;m.material.emissiveMap=w>0?E0:null;m.material.emissive.setScalar(w>0?Math.min(1,w*1.3):0);m.material.needsUpdate=true}}
  CHUNKS.drawFar=()=>{let k=0;for(const c of CHUNKS.cells.values())if(c.state<2)for(let i=c.f0;i<c.f1;i++)I.array[k++]=i;g.setDrawRange(0,k);I.needsUpdate=true};CHUNKS.drawFar()}
 // ---- one cell: generate houses into the shared builders, then turn them into meshes, one material per frame
 const LISTS=[ZCAGE,ZHOOD,ZFR,ACU,WTANK],MATS=()=>({...window.__zmat});let solidDone=new Set();
 const start=c=>{c.state=1;c.i=0;c.geo=new Map();c.meshes=[];c.items=LISTS.map(()=>[]);CHUNKS.busy=c};
 const collect=(c,src,zg)=>{for(const key in src){const g=src[key],k=(zg?'z':'g')+g.nm+(key.includes('#')?'#':'');(c.geo.get(k)||c.geo.set(k,[]).get(k)).push(g);delete src[key]}};
 const house=(c,b)=>{const n=LISTS.map(l=>l.length),nc=COL.length,np=ZPARK.length,sd=seed;seed=Math.floor(zh(b.p[0][0],b.p[0][1],77)*1e9);
  const r=streetHouse(b,b.p,Math.abs(pArea(b.p)));seed=sd;b.ty=r.ty;LISTS.forEach((l,i)=>{if(l.length>n[i])c.items[i].push(...l.splice(n[i]))});ZPARK.length=np;
  if(solidDone.has(b))COL.length=nc;else{solidDone.add(b);b.rec.poly=r.p;b.rec.H=r.H}};// colliders stay when the cell goes, so they are added once
 const merge=(k,L)=>{let nv=0,ni=0;for(const g of L){nv+=g.p.length/3;ni+=g.i.length}const P=new Float32Array(nv*3),N=new Int8Array(nv*4),U=new Float32Array(nv*2),K=new Uint8Array(nv*4),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,j=0;
  for(const g of L){const m=g.p.length/3;P.set(g.p,o*3);U.set(g.u,o*2);for(let i=0;i<m;i++)for(let a=0;a<3;a++){N[(o+i)*4+a]=Math.round(g.n[i*3+a]*127);K[(o+i)*4+a]=Math.round(Math.max(0,Math.min(1,g.c[i*3+a]))*255)}for(let i=0;i<m;i++)K[(o+i)*4+3]=255;for(const i of g.i)I[j++]=i+o;o+=m}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(K,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();gpuOnly(g);
  const nm=k.slice(1).replace('#',''),m=new THREE.Mesh(g,k[0]==='z'?MATS()[nm]:MAT[nm]);m.castShadow=!['zwin','side','lit','sign'].includes(nm);m.receiveShadow=true;m.userData.dynamic=true;m.visible=false;m.userData.det=k.endsWith('#');return m};
 const wins=LISTS.map(l=>WIN.filter(w=>w.list===l)),refresh=()=>{winV=0;winT=-1e9};
 const finish=c=>{for(const m of c.meshes)m.visible=true;wins.forEach((ws,i)=>ws.forEach(w=>(w.more||(w.more=new Map())).set(c.k,c.items[i])));
  c.extra=CHUNKS.hooks.map(h=>h.on(c));c.state=2;c.geo=null;CHUNKS.busy=null;CHUNKS.drawFar();refresh();if(R.shadowMap.enabled)R.shadowMap.needsUpdate=true};
 const drop=c=>{for(const m of c.meshes||[]){S.remove(m);m.geometry.dispose()}wins.forEach(ws=>ws.forEach(w=>w.more&&w.more.delete(c.k)));if(c.state===2)CHUNKS.hooks.forEach((h,i)=>h.off(c,c.extra[i]));c.meshes=c.items=c.geo=c.extra=null;if(CHUNKS.busy===c)CHUNKS.busy=null;c.state=0;CHUNKS.drawFar();refresh()};
 const dist=(c,x,z)=>Math.hypot(Math.max(c.x0-x,0,x-c.x1),Math.max(c.z0-z,0,z-c.z1));
 // called once per frame by core/loop.js. ms = time it may take; the first call (behind the loading cover) and jumps build everything in reach at once
 let lx=1e9,lz=1e9,px=1e9,pz=1e9;CHUNKS.step=(x,z,h,ms=5)=>{const T=performance.now();if(CHUNKS.force||Math.hypot(x-px,z-pz)>150)ms=1e9;/* force: tests and screenshots */px=x;pz=z;if(!CHUNKS.ready){CHUNKS.ready=true;for(const b of CENTRAL.b)zReg(b);/* the grids were emptied after the city was built */for(const b of WORLD.buildings)if(!b.s&&b.ty&&b.p[0][0]>CENTRAL_BB[0]&&b.p[0][0]<CENTRAL_BB[1]&&b.p[0][1]>CENTRAL_BB[2]&&b.p[0][1]<CENTRAL_BB[3])zReg({p:b.p})}
  const high=h>260;/* seen from high up the far blocks are enough */for(const c of CHUNKS.cells.values()){const d=dist(c,x,z);if(c.state&&(d>R0||high&&h>320))drop(c)}
  do{let c=CHUNKS.busy;if(!c){if(high)break;let bd=R1;for(const q of CHUNKS.cells.values())if(!q.state){const d=dist(q,x,z);if(d<bd){bd=d;c=q}}if(!c)break;start(c)}
   if(c.i<c.plots.length){house(c,c.plots[c.i++]);if(c.i%24===0||c.i===c.plots.length){collect(c,ZG,true);collect(c,G,false)}}
   else{const e=c.geo.entries().next();if(!e.done){const[k,L]=e.value,m=merge(k,L);S.add(m);c.meshes.push(m);c.geo.delete(k)}else finish(c)}}while(performance.now()-T<ms);
  if(Math.hypot(x-lx,z-lz)>12){lx=x;lz=z;for(const c of CHUNKS.cells.values())if(c.state===2){const n=dist(c,x,z)<DD;for(const m of c.meshes)if(m.userData.det)m.visible=n}}};
 const CENTRAL_BB=[...CHUNKS.cells.values()].reduce((b,c)=>[Math.min(b[0],c.x0-30),Math.max(b[1],c.x1+30),Math.min(b[2],c.z0-30),Math.max(b[3],c.z1+30)],[1e9,-1e9,1e9,-1e9]);
 if(typeof signBatch==='function')CHUNKS.hooks.push({on:c=>c.shops.length?signBatch(c.shops,[...c.plots,...c.near]).map(m=>(S.add(m),m)):[],off:(c,L)=>L.forEach(m=>{S.remove(m);const i=TXTM.indexOf(m.material);if(i>=0)TXTM.splice(i,1);if(m.material.map)m.material.map.dispose();m.material.dispose();m.geometry.dispose()})})}
