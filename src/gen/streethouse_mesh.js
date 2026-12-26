// ---------- street-house generator: materials, merged meshes, instanced 鐵窗 / 雨遮 (see gen/streethouse.js) ----------
const ZMAT={};
// weathered walls: the wall textures repeat every 1-4 m, so a tall bare wall looked like wallpaper. On top of them come, in metres along the wall and up it:
// rain streaks of uneven width that start and stop, large faint patches, and a dirty foot. Arithmetic only, no further texture
function zWeather(m,s){m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
float zwH(vec2 p){p=fract(p*vec2(.1031,.1127));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.);}
float zwN(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(zwH(i),zwH(i+vec2(1.,0.)),f.x),mix(zwH(i+vec2(0.,1.)),zwH(i+1.),f.x),f.y);}`)
 .replace('#include <map_fragment>',`#include <map_fragment>
{vec2 w=vMapUv*${s.toFixed(2)};float q=zwN(vec2(w.x*3.1,w.y*.22)),b=zwN(w*vec2(.23,.31)+7.);
diffuseColor.rgb*=1.-.2*smoothstep(.52,.95,q)*(.35+b)-.12*(b-.5)-.16*(1.-smoothstep(.0,.9,w.y));}`)};m.customProgramCacheKey=()=>'zw'+s}
// one batch of generated geometry → mesh (not added to the scene: the caller places or disposes it). key as in ZG: 'zpaint|0,1' = base shell, 'zpaint#3,4' = near detail
function zMesh(key,g){const geo=new THREE.BufferGeometry(),nv=g.p.length/3;geo.setAttribute('position',gAttr(g.p,3));geo.setAttribute('normal',g.n.attr());geo.setAttribute('uv',gAttr(g.u,2));geo.setAttribute('color',g.c.attr());geo.setIndex(gIndex(g.i,nv));geo.computeBoundingSphere();gpuWait(geo,1);
 const m=new THREE.Mesh(geo,ZMAT[g.nm]);m.castShadow=g.nm!=='zwin';m.receiveShadow=true;m.userData.dynamic=key.includes('#');return m}
// boxes of one detail cell (ZBOX) → one instanced draw. Texture runs in metres like the merged walls: faces by length/height, tops by length/depth; ends and undersides a little darker
const ZBG0=(()=>{const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);return g})(),ZBM={};
function zBoxMat(nm){if(ZBM[nm])return ZBM[nm];const s=(ZTS[nm]||1).toFixed(2);
 const head='attribute vec4 iP;attribute vec4 iS;attribute vec3 iC;\n',pos='vec3 bq=position*iS.xyz;transformed=vec3(iP.x+bq.x*cos(iP.w)-bq.z*sin(iP.w),iP.y+bq.y,iP.z+bq.x*sin(iP.w)+bq.z*cos(iP.w));';
 const m=ZMAT[nm].clone();m.vertexColors=true;m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+head)
  .replace('#include <uv_vertex>',`#include <uv_vertex>\n{vec3 q=position*iS.xyz;vec2 w=(abs(normal.y)>.5?q.xz:abs(normal.x)>.5?vec2(q.z,q.y+iP.y):vec2(q.x,q.y+iP.y))/${s};
#ifdef USE_MAP
vMapUv=w;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv=w;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv=w;
#endif
}`).replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=iC*(normal.y<-.5?.8:abs(normal.x)>.5?.92:1.)*(iP.y+position.y*iS.y<.05?.72:1.);')
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal.x*cos(iP.w)-normal.z*sin(iP.w),normal.y,normal.x*sin(iP.w)+normal.z*cos(iP.w));')
  .replace('#include <begin_vertex>','vec3 transformed;{'+pos+'}')};m.customProgramCacheKey=()=>'zbox'+nm;
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+head).replace('#include <begin_vertex>','vec3 transformed;{'+pos+'}')};d.customProgramCacheKey=()=>'zboxd';
 return ZBM[nm]={m,d}}
// a cell is up to 300 m wide and holds thousands of boxes: they are put in order of size, and a cell that begins further away draws only the first ones
// (what is left out is thinner than about two pixels there). Size = height or width of the box as seen from the street, whichever is less; what lies almost flat on the wall counts half
const ZLOD=[[60,.17],[150,.4]];
function zBoxLOD(m,cnt,b){const near=c=>Math.hypot(Math.max(b.min.x-c.x,0,c.x-b.max.x),Math.max(b.min.z-c.z,0,c.z-b.max.z),Math.max(0,c.y-b.max.y)),set=(r,s,c)=>{const d=near(c.position);m.geometry.instanceCount=d>ZLOD[1][0]?cnt[2]:d>ZLOD[0][0]?cnt[1]:cnt[0]};
 m.onBeforeRender=(r,s,c)=>set(r,s,c);m.onBeforeShadow=(r,o,c)=>set(r,o,c)}
function zBoxMesh(key,L0){const n=L0.length/11,sz=new Float32Array(n),ord=new Uint32Array(n),L=new Float32Array(n*11);for(let i=0;i<n;i++){const a=L0[i*11+5],h=L0[i*11+6],d=L0[i*11+7];sz[i]=Math.min(h,Math.max(a,d))*(d<.06?.5:1);ord[i]=i}
 ord.sort((a,b)=>sz[b]-sz[a]);const cnt=[n,0,0];for(let i=0;i<n;i++){const o=ord[i]*11;for(let k=0;k<11;k++)L[i*11+k]=L0[o+k];if(sz[ord[i]]>=ZLOD[0][1])cnt[1]=i+1;if(sz[ord[i]]>=ZLOD[1][1])cnt[2]=i+1}
 const P=new Float32Array(n*4),Z=new Float32Array(n*4),K=new Uint8Array(n*4),g=new THREE.InstancedBufferGeometry(),b=new THREE.Box3(),v=new THREE.Vector3();g.index=ZBG0.index;g.setAttribute('position',ZBG0.attributes.position);g.setAttribute('normal',ZBG0.attributes.normal);g.setAttribute('uv',ZBG0.attributes.uv);
 for(let i=0;i<n;i++){const o=i*11,r=(L[o+5]+L[o+7])/2;P.set([L[o],L[o+1],L[o+2],Math.atan2(L[o+4],L[o+3])],i*4);Z.set([L[o+5],L[o+6],L[o+7],0],i*4);for(let c=0;c<3;c++)K[i*4+c]=Math.max(0,Math.min(255,Math.round(L[o+8+c]*255)));b.expandByPoint(v.set(L[o]-r,L[o+1],L[o+2]-r));b.expandByPoint(v.set(L[o]+r,L[o+1]+L[o+6],L[o+2]+r))}
 g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iS',new THREE.InstancedBufferAttribute(Z,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(K,4,true));g.instanceCount=n;g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new THREE.Sphere());
 const M=zBoxMat(key.split('#')[0]),m=new THREE.Mesh(g,M.m);m.customDepthMaterial=M.d;m.castShadow=m.receiveShadow=true;m.userData.dynamic=true;zBoxLOD(m,cnt,b);gpuWait(g);return m}
{const ld=(n,srgb,ext='jpg')=>new Promise(res=>TLD.load('tex/'+n+'.'+ext,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,()=>res(null)));
 const hi=QN!=='low',names={ztile:'zone_tile',zmos:'zone_mosaic',zpaint:'zone_paint',zmetal:'zone_metal'},ZX={};
 await Promise.all([...Object.entries(names).map(async([k,n])=>{ZX[k]=await Promise.all([ld(n+'_c',1),hi?ld(n+'_n'):null,hi?ld(n+'_r'):null])}),ld('zone_win',1,'png').then(t=>ZX.win=t),ld('zone_win_e',1).then(t=>ZX.wine=t),ld('zone_front',1,'webp').then(t=>ZX.front=t),ld('zone_front_e',1,'webp').then(t=>ZX.fronte=t),ld('zone_cage',1,'png').then(t=>ZX.cage=t)]);
 for(const k in names){const[c,n,r]=ZX[k];ZMAT[k]=hi&&n?new THREE.MeshStandardMaterial({map:c,normalMap:n,roughnessMap:r,roughness:1,metalness:k==='zmetal'?.08:0,vertexColors:true}):new THREE.MeshLambertMaterial({map:c,vertexColors:true});if(ZMAT[k].normalScale)ZMAT[k].normalScale.set(.8,.8);
  if(hi&&k!=='zmetal')zWeather(ZMAT[k],ZTS[k]);
  // benchmark grade: Taichung facades read warm (beige / salmon tile, yellowed render), not neutral grey
  if(hi&&k!=='zmetal')ZMAT[k].color.setRGB(...(k==='zpaint'?[1,.94,.85]:[1,.91,.79]))}
 // windows: alpha-cut atlas in front of the wall; at dusk/night a separate emissive atlas lights about half the rooms
 if(ZX.win){ZX.win.wrapT=THREE.ClampToEdgeWrapping;ZX.win.generateMipmaps=true}
 ZMAT.zwin=hi?new THREE.MeshStandardMaterial({map:ZX.win,alphaTest:.5,roughness:.22,metalness:.25,vertexColors:true,emissive:0}):new THREE.MeshLambertMaterial({map:ZX.win,alphaTest:.5,vertexColors:true});
 if(ZX.wine){ZX.wine.wrapT=THREE.ClampToEdgeWrapping;ZMAT.zwin.emissiveMap=ZX.wine;ZMAT.zwin.emissive=new THREE.Color(0)}
 // street fronts: shops lit from inside after dark, homes mostly dark
 ZMAT.zfront=hi?new THREE.MeshStandardMaterial({map:ZX.front,roughness:.6,metalness:.05,vertexColors:true,emissive:0,emissiveMap:ZX.fronte}):new THREE.MeshLambertMaterial({map:ZX.front,vertexColors:true,emissive:0,emissiveMap:ZX.fronte});
 ZMAT.zfrontx=ZMAT.zfront;// fronts that stay a picture at every distance
 if(hi)ZMAT.zfront=sfPicture(ZMAT.zfront.clone());
 const ZDM=[],st={};
 for(const key in ZG){await LOAD.breathe();const g=ZG[key],m=zMesh(key,g),det=key.includes('#'),geo=m.geometry;S.add(m);const rec={m,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius};(det?ZDM:TILES).push(rec);st[key[0]+(det?'#':'')]=(st[key[0]+(det?'#':'')]||0)+g.i.length/3;delete ZG[key]}
 for(const key in ZBOX){await LOAD.breathe();const m=zBoxMesh(key,ZBOX[key].end()),s=m.geometry.boundingSphere;S.add(m);ZDM.push({m,c:s.center.clone(),r:s.radius});st.box=(st.box||0)+ZBOX[key].length/11;delete ZBOX[key]}
 // detail cells: drawn only near the camera (TILES keep the base shell visible out to the view distance)
 {const DD=QN==='high'?420:QN==='mid'?260:150,prev=S.onBeforeRender;let tod=null;S.onBeforeRender=function(r,s,cam,...a){if(prev)prev.call(this,r,s,cam,...a);
  try{if(tod!==TOD&&ZX.wine){tod=TOD;for(const m of[ZMAT.zfront,ZMAT.zfrontx])m.emissive.setScalar(TODS[TOD].win>0?Math.min(1.1,TODS[TOD].win*1.8):.12);ZMAT.zwin.emissive.setScalar(TODS[TOD].win>0?Math.min(1,TODS[TOD].win*1.6):0)}}catch(e){}// TOD lives in core/game_layer.js, not yet initialised during load-time renders
  for(const t of ZDM)t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<DD}}
 WORLD.buildings.forEach(b=>{b.fu=null});ZBG.clear();ZBX.clear();ZLG.clear();for(const k of['lots','shops','trees','bays'])WORLD[k]=null;// only needed while building
 window.__zst=st;window.__zmat=ZMAT;
 if(hi){// 鐵窗: open-backed cage, unit size, local +z = out of the wall
  const cg=new THREE.BufferGeometry(),P=[],N=[],U=[],I=[];const face=(a,b,c,d,n)=>{const o=P.length/3;[a,b,c,d].forEach(v=>P.push(...v));for(let k=0;k<4;k++)N.push(...n);U.push(0,0,1,0,1,1,0,1);I.push(o,o+1,o+2,o,o+2,o+3)};
  face([-.5,-.5,1],[.5,-.5,1],[.5,.5,1],[-.5,.5,1],[0,0,1]);face([-.5,.5,0],[-.5,.5,1],[.5,.5,1],[.5,.5,0],[0,1,0]);face([-.5,-.5,0],[.5,-.5,0],[.5,-.5,1],[-.5,-.5,1],[0,-1,0]);
  face([-.5,-.5,0],[-.5,-.5,1],[-.5,.5,1],[-.5,.5,0],[-1,0,0]);face([.5,-.5,1],[.5,-.5,0],[.5,.5,0],[.5,.5,1],[1,0,0]);
  cg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));cg.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));cg.setIndex(I);
  const cm=new THREE.MeshLambertMaterial({map:ZX.cage,alphaTest:.5,side:THREE.DoubleSide});const cc=new THREE.Color();
  inst(cg,cm,ZCAGE,(it,i,m)=>{Q.setFromAxisAngle(UP,it[3]);M4.compose(V.set(it[0],it[2],it[1]),Q,SC.set(it[4],it[5],it[6]));m.setMatrixAt(i,M4);m.setColorAt(i,cc.set(it[7]))},false,{r1:QN==='high'?260:170});
  // 雨遮 / window hood: thin concrete slab over the window
  const hg=new THREE.BoxGeometry(1,1,1);hg.translate(0,0,.5);const hm=new THREE.MeshLambertMaterial({color:0xffffff});
  inst(hg,hm,ZHOOD,(it,i,m)=>{Q.setFromAxisAngle(UP,it[3]);M4.compose(V.set(it[0],it[2],it[1]),Q,SC.set(it[4],.09,.38));m.setMatrixAt(i,M4);m.setColorAt(i,cc.set(it[5]).multiplyScalar(.92))},false,{r1:QN==='high'?300:200});
  // window frames: a plastered surround with a sill in the wall colour, and inside it an aluminium frame with a meeting rail (tall windows get a transom as well).
  // Bars keep their thickness whatever the size of the opening: xy = corner in units of the opening, aO = metres added to it. aO.z = 1 aluminium, 2 = transom of tall windows only
  const fg=(()=>{const P=[],N=[],O=[],I=[];// bar from (ax,ay)+(ox,oy) to (bx,by)+(px,py), front at z
   const bar=(ax,ay,ox,oy,bx,by,px,py,z,k,f='flrtb')=>{const v=(i,j,q)=>[i?bx:ax,j?by:ay,q?z:0,i?px:ox,j?py:oy],F=(a,b,c,d,n)=>{const o=P.length/3;for(const w of[a,b,c,d]){P.push(w[0],w[1],w[2]);O.push(w[3],w[4],k);N.push(...n)}I.push(o,o+1,o+2,o,o+2,o+3)};
    F(v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1),[0,0,1]);if(f.includes('l'))F(v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0),[-1,0,0]);if(f.includes('r'))F(v(1,0,1),v(1,0,0),v(1,1,0),v(1,1,1),[1,0,0]);if(f.includes('t'))F(v(0,1,1),v(1,1,1),v(1,1,0),v(0,1,0),[0,1,0]);if(f.includes('b'))F(v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1),[0,-1,0])};
   bar(-.5,0,-.09,0,-.5,1,0,0,.075,0,'lr');bar(.5,0,0,0,.5,1,.09,0,.075,0,'lr');bar(-.5,1,-.09,0,.5,1,.09,.09,.075,0,'tb');bar(-.5,0,-.13,-.08,.5,0,.13,0,.17,0);
   bar(-.5,0,0,0,-.5,1,.045,0,.05,1,'r');bar(.5,0,-.045,0,.5,1,0,0,.05,1,'l');bar(-.5,0,0,0,.5,0,0,.05,.05,1,'t');bar(-.5,1,0,-.045,.5,1,0,0,.05,1,'b');bar(0,0,-.028,0,0,1,.028,0,.045,1,'lr');bar(-.5,.74,0,-.025,.5,.74,0,.025,.045,2,'tb');
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aO',new THREE.Float32BufferAttribute(O,3));g.setIndex(I);return g})();
  const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7});fm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aO;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec2 s=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));transformed.xy+=aO.xy/s;if(aO.z>1.5&&s.y<s.x*1.5)transformed*=0.;}
#endif`).replace('#include <color_vertex>',`#include <color_vertex>
#if defined(USE_INSTANCING)&&defined(USE_INSTANCING_COLOR)
if(aO.z>.5){float h=fract(sin(dot(floor(instanceMatrix[3].xz*2.),vec2(12.99,78.23)))*43758.5);vColor.rgb=h<.62?vec3(.6,.63,.65):h<.82?vec3(.82,.83,.8):h<.94?vec3(.16,.12,.09):vec3(.2,.32,.26);}
#endif`)};
  inst(fg,fm,ZFR,(it,i,m)=>{Q.setFromAxisAngle(UP,it[3]);M4.compose(V.set(it[0],it[2],it[1]),Q,SC.set(it[4],it[5],1));m.setMatrixAt(i,M4);m.setColorAt(i,cc.set(it[6]))},false,{r1:QN==='high'?220:115})}
 window.__zgen={cage:ZCAGE.length,hood:ZHOOD.length,fr:ZFR.length,park:ZPARK.length}}
