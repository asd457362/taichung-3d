// ---------- 東區 East District: 帝國製糖廠・湧泉公園・LaLaport・iFG遠雄(原新時代)・樂成宮 ----------
// ---------- iFG 遠雄廣場台中店 (原 大魯閣新時代 TAROKO MALL, 復興路四段186號): 11 floors (~48 m), light-grey panel box, glass drum on the 復興路/大智路 corner,
// raised on columns over the entrance, curtain walls on both sides of it, then leaning panel-clad wings with ribbon windows and a row of tenant boards
// (docs/quality/refs/taroko_mall_2019.jpg). Same building: only the signage changed in 2026.
{const b=WORLD.buildings.find(b=>b.n==='大魯閣新時代');if(b){const P=b.p,HM=48,G1=6,EN=12;
 const panT=ctex(256,256,(k)=>{k.fillStyle='#c8cbcc';k.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const v=Math.abs(Math.sin(x*3.1+y*7.7)*43758)%1;k.fillStyle=`rgb(${196+v*14|0},${199+v*14|0},${200+v*14|0})`;k.fillRect(x+2,y+2,60,28)}k.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<256;y+=32)k.fillRect(0,y+30,256,2);
   k.fillStyle='#626c73';k.fillRect(0,118,256,14);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(0,0,256,40)});
 const glsT=ctex(256,256,(k)=>{const g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,'#a9bcc0');g.addColorStop(.5,'#7f979c');g.addColorStop(1,'#5b7378');k.fillStyle=g;k.fillRect(0,0,256,256);
   k.fillStyle='rgba(255,255,255,.12)';k.beginPath();k.moveTo(0,40);k.lineTo(256,0);k.lineTo(256,30);k.lineTo(0,90);k.fill();k.fillStyle='#a5afb5';for(let x=0;x<256;x+=32)k.fillRect(x,0,3,256);for(let y=0;y<256;y+=64)k.fillRect(0,y,256,5)});
 // storefront bay (2.4 m × 6 m): aluminium mullions, transom, lit displays, kick plate
 const shopT=ctex(512,320,(k)=>{k.fillStyle='#a5afb5';k.fillRect(0,0,512,320);for(let b=0;b<4;b++){const x0=b*128;const g=k.createLinearGradient(0,8,0,64);g.addColorStop(0,'#58707c');g.addColorStop(1,'#33434b');k.fillStyle=g;k.fillRect(x0+6,8,116,56);
   const bg=['#efe6d6','#e9eef0','#f3e9e1','#e6e3da'][b];k.fillStyle=bg;k.fillRect(x0+6,72,116,220);k.fillStyle='rgba(255,230,180,.35)';k.fillRect(x0+6,72,116,220);
   if(b===0){for(const mx of[30,64,98]){k.fillStyle='#d8d2c8';k.beginPath();k.arc(x0+mx,120,9,0,6.3);k.fill();k.fillStyle=['#6d7f96','#b89a7a','#3d3d3d'][mx%3];k.fillRect(x0+mx-12,132,24,70);k.fillStyle='#555';k.fillRect(x0+mx-2,202,4,60)}}
   if(b===1){k.fillStyle='#bfc6ca';for(let y=110;y<280;y+=36)k.fillRect(x0+14,y,100,4);for(let y=110;y<280;y+=36)for(let x=18;x<110;x+=16){k.fillStyle=['#c9b38f','#9fb3c2','#d6a6a0','#8fa889'][(x+y)%4];k.fillRect(x0+x,y-22,11,22)}}
   if(b===2){k.fillStyle='#7d6a5a';k.fillRect(x0+20,180,88,8);k.fillStyle='#d9c4a7';k.fillRect(x0+26,130,76,50);k.fillStyle='#4a5b6b';k.font='bold 22px sans-serif';k.fillText('SALE',x0+36,164)}
   if(b===3){k.fillStyle='#c8b08a';k.fillRect(x0+18,200,92,60);k.fillStyle='#f6f2ea';for(let x=24;x<104;x+=20){k.beginPath();k.arc(x0+x,190,8,0,6.3);k.fill()}}
   k.fillStyle='rgba(255,255,255,.22)';k.beginPath();k.moveTo(x0+6,72);k.lineTo(x0+50,72);k.lineTo(x0+6,170);k.fill();k.fillStyle='#a5afb5';k.fillRect(x0,64,128,8);k.fillRect(x0+62,72,4,220);k.fillRect(x0,0,6,320);k.fillStyle='#5d666c';k.fillRect(x0,292,128,28)}});
 // curtain wall: clear, teal, pale and louvred panes mixed at random, light mullions
 const cwT=ctex(512,512,(k)=>{k.fillStyle='#b4bcbf';k.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;k.fillStyle=v<.34?'#3c5557':v<.55?'#4f8076':v<.72?'#7d9698':v<.86?'#c3d2d0':'#8d979a';k.fillRect(x*64+3,y*64+3,58,58);if(v>=.86){k.fillStyle='#747e82';for(let i=8;i<58;i+=9)k.fillRect(x*64+3,y*64+i,58,2)}else{k.fillStyle='rgba(255,255,255,.13)';k.beginPath();k.moveTo(x*64+3,y*64+3);k.lineTo(x*64+40,y*64+3);k.lineTo(x*64+3,y*64+44);k.fill()}}});
 const MCW=new THREE.MeshLambertMaterial({map:cwT,side:THREE.DoubleSide});
 const MP=new THREE.MeshLambertMaterial({map:panT,side:THREE.DoubleSide}),MG=new THREE.MeshLambertMaterial({map:glsT,side:THREE.DoubleSide}),MSH=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MC=new THREE.MeshLambertMaterial({color:0xe4e5e4}),MR=new THREE.MeshLambertMaterial({color:0x9a9d9f,side:THREE.DoubleSide});TXTM.push(MG,MSH,MCW);
 const Bf={},buf=m=>Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]}),q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=buf(m);o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 // the corner drum replaces the rounded corner of the footprint; the 復興路 front is the two edges between x 159 and 189
 const DC=[203.4,169.4],DR=5.8,near=(a,c,x,z)=>Math.hypot((a[0]+c[0])/2-x,(a[1]+c[1])/2-z)<1.5,CURT=[[193.5,166.65],[205.35,181.4],[205.8,214.7],[202.5,209]],WING=[[179.9,164.1],[209.9,197.3],[211.2,235.4]];
 const SL=[];const slab=(a,c,nx,nz,y0,y1,o0,o1,m)=>{const P4=(p,o,y)=>[p[0]+nx*o,y,p[1]+nz*o],L=Math.hypot(c[0]-a[0],c[1]-a[1]);q4(m,P4(a,o1,y0),P4(c,o1,y0),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y1),P4(c,o0,y1),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y0),P4(c,o0,y0),P4(c,o1,y0),P4(a,o1,y0),L/4,1);
  q4(m,P4(a,o0,y0),P4(a,o1,y0),P4(a,o1,y1),P4(a,o0,y1));q4(m,P4(c,o0,y0),P4(c,o1,y0),P4(c,o1,y1),P4(c,o0,y1))};
 const MBand=new THREE.MeshLambertMaterial({color:0x626c73,side:THREE.DoubleSide}),MSoff=new THREE.MeshLambertMaterial({color:0xe9ebec,side:THREE.DoubleSide});
 const nrmOut=(a,b2)=>{const L=Math.hypot(b2[0]-a[0],b2[1]-a[1]);let nx=(b2[1]-a[1])/L,nz=-(b2[0]-a[0])/L;const mx=(a[0]+b2[0])/2,mz=(a[1]+b2[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}return[nx,nz,L]};
 for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if(Math.hypot(a[0]-DC[0],a[1]-DC[1])<DR+.6&&Math.hypot(c[0]-DC[0],c[1]-DC[1])<DR+.6)continue;const[nx,nz,L]=nrmOut(a,c);
  const W=(y0,y1,m,du,dv,o=0)=>q4(m,[a[0]-nx*o,y0,a[1]-nz*o],[c[0]-nx*o,y0,c[1]-nz*o],[c[0]-nx*o,y1,c[1]-nz*o],[a[0]-nx*o,y1,a[1]-nz*o],L/du,(y1-y0)/dv,0,y0/dv);
  const street=nz<-.5||nx>.7,y1st=G1;
  if(CURT.some(q=>near(a,c,...q))){W(0,G1,MSH,9.6,G1);W(G1,HM-2.5,MCW,17.6,17.6);W(HM-2.5,HM,MP,16,8.8);slab(a,c,nx,nz,HM-2.7,HM-2.2,0,.6,MSoff);continue}
  else if(street){W(0,G1,MSH,9.6,G1);W(G1,HM,MP,16,8.8);if(L>6)slab(a,c,nx,nz,G1-.9,G1-.55,0,2.2,MSoff)}else W(0,HM,MP,16,8.8);
  if(L>4)for(let y=G1+8.8;y<HM-2;y+=8.8)slab(a,c,nx,nz,y,y+.5,0,.35,MBand);slab(a,c,nx,nz,HM-.6,HM+1.2,0,.25,MBand)}
 // wings: panel-clad blade leaning out towards the top, ribbon windows over white ledges, tenant boards above the shopfronts
 for(let i=0;i<P.length;i++){let a=P[i],c=P[(i+1)%P.length];const q=WING.findIndex(w=>near(a,c,...w));if(q<0)continue;const[nx,nz,L]=nrmOut(a,c);if(Math.hypot(a[0]-DC[0],a[1]-DC[1])>Math.hypot(c[0]-DC[0],c[1]-DC[1]))[a,c]=[c,a];
  const A=(t,o,y)=>[a[0]+(c[0]-a[0])*t/L+nx*o,y,a[1]+(c[1]-a[1])*t/L+nz*o],ry=Math.atan2(nx,nz),F=Math.min(8,L*.42),yb=11.5,yt=HM+5,ob=.5,ot=2.4;
  q4(MP,A(0,ob,yb),A(F,ob,yb),A(F,ot,yt-2),A(0,ot,yt),F/16,4.6);q4(MP,A(0,0,yb),A(F,0,yb),A(F,ob,yb),A(0,ob,yb));q4(MP,A(0,-.6,yt),A(F,-.6,yt-2),A(F,ot,yt-2),A(0,ot,yt));q4(MP,A(0,-.6,HM),A(F,-.6,HM),A(F,-.6,yt-2),A(0,-.6,yt));
  for(const[t,y1]of[[0,yt],[F,yt-2]])q4(MP,A(t,-.6,yb),A(t,ob,yb),A(t,ot,y1),A(t,-.6,y1),.12,4.6);
  for(let y=14;y<HM-6;y+=4.4){const t0=F+.6,t1=L-(y%3>1.4?.8:L*.18);q4(MG,A(t0,.12,y),A(t1,.12,y),A(t1,.12,y+1.9),A(t0,.12,y+1.9),(t1-t0)/4,.45);const s0=A(t0-.3,0,0),s1=A(t1+.3,0,0);slab([s0[0],s0[2]],[s1[0],s1[2]],nx,nz,y-.45,y-.05,0,.9,MSoff)}
  const BD=[['SPORT','#111111','#ffffff'],['FASHION','#c8102e','#ffffff'],['超市','#0f4c9c','#ffffff'],['BEAUTY','#f0e9e4','#3a2f2c'],['CAFE','#2f5d46','#ffffff'],['書店','#7a2e22','#ffffff']],n=Math.min(7,Math.floor((L-1)/2.9));for(let k=0;k<n;k++)for(let r=0;r<2;r++){const b=BD[(k*2+r*3+q)%6],p=A(.9+(k+.5)*(L-1.8)/n,.35,7.2+r*1.95);textPlane(b[0],(L-1.8)/n-.2,1.75,b[1],b[2],p[0],p[1],p[2],ry,.62)}
  {const p=A(F*.5,ot*.93+.12,yt-5.6);textPlane(q?'iFG':'iFG 遠雄廣場',F-1,q?2.6:1.5,'#8b1a1a','#ffffff',p[0],p[1],p[2],ry)}}
 // roof slab + parapet + plant rooms
 fillPoly(P,HM,'plain',C(0x9a9d9f));wallQuads(P,HM,HM+1.2,'plain',C(0xb7babc),L=>[0,0,1,1]);
 for(const[x0,x1,z0,z1,h]of[[140,170,205,235,5],[178,196,220,244,3.5],[130,150,240,250,2.5]]){box(x0,x1,HM,HM+h,z0,z1,C(0xa6a9ab),'plain')}
 // glass drum on the corner, taller than the box, with a ring cap
 {const YB1=12,HD=HM+7-YB1,g=new THREE.CylinderGeometry(DR,DR,HD,36,1,true);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*10);const m=new THREE.Mesh(g,MG);m.position.set(DC[0],YB1+HD/2,DC[1]);m.castShadow=true;S.add(m);
  for(let y=YB1+4.4;y<HM+2;y+=4.4){const r=new THREE.Mesh(new THREE.CylinderGeometry(DR+.14,DR+.14,.3,36,1,true),MSoff);r.position.set(DC[0],y,DC[1]);S.add(r)}
  // aluminium fins up the drum, running past the roof as an open crown
  {const fn=new THREE.InstancedMesh(new THREE.BoxGeometry(.1,HD+2.6,.45),new THREE.MeshLambertMaterial({color:0xaab1b4}),30),X=new THREE.Matrix4();for(let i=0;i<30;i++){const a=i/30*Math.PI*2;X.makeRotationY(a);X.setPosition(DC[0]+Math.sin(a)*(DR+.25),YB1+(HD+2.6)/2,DC[1]+Math.cos(a)*(DR+.25));fn.setMatrixAt(i,X)}fn.castShadow=true;S.add(fn);const ring=new THREE.Mesh(new THREE.CylinderGeometry(DR+.6,DR+.6,.5,36,1,true),MBand);ring.position.set(DC[0],HM+9.4,DC[1]);S.add(ring)}
  // round canopy, columns and the recessed glass lobby below
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(DR+1.7,DR+1.3,.9,40),MC);disc.position.set(DC[0],YB1-.45,DC[1]);disc.castShadow=true;S.add(disc);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.35,x=DC[0]+Math.sin(a)*(DR-.3),z=DC[1]+Math.cos(a)*(DR-.3),c2=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,YB1-.9,18),MC);c2.position.set(x,(YB1-.9)/2,z);c2.castShadow=true;S.add(c2);col(x-.6,x+.6,z-.6,z+.6,0,YB1)}
  {const bs=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,YB1-.9,30,1,true),MCW),u2=bs.geometry.attributes.uv;for(let i=0;i<u2.count;i++)u2.setXY(i,u2.getX(i)*1.25,u2.getY(i)*.62);bs.position.set(DC[0],(YB1-.9)/2,DC[1]);S.add(bs);col(DC[0]-3,DC[0]+3,DC[1]-3,DC[1]+3,0,YB1)}
  {const a=Math.PI*.75,k=DR+1.75,p=[DC[0]+Math.sin(a)*k,DC[1]+Math.cos(a)*k];textPlane('iFG 遠雄廣場 台中店',8.4,1,'#8b1a1a','#ffffff',p[0]+Math.sin(a)*.1,9.9,p[1]+Math.cos(a)*.1,a)}
  // walls behind the drum, where the footprint's rounded corner was
  for(const[a,c]of[[[198.3,166.7],[202.5,172]],[[205.3,174.1],[202.5,172]]])q4(MCW,[a[0],0,a[1]],[c[0],0,c[1]],[c[0],HM,c[1]],[a[0],HM,a[1]],.4,2.7);
  const top=new THREE.Mesh(new THREE.CircleGeometry(DR,36),MR);top.rotation.x=-Math.PI/2;top.position.set(DC[0],HM+6.6,DC[1]);S.add(top)}
 // tenants and services (generic, 2026 directory: cinema 4F, bowling 10F, batting 7F, skating 6F)
 const sb=(t,w,h,bg,fg,x,y,z,ry)=>{textPlane(t,w,h,bg,fg,x,y,z,ry);const nx2=Math.sin(ry),nz2=Math.cos(ry),f=new THREE.Mesh(new THREE.BoxGeometry(w+.35,h+.35,.3),MBand);f.position.set(x-nx2*.17,y,z-nz2*.17);f.rotation.y=ry;S.add(f)};
 sb('超市 MARKET  B1',10,1.6,'#0f4c9c','#ffffff',140,8.5,187.5,Math.PI);sb('FASHION',6,1.6,'#c8102e','#ffffff',128,8.5,187.5,Math.PI);
 sb('影城 CINEMA 4F',9,1.8,'#1b1b1b','#f2c230',211.75,22,200,Math.PI/2);sb('保齡球 BOWLING 10F・打擊場 7F',14,1.4,'#004a7c','#ffffff',211.75,26,226,Math.PI/2);
 {const rampT=ctex(128,128,(k)=>{const g=k.createLinearGradient(128,0,0,0);g.addColorStop(0,'#55595c');g.addColorStop(1,'#0c0d0e');k.fillStyle=g;k.fillRect(0,0,128,128);k.fillStyle='rgba(255,220,120,.5)';for(let x=10;x<120;x+=26)k.fillRect(x,8,10,4);k.fillStyle='rgba(255,255,255,.35)';k.fillRect(0,96,128,3)});
  const op=new THREE.Mesh(new THREE.PlaneGeometry(8,4.2),new THREE.MeshBasicMaterial({map:rampT}));op.position.set(211.65,2.1,240);op.rotation.y=Math.PI/2;S.add(op);
  const yb=ctex(64,16,(k)=>{for(let i=0;i<8;i++){k.fillStyle=i%2?'#1d1d1d':'#f2c230';k.fillRect(i*8,0,8,16)}}),YB2=new THREE.MeshLambertMaterial({map:yb});
  for(const[z0,z1,y0,y1]of[[235.6,236,0,4.6],[244,244.4,0,4.6],[235.6,244.4,4.2,4.6]]){const f=new THREE.Mesh(new THREE.BoxGeometry(.3,y1-y0,z1-z0),YB2);f.position.set(211.8,(y0+y1)/2,(z0+z1)/2);S.add(f)}
  const bm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,3.6),new THREE.MeshLambertMaterial({map:yb}));bm.position.set(213,1.05,241.6);S.add(bm);const bp=new THREE.Mesh(new THREE.BoxGeometry(.4,1.1,.4),MBand);bp.position.set(213,.55,243.6);S.add(bp);col(212.8,213.2,243.4,243.8,0,1.1);
  sb('P 停車場入口  B3–B6',6,1,'#0b4f9e','#ffffff',211.95,5.3,240,Math.PI/2)}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}
 // collision footprint like the generic buildings
 const bb=[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))],rec={poly:P,bb,H:HM};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}}}
