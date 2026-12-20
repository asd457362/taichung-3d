// ---------- 站前平台：新站西端前方的抬高平台（鋼之巨蜻蜓、玻璃方塊天窗），西南側一整片與花台交錯的大階梯接站前廣場。
// Corners from the satellite view (calibrated on the OSM escalators): D(81.3,-23.2) → C(111.5,-14.2) along the station front,
// A(89.3,-48.9) / B(119.6,-37.5) along the bus road. Height estimated from photos.
let STEM7=null;{const D=[81.3,-23.2],U=[0.958,0.286],V=[-U[1],U[0]],LT=31.5,LO=26.9,HP=4.5,FP={cx:D[0],cz:D[1],ax:U[0],az:U[1]};// t along D→C, o: 0 at D-C edge, -LO at A-B edge
 const W=(t,o)=>[D[0]+U[0]*t+V[0]*o,D[1]+U[1]*t+V[1]*o];PLATF=[W(-12.5,1),W(LT+.5,1),W(LT+.5,-LO-.5),W(-12.5,-LO-.5)];
 const g=new THREE.Group();g.position.set(D[0],0,D[1]);g.rotation.y=Math.atan2(-U[1],U[0]);S.add(g);// local x=t, z=o
 const MS=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o}),TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const pave=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/2.4),normalMap:tx('tc_pave_n',1/2.4),color:0xe9e5dc,roughness:.85}),conc=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),roughness:.9}),
  stone=MS(0xcdc8bf),edge=MS(0x8e9196),soil=MS(0x4a3a28),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
 const uvm=(geo,s=1)=>{const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));uv.setXY(i,(ay>.5?p.getX(i):ax>.5?p.getZ(i):p.getX(i))*s,(ay>.5?p.getZ(i):p.getY(i))*s)}return geo};
 // podium + paved top. The south band (o < -16.5, and o < -12 at the east end) is a deck on columns: the 臺中轉運中心南站 bus lane
 // (OSM 229906872 → 642475140, o ≈ -21) runs along the plaza edge beside the grand stair and under the platform to bays A–D under the new station.
 {const OB=-16.5,TE=26,OE=-12,DK=.7;const slab=(t0,t1,o0,o1,y0,y1,mats)=>{const b=new THREE.BoxGeometry(t1-t0,y1-y0,o1-o0);b.translate((t0+t1)/2,(y0+y1)/2,(o0+o1)/2);uvm(b);add(b,mats,0,0,0)};
  const M6=[conc,conc,pave,conc,conc,conc],dkU=MS(0x9a9b98,{roughness:.9}),M7=[conc,conc,pave,dkU,conc,conc];
  slab(0,TE,OB,0,0,HP,M6);slab(TE,LT,OE,0,0,HP,M6);slab(0,LT,-LO,OB,HP-DK,HP,M7);slab(TE,LT,OB,OE,HP-DK,HP,M7);walkFloor(FP,0,LT,-LO,0,HP);
  for(const t of[1.2,10.5,19.8,29.5]){add(new THREE.BoxGeometry(1,HP-DK,1),conc,t,(HP-DK)/2,-LO+.7);ocol(FP,t-.55,t+.55,-LO+.15,-LO+1.25,0,HP-DK)}
  // underside lights over the bus lane
  {const lm=new THREE.MeshBasicMaterial({color:0xfff6dc});for(let t=3;t<LT;t+=6){const l=add(new THREE.PlaneGeometry(2.4,.3),lm,t,HP-DK-.01,-21,false);l.rotation.x=Math.PI/2}}
  ocol(FP,0,TE,OB-.2,OB,0,HP);ocol(FP,TE,TE+.2,OB,OE,0,HP);ocol(FP,TE,LT,OE-.2,OE,0,HP);
  ocol(FP,0,LT,-LO-.2,-LO,HP-DK,HP+1.1);ocol(FP,LT,LT+.2,OE,0,0,HP+1.1);ocol(FP,LT,LT+.2,-LO,OE,HP-DK,HP+1.1);ocol(FP,0,LT,0,.2,0,HP+1.1);ocol(FP,-.2,0,-LO,OB,HP-DK,HP+1.1);
  for(const[a,b2,o]of[[0,LT,-LO+.1],[0,LT,-.1]]){add(new THREE.BoxGeometry(b2-a,1.05,.03),GL,(a+b2)/2,HP+.55,o,false);add(new THREE.BoxGeometry(b2-a,.06,.08),edge,(a+b2)/2,HP+1.08,o)}
  for(const[tt,o0,o1]of[[LT-.1,-LO,0],[.1,-LO,OB]]){add(new THREE.BoxGeometry(.03,1.05,o1-o0),GL,tt,HP+.55,(o0+o1)/2,false);add(new THREE.BoxGeometry(.08,.06,o1-o0),edge,tt,HP+1.08,(o0+o1)/2)}}
 // glass skylight cubes over the space below (patterned glass, as in the photos)
 {const pat=ctex(128,128,k=>{k.fillStyle='#5f8a96';k.fillRect(0,0,128,128);k.strokeStyle='#cfe3e8';k.lineWidth=2;for(let i=0;i<14;i++){k.beginPath();k.moveTo(Math.random()*128,Math.random()*128);for(let j=0;j<5;j++)k.lineTo(Math.random()*128,Math.random()*128);k.stroke()}});
  const cm=new THREE.MeshStandardMaterial({map:pat,roughness:.1,metalness:.2,transparent:true,opacity:.82});for(const[t,o]of[[16,-6],[21,-6],[26,-6]]){add(new THREE.BoxGeometry(3.6,4.2,3.6),cm,t,HP+2.1,o);ocol(FP,t-1.9,t+1.9,o-1.9,o+1.9,HP,HP+4.2)}}
 // planters with trees on the platform
 for(const[t,o]of[[8,-11],[18,-11.5],[29,-9.5]]){add(new THREE.BoxGeometry(5,.7,2.4),stone,t,HP+.35,o);add(new THREE.BoxGeometry(4.6,.05,2),soil,t,HP+.68,o,false);ocol(FP,t-2.6,t+2.6,o-1.3,o+1.3,HP,HP+.8);TREES.push([...W(t,o),.8])}
 // 第 7 號出入口景觀大階梯（水逗娘下方；refs/station_exit7_grandstair_2020.jpg）: one full-width flight set in grey stone, three runs with
 // two landings, blue-and-white mosaic bands on the risers, big board-formed concrete planters with grass and small trees on the landings,
 // thick sloped concrete cheek walls with stainless rails, and the 水逗娘 stem rising out of the centre planter.
 {const F2_={cx:D[0],cz:D[1],ax:-U[0],az:-U[1]},RISE=.15,TREAD=.35,LS=16.5,O0=.45,O1=LS-.45;// stair stops at o 16.5: the bus lane runs past its south side// t outward (0 at the platform edge), o toward A
  const g2=new THREE.Group();g2.position.set(D[0],0,D[1]);g2.rotation.y=Math.atan2(U[1],-U[0]);S.add(g2);const add2=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g2.add(o);return o};
  const gstone=MS(0x8f918e,{roughness:.85}),cwall=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),color:0xb9bab5,roughness:.9}),steel=MS(0xc3c7ca,{metalness:.7,roughness:.3});
  const mos=ctex(256,32,k=>{k.fillStyle='#eef1f4';k.fillRect(0,0,256,32);for(let x=0;x<256;x+=8)for(let y=0;y<32;y+=8){const r=Math.sin(x*12.9+y*7.1)*43758%1;k.fillStyle=Math.abs(r)<.55?['#1f4f9c','#2b67b8','#163d7a'][Math.floor(Math.abs(r)*5)%3]:'#e9eef3';k.fillRect(x+.5,y+.5,7,7)}});mos.wrapS=THREE.RepeatWrapping;mos.repeat.set((O1-O0)/4,1);
  const mosM=new THREE.MeshStandardMaterial({map:mos,roughness:.35});
  // profile: three flights of 10 risers with 2.5 m landings
  const SEG=[];let t=0,y=HP;for(let f=0;f<3;f++){const n=Math.round(HP/3/RISE),t1=t+n*TREAD;SEG.push({t0:t,t1,y0:y,y1:y-n*RISE,n});t=t1;y-=n*RISE;if(f<2){SEG.push({t0:t,t1:t+2.5,y0:y,y1:y,n:0});t+=2.5}}
  const RUNS=t,yAt=tt=>{for(const s of SEG)if(tt<=s.t1+1e-6)return s.n?s.y0-(s.y0-s.y1)*(tt-s.t0)/(s.t1-s.t0):s.y0;return 0};
  for(const s of SEG){if(s.n){const d=(s.t1-s.t0)/s.n;for(let i=0;i<s.n;i++){const yy=s.y0-(i+1)*RISE+RISE;add2(new THREE.BoxGeometry(d+.01,yy,O1-O0),gstone,s.t0+(i+.5)*d,yy/2,(O0+O1)/2);
     if(i%2===0)add2(new THREE.PlaneGeometry(O1-O0,RISE*.8),mosM,s.t0+(i+1)*d+.006,yy-RISE-RISE*.4+RISE,(O0+O1)/2).rotation.y=Math.PI/2}
    walkStair(F2_,s.t0,s.t1,O0,O1,s.y0,s.y1)}
   else{add2(new THREE.BoxGeometry(s.t1-s.t0,s.y0,O1-O0),gstone,(s.t0+s.t1)/2,s.y0/2,(O0+O1)/2);walkFloor(F2_,s.t0,s.t1,O0,O1,s.y0)}}
  // cheek walls: sloped concrete parapets 1.1 m above the steps, stainless rail on the inner edge
  for(const[oa,ob]of[[0,O0],[O1,LS]]){const oc=(oa+ob)/2;for(const s of SEG){const len=Math.hypot(s.t1-s.t0,s.y0-s.y1),a=Math.atan2(s.y1-s.y0,s.t1-s.t0);
    add2(new THREE.BoxGeometry(len,(s.y0+s.y1)/2+1.1,ob-oa),cwall,(s.t0+s.t1)/2,((s.y0+s.y1)/2+1.1)/2,oc,0).scale.set(1,1,1);
    const r=add2(new THREE.CylinderGeometry(.035,.035,len,8),steel,(s.t0+s.t1)/2,(s.y0+s.y1)/2+1.0,oa===0?O0+.08:O1-.08);r.rotation.z=a+Math.PI/2}
   ocol(F2_,0,RUNS,oa,ob,0,HP+1.2)}
  // planters (board-formed concrete, ~0.9 m above where they stand) with grass, shrubs and slim trees
  const grass=MS(0x6f8f3e,{roughness:.95}),shrub=MS(0x4f7d3a,{roughness:.9});
  const PL=[[3.8,5.9,1.6,5.0],[10.0,12.2,7.0,11.8],[10.0,12.2,O0,3.4],[10.0,12.2,O1-2.6,O1],[RUNS+.6,RUNS+3.4,.6,6.4]];
  for(const[t0,t1,o0,o1]of PL){const base=Math.min(yAt(t0),yAt(t1)),top=Math.max(yAt(t0),yAt(t1))+.9;add2(new THREE.BoxGeometry(t1-t0,top,o1-o0),cwall,(t0+t1)/2,top/2,(o0+o1)/2);
   add2(new THREE.BoxGeometry(t1-t0-.3,.06,o1-o0-.3),grass,(t0+t1)/2,top+.02,(o0+o1)/2);ocol(F2_,t0,t1,o0,o1,0,top+.3);
   for(let j=0;j<Math.max(2,Math.round((o1-o0)/1.6));j++){const s=add2(new THREE.IcosahedronGeometry(.45,1),shrub,t0+.5+((j*.37)%1)*(t1-t0-1),top+.25,o0+.6+j*1.5);s.scale.y=.6}
   if(o1-o0>5)for(const f of[.3,.75]){const tt=(t0+t1)/2,oo=o0+(o1-o0)*f;add2(new THREE.CylinderGeometry(.06,.09,3.2,6),MS(0x5b4a3a),tt,top+1.6,oo);const c=add2(new THREE.IcosahedronGeometry(.75,0),MS(0x6c8a45,{roughness:.95,flatShading:true}),tt,top+3.2,oo);c.scale.set(.7,1.2,.7)}}
  // two stainless rails down the open runs
  for(const oc of[(O0+7.0)/2,(11.8+O1)/2])for(const s of SEG){if(!s.n)continue;const len=Math.hypot(s.t1-s.t0,s.y0-s.y1),r=add2(new THREE.CylinderGeometry(.03,.03,len,8),steel,(s.t0+s.t1)/2,(s.y0+s.y1)/2+.95,oc);r.rotation.z=Math.atan2(s.y1-s.y0,s.t1-s.t0)+Math.PI/2;
   for(const tt of[s.t0+.2,s.t1-.2])add2(new THREE.CylinderGeometry(.03,.03,.95,6),steel,tt,yAt(tt)+.47,oc)}
  // kerb + 1.2 m footway between the stair's south cheek wall and the bus lane
  add2(new THREE.BoxGeometry(RUNS+4,.15,1.2),MS(0xb4b5b0),(RUNS+4)/2-.5,.075,LS+.6);add2(new THREE.BoxGeometry(RUNS+4,.18,.15),MS(0x9c9d99),(RUNS+4)/2-.5,.09,LS+1.25);
  STEM7=[D[0]-U[0]*11.1-V[0]*9.4,D[1]-U[1]*11.1-V[1]*9.4,yAt(11.1)+.9]}
 // 水逗娘 (public art, 2016): a 10.3 m bending green water-grass blade rising out of the centre planter, the 9 x 6 m steel damselfly perched beside its tip on a slanted steel leg
 {const[sx,sz,sb]=STEM7,K=.8,stem=new THREE.CatmullRomCurve3([[0,0,0],[.3,4,0],[1.2,8,.3],[3.2,11.5,.8],[5.6,13,1.2],[7.4,12.2,1.4]].map(p=>new THREE.Vector3(p[0]*K,sb+p[1]*K,p[2]*K)));
  const sg=new THREE.Group();sg.position.set(sx,0,sz);sg.rotation.y=Math.atan2(-U[0],-U[1])+.25;S.add(sg);// blade bends toward the station side as seen from the plaza, damselfly on the old-station side
  const st=new THREE.Mesh(new THREE.TubeGeometry(stem,60,.35,12),new THREE.MeshStandardMaterial({color:0x5fd13a,roughness:.35,metalness:.2}));st.castShadow=true;sg.add(st);col(sx-.6,sx+.6,sz-.6,sz+.6,sb,sb+6);
  const steel=new THREE.MeshStandardMaterial({color:0x3a3f44,roughness:.4,metalness:.8}),wing=new THREE.MeshStandardMaterial({color:0xb8d4e0,roughness:.2,metalness:.5,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
  const df=new THREE.Group();df.position.set(-1.6,sb+9.2,-1.4);df.rotation.set(0,.4,-.25);sg.add(df);
  for(let i=0;i<9;i++){const r=i<2?.55:.32-.015*i,s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),steel);s.position.set(1.4-i*.75,0,0);s.scale.set(1.2,1,1);df.add(s)}
  for(const e of[-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8),new THREE.MeshStandardMaterial({color:0x2b3a1f,roughness:.2,metalness:.6}));eye.position.set(2,.2,e*.4);df.add(eye)}
  for(const[x,sx2]of[[.9,1],[.1,.9]])for(const e of[-1,1]){const w=new THREE.Mesh(new THREE.CircleGeometry(1,24),wing);w.scale.set(.9*sx2,4.2*sx2,1);w.rotation.x=Math.PI/2;w.position.set(x,.3,e*3.9*sx2);df.add(w);
   const vein=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,8*sx2,6),steel);vein.rotation.x=Math.PI/2;vein.position.set(x,.3,e*3.9*sx2);df.add(vein)}
  {const A=new THREE.Vector3(-1.6,sb+8.9,-1.4),B=new THREE.Vector3(-4.2,sb+.2,-3.2),lg=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,A.distanceTo(B),10),steel);lg.position.copy(A).add(B).multiplyScalar(.5);lg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),A.clone().sub(B).normalize());lg.castShadow=true;sg.add(lg)}
  for(const e of[-1,1])for(const x of[1.4,.7,0]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,2.2,6),steel);l.position.set(x,-1,e*.6);l.rotation.x=e*.5;df.add(l)}}}
