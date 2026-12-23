// ---------- street-house generator: materials, merged meshes, instanced 鐵窗 / 雨遮 (see gen/streethouse.js) ----------
const ZMAT={};
// one batch of generated geometry → mesh (not added to the scene: the caller places or disposes it). key as in ZG: 'zpaint|0,1' = base shell, 'zpaint#3,4' = near detail
function zMesh(key,g){const geo=new THREE.BufferGeometry(),nv=g.p.length/3;geo.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));geo.setAttribute('normal',pack8(g.n,Int8Array,127));geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));geo.setAttribute('color',pack8(g.c,Uint8Array,255));geo.setIndex(nv>65535?new THREE.Uint32BufferAttribute(g.i,1):new THREE.Uint16BufferAttribute(g.i,1));geo.computeBoundingSphere();gpuOnly(geo);
 const m=new THREE.Mesh(geo,ZMAT[g.nm]);m.castShadow=g.nm!=='zwin';m.receiveShadow=true;m.userData.dynamic=key.includes('#');return m}
{const ld=(n,srgb,ext='jpg')=>new Promise(res=>TLD.load('tex/'+n+'.'+ext,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,()=>res(null)));
 const hi=QN!=='low',names={ztile:'zone_tile',zmos:'zone_mosaic',zpaint:'zone_paint',zmetal:'zone_metal'},ZX={};
 await Promise.all([...Object.entries(names).map(async([k,n])=>{ZX[k]=await Promise.all([ld(n+'_c',1),hi?ld(n+'_n'):null,hi?ld(n+'_r'):null])}),ld('zone_win',1,'png').then(t=>ZX.win=t),ld('zone_win_e',1).then(t=>ZX.wine=t),ld('zone_front',1,'webp').then(t=>ZX.front=t),ld('zone_front_e',1,'webp').then(t=>ZX.fronte=t),ld('zone_cage',1,'png').then(t=>ZX.cage=t)]);
 for(const k in names){const[c,n,r]=ZX[k];ZMAT[k]=hi&&n?new THREE.MeshStandardMaterial({map:c,normalMap:n,roughnessMap:r,roughness:1,metalness:k==='zmetal'?.08:0,vertexColors:true}):new THREE.MeshLambertMaterial({map:c,vertexColors:true});if(ZMAT[k].normalScale)ZMAT[k].normalScale.set(.8,.8);
  // benchmark grade: Taichung facades read warm (beige / salmon tile, yellowed render), not neutral grey
  if(hi&&k!=='zmetal')ZMAT[k].color.setRGB(...(k==='zpaint'?[1,.94,.85]:[1,.91,.79]))}
 // windows: alpha-cut atlas in front of the wall; at dusk/night a separate emissive atlas lights about half the rooms
 if(ZX.win){ZX.win.wrapT=THREE.ClampToEdgeWrapping;ZX.win.generateMipmaps=true}
 ZMAT.zwin=hi?new THREE.MeshStandardMaterial({map:ZX.win,alphaTest:.5,roughness:.22,metalness:.25,vertexColors:true,emissive:0}):new THREE.MeshLambertMaterial({map:ZX.win,alphaTest:.5,vertexColors:true});
 if(ZX.wine){ZX.wine.wrapT=THREE.ClampToEdgeWrapping;ZMAT.zwin.emissiveMap=ZX.wine;ZMAT.zwin.emissive=new THREE.Color(0)}
 // street fronts: shops lit from inside after dark, homes mostly dark
 ZMAT.zfront=hi?new THREE.MeshStandardMaterial({map:ZX.front,roughness:.6,metalness:.05,vertexColors:true,emissive:0,emissiveMap:ZX.fronte}):new THREE.MeshLambertMaterial({map:ZX.front,vertexColors:true,emissive:0,emissiveMap:ZX.fronte});
 const ZDM=[],st={};
 for(const key in ZG){const g=ZG[key],m=zMesh(key,g),det=key.includes('#'),geo=m.geometry;S.add(m);const rec={m,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius};(det?ZDM:TILES).push(rec);st[key[0]+(det?'#':'')]=(st[key[0]+(det?'#':'')]||0)+g.i.length/3;delete ZG[key]}
 // detail cells: drawn only near the camera (TILES keep the base shell visible out to the view distance)
 {const DD=QN==='high'?420:QN==='mid'?260:150,prev=S.onBeforeRender;let tod=null;S.onBeforeRender=function(r,s,cam,...a){if(prev)prev.call(this,r,s,cam,...a);
  try{if(tod!==TOD&&ZX.wine){tod=TOD;ZMAT.zfront.emissive.setScalar(TODS[TOD].win>0?Math.min(1.1,TODS[TOD].win*1.8):.12);ZMAT.zwin.emissive.setScalar(TODS[TOD].win>0?Math.min(1,TODS[TOD].win*1.6):0)}}catch(e){}// TOD lives in core/game_layer.js, not yet initialised during load-time renders
  for(const t of ZDM)t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<DD}}
 ZBG.clear();ZBX.clear();ZLG.clear();for(const k of['lots','shops','trees','bays'])WORLD[k]=null;// only needed while building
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
  // window surrounds (jambs, head, sill): unit box, base at y=0, back face on the wall
  // unit frame for a 1 x 1 opening: jambs, head, deep sill; scaled per window (sizes stay ~0.1-0.2 m for real openings)
  const fb=(x0,x1,y0,y1,z1)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1);g.translate((x0+x1)/2,(y0+y1)/2,z1/2);return g},fg=mergeGeometries([fb(-.57,-.5,0,1,.13),fb(.5,.57,0,1,.13),fb(-.57,.57,1,1.08,.13),fb(-.62,.62,-.07,0,.2)]);const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85});
  inst(fg,fm,ZFR,(it,i,m)=>{Q.setFromAxisAngle(UP,it[3]);M4.compose(V.set(it[0],it[2],it[1]),Q,SC.set(it[4],it[5],1));m.setMatrixAt(i,M4);m.setColorAt(i,cc.set(it[6]))},false,{r1:QN==='high'?220:150})}
 window.__zgen={cage:ZCAGE.length,hood:ZHOOD.length,fr:ZFR.length,park:ZPARK.length}}
