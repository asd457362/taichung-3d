// ---------- street houses: geometry finished early ----------
// All walls and ledges of the street houses are known here, long before their materials (streethouse_mesh.js). Waiting in ZG and ZBOX they took 150 MB for most of the loading time, so zSeal turns them into
// geometry at once: LOAD.send puts that on the graphics card and drops the copy here. What later parts add (shop_signs.js) starts new entries, sealed by the second call in streethouse_mesh.js
function zGeo(g){const geo=new THREE.BufferGeometry(),nv=g.p.length/3;geo.setAttribute('position',gAttr(g.p,3));geo.setAttribute('normal',g.n.attr());geo.setAttribute('uv',gAttr(g.u,2));geo.setAttribute('color',g.c.attr());geo.setIndex(gIndex(g.i,nv));geo.computeBoundingSphere();return gpuWait(geo,1)}
const ZBG0=(()=>{const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);return g})();
const ZLOD=[[60,.17],[150,.4]];// see zBoxLOD in streethouse_mesh.js
// boxes of one cell in order of size (ZLOD): cnt = how many are drawn near, further away, far
function zBoxGeo(L0){const n=L0.length/11,sz=new Float32Array(n),ord=new Uint32Array(n),L=new Float32Array(n*11);for(let i=0;i<n;i++){const a=L0[i*11+5],h=L0[i*11+6],d=L0[i*11+7];sz[i]=Math.min(h,Math.max(a,d))*(d<.06?.5:1);ord[i]=i}
 ord.sort((a,b)=>sz[b]-sz[a]);const cnt=[n,0,0];for(let i=0;i<n;i++){const o=ord[i]*11;for(let k=0;k<11;k++)L[i*11+k]=L0[o+k];if(sz[ord[i]]>=ZLOD[0][1])cnt[1]=i+1;if(sz[ord[i]]>=ZLOD[1][1])cnt[2]=i+1}
 const P=new Float32Array(n*4),Z=new Float32Array(n*4),K=new Uint8Array(n*4),g=new THREE.InstancedBufferGeometry(),b=new THREE.Box3(),v=new THREE.Vector3();g.index=ZBG0.index;g.setAttribute('position',ZBG0.attributes.position);g.setAttribute('normal',ZBG0.attributes.normal);g.setAttribute('uv',ZBG0.attributes.uv);
 for(let i=0;i<n;i++){const o=i*11,r=(L[o+5]+L[o+7])/2;P.set([L[o],L[o+1],L[o+2],Math.atan2(L[o+4],L[o+3])],i*4);Z.set([L[o+5],L[o+6],L[o+7],0],i*4);for(let c=0;c<3;c++)K[i*4+c]=Math.max(0,Math.min(255,Math.round(L[o+8+c]*255)));b.expandByPoint(v.set(L[o]-r,L[o+1],L[o+2]-r));b.expandByPoint(v.set(L[o]+r,L[o+1]+L[o+6],L[o+2]+r))}
 g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iS',new THREE.InstancedBufferAttribute(Z,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(K,4,true));g.instanceCount=n;g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new THREE.Sphere());
 gpuWait(g);return{g,cnt,b}}
const ZDONE=[];async function zSeal(){for(const key in ZG){await LOAD.breathe();const g=ZG[key],n=g.i.length/3;ZDONE.push({key,nm:g.nm,n,geo:zGeo(g)});delete ZG[key]}
 for(const key in ZBOX){await LOAD.breathe();const L=ZBOX[key],n=L.length/11;ZDONE.push({key,n,box:zBoxGeo(L.end())});delete ZBOX[key]}}
await zSeal();
