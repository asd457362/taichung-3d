// ---------- 站前平台：新站西端前方的抬高平台（鋼之巨蜻蜓、玻璃方塊天窗），西南側一整片與花台交錯的大階梯接站前廣場。
// Corners from the satellite view (calibrated on the OSM escalators): D(81.3,-23.2) → C(111.5,-14.2) along the station front,
// A(89.3,-48.9) / B(119.6,-37.5) along the bus road. Height estimated from photos.
let STEM7=null;{const D=[81.3,-23.2],U=[0.958,0.286],V=[-U[1],U[0]],LT=31.5,LO=26.9,HP=L2+.09,TW=(94.5-D[0])/U[0],FP={cx:D[0],cz:D[1],ax:U[0],az:U[1]};// t along D→C, o: 0 at D-C edge, -LO at A-B edge
 const W=(t,o)=>[D[0]+U[0]*t+V[0]*o,D[1]+U[1]*t+V[1]*o];PLATF=[W(-12.5,1),W(LT+.5,1),W(LT+.5,-LO-.5),W(-12.5,-LO-.5)];
 const g=new THREE.Group();g.position.set(D[0],0,D[1]);g.rotation.y=Math.atan2(-U[1],U[0]);S.add(g);// local x=t, z=o
 const MS=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o}),TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const pave=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/2.4),normalMap:tx('tc_pave_n',1/2.4),color:0xaeaeaa,roughness:.85}),conc=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),roughness:.9}),
  rail1=new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.6,roughness:.35}),stone=MS(0xcdc8bf),edge=MS(0x8e9196),soil=MS(0x4a3a28),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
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
  ocol(FP,0,24.2,-LO-.2,-LO,HP-DK,HP+1.1);
  // the platform edge meets the edge of the east deck (z -42) at t 24.37; the wedge past that point is filled out so both edges form one line
  {const L=(x,z)=>[(x-D[0])*U[0]+(z-D[1])*U[1],(x-D[0])*V[0]+(z-D[1])*V[1]],sh=new THREE.Shape([L(112.34,-42),L(119.8,-42),L(119.17,-39.97)].map(p=>new THREE.Vector2(...p))),w=new THREE.ExtrudeGeometry(sh,{depth:DK,bevelEnabled:false});w.rotateX(Math.PI/2);add(w,[pave,conc],0,HP,0);
   add(new THREE.BoxGeometry(.22,.06,LO+2.08),rail1,LT,HP,-(LO+2.08)/2,false)}// steel cover over the movement joint between the two decks
  ocol(FP,LT-.2,LT,OE,0,0,HP-DK);ocol(FP,0,TW,0,.2,0,HP+1.1);ocol(FP,TW,LT,0,.2,0,HP-DK);ocol(FP,-.2,0,-LO,OB,HP-DK,HP+1.1);
  for(const[a,b2,o]of[[0,24.14,-LO+.1],[0,TW,-.1]]){add(new THREE.BoxGeometry(b2-a,1.05,.03),GL,(a+b2)/2,HP+.55,o,false);add(new THREE.BoxGeometry(b2-a,.07,.1),rail1,(a+b2)/2,HP+1.085,o)}
  for(const[tt,o0,o1]of[[.1,-LO,OB]]){add(new THREE.BoxGeometry(.03,1.05,o1-o0),GL,tt,HP+.55,(o0+o1)/2,false);add(new THREE.BoxGeometry(.1,.07,o1-o0),rail1,tt,HP+1.085,(o0+o1)/2)}}
 // four free-standing blue mosaic slabs across the head of the grand stair (Street View 2020: dark navy glass mosaic with pale-blue swirls, ~1.3 x 0.5 x 3 m)
 {const mt=ctex(64,160,k=>{k.fillStyle='#1b3047';k.fillRect(0,0,64,160);for(let i=0;i<260;i++){const x=(Math.sin(i*12.9)*43758%1+1)%1*64,y=(Math.sin(i*78.2)*12543%1+1)%1*160,v=(Math.sin(i*3.1)*999%1+1)%1;k.fillStyle=v<.35?'#7fa7c4':v<.6?'#2e5878':'#132235';k.fillRect(x|0,y|0,4,4)}
   k.strokeStyle='#a9c6da';k.lineWidth=2;for(let j=0;j<6;j++){k.beginPath();k.arc(32+Math.sin(j)*14,20+j*24,8+j%3*3,0,5);k.stroke()}}),mm=new THREE.MeshStandardMaterial({map:mt,roughness:.3,metalness:.1}),fr=MS(0x6f7378,{metalness:.5,roughness:.4});
  for(const o of[-2.6,-6.5,-10.4,-14.3]){add(new THREE.BoxGeometry(.5,3,1.3),mm,2.8,HP+1.5,o);add(new THREE.BoxGeometry(.56,.12,1.36),fr,2.8,HP+.06,o);ocol(FP,2.5,3.1,o-.7,o+.7,HP,HP+3)}}
 // foliage for the planters: cards of small leaves set round an ellipsoid, all tufts of one frame in one mesh
 const leafT=ctex(128,128,k=>{k.clearRect(0,0,128,128);let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const x=14+r()*100,y=14+r()*100,a=r()*6.28,v=r();k.fillStyle=`rgb(${120+v*110|0},${140+v*110|0},${90+v*70|0})`;k.save();k.translate(x,y);k.rotate(a);k.beginPath();k.ellipse(0,0,11,4.6,0,0,6.3);k.fill();k.strokeStyle='rgba(30,50,20,.5)';k.beginPath();k.moveTo(-10,0);k.lineTo(10,0);k.stroke();k.restore()}}),
  leafM=new THREE.MeshStandardMaterial({map:leafT,alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.8});let lq=11;const lr=()=>(lq=lq*16807%2147483647)/2147483647;
 const leaves=()=>({p:[],n:[],u:[],c:[],i:[]}),tuft=(L,x,y,z,rx,ry,n,sz,hue)=>{const c0=new THREE.Color(hue);if(QN==='low'){n=Math.ceil(n*.5);sz*=1.3}for(let i=0;i<n;i++){const a=lr()*6.283,e=Math.acos(1-1.5*lr()),d=.55+.45*Math.sqrt(lr()),N=new THREE.Vector3(Math.sin(e)*Math.cos(a),Math.cos(e),Math.sin(e)*Math.sin(a)),P=new THREE.Vector3(x+N.x*rx*d,y+N.y*ry*d,z+N.z*rx*d),
   F=new THREE.Vector3(N.x+lr()-.5,N.y*.6+lr()-.3,N.z+lr()-.5).normalize(),U1=new THREE.Vector3(lr()-.5,lr()-.5,lr()-.5).cross(F).normalize().multiplyScalar(sz*(.35+.3*lr())),V1=U1.clone().cross(F),o=L.p.length/3,sh=.62+.38*d*(.5+.5*Math.max(0,N.y))+lr()*.12;
   for(const[s1,s2]of[[-1,-1],[1,-1],[1,1],[-1,1]]){L.p.push(P.x+U1.x*s1+V1.x*s2,P.y+U1.y*s1+V1.y*s2,P.z+U1.z*s1+V1.z*s2);L.n.push(N.x,N.y,N.z);L.u.push((s1+1)/2,(s2+1)/2);L.c.push(c0.r*sh,c0.g*sh,c0.b*sh)}L.i.push(o,o+1,o+2,o,o+2,o+3)}},
  leafMesh=(L,to)=>{const ge=new THREE.BufferGeometry();for(const[k,a,m]of[['position','p',3],['normal','n',3],['uv','u',2],['color','c',3]])ge.setAttribute(k,new THREE.Float32BufferAttribute(L[a],m));ge.setIndex(L.i);const o=new THREE.Mesh(ge,leafM);o.castShadow=o.receiveShadow=true;to.add(o)};
 const LF1=leaves(),bark=MS(0x6b5a48,{roughness:.95});
 // planters with trees on the platform
 for(const[t,o]of[[8,-11],[18,-11.5],[29,-9.5]]){add(new THREE.BoxGeometry(5,.7,2.4),stone,t,HP+.35,o);add(new THREE.BoxGeometry(4.6,.05,2),soil,t,HP+.68,o,false);ocol(FP,t-2.6,t+2.6,o-1.3,o+1.3,HP,HP+.8);TREES.push([...W(t,o),.8]);// (that city tree now sits inside the podium; kept so the shared rnd() sequence is unchanged)
  add(new THREE.CylinderGeometry(.09,.13,3.4,6),MS(0x5b4a3a),t,HP+2.4,o);for(const[dx,dy,dz,r]of[[0,4.7,0,1.15],[.7,4.2,.4,.8],[-.7,4.3,-.3,.85],[.1,4.1,-.7,.75]])tuft(LF1,t+dx,HP+dy,o+dz,r,r*.8,46,.62,0x7fa050);for(let j=0;j<7;j++)tuft(LF1,t-2+j*.66,HP+.85,o+(j%2-.5)*.9,.42,.4,16,.3,j%3?0x6f9348:0x8a9a50)}
 leafMesh(LF1,g);
 // 第 7 號出入口景觀大階梯（水逗娘下方；refs/station_exit7_grandstair_2020.jpg）: one full-width flight set in grey stone, three runs with
 // two landings, blue-and-white mosaic bands on the risers, big board-formed concrete planters with grass and small trees on the landings,
 // thick sloped concrete cheek walls with stainless rails, and the 水逗娘 stem rising out of the centre planter.
 {const F2_={cx:D[0],cz:D[1],ax:-U[0],az:-U[1]},RISE=HP/54,TREAD=.32,LS=16.5,O0=.45,O1=LS-.45;// stair stops at o 16.5: the bus lane runs past its south side// t outward (0 at the platform edge), o toward A
  const g2=new THREE.Group();g2.position.set(D[0],0,D[1]);g2.rotation.y=Math.atan2(U[1],-U[0]);S.add(g2);const add2=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g2.add(o);return o};
  const gstone=MS(0x6c6f70,{roughness:.8}),cwall=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),color:0xb9bab5,roughness:.9}),steel=MS(0xc3c7ca,{metalness:.7,roughness:.3});
  const mos=ctex(256,32,k=>{k.fillStyle='#eef1f4';k.fillRect(0,0,256,32);for(let x=0;x<256;x+=8)for(let y=0;y<32;y+=8){const r=Math.sin(x*12.9+y*7.1)*43758%1;k.fillStyle=Math.abs(r)<.55?['#1f4f9c','#2b67b8','#163d7a'][Math.floor(Math.abs(r)*5)%3]:'#e9eef3';k.fillRect(x+.5,y+.5,7,7)}});mos.wrapS=THREE.RepeatWrapping;mos.repeat.set((O1-O0)/4,1);
  const mosM=new THREE.MeshStandardMaterial({map:mos,roughness:.35});
  // profile: three flights of 10 risers with 2.5 m landings
  const SEG=[];let t=0,y=HP;for(let f=0;f<3;f++){const n=18,t1=t+n*TREAD;SEG.push({t0:t,t1,y0:y,y1:y-n*RISE,n});t=t1;y-=n*RISE;if(f<2){SEG.push({t0:t,t1:t+2.5,y0:y,y1:y,n:0});t+=2.5}}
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
  const grass=MS(0x5c7038,{roughness:.95}),LF2=leaves();
  const LA=SEG[1],LB=SEG[3],PL=[[LA.t0+.2,LA.t1-.2,1.6,5.0],[LA.t0+.2,LA.t1-.2,9.0,12.4],[LB.t0+.2,LB.t1-.2,7.0,11.8],[LB.t0+.2,LB.t1-.2,O0,3.4],[LB.t0+.2,LB.t1-.2,O1-2.6,O1],[RUNS+.6,RUNS+3.4,.6,6.4]];
  for(const[t0,t1,o0,o1]of PL){const base=Math.min(yAt(t0),yAt(t1)),top=Math.max(yAt(t0),yAt(t1))+.9;add2(new THREE.BoxGeometry(t1-t0,top,o1-o0),cwall,(t0+t1)/2,top/2,(o0+o1)/2);
   add2(new THREE.BoxGeometry(t1-t0-.3,.06,o1-o0-.3),grass,(t0+t1)/2,top+.02,(o0+o1)/2);ocol(F2_,t0,t1,o0,o1,0,top+.3);
   for(let j=0,n=Math.round((o1-o0)*(t1-t0)*1.5);j<n;j++)tuft(LF2,t0+.35+lr()*(t1-t0-.7),top+.05,o0+.35+lr()*(o1-o0-.7),.24+lr()*.2,.22+lr()*.4,9,.26,[0x7c9a4a,0x5f8a40,0x9aa056,0x86a65a][j%4]);
   if(o1-o0>4.5)for(const f of o0===7?[.58,.88]:[.24,.72]){const tt=(t0+t1)/2,oo=o0+(o1-o0)*f;add2(new THREE.CylinderGeometry(.035,.07,3.6,7),bark,tt,top+1.8,oo);for(const[e,h2]of[[.32,2.3],[-.36,2.7],[.22,3.1]]){const b2=add2(new THREE.CylinderGeometry(.014,.03,1.1,5),bark,tt+e*.8,top+h2,oo+e);b2.rotation.set(e*1.6,0,-e*1.6)}
     for(const[dx,dy,dz,r]of[[0,3.7,0,.62],[.45,3.1,.4,.52],[-.45,3.3,-.4,.56],[.1,2.7,-.45,.42],[-.2,2.9,.5,.42]])tuft(LF2,tt+dx,top+dy,oo+dz,r,r*.8,20,.4,0x86a552)}}
  leafMesh(LF2,g2);
  // two stainless rails down the open runs
  for(const oc of[(O0+7.0)/2,(11.8+O1)/2])for(const s of SEG){if(!s.n)continue;const len=Math.hypot(s.t1-s.t0,s.y0-s.y1),r=add2(new THREE.CylinderGeometry(.03,.03,len,8),steel,(s.t0+s.t1)/2,(s.y0+s.y1)/2+.95,oc);r.rotation.z=Math.atan2(s.y1-s.y0,s.t1-s.t0)+Math.PI/2;
   for(const tt of[s.t0+.2,s.t1-.2])add2(new THREE.CylinderGeometry(.03,.03,.95,6),steel,tt,yAt(tt)+.47,oc)}
  // kerb + 1.2 m footway between the stair's south cheek wall and the bus lane
  add2(new THREE.BoxGeometry(RUNS+4,.15,1.2),MS(0xb4b5b0),(RUNS+4)/2-.5,.075,LS+.6);add2(new THREE.BoxGeometry(RUNS+4,.18,.15),MS(0x9c9d99),(RUNS+4)/2-.5,.09,LS+1.25);
  {const tc=(LB.t0+LB.t1)/2;STEM7=[D[0]-U[0]*tc-V[0]*8,D[1]-U[1]*tc-V[1]*8,yAt(tc)+.9]}}
 // 水逗娘 (public art, 2016): a 10.9 m tapering green blade of water grass rising out of the centre planter, and a dark steel damselfly holding on to its
 // tip, head up, the long jointed tail reaching down to the planter at the street side of the same landing (photos from the plaza and from the stair head)
 {const[sx,sz,sb]=STEM7,LQ=QN==='low',sg=new THREE.Group();sg.position.set(sx,sb,sz);sg.rotation.y=Math.atan2(U[0],U[1])-.02;S.add(sg);col(sx-.6,sx+.6,sz-.6,sz+.6,sb,sb+6);
  const V3=(x,y,z=0)=>new THREE.Vector3(x,y,z),M=(g,m,sh=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh;o.receiveShadow=sh;sg.add(o);return o};
  const steel=new THREE.MeshStandardMaterial({color:0x2c3034,roughness:.38,metalness:.75}),gold=new THREE.MeshStandardMaterial({color:0x8a7434,roughness:.25,metalness:.7});
  // blade: lens-shaped section, widest a third of the way up, running out to a point
  {const cv=new THREE.CatmullRomCurve3([V3(0,-.1),V3(.12,3),V3(.62,6),V3(1.6,8.6),V3(2.8,10.15),V3(4.15,10.95)]),N=LQ?24:48,K=8,p=[],ix=[];for(let i=0;i<=N;i++){const t=i/N,c=cv.getPoint(t),d=cv.getTangent(t),w=Math.max(.012,.40*Math.pow(1-t,.62)*(.78+.5*Math.sin(Math.min(1,t*2.2)*Math.PI/1.4)*.6)),h=w*.42;for(let j=0;j<K;j++){const a=j/K*Math.PI*2,u=Math.cos(a)*w,v=Math.sin(a)*h;p.push(c.x-d.y*u,c.y+d.x*u,v)}if(i)for(let j=0;j<K;j++){const a=(i-1)*K+j,b=(i-1)*K+(j+1)%K;ix.push(a,b,a+K,b,b+K,a+K)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();M(g,new THREE.MeshStandardMaterial({color:0x3fc428,roughness:.35,side:THREE.DoubleSide}))}
  const D=[],E=[],put=(l,g)=>{l.push(g);return g},rod=(l,a,b,r0,r1,s=8)=>{const g=new THREE.CylinderGeometry(r1,r0,a.distanceTo(b),s);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1),b.clone().sub(a).normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return put(l,g)},ball=(l,c,r,sx2=1,sy=1,sz2=1,rz=0)=>{const g=new THREE.SphereGeometry(r,LQ?8:14,LQ?6:10);g.scale(sx2,sy,sz2);g.rotateZ(rz);g.translate(c.x,c.y,c.z);return put(l,g)};
  const H=V3(4.0,10.55),T=V3(4.75,9.75),A0=V3(5.15,9.0),A1=V3(7.35,.05),ax=Math.atan2(T.y-H.y,T.x-H.x);
  ball(D,T,.5,1.75,.92,.9,ax);ball(D,T.clone().add(V3(-.32,.3)),.4,1.2,1,.95,ax);rod(D,H,T,.14,.2);ball(D,H,.3,.8,1,1.3);for(const e of[-1,1]){ball(E,H.clone().add(V3(-.08,.1,e*.36)),.27);rod(D,H.clone().add(V3(-.2,.2,e*.1)),H.clone().add(V3(-.75,.62,e*.3)),.03,.012,5)}
  // tail: nine tapered joints with collars, the last ones thicker, ending in the planter
  for(let i=0;i<9;i++){const f=t=>A0.clone().lerp(A1,t).add(V3(Math.sin(t*Math.PI)*.35,0)),a=f(i/9),b=f((i+1)/9),r=i<1?.24:i>6?.2:.135;rod(D,a,b,r,r*.86,LQ?6:10);ball(D,b,r*1.12)}rod(D,T,A0,.36,.24);
  // legs: knee out to the side, feet on the blade
  for(const[x,y,fx,fy]of[[4.3,10.2,3.35,10.5],[4.6,9.9,2.9,10.15],[4.85,9.5,2.45,9.7]])for(const e of[-1,1]){const k=V3((x+fx)/2+.1,(y+fy)/2-.55,e*.75);rod(D,V3(x,y,e*.25),k,.045,.035,5);rod(D,k,V3(fx,fy,e*.1),.035,.02,5)}
  // two pairs of net-veined wings held out level
  const net=ctex(512,128,(k,w,h)=>{k.clearRect(0,0,w,h);const out=()=>{k.beginPath();k.moveTo(4,70);k.bezierCurveTo(120,30,330,2,470,18);k.bezierCurveTo(515,30,512,70,470,92);k.bezierCurveTo(340,132,150,112,4,78);k.closePath()};out();k.save();k.clip();k.fillStyle='rgba(150,165,170,.16)';k.fillRect(0,0,w,h);k.strokeStyle='rgba(38,42,46,.95)';k.lineWidth=1.6;for(let j=0;j<9;j++){k.beginPath();k.moveTo(0,72);k.quadraticCurveTo(200,8+j*14,w,-6+j*17);k.stroke()}for(let i=0;i<44;i++){const x=20+i*11.4;k.beginPath();k.moveTo(x,0);k.lineTo(x+(i%2?7:-5),h);k.stroke()}k.restore();out();k.strokeStyle='#23272b';k.lineWidth=6;k.stroke();k.fillStyle='#23272b';k.fillRect(420,16,34,12)}),wm=new THREE.MeshStandardMaterial({map:net,transparent:true,side:THREE.DoubleSide,roughness:.4,metalness:.4,depthWrite:false});
  for(const e of[-1,1])for(const[dx,dy,len,wd,sw]of[[-.1,.42,4.6,1.05,-.72],[.38,.12,4.3,1.15,.3]]){const g=new THREE.PlaneGeometry(len,wd);g.translate(len/2,0,0);g.rotateX(-Math.PI/2+(e>0?.85:Math.PI-.85));g.rotateY(-e*(Math.PI/2)+e*(sw+.22));g.rotateX(-e*.1);M(g,wm,false).position.set(T.x+dx,T.y+dy,e*.2)}
  M(mergeG(D,['position','normal','uv']),steel);M(mergeG(E,['position','normal','uv']),gold)}}
// ---------- 2F 站前平台 east of the stair platform (Street View 2020, ChatGPT research): one continuous granite deck at the station's 2F level over
// 臺中轉運中心南站 bays A/B, running into the 2F hall through the facade openings; the station's rust-stone tree columns stand on it, glass lift/stair
// towers rise from the A/B islands, the skybridge from the transfer centre lands on its south edge. Buses run underneath.
{const TOP=L2+.09,DK=.7,FA={cx:0,cz:0,ax:1,az:0},X0=94.5,X1=207,ZS=-42,ZF=-14.2,TL=new THREE.TextureLoader(),tx=(n,r)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=ANISO;return t};
 const gran=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/2.4),normalMap:tx('tc_pave_n',1/2.4),color:0xaeaeaa,roughness:.6}),sideM=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),roughness:.9}),
  conc=new THREE.MeshStandardMaterial({color:0xb9b7b0,roughness:.9}),rail=new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.6,roughness:.35}),gl=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const B=(x0,x1,y0,y1,z0,z1,m,sh=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=sh;o.receiveShadow=true;S.add(o);return o};
 const poly=(pts,hs=[])=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));hs.forEach(h=>sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1])))));const ge=new THREE.ExtrudeGeometry(sh,{depth:DK,bevelEnabled:false});ge.rotateX(Math.PI/2);ge.translate(0,TOP,0);const m=new THREE.Mesh(ge,[gran,sideM]);m.castShadow=m.receiveShadow=true;S.add(m)};
 const zW=ZF-(111.5-X0)*.286/.958;// D-C edge at the station's west end
 // drainage channels (as in the photos): steel grates in long lines across the granite
 for(const z of[-24,-34])B(120,X1-1,TOP-.03,TOP+.03,z-.12,z+.12,rail,false);
 // railings: glass + steel handrail on the south and east edges (gap where the skybridge lands) and on the west edge of the wedge
 const R=(x0,x1,z0,z1)=>{B(x0,x1,TOP,TOP+1.05,z0,z1,gl,false);B(x0-.02,x1+.02,TOP+1.05,TOP+1.12,z0-.02,z1+.02,rail);col(x0,x1,z0,z1,TOP,TOP+1.2)};
 R(112.07,143.4,ZS,ZS+.06);R(147.8,157,-43.9,-43.84);R(157,SKYB[0]+SDX,ZS,ZS+.06);R(SKYB[1]+SDX,X1,ZS,ZS+.06);R(X1-.06,X1,ZS,ZF);R(X0-.06,X0,zW,ZF);
 // under the deck: columns on the bus islands and the south edge, lights
 const cols=[];for(let x=124;x<=178;x+=12){if(x>152&&x<178)continue;cols.push([x,-33+(x-118.5)*.0857]);if(x!==136)cols.push([x,-23.85+(x-120.6)*.0988])}// (x 154-176: the island stairs and lifts)
 for(const x of[124,136])cols.push([x,-41.2]);for(const x of[152,157])cols.push([x,-42.9]);cols.push([174,-40.6],[186,-41.4],[190,-29],[203,-30.5],[190,-17],[203,-17]);
 cols.forEach(([x,z])=>{B(x-.45,x+.45,0,TOP-DK,z-.45,z+.45,conc);col(x-.5,x+.5,z-.5,z+.5,0,TOP-DK)});
 {const L=[];for(let x=118;x<X1;x+=8)for(let z=ZS+4;z<ZF;z+=6)L.push([x,z]);const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.4,.3),new THREE.MeshBasicMaterial({color:0xfff6dc}),L.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);
  L.forEach(([x,z],i)=>{m4.compose(new THREE.Vector3(x,TOP-DK-.01,z),q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,m4)});S.add(im)}
 // the station's front tree columns: rust/brown granite cladding rises from the deck (3 m square)
 /* the stone feet of the tree columns come with the columns: treeCol in new_station.js */
 // exit 6: each bus island A/B/C has one straight stair (two flights, 1.5 m landing, 2.0 m clear, grey treads with red nosing lines, steel handrails)
 // and one lift in a solid pebble-dash shaft. The lift is at the island's east end, the stair starts right beside it and comes down westward onto the wide
 // waiting area (route map on site, 2026-11; rail02000 2018: the stair stands right in front of the lift door; OSM: the walk from the skybridge to the hall runs clear at x 160.5); on the deck the opening is ringed by glass balustrades with a navy
 // A/B/C letter pylon in a grey stone frame and a bus-arrival screen (ChatGPT research: 2022 city photos, PIXNET 2020). C rises into the 2F hall.
 const BUSST=[['A',[171.2,-28.5],[-.9963,-.0853]],['B',[171.2,-18.85],[-.9952,-.0983]],['C',[171.2,-8.37],[-.9986,-.0527]]],RZ=.16,TRD=.3,HO=7,HW=1.35,stone=new THREE.MeshStandardMaterial({color:0x8d8c86,roughness:.95}),
  tread=new THREE.MeshStandardMaterial({color:0x9c9d9a,roughness:.8}),red=new THREE.MeshStandardMaterial({color:0xb0302a,roughness:.6}),steelM=new THREE.MeshStandardMaterial({color:0xc3c7ca,metalness:.7,roughness:.3}),
  doorM=new THREE.MeshStandardMaterial({color:0xb8bcc0,metalness:.8,roughness:.25}),holesW=[],holesV=[],SF='"Noto Sans TC","Microsoft JhengHei",sans-serif',
  spk=ctex(256,256,k=>{k.fillStyle='#8f8d86';k.fillRect(0,0,256,256);let q=9;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<5200;i++){const v=r();k.fillStyle=v<.4?'rgba(60,58,54,.55)':v<.75?'rgba(205,202,194,.6)':'rgba(140,120,98,.5)';k.fillRect(r()*256,r()*256,1+r()*2.4,1+r()*2.2)}}),gran2=new THREE.MeshStandardMaterial({map:spk,roughness:.8}),
  capM=new THREE.MeshStandardMaterial({color:0x5b6064,metalness:.6,roughness:.4}),whiteM=new THREE.MeshStandardMaterial({color:0xe6eae8,roughness:.45}),blueM=new THREE.MeshStandardMaterial({color:0x1f6f96,roughness:.45}),
  liftG=new THREE.MeshStandardMaterial({color:0x9fc7c0,roughness:.05,metalness:.1,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false}),frostM=new THREE.MeshStandardMaterial({color:0xcfe0d8,roughness:.6,emissive:0xe8f2dc,emissiveIntensity:.25}),
  // one sign sheet: lower half = platform board, upper half = lift pictogram, 台鐵 sign, letters A B C
  sgT=ctex(1024,768,k=>{k.fillStyle='#f3b52b';k.fillRect(0,384,1024,384);k.fillStyle='#1c1c1c';k.textAlign='left';[['A','往臺灣大道・東海・海線・機場','300 305 306 309 310 324 333'],['B','往北區・崇德・中清・潭子・大雅','12 58 65 82 131 500'],['C','往東區・太平・大里・霧峰／豐原','59 61 73 75 81 241 249 301 302 900']].forEach((t,i)=>{const y=384+i*124;k.font=`bold 84px ${SF}`;k.fillText(t[0],24,y+94);k.font=`bold 52px ${SF}`;k.fillText(t[1],130,y+64);k.font='bold 40px Arial,sans-serif';k.fillText(t[2],132,y+108)});
   k.fillStyle='#f2f3f1';k.fillRect(0,0,246,384);k.fillStyle='#23272b';k.textAlign='center';k.font='bold 74px Arial';k.fillText('↑↓',123,84);k.fillRect(40,104,166,150);k.fillStyle='#f2f3f1';for(const x of[78,123,168]){k.beginPath();k.arc(x,140,13,0,7);k.fill();k.fillRect(x-14,158,28,76)}k.fillStyle='#23272b';k.font=`bold 58px ${SF}`;k.fillText('電梯',123,318);k.font='30px Arial';k.fillText('Elevator',123,358);
   k.fillStyle='#1d2023';k.fillRect(266,0,226,384);k.fillStyle='#f2f3f1';k.font='bold 120px Arial';k.fillText('↑',379,130);k.font=`bold 64px ${SF}`;k.fillText('台鐵',379,250);k.font='bold 44px Arial';k.fillText('TRA',379,318);
   ['A','B','C'].forEach((t,i)=>{k.fillStyle='#1b2a78';k.fillRect(512+i*170,0,170,384);k.fillStyle='#f4f4f2';k.font='bold 150px Arial';k.fillText(t,597+i*170,246)})}),SGM=new THREE.MeshStandardMaterial({map:sgT,roughness:.5,emissive:0xffffff,emissiveMap:sgT,emissiveIntensity:.18}),
  metreUV=g=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i))>.5,Y=Math.abs(n.getY(i))>.5;u.setXY(i,X?p.getZ(i):p.getX(i),Y?p.getZ(i):p.getY(i))}return g},
  suv=(o,u0,v0,u1,v1,ch)=>{if(ch){const i='ABC'.indexOf(ch);u0=.5+i*.166;u1=u0+.166;v0=.642;v1=.863}const a=o.geometry.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,a.getX(i)?u1:u0,a.getY(i)?v1:v0)};
 for(const[L,P0,BA]of BUSST){const a=BA,v=[-a[1],a[0]],f={cx:P0[0],cz:P0[1],ax:a[0],az:a[1]},Wp=(t,o)=>[P0[0]+a[0]*t+v[0]*o,P0[1]+a[1]*t+v[1]*o],yb=.2;
  const g=new THREE.Group();g.position.set(P0[0],0,P0[1]);g.rotation.y=Math.atan2(-a[1],a[0]);S.add(g);
  const A=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
  const n=Math.round((TOP-yb)/RZ),r=(TOP-yb)/n,n1=Math.ceil(n/2),T1=n1*TRD,T2=T1+1.5,T3=T2+(n-n1)*TRD,yAt=t=>t<=T1?TOP-r*Math.ceil(t/TRD-1e-6):t<=T2?TOP-n1*r:TOP-n1*r-r*Math.ceil((t-T2)/TRD-1e-6);
  const sg=[],ng=[];for(let i=0;i<n;i++){const t0=i<n1?i*TRD:T2+(i-n1)*TRD,y=TOP-(i+1)*r;const b=new THREE.BoxGeometry(TRD,y-yb+.001,2.0);b.translate(t0+TRD/2,(y+yb)/2,0);sg.push(b);const nb=new THREE.BoxGeometry(.05,.012,2.0);nb.translate(t0+TRD-.03,y+.006,0);ng.push(nb)}
  {const lb=new THREE.BoxGeometry(1.5,TOP-n1*r-yb,2.0);lb.translate(T1+.75,(TOP-n1*r+yb)/2,0);sg.push(lb)}
  A(mergeG(sg,['position','normal','uv']),tread,0,0,0);A(mergeG(ng,['position','normal','uv']),red,0,0,0,false);
  walkStair(f,-.25,T1,-1,1,TOP+.01,TOP-n1*r);walkFloor(f,T1,T2,-1,1,TOP-n1*r);walkStair(f,T2,T3,-1,1,TOP-n1*r,yb);
  // well walls in speckled granite with a steel cap; beyond the opening they step down to a parapet beside the lower flight. Two steel handrails on brackets
  const lineY=t=>t<=T1?TOP-(TOP-(TOP-n1*r))*t/T1:t<=T2?TOP-n1*r:TOP-n1*r-(TOP-n1*r-yb)*(t-T2)/(T3-T2);
  for(const e of[-1,1]){const sh=new THREE.Shape([[0,yb],[T3+.3,yb],[T3+.3,yb+1],[T2,lineY(T2)+1],[T1,lineY(T1)+1],[HO,lineY(HO)+1],[HO,TOP+.12],[0,TOP+.12]].map(p=>new THREE.Vector2(...p))),w=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:false});A(w,gran2,0,0,e>0?1.1:-1.35);
   A(new THREE.BoxGeometry(HO,.05,.31),capM,HO/2,TOP+.145,e*1.225);
   for(const[t0,t1]of[[HO,T1],[T1,T2],[T2,T3+.3]]){const y0=lineY(t0)+1.02,y1=lineY(Math.min(t1,T3))+1.02,l=Math.hypot(t1-t0,y1-y0),c=A(new THREE.BoxGeometry(l,.05,.31),capM,(t0+t1)/2,(y0+y1)/2,e*1.225);c.rotation.z=Math.atan2(y1-y0,t1-t0)}
   for(const hh of[.88,.62])for(const[t0,t1]of[[-.15,T1],[T1,T2],[T2,T3+.2]]){const y0=lineY(Math.max(0,t0))+hh,y1=lineY(Math.min(t1,T3))+hh,l=Math.hypot(t1-t0,y1-y0),c=A(new THREE.CylinderGeometry(.024,.024,l,8),steelM,(t0+t1)/2,(y0+y1)/2,e*.98,false);c.rotation.z=Math.atan2(y1-y0,t1-t0)+Math.PI/2}
   for(let t=.4;t<T3;t+=1.5){const y=lineY(t);A(new THREE.BoxGeometry(.03,.3,.03),steelM,t,y+.72,e*1.02,false);A(new THREE.BoxGeometry(.03,.03,.12),steelM,t,y+.6,e*1.05,false)}
   ocol(f,0,HO,e*1.1-.1,e*1.1+.1,yb,TOP+1.2);ocol(f,HO,T3,e*1.1-.1,e*1.1+.1,yb,TOP-.8)}// past the opening the walls stay under the deck
  ocol(f,T1+.1,T3-1.2,-1,1,yb,yb+.2);// nobody walks underneath the lower flight
  // the lift's own frame runs the other way: t eastward from the stair head, 2.2 m of shared landing, then the shaft (both doors west, facing the stair)
  {const a=[-BA[0],-BA[1]],v=[-a[1],a[0]],Wp=(t,o)=>[P0[0]+a[0]*t+v[0]*o,P0[1]+a[1]*t+v[1]*o],gl2=new THREE.Group();gl2.position.copy(g.position);gl2.rotation.y=Math.atan2(-a[1],a[0]);S.add(gl2);
  const A=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;gl2.add(o);return o};
  // lift (photos): granite shaft under the deck, on the deck a glass tower on white tubes with the yellow platform board round it and the machine on top
  const lt0=2.2,lt1=lt0+2.7,lm=(lt0+lt1)/2,GT2=TOP+4.3;{const g3=[],b3=(L2_,a,b,c,d,y0,y1)=>{const q=new THREE.BoxGeometry(b-a,y1-y0,d-c);q.translate((a+b)/2,(y0+y1)/2,(c+d)/2);L2_.push(q)},CL=TOP-.02;
   for(const q of[[lt0,lt1,-1.25,-1.05,yb,CL],[lt0,lt1,1.05,1.25,yb,CL],[lt0,lt0+.2,-1.05,-LDW,yb,CL],[lt0,lt0+.2,LDW,1.05,yb,CL],[lt0,lt0+.2,-LDW,LDW,yb+LDH,CL],[lt1-.2,lt1,-1.05,1.05,yb,CL]])b3(g3,...q);A(metreUV(mergeG(g3,['position','normal','uv'])),gran2,0,0,0);
   // stainless door surrounds: platform side below, stair side on the deck
   const fr=[];for(const[x0,x1,y]of[[lt0-.05,lt0+.02,yb],[lt0-.05,lt0+.2,TOP]]){b3(fr,x0,x1,-LDW-.16,-LDW,y,y+LDH+.16);b3(fr,x0,x1,LDW,LDW+.16,y,y+LDH+.16);b3(fr,x0,x1,-LDW,LDW,y+LDH,y+LDH+.16)}A(mergeG(fr,['position','normal','uv']),doorM,0,0,0);
   const tb=[],dk=[],gg=[];for(const t of[lt0+.14,lt1-.14])for(const o of[-1.11,1.11]){const q=new THREE.CylinderGeometry(.11,.11,4.3,12);q.translate(t,TOP+2.15,o);tb.push(q)}
   for(const y of[TOP+2.42,TOP+3.42,GT2-.12]){for(const o of[-1.11,1.11]){const q=new THREE.CylinderGeometry(.07,.07,2.5,8);q.rotateZ(Math.PI/2);q.translate(lm,y-.12,o);tb.push(q)}}
   for(const y of[TOP+.03,TOP+2.4,TOP+3.42,GT2]){b3(dk,lt0-.06,lt1+.06,-1.31,-1.23,y,y+.06);b3(dk,lt0-.06,lt1+.06,1.23,1.31,y,y+.06);b3(dk,lt1+.0,lt1+.06,-1.25,1.25,y,y+.06);if(y>TOP+1)b3(dk,lt0-.06,lt0,-1.25,1.25,y,y+.06)}
   for(const o of[-1.27,1.27])for(const t of[lt0,lm,lt1])b3(dk,t-.015,t+.015,o-.02,o+.02,TOP,GT2);
   for(const o of[-1.27,1.27])b3(gg,lt0,lt1,o-.01,o+.01,TOP+.09,GT2);b3(gg,lt1,lt1+.02,-1.25,1.25,TOP+.09,GT2);b3(gg,lt0-.02,lt0,-1.25,1.25,TOP+2.46,GT2);b3(gg,lt0-.02,lt0,-1.25,-LDW-.16,TOP+.09,TOP+2.4);b3(gg,lt0-.02,lt0,LDW+.16,1.25,TOP+.09,TOP+2.4);b3(gg,lt0-.12,lt1+.12,-1.37,1.37,GT2+.06,GT2+.09);
   A(mergeG(tb,['position','normal','uv']),whiteM,0,0,0);A(mergeG(dk,['position','normal','uv']),capM,0,0,0);A(mergeG(gg,['position','normal','uv']),liftG,0,0,0,false);
   A(new THREE.BoxGeometry(.9,.55,.7),blueM,lm+.35,TOP+3.86,.2,false);{const w=A(new THREE.CylinderGeometry(.32,.32,.16,16),blueM,lm-.5,TOP+3.9,.1,false);w.rotation.x=Math.PI/2}A(new THREE.BoxGeometry(2.3,.08,1.9),capM,lm,TOP+3.52,0,false);
   // boards: platform list on both long sides, letter plate and lift pictogram by the door
   for(const e of[-1,1]){const p=A(new THREE.PlaneGeometry(2.62,.98),SGM,lm,TOP+2.94,e*1.33,false);suv(p,0,0,1,.5);if(e<0)p.rotation.y=Math.PI}
   {const p=A(new THREE.PlaneGeometry(.52,.52),SGM,lt0-.075,TOP+1.75,-.95,false);p.rotation.y=-Math.PI/2;suv(p,.5,.5+.0,.75,1,L);const q=A(new THREE.PlaneGeometry(.62,.8),SGM,lt0-.075,TOP+2.9,-.8,false);q.rotation.y=-Math.PI/2;suv(q,0,.5,.24,1);
    const u=A(new THREE.PlaneGeometry(.62,.8),SGM,lt0-.07,yb+2.75,.2,false);u.rotation.y=-Math.PI/2;suv(u,0,.5,.24,1);const w=A(new THREE.PlaneGeometry(.55,1.5),SGM,lt0-.07,yb+1.7,-.95,false);w.rotation.y=-Math.PI/2;suv(w,.26,.5,.48,1)}}
  {const c0=Wp((lt0+lt1)/2,0);lift({cx:c0[0],cz:c0[1],ax:a[0],az:a[1]},1.35,1.25,[{y:0,v:yb,side:-1},{y:L2,v:.09,side:-1}])}}
  // deck opening: posts, clear glass with a lit frosted band along the foot, round steel rail
  for(const o of[-HW+.1,HW-.1]){A(new THREE.BoxGeometry(HO,.62,.02),liftG,HO/2,TOP+.82,o,false);A(new THREE.BoxGeometry(HO,.34,.03),frostM,HO/2,TOP+.34,o,false);const rl=A(new THREE.CylinderGeometry(.03,.03,HO+.1,8),steelM,HO/2,TOP+1.17,o);rl.rotation.z=Math.PI/2;for(let t=0;t<=HO+.01;t+=HO/6)A(new THREE.BoxGeometry(.05,1.05,.06),capM,Math.min(HO-.03,t+.03),TOP+.65,o);ocol(f,0,HO,o-.05,o+.05,TOP,TOP+1.2)}
  ocol(f,HO-.05,HO+.05,-HW,HW,TOP,TOP+1.2);
  // granite portal over the closed end of the opening with the platform letter and its buses, readable from both sides
  {const px=HO+.28,g4=[];for(const[x0,x1,y0,y1,z0,z1]of[[HO,HO+.56,TOP-DK,TOP+2.75,-1.55,-1.0],[HO,HO+.56,TOP-DK,TOP+2.75,1.0,1.55],[HO+.12,HO+.44,TOP-DK,TOP+2.6,-1.0,1.0]]){const q=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);q.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g4.push(q)}A(metreUV(mergeG(g4,['position','normal','uv'])),gran2,0,0,0);
   const c=ctex(384,416,k=>{k.fillStyle='#1b2a78';k.fillRect(0,0,384,256);k.fillStyle='#f3b52b';k.fillRect(0,256,384,160);k.textAlign='center';k.fillStyle='#f4f4f2';k.font='bold 230px Arial,sans-serif';k.fillText(L,192,212);k.fillStyle='#1c1c1c';const T3_={A:['往臺灣大道・海線・機場','300 305 306 309','310 324 333'],B:['往北區・崇德・潭子','12 58 65 82','131 500'],C:['往東區・太平・霧峰','59 61 73 75 81 241','249 301 302 900']}[L];k.font=`bold 33px ${SF}`;k.fillText(T3_[0],192,300);k.font='bold 38px Arial,sans-serif';k.fillText(T3_[1],192,350);k.fillText(T3_[2],192,394)}),cm=new THREE.MeshStandardMaterial({map:c,roughness:.5,emissive:0xffffff,emissiveMap:c,emissiveIntensity:.18});
   for(const e of[-1,1]){const fc=A(new THREE.PlaneGeometry(1.9,2.06),cm,px+e*.165,TOP+1.5,0,false);fc.rotation.y=e*Math.PI/2}ocol(f,HO,HO+.56,-1.55,1.55,TOP,TOP+2.75)}
  walkFloor(f,-1.2,HO+1.2,-2.6,2.6,TOP,[[0,HO,-HW-.05,HW+.05]]);if(L==='C')WALK[WALK.length-1].ymax=11.5;// exact opening (the deck floor's own hole is its bounding box)
  const hr=[Wp(-.1,-HW-.05),Wp(HO,-HW-.05),Wp(HO,HW+.05),Wp(-.1,HW+.05)];if(L!=='C')holesV.push(hr);
  const xs=hr.map(p=>p[0]),zs=hr.map(p=>p[1]);holesW.push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)])} poly([[111.5,-14.2],[X1,ZF],[X1,ZS],[119.8,ZS],[119.17,-39.97]],holesV);poly([[X0,zW],[111.5,-14.2],[X0,ZF]]);
 // ---- north edge toward the taxi rank (aerial footage 2026-08, OSM 936563604): a glazed lift tower standing just outside the deck, two stepped flat
 // concrete roofs with a slanted concrete wall between it and the skybridge, and a low concrete canopy leading over the taxi road to the parking island
 {const CC=[],bx=(L,x0,x1,y0,y1,z0,z1)=>{const q=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);q.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);L.push(q)},put=(L,m,sh=true)=>{const o=new THREE.Mesh(metreUV(mergeG(L,['position','normal','uv'])),m);o.castShadow=sh;o.receiveShadow=true;S.add(o);return o};
  const X=[143.4,147.8],Z=[-43.9,-38.7],GT=TOP+4.4,G=[],F=[],cx=145.6,cz=-42.4,ht=1.35,ho=1.25,wall=(x0,x1,z0,z1,y0,y1)=>{bx(G,x0,x1,y0,y1,z0,z1)};
  // glass: down to the ground outside the deck edge, from the deck up over the landing; door openings left clear
  for(const x of X){wall(x-.02,x+.02,Z[0],ZS,.1,GT);wall(x-.02,x+.02,ZS,Z[1],TOP,GT);col(x-.08,x+.08,Z[0],ZS,0,TOP+3);col(x-.08,x+.08,ZS,Z[1],TOP,TOP+3)}
  wall(X[0],cx-LDW-.1,Z[0]-.02,Z[0]+.02,.1,GT);wall(cx+LDW+.1,X[1],Z[0]-.02,Z[0]+.02,.1,GT);wall(cx-LDW-.1,cx+LDW+.1,Z[0]-.02,Z[0]+.02,LDH+.1,GT);col(X[0],cx-ho,Z[0]-.08,Z[0]+.08,0,TOP+3);col(cx+ho,X[1],Z[0]-.08,Z[0]+.08,0,TOP+3);
  wall(X[0],cx-1.1,Z[1]-.02,Z[1]+.02,TOP,GT);wall(cx+1.1,X[1],Z[1]-.02,Z[1]+.02,TOP,GT);wall(cx-1.1,cx+1.1,Z[1]-.02,Z[1]+.02,TOP+2.5,GT);col(X[0],cx-1.1,Z[1]-.08,Z[1]+.08,TOP,TOP+3);col(cx+1.1,X[1],Z[1]-.08,Z[1]+.08,TOP,TOP+3);
  for(const y of[.08,2.45,4.2,5.9,7.4,TOP+.02,TOP+2.45,TOP+3.45,GT])for(const[x0,x1,z0,z1]of[[X[0]-.05,X[1]+.05,Z[0]-.06,Z[0]+.04],[X[0]-.05,X[0]+.05,Z[0],y<TOP?ZS:Z[1]],[X[1]-.05,X[1]+.05,Z[0],y<TOP?ZS:Z[1]]])if(!(y<.1&&z0<Z[0]&&x0<X[0]))bx(F,x0,x1,y,y+.07,z0,z1);
  for(const y of[TOP+2.45,TOP+3.45,GT])bx(F,X[0],X[1],y,y+.07,Z[1]-.05,Z[1]+.05);
  for(let i=0;i<=4;i++){const x=X[0]+1.1*i;if(i!==2)bx(F,x-.035,x+.035,0,GT,Z[0]-.05,Z[0]+.03);else bx(F,x-.035,x+.035,LDH+.2,GT,Z[0]-.05,Z[0]+.03);bx(F,x-.035,x+.035,i===2?TOP+2.5:TOP,GT,Z[1]-.04,Z[1]+.04)}
  for(let i=1;i<5;i++){const z=Z[0]+(Z[1]-Z[0])*i/5;for(const x of X)bx(F,x-.045,x+.045,z<ZS?0:TOP,GT,z-.035,z+.035)}
  put(G,liftG,false);put(F,capM);const TR=[];bx(TR,X[0]-.12,X[1]+.12,GT+.07,GT+.15,Z[0]-.12,Z[1]+.12);put(TR,liftG,false);
  const T=[];for(const x of[cx-ho,cx+ho])for(const z of[cz-ht,cz+ht]){const q=new THREE.CylinderGeometry(.09,.09,GT-.2,10);q.translate(x,(GT-.2)/2,z);T.push(q)}for(const y of[3,5.6,TOP+2.6,GT-.3])for(const x of[cx-ho,cx+ho]){const q=new THREE.CylinderGeometry(.06,.06,ht*2,8);q.rotateX(Math.PI/2);q.translate(x,y,cz);T.push(q)}put(T,whiteM);
  lift({cx,cz,ax:0,az:1},ht,ho,[{y:0,v:.1,side:-1},{y:L2,v:.09,side:1}]);walkFloor(FA,cx-ho,cx+ho,cz+ht-.1,ZS+1,TOP);
  // yellow pictogram board on the plaza side, as in the footage
  {const bd=ctex(256,256,k=>{k.fillStyle='#f3b52b';k.fillRect(0,0,256,256);k.fillStyle='#1c1c1c';k.textAlign='center';k.font='bold 84px Arial';k.fillText('↑↓',128,92);k.font=`bold 62px ${SF}`;k.fillText('電梯',128,168);k.font=`bold 38px ${SF}`;k.fillText('計程車 TAXI',128,226)}),bm=new THREE.MeshStandardMaterial({map:bd,roughness:.5});for(const[x,r]of[[X[0]-.09,-1],[X[1]+.09,1]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),bm);p.position.set(x,TOP+2.9,-40.6);p.rotation.y=r*Math.PI/2;S.add(p)}}
  // deck strip out to z -43.9, flat roofs, slanted wall, posts
  bx(CC,147.86,157,TOP-DK,TOP-.004,-43.9,ZS);bx(CC,148.3,157,TOP+3.05,TOP+3.4,-43.9,-36.9);bx(CC,152.4,157.2,TOP+3.95,TOP+4.3,-44,-37.6);
  for(const[a,b,c,d]of[[152.4,157.2,-44,-43.75],[152.4,157.2,-37.85,-37.6],[152.4,152.65,-43.75,-37.85],[156.95,157.2,-43.75,-37.85]])bx(CC,a,b,TOP+4.3,TOP+4.5,c,d);
  for(const[x,z]of[[148.7,-37.3],[156.6,-37.3]]){bx(CC,x-.2,x+.2,TOP,TOP+3.1,z-.2,z+.2);col(x-.25,x+.25,z-.25,z+.25,TOP,TOP+3.1)}for(const x of[153,156.6])bx(CC,x-.2,x+.2,TOP+3.4,TOP+4,-38.2,-37.8);
  put(CC,sideM);walkFloor(FA,147.86,157.05,-43.8,ZS+.3,TOP);
  {const sh=new THREE.Shape([[157.2,-1.5],[157.2,4.3],[155.6,4.3],[149,-.1],[148,-.1],[148,-1.5]].map(p=>new THREE.Vector2(...p))),w=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}),o=new THREE.Mesh(w,sideM);w.translate(0,TOP,-44.25);o.castShadow=o.receiveShadow=true;S.add(o);
   const wt=new THREE.Mesh(new THREE.PlaneGeometry(4.3,5.9),new THREE.MeshStandardMaterial({color:0x7a5420,roughness:.18,metalness:.2}));wt.rotation.x=-Math.PI/2;wt.position.set(154.8,TOP+4.36,-40.8);S.add(wt)}// rusty rain water standing on the upper roof
  // low canopy: along the foot of the tower, then across the taxi road above the green crossing
  const LC=[];bx(LC,144,147.2,3.1,3.42,-59.5,-44.35);bx(LC,147.2,156,3.1,3.42,-46.2,-44.35);for(const z of[-50.4,-54.4,-58.4]){const q=new THREE.CylinderGeometry(.22,.22,3.1,12);q.translate(146.8,1.55,z);LC.push(q);col(146.55,147.05,z-.25,z+.25,0,3.1)}for(const x of[151,155]){bx(LC,x-.18,x+.18,0,3.1,-44.75,-44.4);col(x-.2,x+.2,-44.8,-44.35,0,3.1)}put(LC,sideM);
  {const c=ctex(128,256,k=>{k.fillStyle='#2f8f6a';k.fillRect(0,0,128,256);k.fillStyle='#ecece6';for(let y=14;y<256;y+=48)k.fillRect(0,y,128,24)}),m=new THREE.Mesh(new THREE.PlaneGeometry(3,4.8),new THREE.MeshLambertMaterial({map:c}));m.rotation.x=-Math.PI/2;m.position.set(145.6,.1,-46.7);m.receiveShadow=true;S.add(m)}}
 walkFloor(FA,112,X1,ZS,ZF+.6,TOP,holesW.slice(0,2));walkFloor(FA,X0,112.1,zW,ZF+.6,TOP);walkFloor(FA,112.3,120.2,ZS,-39.5,TOP);// +0.6: overlap the 2F hall floor
}
