await LOAD.step(.82,'整理場景');
// ---------- loop ----------
CLERKS.forEach(([x,z,h,y])=>{const c=makeHuman(pick([0x0a7d3e,0xffffff,0x1d4f9c,0xc62828,0xf2c230]),0x222222);c.g.position.set(x,y||0,z);c.g.rotation.y=h;S.add(c.g)});
// ---- shader programs. Meshes with the same key share one, so asking for the first of each kind is enough. The card (or the driver, in the background) needs seconds for them all:
// the first round is asked for here and gets ready while the meshes are merged; LOAD.warm asks for what the merge has made
const PROGS=new Set(),drawn=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite,
 progKey=o=>{const m=o.material,g=o.geometry;return Array.isArray(m)||!g?o.uuid:[m.uuid,o.type,+!!o.isInstancedMesh,+!!o.instanceColor,+o.receiveShadow,Object.keys(g.attributes).map(k=>k+g.attributes[k].itemSize),Object.keys(g.morphAttributes)].join()},
 // f for the list in small lots, as many at a time as fit in about 25 ms
 lots=async(L,rt,f)=>{for(let i=0,n=8;i<L.length;){const t=performance.now();R.setRenderTarget(rt);try{f(L.slice(i,i+n))}finally{R.setRenderTarget(null)}i+=n;const d=performance.now()-t;n=d<25?Math.min(256,n*2):d>60?Math.max(1,n>>2):n;await LOAD.breathe()}},
 programs=async(rt,skip)=>{const L=[],wait=[];S.traverse(o=>{if(!drawn(o)||skip&&skip(o))return;const k=progKey(o);if(PROGS.has(k))return;PROGS.add(k);L.push(o)});
  await lots(L,rt,b=>{wait.push(R.compileAsync({traverse:f=>b.forEach(f),traverseVisible(){}},cam,S).catch(()=>{}))});return Promise.all(wait).then(()=>L.length)};
if(!COMP)programs(null,o=>{const m=o.material;return o.isMesh&&!o.isInstancedMesh&&!m.map&&!m.transparent&&!m.vertexColors});// the plain ones get another material below
await LOAD.yield();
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
  const g=G0.userData.solo?G0:G0.clone();for(const a of Object.keys(g.attributes))if(!want.includes(a))g.deleteAttribute(a);g.morphAttributes={};
  const n=g.attributes.position.count;if((m.vertexColors||bake)&&!g.attributes.color)g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));
  if(bake&&(m.color.r!==1||m.color.g!==1||m.color.b!==1)){LIT.copy(m.color);const ca=g.attributes.color;for(let i=0;i<n;i++)ca.setXYZ(i,ca.getX(i)*LIT.r,ca.getY(i)*LIT.g,ca.getZ(i)*LIT.b)}
  {const e=o.matrixWorld.elements;let moved=false;for(let i=0;i<16;i++)if(e[i]!==(i%5?0:1)){moved=true;break}if(moved){g.applyMatrix4(o.matrixWorld);g.computeBoundingSphere()}else if(!g.boundingSphere)g.computeBoundingSphere()}const c=g.boundingSphere.center,cs=tex?TC:GT;
  const k=(tex?'t'+m.uuid:bake?'b'+sig(m,false)+m.vertexColors:'p'+sig(m,true)+m.vertexColors)+'|'+Math.floor(c.x/cs)+','+Math.floor(c.z/cs)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+want.join();
  let b=buckets.get(k);if(!b)buckets.set(k,b={m,bake,tex,want,list:[],cast:o.castShadow,recv:o.receiveShadow});b.list.push(g);drop.push(o)});
 const gone=drop.length;drop.forEach(o=>o.parent.remove(o));drop.length=all.length=0;// the originals can go before their merged copies are made
 // indexed merge (no un-indexing): keeps memory close to the originals
 await LOAD.each([...buckets.values()],b=>{let nv=0,ni=0;for(const g of b.list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const geo=new THREE.BufferGeometry(),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  for(const a of b.want){const by=a==='normal'?[Int8Array,127]:a==='color'&&b.list.every(g=>g.attributes[a].itemSize===3||g.attributes[a].normalized)?[Uint8Array,255]:0;
   if(by){const A=new by[0](nv*4).fill(by[1]);let o=0;for(const g of b.list){const q=g.attributes[a],s=q.array,n=q.count;if(q.normalized&&s instanceof by[0]&&q.itemSize===4)A.set(s,o*4);else for(let i=0;i<n;i++){A[(o+i)*4]=Math.round(Math.max(-1,Math.min(1,q.getX(i)))*by[1]);A[(o+i)*4+1]=Math.round(Math.max(-1,Math.min(1,q.getY(i)))*by[1]);A[(o+i)*4+2]=Math.round(Math.max(-1,Math.min(1,q.getZ(i)))*by[1])}o+=n}geo.setAttribute(a,new THREE.BufferAttribute(A,4,true));continue}
   const w=b.list[0].attributes[a].itemSize,A=new Float32Array(nv*w);let o=0;b.list.forEach(g=>{A.set(g.attributes[a].array,o*w);o+=g.attributes.position.count});geo.setAttribute(a,new THREE.BufferAttribute(A,w))}// normals and colours in 4 bytes each instead of 12
  {let o=0,j=0;for(const g of b.list){const c=g.attributes.position.count;if(g.index){const src=g.index.array;for(let i=0;i<src.length;i++)I[j++]=src[i]+o}else for(let i=0;i<c;i++)I[j++]=i+o;o+=c}}
  geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();let mat=b.m;if(b.bake){mat=b.m.clone();mat.color.setRGB(1,1,1);mat.vertexColors=true}
  const mm=new THREE.Mesh(geo,mat);mm.castShadow=b.cast;mm.receiveShadow=b.recv;S.add(mm);const t={m:mm,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius};(b.tex?TSM:TILES).push(t);gpuWait(geo,1);for(const g of b.list){for(const k in g.attributes)abFree(g.attributes[k].array);if(g.index)abFree(g.index.array)}b.list.length=0});
 window.__merged=[gone,buckets.size]})();// a function of its own: what a bare block with an await in it holds (here every mesh before merging, 100 MB) is never let go
const SMALL=[];function buildSmall(){S.updateMatrixWorld(true);const skip=new Set([...TILES,...TSM].map(t=>t.m));skip.add(skyDome);/* it follows the camera, and is only shown when there is no photographed sky */const keep=[PL.g,PV.car.g,PV.scooter.g,...trains.map(t=>t.g)];S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o)||o.userData.far)return;for(let p=o;p;p=p.parent)if(keep.includes(p))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sp=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(sp.radius>45)return;SMALL.push({o,c:sp.center,r:sp.radius,sign:o.geometry.type==='PlaneGeometry'&&!!o.material.map})})}
// ---- instanced sets (trees, windows, parked scooters...): two steps, both on the CPU, so that the card only gets what can be seen
// 1. every 25 m: the instances near the camera are picked (REPICK), into arrays of the set's own (the candidates)
// 2. whenever the camera has turned 9 degrees or moved 3 m, a quarter of the sets per frame (all at once is 60 buffers, which on a GT 1030 costs 4 ms and drops a picture): of those, the ones inside the view, and the ones whose shadow falls into the shadow box, are copied into the buffer that is drawn (fillSet).
//    The shadow casters come first, so the shadow pass draws just the first `near` rows. Without this, nine out of ten trees sent to the card were behind the camera.
// Sets with other per-instance attributes, and sets that something else rewrites (signals, traffic, people), are left alone; if another writer is detected the set is handed back whole.
// VIEW: the wedge the camera sees, on the map. sees(x,z,r) = a thing of radius r there may be on screen
const VIEW={n:0,jump:false,pa:0,x:1e9,z:1e9,a:0,h:9,all:true,l:[0,0],r:[0,0],upd(){const q=cam.quaternion,dx=-2*(q.x*q.z+q.w*q.y),dy=-2*(q.y*q.z-q.w*q.x),dz=-(1-2*(q.x*q.x+q.y*q.y)),tv=Math.tan(cam.fov*Math.PI/360),den=Math.hypot(dx,dz)-Math.abs(dy)*tv,h=den>.05?Math.atan2(tv*cam.aspect,den):9,a=Math.atan2(dx,dz),p=cam.position;
  const v=Math.abs(a-this.pa);this.pa=a;let da=Math.abs(a-this.a);if(da>Math.PI)da=2*Math.PI-da;const dp=Math.max(Math.abs(p.x-this.x),Math.abs(p.z-this.z));if(da<.157&&Math.abs(h-this.h)<.035&&dp<3)return;this.jump=v>.04||da>.3||dp>8;/* turning too fast to spread the work */
  this.n++;this.a=a;this.h=h;this.x=p.x;this.z=p.z;const w=h+.27;this.all=w>1.5;/* inward normals of the two sides */this.l=[-Math.cos(a+w),Math.sin(a+w)];this.r=[Math.cos(a-w),-Math.sin(a-w)]},
 sees(x,z,r){if(this.all)return true;x-=this.x;z-=this.z;r=-r-5;return x*this.l[0]+z*this.l[1]>r&&x*this.r[0]+z*this.r[1]>r}};
// SHB: the shadow box, seen along the sunlight. has(x,y,z,r) = a thing there may throw a shadow into it
const SHB={slow:1,n:0,k:'',on:false,upd(x,z,sr){const on=R.shadowMap.enabled&&sun.castShadow,k=[on,x,z,sr,SUN.x,SUN.y,SUN.z].join();if(k===this.k)return;this.k=k;this.n++;this.on=on;const d=V.copy(SUN).normalize(),l=Math.hypot(d.x,d.z)||1;this.X=[d.z/l,-d.x/l];/* sideways */this.Y=[-d.y*d.x/l,l,-d.y*d.z/l];/* up */this.x=x;this.z=z;this.r=sr},
 has(x,y,z,r){x-=this.x;z-=this.z;r+=this.r;return Math.abs(x*this.X[0]+z*this.X[1])<r&&Math.abs(x*this.Y[0]+y*this.Y[1]+z*this.Y[2])<r}};
const CUL=[],FARBALL=new THREE.Vector3(0,-1e7,0);
// a set under step 2: {m mesh, M matrices, Cc colours, P x y z of each instance, r radius, idx the candidates or null for the first n}
function cullable(m){const g=m.geometry;if(Object.values(g.attributes).some(a=>a.isInstancedBufferAttribute)||m.onBeforeShadow!==THREE.Object3D.prototype.onBeforeShadow)return false;if(!g.boundingSphere)g.computeBoundingSphere();return g.boundingSphere.radius<60}
function placeSet(s,n){const{m,M}=s,e=m.matrixWorld.elements,b=m.geometry.boundingSphere;let q=0;if(!s.P||s.P.length<n*3)s.P=new Float32Array(Math.ceil(n*1.2)*3);
 for(let i=0;i<n;i++){const o=i*16,x=M[o+12],y=M[o+13],z=M[o+14];s.P[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];s.P[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];s.P[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];for(let a=0;a<12;a+=4)q=Math.max(q,M[o+a]**2+M[o+a+1]**2+M[o+a+2]**2)}
 s.r=(b.center.length()+b.radius)*Math.sqrt(q)*m.matrixWorld.getMaxScaleOnAxis()}
function joinCul(s){const m=s.m;CUL.push(s);s.near=s.k=0;s.mid=new THREE.Vector3();m.onBeforeShadow=()=>{if(!s.dead)m.count=s.near};m.onAfterShadow=()=>{if(!s.dead)m.count=s.k}}
function fillSet(s,force){const{m,M,Cc,P,idx,r}=s,A=m.instanceMatrix.array,B=Cc&&m.instanceColor.array,N=s.n,cast=m.castShadow&&SHB.on;let k=0,h=7;if(!s.F||s.F.length<N)s.F=new Uint8Array(Math.ceil(N*1.2));const F=s.F;
 const put=(i,j)=>{h=Math.imul(h,31)+j|0;if(A.length<(k+1)*16)return;for(let a=k*16,b=j*16,e=b+16;b<e;)A[a++]=M[b++];if(B)for(let a=0;a<3;a++)B[k*3+a]=Cc[j*3+a];k++};
 if(cast)for(let i=0;i<N;i++){const j=idx?idx[i]:i,p=j*3;if(F[i]=SHB.has(P[p],P[p+1],P[p+2],r))put(i,j)}
 s.near=k;for(let i=0;i<N;i++){const j=idx?idx[i]:i,p=j*3;if(!(cast&&F[i])&&VIEW.sees(P[p],P[p+2],r))put(i,j)}
 h=Math.imul(h,31)+s.near|0;if(!force&&h===s.h&&k===s.k)return;s.h=h;s.k=m.count=k;// the same ones as before: nothing to send
 const b=m.boundingSphere||(m.boundingSphere=new THREE.Sphere());b.center.copy(k?s.mid:FARBALL);b.radius=k?1e6:0;/* three's own test is all or nothing; the middle still decides the drawing order */if(k)sendRows(m,k)}
const middle=(s,n)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9,e=1e9,f=-1e9;for(let i=0;i<n;i++){const p=(s.idx?s.idx[i]:i)*3,x=s.P[p],y=s.P[p+1],z=s.P[p+2];if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y;if(z<e)e=z;if(z>f)f=z}if(n)s.mid.set((a+b)/2,(c+d)/2,(e+f)/2)};
const SIM=[];function buildSIM(){const ex=new Set([...WIN.map(w=>w.m),...SIGL]),keep=[PL.g,PV.car.g,PV.scooter.g,...trains.map(t=>t.g)];
 S.traverse(o=>{if(!o.isInstancedMesh||o.count<24||o.instanceMatrix.usage!==THREE.StaticDrawUsage||ex.has(o))return;for(let q=o;q;q=q.parent)if(keep.includes(q)||q.userData.dynamic)return;
  const all=o.count,s={m:o,all,n:0,M:o.instanceMatrix.array.slice(0,all*16),Cc:o.instanceColor?o.instanceColor.array.slice(0,all*3):null,idx:new Int32Array(all),ver:-1};
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();placeSet(s,all);o.computeBoundingSphere();o.computeBoundingBox();// from all instances: three computes these lazily, and a sphere taken while few instances are kept would cull the set for good
  s.cull=cullable(o)&&o.frustumCulled;if(s.cull){joinCul(s);s.mid.copy(o.boundingSphere.center)}SIM.push(s)})}
// another writer has touched the set since we did: give it back whole and never touch it again
const taken=s=>{const o=s.m;if(s.dead)return true;if(s.ver<0||o.instanceMatrix.version===s.ver)return false;s.dead=true;o.instanceMatrix.array.set(s.M);if(s.Cc)o.instanceColor.array.set(s.Cc);s.near=s.k=o.count=s.all;o.boundingSphere=null;sendRows(o,s.all);return true};
// a thing a few pixels high is not worth a corner of the card: its reach goes by its size (0.7 m: 280 m, 5 m and more: as far as one can see)
const REACH=r=>Math.max(140,r*400);
function pickSim(s,fx,fz,D){if(taken(s))return;D=Math.min(D,REACH(s.r));const P=s.P;let k=0;for(let i=0;i<s.all;i++)if(Math.abs(P[i*3]-fx)<D&&Math.abs(P[i*3+2]-fz)<D)s.idx[k++]=i;s.n=k;
 if(s.cull)fillSet(s,true);else{const o=s.m,A=o.instanceMatrix.array,C=s.Cc&&o.instanceColor.array;for(let i=0;i<k;i++){const j=s.idx[i];for(let a=i*16,b=j*16,e=b+16;b<e;)A[a++]=s.M[b++];if(C)for(let a=0;a<3;a++)C[i*3+a]=s.Cc[j*3+a]}o.count=k;sendRows(o,k)}
 s.ver=s.m.instanceMatrix.version}
let culV=-1,culS=-1;const CULQ=[];function cullSets(now){if(culV!==VIEW.n||culS!==SHB.n){const sh=culS!==SHB.n,vw=culV!==VIEW.n;if(vw&&VIEW.jump)now=true;culV=VIEW.n;culS=SHB.n;for(const s of CUL)if(!s.wait&&(vw||sh&&s.m.castShadow)){s.wait=true;CULQ.push(s)}cullSets.k=Math.ceil(CULQ.length/4)}
 for(let k=now?1e9:cullSets.k;k>0&&CULQ.length;k--){const s=CULQ.shift();s.wait=false;if(!s.idx||!taken(s)){fillSet(s);s.ver=s.m.instanceMatrix.version}}}
// Which instances are near enough to draw is picked again every 25 m. On a train that is once a second and all sets together take 30-50 ms, which showed as a
// jerk: so the sets are worked through a few per frame. After a jump (tour, teleport, first frame) everything is done at once.
const sendRows=(m,n)=>{for(const[a,k]of[[m.instanceMatrix,16],[m.instanceColor,3]])if(a){a.clearUpdateRanges();if(n)a.addUpdateRange(0,n*k);a.needsUpdate=true}};// only the rows in use go to the card
const pickWin=(w,fx,fz,view)=>{let n=0;const r1=Math.min(w.r1===1e9?view*(QN==='low'?.6:.7):view,w.r1,w.cul&&w.cul.r?Math.max(w.r0+60,REACH(w.cul.r)):1e9);const hit=[];for(const L of w.more?[w.list,...w.more.values()]:[w.list])if(L.a){const{n:N,k,a}=L;for(let i=0;i<N*k;i+=k){const d=Math.max(Math.abs(a[i]-fx),Math.abs(a[i+1]-fz));if(d<r1&&d>=w.r0)hit.push(a.subarray(i,i+k))}}else for(const it of L){const d=Math.max(Math.abs(it[0]-fx),Math.abs(it[1]-fz));if(d<r1&&d>=w.r0)hit.push(it)}n=hit.length;const m=w.m;if(n>m.instanceMatrix.count)winGrow(m,Math.ceil(n*1.25));for(let i=0;i<n;i++)w.set(hit[i],i,m);
 if(w.cul===undefined)w.cul=cullable(m)&&m.frustumCulled?{m,M:new Float32Array(0),Cc:null,idx:null}:null,w.cul&&joinCul(w.cul);const s=w.cul;
 if(!s){m.count=n;m.boundingSphere=null;/* three keeps the first sphere; the set has moved, so let it recompute */sendRows(m,n);return}
 const A=m.instanceMatrix.array,C=m.instanceColor&&m.instanceColor.array;if(s.M.length<n*16)s.M=new Float32Array(Math.ceil(n*1.2)*16);s.M.set(A.subarray(0,n*16));if(C){if(!s.Cc||s.Cc.length<n*3)s.Cc=new Float32Array(Math.ceil(n*1.2)*3);s.Cc.set(C.subarray(0,n*3))}s.n=n;placeSet(s,n);middle(s,n);fillSet(s,true)};
const REPICK={x:1e9,z:1e9,q:[],start(x,z,view){Object.assign(this,{x,z,view});this.q=[...WIN,...SIM]},run(ms){const T=performance.now(),{x,z,view,q}=this;while(q.length){const s=q.pop();s.set?pickWin(s,x,z,view):pickSim(s,x,z,view*(QN==='low'?.6:.7));if(performance.now()-T>ms)return}}};
// ---- three works out the position of every object again for every picture: 5,000 objects, of which about 30 move. After loading only the ones known to move are done each time (MOVERS.live).
// The rest is looked over in turns, 60 a frame, so within about a second and a half anything that does move is noticed, and from then on it is live. New objects are done when they first turn up.
// Something that jumps now and then should not wait for that: mark it with userData.dynamic, or call o.updateMatrixWorld(true) after moving it.
const MOVERS={live:new Set(),i:0,on:false,found:[],m:new THREE.Matrix4(),
 moved(o){this.m.copy(o.matrix);o.updateMatrix();if(!this.m.equals(o.matrix))return true;for(const c of o.children)if(this.moved(c))return true;return false},
 start(){const L=[PL.g,PV.car.g,PV.scooter.g,skyDome,glowPts,sun,sun.target,hemi,...trains.map(t=>t.g)];for(const c of S.children){c.userData.seen=true;let d=L.includes(c);const flat=!c.children.length&&!c.position.lengthSq()&&!c.rotation.x&&!c.rotation.y&&!c.rotation.z;/* its numbers are places on the map: `dynamic` there only means "do not merge" */if(!d&&!flat)c.traverse(o=>{if(o.userData.dynamic||!o.matrixAutoUpdate||o.isSkinnedMesh)d=true});if(d)this.live.add(c)}this.on=true},
 run(){const C=S.children,n=C.length;for(const c of C)if(!c.userData.seen){c.userData.seen=true;c.updateMatrixWorld(true)}
  for(let k=Math.min(60,n);k--;){const c=C[this.i=(this.i+1)%n];if(!this.live.has(c)&&this.moved(c)){this.live.add(c);this.found.push(c)}}
  for(const c of this.live)if(c.parent===S)c.updateMatrixWorld();else{this.live.delete(c);delete c.userData.seen}}};
S.updateMatrixWorld=function(force){if(MOVERS.on&&!force)MOVERS.run();else THREE.Scene.prototype.updateMatrixWorld.call(this,force)};
// ---- high quality adjusts itself to the machine, without a reload (measured on a GT 1030: shadows every frame 7-13 ms, AO and bloom 5-10 ms).
// tier 0: everything · 1: shadows redrawn now and then, as on mid · 2: no AO/bloom, edge smoothing instead · 3: mid view distances and a little less resolution
// The tier that holds is remembered, so the next visit starts there. It only goes up again after a long smooth stretch, one try per visit.
const TIER={n:0,up:0,lock:false,set(n,save=true){n=Math.max(0,Math.min(3,n));this.n=n;QP.shEvery=n?.4:.016;const o=n>1&&!!FXAA;if(FXAA)FXAA.on=o;QP.view=n>2?700:1100;QP.traffic=n>2?450:900;winV=0;shT=-1e9;
  PR=Math.min(devicePixelRatio,n>2?.85:n>1?1:n?1.25:QP.pr);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR);if(save)QSTORE.set('tc3dStep',String(n))},
 // on the last tier a full 60 can still be just out of reach: a card that needs 17 ms instead of 16 drops pictures in bursts, which is felt more than a lower number. Two bad spells in a row (one picture in 25 late) take a little resolution, 40 s without any give it back, once
 bad:0,good:0,drop(q){if(this.n<3){this.bad=q>.06?this.bad+1:0;if(this.bad>1){this.bad=this.ok=0;this.set(this.n+1)}return}this.bad=q>.04?this.bad+1:0;this.good=q<.005?this.good+1:0;let v=PR;if(this.bad>1&&PR>.7){v=Math.max(.7,PR-.075);this.bad=0}else if(this.good>20&&PR<.85&&!this.back){v=Math.min(devicePixelRatio,.85);this.back=1;this.good=0}if(v!==PR){PR=v;R.setPixelRatio(PR)}}};
let last=performance.now(),t0=last;let shX=0,shZ=0,winT=-1e9,winX=1e9,winZ=1e9,winV=0,shT=0,fpsN=0,fpsT=0,fpsD=0,slowN=0,slowF=0,slowT=0;setOrbitCam();
// (stored as tc3dStep since 2026-12-28: what the older name tc3dTier holds may come from a covered window)
if(QN==='high'){const v=QSTORE.get('tc3dStep');TIER.lock=/!$/.test(v||'');/* '0!' in storage holds a tier: used by the tests */TIER.set(v?parseInt(v):gpuQuality(GPU.name)==='high'?0:2,false)}
// districts built later (core/chunks.js) can bring more items than the buffers were made for
function winGrow(m,n){m.dispose();m.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16);if(m.instanceColor)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3)}
// landmarks and other single meshes too large for SMALL and in no tile: they were drawn at any distance, from the platforms down the whole railway. Switched by layer, because some switch `visible` themselves
const FARM=[];function farShow(view){const p=cam.position;if(!FARM.built){FARM.built=1;const skip=new Set([...TILES,...TSM,...SMALL.map(s=>({m:s.o}))].map(t=>t.m));for(const g of[PL.g,PV.car.g,PV.scooter.g,...trains.map(t=>t.g)])g.traverse(o=>skip.add(o));
  S.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||skip.has(o)||o.userData.far||o.userData.cell||o.layers.mask!==1||!g.boundingSphere)return;const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(s.radius>40&&s.radius<500)FARM.push({o,c:s.center,r:s.radius})})}
 for(const f of FARM)if(!f.deck||!DECK.on)f.o.layers.mask=Math.hypot(f.c.x-p.x,f.c.z-p.z)-f.r*2<view+150?1:0}
// standing on a platform of 臺中車站 the deck hides the hall and the street floor below, except round the stairs: those rooms (90 draws), their furniture and the people in them are left out
const DECK={on:false,L:null,under:(x,y,z)=>DECK.on&&y<12.5&&x>95&&x<299&&z>15&&z<73,
 upd(){const p=cam.position,v=LOAD.done&&p.y>15&&p.y<24&&p.z>14&&p.z<74&&p.x>-15&&p.x<325&&(p.x<101||p.x>174);if(v===this.on)return;
  if(!this.L){this.L=[];const f=S.getObjectByName('station_hall_floor');if(f)for(const o of f.parent.children)if(o.isMesh&&o.geometry.boundingBox&&o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).max.y<12.6)this.L.push(o);for(const q of FARM)if(this.L.includes(q.o))q.deck=1}
  this.on=v;for(const o of this.L)o.layers.mask=v?0:1;propC.x=1e9}};
// which small things, details, blocks and cars are on show round a place
function nearShow(fx,fz,view){if(!SMALL.length)buildSmall();{const hq=QN==='high',t3=hq&&TIER.n>2,base=t3?220:hq?320:QN==='mid'?170:110,sb=t3?115:hq?140:QN==='mid'?100:70;SMALL.forEach(s=>{const d=cam.position.distanceTo(s.c);s.o.visible=s.sign?d<sb+s.r*6:d<base+s.r*35});TSM.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<base*1.6})}// signs are unreadable beyond ~100 m
   TILES.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<view+150});if(LOAD.done)farShow(view);trafficWindow(fx,fz,Math.min(view,QP.traffic))}
// what the first picture of a room needs besides the houses: moving things in their places, and the visitor and both vehicles in front of the camera
// step 0: people and trains, 1: cars and what is near, 2: the visitor in front of the camera, 3: hidden again
function rehearse(n){if(n===0){moveTrains(0);moveNPC(.01);return}if(n===1){moveTraffic(.01);nearShow(cam.position.x,cam.position.z,QP.view);cullSets(true);cullProps();return}const on=n===2,w=[PL.g,PV.car.g,PV.scooter.g];
 const d=cam.getWorldDirection(new THREE.Vector3());for(const g of w){g.visible=on;if(on){g.position.copy(cam.position).addScaledVector(d,6);g.position.y-=1.4;g.updateMatrixWorld(true)}}}
function loop(now){const real=Math.min(1,(now-last)/1000),dt=Math.min(.1,real);last=now;
 if(AREA.gone&&ROOMS)return;if(LOAD.done&&ROOM&&ROOM.back){AREA.follow();requestAnimationFrame(loop);return}
 if(ROOMS&&LOAD.done)$('stick').hidden=!(mode==='walk'&&mobile)||MENU.open||MENU.busy||GARAGE.open;
 if(MENU.open&&LOAD.done){t0+=real*1000;requestAnimationFrame(loop);return}// nothing is drawn behind the menu
 if(GARAGE.open){t0+=real*1000;SHARP.off();GARAGE.draw(dt);requestAnimationFrame(loop);return}// nor behind the car showroom
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.d),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.position.lerpVectors(tween.fp,tween.tp,e);cam.quaternion.copy(tween.fq).slerp(tween.tq,e);if(k>=1)tween=null}
 else if(mode==='fly')setOrbitCam();
 moveTrains(window.__ft??(now-t0)/1000);if(mode==='walk'){if(!AREA.wait)walk(dt)}else if(!LFM||mode!=='walk')liftDraw();
 VIEW.upd();DECK.upd();moveTraffic(dt);updateSignals(performance.now()/1000);trainHUD();sitHUD();moveNPC(dt);if(mode==='walk')drawMini();else{PL.g.visible=PV.car.g.visible=PV.scooter.g.visible=false}
 const fx=mode==='fly'?orbit.tx:cam.position.x,fz=mode==='fly'?orbit.tz:cam.position.z;
 // mid quality redraws shadows only now and then: the shadow box moves in 8 m steps, so between redraws shadows stay put instead of sliding
 const st=(TRD.tr&&QN==='mid'?40:8)*SHB.slow,sx=QP.shEvery?Math.round(fx/st)*st:fx,sz=QP.shEvery?Math.round(fz/st)*st:fz;/* on a train 8 m would mean three redraws a second */sun.target.position.set(sx,0,sz);{const sr=mode==='fly'?180:QN==='high'?55:80,sc=sun.shadow.camera;if(sc.right!==sr){sc.left=sc.bottom=-sr;sc.right=sc.top=sr;sc.updateProjectionMatrix()}}skyDome.position.copy(cam.position);S.fog.density=FOGD*(mode==='fly'?.55:1);sun.position.set(sx+SUN.x,SUN.y,sz+SUN.z);SHB.upd(sx,sz,sun.shadow.camera.right);
 if(CHUNKS.step&&SMALL.length)CHUNKS.step(cam.position.x,cam.position.z,cam.position.y);
 if(now-winT>700){winT=now;if(LOAD.done)AREA.edge();const view=mode==='fly'?Math.max(QP.view,orbit.r*(QN==='high'?1.4:1.05)):QP.view;
  if(Math.hypot(fx-winX,fz-winZ)>25||Math.abs(view-winV)>60){winX=fx;winZ=fz;winV=view;if(!SIM.built){SIM.built=1;buildSIM()}const far=Math.hypot(fx-REPICK.x,fz-REPICK.z)>120||!LOAD.done||mode!=='walk';REPICK.start(fx,fz,view);if(far&&!LOAD.hold)REPICK.run(1e9)}
  nearShow(fx,fz,view)}
 if(REPICK.q.length)REPICK.run(2);cullSets(!LOAD.done||mode!=='walk');
 if(QP.shEvery&&!CULQ.length&&(now-shT>QP.shEvery*2500*SHB.slow||sx!==shX||sz!==shZ)){shT=now;shX=sx;shZ=sz;R.shadowMap.needsUpdate=true}
 // a window covered by another one is drawn once a second by the browser: that pause, and the seconds counted before it, say nothing about the machine
 const covered=real>.7;if(covered)slowF=slowT=fpsN=fpsT=0;
 if(ROOMS&&ROOMS.next)slowF=slowT=fpsN=fpsT=0;// building underneath: says nothing about this machine
 // quality was picked for the visitor and it is still too slow soon after loading: go one step down and reload (a choice made with the button is never overridden)
 if(LOAD.done&&!covered&&QAUTO&&QN==='mid'&&now-t0>6000&&now-t0<90000){slowF++;slowT+=real;if(slowT>2.5){slowN=slowF/slowT<20?slowN+1:0;slowF=slowT=0;if(slowN>=4){QSTORE.set('tc3dAuto','low');slowN=-1e9;MENU.keep();location.reload()}}}
 if(LOAD.done&&!covered&&!document.hidden){fpsN++;fpsT+=real;if(real>.028)fpsD++}if(TIER.lock)fpsT=0;if(QN==='high'&&fpsT>2){const fps=fpsN/fpsT,lost=fpsD/fpsN;fpsN=fpsT=fpsD=0;TIER.drop(lost);if(fps<48&&TIER.n<3){TIER.set(TIER.n+1);TIER.ok=0}else if(fps<26&&PR>.7){PR=.7;R.setPixelRatio(PR)}else if(fps>57&&TIER.n&&!TIER.up&&(TIER.ok=(TIER.ok||0)+1)>30){TIER.up=1;TIER.set(TIER.n-1)}}
 else if(fpsT>2.5){const fps=fpsN/fpsT;fpsN=0;fpsT=0;
  // still slow at the lowest resolution: shorten the view distance, then drop shadows (no reload needed)
  if(fps<26&&PR<=.75){SHARP.max=1.5;if(QP.view>360){QP.view=Math.round(QP.view*.75);QP.traffic=Math.min(QP.traffic,QP.view);winV=0}else if(SHB.slow<3)SHB.slow++;/* shadows are redrawn less often; switching them off would mean new programs for every material, a stop of a second or two on a phone */}
  if(FXAA)FXAA.on=FXAA.on?fps>38:fps>57;// smoothing only when there is time for it
  SHARP.spare(fps);const top=Math.min(devicePixelRatio,QP.pr+SHARP.extra);
  if(fps<28&&PR>.75){PR=Math.max(.75,PR-.2);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}else if(PR>top||fps>55&&PR<top){PR=Math.min(top,PR+.1);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}}
 cullLabels(now);cullProps();
 if(LOAD.hold)return;/* LOAD.warm wants everything placed but not drawn */gpuFlush(3);if(COMP&&TIER.n<2)COMP.render();else if(!SHARP.run(now)){R.render(S,cam);if(FXAA&&FXAA.on)FXAA.run()}requestAnimationFrame(loop)}// started by LOAD.finish below
// FPS panel, bottom left (button FPS in the bar, remembered): pictures a second · the slowest one · late pictures in the last 10 s · quality, step and resolution
const FPS={el:$('fps'),on:QSTORE.get('tc3dFps')!=='off',set(v){this.on=v;$('bFps').classList.toggle('on',v);this.el.hidden=!v},
 start(){this.set(this.on);$('bFps').onclick=()=>{this.set(!this.on);QSTORE.set('tc3dFps',this.on?'on':'off')};let n=0,t=performance.now(),l=t,mx=0,late=0;const Q=[];
  const f=a=>{const d=a-l;l=a;n++;if(d>28&&d<1000)late++;mx=Math.max(mx,d);if(a-t>1000){if(this.on){const fps=n*1000/(a-t);Q.push(late);if(Q.length>10)Q.shift();const k=Q.reduce((p,q)=>p+q,0);
    this.el.textContent=`${fps.toFixed(0)} FPS　最慢 ${mx.toFixed(0)} ms　10 秒內頓 ${k} 次　${{high:'高',mid:'中',low:'低'}[QN]}${QN==='high'?TIER.n:''} ×${PR.toFixed(2)}`;this.el.style.color=fps<30||mx>150?'#ff8a7a':fps<50||mx>50?'#ffd36b':'#8df59a';this.el.hidden=MENU.open||GARAGE.open}
    n=0;t=a;mx=0;late=0}requestAnimationFrame(f)};requestAnimationFrame(f)}};FPS.start();

// test hook used by test.mjs
const TESTHOOK={GARAGE,FPS,DECK,FARM,get PR(){return PR},SHARP,TXT,HERO,SIT:{SIT,SITP,down:sitDown,up:sitUp,hud:sitHUD,seats:TRIN.seats,cam},TRAINS:{list:trains,RIDER,TRD,TPF,TDW,CARL_,carP,carL,trDoors,keys,trainWalk,moveTrains,trainHUD,walk,useDoor,wait(n,k=20){const p=TPF.list.find(q=>q.id===n);const d=p.st.t-k-p.tr.t;for(const g of p.tr.grp||[p.tr])g.t=(g.t+d+g.T)%g.T},btn:()=>trBtn},R,S,CHUNKS,TIER,MOVERS,VIEW,CUL,SIM,WALK,COL,OCOL,LIFTS,STAIRS,get NPCPOS(){const m=new THREE.Matrix4(),v=new THREE.Vector3();torsoIM.getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.y,v.z]},get CAR(){const f=FLEET.find(f=>f.act.length);const m=new THREE.Matrix4(),v=new THREE.Vector3();f.meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.z]},get SCO(){const m=SCF.act.find(m=>m.cv>3)||SCF.act[0];movePos(m);return[V.x,V.z,Math.atan2(Q.y,Q.w)*2]},get SIGH(){return SIGH},get STREET(){return{PCAR,PKP,MOV,BLD,CARROAD,JN,RD,LAMPS,SIGJ,SIGH,SIGP,DRV,MEDTREE,SHRUB,TACT,GRATE,FENCEP,ZEBRA,MAJOR,kitArea,inHand,inTraffic,roadsAt,onGap}},tour:i=>{setMode('tour');go(i)},walk:i=>{setMode('walk');walkAt(POIS[i].walk)},night:setNight,setMode,cam,view:(p,l)=>{setMode('shot');tween=null;cam.position.set(...p);cam.lookAt(...l)},get POIS(){return POIS},get TRF2(){return TRF2&&{hole:TRF2.hole,w:[TRF2.toW(TRF2.hole[0]-3,(TRF2.hole[2]+TRF2.hole[3])/2),TRF2.toW(TRF2.hole[1],(TRF2.hole[2]+TRF2.hole[3])/2)]}},yaw:v=>{yaw=v},look:v=>{yaw=v},shift:(x,z)=>{pos.x+=x;pos.z+=z;if(ride){DV.x+=x;DV.z+=z}},walkTo:(x,y,z,yw)=>{setMode('walk');walkAt([x,y,z,yw])},get DRIVE(){return{get ride(){return ride},DV,PV,HERO,setRide,others,solidPush,offRoad,outline,nearLane,kerbSpot,drive,keys,EDGE,RD,DRV}},get POS(){return[pos.x,pos.y,pos.z]},get TR(){return trains.map(t=>({vis:t.g.visible,T:+t.T.toFixed(0),head:[t.g.children[0].position.x,t.g.children[0].position.z].map(v=>+v.toFixed(1)),tail:[t.g.children[7].position.x,t.g.children[7].position.z].map(v=>+v.toFixed(1))}))},sim:(n,dt=1/30)=>{keys.KeyW=true;const tr=[];for(let i=0;i<n;i++){walk(dt);if(i%15===14)tr.push([pos.x,pos.y,pos.z].map(v=>+v.toFixed(1)))}keys.KeyW=false;return tr}}
// ---- end of loading: wait for the last file, compile every material, draw real frames under the cover, then lift it
// every static mesh gives up its CPU copy once it is on the GPU; the spheres and boxes three would work out later from the numbers are taken first
const gpuAll=async()=>{for(const l of[ZCAGE,ZHOOD,ZFR,ACU,WTANK]){const p=packRows(l);let u=0;for(const w of WIN)if(w.list===l){w.list=p;u=1}if(u)l.length=0}
 const seen=new Set(GPUQ),all=[];S.traverse(o=>{all.push(o)});await LOAD.each(all,o=>{const g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||!g||seen.has(g))return;seen.add(g);const A=[...Object.values(g.attributes),g.index].filter(Boolean);if(Object.keys(g.morphAttributes).length||A.some(a=>a.isInstancedBufferAttribute||!a.onUpload||!a.array||a.usage!==THREE.StaticDrawUsage))return;/* per-instance numbers may be rewritten (signals, station chairs) */
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();gpuWait(g)});while(GPUQ.length||TEXQ.length)await LOAD.yield()};
// first use of a mesh compiles its program and uploads its textures: done for all of them in one frame it blocks a phone for so long that the browser offers to close the page.
// So the programs are requested in small lots, and then the first view is drawn in small lots (the rest is on an empty layer), shadows included. The target only has to match the real one in kind, not in size
LOAD.warm=async()=>{const rt=COMP&&TIER.n<2?new THREE.WebGLRenderTarget(64,64,{type:THREE.HalfFloatType}):null,nap=ms=>new Promise(r=>setTimeout(r,ms));
 await Promise.race([programs(rt),nap(12000)]);
 for(const p of R.info.programs){p.getUniforms();p.getAttributes()}/* what a program costs at its first use */await LOAD.yield();
 LOAD.hold=true;SIM.built=1;buildSIM();await LOAD.yield();last=performance.now();loop(last);LOAD.hold=false;await LOAD.yield();while(REPICK.q.length){REPICK.run(30);await LOAD.yield()}
 // sets with nothing in them now (the inside of the trains, near cars and people) would be met for the first time while walking, which is a stop: one empty copy of each is drawn too
 const none=[];S.traverse(o=>{if(o.isInstancedMesh&&!o.count&&o.instanceMatrix.count){none.push([o,o.visible,o.frustumCulled]);o.count=1;o.visible=true;o.frustumCulled=false}});
 const see=[],keep=[];S.traverseVisible(o=>{if(drawn(o)){see.push(o);keep.push(o.layers.mask)}});see.forEach(o=>{o.layers.mask=0});let k=0;
 try{await lots(see,rt,b=>{b.forEach((o,i)=>{o.layers.mask=keep[k+i]});if(R.shadowMap.enabled)R.shadowMap.needsUpdate=true;R.render(S,cam);b.forEach(o=>{o.layers.mask=0});k+=b.length})}finally{see.forEach((o,i)=>{o.layers.mask=keep[i]});for(const[o,v,f]of none){o.count=0;o.visible=v;o.frustumCulled=f}if(rt)rt.dispose()}};
LOAD.finish=async()=>{const nap=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(r)),T0=performance.now(),late=()=>performance.now()-T0>45000;
 while(!late()&&(LOAD.mgr||LOAD.busy||performance.now()-LOAD.idle<150)){LOAD.show(Math.min(.93,LOAD.p+.004),'下載貼圖與模型');await nap(50)}
 await gpuAll();if(SLIM)await LOAD.sweep(3);LOAD.show(.94,'準備畫面');{const d=AREA.at&&DISTRICTS.find(d=>d.id===AREA.at.d);if(d)MENU.aim(d,AREA.at)}if(LOAD.back&&CHUNKS.step)while(CHUNKS.step(cam.position.x,cam.position.z,cam.position.y,LOAD.slice,true))await LOAD.yield();try{await LOAD.warm()}catch(e){console.warn(e)}
 last=performance.now();requestAnimationFrame(loop);if(R.shadowMap.enabled)R.shadowMap.needsUpdate=true;for(let i=0;i<3;i++){LOAD.show(.96+i*.01,'準備畫面');await frame()}
 {const t=performance.now();let n=0;for(let l=await frame(),p=0;n<3&&performance.now()-t<4000;){const a=await frame(),d=a-l;n=d<120||d<p*1.25&&d>p*.8?n+1:0;p=d;l=a}}// the first frames upload textures: lift the cover once they run evenly, also when that is slowly
 LOAD.show(1,'完成');KTX.rest();t0=performance.now();LOAD.done=true;MOVERS.start();if(LOAD.tried)LOAD.tried();window.__t=TESTHOOK;LOAD.el.classList.add('done');setTimeout(()=>LOAD.el.remove(),550);MENU.ready();skyRest()};
LOAD.finish();
