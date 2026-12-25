// ---------- street fronts near the camera: one batched draw for the solid parts, one for the glass (models: gen/shopfront_models.js, places: ZFU) ----------
if(QN!=='low'&&SFM.length){const HI=QN==='high',DMAX=HI?62:40,CAP=HI?170:100,ITEMS=SFM.items,ICAP=HI?420:260,W0=packRows(ZFU);ZFU.length=0;
 const nv=(k,L)=>L.reduce((s,m)=>s+(m[k]?m[k].attributes.position.count:0),0),ni=(k,L)=>L.reduce((s,m)=>s+(m[k]?m[k].index.count:0),0);
 const vs=sh=>{sh.uniforms.sfD=SFU.d;sh.uniforms.sfN=SFU.n;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aFx;varying vec2 vFx;varying vec3 vSF,vSM;').replace('#include <color_vertex>',`vColor=vec4(color,1.);
#ifdef USE_BATCHING_COLOR
if(aFx.y>.5)vColor.rgb*=getBatchingColor(getIndirectIndex(gl_DrawID)).rgb;
#endif
vFx=aFx;`).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat sfFar=smoothstep(5.,16.,distance((batchingMatrix*vec4(position,1.)).xyz,cameraPosition));if(abs(aFx.y-.3)<.1&&normal.z<.9)vColor.rgb*=mix(.7,.93,sfFar);if(abs(aFx.y-.3)<.1)objectNormal=normalize(mix(objectNormal,vec3(0.,.12,1.),sfFar));').replace('#include <project_vertex>','#include <project_vertex>\nvSM=position;{vec4 q=batchingMatrix*vec4(position.xy,0.,1.);vSF=q.xyz;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vFx;varying vec3 vSF,vSM;uniform float sfD,sfN;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(distance(vSF,cameraPosition)>=sfD)discard;')
   // house walls: small tiles with joints, each a little different
   .replace('#include <color_fragment>',`#include <color_fragment>
if(vFx.y>.5){vec2 c=vSM.xy/vec2(.21,.07);c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c),w=fwidth(c)+1e-4,j=smoothstep(vec2(0.),w+vec2(.035,.1),f)*smoothstep(vec2(0.),w+vec2(.035,.1),1.-f);float k=clamp(1.4-max(w.x,w.y)*1.6,0.,1.);diffuseColor.rgb*=mix(1.,(.72+.28*j.x*j.y)*(.94+.12*fract(sin(dot(floor(c),vec2(12.99,78.23)))*43758.5)),k);}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vFx.x*sfN;')};
 const solidM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.05});solidM.onBeforeCompile=vs;solidM.customProgramCacheKey=()=>'sfsolid';
 const glassM=new THREE.MeshStandardMaterial({color:0xaec4cc,roughness:.06,metalness:.1,transparent:true,opacity:.2,depthWrite:false,vertexColors:true});glassM.onBeforeCompile=vs;glassM.customProgramCacheKey=()=>'sfglass';
 const mk=(k,mat,L,cap)=>{const m=new THREE.BatchedMesh(cap,nv(k,L),ni(k,L),mat),id=L.map(q=>q[k]?m.addGeometry(q[k]):-1),first=id.find(i=>i>=0);m.frustumCulled=false;/* but each front or thing by itself is: half of them are behind the camera */m.sortObjects=false;m.geometry.index.setUsage(THREE.DynamicDrawUsage);/* keeps core/loop.js from freeing the arrays, which BatchedMesh reads on every draw */m.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);m.geometry.boundingBox=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(),new THREE.Vector3(1e5,1e5,1e5));/* follows the camera: never hidden as a small far object */m.castShadow=false;m.receiveShadow=true;m.userData.dynamic=true;for(let i=0;i<cap;i++){m.addInstance(first);m.setVisibleAt(i,false)}S.add(m);return{m,id}};
 const O=mk('o',solidM,[...SFM,...ITEMS],CAP+ICAP),L=mk('g',glassM,SFM,CAP);L.m.renderOrder=2;
 // soft shade on the floor under the things
 const SHB=ITEMS.map(q=>{q.o.computeBoundingBox();const b=q.o.boundingBox;return[(b.min.x+b.max.x)/2,Math.max(.05,b.min.z)/2+Math.min(.75,b.max.z)/2,Math.min(1.5,b.max.x-b.min.x)*1.25,(Math.min(.75,b.max.z)-Math.max(.05,b.min.z))*1.45]}),shT=ctex(64,64,k=>{const g=k.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.55,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,64,64)}),
  SH=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),ICAP);SH.count=0;SH.frustumCulled=false;SH.userData.dynamic=true;SH.renderOrder=1;S.add(SH);const M2=new THREE.Matrix4();
 for(const q of[...SFM,...ITEMS]){q.o.dispose();if(q.g)q.g.dispose()}
 const X=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(),M=new THREE.Matrix4(),K=new THREE.Color(),K1=new THREE.Color(1,1,1);let px=1e9,pz=1e9,pn=-1,tod=null;
 // what stands in front of a unit: chosen by its trade, always the same for the same address. Worked out once per unit, then kept while it is near
 const WANT=[[10,7,1,2],[10,9,7,6],[12,7],[5,4,0,11,5],[12,1,10],[9,7,14],[1,11,3,12],[14,9,10],[11,7,9,12],[1,11,3],[4,5,11,0],[6,7,1],[10,7,6,2],[10,2,7],[10,9,4],[5,4,11,1],[1,2,3,8,6,13],[2,0,14,10,8],[6,1,8,15,3],[13,1,3,2],[2,7,0,14],[1,8,2,12,15],[10,0,9,7],[9,10,0,14]],MEMO=new Map();let nItem=0;
 const things=(a,o)=>{const key=a[o]*8191+a[o+1];let R=MEMO.get(key);if(R)return R;if(MEMO.size>1500)MEMO.clear();R=[];MEMO.set(key,R);const nx=a[o+3],nz=a[o+4],w=a[o+5],q=a[o+7],D=a[o+12],h=(i,k)=>zh(a[o]+i*3.7,a[o+1]-i,k),arc=Math.abs(D),L=WANT[q];if(w<2.6)return R;
  const put=(x,off,k,turn)=>{const px=a[o]+nz*x+nx*off,pz=a[o+1]-nx*x+nz*off;let y=.176;if(!arc){for(const s of[.1,.95])if(roadsAt(px+nx*s,pz+nz*s,.1))return;y=surfaceY(px+nx*.3,pz+nz*.3)}R.push([new THREE.Matrix4().makeRotationY(Math.atan2(nx,nz)+turn).setPosition(px,y,pz),SFM.length+k])};
  const slots=q===16?[2.35,3.3]:q===21?[.75,1.75]:[.62,3.38],off=arc?.43:.28;let last=-1;
  slots.forEach((s,i)=>{if(h(i,61)>(arc?.62:.5))return;let k=L[Math.floor(h(i,62)*L.length)];if(k===last)k=L[(L.indexOf(k)+1)%L.length];last=k;put(s*w/4,off,k,(h(i,63)-.5)*.16)});
  // room by the columns when no scooters stand there: a plant, a stack of stools or a chair looking out
  if(D>2.4&&h(5,64)<.5)put((h(6,65)<.5?.3:.7)*w,D-1.25,[1,3,6,4,15][Math.floor(h(7,66)*5)],(h(8,67)-.5)*.2);return R};
 const pick=(x,z)=>{const near=[],R=DMAX+4,scan=l=>{const a=l.a,k=l.k;for(let i=0,o=0;i<l.n;i++,o+=k){const w=a[o+5]/2,cx=a[o]+a[o+4]*w,cz=a[o+1]-a[o+3]*w,d=(cx-x)*(cx-x)+(cz-z)*(cz-z);if(d<R*R)near.push([d,a,o])}};scan(W0);for(const c of CHUNKS.cells.values())if(c.state===2&&c.items&&c.items[5])scan(c.items[5]);
  near.sort((p,q)=>p[0]-q[0]);SFU.d.value=near.length>CAP?Math.sqrt(near[CAP][0])-6:DMAX;
  for(let i=0;i<CAP;i++){const e=near[i];if(!e){O.m.setVisibleAt(i,false);L.m.setVisibleAt(i,false);continue}const[,a,o]=e,q=a[o+7];
   X.set(a[o+4]*a[o+5]/4,0,-a[o+3]*a[o+5]/4);Z.set(a[o+3],0,a[o+4]).multiplyScalar(a[o+11]);Y.set(0,a[o+6]/3.6,0);M.makeBasis(X,Y,Z).setPosition(a[o],a[o+2],a[o+1]);
   O.m.setGeometryIdAt(i,O.id[q]);O.m.setMatrixAt(i,M);O.m.setColorAt(i,q>15&&q<22?K.setRGB(a[o+8],a[o+9],a[o+10]):K1);O.m.setVisibleAt(i,true);const g=L.id[q];if(g>=0){L.m.setGeometryIdAt(i,g);L.m.setMatrixAt(i,M);L.m.setVisibleAt(i,true)}else L.m.setVisibleAt(i,false)}
  let n=0;for(let i=0;i<near.length&&i<CAP;i++)for(const[M,k]of things(near[i][1],near[i][2])){if(n>=ICAP)break;const s=CAP+n++;O.m.setGeometryIdAt(s,O.id[k]);O.m.setMatrixAt(s,M);O.m.setColorAt(s,K1);O.m.setVisibleAt(s,true);const c=SHB[k-SFM.length];SH.setMatrixAt(n-1,M2.makeScale(c[2],1,c[3]).setPosition(c[0],.012,c[1]).premultiply(M))}
  SH.count=n;SH.instanceMatrix.needsUpdate=true;
  for(let i=n;i<nItem;i++)O.m.setVisibleAt(CAP+i,false);nItem=n;
  O.m._visibilityChanged=L.m._visibilityChanged=true/* three only rebuilds its draw list on this flag, and swapping the model of a visible slot does not set it */};
 // a new choice every few metres; districts arriving or leaving count as well
 const prev=S.onBeforeRender;S.onBeforeRender=function(r,s,cam,...a){if(prev)prev.call(this,r,s,cam,...a);const p=cam.position;try{CHUNKS.cells}catch(e){return}/* load-time renders come before core/chunks.js */
  if(p.y>70){SFU.d.value=0;SH.count=0;O.m.visible=L.m.visible=false;px=1e9;return}
  let n=0;for(const c of CHUNKS.cells.values())n+=c.state===2;if(Math.hypot(p.x-px,p.z-pz)>3||n!==pn){px=p.x;pz=p.z;pn=n;O.m.visible=L.m.visible=true;pick(px,pz)}
  try{if(tod!==TOD){tod=TOD;const w=TODS[TOD].win;SFU.n.value=w>0?Math.min(1.25,.35+w*1.6):.42}}catch(e){}};
 window.__sf={O,L,SFU,pick,W0,things,n0:SFM.length}}
else ZFU.length=0;
