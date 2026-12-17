// ---------- 站前平台：新站西端前方的抬高平台（鋼之巨蜻蜓、玻璃方塊天窗），西南側一整片與花台交錯的大階梯接站前廣場。
// Corners from the satellite view (calibrated on the OSM escalators): D(81.3,-23.2) → C(111.5,-14.2) along the station front,
// A(89.3,-48.9) / B(119.6,-37.5) along the bus road. Height estimated from photos.
{const D=[81.3,-23.2],U=[0.958,0.286],V=[-U[1],U[0]],LT=31.5,LO=26.9,HP=4.5,FP={cx:D[0],cz:D[1],ax:U[0],az:U[1]};// t along D→C, o: 0 at D-C edge, -LO at A-B edge
 const W=(t,o)=>[D[0]+U[0]*t+V[0]*o,D[1]+U[1]*t+V[1]*o];PLATF=[W(-12.5,1),W(LT+.5,1),W(LT+.5,-LO-.5),W(-12.5,-LO-.5)];
 const g=new THREE.Group();g.position.set(D[0],0,D[1]);g.rotation.y=Math.atan2(-U[1],U[0]);S.add(g);// local x=t, z=o
 const MS=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o}),TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const pave=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/2.4),normalMap:tx('tc_pave_n',1/2.4),color:0xe9e5dc,roughness:.85}),conc=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),roughness:.9}),
  stone=MS(0xcdc8bf),edge=MS(0x8e9196),soil=MS(0x4a3a28),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
 const uvm=(geo,s=1)=>{const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));uv.setXY(i,(ay>.5?p.getX(i):ax>.5?p.getZ(i):p.getX(i))*s,(ay>.5?p.getZ(i):p.getY(i))*s)}return geo};
 // podium + paved top
 {const b=new THREE.BoxGeometry(LT,HP,LO);b.translate(LT/2,HP/2,-LO/2);uvm(b);add(b,[conc,conc,pave,conc,conc,conc],0,0,0);walkFloor(FP,0,LT,-LO,0,HP);
  ocol(FP,0,LT,-LO-.2,-LO,0,HP+1.1);ocol(FP,LT,LT+.2,-LO,0,0,HP+1.1);ocol(FP,0,LT,0,.2,0,HP+1.1);
  for(const[a,b2,o]of[[0,LT,-LO+.1],[0,LT,-.1]]){add(new THREE.BoxGeometry(b2-a,1.05,.03),GL,(a+b2)/2,HP+.55,o,false);add(new THREE.BoxGeometry(b2-a,.06,.08),edge,(a+b2)/2,HP+1.08,o)}
  add(new THREE.BoxGeometry(.03,1.05,LO),GL,LT-.1,HP+.55,-LO/2,false);add(new THREE.BoxGeometry(.08,.06,LO),edge,LT-.1,HP+1.08,-LO/2)}
 // glass skylight cubes over the space below (patterned glass, as in the photos)
 {const pat=ctex(128,128,k=>{k.fillStyle='#5f8a96';k.fillRect(0,0,128,128);k.strokeStyle='#cfe3e8';k.lineWidth=2;for(let i=0;i<14;i++){k.beginPath();k.moveTo(Math.random()*128,Math.random()*128);for(let j=0;j<5;j++)k.lineTo(Math.random()*128,Math.random()*128);k.stroke()}});
  const cm=new THREE.MeshStandardMaterial({map:pat,roughness:.1,metalness:.2,transparent:true,opacity:.82});for(const[t,o]of[[16,-6],[21,-6],[26,-6]]){add(new THREE.BoxGeometry(3.6,4.2,3.6),cm,t,HP+2.1,o);ocol(FP,t-1.9,t+1.9,o-1.9,o+1.9,HP,HP+4.2)}}
 // planters with trees on the platform
 for(const[t,o]of[[8,-20],[18,-20],[28,-14]]){add(new THREE.BoxGeometry(5,.7,2.4),stone,t,HP+.35,o);add(new THREE.BoxGeometry(4.6,.05,2),soil,t,HP+.68,o,false);ocol(FP,t-2.6,t+2.6,o-1.3,o+1.3,HP,HP+.8);TREES.push([...W(t,o),.8])}
 // the grand stairs down to the plaza on the south-west side: three stair lanes split by stepped planter strips
 {const F2_={cx:D[0],cz:D[1],ax:-U[0],az:-U[1]},RUNS=12,n=30,d=RUNS/n,lanes=[[1,7.2],[10.6,16.8],[20.2,26.4]];// t outward, o toward A
  const g2=new THREE.Group();g2.position.set(D[0],0,D[1]);g2.rotation.y=Math.atan2(U[1],-U[0]);S.add(g2);const add2=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g2.add(o);return o};
  for(const[o0,o1]of lanes){for(let i=0;i<n;i++){const y=HP*(1-i/n);add2(new THREE.BoxGeometry(d+.02,y,o1-o0),stone,(i+.5)*d,y/2,(o0+o1)/2)}walkStair(F2_,0,RUNS,o0,o1,HP,0);
   add2(new THREE.BoxGeometry(RUNS,.05,.06),edge,RUNS/2,0,(o0+o1)/2).visible=false}
  // stepped planter strips between and beside the lanes (top ~0.6 m above the steps), with shrubs
  const shrub=new THREE.MeshStandardMaterial({color:0x4f7d3a,roughness:.9});
  for(const[o0,o1]of[[-.2,1],[7.2,10.6],[16.8,20.2],[26.4,27.6]]){for(let k=0;k<4;k++){const t0=k*3,t1=t0+3,y=HP*(1-(t0+1.5)/RUNS)+.6;add2(new THREE.BoxGeometry(3,Math.max(.6,y),o1-o0),stone,(t0+t1)/2,Math.max(.6,y)/2,(o0+o1)/2);
    if(o1-o0>2){add2(new THREE.BoxGeometry(2.8,.05,o1-o0-.3),soil,(t0+t1)/2,Math.max(.6,y)+.01,(o0+o1)/2);for(let j=0;j<3;j++){const s=add2(new THREE.IcosahedronGeometry(.55,1),shrub,t0+.6+j*.9,Math.max(.6,y)+.35,(o0+o1)/2+(j%2?.6:-.6));s.scale.y=.7}}}
   ocol(F2_,0,RUNS,o0,o1,0,HP+.8)}
  // handrails down the middle of each lane
  for(const[o0,o1]of lanes){const oc=(o0+o1)/2,A=new THREE.Vector3(0,HP+.95,oc),B=new THREE.Vector3(RUNS,.95,oc),c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,A.distanceTo(B),8),edge);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g2.add(c)}}
 // 鋼之巨蜻蜓: a giant steel dragonfly perched on a tall bending green stem at the top of the stairs
 {const[sx,sz]=W(1.5,-1.5),stem=new THREE.CatmullRomCurve3([[0,HP,0],[.4,HP+6,.2],[1.6,HP+12,.6],[3.6,HP+16.5,1.2],[6.2,HP+18.5,1.8]].map(p=>new THREE.Vector3(...p)));
  const sg=new THREE.Group();sg.position.set(sx,0,sz);sg.rotation.y=Math.atan2(-U[1],U[0])+Math.PI*.15;S.add(sg);
  const st=new THREE.Mesh(new THREE.TubeGeometry(stem,60,.35,12),new THREE.MeshStandardMaterial({color:0x5fd13a,roughness:.35,metalness:.2}));st.castShadow=true;sg.add(st);col(sx-.6,sx+.6,sz-.6,sz+.6,HP,HP+6);
  const steel=new THREE.MeshStandardMaterial({color:0x3a3f44,roughness:.4,metalness:.8}),wing=new THREE.MeshStandardMaterial({color:0xb8d4e0,roughness:.2,metalness:.5,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
  const df=new THREE.Group();df.position.set(-2,HP+19.5,-1);df.rotation.set(0,.4,-.25);sg.add(df);
  for(let i=0;i<9;i++){const r=i<2?.55:.32-.015*i,s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),steel);s.position.set(1.4-i*.75,0,0);s.scale.set(1.2,1,1);df.add(s)}
  for(const e of[-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8),new THREE.MeshStandardMaterial({color:0x2b3a1f,roughness:.2,metalness:.6}));eye.position.set(2,.2,e*.4);df.add(eye)}
  for(const[x,sx2]of[[.9,1],[.1,.9]])for(const e of[-1,1]){const w=new THREE.Mesh(new THREE.CircleGeometry(1,24),wing);w.scale.set(.9*sx2,4.2*sx2,1);w.rotation.x=Math.PI/2;w.position.set(x,.3,e*3.9*sx2);df.add(w);
   const vein=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,8*sx2,6),steel);vein.rotation.x=Math.PI/2;vein.position.set(x,.3,e*3.9*sx2);df.add(vein)}
  for(const e of[-1,1])for(const x of[1.4,.7,0]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,2.2,6),steel);l.position.set(x,-1,e*.6);l.rotation.x=e*.5;df.add(l)}}}
