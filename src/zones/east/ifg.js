// ---------- 東區 East District: 帝國製糖廠・湧泉公園・LaLaport・iFG遠雄(原新時代)・樂成宮 ----------
// ---------- iFG 遠雄廣場台中店 (原 大魯閣新時代 TAROKO MALL, 復興路四段186號): 11 floors (~48 m), light-grey panel box, glass drum on the 復興路/大智路 corner,
// curved glass bulge over a recessed, column-lined entrance on 復興路 (refs/ifg_gpt_street.png + ChatGPT web survey). Same building: only the signage changed in 2026.
{const b=WORLD.buildings.find(b=>b.n==='大魯閣新時代');if(b){const P=b.p,HM=48,G1=6,EN=12;
 const panT=ctex(256,256,(k)=>{k.fillStyle='#c8cbcc';k.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const v=Math.abs(Math.sin(x*3.1+y*7.7)*43758)%1;k.fillStyle=`rgb(${196+v*14|0},${199+v*14|0},${200+v*14|0})`;k.fillRect(x+2,y+2,60,28)}k.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<256;y+=32)k.fillRect(0,y+30,256,2);
   k.fillStyle='#626c73';k.fillRect(0,118,256,14);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(0,0,256,40)});
 const glsT=ctex(256,256,(k)=>{const g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fb3c6');g.addColorStop(.5,'#4d8298');g.addColorStop(1,'#2f5e72');k.fillStyle=g;k.fillRect(0,0,256,256);
   k.fillStyle='rgba(255,255,255,.12)';k.beginPath();k.moveTo(0,40);k.lineTo(256,0);k.lineTo(256,30);k.lineTo(0,90);k.fill();k.fillStyle='#a5afb5';for(let x=0;x<256;x+=32)k.fillRect(x,0,3,256);for(let y=0;y<256;y+=64)k.fillRect(0,y,256,5)});
 // storefront bay (2.4 m × 6 m): aluminium mullions, transom, lit displays, kick plate
 const shopT=ctex(512,320,(k)=>{k.fillStyle='#a5afb5';k.fillRect(0,0,512,320);for(let b=0;b<4;b++){const x0=b*128;const g=k.createLinearGradient(0,8,0,64);g.addColorStop(0,'#58707c');g.addColorStop(1,'#33434b');k.fillStyle=g;k.fillRect(x0+6,8,116,56);
   const bg=['#efe6d6','#e9eef0','#f3e9e1','#e6e3da'][b];k.fillStyle=bg;k.fillRect(x0+6,72,116,220);k.fillStyle='rgba(255,230,180,.35)';k.fillRect(x0+6,72,116,220);
   if(b===0){for(const mx of[30,64,98]){k.fillStyle='#d8d2c8';k.beginPath();k.arc(x0+mx,120,9,0,6.3);k.fill();k.fillStyle=['#6d7f96','#b89a7a','#3d3d3d'][mx%3];k.fillRect(x0+mx-12,132,24,70);k.fillStyle='#555';k.fillRect(x0+mx-2,202,4,60)}}
   if(b===1){k.fillStyle='#bfc6ca';for(let y=110;y<280;y+=36)k.fillRect(x0+14,y,100,4);for(let y=110;y<280;y+=36)for(let x=18;x<110;x+=16){k.fillStyle=['#c9b38f','#9fb3c2','#d6a6a0','#8fa889'][(x+y)%4];k.fillRect(x0+x,y-22,11,22)}}
   if(b===2){k.fillStyle='#7d6a5a';k.fillRect(x0+20,180,88,8);k.fillStyle='#d9c4a7';k.fillRect(x0+26,130,76,50);k.fillStyle='#4a5b6b';k.font='bold 22px sans-serif';k.fillText('SALE',x0+36,164)}
   if(b===3){k.fillStyle='#c8b08a';k.fillRect(x0+18,200,92,60);k.fillStyle='#f6f2ea';for(let x=24;x<104;x+=20){k.beginPath();k.arc(x0+x,190,8,0,6.3);k.fill()}}
   k.fillStyle='rgba(255,255,255,.22)';k.beginPath();k.moveTo(x0+6,72);k.lineTo(x0+50,72);k.lineTo(x0+6,170);k.fill();k.fillStyle='#a5afb5';k.fillRect(x0,64,128,8);k.fillRect(x0+62,72,4,220);k.fillRect(x0,0,6,320);k.fillStyle='#5d666c';k.fillRect(x0,292,128,28)}});
 const MP=new THREE.MeshLambertMaterial({map:panT,side:THREE.DoubleSide}),MG=new THREE.MeshLambertMaterial({map:glsT,side:THREE.DoubleSide}),MSH=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MC=new THREE.MeshLambertMaterial({color:0xe4e5e4}),MR=new THREE.MeshLambertMaterial({color:0x9a9d9f,side:THREE.DoubleSide});TXTM.push(MG,MSH);
 const Bf={},buf=m=>Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]}),q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=buf(m);o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 // the corner drum replaces the rounded corner of the footprint; the 復興路 front is the two edges between x 159 and 189
 const DC=[203.4,169.4],DR=5.8,FR=[[159.3,161.7],[171.2,161.6],[188.7,166.6]],isFront=(a,b2)=>FR.some((p,i)=>i&&Math.hypot(p[0]-b2[0],p[1]-b2[1])<.5&&Math.hypot(FR[i-1][0]-a[0],FR[i-1][1]-a[1])<.5);
 const SL=[];const slab=(a,c,nx,nz,y0,y1,o0,o1,m)=>{const P4=(p,o,y)=>[p[0]+nx*o,y,p[1]+nz*o],L=Math.hypot(c[0]-a[0],c[1]-a[1]);q4(m,P4(a,o1,y0),P4(c,o1,y0),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y1),P4(c,o0,y1),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y0),P4(c,o0,y0),P4(c,o1,y0),P4(a,o1,y0),L/4,1);
  q4(m,P4(a,o0,y0),P4(a,o1,y0),P4(a,o1,y1),P4(a,o0,y1));q4(m,P4(c,o0,y0),P4(c,o1,y0),P4(c,o1,y1),P4(c,o0,y1))};
 const MBand=new THREE.MeshLambertMaterial({color:0x626c73,side:THREE.DoubleSide}),MSoff=new THREE.MeshLambertMaterial({color:0xe9ebec,side:THREE.DoubleSide});
 const nrmOut=(a,b2)=>{const L=Math.hypot(b2[0]-a[0],b2[1]-a[1]);let nx=(b2[1]-a[1])/L,nz=-(b2[0]-a[0])/L;const mx=(a[0]+b2[0])/2,mz=(a[1]+b2[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}return[nx,nz,L]};
 for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if(Math.hypot(a[0]-DC[0],a[1]-DC[1])<DR+.6&&Math.hypot(c[0]-DC[0],c[1]-DC[1])<DR+.6)continue;const[nx,nz,L]=nrmOut(a,c);
  const W=(y0,y1,m,du,dv,o=0)=>q4(m,[a[0]-nx*o,y0,a[1]-nz*o],[c[0]-nx*o,y0,c[1]-nz*o],[c[0]-nx*o,y1,c[1]-nz*o],[a[0]-nx*o,y1,a[1]-nz*o],L/du,(y1-y0)/dv,0,y0/dv);
  const street=nz<-.5||nx>.7,y1st=G1;
  if(isFront(a,c)){W(0,G1,MSH,9.6,G1,4);W(G1,EN,MG,4,4.4,4);q4(MSoff,[a[0],EN,a[1]],[c[0],EN,c[1]],[c[0]-nx*4,EN,c[1]-nz*4],[a[0]-nx*4,EN,a[1]-nz*4],1,1);slab(a,c,nx,nz,G1-.25,G1+.15,-4,-3.6,MBand);W(EN,HM,MP,16,8.8)}
  else if(street){W(0,G1,MSH,9.6,G1);W(G1,HM,MP,16,8.8);const mz=(a[1]+c[1])/2,mxx=(a[0]+c[0])/2;if(L>6&&!(mz<172&&mxx>150&&mxx<200))slab(a,c,nx,nz,G1-.9,G1-.55,0,2.2,MSoff)}else W(0,HM,MP,16,8.8);
  if(L>4)for(let y=G1+8.8;y<HM-2;y+=8.8)slab(a,c,nx,nz,y,y+.5,0,.35,MBand);slab(a,c,nx,nz,HM-.6,HM+1.2,0,.25,MBand)}
 // roof slab + parapet + plant rooms
 fillPoly(P,HM,'plain',C(0x9a9d9f));wallQuads(P,HM,HM+1.2,'plain',C(0xb7babc),L=>[0,0,1,1]);
 for(const[x0,x1,z0,z1,h]of[[140,170,205,235,5],[178,196,220,244,3.5],[130,150,240,250,2.5]]){box(x0,x1,HM,HM+h,z0,z1,C(0xa6a9ab),'plain')}
 // glass drum on the corner, taller than the box, with a ring cap
 {const g=new THREE.CylinderGeometry(DR,DR,HM+7,36,1,true);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*12);const m=new THREE.Mesh(g,MG);m.position.set(DC[0],(HM+7)/2,DC[1]);m.castShadow=true;S.add(m);
  for(let y=G1;y<HM+6;y+=4.4){const r=new THREE.Mesh(new THREE.CylinderGeometry(DR+.18,DR+.18,.22,36,1,true),MBand);r.position.set(DC[0],y,DC[1]);S.add(r)}
  {const bs=new THREE.Mesh(new THREE.CylinderGeometry(DR+.25,DR+.25,G1,36,1,true),MSH);const uv2=bs.geometry.attributes.uv;for(let i=0;i<uv2.count;i++)uv2.setX(i,uv2.getX(i)*4);bs.position.set(DC[0],G1/2,DC[1]);S.add(bs)}
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(DR+.3,DR+.3,1.2,36),MC);cap.position.set(DC[0],HM+7.6,DC[1]);S.add(cap);const top=new THREE.Mesh(new THREE.CircleGeometry(DR,36),MR);top.rotation.x=-Math.PI/2;top.position.set(DC[0],HM+7,DC[1]);S.add(top);col(DC[0]-DR,DC[0]+DR,DC[1]-DR,DC[1]+DR,0,HM)}
 // curved glass bulge above the entrance (floors 3–7) with a white soffit and roof, big white columns below
 {const pts=[];let tot=0;const seg=[];for(let i=1;i<FR.length;i++){const L=Math.hypot(FR[i][0]-FR[i-1][0],FR[i][1]-FR[i-1][1]);seg.push([FR[i-1],FR[i],tot,L]);tot+=L}
  const at=s=>{for(const[a,c,t0,L]of seg)if(s<=t0+L+1e-6){const u=(s-t0)/L,[nx,nz]=nrmOut(a,c);return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,nx,nz]}};
  const N=24,B=3,Y0=EN+.6,Y1=34;for(let i=0;i<=N;i++){const s=tot*i/N,[x,z,nx,nz]=at(Math.min(s,tot-1e-3)),bo=B*Math.sin(Math.PI*i/N)+.3;pts.push([x+nx*bo,z+nz*bo,x,z])}
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],du=Math.hypot(c[0]-a[0],c[1]-a[1])/4;q4(MG,[a[0],Y0,a[1]],[c[0],Y0,c[1]],[c[0],Y1,c[1]],[a[0],Y1,a[1]],du,(Y1-Y0)/4.4,(i-1)*du);
   for(const y of[Y0,Y1])q4(MC,[a[2],y,a[3]],[c[2],y,c[3]],[c[0],y,c[1]],[a[0],y,a[1]],1,1);
   const ox=(p,k)=>{const dx=p[0]-p[2],dz=p[1]-p[3],l=Math.hypot(dx,dz)||1;return[p[0]+dx/l*k,p[1]+dz/l*k]};for(let y=Y0+4.4;y<Y1-1;y+=4.4){const a2=ox(a,.45),c2=ox(c,.45);q4(MBand,[a[0],y,a[1]],[c[0],y,c[1]],[c2[0],y,c2[1]],[a2[0],y,a2[1]]);q4(MBand,[a2[0],y,a2[1]],[c2[0],y,c2[1]],[c2[0],y-.18,c2[1]],[a2[0],y-.18,a2[1]])}}
  for(let s=3;s<tot-1;s+=5.6){const[x,z,nx,nz]=at(s),m=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,EN,16),MC);m.position.set(x+nx*.2,EN/2,z+nz*.2);m.castShadow=true;S.add(m);for(const[yy,h,r]of[[.25,.5,.95],[EN-.35,.7,.9]]){const k2=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),MC);k2.position.set(x+nx*.2,yy,z+nz*.2);S.add(k2)}
   {const dl=new THREE.Mesh(new THREE.CircleGeometry(.3,12),new THREE.MeshBasicMaterial({color:0xfff4d8}));dl.rotation.x=Math.PI/2;dl.position.set(x-nx*2,EN-.03,z-nz*2);S.add(dl)}
   if(Math.round(s/5.6)%2===0){const rd=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,2.6,20,1,true),new THREE.MeshStandardMaterial({color:0x9fc1cf,transparent:true,opacity:.45,roughness:.1,metalness:.3,side:THREE.DoubleSide}));rd.position.set(x-nx*3.3,1.3,z-nz*3.3);S.add(rd);const rt=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.25,20),MBand);rt.position.set(x-nx*3.3,2.72,z-nz*3.3);S.add(rt)}col(x-.7,x+.7,z-.7,z+.7,0,EN)}
  const[mx,mz,nx,nz]=at(tot*.5);textPlane('iFG 遠雄廣場  台中店',16,1.9,'#8b1a1a','#ffffff',mx+nx*(B+.45),Y0+1.3,mz+nz*(B+.45),Math.atan2(nx,nz));
  const[sx,sz,snx,snz]=at(tot*.82);textPlane('iFG',6,2.6,'#8b1a1a','#ffffff',sx+snx*.6,42,sz+snz*.6,Math.atan2(snx,snz))}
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
