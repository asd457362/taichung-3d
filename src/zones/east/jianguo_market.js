// ---------- 建國市場 (臺中市公有建國零售市場, 2016, 余曉嵐建築師事務所): 4 floors (1F market 8 m clear, parking above), red-brick "shophouse" facades
// with grey-white mouldings, arcades of arches, numbered gable gates, dark-grey sloped roof bands with dormers, corner tower with a copper-red dome;
// inside, aisles (OSM 1街・7街・三路・六路・九路) lined with stalls under hanging lights (refs/jianguo_photos.png, refs/jianguo_gpt_inside.png)
{const MB=WORLD.buildings.find(b=>b.n==='臺中市公有建國零售市場');if(MB){const P=MB.p,H1=8,HT=18,cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const Bf={},q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]});o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 // facade bays: ground-floor arcade (6 m bay: brick piers, arch, dark arcade) and upper floors (brick, grey-white bands, windows and louvres)
 const brick=(k,x0,y0,w,h)=>{for(let y=y0,r=0;y<y0+h;y+=5,r++)for(let x=x0+(r%2)*6-12;x<x0+w;x+=12){const v=hsh(x,y,61);k.fillStyle=v<.33?'#9c5847':v<.66?'#b16c55':'#874c3d';k.fillRect(Math.max(x0,x)+.5,y+.5,Math.min(11,x0+w-x)-1,4)}};
 const gfT=ctex(192,256,(k)=>{k.fillStyle='#a89d91';k.fillRect(0,0,192,256);brick(k,0,0,192,256);k.fillStyle='#1f1b19';k.beginPath();k.moveTo(36,256);k.lineTo(36,104);k.arc(96,104,60,Math.PI,0);k.lineTo(156,256);k.fill();
   k.fillStyle='#3a3230';k.fillRect(44,150,104,106);k.fillStyle='rgba(255,226,170,.35)';k.fillRect(44,170,104,86);k.fillStyle='#d1cdc1';k.lineWidth=8;k.strokeStyle='#d1cdc1';k.beginPath();k.arc(96,104,64,Math.PI,0);k.stroke();k.fillRect(0,0,192,14);k.fillRect(26,96,10,10);k.fillRect(156,96,10,10)});
 const upT=ctex(192,320,(k)=>{k.fillStyle='#a89d91';k.fillRect(0,0,192,320);brick(k,0,0,192,320);k.fillStyle='#d1cdc1';for(const y of[0,104,208])k.fillRect(0,y,192,12);k.fillRect(0,300,192,20);k.fillRect(0,0,12,320);k.fillRect(180,0,12,320);
   for(const y of[28,132,236]){k.fillStyle='#d1cdc1';k.fillRect(42,y-6,108,62);k.fillStyle='#536068';k.fillRect(50,y,92,50);k.fillStyle='#858b8c';for(let i=0;i<7;i++)k.fillRect(50,y+4+i*7,92,3)}});
 const roofT=ctex(128,128,(k)=>{k.fillStyle='#4d5357';k.fillRect(0,0,128,128);k.fillStyle='#5d6468';for(let x=0;x<128;x+=8)k.fillRect(x,0,3,128)});
 const M=(t,o={})=>new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,...o}),MG=M(gfT),MU=M(upT),MR=M(roofT),MW=new THREE.MeshLambertMaterial({color:0xd1cdc1,side:THREE.DoubleSide}),MK=new THREE.MeshLambertMaterial({color:0x9c5847,side:THREE.DoubleSide});TXTM.push(MG);
 const MSOL=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:ctex(128,128,(k)=>{k.fillStyle='#c4ccd2';k.fillRect(0,0,128,128);for(let y=0;y<2;y++)for(let x=0;x<4;x++){k.fillStyle='#3d5470';k.fillRect(x*32+2,y*64+2,28,60);k.fillStyle='rgba(190,205,220,.35)';for(let i=1;i<4;i++)k.fillRect(x*32+2+i*7,y*64+2,1,60);for(let i=1;i<6;i++)k.fillRect(x*32+2,y*64+2+i*10,28,1)}})});
 const E=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.3)continue;let nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(inPoly(mx+nx*.5,mz+nz*.5,P)){nx=-nx;nz=-nz}E.push({a,c,L,nx,nz})}
 // gates: the longest street edges get numbered gable gates (walk-in openings); everything else is wall with an arcade texture
 const gates=E.map((e,i)=>({e,i})).filter(o=>o.e.L>24).sort((a,b)=>b.e.L-a.e.L).slice(0,6).map((o,k)=>({...o,n:k+1}));const gateOf=i=>gates.find(g=>g.i===i);
 for(let i=0;i<E.length;i++){const e=E[i],{a,c,L}=e,g=gateOf(i);const W=(t0,t1,y0,y1,m,du,dv,v0=0)=>{const A=[a[0]+(c[0]-a[0])*t0/L,a[1]+(c[1]-a[1])*t0/L],B=[a[0]+(c[0]-a[0])*t1/L,a[1]+(c[1]-a[1])*t1/L];q4(m,[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],(t1-t0)/du,(y1-y0)/dv,t0/du,v0)};
  const fr={cx:a[0],cz:a[1],ax:(c[0]-a[0])/L,az:(c[1]-a[1])/L},so=(-(c[1]-a[1])/L*e.nx+(c[0]-a[0])/L*e.nz)>0?1:-1;// sign of the outward normal in the edge frame
  if(g){const m=L/2,hw=3.2;W(0,m-hw,0,H1,MG,6,H1);W(m+hw,L,0,H1,MG,6,H1);W(m-hw,m+hw,6.8,H1,MK,6,1);ocol(fr,0,m-hw,so>0?-.4:0,so>0?0:.4,0,H1);ocol(fr,m+hw,L,so>0?-.4:0,so>0?0:.4,0,H1);g.m=m;g.fr=fr;g.so=so}
  else{W(0,L,0,H1,MG,6,H1);if(L>.5)ocol(fr,0,L,so>0?-.4:0,so>0?0:.4,0,H1)}
  W(0,L,H1,HT,MU,6,HT-H1);
  // eaves cornice and the sloped dark-grey roof band (mansard) leaning inward, dormers on long edges
  const o=(t,off,y)=>[a[0]+(c[0]-a[0])*t/L+e.nx*off,y,a[1]+(c[1]-a[1])*t/L+e.nz*off];q4(MW,o(0,.5,HT),o(L,.5,HT),o(L,.5,HT+.6),o(0,.5,HT+.6));q4(MW,o(0,0,HT+.6),o(L,0,HT+.6),o(L,.5,HT+.6),o(0,.5,HT+.6));
  q4(MR,o(0,.3,HT+.6),o(L,.3,HT+.6),o(L,-3.2,HT+3.4),o(0,-3.2,HT+3.4),L/3,1.5);
  if(L>20)for(let t=6;t<L-4;t+=12){const g2=new THREE.Group(),p=o(t,-1.2,HT+1.5);g2.position.set(p[0],p[1],p[2]);g2.rotation.y=Math.atan2(e.nx,e.nz);S.add(g2);const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,2,1.6),MW);g2.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.1,4),MR);r.position.y=1.5;r.rotation.y=Math.PI/4;r.scale.set(1,1,.7);g2.add(r);const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshLambertMaterial({color:0x536068}));w.position.set(0,0,.81);g2.add(w)}}
 // numbered gable gates: protruding brick portal taller than the eaves, round arch opening, grey-white mouldings, big number, sign board
 for(const g of gates){const{e}=g,m=g.m,A=[g.e.a[0]+(g.e.c[0]-g.e.a[0])*m/e.L,g.e.a[1]+(g.e.c[1]-g.e.a[1])*m/e.L],ry=Math.atan2(e.nx,e.nz),G=new THREE.Group();G.position.set(A[0],0,A[1]);G.rotation.y=ry;S.add(G);
  const bx=(x0,x1,y0,y1,z0,z1,mm)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mm);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=true;G.add(o)};
  for(const s of[-1,1]){bx(s*3.2-(s>0?0:1.4),s*3.2+(s>0?1.4:0),0,HT+4,-.2,1.2,MK);bx(s*3.2-(s>0?0:1.6),s*3.2+(s>0?1.6:0),HT+4,HT+4.5,-.3,1.3,MW);for(const y of[H1,13])bx(s*3.2-(s>0?0:1.5),s*3.2+(s>0?1.5:0),y,y+.35,-.25,1.25,MW)}
  const sh=new THREE.Shape([new THREE.Vector2(-3.2,6.8),new THREE.Vector2(3.2,6.8),new THREE.Vector2(3.2,HT+2.5),new THREE.Vector2(0,HT+5),new THREE.Vector2(-3.2,HT+2.5)]);const arch=new THREE.Path();arch.absarc(0,4.4,3,0,Math.PI,false);
  const fg=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false});const f=new THREE.Mesh(fg,MK);f.position.z=.7;G.add(f);bx(-3.4,3.4,6.6,7,.6,1.3,MW);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.05,.18,6,24,Math.PI),MW);ring.position.set(0,4.4+.0,1.25);G.add(ring);bx(-3.3,-2.9,0,4.4,.9,1.3,MW);bx(2.9,3.3,0,4.4,.9,1.3,MW);
  const num=document.createElement('canvas');num.width=num.height=128;{const k=num.getContext('2d');k.fillStyle='#d1cdc1';k.beginPath();k.arc(64,64,60,0,6.3);k.fill();k.fillStyle='#3a3a3a';k.font='bold 92px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(String(g.n),64,70)}
  const nt=new THREE.CanvasTexture(num);nt.colorSpace=THREE.SRGBColorSpace;const nm=new THREE.Mesh(new THREE.CircleGeometry(.8,24),new THREE.MeshLambertMaterial({map:nt}));nm.position.set(0,HT+.8,1.22);G.add(nm);const nm2=nm.clone();nm2.position.set(0,7.6,1.31);nm2.scale.setScalar(.6);G.add(nm2);
  const P2=(x,y,z)=>{const c=Math.cos(ry),s=Math.sin(ry);return[A[0]+x*c+z*s,y,A[1]-x*s+z*c]},sp=P2(0,HT-2,1.25);textPlane('建 國 市 場',5.6,1.4,'#e8e2d0','#7a2e22',sp[0],sp[1],sp[2],ry)}
 // corner tower with copper-red dome and lantern at the vertex nearest the 進德路 / 樂業二路 corner
 {let tv=P[0],bd=1e9;for(const p of P){const d=Math.hypot(p[0]-618,p[1]-541);if(d<bd){bd=d;tv=p}}const tx=tv[0]+(cx-tv[0])*.05,tz=tv[1]+(cz-tv[1])*.05,G=new THREE.Group();G.position.set(tx,0,tz);S.add(G);
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(5,5,HT+4,8,1),MU);tw.position.y=(HT+4)/2;tw.rotation.y=Math.PI/8;const uv=tw.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,uv.getY(i)*1.3);G.add(tw);
  for(const y of[H1,HT,HT+4]){const r=new THREE.Mesh(new THREE.CylinderGeometry(5.35,5.35,.45,8),MW);r.position.y=y;r.rotation.y=Math.PI/8;G.add(r)}
  const dm=new THREE.Mesh(new THREE.SphereGeometry(4.6,20,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x8a4a3a,roughness:.55,metalness:.25}));dm.position.y=HT+4.2;dm.scale.y=.75;G.add(dm);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,rb=new THREE.Mesh(new THREE.TorusGeometry(4.6,.08,4,20,Math.PI/2),MW);rb.position.y=HT+4.2;rb.rotation.set(0,a,Math.PI/2);rb.scale.set(.75,1,1);G.add(rb)}
  const ln=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,1.6,8),MW);ln.position.y=HT+8.4;G.add(ln);const lc=new THREE.Mesh(new THREE.ConeGeometry(1,1.2,8),new THREE.MeshStandardMaterial({color:0x8a4a3a,roughness:.55,metalness:.25}));lc.position.y=HT+9.8;G.add(lc);col(tx-5,tx+5,tz-5,tz+5,0,HT)}
 // roofscape: parallel dark pitched roofs, pale solar arrays on one slope, following the longest street front
 {const le=E.reduce((a,b)=>b.L>a.L?b:a),u=[(le.c[0]-le.a[0])/le.L,(le.c[1]-le.a[1])/le.L],v=[-u[1],u[0]],dE=(x,z)=>Math.min(...E.map(({a,c,L})=>{const t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/(L*L)));return Math.hypot(x-a[0]-(c[0]-a[0])*t,z-a[1]-(c[1]-a[1])*t)})),
   PT=(s,t,y)=>[cx+u[0]*s+v[0]*t,y,cz+u[1]*s+v[1]*t],ok=(s,t)=>{const q=PT(s,t,0);return inPoly(q[0],q[2],P)&&dE(q[0],q[2])>4.6},W=14,CL=8,Y0=HT+.7,Y1=HT+4.1;
  const cell=(i,j)=>[[0,0],[1,0],[1,1],[0,1]].every(([a,b])=>ok((i+a)*CL,j*(W+2)+(b-.5)*W));
  for(let j=-14;j<=14;j++)for(let i=-24;i<=24;i++){if(!cell(i,j))continue;const s0=i*CL,s1=s0+CL,t=j*(W+2),a=t-W/2,b=t+W/2;
   q4(MR,PT(s0,a,Y0),PT(s1,a,Y0),PT(s1,t,Y1),PT(s0,t,Y1),CL/3,2.4);q4(MR,PT(s0,b,Y0),PT(s1,b,Y0),PT(s1,t,Y1),PT(s0,t,Y1),CL/3,2.4);q4(MW,PT(s0,a,HT+.5),PT(s1,a,HT+.5),PT(s1,a,Y0),PT(s0,a,Y0));q4(MW,PT(s0,b,HT+.5),PT(s1,b,HT+.5),PT(s1,b,Y0),PT(s0,b,Y0));
   for(const[di,s]of[[-1,s0],[1,s1]])if(!cell(i+di,j))q4(MW,PT(s,a,Y0),PT(s,b,Y0),PT(s,t,Y1),PT(s,t,Y1));
   if(hsh(i>>1,j,83)<.72){const sl=(t2,k)=>Y0+(Y1-Y0)*(t2-a)/(W/2)+k;q4(MSOL,PT(s0+.3,a+1,sl(a+1,.14)),PT(s1-.3,a+1,sl(a+1,.14)),PT(s1-.3,t-.8,sl(t-.8,.14)),PT(s0+.3,t-.8,sl(t-.8,.14)),2,2)}}}
 // roof parking deck, interior floor and ceiling
 fillPoly(P,HT+.55,'plain',C(0x8f9090));fillPoly(P,.12,'plain',C(0xeceae4));{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xd8d9d4,emissive:0x6a6b68,side:THREE.DoubleSide}));m.position.y=H1;S.add(m)}
 // interior: aisles along the OSM market streets, stalls both sides, columns, hanging lights and yellow street signs
 {const AIS=WORLD.roads.filter(r=>['1 街','7 街','三路','六路','九路'].includes(r.n)&&r.p.some(p=>inPoly(p[0],p[1],P))),cats=[['蔬菜','#2e7d32',[0x5fa040,0x86c25a,0x3f7f2f]],['水果','#ef6c00',[0xf29a2e,0xe0452a,0xf2c230]],['豬肉','#c62828',[0xe8a39a,0xd9817a,0xf0c0b5]],['海鮮','#1565c0',[0xdfe8ee,0x9fb7c7,0x7c8f9c]],['熟食','#6d4c41',[0xc58b4a,0xe0b070,0x9a5a2a]],['南北貨','#4e342e',[0xb08a5a,0x8a6a3a,0xd8c49a]],['五金','#455a64',[0x9aa0a6,0x5c6670,0xc0c6cc]]];
  const cv=document.createElement('canvas');cv.width=1024;cv.height=128;{const k=cv.getContext('2d');cats.forEach(([n,bg],i)=>{const x=i*146;k.fillStyle=bg;k.fillRect(x,0,146,128);k.fillStyle='#fff';k.font='bold 54px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+73,66)})}const ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;const SM=new THREE.MeshLambertMaterial({map:ct,side:THREE.DoubleSide});TXTM.push(SM);
  const sp=[],su=[],lights=[],cols2=[];let si=0;
  for(const r of AIS){const name={'1 街':'建國一街','7 街':'建國七街','三路':'建國三路','六路':'建國六路','九路':'建國九路'}[r.n];
   for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,fr={cx:a[0],cz:a[1],ax:ux,az:uz};
    for(let t=4;t<L-3;t+=2.6){for(const sd of[-1,1]){const x=a[0]+ux*t+nx*sd*4.3,z=a[1]+uz*t+nz*sd*4.3;if(!inPoly(x,z,P)||!inPoly(x+nx*sd*2,z+nz*sd*2,P))continue;const cat=cats[Math.floor(hsh(Math.round(x/8),Math.round(z/8),71)*cats.length)],ci=cats.indexOf(cat);
      box(x-.05,x+.05,0,0,z-.05,z+.05,WHITE,'plain');// keep bucket alive
      const o=(dt,dn,y)=>[x+ux*dt+nx*sd*dn,y,z+uz*dt+nz*sd*dn];quadOut('plain',[o(-1.2,-1,.9),o(1.2,-1,.9),o(1.2,1,.9),o(-1.2,1,.9)],[x,0,z],[0,0,1,1],C(0xf2f5f7));for(const[dn0,dn1]of[[-1,-1],[1,1]])quadOut('plain',[o(-1.2,dn0,0),o(1.2,dn0,0),o(1.2,dn1,.9),o(-1.2,dn1,.9)],[x+nx*sd*(dn0>0?-3:3),.4,z+nz*sd*(dn0>0?-3:3)],[0,0,1,1],C(0xdfe4e7));
      for(let k2=0;k2<4;k2++){const cc=cat[2][k2%3],dt=-.9+k2*.6;const p0=o(dt-.25,-.6,.92),p1=o(dt+.25,.4,1.15);box(Math.min(p0[0],p1[0]),Math.max(p0[0],p1[0]),.92,1.05+hsh(t,k2,73)*.2,Math.min(p0[2],p1[2]),Math.max(p0[2],p1[2]),C(cc),'plain')}
      for(const dt of[-.7,.7]){const q0=o(dt-.3,-1.45,0),q1=o(dt+.3,-1.05,.35);box(Math.min(q0[0],q1[0]),Math.max(q0[0],q1[0]),0,.35,Math.min(q0[2],q1[2]),Math.max(q0[2],q1[2]),C(hsh(t,dt,79)>.5?0xc62828:0x2e7d32),'plain')}
      quadOut('plain',[o(-1.3,1.25,0),o(1.3,1.25,0),o(1.3,1.25,2.3),o(-1.3,1.25,2.3)],[x+nx*sd*-2,1,z+nz*sd*-2],[0,0,1,1],C(0x8d9396));
      const A2=o(-1,-1.05,2.9),B2=o(1,-1.05,2.9),f=sd>0;const u0=ci/7,u1=(ci+1)/7-.003;const AA=f?B2:A2,BB=f?A2:B2;sp.push(AA[0],2.9,AA[2],BB[0],2.9,BB[2],BB[0],2.4,BB[2],AA[0],2.9,AA[2],BB[0],2.4,BB[2],AA[0],2.4,AA[2]);su.push(u0,1,u1,1,u1,0,u0,1,u1,0,u0,0);
      lights.push(o(0,-.2,3.6));ocol(fr,t-1.3,t+1.3,sd>0?3.2:-5.6,sd>0?5.6:-3.2,0,2.3);si++}
     if(Math.round(t/2.6)%4===0)for(const sd of[-1,1]){const x=a[0]+ux*t+nx*sd*7,z=a[1]+uz*t+nz*sd*7;if(inPoly(x,z,P))cols2.push([x,z])}}
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inPoly(mx,mz,P))textPlane(name+'  ↑',4,.7,'#f2c230','#1a1a1a',mx,5,mz,Math.atan2(ux,uz))}}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.computeVertexNormals();S.add(new THREE.Mesh(g,SM))}
  {const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.06,.18),new THREE.MeshBasicMaterial({color:0xf4f8ff}),lights.length),M4=new THREE.Matrix4();lights.forEach((p,k)=>{M4.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(k,M4)});S.add(im)}
  {const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.8,H1,.8),new THREE.MeshLambertMaterial({color:0xa9aaa5}),cols2.length),M4=new THREE.Matrix4();cols2.forEach((p,k)=>{M4.makeTranslation(p[0],H1/2,p[1]);im.setMatrixAt(k,M4);col(p[0]-.4,p[0]+.4,p[1]-.4,p[1]+.4,0,H1)});S.add(im)}}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}
 HZP.push(['建國市場','2016 年遷到東區的建國市場：外觀仿日治時期紅磚街屋，有拱廊、編號山牆門和轉角圓頂塔；一樓挑高 8 公尺的傳統市場有七百多個攤位，可以從各號門走進去逛。',[cx,4,cz],[-90,45,-60],110])}}
