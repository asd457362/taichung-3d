beginXF(fitXF(WORLD.landmarks['帝國製糖廠臺中營業所'],[60,226],52,19,false));
// refined (refs/sugar_photos.png + ChatGPT survey): one storey on a beige stone plinth, khaki-olive glazed tile walls (#A69D76), tall paired timber windows between
// continuous sill and lintel bands, deep beige cornice, big hipped cement-tile roof with four green ridge ventilators; Art-Deco porte-cochère with stepped attic and TSC medallion
{const X0=34,X1=86,Z0=222,Z1=240,PL=1.0,WH=5.7,D=.4,rep=(t,r)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);return t};
 const tileT=rep(ctex(256,256,(k)=>{k.fillStyle='#c1b99f';k.fillRect(0,0,256,256);const cs=['#a69d76','#b8a57a','#a7ab8c','#9c9470','#ada382'];for(let y=0,r=0;y<256;y+=8,r++)for(let x=(r%2)*8-16;x<256;x+=16){k.fillStyle=cs[Math.floor(Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1*5)];k.fillRect(x+.5,y+.5,15,7)}}),1/1.6);
 const roofT=rep(ctex(128,128,(k)=>{k.fillStyle='#7a7872';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=12){k.fillStyle='#55534e';k.fillRect(0,y,128,2);for(let x=(y/12%2)*8;x<128;x+=16){k.fillStyle='#6a6862';k.fillRect(x,y+2,2,10)}}}),1/2.4);
 const winT=ctex(64,160,(k)=>{k.fillStyle='#6b3f2a';k.fillRect(0,0,64,160);k.fillStyle='#3d4448';for(let r=0;r<4;r++)for(let c=0;c<2;c++)k.fillRect(6+c*28,6+r*38,24,33);k.fillStyle='rgba(255,255,255,.15)';k.fillRect(6,6,24,33)});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#584a39';k.fillRect(0,0,128,128);k.fillStyle='#6c7a80';for(let c=0;c<4;c++)for(let r=0;r<3;r++)k.fillRect(8+c*30,10+r*38,24,32)});
 const MT=new THREE.MeshLambertMaterial({map:tileT}),MRf=new THREE.MeshLambertMaterial({map:roofT,side:THREE.DoubleSide}),MW=new THREE.MeshLambertMaterial({map:winT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),ST=new THREE.MeshLambertMaterial({color:0xbda67e}),ST2=new THREE.MeshLambertMaterial({color:0xb1935f}),TL=new THREE.MeshLambertMaterial({color:0xa69d76});
 const G=new THREE.Group(),bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const facade=(len,h,holes,pos,ry)=>{const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(len,0),new THREE.Vector2(len,h),new THREE.Vector2(0,h)]);for(const o of holes){const p=new THREE.Path();p.moveTo(o.c-o.w/2,o.y);p.lineTo(o.c+o.w/2,o.y);p.lineTo(o.c+o.w/2,o.y+o.h);p.lineTo(o.c-o.w/2,o.y+o.h);p.lineTo(o.c-o.w/2,o.y);sh.holes.push(p)}
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),MT);m.position.set(...pos);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;G.add(m);
  for(const o of holes){const f=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.h),o.m||MW);f.position.set(o.c,o.y+o.h/2,D*.65);m.add(f)}return m};
 // windows in pairs; sills at 1.9 m, heads at 4.6 m (above the 1.0 m plinth → wall-local y 0.9..3.6)
 const pairs=(len,skip)=>{const o=[];for(let c=2.4;c<len-1.5;c+=3.6){if(skip&&skip(c))continue;o.push({c:c-.58,y:.9,w:.92,h:2.7},{c:c+.58,y:.9,w:.92,h:2.7})}return o};
 const FW=X1-X0,FD=Z1-Z0;
 facade(FW,WH-PL,[...pairs(FW,c=>c>16&&c<36),{c:26,y:0,w:3.6,h:3.4,m:MD}],[X0,PL,Z0],0);facade(FW,WH-PL,pairs(FW),[X1,PL,Z1],Math.PI);
 facade(FD,WH-PL,pairs(FD),[X0,PL,Z1],Math.PI/2);facade(FD,WH-PL,pairs(FD),[X1,PL,Z0],-Math.PI/2);
 // plinth, sill band, lintel band, cornice (two steps), all wrapping the four sides
 const ring=(y0,y1,p,m)=>{bx(X0-p,X1+p,y0,y1,Z0-p,Z0+.05,m);bx(X0-p,X1+p,y0,y1,Z1-.05,Z1+p,m);bx(X0-p,X0+.05,y0,y1,Z0-p,Z1+p,m);bx(X1-.05,X1+p,y0,y1,Z0-p,Z1+p,m)};
 ring(0,PL,.18,ST);ring(PL+.82,PL+.95,.12,ST2);ring(PL+3.6,PL+3.9,.14,ST2);ring(WH,WH+.35,.35,ST2);ring(WH+.35,WH+.6,.6,ST);bx(X0+.3,X1-.3,0,WH,Z0+.3,Z1-.3,new THREE.MeshLambertMaterial({color:0x5b5246}));
 // hipped roof with a 1.1 m eave, tile texture, ridge capping and four green ventilators
 {const y0=WH+.6,o=1.1,a=[X0-o,y0,Z0-o],b=[X1+o,y0,Z0-o],c=[X1+o,y0,Z1+o],d=[X0-o,y0,Z1+o],zc=(Z0+Z1)/2,hz=(Z1-Z0)/2+o,yr=y0+hz*.52,r0=[X0-o+hz,yr,zc],r1=[X1+o-hz,yr,zc];
  const pos=[],uv=[],T=(p,q,r,U,V)=>{pos.push(...p,...q,...r);uv.push(0,0,U,0,U/2,V)},Q=(p,q,r,s,U,V)=>{pos.push(...p,...q,...r,...p,...r,...s);uv.push(0,0,U,0,U,V,0,0,U,V,0,V)};
  const sl=Math.hypot(hz,yr-y0);Q(a,b,r1,r0,FW+2*o,sl);Q(c,d,r0,r1,FW+2*o,sl);T(b,c,r1,FD+2*o,sl);T(d,a,r0,FD+2*o,sl);
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.computeVertexNormals();const rm=new THREE.Mesh(gg,MRf);rm.castShadow=rm.receiveShadow=true;G.add(rm);
  const cap=new THREE.MeshLambertMaterial({color:0x3f3c37});bx(r0[0],r1[0],yr-.05,yr+.25,zc-.22,zc+.22,cap);for(const[p,q]of[[a,r0],[b,r1],[c,r1],[d,r0]]){const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),1,.14,5),cap);G.add(t)}
  const gm=new THREE.MeshLambertMaterial({color:0x4f7d6a});for(const x of[42,53.5,66.5,78]){bx(x-.45,x+.45,yr,yr+.7,zc-.45,zc+.45,ST2);const v=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.6,14),gm);v.position.set(x,yr+1,zc);G.add(v);const dm=new THREE.Mesh(new THREE.SphereGeometry(.62,14,8,0,Math.PI*2,0,Math.PI/2),gm);dm.position.set(x,yr+1.3,zc);G.add(dm)}}
 // central bay: raised stepped attic with its own small hipped roof and louvre
 bx(52,68,WH+.6,WH+1.9,Z0-.3,Z0+.6,TL);for(let i=0;i<3;i++)bx(53.5+i*1.6,66.5-i*1.6,WH+1.9+i*.32,WH+2.22+i*.32,Z0-.25,Z0+.55,ST2);
 bx(58.6,61.4,WH+2.9,WH+3.7,Z0-.2,Z0+.5,new THREE.MeshLambertMaterial({color:0x4a463f}));for(let i=0;i<4;i++)bx(58.8,61.2,WH+3+i*.18,WH+3.06+i*.18,Z0-.24,Z0-.2,ST2);
 // porte-cochère: tile-clad square piers with beige capitals, flat roof slab in two steps, stepped Art-Deco attic with the TSC medallion, three steps
 {const PZ0=216.5,PX0=53,PX1=67;for(const x of[PX0+.8,PX1-.8])for(const z of[PZ0+.8]){bx(x-.65,x+.65,PL,4.5,z-.65,z+.65,TL);bx(x-.8,x+.8,0,PL,z-.8,z+.8,ST);bx(x-.8,x+.8,4.5,4.8,z-.8,z+.8,ST2);col(x-.85,x+.85,z-.85,z+.85,0,5)}
  for(const z of[PZ0+.8])for(const x of[PX0+.8,PX1-.8])bx(x-.4,x+.4,PL,4.5,z+.6,Z0,TL);
  bx(PX0,PX1,4.8,5.5,PZ0,Z0,ST2);bx(PX0-.3,PX1+.3,5.5,5.75,PZ0-.3,Z0,ST);for(let i=0;i<3;i++)bx(PX0+1.5+i*1.5,PX1-1.5-i*1.5,5.75+i*.35,6.1+i*.35,PZ0+.1,PZ0+1.2,i%2?ST:TL);
  const md=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,24),ST2);md.rotation.x=Math.PI/2;md.position.set(60,6.75,PZ0-.02);G.add(md);
  bx(PX0,PX1,0,.35,PZ0,Z0,ST);for(let i=0;i<3;i++)bx(PX0+.5,PX1-.5,0,PL-i*.33,PZ0-.9-i*.45,PZ0-.45-i*.45+.45,ST);bx(PX0,PX1,PL-.02,PL,PZ0,Z0,new THREE.MeshLambertMaterial({color:0xb9ada0}))}
 S.add(G);col(X0,X1,Z0,Z1,0,10);
 // TSC lettering on the medallion band, name board on the canopy, vertical stone name pillar, two clipped conical evergreens
 textPlane('TSC',1,.42,'#b8965c','#4a3b22',60,6.75,216.35,Math.PI);textPlane('帝國製糖廠臺中營業所',7,.5,'#b8965c','#3a2c14',60,5.15,216.45,Math.PI);
 {const vt=document.createElement('canvas');vt.width=96;vt.height=384;const k=vt.getContext('2d');k.fillStyle='#e6dccb';k.fillRect(0,0,96,384);k.fillStyle='#4a3b2c';k.font='bold 54px "Noto Sans TC",sans-serif';k.textAlign='center';[...'帝國製糖廠'].forEach((ch,i)=>k.fillText(ch,48,62+i*66));const tx=new THREE.CanvasTexture(vt);tx.colorSpace=THREE.SRGBColorSpace;
  bx(48.2,49.4,0,2.6,207.2,207.8,ST2);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.4),new THREE.MeshLambertMaterial({map:tx}));p.position.set(48.8,1.35,207.18);p.rotation.y=Math.PI;G.add(p);col(48.2,49.4,207.2,207.8,0,3)}
 // the two clipped evergreens in stone planters (leaves come from kit/leafy.js)
 for(const x of[51.4,68.6]){bx(x-1.1,x+1.1,0,.75,212.6,214.8,ST);bx(x-1.2,x+1.2,.68,.8,212.5,214.9,ST2);const t=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.9,8),new THREE.MeshLambertMaterial({color:0x5e5146}));t.position.set(x,1.1,213.7);G.add(t);const w=xfP([x,1.15,213.7]);LEAFY.push(['egg',w[0],w[1],w[2],1.75,3.9,1.75,x,0x5f8f42]);col(x-1.1,x+1.1,212.6,214.8,0,5)}}
endXF();
// two timber decks by the lake beside the old office (seen in docs/quality/refs/yongquan_park_aerial.jpg): boards, a kerb and backless benches
for(const c of[[[627.8,184.9],[619.3,187.3],[621.7,195.9],[630.2,193.5]],[[651.9,211.3],[648.8,219.4],[663,224.9],[666.1,216.8]]]){const L=Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]),W=Math.hypot(c[3][0]-c[0][0],c[3][1]-c[0][1]),u=[(c[1][0]-c[0][0])/L,(c[1][1]-c[0][1])/L],v=[(c[3][0]-c[0][0])/W,(c[3][1]-c[0][1])/W],o=EK(Math.round(c[0][0]));
 for(let t=0;t<W-.05;t+=.3){const k=[0x8a5a44,0x7d5140,0x93624a][Math.floor(o.r()*3)];o.b(0,L,.14,.2,t+.01,t+.285,k,0,.12)}o.b(-.05,L+.05,.02,.14,-.05,W+.05,0x4a342a);for(const t of[W*.3,W*.7]){o.b(L*.35,L*.65,.56,.62,t-.22,t+.22,0x9a6a50);for(const s of[.37,.63])o.b(L*s-.05,L*s+.05,.2,.56,t-.18,t+.18,0x55585a)}
 const g=o.done();g.deleteAttribute('glow');g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0],0,u[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(v[0],0,v[1])).setPosition(c[0][0],.02,c[0][1]));const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;S.add(m)}
