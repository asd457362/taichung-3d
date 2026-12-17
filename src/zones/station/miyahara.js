// ---------- 宮原眼科 (1927, 中山路20號): two-storey red-brick shell with grey stone bands, arcade of brick arches toward 綠川東街, columned stone portico on 中山路,
// and the 2012 faceted dark-glass "crystal" volume on top (refs/miyahara_photos.png + ChatGPT survey). Walls are real extrusions with openings so they read up close.
{const PB=WORLD.buildings.find(b=>b.k==='brick');if(PB){const A=PB.p[1],B0=PB.p[0],LEN=Math.hypot(B0[0]-A[0],B0[1]-A[1]),u=[(B0[0]-A[0])/LEN,(B0[1]-A[1])/LEN],n=[-u[1],u[0]],DEP=12.4,D=.45;
 const g=new THREE.Group();g.position.set(A[0],0,A[1]);g.rotation.y=Math.atan2(-u[1],u[0]);S.add(g);const W2=(x,y,z)=>[A[0]+u[0]*x+n[0]*z,y,A[1]+u[1]*x+n[1]*z],FR={cx:A[0],cz:A[1],ax:u[0],az:u[1]};
 const rep=(t,r)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);return t};
 const brickT=rep(ctex(256,256,(k)=>{k.fillStyle='#b6a18d';k.fillRect(0,0,256,256);const cs=['#9d533f','#754338','#b76c52','#8e4a38','#a85d46'];for(let y=0,r=0;y<256;y+=11,r++)for(let x=(r%2)*12-24;x<256;x+=24){k.fillStyle=cs[Math.floor(Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1*5)];k.fillRect(x+1,y+1,22,9)}
   k.fillStyle='rgba(60,30,20,.10)';for(let i=0;i<30;i++)k.fillRect((i*73)%256,(i*41)%256,18,8)}),1/1.4);
 const stone=new THREE.MeshLambertMaterial({color:0xc5bbaa}),MB=new THREE.MeshLambertMaterial({map:brickT}),wood=new THREE.MeshLambertMaterial({color:0x48352a});
 const winT=ctex(64,128,(k)=>{k.fillStyle='#2a2622';k.fillRect(0,0,64,128);k.fillStyle='#3e4a50';k.fillRect(6,6,24,56);k.fillRect(34,6,24,56);k.fillRect(6,66,24,56);k.fillRect(34,66,24,56);k.fillStyle='rgba(255,220,160,.35)';k.fillRect(6,66,52,56)});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#48352a';k.fillRect(0,0,128,128);k.fillStyle='#e8c98e';k.fillRect(12,14,46,100);k.fillRect(70,14,46,100);k.fillStyle='#48352a';for(let y=14;y<114;y+=25){k.fillRect(12,y,46,3);k.fillRect(70,y,46,3)}});
 const shopT=ctex(512,128,(k)=>{k.fillStyle='#3b2a20';k.fillRect(0,0,512,128);for(let x=8;x<512;x+=84){k.fillStyle='#f3d9a4';k.fillRect(x,20,72,92);k.fillStyle='#b5562d';for(let y=30;y<108;y+=16)k.fillRect(x+4,y,64,4);k.fillStyle='#7a3b26';for(let y=34;y<108;y+=16)for(let i=0;i<8;i++)k.fillRect(x+6+i*8,y-6,5,6)}});
 const MW=new THREE.MeshLambertMaterial({map:winT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),MS=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MBp=new THREE.MeshLambertMaterial({color:0x8e4a38});TXTM.push(MS);
 const bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 // facade with openings: holes {c, y, w, h, arch, fill}; infill planes sit inside the reveal
 const facade=(len,h,holes,pos,ry)=>{const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(len,0),new THREE.Vector2(len,h),new THREE.Vector2(0,h)]);
  for(const o of holes){const x=o.c-o.w/2,p=new THREE.Path();p.moveTo(x,o.y);p.lineTo(x+o.w,o.y);if(o.arch){p.lineTo(x+o.w,o.y+o.h-o.w/2);p.absarc(o.c,o.y+o.h-o.w/2,o.w/2,0,Math.PI,false)}else p.lineTo(x+o.w,o.y+o.h),p.lineTo(x,o.y+o.h);p.lineTo(x,o.y);sh.holes.push(p)}
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),MB);m.position.set(...pos);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);
  for(const o of holes){if(!o.fill)continue;const f=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.arch?o.h-o.w/2:o.h),o.fill);f.position.set(o.c,o.y+(o.arch?o.h-o.w/2:o.h)/2,D*.6);m.add(f);
   if(o.sill){const s=new THREE.Mesh(new THREE.BoxGeometry(o.w+.3,.12,.3),stone);s.position.set(o.c,o.y-.06,-.08);m.add(s);const t=new THREE.Mesh(new THREE.BoxGeometry(o.w+.2,.16,.12),stone);t.position.set(o.c,o.y+o.h+.08,-.02);m.add(t)}}
  return m};
 const H=9.2,arc=[],win2=[];for(let i=0;i<7;i++)arc.push({c:2.9+i*4.17,y:0,w:2.6,h:3.7,arch:true});for(let i=0;i<13;i++)win2.push({c:1.6+i*2.3,y:5.7,w:1.0,h:2.1,fill:MW,sill:true});
 facade(LEN,H,[...arc,...win2],[0,0,0],0);
 // 中山路 face: portico door in the middle, an arch into the arcade, a shop arch, four windows upstairs around a stone plaque
 facade(DEP,H,[{c:2,y:0,w:2.2,h:3.5,arch:true},{c:6.2,y:0,w:2.8,h:3.6,fill:MD},{c:10.4,y:0,w:2.2,h:3.5,arch:true,fill:MS},...[1.6,3.8,8.6,10.8].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true}))],[D,0,0],-Math.PI/2);
 facade(LEN,H,[2,8,14,20,26].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true})),[0,0,DEP-D],0);facade(DEP,H,[3,9].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true})),[LEN,0,0],-Math.PI/2);
 // stone bands: plinth, floor band, cornice; brick parapet with stone coping
 for(const[y0,y1,p]of[[0,.55,.1],[4.55,4.85,.14],[8.75,9.25,.32],[9.95,10.1,.2]]){bx(-p,LEN+p,y0,y1,-p,.05,stone);bx(-p,LEN+p,y0,y1,DEP-.05,DEP+p,stone);bx(-p,.05,y0,y1,-p,DEP+p,stone);bx(LEN-.05,LEN+p,y0,y1,-p,DEP+p,stone)}
 for(const[z0,z1]of[[0,D],[DEP-D,DEP]])bx(0,LEN,9.25,9.95,z0,z1,MBp);for(const[x0,x1]of[[0,D],[LEN-D,LEN]])bx(x0,x1,9.25,9.95,0,DEP,MBp);
 for(let i=0;i<8;i++){const x=.8+i*4.17;bx(x-.35,x+.35,.55,8.75,-.14,0,MBp)}
 // arcade behind the arches: shop fronts, timber ceiling with warm lamps, stone floor
 {const s=new THREE.Mesh(new THREE.PlaneGeometry(LEN-1,3.9),MS);s.position.set(LEN/2,1.95,3.05);g.add(s);bx(D,LEN-D,4.1,4.3,D,3.1,wood);bx(D,LEN-D,0,.3,D,3.1,new THREE.MeshLambertMaterial({color:0xbdb2a0}));bx(D,LEN-D,0,9.2,3.1,DEP-D,new THREE.MeshLambertMaterial({color:0x6b4a36}));
  const lm=new THREE.MeshBasicMaterial({color:0xffd59a});for(let x=2.9;x<LEN;x+=4.17){const l=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),lm);l.position.set(x,3.8,1.7);g.add(l)}}
 // 中山路 portico: two stone columns, entablature with the name, steps; stone plaque above
 {for(const z of[4.6,7.8]){bx(-1.3,-.6,0,4,z-.35,z+.35,stone);bx(-1.45,-.45,3.75,4.05,z-.5,z+.5,stone)}bx(-1.6,0,4.05,5.1,3.7,8.7,stone);bx(-1.8,0,5.1,5.3,3.5,8.9,stone);for(let i=0;i<3;i++)bx(-1.6+i*.35,0,i*.15,(i+1)*.15,4,8.4,stone);
  bx(-.15,0,5.6,8.4,4.5,7.9,stone);const P=W2(-1.62,4.58,6.2);textPlane('宮原眼科',3.6,.75,'#c5bbaa','#3a2a1e',P[0],P[1],P[2],Math.atan2(-u[0],-u[1]));
  const Q=W2(-.18,7.0,6.2);textPlane('宮原眼科',2.4,.9,'#8f8676','#f4ead6',Q[0],Q[1],Q[2],Math.atan2(-u[0],-u[1]));for(const z of[4.6,7.8])ocol(FR,-1.35,-.55,z-.4,z+.4,0,4)}
 // 2012 crystal: faceted dark glass with a diamond steel lattice, bulging slightly at mid height, flat top
 {const latT=rep(ctex(256,256,(k)=>{const gr=k.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#6f8590');gr.addColorStop(.5,'#53636b');gr.addColorStop(1,'#3f4d54');k.fillStyle=gr;k.fillRect(0,0,256,256);k.strokeStyle='#30383d';k.lineWidth=7;k.beginPath();k.moveTo(0,0);k.lineTo(256,256);k.moveTo(256,0);k.lineTo(0,256);k.stroke();k.strokeStyle='rgba(255,255,255,.18)';k.lineWidth=2;k.beginPath();k.moveTo(0,128);k.lineTo(256,128);k.stroke()}),1);
  const MG=new THREE.MeshStandardMaterial({map:latT,roughness:.18,metalness:.55,side:THREE.DoubleSide});TXTM.push(MG);const ring=(y,i)=>[[i,y,i],[LEN-i,y,i],[LEN-i,y,DEP-i],[i,y,DEP-i]],R=[ring(10.1,.35),ring(13.6,-.2),ring(17.2,3.1)];
  const pos=[],uv=[];for(let r=1;r<R.length;r++)for(let k=0;k<4;k++){const a=R[r-1][k],b=R[r-1][(k+1)%4],c=R[r][(k+1)%4],d=R[r][k],Lb=Math.hypot(b[0]-a[0],b[2]-a[2]),U=Lb/5,V=(r===1?3.5:4)/5;pos.push(...a,...b,...c,...a,...c,...d);uv.push(0,0,U,0,U,V,0,0,U,V,0,V)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.computeVertexNormals();const gm=new THREE.Mesh(gg,MG);gm.castShadow=true;g.add(gm);
  bx(3.1,LEN-3.1,17.15,17.35,3.1,DEP-3.1,new THREE.MeshLambertMaterial({color:0x30383d}));const st=new THREE.MeshLambertMaterial({color:0x30383d});
  for(let k=0;k<4;k++)for(let r=1;r<3;r++){const a=new THREE.Vector3(...R[r-1][k]),b=new THREE.Vector3(...R[r][k]);const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.09,5),st);g.add(t)}
  for(let k=0;k<4;k++){const a=new THREE.Vector3(...R[1][k]),b=new THREE.Vector3(...R[1][(k+1)%4]);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.08,5),st))}}
 // walkable arcade: only the brick piers and the shop line block you
 ocol(FR,D,LEN,3.05,DEP,0,10);ocol(FR,0,D,3.1,DEP,0,10);ocol(FR,LEN-D,LEN,0,DEP,0,10);
 for(let i=0;i<=7;i++){const a=i===0?0:2.9+(i-1)*4.17+1.3,b=i===7?LEN:2.9+i*4.17-1.3;if(b>a)ocol(FR,a,b,0,D,0,10)}ocol(FR,0,D,0,.9,0,10)}}
