// ---------- new station 臺中車站 (2016) ----------
let NSCON=null;const SKYB=[105.2,111.6],SKYZ=46.4,NSF=93.5,FASC=7.5,L2=8;// L2: 2F floor (train hall + shops; 1F = bus station, 3F = platforms)
// NSF: ground-floor glass line, set back so 臺中轉運中心南站 platforms C/D fit under the roof; FASC: underside of the front fascia (bus clearance)
const SDX=52.5,SDZ=-85,_st0=STRUT.length;beginXF({tx:SDX,tz:SDZ,ox:0,oz:0,c:1,s:0,k:1});
const WH=C(0xf4f4f2),CON=C(0xcfc9bc),RUST=C(0x7a4631);
box(-67,280,12.5,14.5,100,158,CON,{s:'wall',t:'plain'});for(const z of[100,157.4])box(-67,280,14.5,15.8,z,z+.6,CON,'plain');// east of local x 280 the deck follows the real line (東段高架)
for(let x=-50;x<280;x+=25){if(x>30&&x<165)continue;for(const z of[103,155]){box(x-1,x+1,0,12.5,z-1,z+1,CON,'plain');col(x-1,x+1,z-1,z+1,0,12.5)}}
[105,121.8,138.1,154.5].forEach(z=>track(z,-67,280,14.5));
for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]]){box(-67,272,14.5,15.3,z0,z1,WHITE,{s:'plain',t:'plaza'});for(const z of[z0+.3,z1-.6])box(-67,272,15.3,15.31,z,z+.3,C(0xf2c230),'plain');
 const zc=(z0+z1)/2;for(let x=-60;x<272;x+=30){if(x>40&&x<155)continue;STRUT.push([[x,15.3,zc],[x,18,zc],.35]);for(const[dx,dz]of[[-4,-5],[4,-5],[-4,5],[4,5]])STRUT.push([[x,18,zc],[x+dx,20.5,zc+dz],.16]);col(x-.5,x+.5,zc-.5,zc+.5,15,22)}
 for(let x=-60;x<260;x+=55)box(x,x+1.6,15.3,17.6,zc-.3,zc+.3,C(0x2f3c48),'plain')}
// curved surfaces
function surf(nu,nv,fn,top,under){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=fn(i/nu,j/nv);p.push(r[0],r[1],r[2]);uv.push(r[3],r[4])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+(nu+1),c=a+1,d=b+1;ix.push(a,b,c,c,b,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,top);m.castShadow=true;m.receiveShadow=true;S.add(m);const m2=new THREE.Mesh(g,under);S.add(m2);return g}
T.metal=ctex(256,256,(k)=>{k.fillStyle='#5a636c';k.fillRect(0,0,256,256);for(let i=0;i<256;i+=32){k.fillStyle='#6e7882';k.fillRect(0,i,256,3)}for(let i=0;i<256;i+=128){k.fillStyle='#4b535b';k.fillRect(i,0,3,256)}for(let i=0;i<500;i++){k.fillStyle=`rgba(255,255,255,${rnd()*.05})`;k.fillRect(rnd()*256,rnd()*256,6,2)}});
T.under=ctex(256,256,(k)=>{k.fillStyle='#e9ecee';k.fillRect(0,0,256,256);k.strokeStyle='#b9c0c6';k.lineWidth=4;for(let i=0;i<256;i+=32){k.beginPath();k.moveTo(0,i);k.lineTo(256,i);k.stroke()}k.lineWidth=2;for(let i=0;i<256;i+=64){k.beginPath();k.moveTo(i,0);k.lineTo(i+64,256);k.moveTo(i+64,0);k.lineTo(i,256);k.stroke()}});
T.solar=ctex(256,256,(k)=>{k.fillStyle='#c9cdd1';k.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=0;x<4;x++){k.fillStyle='#284a7c';k.fillRect(x*64+3,y*64+3,58,58);k.strokeStyle='#5a78a8';k.lineWidth=1;for(let i=1;i<4;i++){k.beginPath();k.moveTo(x*64+3+i*14.5,y*64+3);k.lineTo(x*64+3+i*14.5,y*64+61);k.stroke()}}k.fillStyle='#e8eaec';k.fillRect(0,0,256,8)});
const gt=T.glass.clone();gt.needsUpdate=true;gt.repeat.set(1/3,1/3);const MAT_GLASS=new THREE.MeshPhongMaterial({color:0x7d98a8,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,shininess:90,specular:0xffffff});
// vault shell: white steel lattice (main tubes + V bracing, as in refs/new_station_ceiling.jpg) with open bays, plus a faint glass skin
// vault shell: long aluminium slats running the length of the vault with open gaps between them (see-through, like the real roof), thin purlins across
T.lattice=ctex(512,512,(k)=>{k.clearRect(0,0,512,512);for(let i=0;i<6;i++){const x=i*85.33+18;const g=k.createLinearGradient(x,0,x+50,0);g.addColorStop(0,'#cfd5da');g.addColorStop(.5,'#f4f6f7');g.addColorStop(1,'#bfc6cc');k.fillStyle=g;k.fillRect(x,0,50,512)}
 k.fillStyle='#dfe3e6';k.fillRect(0,0,512,14);k.fillStyle='rgba(140,148,155,1)';k.fillRect(0,14,512,3)},true);
const latM=new THREE.MeshStandardMaterial({map:T.lattice,alphaTest:.5,side:THREE.DoubleSide,roughness:.55,metalness:.25}),vglassM=new THREE.MeshStandardMaterial({color:0xd8e8f0,transparent:true,opacity:.16,roughness:.05,metalness:.1,depthWrite:false,side:THREE.DoubleSide});
const metalM=new THREE.MeshPhongMaterial({map:T.metal,shininess:40,specular:0x556070}),underM=new THREE.MeshLambertMaterial({map:T.under,side:THREE.BackSide}),solarM=new THREE.MeshPhongMaterial({map:T.solar,shininess:70,specular:0x667788});
// main twin vaults (the station's signature roof)
const VZ0=70,VZ1=170,VH=11,HOOD=7,EAVE=21; // EAVE: outer spring line above the trains' pantographs (rail 14.65 + 4.8 m) so trains run under the vault edges // HOOD: the vaults run past both ends and flip up slightly into an open visor
const VAULTS=[{xa:42,xb:97.5,ea:EAVE,eb:24},{xa:97.5,xb:153,ea:24,eb:EAVE}];
const vy=(v,x)=>{const u=(x-v.xa)/(v.xb-v.xa)*2-1;return v.ea+(v.eb-v.ea)*(u+1)/2+VH*Math.pow(Math.max(0,1-u*u),.55)};
const vz0=VZ0-HOOD,vz1=VZ1+HOOD,lip=z=>{const d=Math.max(0,vz0+HOOD-z,z-(vz1-HOOD))/HOOD;return 1.8*d*d};
VAULTS.forEach(v=>{surf(40,28,(a,b)=>{const x=v.xa+(v.xb-v.xa)*a,z=vz0+(vz1-vz0)*b;return[x,vy(v,x)+lip(z),z,a*9,b*34]},latM,vglassM);
 for(const z of[vz0,vz1]){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x)+lip(z),z))}
  const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.55,6),new THREE.MeshLambertMaterial({color:0xf6f6f4}));tb.castShadow=true;S.add(tb);
  const s=z===vz0?1:-1,pts2=pts.map(p=>new THREE.Vector3(p.x,p.y-1.6,z+s*3.2));const tb2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2),80,.3,6),tb.material);S.add(tb2);
  pts.forEach((p,i)=>{if(i%2)STRUT.push([[p.x,p.y,p.z],[pts2[i].x,pts2[i].y,pts2[i].z],.14])});
  const hx=(v.xa+v.xb)/2,hz=z+s*HOOD;pts.forEach((p,i)=>{if(i%4===2)STRUT.push([[hx,15.8,hz],[p.x,p.y-.2,p.z],.12])})}
 for(const[x,h]of[[v.xa,v.ea],[v.xb,v.eb]])box(x-.5,x+.5,h-.9,h+.2,VZ0,VZ1,WH,'plain');
 const ribM=new THREE.MeshLambertMaterial({color:0xf2f3f3});for(let z=vz0+4;z<vz1-2;z+=7.5){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x)+lip(z)+.35,z))}const rb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.32,5),ribM);rb.castShadow=true;S.add(rb)}});
box(42,153,11.4,12.4,VZ0-.5,VZ0+.5,WH,'plain');box(42,153,11.4,12.4,VZ1-.5,VZ1+.5,WH,'plain');
quad('glass',[95,25.5,vz0],[100,25.5,vz0],[100,25.5,vz1],[95,25.5,vz1],[0,0,2,34],WHITE);
// tree columns: rust stone pillar + white branching steel
function treeCol(x,z,top,dirs){box(x-1.2,x+1.2,0,6.5,z-1.2,z+1.2,RUST,{s:'wall',t:'plain'});col(x-1.3,x+1.3,z-1.3,z+1.3,0,7);const tk=Math.max(8,top-5);
 STRUT.push([[x,6.5,z],[x,tk,z],.5]);dirs.forEach(([dx,dz])=>STRUT.push([[x,tk,z],[x+dx,top,z+dz],.28]))}
for(const z of[VZ0,VZ1]){treeCol(42,z,EAVE+.2,[[0,0],[3,0],[0,z===VZ0?3:-3]]);treeCol(153,z,EAVE+.2,[[0,0],[-3,0],[0,z===VZ0?3:-3]]);treeCol(97.5,z,24,[[-4,0],[4,0],[-2,0],[2,0]])}
for(const z of[94,156]){treeCol(42,z,EAVE+.2,[[0,-4],[0,4],[0,0]]);treeCol(153,z,EAVE+.2,[[0,-4],[0,4],[0,0]])}
// side platform roofs with solar panels
for(const[xa,xb]of[[-67,42],[153,272]]){surf(30,16,(a,b)=>{const x=xa+(xb-xa)*a,z=98+62*b,w=b*2-1;return[x,18.8+3.6*Math.sqrt(Math.max(0,1-w*w)),z,a*(xb-xa)/12,b*4.7]},solarM,underM);
 box(xa,xb,18.2,19,97.6,98.6,WH,'plain');box(xa,xb,18.2,19,159.4,160.4,WH,'plain')}
// stairs: {x0,x1,z0,z1,y0,y1,ax:'x'|'z',rev} rise from y0 to y1 along ax (rev: rising toward the low end); walkable via groundAt
const STAIRS=[];const PX0=126-26*(15.3-L2)/15.3;
// escalator along x (rises toward +x, or toward -x when rev): steps texture on a sloped tread, grey truss, glass balustrades, black handrails
const ESCSTEP=(()=>{const t=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});t.wrapS=THREE.RepeatWrapping;return t})();
const ESCM={tr:new THREE.MeshStandardMaterial({color:0x7b8186,roughness:.45,metalness:.5}),gl:new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),hr:new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:.5}),cb:new THREE.MeshStandardMaterial({color:0xb8bec4,roughness:.3,metalness:.8})};
function escFlight(s){STAIRS.push(s);const run=s.x1-s.x0,H=s.y1-s.y0,len=Math.hypot(run,H),ang=Math.atan2(H,run)*(s.rev?-1:1),w=s.z1-s.z0,cz=(s.z0+s.z1)/2,cx=(s.x0+s.x1)/2,cy=(s.y0+s.y1)/2;
 const g=new THREE.Group(),m=(geo,mat,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o)};
 const st=ESCSTEP.clone();st.needsUpdate=true;st.repeat.set(len/2,1);m(new THREE.BoxGeometry(len,.06,w-.35),new THREE.MeshStandardMaterial({map:st,roughness:.5,metalness:.5}),cx,cy+.25,cz,ang);
 m(new THREE.BoxGeometry(len+1,1.1,w),ESCM.tr,cx,cy-.35,cz,ang);
 for(const e of[-1,1]){const zz=cz+e*(w/2-.08);m(new THREE.BoxGeometry(len,.85,.03),ESCM.gl,cx,cy+.75,zz,ang);m(new THREE.BoxGeometry(len+.2,.07,.09),ESCM.hr,cx,cy+1.2,zz,ang)}
 for(const[x,y]of[[s.x0,s.y0],[s.x1,s.y1]]){const lo=(x===s.x0)===!s.rev;m(new THREE.BoxGeometry(1.2,.03,w-.2),ESCM.cb,x+((x===s.x0)?-.6:.6),y+.015,cz)}
 S.add(g)}
function flight(s,col,solid,rail=true){const L=s.ax==='z'?s.z1-s.z0:s.x1-s.x0,n=Math.max(4,Math.round((s.y1-s.y0)/.17)),d=L/n;STAIRS.push(s);
 for(let i=0;i<n;i++){const y=s.y0+(i+1)/n*(s.y1-s.y0),a=s.rev?L-(i+1)*d:i*d,yb=solid?0:y-.3;if(s.ax==='z')box(s.x0,s.x1,yb,y,s.z0+a,s.z0+a+d,col,'plain');else box(s.x0+a,s.x0+a+d,yb,y,s.z0,s.z1,col,'plain')}
 if(rail){const lo=s.rev?(s.ax==='z'?s.z1:s.x1):(s.ax==='z'?s.z0:s.x0),hi=s.rev?(s.ax==='z'?s.z0:s.x0):(s.ax==='z'?s.z1:s.x1);
  const sides=s.ax==='z'?[[s.x0-.12,s.x0],[s.x1,s.x1+.12]]:[[s.z0-.12,s.z0],[s.z1,s.z1+.12]];
  for(const[c0,c1]of sides){const P=(t,y)=>s.ax==='z'?[c0,y,t]:[t,y,c0],Q=(t,y)=>s.ax==='z'?[c1,y,t]:[t,y,c1];const ctr=s.ax==='z'?[(c0+c1)/2+(c0<s.x0?-3:3),0,(lo+hi)/2]:[(lo+hi)/2,0,(c0+c1)/2+(c0<s.z0?-3:3)];
   quadOut('plain',[P(lo,s.y0),P(hi,s.y1),P(hi,s.y1+1.05),P(lo,s.y0+1.05)],ctr,[0,0,1,1],C(0xb9c9d3));quadOut('plain',[Q(lo,s.y0),Q(hi,s.y1),Q(hi,s.y1+1.05),Q(lo,s.y0+1.05)],ctr,[0,0,1,1],C(0xb9c9d3))}}}
for(const[z0,z1]of[[111.5,115.5],[128.5,132.5],[143,147]])flight({x0:PX0,x1:126,z0,z1,y0:L2,y1:15.3,ax:'x'},C(0xa9acb0),false);
// ---------- station interior: atrium under the vaults + concourse under the tracks ----------
flat(42,153,NSF-.5,100.2,.09,'floor');
// full-height glass front under the arches (doors at ground)
for(const[a,b]of[[42.5,62],[70,90],[105,125],[133,152.5]]){box(a,b,0,FASC,NSF-.1,NSF+.1,WHITE,{s:'glass',k:'py'});col(a,b,NSF-.3,NSF+.3,0,FASC)}
for(const[a,b]of[[62,70],[90,105],[125,133]])box(a,b,3.4,FASC,NSF-.1,NSF+.1,WHITE,{s:'glass',k:'py'});
for(let x=44;x<153;x+=2.8)box(x-.06,x+.06,0,FASC,NSF-.2,NSF+.2,WH,'plain');
// front fascia: the photo elevation stays on the original front line above the bus bays; white edge beam along its underside
box(42,153,FASC-.6,FASC,70.6,71.2,WH,'plain');
// photo facades from the GPT elevations (refs/new_station_*): ground floor + name band, front/back and both ends
{const TL=new THREE.TextureLoader(),hi=QN!=='low',tx=(n,srgb=true,rep=false)=>new Promise(res=>TL.load('tex/'+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;res(t)},undefined,()=>res(null)));
 const[fC,fN,sC,sN,mC,mN,cC,cN,ceC]=await Promise.all([0,0,0,0,tx('ns_metal',true,true),hi?tx('ns_metal_n',false,true):0,tx('ns_concrete',true,true),hi?tx('ns_concrete_n',false,true):0,tx('ns_ceiling',true,true)]);
 const mk=(map,nm,o={})=>hi?new THREE.MeshStandardMaterial({map,normalMap:nm||null,roughness:.8,metalness:0,...o}):new THREE.MeshLambertMaterial({map,...o});
 const FM=mk(fC,fN,{side:THREE.DoubleSide}),SM=mk(sC,sN,{side:THREE.DoubleSide});TXTM.push(FM,SM);
 const H=15.8,DOOR=3.4,doors=[[62,70],[90,105],[125,133]];
 // facade strip on plane z (front/back) or x (ends), cut around holes [p0,p1,y0,y1] so doors and the skybridge stay open
 const strip=(mat,a0,a1,top,fixed,alongX,flip,holes)=>{const pos=[],uv=[],ix=[],u=p=>{const t=(p-a0)/(a1-a0);return flip?1-t:t},P=(p,y)=>alongX?[p,y,fixed]:[fixed,y,p];
  const ys=[...new Set([0,top,...holes.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=0&&y<=top).sort((a,b)=>a-b);
  for(let k=1;k<ys.length;k++){const y0=ys[k-1],y1=ys[k],ym=(y0+y1)/2,hs=holes.filter(h=>h[2]<=ym&&h[3]>=ym).sort((a,b)=>a[0]-b[0]);let c=a0;
   const seg=(p0,p1)=>{if(p1-p0<.01)return;const o=pos.length/3;[[p0,y0],[p1,y0],[p1,y1],[p0,y1]].forEach(([p,y])=>{pos.push(...P(p,y));uv.push(u(p),y/H)});ix.push(o,o+1,o+2,o,o+2,o+3)};
   hs.forEach(h=>{seg(c,h[0]);c=Math.max(c,h[1])});seg(c,a1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;S.add(m)};
 const DH=doors.map(([a,b])=>[a,b,0,DOOR]);
 // facades are modelled in Blender (scripts/ns_facade.py → public/models/ns_facades.glb): concrete pilasters, slotted aluminium bands,
 // recessed curtain wall, louvres, shutters, entrance doors. Placed in station coordinates (this block runs inside the station XF).
 {const ox=SDX,oz=SDZ;new GLTFLoader().load('models/ns_facades.glb',gl=>{const put=(name,x,z,ry)=>{const o=gl.scene.getObjectByName(name);if(!o)return;const c=o.clone();c.position.set(x+ox,0,z+oz);c.rotation.set(0,ry,0);
   const cut=name==='ns_front'?[new THREE.Plane(new THREE.Vector3(-1,0,0),44+ox),new THREE.Plane(new THREE.Vector3(1,0,0),-151-ox),new THREE.Plane(new THREE.Vector3(0,1,0),-12.6),new THREE.Plane(new THREE.Vector3(0,0,-1),69+oz),new THREE.Plane(new THREE.Vector3(0,0,1),-(73+oz))]:null;if(cut)R.localClippingEnabled=true;
   c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(cut){m.material=m.material.clone();Object.assign(m.material,{clippingPlanes:cut,clipIntersection:true,clipShadows:true})}const mm=m.material;if(mm.transparent){mm.depthWrite=false;mm.side=THREE.DoubleSide}if(mm.map)mm.map.anisotropy=ANISO}});THREE.Object3D.prototype.add.call(S,c)};
   put('ns_front',153,70.9,Math.PI);put('ns_back',42,158.7,0);put('ns_end_w',41.4,71.5,-Math.PI/2);put('ns_end_e',153.6,158,Math.PI/2)})}
 textPlane('臺中車站  Taichung Station',13,1.25,'#eef0ef','#1f3f8f',97.5,14.95,70.22,Math.PI);
 // ends stop under the viaduct deck so trains run straight through the station
 // roof: standing-seam metal on top (seams run down the slope), white truss ceiling with skylights underneath
 if(mC){mC.center.set(.5,.5);mC.rotation=Math.PI/2;if(mN){mN.center.set(.5,.5);mN.rotation=Math.PI/2}metalM.map=mC;metalM.color.set(0xffffff);metalM.shininess=60;metalM.needsUpdate=true}
 if(ceC){ceC.repeat.set(.6,.6);underM.map=ceC;underM.needsUpdate=true}
 if(cC){const cm=mk(cC,cN);cC.repeat.set(1,1);NSCON=cm}}
box(42,153,3.3,3.6,NSF-.3,NSF+.3,WH,'plain');
// side & back walls
for(const[x,z0,z1]of[[42,71.5,78.7],[42,93.1,158],[153,71.5,122],[153,129.2,158]]){box(x-.4,x+.4,0,12.5,z0,z1,CON,{s:'wall'});col(x-.6,x+.6,z0,z1,0,12.5)}box(41.6,42.4,10.6,12.5,78.7,93.1,CON,'plain');box(152.6,153.4,4.5,12.5,122,129.2,CON,'plain');
for(const[a,b]of[[42,90],[105,153]]){box(a,b,0,12.5,158,158.3,CON,'plain');col(a,b,157.8,158.5,0,12.5)}
// deck front face seen from the atrium
box(42,153,L2+1.4,12.5,99.6,100,C(0xe7e2d8),'plain');
// ---------- floors: 1F bus station + entrance lobby, 2F train hall over the whole footprint, 3F platforms on the deck ----------
// 2F slab z 71→158 (covers the 1F bus bays C/D), open wells over the 1F→2F escalators
const H2=[[46,62,95,98.6],[133,149,95,98.6],[42,50.5,77,93.5],[83.3,90.7,73.3,76.6]];// last but one: west entrance flights; last: bus island C stair// last: west entrance flights
{const xs=[...new Set([42,153,...H2.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),zs=[...new Set([71,158,...H2.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const x0=xs[i-1],x1=xs[i],z0=zs[j-1],z1=zs[j];if(H2.some(h=>x0>=h[0]&&x1<=h[1]&&z0>=h[2]&&z1<=h[3]))continue;
  flat(x0,x1,z0,z1,L2+.09,'floor');flat(x0,x1,z0,z1,FASC-.02,'lit',C(0xe4e2dc))}
 box(42,153,FASC,L2,70.9,71.4,WH,'plain');
 // inside face of the 2F front: white lining behind the photo fascia (so the elevation isn't seen mirrored from the hall), open at the skybridge and the two plaza-stair entries
 // 2F front is open to the station-front deck (natural ventilation, no curtain wall at walking level): structural columns on a 12 m grid only
 for(const[a,b,y0]of[[42,44,L2],[151,153,L2],[44,151,12.6]])box(a,b,y0,15.8,71.15,71.3,C(0xeeece7),{s:'wall',t:'plain'});
 for(const[a,b]of[[42,44],[151,153]])col(a,b,71,71.4,L2,15.8);
 for(const x of[56,68,80,92,116,128,140]){box(x-.45,x+.45,L2,12.6,70.6,71.5,C(0xd8d5cd),'plain');col(x-.5,x+.5,70.5,71.6,L2,12.6)}
 // glass balustrades round the wells (open on the arrival side)
 for(const[x0,x1,z0,z1,open]of[[...H2[0],'px'],[...H2[1],'nx']]){const G2=(a,b,c,d)=>{box(a,b,L2,L2+1.1,c,d,WHITE,{s:'glass',k:'py'});box(a,b,L2+1.1,L2+1.18,c,d,C(0xb0b6bb),'plain');col(a,b,c,d,L2,L2+1.2)};
  G2(x0,x1,z0-.1,z0);G2(x0,x1,z1,z1+.1);if(open!=='nx')G2(x0-.1,x0,z0,z1);if(open!=='px')G2(x1,x1+.1,z0,z1)}}
// 1F lobby lights + back wall (behind it: station plant rooms under the tracks)
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide}),lg=new THREE.PlaneGeometry(3,.4),L=[];for(let x=48;x<150;x+=6)for(const z of[74,80,86,92,96.5])L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length),_m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,FASC-.05,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
box(42,153,0,FASC,100.2,100.5,CON,{s:'wall'});col(42,153,100,100.7,0,FASC);
textPlane('↑ 2F 火車大廳・售票・商店  Train Hall・Tickets・Shops',30,1.1,'#1c4f9c','#ffffff',97.5,4.2,100.15,Math.PI);
// 1F → 2F: escalator pair + stair in each well (west rises toward +x, east toward −x)
for(const[x0,x1,rev]of[[46,62,false],[133,149,true]]){escFlight({x0,x1,z0:95,z1:96.4,y0:0,y1:L2,ax:'x',rev});escFlight({x0,x1,z0:96.6,z1:98,y0:0,y1:L2,ax:'x',rev});flight({x0,x1,z0:98.1,z1:98.55,y0:0,y1:L2,ax:'x',rev},C(0xa9acb0),true,false);
 textPlane('2F 火車大廳 Train Hall ↑',6,.7,'#1c4f9c','#ffffff',rev?x1+.3:x0-.3,2.6,96.7,rev?Math.PI/2:-Math.PI/2)}
// 站前廣場 → 2F: grand stairs with escalators either side of the bus station (as in the photo: blue-and-white tiled pillars on the steps, green arch sculpture)
{const TILE2=ctex(128,256,(k)=>{k.fillStyle='#f4f6f8';k.fillRect(0,0,128,256);k.strokeStyle='#1f5fa8';k.lineWidth=5;for(let y=0;y<256;y+=32){k.beginPath();k.arc(32,y+16,12,0,6.3);k.arc(96,y+16,12,0,6.3);k.stroke();k.beginPath();k.moveTo(64,y);k.lineTo(64,y+32);k.moveTo(0,y+16);k.lineTo(128,y+16);k.stroke()}k.strokeStyle='#9cb4cc';k.lineWidth=1;for(let y=0;y<256;y+=32)k.strokeRect(0,y,128,32)});
 const tm=new THREE.MeshLambertMaterial({map:TILE2});
}
// interior tree columns rising to the vault
for(const x of[70,125]){box(x-1,x+1,0,2.2,84,86,WHITE,{s:'plain',t:'plain'});col(x-1.1,x+1.1,83.9,86.1,0,6);col(x-.6,x+.6,84.4,85.6,L2,L2+6);const v=VAULTS[x<97.5?0:1],tk=19;STRUT.push([[x,2.2,85],[x,tk,85],.55]);
 for(const[dx,dz]of[[-7,-6],[7,-6],[-7,6],[7,6],[0,-8],[0,8]]){const xx=x+dx;STRUT.push([[x,tk,85],[xx,vy(v,Math.min(v.xb,Math.max(v.xa,xx)))-.8,85+dz],.25])}}
// ---- 2F (L2): fare gates, ticketing, shops, lockers, seating — built at YB=L2 ----
YB=L2;
// fare gates under the deck edge + sign band
for(let x=72;x<124;x+=2.3){box(x,x+.4,0,1.05,98.6,101.4,C(0xbcc4cb),'plain');box(x,x+.4,1.05,1.12,98.6,101.4,C(0x2a3340),'plain');col(x,x+.4,98.6,101.4,0,1.2);box(x+.4,x+2.3,.7,.95,99.9,100.1,C(0xc04040),{s:'glass'})}
for(const[a,b]of[[43,72],[124,152]]){box(a,b,0,1.2,99.9,100.1,WHITE,{s:'glass',k:'py'});col(a,b,99.7,100.3,0,1.3)}
YB=0;
textPlane('臺 中 車 站   Taichung Station',34,1.6,'#efe7d4','#1c4f9c',97.5,11.1,99.45,Math.PI);
{const c=document.createElement('canvas');c.width=1024;c.height=320;const k=c.getContext('2d');k.fillStyle='#0b0b0b';k.fillRect(0,0,1024,320);k.font='bold 40px "Noto Sans TC",monospace';k.fillStyle='#7fd0ff';
 ['車次   車種   開往     時間   月台','2025  區間   彰化     20:12   1A','1531  自強   潮州     20:18   2B','2214  區間   新竹     20:25   2A','  151  莒光   花蓮     20:41   1B'].forEach((r,i)=>{k.fillStyle=i?'#ffb43a':'#7fd0ff';k.fillText(r,30,52+i*60)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const bm=new THREE.MeshBasicMaterial({map:t});for(const x of[58,137]){const p=new THREE.Mesh(new THREE.PlaneGeometry(9,2.8),bm);p.position.set(x,11,99.4);p.rotation.y=Math.PI;S.add(p)}}
// ticket machines, service centre, benches (2F front hall)
YB=L2;
for(let z=74;z<94;z+=2.2){box(43,44,0,1.8,z,z+1.1,C(0x1d4f9c),'plain');quad('plain',[44.02,1,z+.15],[44.02,1,z+.95],[44.02,1.6,z+.95],[44.02,1.6,z+.15],[0,0,1,1],C(0x9fd3ff));col(43,44.2,z,z+1.1,0,2)}
box(132,148,0,1.1,90,92.5,C(0xf2f0ea),'plain');box(131.8,148.2,1.1,1.2,89.8,92.7,C(0x9a8f7e),'plain');col(132,148,90,92.5,0,1.2);textPlane('旅客服務中心  Service Center',12,.9,'#1c4f9c','#ffffff',140,3.4,92.6,Math.PI);
for(const x of[52,58,137,143])for(const z of[80,88]){box(x,x+4,.45,.55,z,z+.6,C(0xc9a26b),'plain');box(x+.2,x+.4,0,.45,z+.1,z+.5,C(0x555),'plain');box(x+3.6,x+3.8,0,.45,z+.1,z+.5,C(0x555),'plain');col(x,x+4,z,z+.6,0,.6)}
YB=0;
// concourse under the tracks: columns, ceiling lights, shops, platform signs
for(let x=52;x<150;x+=20)for(const z of[104,146]){if(x>98&&x<128&&z>140)continue;box(x-.7,x+.7,0,12.5,z-.7,z+.7,C(0xe9e6df),'plain');col(x-.8,x+.8,z-.8,z+.8,0,12.5)}
const lmat=c=>new THREE.MeshLambertMaterial({color:c});
// ---------- concourse interior: drop ceiling, shops, escalators, lockers, wayfinding ----------
const OPEN=[[99,127,111,118],[99,127,128,135],[99,127,142.5,149.5]];
{const cc=C(0xe9e9e6);for(const[x0,x1,z0,z1]of[[42.5,152.5,100.2,111],[42.5,152.5,118,128],[42.5,152.5,135,142.5],[42.5,152.5,149.5,158],[42.5,99,111,118],[127,152.5,111,118],[42.5,99,128,135],[127,152.5,128,135],[42.5,99,142.5,149.5],[127,152.5,142.5,149.5]])flat(x0,x1,z0,z1,L2+4.3,'lit',C(0xd9d9d5))}
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide});const lg=new THREE.PlaneGeometry(4,.5);const L=[];for(let x=60;x<150;x+=7.5)for(let z=103;z<147;z+=4.5)if(!OPEN.some(o=>x>o[0]-2&&x<o[1]+2&&z>o[2]-1&&z<o[3]+1))L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length);const _m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,L2+4.27,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
// escalators beside the stairs (walkable like stairs), 2F → platforms
for(const[z0,z1]of[[115.7,117.3],[132.7,134.3],[147.2,148.8]])escFlight({x0:PX0,x1:126,z0,z1,y0:L2,y1:15.3,ax:'x'});
// product / fridge / book / menu textures
T.goods=ctex(512,256,(k)=>{k.fillStyle='#e9e9e6';k.fillRect(0,0,512,256);for(let r=0;r<3;r++){const y=r*85;k.fillStyle='#b8bcc0';k.fillRect(0,y+76,512,9);let x=2;while(x<510){const w=10+rnd()*22,h=30+rnd()*40;k.fillStyle=`hsl(${rnd()*360},${50+rnd()*40}%,${40+rnd()*30}%)`;k.fillRect(x,y+76-h,w-2,h);k.fillStyle='rgba(255,255,255,.55)';k.fillRect(x+2,y+76-h*.6,w-6,h*.18);x+=w}}});
T.fridge=ctex(512,256,(k)=>{k.fillStyle='#2b3036';k.fillRect(0,0,512,256);for(let d=0;d<4;d++){const x0=d*128+6;k.fillStyle='#dfe9ef';k.fillRect(x0,6,116,244);for(let r=0;r<4;r++){const y=r*60+14;k.fillStyle='#9aa3aa';k.fillRect(x0,y+48,116,4);for(let i=0;i<9;i++){k.fillStyle=`hsl(${rnd()*360},70%,${40+rnd()*25}%)`;k.fillRect(x0+4+i*12.5,y+10+rnd()*8,9,38)}}k.fillStyle='rgba(255,255,255,.25)';k.fillRect(x0+8,6,14,244)}});
T.books=ctex(512,256,(k)=>{k.fillStyle='#6b4a2f';k.fillRect(0,0,512,256);for(let r=0;r<4;r++){const y=r*64;k.fillStyle='#5a3d27';k.fillRect(0,y+58,512,6);let x=2;while(x<510){const w=5+rnd()*9,h=34+rnd()*20;k.fillStyle=`hsl(${rnd()*360},${30+rnd()*50}%,${25+rnd()*45}%)`;k.fillRect(x,y+58-h,w-1,h);x+=w}}});
TILE.goods=[1,1];TILE.fridge=[1,1];TILE.books=[1,1];
function menuTex(title,items,bg){const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,512,256);k.fillStyle='#fff';k.font='bold 34px "Noto Sans TC",sans-serif';k.fillText(title,20,44);k.font='24px "Noto Sans TC",sans-serif';items.forEach((it,i)=>{k.fillText(it[0],20+(i%2)*250,90+Math.floor(i/2)*40);k.fillText(it[1],180+(i%2)*250,90+Math.floor(i/2)*40)});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function boardAt(tex,x,y,z,w,h,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)}
const CLERKS=[],SHOPR=[];
const RY={nz:Math.PI,px:Math.PI/2,pz:0,nx:-Math.PI/2};
function shop(R,dir,name,sc,kind){const W=along(dir)?R.x1-R.x0:R.z1-R.z0,D=along(dir)?R.z1-R.z0:R.x1-R.x0,Lr=(a0,a1,b0,b1)=>L(dir,R,a0,a1,b0,b1),ctr=(a,b)=>{const r=Lr(a,a,b,b);return[r[0],r[2]]};
 SHOPR.push([R.x0,R.x1,R.z0,R.z1,YB]);flat(R.x0,R.x1,R.z0,R.z1,.11,'floor');
 const wc=C(0xf4f2ee),bk=Lr(0,W,D-.2,D);box(bk[0],bk[1],0,4.3,bk[2],bk[3],wc,'wall');col(bk[0],bk[1],bk[2],bk[3],0,4.3);
 for(const[a0,a1]of[[0,.2],[W-.2,W]]){const r=Lr(a0,a1,0,D);box(r[0],r[1],0,4.3,r[2],r[3],wc,'wall');col(r[0],r[1],r[2],r[3],0,4.3)}
 const d0=W*.3,d1=d0+2;for(const[a0,a1]of[[.2,d0],[d1,W-.2]]){const r=Lr(a0,a1,0,.08);box(r[0],r[1],0,3.2,r[2],r[3],WHITE,{s:'glass',k:'py'});col(r[0],r[1],r[2],r[3],0,3.2)}
 {const r=Lr(0,W,0,.25);box(r[0],r[1],3.2,4.3,r[2],r[3],C(0x2a2e33),'plain');const[cx,cz]=ctr(W/2,-.02);textPlane(name,Math.min(W*.8,8),.85,sc,'#ffffff',cx,3.75,cz,RY[dir])}
 flat(R.x0,R.x1,R.z0,R.z1,4.3,'lit',C(0xdedcd6));{const r=Lr(1,W-1,1.5,D-1.5);flat(r[0],r[1],r[2],r[3],4.28,'lit',C(0xfff6dd))}
 const shelf=(a0,a1,b0,b1,h,tex)=>{const r=Lr(a0,a1,b0,b1),len=a1-a0,uv=[0,0,len/2.2,1],ff=along(dir)?{nz:{g:tex,uv},pz:{g:tex,uv}}:{px:{g:tex,uv},nx:{g:tex,uv}};box(r[0],r[1],0,h,r[2],r[3],C(0xd9d9d6),{s:'plain',f:ff});col(r[0],r[1],r[2],r[3],0,h)};
 const counter=(a0,a1,b0,b1,c=0x9b7a55)=>{const r=Lr(a0,a1,b0,b1);box(r[0],r[1],0,1.05,r[2],r[3],C(c),'plain');box(r[0]-.05,r[1]+.05,1.05,1.12,r[2]-.05,r[3]+.05,C(0xeeeeee),'plain');col(r[0],r[1],r[2],r[3],0,1.2);const q=Lr(a0+.3,a0+.8,b0+.2,b0+.6);box(q[0],q[1],1.12,1.45,q[2],q[3],C(0x333333),'plain')};
 const clerk=(a,b)=>{const[x,z]=ctr(a,b);CLERKS.push([x,z,RY[dir]+Math.PI,YB])};
 const back=(tex,h=2.3)=>{const r=Lr(.4,W-.4,D-.85,D-.2),len=W-.8,uv=[0,0,len/2.2,1];box(r[0],r[1],0,h,r[2],r[3],C(0xd0d0cc),{s:'plain',f:{[dir]:{g:tex,uv}}});col(r[0],r[1],r[2],r[3],0,h)};
 const menu=(title,items,bg)=>{const[x,z]=ctr(W/2,D-.25);boardAt(menuTex(title,items,bg),x,3.2,z,Math.min(W*.7,6),1.6,RY[dir])};
 if(kind==='store'||kind==='store2'){back(kind==='store'?'fridge':'goods');shelf(1.2,W-3.2,2.4,3,1.7,'goods');shelf(1.2,W-3.2,4.1,4.7,1.7,'goods');counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='gift'){back('goods');for(let i=0;i<3;i++){const a=1+i*(W-3)/3;const r=Lr(a,a+2,2.6,3.8);box(r[0],r[1],0,.85,r[2],r[3],C(0x8d5a2b),'plain');col(r[0],r[1],r[2],r[3],0,1);for(let j=0;j<6;j++){const q=Lr(a+.15+(j%3)*.6,a+.65+(j%3)*.6,2.75+Math.floor(j/3)*.55,3.2+Math.floor(j/3)*.55);box(q[0],q[1],.85,.85+.18+rnd()*.3,q[2],q[3],C(pick([0xc62828,0xf2c230,0xb71c1c,0xffffff])),'plain')}}counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='drink'){counter(d1+.4,W-.3,1.6,2.3,0x5d3a1a);clerk(W-2,3.2);menu('手搖飲 MENU',[['珍珠奶茶','55'],['四季春','35'],['鮮奶茶','60'],['冬瓜檸檬','50'],['多多綠','50'],['芋頭鮮奶','65']],'#3e2415');back('fridge',1.2)}
 if(kind==='cafe'){counter(W-4,W-.3,1.4,2.1,0x2e5d34);clerk(W-2,2.9);menu('COFFEE',[['美式','80'],['拿鐵','110'],['卡布奇諾','110'],['手沖','150']],'#1f3b24');
  for(const a of[1.6,3.6]){const[x,z]=ctr(a,3.4);const t=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.75,16),lmat(0x6d4c35));t.position.set(x,.38,z);S.add(t);col(x-.45,x+.45,z-.45,z+.45,0,.8);for(const o of[-.75,.75]){const q=Lr(a+o-.2,a+o+.2,3.2,3.6);box(q[0],q[1],0,.45,q[2],q[3],C(0x3b3b3b),'plain')}}}
 if(kind==='bakery'){back('goods');for(let i=0;i<2;i++){const a=1+i*3.2,r=Lr(a,a+2.6,2,3);box(r[0],r[1],0,.9,r[2],r[3],C(0xe8dcc4),'plain');col(r[0],r[1],r[2],r[3],0,1.3);const g=Lr(a,a+2.6,2,3);box(g[0],g[1],.9,1.35,g[2],g[3],WHITE,{s:'glass'});for(let j=0;j<8;j++){const q=Lr(a+.2+(j%4)*.6,a+.6+(j%4)*.6,2.15+Math.floor(j/4)*.4,2.45+Math.floor(j/4)*.4);box(q[0],q[1],.9,1.05,q[2],q[3],C(pick([0xc98b4a,0xb5773a,0xe0b070])),'plain')}}counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='bento'){counter(d1+.3,W-.3,1.2,2,0x1d4f9c);clerk(W-2,2.8);menu('鐵路便當',[['排骨便當','100'],['雞腿便當','120'],['素食便當','90'],['紀念便當','150']],'#0d2d5e');for(let j=0;j<6;j++){const q=Lr(d1+.6+j*.55,d1+1.05+j*.55,1.3,1.8);box(q[0],q[1],1.12,1.24,q[2],q[3],C(0xd23b2b),'plain')}}
 if(kind==='books'){back('books',3);const r=Lr(.25,.85,1,D-1);box(r[0],r[1],0,2.6,r[2],r[3],C(0x6b4a2f),{s:'plain',f:along(dir)?{px:{g:'books',uv:[0,0,2,1]}}:{pz:{g:'books',uv:[0,0,2,1]}}});col(r[0],r[1],r[2],r[3],0,2.6);
  const t=Lr(W*.45,W*.45+2.4,2.4,3.6);box(t[0],t[1],0,.8,t[2],t[3],C(0x8d6e4f),'plain');col(t[0],t[1],t[2],t[3],0,1);for(let j=0;j<8;j++){const q=Lr(W*.45+.1+(j%4)*.58,W*.45+.6+(j%4)*.58,2.5+Math.floor(j/4)*.55,2.95+Math.floor(j/4)*.55);box(q[0],q[1],.8,.86,q[2],q[3],C(pick(SB.map(h=>parseInt(h.slice(1),16)))),'plain')}counter(W-2.4,W-.4,.9,1.6);clerk(W-1.4,2.1)}
 if(kind==='tech'){back('goods',2.6);const t=Lr(1.2,W-3.2,2.6,3.6);box(t[0],t[1],0,.85,t[2],t[3],C(0xf5f5f5),'plain');col(t[0],t[1],t[2],t[3],0,1);for(let j=0;j<5;j++){const q=Lr(1.5+j*1.2,2.1+j*1.2,2.9,3.3);box(q[0],q[1],.85,.88,q[2],q[3],C(0x111111),'plain')}counter(W-2.6,W-.4,.9,1.6,0x37474f);clerk(W-1.5,2.1)}}
const SHOPLIST=[[{x0:43,x1:50,z0:103,z1:114},'px','便利商店','#0a7d3e','store'],[{x0:43,x1:50,z0:115,z1:126},'px','太陽餅 伴手禮','#b71c1c','gift'],[{x0:43,x1:50,z0:127,z1:138},'px','珍珠奶茶','#5d3a1a','drink'],[{x0:43,x1:50,z0:139,z1:147},'px','藥妝','#c2185b','store2'],
 [{x0:56,x1:68,z0:148.5,z1:157.7},'nz','咖啡','#2e5d34','cafe'],[{x0:69,x1:81,z0:148.5,z1:157.7},'nz','麵包坊','#8d5a2b','bakery'],[{x0:82,x1:94,z0:148.5,z1:157.7},'nz','鐵路便當','#1d4f9c','bento'],[{x0:129,x1:141,z0:148.5,z1:157.7},'nz','書報雜誌','#1d3f7a','books'],[{x0:142,x1:152.5,z0:148.5,z1:157.7},'nz','手機配件','#37474f','tech']];
YB=L2;
SHOPLIST.forEach(s=>shop(...s));
// lockers, ATMs, restroom on the east wall
for(let z=104;z<127;z+=1.15){box(151,152.5,0,2.2,z,z+1.1,C(0x9fb3c2),'plain');for(let j=0;j<4;j++)quad('plain',[150.98,.1+j*.53,z+1.02],[150.98,.1+j*.53,z+.08],[150.98,.58+j*.53,z+.08],[150.98,.58+j*.53,z+1.02],[0,0,1,1],C(j%2?0xb9cad6:0xa9bccb));col(151,152.5,z,z+1.1,0,2.2)}
textPlane('置物櫃 Lockers',5,.7,'#37474f','#ffffff',150.9,2.7,115,-Math.PI/2);
for(const z of[129,131.2]){box(151.3,152.5,0,1.9,z,z+1.6,C(0x2c3e50),'plain');quad('plain',[151.28,1,z+1.4],[151.28,1,z+.2],[151.28,1.5,z+.2],[151.28,1.5,z+1.4],[0,0,1,1],C(0x8fd3ff));col(151.3,152.5,z,z+1.6,0,1.9)}
textPlane('ATM',2.4,.6,'#c62828','#ffffff',151.2,2.3,130.8,-Math.PI/2);
quadOut('plain',[[152.3,0,136],[152.3,0,140],[152.3,2.6,140],[152.3,2.6,136]],[156,1,138],[0,0,1,1],C(0x5c6b77));textPlane('洗手間 Restrooms',5,.7,'#1c4f9c','#ffffff',152.2,3.2,138,-Math.PI/2);
// seating in the concourse
for(const x of[60,68,76,84])for(const z of[106,110]){box(x,x+5,.45,.55,z,z+.55,C(0x8fa3b5),'plain');box(x,x+5,.55,1,z+.45,z+.55,C(0x8fa3b5),'plain');col(x,x+5,z,z+.6,0,1)}
// hanging wayfinding signs (double sided)
function hang(a,b,x,y,z,w,ry){const h=.75;textPlane(a,w,h,'#1d3557','#ffffff',x,y,z-.03*Math.cos(ry),ry+Math.PI);textPlane(b,w,h,'#1d3557','#ffffff',x,y,z+.03*Math.cos(ry),ry);box(x-w/2,x+w/2,y+h/2,y+h/2+.05,z-.04,z+.04,C(0x333333),'plain')}
hang('↑ 月台 Platforms 1A/1B・2A/2B・3','↓ 出口 Exit　→ 置物櫃 Lockers',85,3.5,104,16,0);
hang('↑ 剪票口 Gates　→ 售票 Tickets','↓ 1F 公車・出口 Bus・Exit　↗ 轉運中心 Transfer Center',97.5,3.6,80,22,0);
// atrium: ticket windows, ad pillars, potted plants
for(let i=0;i<4;i++){const z=74+i*3.4;box(149.6,152.5,0,1.1,z,z+3,C(0xd8d2c4),'plain');box(149.6,149.7,1.1,2.6,z+.1,z+2.9,WHITE,{s:'glass'});col(149.6,152.5,z,z+3,0,2.6);textPlane(String(i+1),.6,.6,'#1c4f9c','#ffffff',149.55,2.9,z+1.5,-Math.PI/2);CLERKS.push([151.6,z+1.5,Math.PI/2,YB])}
textPlane('售票 Tickets',6,.9,'#1c4f9c','#ffffff',149.5,3.7,80.8,-Math.PI/2);box(149.6,152.5,3.2,4.2,74,87.6,C(0x2a2e33),'plain');
const ADS=[['台中 歡迎您','Welcome to Taichung','#0b5d3b'],['太陽餅之都','Sun Cake City','#c62828'],['綠空鐵道','Green Rail Trail','#1d4f9c']];
ADS.forEach(([a,b,c],i)=>{const x=62+i*35,z=92;box(x-.6,x+.6,0,2.8,z-.6,z+.6,C(0x2a2e33),'plain');col(x-.7,x+.7,z-.7,z+.7,0,3);for(const[ry,dz]of[[Math.PI,-.62],[0,.62]]){const cv2=document.createElement('canvas');cv2.width=256;cv2.height=512;const k=cv2.getContext('2d');const g=k.createLinearGradient(0,0,0,512);g.addColorStop(0,c);g.addColorStop(1,'#111');k.fillStyle=g;k.fillRect(0,0,256,512);k.fillStyle='#fff';k.font='bold 40px "Noto Sans TC",sans-serif';k.textAlign='center';k.fillText(a,128,210);k.font='22px sans-serif';k.fillText(b,128,260);const t=new THREE.CanvasTexture(cv2);t.colorSpace=THREE.SRGBColorSpace;boardAt(t,x,1.5,z+dz,1.05,2.2,ry)}});
for(const[x,z]of[[47,76],[47,92],[150.5,93],[80,74.5],[115,74.5]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.35,.8,14),lmat(0x5b5f63));p.position.set(x,.4,z);S.add(p);const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),lmat(0x3f7a35));f.position.set(x,1.4,z);f.scale.set(1,1.3,1);f.castShadow=true;S.add(f);col(x-.5,x+.5,z-.5,z+.5,0,2)}
YB=0;
// platform extras: vending machines, waiting rooms
for(const[zc,side]of[[113.5,1],[130.5,1],[145.25,1]]){for(const x of[40,180]){box(x,x+1,15.3,17.2,zc+side*2.2,zc+side*2.2+.8,C(0xc62828),'plain');quad('plain',[x+.1,16,zc+side*2.2-.01],[x+.9,16,zc+side*2.2-.01],[x+.9,17,zc+side*2.2-.01],[x+.1,17,zc+side*2.2-.01],[0,0,1,1],C(0xdfe9ef));col(x,x+1,zc+1.6,zc+3.2,15,18)}
 box(150,158,15.3,18,zc-2,zc+2,WHITE,{s:'glass'});box(150,158,18,18.15,zc-2,zc+2,C(0xdddddd),'plain');col(150,158,zc-2,zc+2,15,18);textPlane('候車室 Waiting Room',5,.6,'#1d3557','#fff',154,18.6,zc-2.05,Math.PI)}

for(const[i,s]of STAIRS.slice(0,3).entries())textPlane(`${['3','2A/2B','1A/1B'][i]}  月台  Platform`,8,1,'#1c4f9c','#ffffff',s.x0-.2,L2+3,(s.z0+s.z1)/2,-Math.PI/2);
// platform furniture: name boards, benches, signs
for(const[zc,ry]of[[109.7,Math.PI],[117.3,0],[126.7,Math.PI],[134.3,0],[141.2,Math.PI],[149.3,0]]){for(let x=-60;x<260;x+=60){if(x>90&&x<130)continue;
 const g=textPlane('臺中  Taichung',6,1.1,'#ffffff','#1d3557',x,18.2,zc,ry);box(x-3.1,x-2.95,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');box(x+2.95,x+3.1,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');
 const bz=zc+(ry?1.6:-1.6);box(x+8,x+12,15.75,15.85,bz-.3,bz+.3,C(0x2f6fb0),'plain');box(x+8.2,x+8.4,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain');box(x+11.6,x+11.8,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain')}}
for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]])for(let x=-67;x<272;x+=1.2)box(x,x+.6,15.31,15.33,z0+.75,z0+1.05,C(0xf2c230),'plain'),box(x,x+.6,15.31,15.33,z1-1.05,z1-.75,C(0xf2c230),'plain');

endXF();
for(let i=_st0;i<STRUT.length;i++)for(const k of[0,1]){STRUT[i][k]=[STRUT[i][k][0]+SDX,STRUT[i][k][1],STRUT[i][k][2]+SDZ]}
