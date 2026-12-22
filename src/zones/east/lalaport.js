// ---------- 三井 LaLaport 台中 (2023, Buchan): 北館 (7F, ~40.6 m) green pixel facade after 湧泉公園, 南館 (4F + roof parking, ~31 m) orange pixel facade after 建國市場's brick,
// two-level skybridge over 樂業二路 (2F enclosed with the LED ceiling, 3F open walk). refs/lalaport_photos.png + ChatGPT survey (colours are the survey's suggested swatches).
{const BN=WORLD.buildings.find(b=>b.n==='北館'),BS=WORLD.buildings.find(b=>b.n==='南館');if(BN&&BS){
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy);
  return (hsh(i,j,s)*(1-u)+hsh(i+1,j,s)*u)*(1-w)+(hsh(i,j+1,s)*(1-u)+hsh(i+1,j+1,s)*u)*w},fbm=(x,y,s)=>vn(x,y,s)*.6+vn(x*2.1,y*2.1,s+9)*.3+vn(x*4.3,y*4.3,s+3)*.1;
 // pixel facade tile: 64 m wide × H m tall at 16 px/m; rule(c,r) → colour or null (base)
 const PX=16,pixT=(W,H,base,rule)=>{const t=ctex(W*PX,Math.round(H*PX),(k)=>{k.fillStyle=base;k.fillRect(0,0,W*PX,H*PX);for(let r=0;r<H;r++)for(let c=0;c<W;c++){const col=rule(c,r);if(!col)continue;k.fillStyle=col;k.fillRect(c*PX+1,(H-1-r)*PX+1,PX-2,PX-2)}
   k.fillStyle='rgba(0,0,0,.06)';for(let r=0;r<H;r++)k.fillRect(0,(H-1-r)*PX,W*PX,1);for(let c=0;c<W;c++)k.fillRect(c*PX,0,1,H*PX)});t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const HN=40.6,HS=31,G1N=6.5,G1S=6,GRN=['#8fd68f','#4fb86c','#21995a','#14784a','#b4e07c'],ORG=['#f3c08a','#f09a34','#d2641f','#93301f'];
 const nT=pixT(64,HN,'#dde0dc',(c,r)=>{if(r<G1N-.5)return null;if(r>=27){const rr=r-27;if(rr%5===1||rr%5===2)return (c%2?'#4b5151':'#5d6363');return hsh(c,r,4)>.93?GRN[(c+r)%5]:null}
   if((r===13||r===19)&&Math.floor(c/7)%2===0)return '#667e83';const n=fbm(c/10,r/6,1)+(1-(r-6)/21)*.22;const v=hsh(c,r,2);if(n<.4)return v<.4?'#cdeccb':v<.75?'#a5dca0':v<.9?GRN[4]:null;return GRN[v>.93?4:Math.max(0,Math.min(3,Math.floor(v*1.9+(n-.4)*6)))]});
 const sT=pixT(64,HS,'#e9e5de',(c,r)=>{if(r<G1S-.5)return null;if(r>=24){const rr=r-24;return rr%3===1?(c%2?'#5d6363':'#4b5151'):null}
   if(fbm(c/5,r/3,7)>.72&&r>9)return '#5a5f63';const n=fbm(c/12,r/5,5)+(1-(r-6)/18)*.72;if(n<.6)return hsh(c,r,9)>.9?ORG[0]:null;const lvl=Math.min(3,Math.max(0,Math.floor((n-.62)*6+hsh(c,r,8)*1.4)));return ORG[lvl]});
 const shopT=ctex(512,208,(k)=>{k.fillStyle='#555b5b';k.fillRect(0,0,512,208);for(let b=0;b<4;b++){const x0=b*128;k.fillStyle=['#efe9dc','#e8eef0','#f4eadf','#e9e6dc'][b];k.fillRect(x0+5,40,118,150);k.fillStyle='rgba(255,226,170,.45)';k.fillRect(x0+5,40,118,150);
   k.fillStyle=['#b9c7a8','#d9bfa0','#aebccb','#cdb0b2'][b];for(let i=0;i<4;i++)k.fillRect(x0+14+i*26,120+(i%2)*14,18,40);k.fillStyle='#ffffff';k.fillRect(x0+18,60,92,8);k.fillStyle='#667e83';k.fillRect(x0+5,6,118,28);k.fillStyle='rgba(255,255,255,.25)';k.beginPath();k.moveTo(x0+5,40);k.lineTo(x0+46,40);k.lineTo(x0+5,120);k.fill();k.fillStyle='#555b5b';k.fillRect(x0+62,40,4,150)}});
 const MN=new THREE.MeshLambertMaterial({map:nT,side:THREE.DoubleSide}),MSo=new THREE.MeshLambertMaterial({map:sT,side:THREE.DoubleSide}),MSH=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MW=new THREE.MeshLambertMaterial({color:0xf1f2f0,side:THREE.DoubleSide}),MG=new THREE.MeshLambertMaterial({color:0x555b5b,side:THREE.DoubleSide});TXTM.push(MSH);
 const Bf={},q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]});o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 const ctr=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
 const edgesOf=P=>{const[cx,cz]=ctr(P),E=[];let acc=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;let nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}E.push({a,c,L,nx,nz,u0:acc});acc+=L}return E};
 const mass=(P,H,G1,M)=>{const E=edgesOf(P);for(const e of E){const{a,c,L,u0}=e;q4(MSH,[a[0],0,a[1]],[c[0],0,c[1]],[c[0],G1,c[1]],[a[0],G1,a[1]],L/9.6,1);q4(M,[a[0],G1,a[1]],[c[0],G1,c[1]],[c[0],H,c[1]],[a[0],H,a[1]],L/64,(H-G1)/H,u0/64,G1/H);
   const o=.5;q4(MW,[a[0],H,a[1]],[c[0],H,c[1]],[c[0]+e.nx*.3,H+1.2,c[1]+e.nz*.3],[a[0]+e.nx*.3,H+1.2,a[1]+e.nz*.3]);q4(MG,[a[0]+e.nx*o,G1-.1,a[1]+e.nz*o],[c[0]+e.nx*o,G1-.1,c[1]+e.nz*o],[c[0],G1-.1,c[1]],[a[0],G1-.1,a[1]])}
  fillPoly(P,H,'plain',C(0x8d8f8c));const bb=[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))],rec={poly:P,bb,H};BLD.push(rec);
  for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}
  // roof parking: stall lines, ramp housings, lift cores
  const[cx,cz]=ctr(P);for(let i=-6;i<=6;i++)box(cx-30,cx+30,H+.02,H+.05,cz+i*5.5,cz+i*5.5+.15,WHITE,'plain');box(cx-8,cx+8,H,H+4,cz-4,cz+4,C(0xcfd2cf),'plain');box(cx+22,cx+28,H,H+5.5,cz+8,cz+14,C(0xcfd2cf),'plain');return E};
 const EN=mass(BN.p,HN,G1N,MN),ES=mass(BS.p,HS,G1S,MSo);
 // 南館 roof screen: rust-red vertical fins along the parapet (as in the photo)
 {const fin=new THREE.BoxGeometry(.12,2.8,.5),fm=new THREE.MeshLambertMaterial({color:0x9c4a2e}),pts=[];for(const e of ES){const n=Math.floor(e.L/1.4);for(let i=0;i<n;i++){const t=(i+.5)/n;pts.push([e.a[0]+(e.c[0]-e.a[0])*t+e.nx*.2,e.a[1]+(e.c[1]-e.a[1])*t+e.nz*.2,Math.atan2(e.c[0]-e.a[0],e.c[1]-e.a[1])])}}
  const im=new THREE.InstancedMesh(fin,fm,pts.length),M4=new THREE.Matrix4(),Qq=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);pts.forEach(([x,z,r],i)=>{M4.compose(new THREE.Vector3(x,HS+2.6,z),Qq.setFromAxisAngle(Y,r),new THREE.Vector3(1,1,1));im.setMatrixAt(i,M4)});S.add(im);
  for(const e of ES)q4(fm,[e.a[0]+e.nx*.2,HS+4,e.a[1]+e.nz*.2],[e.c[0]+e.nx*.2,HS+4,e.c[1]+e.nz*.2],[e.c[0]+e.nx*.2,HS+4.25,e.c[1]+e.nz*.2],[e.a[0]+e.nx*.2,HS+4.25,e.a[1]+e.nz*.2])}
 // logo: blue "l·l·" mark with LaLaport wordmark
 const logo=(x,y,z,ry,s=1)=>{const c=document.createElement('canvas');c.width=512;c.height=384;const k=c.getContext('2d');k.fillStyle='#1d5fb4';k.fillRect(150,40,42,190);k.fillRect(300,40,42,190);k.beginPath();k.arc(236,206,24,0,6.3);k.arc(386,206,24,0,6.3);k.fill();
  k.font='bold 92px sans-serif';k.textAlign='center';k.fillText('LaLaport',256,340);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,emissiveMap:t});TXTM.push(m);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(8*s,6*s),m);p.position.set(x,y,z);p.rotation.y=ry;S.add(p)};
 const onEdge=(E,x,z)=>{let best=null,bd=1e9;for(const e of E){const ex=e.c[0]-e.a[0],ez=e.c[1]-e.a[1],t=Math.max(0,Math.min(1,((x-e.a[0])*ex+(z-e.a[1])*ez)/(e.L*e.L))),px=e.a[0]+ex*t,pz=e.a[1]+ez*t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best={x:px,z:pz,nx:e.nx,nz:e.nz,tx:ex/e.L,tz:ez/e.L}}}return best};
 // entrance portals: protruding frame, glass doors, soffit lights, sign
 const portal=(E,x,z,w,h,txt)=>{const p=onEdge(E,x,z),ry=Math.atan2(p.nx,p.nz),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=ry;S.add(g);const bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=true;g.add(o)};
  bx(-w/2-.8,-w/2,0,h+1,0,3,MW);bx(w/2,w/2+.8,0,h+1,0,3,MW);bx(-w/2-.8,w/2+.8,h,h+1.4,0,3,MW);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:0x7896a3,roughness:.1,metalness:.3,transparent:true,opacity:.55}));gl.position.set(0,h/2,.3);g.add(gl);
  for(let i=-1;i<=1;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(.06,h),MG);d.position.set(i*w/4,h/2,.32);g.add(d)}const dl=new THREE.MeshBasicMaterial({color:0xfff4d8});for(let x2=-w/2+1;x2<w/2;x2+=2){const l=new THREE.Mesh(new THREE.CircleGeometry(.18,10),dl);l.rotation.x=Math.PI/2;l.position.set(x2,h-.02,1.8);g.add(l)}
  const soff=new THREE.Mesh(new THREE.PlaneGeometry(w,3),new THREE.MeshLambertMaterial({color:0xa68763,side:THREE.DoubleSide}));soff.rotation.x=Math.PI/2;soff.position.set(0,h-.01,1.5);g.add(soff);
  if(txt){const sx=p.x+p.nx*3.05,sz=p.z+p.nz*3.05;textPlane(txt,Math.min(w,txt.length*.9),1,'#f1f2f0','#1d5fb4',sx,h+.7,sz,ry)}
  for(const s of[-1,1]){const cx=p.x+p.tx*s*(w/2+.4)+p.nx*1.5,cz=p.z+p.tz*s*(w/2+.4)+p.nz*1.5;col(cx-.5,cx+.5,cz-.5,cz+.5,0,h)}return p};
 // 北館: 進德路 entrance (station side), north entrance toward 湧泉公園; 南館: tall 進德路 portal with the logo above, plaza in front
 {const a=portal(EN,640,430,12,7,'LaLaport  北館 NORTH');logo(a.x+a.nx*.3,30,a.z+a.nz*.3,Math.atan2(a.nx,a.nz),1.3);const b=portal(EN,560,346,10,6.5,'北館 入口');
  const c=portal(ES,592,560,10,12,'LaLaport  南館 SOUTH');logo(c.x+c.nx*.3,21,c.z+c.nz*.3,Math.atan2(c.nx,c.nz),1.4);const d=onEdge(ES,520,512);logo(d.x+d.nx*.3,24,d.z+d.nz*.3,Math.atan2(d.nx,d.nz),1.2);
  // tenant boards on the 南館 street face (generic names)
  const t=onEdge(ES,586,600),ry=Math.atan2(t.nx,t.nz);[['超市 MARKET','#c8102e'],['家居 HOME','#0b6e4f'],['書店 BOOKS','#1d1d1d']].forEach(([s2,bg],i)=>textPlane(s2,5,1.1,bg,'#ffffff',t.x+t.nx*.3,17-i*1.8,t.z+t.nz*.3,ry))}
 // 北館 white canopy along 樂業二路 at the 2F line, on slim columns
 {const P0=[497.7,467.7],P1=[553.1,490.9],L=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),tx=(P1[0]-P0[0])/L,tz=(P1[1]-P0[1])/L,nx=tz,nz=-tx,sg=((P0[0]+P1[0])/2+nx-ctr(BN.p)[0])**2+((P0[1]+P1[1])/2+nz-ctr(BN.p)[1])**2<((P0[0]+P1[0])/2-ctr(BN.p)[0])**2+((P0[1]+P1[1])/2-ctr(BN.p)[1])**2?-1:1,ox=nx*sg,oz=nz*sg;
  const A=(t,o,y)=>[P0[0]+tx*t+ox*o,y,P0[1]+tz*t+oz*o];q4(MW,A(0,0,G1N+.6),A(L,0,G1N+.6),A(L,5,G1N+.6),A(0,5,G1N+.6));q4(MW,A(0,0,G1N+1.4),A(L,0,G1N+1.4),A(L,5.6,G1N+1.4),A(0,5.6,G1N+1.4));q4(MW,A(0,5,G1N+.6),A(L,5,G1N+.6),A(L,5.6,G1N+1.4),A(0,5.6,G1N+1.4));
  for(let t=4;t<L;t+=9){const p=A(t,4.4,0),m=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,G1N+.6,10),MW);m.position.set(p[0],(G1N+.6)/2,p[2]);S.add(m);col(p[0]-.3,p[0]+.3,p[2]-.3,p[2]+.3,0,G1N)}}
 // skybridge over 樂業二路: 2F enclosed (glass band, pixel panels green→orange, lit LED ceiling seen through the glass), 3F open walk with glass railings
 {const N0=[560.1,491.2],S0=[546.2,525.7],L=Math.hypot(S0[0]-N0[0],S0[1]-N0[1]),tx=(S0[0]-N0[0])/L,tz=(S0[1]-N0[1])/L,nx=-tz,nz=tx,W=3.2,A=(t,o,y)=>[N0[0]+tx*t+nx*o,y,N0[1]+tz*t+nz*o];
  const bT=ctex(1024,64,(k)=>{for(let c=0;c<64;c++)for(let r=0;r<4;r++){const f=c/63,pal=f<.5?GRN:ORG,base=hsh(c,r,11);k.fillStyle=base<.35?'#d8dad8':pal[Math.floor(hsh(c,r,12)*pal.length)];k.fillRect(c*16+1,r*16+1,14,14)}}),bM=new THREE.MeshLambertMaterial({map:bT,side:THREE.DoubleSide});
  const glM=new THREE.MeshStandardMaterial({color:0x7896a3,roughness:.1,metalness:.3,transparent:true,opacity:.5,side:THREE.DoubleSide});
  for(const s of[-1,1]){q4(bM,A(0,s*W,6),A(L,s*W,6),A(L,s*W,7.6),A(0,s*W,7.6));q4(glM,A(0,s*W,7.6),A(L,s*W,7.6),A(L,s*W,10),A(0,s*W,10));q4(MW,A(0,s*W,10),A(L,s*W,10),A(L,s*W,11),A(0,s*W,11));q4(glM,A(0,s*W,11),A(L,s*W,11),A(L,s*W,12.1),A(0,s*W,12.1))}
  q4(MW,A(0,-W,6),A(L,-W,6),A(L,W,6),A(0,W,6));q4(new THREE.MeshLambertMaterial({color:0xb8b9b6,side:THREE.DoubleSide}),A(0,-W,11),A(L,-W,11),A(L,W,11),A(0,W,11));q4(MW,A(0,-W,7.4),A(L,-W,7.4),A(L,W,7.4),A(0,W,7.4));
  const led=ctex(512,64,(k)=>{const g2=k.createLinearGradient(0,0,512,0);g2.addColorStop(0,'#9fd3ff');g2.addColorStop(.5,'#ffd6e8');g2.addColorStop(1,'#bfe9c8');k.fillStyle=g2;k.fillRect(0,0,512,64);k.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<40;i++){k.beginPath();k.arc(hsh(i,1,3)*512,hsh(i,2,3)*64,3+hsh(i,3,3)*4,0,6.3);k.fill()}});
  q4(new THREE.MeshBasicMaterial({map:led,side:THREE.DoubleSide}),A(0,-W+.2,9.9),A(L,-W+.2,9.9),A(L,W-.2,9.9),A(0,W-.2,9.9));
  for(const t of[L*.3,L*.7])for(const s of[-1,1]){const p=A(t,s*(W-.6),0),m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,6,12),new THREE.MeshLambertMaterial({color:0x979d9f}));m.position.set(p[0],3,p[2]);m.castShadow=true;S.add(m);col(p[0]-.5,p[0]+.5,p[2]-.5,p[2]+.5,0,6)}}
 // plazas: warm patterned tiles in front of the 南館 portal, light grey forecourt at the 北館 進德路 entrance
 {const tT=ctex(256,256,(k)=>{const cs=['#e9d6c2','#d7b59a','#c98f6e','#e4cbb8','#b8b6ae','#f0e6da'];for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=32){k.fillStyle=cs[Math.floor(hsh(x,y,21)*cs.length)];k.fillRect(x+1,y+1,30,14)}});tT.repeat.set(1/8,1/8);
  const pm=new THREE.MeshLambertMaterial({map:tT});for(const P of[[[586,548],[606,552],[598,600],[580,596]],[[628,412],[648,420],[640,446],[620,440]]]){const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const g2=new THREE.ShapeGeometry(sh);g2.rotateX(-Math.PI/2);const m=new THREE.Mesh(g2,pm);m.position.y=.12;m.receiveShadow=true;S.add(m)}
  for(const[x,z]of[[590,584],[600,562],[630,418],[636,438],[586,596]])TREES.push([x,z,.8])}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}}}
// 帝國製糖廠台中營業所 (1935) + 湧泉公園
