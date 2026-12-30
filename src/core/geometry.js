// ---------- merged geometry builder ----------
// Growing list of numbers with 4 bytes each. A plain array takes 8 and keeps up to half as much again in reserve: with the whole city in such arrays loading took more memory than a phone gives a page.
// Read and write single numbers through .a; out() = a copy of exactly the numbers in use
// abFree: gives an array's memory back at once instead of at the next garbage collection (which comes late: hundreds of MB pile up). Only for arrays nobody else reads
const abFree=a=>{const b=a&&a.buffer;if(b&&b.byteLength>65535/* small ones: not worth the call */&&b.transfer&&b.byteLength===a.byteLength)b.transfer(0)};
class GBuf{constructor(T=Float32Array){this.a=new T(0);this.length=0}
 // called millions of times: `arguments` instead of a rest parameter, which would make a throw-away array each time
 room(n){if(n>this.a.length){const b=new this.a.constructor(Math.max(n,96,Math.ceil(this.a.length*(this.a.length<65536?2:1.5))));b.set(this.a);abFree(this.a);this.a=b}}
 push(){const o=this.length,m=arguments.length,n=o+m;if(n>this.a.length)this.room(n);const a=this.a;for(let i=0;i<m;i++)a[o+i]=arguments[i];this.length=n;return n}
 out(){return this.a.slice(0,this.length)}
 end(){const o=this.a.length===this.length?this.a:this.a.slice(0,this.length);if(o!==this.a)abFree(this.a);this.a=new this.a.constructor(0);this.length=0;return o}// out() for the last time
 [Symbol.iterator](){return this.a.subarray(0,this.length)[Symbol.iterator]()}}
// the same for normals and colours, one byte each: numbers from -1 to 1 are kept times k (127 or 255), as the finished mesh has them
class GBuf8 extends GBuf{constructor(T,k){super(T);this.k=k}
 push(){const o=this.length,m=arguments.length,n=o+m,k=this.k;if(n>this.a.length)this.room(n);const a=this.a;for(let i=0;i<m;i++)a[o+i]=Math.round(Math.max(-1,Math.min(1,arguments[i]))*k);this.length=n;return n}
 attr(){const n=this.length/3,o=new this.a.constructor(n*4).fill(this.k),a=this.a;for(let i=0;i<n;i++)for(let j=0;j<3;j++)o[i*4+j]=a[i*3+j];this.end();return new THREE.BufferAttribute(o,4,true)}}
// picture boards start as one pixel and get their full size the first time something is written on them (half a megabyte each, twice)
const bigCanvas=(k,t,w,h)=>{const c=k.canvas;if(c.width!==w){c.width=w;c.height=h;t.dispose()}};
const gBufs8=nm=>({nm,p:new GBuf(),n:new GBuf8(Int8Array,127),u:new GBuf(),c:new GBuf8(Uint8Array,255),i:new GBuf(Uint32Array)});
const gBufs=nm=>({nm,p:new GBuf(),n:new GBuf(),u:new GBuf(),c:new GBuf(),i:new GBuf(Uint32Array)}),
 gAttr=(b,k)=>new THREE.BufferAttribute(b.end(),k),gIndex=(b,nv)=>{if(nv>65535)return new THREE.BufferAttribute(b.end(),1);const o=new Uint16Array(b.length);o.set(b.a.subarray(0,b.length));b.end();return new THREE.BufferAttribute(o,1)};
// normals and colours as normalised bytes: 28 instead of 44 bytes per vertex (the city has millions of them)
const pack8=(src,T,k)=>{const n=src.length/3,a=new T(n*4).fill(k);for(let i=0;i<n;i++)for(let j=0;j<3;j++)a[i*4+j]=Math.round(Math.max(-1,Math.min(1,src[i*3+j]))*k);return new THREE.BufferAttribute(a,4,true)};
// once a big static buffer is on the GPU its CPU copy is dropped (hundreds of MB); a lost WebGL context therefore needs a reload
const gpuOnly=(geo,own)=>{const drop=function(){if(own)abFree(this.array);this.array=null};for(const k in geo.attributes)geo.attributes[k].onUpload(drop);if(geo.index)geo.index.onUpload(drop);return geo};
// a buffer only reaches the GPU when its mesh is first drawn, so everything out of sight would keep its copy (200 MB at the station). gpuFlush sends the waiting ones ahead of time,
// up to `mb` megabytes a call: each is drawn once with an empty range. LOAD.breathe sends what is waiting while the city is being built, LOAD.finish the rest, the loop a little per frame for chunks built later
const GPUQ=[],gpuWait=(geo,own)=>{gpuOnly(geo,own);GPUQ.push(geo);const gone=()=>{const i=GPUQ.indexOf(geo);if(i>=0)GPUQ.splice(i,1);geo.removeEventListener('dispose',gone)};geo.addEventListener('dispose',gone);return geo};
const gpuFlush=(()=>{const s=new THREE.Scene(),c=new THREE.OrthographicCamera(),mat=new THREE.MeshBasicMaterial(),rt=new THREE.WebGLRenderTarget(1,1),own=g=>[...Object.values(g.attributes),g.index].filter(a=>a&&a.array);
 return mb=>{if(!GPUQ.length)return;const L=[];while(GPUQ.length&&mb>0){const g=GPUQ.pop(),A=own(g);if(!A.length)continue;let b=0;for(const a of A)b+=a.array.byteLength;mb-=b/1e6;L.push([g,g.drawRange.start,g.drawRange.count]);g.setDrawRange(0,0);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;s.add(m)}
  const t=R.getRenderTarget(),sh=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate;R.shadowMap.autoUpdate=R.shadowMap.needsUpdate=false;R.setRenderTarget(rt);R.render(s,c);R.setRenderTarget(t);R.shadowMap.autoUpdate=sh;R.shadowMap.needsUpdate=nu;s.clear();for(const[g,a,n]of L)g.setDrawRange(a,n)}})();
LOAD.send=()=>{gpuFlush(LOAD.back?5:32);texSend()};
LOAD.full=()=>GPUQ.length>30||TEXQ.length>5;// much is waiting for the graphics card, and takes memory while it waits: pause sooner
const G={},TILE={roof:[8,8],fac:[1,1],water:[8,8],lit:[1,1],floor:[2.4,2.4],yard:[6,6],gravel:[2.4,2.4],plaza2:[36,36],pave:[4.8,4.8],fins:[4,3.6],res:[12,3.3],wall:[2,2],office:[4,3.6],brick:[1.5,1.5],plain:[1,1],asph:[8,8],side:[2,2],curb:[2,.5],hedge:[1.2,1.2],plaza:[4,4],grass:[6,6],glass:[3,3],roofgrid:[8,8],shop:[1,1],sign:[1,1]};
const GT=600;// merged-geometry tile size (m): bigger tiles = fewer draw calls
const gr=(n,p)=>{const k=n+'|'+(p?Math.floor(p[0]/GT)+','+Math.floor(p[2]/GT):'x');return G[k]||(G[k]=gBufs8(n))};
function nrm(a,b,d){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
let XF=null,YB=0;// YB: floor base height for the storey being built (new station 2F = L2)
const xfP=p=>XF?[XF.tx+((p[0]-XF.ox)*XF.c-(p[2]-XF.oz)*XF.s)*XF.k,p[1]*XF.k+YB,XF.tz+((p[0]-XF.ox)*XF.s+(p[2]-XF.oz)*XF.c)*XF.k]:p;
function beginXF(x){XF=x;S.add=function(...o){const g=new THREE.Group();g.position.set(x.tx,YB,x.tz);g.rotation.y=-Math.atan2(x.s,x.c);g.scale.setScalar(x.k);const inner=new THREE.Group();inner.position.set(-x.ox,0,-x.oz);inner.add(...o);g.add(inner);THREE.Object3D.prototype.add.call(S,g);return S}}
function endXF(){XF=null;delete S.add}
function triW(n,a,b,c,col){a=xfP(a);b=xfP(b);c=xfP(c);const g=gr(n,a),o=g.p.length/3,t=TILE[n]||[1,1];let nm=nrm(a,b,c);if(nm[1]<0){[b,c]=[c,b];nm=nrm(a,b,c)}for(const v of[a,b,c]){g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r,col.g,col.b);g.u.push(v[0]/t[0],v[2]/t[1])}g.i.push(o,o+1,o+2)}
function quad(n,a,b,c,d,uv,col){const tr=d===c;a=xfP(a);b=xfP(b);c=xfP(c);d=tr?c:xfP(d);const g=gr(n,a),o=g.p.length/3,nm=nrm(a,b,(tr?c:d));for(const v of[a,b,c,d]){g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r,col.g,col.b)}const[u0,v0,u1,v1]=uv;g.u.push(u0,v0,u1,v0,u1,v1,u0,v1);g.i.push(o,o+1,o+2,o,o+2,o+3)}
function quadOut(n,pts,ctr,uv,col){const nm=nrm(pts[0],pts[1],pts[3]===pts[2]?pts[2]:pts[3]);const m=pts.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]);if(nm[0]*(m[0]-ctr[0])+nm[1]*(m[1]-ctr[1])+nm[2]*(m[2]-ctr[2])<0)pts=[pts[1],pts[0],pts[3],pts[2]];quad(n,...pts,uv,col)}
const C=h=>new THREE.Color(h),WHITE=C(0xffffff);
function box(x0,x1,y0,y1,z0,z1,col,spec){
 if(typeof spec==='string')spec={s:spec,t:spec};const f=spec.f||{},sk=spec.k||'';
 const F={px:[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],z1-z0],nx:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],z1-z0],pz:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],x1-x0],nz:[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],x1-x0],py:[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0]};
 for(const k in F){if(sk.includes(k))continue;const o=f[k]||{};const g=o.g||(k==='py'?(spec.t||'plain'):spec.s);const t=TILE[g];let uv=o.uv;
  if(!uv)uv=k==='py'?[x0/t[0],z0/t[1],x1/t[0],z1/t[1]]:[0,y0/t[1],F[k][4]/t[0],y1/t[1]];
  quad(g,F[k][0],F[k][1],F[k][2],F[k][3],uv,o.c||col)}}
const flat=(x0,x1,z0,z1,y,g,col=WHITE)=>{const t=TILE[g];quad(g,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[x0/t[0],z0/t[1],x1/t[0],z1/t[1]],col)};
function hip(x0,x1,z0,z1,y0,y1,col,g='plain'){const w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2,A=[x0,y0,z0],B=[x1,y0,z0],Cc=[x1,y0,z1],D=[x0,y0,z1],ctr=[xc,y0,zc];let r1,r2,fs;
 if(w>=d){r1=[x0+d/2,y1,zc];r2=[x1-d/2,y1,zc];fs=[[A,B,r2,r1],[Cc,D,r1,r2],[D,A,r1,r1],[B,Cc,r2,r2]]}else{r1=[xc,y1,z0+w/2];r2=[xc,y1,z1-w/2];fs=[[B,Cc,r2,r1],[D,A,r1,r2],[A,B,r1,r1],[Cc,D,r2,r2]]}
 fs.forEach(p=>quadOut(g,p,ctr,[0,0,1,1],col))}
function gable(x0,x1,z0,z1,y0,y1,col,wallCol,alongZ){const xc=(x0+x1)/2,zc=(z0+z1)/2,ctr=[xc,y0,zc];const A=[x0,y0,z0],B=[x1,y0,z0],Cc=[x1,y0,z1],D=[x0,y0,z1];
 if(alongZ){const r1=[xc,y1,z0],r2=[xc,y1,z1];quadOut('plain',[A,D,r2,r1],ctr,[0,0,1,1],col);quadOut('plain',[Cc,B,r1,r2],ctr,[0,0,1,1],col);quadOut('plain',[A,B,r1,r1],ctr,[0,0,1,1],wallCol);quadOut('plain',[Cc,D,r2,r2],ctr,[0,0,1,1],wallCol)}
 else{const r1=[x0,y1,zc],r2=[x1,y1,zc];quadOut('plain',[A,B,r2,r1],ctr,[0,0,1,1],col);quadOut('plain',[Cc,D,r1,r2],ctr,[0,0,1,1],col);quadOut('plain',[D,A,r1,r1],ctr,[0,0,1,1],wallCol);quadOut('plain',[B,Cc,r2,r2],ctr,[0,0,1,1],wallCol)}}

// colliders & instancing lists
// oriented walkable regions (floors/stairs in a rotated frame) and oriented colliders: frame {cx,cz,ax,az} = origin + unit axis; t along ax, o along (-az,ax)
const WALK=[],OCOL=[];const fLoc=(f,x,z)=>{const dx=x-f.cx,dz=z-f.cz;return[dx*f.ax+dz*f.az,-dx*f.az+dz*f.ax]};
const walkFloor=(f,t0,t1,o0,o1,y,holes,ceil)=>WALK.push({...f,t0,t1,o0,o1,y,holes,ceil}),walkStair=(f,t0,t1,o0,o1,y0,y1)=>WALK.push({...f,t0,t1,o0,o1,y0,y1,stair:true}),ocol=(f,t0,t1,o0,o1,y0,y1)=>OCOL.push({...f,t0,t1,o0,o1,y0,y1});
const COL=[];const col=(x0,x1,z0,z1,y0=0,y1=60)=>{if(XF){y0+=YB;y1+=YB;const q=[[x0,0,z0],[x1,0,z0],[x0,0,z1],[x1,0,z1]].map(xfP);x0=Math.min(...q.map(p=>p[0]));x1=Math.max(...q.map(p=>p[0]));z0=Math.min(...q.map(p=>p[2]));z1=Math.max(...q.map(p=>p[2]))}COL.push({x0,x1,z0,z1,y0,y1})};
const TREES=[],LAMPS=[],PARK=[],PCAR=[],DASH=[],ZEBRA=[],STRUT=[],BUS=[];
const RES=[[15,113,-118,-74],[7,243,202,298],[258,392,202,298],[258,392,312,420],[407,473,312,420],[-206,-176,-160,-134],[-126,-100,-160,-138]];
const hitRes=(a,b,c,d)=>RES.some(r=>a<r[1]&&b>r[0]&&c<r[3]&&d>r[2]);

const BCOL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8];
const OPP={nz:'pz',pz:'nz',nx:'px',px:'nx'};
function L(dir,R,a0,a1,b0,b1){if(dir==='nz')return[R.x0+a0,R.x0+a1,R.z0+b0,R.z0+b1];if(dir==='pz')return[R.x0+a0,R.x0+a1,R.z1-b1,R.z1-b0];if(dir==='nx')return[R.x0+b0,R.x0+b1,R.z0+a0,R.z0+a1];return[R.x1-b1,R.x1-b0,R.z0+a0,R.z0+a1]}
const along=d=>d==='nz'||d==='pz';
function textPlane(txt,w,h,bg,fg,x,y,z,ry,font=1){const W=Math.min(4096,Math.round(220*w/h)),H=Math.round(W*h/w),[c,k]=cvNew(W,H);k.fillStyle=bg;k.fillRect(0,0,W,H);k.fillStyle=fg;k.font=`bold ${Math.round(H*.62*font)}px "Noto Sans TC",sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText(txt,W/2,H*.54);const t=cvTex(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const mt=new THREE.MeshLambertMaterial({map:t});TXTM.push(mt);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m}
