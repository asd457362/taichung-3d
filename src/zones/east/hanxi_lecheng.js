// 旱溪觀光夜市 (旱溪東路一段 × 振興路 lot; Tue/Thu/Fri/Sat 16:00–24:00, ~220 stalls): stall rows with stainless carts, coloured tarps on poles, glowing signboards,
// warm bulbs, a dining area with tables and stools, aisles 4–5 m wide (ChatGPT survey: layout is a game-design arrangement, not the official stall plan)
const NMPATHS=[];{const O=[1468,960],U=[86,41],V=[-6,37],LU=Math.hypot(...U),LV=Math.hypot(...V),u=[U[0]/LU,U[1]/LU],v=[V[0]/LV,V[1]/LV],P=(a,b)=>[O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b],ry=Math.atan2(u[0],u[1]);
 const hsh=(i,j,s)=>{const x=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return x-Math.floor(x)};
 // lot surface
 {const c=[P(0,0),P(LU,0),P(LU,LV),P(0,LV)];fillPoly(c,.1,'plain',C(0x55585a))}
 const NAMES=['雞排','臭豆腐','烤玉米','珍珠奶茶','蚵仔煎','大腸包小腸','鹽酥雞','章魚燒','地瓜球','滷味','碳烤','水煎包','綿綿冰','車輪餅','套圈圈','射氣球','撈金魚','彈珠台','襪子三雙','手機殼','烤魷魚','木瓜牛奶','雞蛋糕','炸湯圓'];
 const BG=['#c8102e','#f2c230','#0b6e4f','#1d4f9c','#e36414','#6a1b9a','#111111','#d81b60'];
 // sign atlas: 4 × 6 cells
 const cv=document.createElement('canvas');cv.width=1024;cv.height=768;{const k=cv.getContext('2d');NAMES.forEach((n,i)=>{const x=(i%4)*256,y=Math.floor(i/4)*128;k.fillStyle=BG[i%BG.length];k.fillRect(x,y,256,128);k.fillStyle=i%8===1?'#1a1a1a':'#ffffff';k.font='bold 56px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+128,y+66,236);k.strokeStyle='#ffffff';k.lineWidth=6;k.strokeRect(x+5,y+5,246,118)})}
 const st=new THREE.CanvasTexture(cv);st.colorSpace=THREE.SRGBColorSpace;const SM=new THREE.MeshLambertMaterial({map:st,side:THREE.DoubleSide});TXTM.push(SM);
 const sp=[],su=[],bulbs=[],TARP=[0xc62828,0xf5f5f5,0x1565c0,0xf9a825,0x2e7d32,0xef6c00];
 // stall: a = along-row position (m), b = across, face = +1/−1 (side facing the aisle)
 const stall=(a,b,face,w,i)=>{const fb=b+face*1.2;const c0=P(a-w/2+.1,b-1.25),c1=P(a+w/2-.1,b+1.25);
  const q=(da,db,y0,y1,dda,ddb,col)=>{const p=P(a+da,b+db);const g=[[-dda/2,-ddb/2],[dda/2,-ddb/2],[dda/2,ddb/2],[-dda/2,ddb/2]].map(([x,z])=>[p[0]+u[0]*x+v[0]*z,p[1]+u[1]*x+v[1]*z]);for(let k=0;k<4;k++){const A=g[k],B=g[(k+1)%4];quadOut('plain',[[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],[p[0],(y0+y1)/2,p[1]],[0,0,1,1],col)}quadOut('plain',[[g[0][0],y1,g[0][1]],[g[1][0],y1,g[1][1]],[g[2][0],y1,g[2][1]],[g[3][0],y1,g[3][1]]],[p[0],y1-1,p[1]],[0,0,1,1],col);quadOut('plain',[[g[0][0],y0,g[0][1]],[g[1][0],y0,g[1][1]],[g[2][0],y0,g[2][1]],[g[3][0],y0,g[3][1]]],[p[0],y0+1,p[1]],[0,0,1,1],col)};
  q(0,face*.3,0,.95,w-.4,1.4,C(0xb9c0c4));q(0,face*.3,.95,1.0,w-.3,1.5,C(0xd9dde0));q(0,face*.95,1.0,1.45,w-.5,.06,C(0xe9f2f5));// cart, counter, sneeze glass
  q(0,0,2.75,2.85,w,3.1,C(TARP[(i*7)%TARP.length]));for(const da of[-w/2+.1,w/2-.1])for(const db of[-1.45,1.45])q(da,db,0,2.75,.06,.06,C(0x8d9396));
  if(i%3===0)q(0,-face*.6,0,1.6,w-.6,.6,C(0x3a4044));// back shelf / grill
  // sign over the front edge, facing the aisle
  const n=i%NAMES.length,cu=(n%4)/4,cv0=1-Math.floor(n/4)/6,p0=P(a-w/2+.15,b+face*1.58),p1=P(a+w/2-.15,b+face*1.58);const A=face>0?p0:p1,B=face>0?p1:p0;
  sp.push(A[0],3.45,A[1],B[0],3.45,B[1],B[0],2.85,B[1],A[0],3.45,A[1],B[0],2.85,B[1],A[0],2.85,A[1]);su.push(cu,cv0,cu+.25,cv0,cu+.25,cv0-1/6,cu,cv0,cu+.25,cv0-1/6,cu,cv0-1/6);
  for(const da of[-w/4,w/4]){const p=P(a+da,b+face*.9);bulbs.push([p[0],2.55,p[1]])}col(Math.min(c0[0],c1[0]),Math.max(c0[0],c1[0]),Math.min(c0[1],c1[1]),Math.max(c0[1],c1[1]),0,1)};
 // rows: back-to-back double rows separated by aisles; the first row along the lot edge is the 100 m food street
 let i=0;const rows=[[2.2,1],[10.5,-1],[13.3,1],[21.8,-1],[24.6,1],[33.4,-1]];for(const[b,f]of rows)for(let a=3;a<LU-3;a+=3.1){if(b>12&&b<26&&a>LU*.62&&a<LU*.82)continue;stall(a,b,f,2.9,i++)}
 // dining area: folding tables and plastic stools in the gap of the middle rows
 for(let a=LU*.64;a<LU*.8;a+=2.6)for(const b of[15.5,19.5]){const p=P(a,b);box(p[0]-.45,p[0]+.45,.72,.76,p[1]-.45,p[1]+.45,C(0xe8e8e8),'plain');box(p[0]-.04,p[0]+.04,0,.72,p[1]-.04,p[1]+.04,C(0x999999),'plain');for(const[dx,dz]of[[.8,0],[-.8,0],[0,.8],[0,-.8]])box(p[0]+dx-.17,p[0]+dx+.17,0,.45,p[1]+dz-.17,p[1]+dz+.17,C(hsh(a,b+dx,3)>.5?0xd32f2f:0x1976d2),'plain')}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.computeVertexNormals();S.add(new THREE.Mesh(g,SM))}
 {const bm=new THREE.MeshBasicMaterial({color:0xffd98a}),im=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,6,4),bm,bulbs.length),M4=new THREE.Matrix4();bulbs.forEach((p,k)=>{M4.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(k,M4)});S.add(im)}
 // entrance arch with the market name, string lights over the main aisles
 {const a0=P(-1,6.4),a1=P(-1,8.4+4);for(const p of[P(-1,5.9),P(-1,12.9)]){box(p[0]-.25,p[0]+.25,0,5.2,p[1]-.25,p[1]+.25,C(0xc62828),'plain');col(p[0]-.3,p[0]+.3,p[1]-.3,p[1]+.3,0,5)}const m=P(-1.1,9.4);textPlane('旱溪觀光夜市',7,1.2,'#c62828','#ffe082',m[0],4.6,m[1],ry+Math.PI)}
 {const lights=[];for(const b of[6.3,17.6,29])for(let a=2;a<LU-2;a+=1.2){const p=P(a,b);lights.push([p[0],3.9+Math.sin(a*.8)*.15,p[1],a])}const cols=[0xffd54f,0xff7043,0x4fc3f7,0xaed581,0xf06292];
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,5,4),new THREE.MeshBasicMaterial({color:0xffffff}),lights.length),M4=new THREE.Matrix4(),cc=new THREE.Color();lights.forEach(([x,y,z,a],k)=>{M4.makeTranslation(x,y,z);im.setMatrixAt(k,M4);im.setColorAt(k,cc.setHex(cols[k%cols.length]))});S.add(im)}
 // shoppers walk the aisles
 for(const b of[6.3,17.6,29]){const a=P(2,b),c=P(LU-2,b);NMPATHS.push([a[0],a[1],c[0],c[1],0],[a[0],a[1],c[0],c[1],0])}
 HZP.push(['旱溪觀光夜市','旱溪東路一段與振興路口的露天夜市，週二、四、五、六傍晚到午夜，約 220 攤：雞排、臭豆腐、烤玉米、套圈圈⋯⋯',P(LU/2,LV/2).concat([]).length?[P(LU/2,LV/2)[0],2,P(LU/2,LV/2)[1]]:[0,0,0],[-40,30,-40],45])}
// 樂成宮 旱溪媽祖廟 (1753; 正殿 1924, 三川殿 1928 by 陳應彬; 後殿・護龍 1991): three courts, nine bays; 三川殿 with the raised centre roof (升庵假四垂),
// 正殿 double-eaved 歇山, two-storey 後殿 and 護龍; orange-red barrel tiles, swallowtail ridges, twin dragons and 剪黏 on the ridges, octagonal stone dragon columns,
// 青斗石 lions, painted door gods, red lanterns; 廟埕 with the bronze incense burner and a stage opposite (refs/lecheng_photos.png + ChatGPT survey). Faces south-west.
{const fx=fitXF(WORLD.landmarks['樂成宮'],[0,2],40,40,false);if(fx.s>0){fx.s=-fx.s;fx.c=-fx.c}beginXF(fx);// front toward the 廟埕 on the west (the temple faces south-west)
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const L=c=>new THREE.MeshLambertMaterial({color:c}),RED=L(0xa3261f),DRED=L(0x7c1a14),STN=L(0x9a958a),BRK=new THREE.MeshLambertMaterial({map:ctex(128,128,(k)=>{k.fillStyle='#8f7f70';k.fillRect(0,0,128,128);for(let y=0,r=0;y<128;y+=8,r++)for(let x=(r%2)*8-16;x<128;x+=16){const v=Math.abs(Math.sin(x*12.9+y*7.1)*43758)%1;k.fillStyle=v<.4?'#9a4a34':v<.75?'#a9563d':'#83402e';k.fillRect(x+.5,y+.5,15,7)}})}),GRAN=L(0x7d7a72),GOLD=new THREE.MeshStandardMaterial({color:0xd9a520,metalness:.6,roughness:.35}),GRN=L(0x2f7a4f),BLU=L(0x1d4f8c),WOOD=L(0x5b3a24);
 const tileT=ctex(128,128,(k)=>{k.fillStyle='#9a4526';k.fillRect(0,0,128,128);for(let x=0;x<128;x+=16){const g=k.createLinearGradient(x,0,x+16,0);g.addColorStop(0,'#8a3a1e');g.addColorStop(.5,'#bd6238');g.addColorStop(1,'#8a3a1e');k.fillStyle=g;k.fillRect(x+3,0,10,128)}k.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<128;y+=32)k.fillRect(0,y,128,3)});tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;
 const TM=new THREE.MeshLambertMaterial({map:tileT,side:THREE.DoubleSide});
 const G=new THREE.Group();const add=(geo,mat,x,y,z,ry=0,sh=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=sh;m.receiveShadow=true;G.add(m);return m},bx=(x0,x1,y0,y1,z0,z1,m)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 // curved roof: ridge along x, concave slopes, eaves and ridge ends lift (swallowtail line)
 const roof=(x0,x1,z0,z1,ye,yr,lift=1.1,hipEnds=false)=>{const nu=20,nv=8,pos=[],uv=[],ix=[],xc=(x0+x1)/2,zc=(z0+z1)/2,hw=(x1-x0)/2;
  for(const side of[-1,1]){const base=pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,x=x0+(x1-x0)*u,e=Math.pow(Math.abs(2*u-1),4)*lift,z=zc+side*v*((z1-z0)/2),y=yr+(ye-yr)*Math.pow(v,1.35)+e*(.35+.65*v);pos.push(x,y,z);uv.push(u*(x1-x0)/1.6,v*(z1-z0)/2.4)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,TM,0,0,0);
  // gable ends (red with gold edging) and eave fascia
  for(const x of[x0+.05,x1-.05]){const sh=new THREE.Shape([new THREE.Vector2(z0+.4,ye+.1),new THREE.Vector2(z1-.4,ye+.1),new THREE.Vector2(zc,yr-.1)]);const gg=new THREE.ShapeGeometry(sh);gg.rotateY(-Math.PI/2);add(gg,RED,x,0,0,0,false).scale.set(1,1,1)}
  // ridge: green-glazed band, jiannian floral strip, swallowtails at both ends
  const yl=yr+lift*.35;bx(x0+.6,x1-.6,yr-.05,yr+.55,zc-.28,zc+.28,GRN);bx(x0+.8,x1-.8,yr+.2,yr+.5,zc-.31,zc+.31,L(0xd8c79a));
  for(let x=x0+1.2;x<x1-1.1;x+=.7)bx(x-.18,x+.18,yr+.55,yr+.8,zc-.12,zc+.12,[GOLD,BLU,GRN,RED][Math.floor(hsh(x,yr,3)*4)]);
  for(const s of[-1,1]){const xe=s<0?x0+.3:x1-.3;for(const dz of[-.16,.16]){const c=new THREE.CatmullRomCurve3([new THREE.Vector3(xe-s*1.6,yr+.25,zc+dz),new THREE.Vector3(xe-s*.6,yr+.5,zc+dz),new THREE.Vector3(xe+s*.3,yr+.85+lift*.3,zc+dz*1.6),new THREE.Vector3(xe+s*.75,yr+1.35+lift*.3,zc+dz*2.6)]);add(new THREE.TubeGeometry(c,12,.11,6),L(0x7c2a16),0,0,0)}add(new THREE.SphereGeometry(.16,6,5),GOLD,xe+s*.75,yr+1.4+lift*.3,zc);{}}
  // eave edge: gold-tipped tile ends
  for(const s of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(new THREE.Vector3(x0+(x1-x0)*u,ye+Math.pow(Math.abs(2*u-1),4)*lift,zc+s*(z1-z0)/2))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.12,5),L(0x6d2a16),0,0,0)}
  return{yr,zc,xc}};
 // twin dragons chasing the pearl on a ridge
 const dragons=(xc,y,zc,span)=>{const pearl=add(new THREE.SphereGeometry(.38,12,10),GOLD,xc,y+1.3,zc);add(new THREE.CylinderGeometry(.08,.12,.8,6),GOLD,xc,y+.6,zc);
  for(const s of[-1,1]){const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new THREE.Vector3(xc+s*(span*(1-t)+.9),y+.4+Math.sin(t*Math.PI*2.5)*.45+t*.6,zc+Math.sin(t*Math.PI*3)*.12))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.17,7),L(0x2f8a5a),0,0,0);
   const hd=add(new THREE.SphereGeometry(.34,10,8),L(0x2f8a5a),xc+s*.95,y+1.1,zc);hd.scale.set(1.4,.9,.9);for(let i=1;i<6;i++){const p=pts[i*3];add(new THREE.ConeGeometry(.12,.35,5),L(0xd9a520),p.x,p.y+.22,p.z)}}};
 // jiannian figures cluster (牌頭) at ridge corners
 const figures=(x,y,z,n=5)=>{for(let i=0;i<n;i++){const c=[0xd94a3a,0x2f6fb0,0xe8c24a,0x3f9a55,0xf0e6d2][i%5];add(new THREE.CylinderGeometry(.09,.15,.55,6),L(c),x+(i-n/2)*.28,y+.28,z+(hsh(i,x,5)-.5)*.3);add(new THREE.SphereGeometry(.1,6,5),L(0xe8c8a0),x+(i-n/2)*.28,y+.62,z+(hsh(i,x,5)-.5)*.3)}};
 // brackets (斗栱) row under an eave
 const brackets=(x0,x1,y,z)=>{for(let x=x0;x<=x1;x+=.6){bx(x-.14,x+.14,y-.55,y-.3,z-.2,z+.2,[BLU,GRN,RED,L(0xe8c24a)][Math.floor(hsh(x,y,7)*4)]);bx(x-.24,x+.24,y-.3,y-.12,z-.3,z+.3,DRED)}};
 const doorGod=()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const k=c.getContext('2d');k.fillStyle='#8c1c16';k.fillRect(0,0,128,256);k.fillStyle='#d9a520';k.fillRect(6,6,116,244);k.fillStyle='#8c1c16';k.fillRect(10,10,108,236);
  k.fillStyle='#e0b48a';k.beginPath();k.arc(64,58,20,0,6.3);k.fill();k.fillStyle='#1a1a1a';k.fillRect(46,40,36,8);k.fillStyle='#2f6fb0';k.fillRect(36,80,56,90);k.fillStyle='#d9a520';for(let y=86;y<170;y+=12)k.fillRect(38,y,52,4);k.fillStyle='#3f9a55';k.fillRect(30,170,68,60);k.fillStyle='#e8c24a';k.fillRect(90,70,6,120);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t})},DG=doorGod();
 const stoneT=ctex(128,128,(k)=>{k.fillStyle='#8f8b82';k.fillRect(0,0,128,128);k.strokeStyle='#6f6b63';k.lineWidth=2;k.strokeRect(8,8,112,112);k.strokeRect(20,20,88,88);k.fillStyle='#7a766e';for(let i=0;i<5;i++){k.beginPath();k.arc(64,64,10+i*7,0,6.3);k.stroke()}}),SW=new THREE.MeshLambertMaterial({map:stoneT});
 // octagonal stone dragon column
 const dcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.34,.38,h,8),STN,x,h/2,z);const pts=[];for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI*5;pts.push(new THREE.Vector3(x+Math.cos(a)*.42,.4+t*(h-1),z+Math.sin(a)*.42))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.12,6),L(0x6f7a72),0,0,0);bx(x-.5,x+.5,0,.4,z-.5,z+.5,GRAN);bx(x-.45,x+.45,h-.2,h,z-.45,z+.45,GRAN);col(x-.45,x+.45,z-.45,z+.45,0,h)};
 const redcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.26,.3,h,12),RED,x,h/2,z);bx(x-.38,x+.38,0,.35,z-.38,z+.38,GRAN);col(x-.35,x+.35,z-.35,z+.35,0,h)};
 const lion=(x,z,ry)=>{const lm=L(0x5d6a6a);bx(x-.9,x+.9,0,1.1,z-.9,z+.9,GRAN);const b=add(new THREE.SphereGeometry(.7,10,8),lm,x,1.8,z);b.scale.set(.9,1.2,.8);const h=add(new THREE.SphereGeometry(.55,10,8),lm,x+Math.sin(ry)*.2,2.75,z+Math.cos(ry)*.2);add(new THREE.SphereGeometry(.3,8,6),lm,x+Math.sin(ry)*.55,2.6,z+Math.cos(ry)*.55);for(const s of[-1,1])add(new THREE.CylinderGeometry(.16,.2,.9,6),lm,x+s*.35,1.35,z+Math.cos(ry)*.45);col(x-.9,x+.9,z-.9,z+.9,0,3)};
 const LNM=new THREE.MeshLambertMaterial({map:ctex(64,64,(k)=>{k.fillStyle='#d8261b';k.fillRect(0,0,64,64);k.fillStyle='#f2b23a';k.fillRect(0,0,64,6);k.fillRect(0,58,64,6);k.fillStyle='rgba(120,10,5,.35)';for(let x=0;x<64;x+=8)k.fillRect(x,0,1.5,64)})});TXTM.push(LNM);
 const lantern=(x,y,z)=>{const m=add(new THREE.SphereGeometry(.42,14,10),LNM,x,y,z,0,false);m.scale.set(1,1.25,1);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y+.42,z);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y-.42,z)};
 const ZF=-18;// front line of the 三川殿 platform
 // platform & 廟埕 (granite slabs), steps
 {const pT=ctex(128,128,(k)=>{k.fillStyle='#a9a398';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=32)for(let x=(y/32%2)*32;x<128;x+=64){k.fillStyle=`rgb(${160+hsh(x,y,9)*25|0},${154+hsh(x,y,9)*25|0},${144+hsh(x,y,9)*25|0})`;k.fillRect(x+1,y+1,62,30)}});pT.wrapS=pT.wrapT=THREE.RepeatWrapping;pT.repeat.set(12,8);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(48,30),new THREE.MeshLambertMaterial({map:pT}));pl.rotation.x=-Math.PI/2;pl.position.set(0,.13,ZF-15.5);pl.receiveShadow=true;G.add(pl)}
 bx(-19.5,19.5,0,.75,ZF,20,GRAN);for(let i=0;i<3;i++)bx(-9+i*.4,9-i*.4,0,.75-i*.25,ZF-1.2+i*.4,ZF-.8+i*.4,GRAN);
 // 三川殿 (centre 3 bays) + 龍虎門 side halls; front porch with dragon columns and red columns
 {const y0=.75;bx(-8.5,8.5,y0,y0+5.6,ZF+2.6,ZF+9,BRK);for(const s of[-1,1])bx(s>0?8.5:-18.5,s>0?18.5:-8.5,y0,y0+4.6,ZF+2.4,ZF+8.6,BRK);
  // stone wall panels, central door with door gods, side doors
  for(const x of[-6.2,6.2])add(new THREE.PlaneGeometry(2.6,3.4),SW,x,y0+2.2,ZF+2.58).rotation.y=Math.PI;
  for(const[x,w]of[[-1.35,2.2],[1.35,2.2]])add(new THREE.PlaneGeometry(w,4.2),DG,x,y0+2.1,ZF+2.57).rotation.y=Math.PI;for(const[x,w]of[[-12,2],[12,2],[-16,1.6],[16,1.6]])add(new THREE.PlaneGeometry(w,3.4),DG,x,y0+1.7,ZF+2.37).rotation.y=Math.PI;
  for(const x of[-3,3])dcol(x,ZF+.6,y0+5.6);for(const x of[-7.8,7.8,-10.5,10.5,-14,14,-17.6,17.6])redcol(x,ZF+.6,y0+(Math.abs(x)>8.5?4.6:5.6));
  bx(-8.6,8.6,y0+5.6,y0+6.1,ZF+.2,ZF+9.2,DRED);for(const s of[-1,1])bx(s>0?8.5:-18.6,s>0?18.6:-8.5,y0+4.6,y0+5,ZF+.3,ZF+8.8,DRED);brackets(-8.2,8.2,y0+6.1,ZF+.35);
  // 升庵假四垂: high central roof, lower flanking roofs, a skirt eave in front
  const r1=roof(-4.6,4.6,ZF-.9,ZF+10.4,y0+8.1,y0+11.6,1.3);dragons(0,r1.yr+.55,r1.zc,3);figures(-4.4,y0+8.3,ZF-.6);figures(4.4,y0+8.3,ZF-.6);
  for(const s of[-1,1]){const r2=roof(s>0?3.8:-9.2,s>0?9.2:-3.8,ZF-.6,ZF+10,y0+6.3,y0+9.3,.9);figures(s*8.9,y0+6.5,ZF-.3,4)}
  roof(-9.4,9.4,ZF-1.2,ZF+2.6,y0+5.9,y0+7.2,.6);
  for(const s of[-1,1]){const r3=roof(s>0?8.4:-18.9,s>0?18.9:-8.4,ZF-.4,ZF+9.4,y0+5.1,y0+8.1,1);figures(s*18.4,y0+5.3,ZF-.1,4);const a=add(new THREE.SphereGeometry(.3,8,6),GOLD,s*13.6,r3.yr+.9,r3.zc)}
  for(let x=-7.5;x<=7.5;x+=1.5)lantern(x,y0+4.9,ZF+.3);for(const x of[-13,-11,11,13])lantern(x,y0+3.9,ZF+.5);
  lion(-5.2,ZF-2.4,0);lion(5.2,ZF-2.4,0)}
 // 拜亭 courtyard & 正殿 (double-eaved hip-gable), side corridors
 {const y0=.75,Z0=ZF+12,Z1=ZF+27;bx(-10,10,y0,y0+6.4,Z0+1.5,Z1,BRK);for(const x of[-9.2,-5.6,-1.9,1.9,5.6,9.2])(Math.abs(x)<3?dcol:redcol)(x,Z0+.6,y0+6.4);
  bx(-10.4,10.4,y0+6.4,y0+6.9,Z0,Z1+.3,DRED);brackets(-10,10,y0+6.9,Z0+.15);
  for(const[x,w]of[[-1.2,2],[1.2,2]])add(new THREE.PlaneGeometry(w,4.4),DG,x,y0+2.2,Z0+1.47).rotation.y=Math.PI;
  // lower skirt eave all round, then the upper hip-gable roof
  for(const[a,b,c,d]of[[-11.6,11.6,Z0-1.4,Z0+1.4],[-11.6,11.6,Z1-1.4,Z1+1.4]])roof(a,b,c,d,y0+6.4,y0+7.9,.8);
  const r=roof(-9.6,9.6,Z0+.2,Z1-.2,y0+9.4,y0+14,1.4);bx(-8.6,8.6,y0+6.9,y0+9.5,Z0+1.6,Z1-1.6,RED);dragons(0,r.yr+.55,r.zc,4);figures(-9.3,y0+9.6,Z0+.5);figures(9.3,y0+9.6,Z0+.5);
  for(let x=-9;x<=9;x+=1.8)lantern(x,y0+5.6,Z0+.3);
  // corridors (過水廊) linking the courts
  for(const s of[-1,1]){bx(s*10.6-1.2,s*10.6+1.2,y0,y0+4.2,ZF+9,Z1,STN);roof(s*10.6-1.6,s*10.6+1.6,ZF+9,Z1,y0+4.2,y0+5.4,.2)}
  // incense burner in front of the main hall
  add(new THREE.CylinderGeometry(.9,1.1,1.2,8),L(0x3a3530),0,y0+.6,Z0-3.5);add(new THREE.ConeGeometry(1.3,.9,8),L(0x3a3530),0,y0+1.65,Z0-3.5);add(new THREE.CylinderGeometry(.35,.35,.7,8),L(0x3a3530),0,y0+2.45,Z0-3.5);col(-1.1,1.1,Z0-4.6,Z0-2.4,0,3)}
 // 後殿 and 護龍 (1991, two storeys)
 {const y0=.75;bx(-14,14,y0,y0+9.5,ZF+29,ZF+38,L(0xc9b9a3));for(const y of[y0+4.4,y0+8.8])bx(-14.4,14.4,y,y+.5,ZF+28.6,ZF+38.4,DRED);roof(-14.5,14.5,ZF+28.4,ZF+38.6,y0+9.6,y0+13.2,1.1);
  for(let x=-12;x<=12;x+=4)redcol(x,ZF+28.2,y0+4.4);for(const s of[-1,1]){bx(s*15.5-3.5,s*15.5+3.5,y0,y0+7.6,ZF+10,ZF+29,L(0xc9b9a3));roof(s*15.5-3.9,s*15.5+3.9,ZF+10,ZF+29,y0+7.6,y0+10,.5);
   for(let z=ZF+12;z<ZF+28;z+=3.2){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.8),L(0x3a2a20));w.position.set(s*(15.5-3.52),y0+5.2,z);w.rotation.y=s>0?-Math.PI/2:Math.PI/2;G.add(w)}}}
 // 戲台 stage across the 廟埕, the 天公爐 and gold-paper furnace (金爐)
 {const zs=ZF-28;bx(-5,5,0,1.4,zs-3,zs+3,GRAN);for(const x of[-4.4,4.4])for(const z of[zs+2.4])redcol(x,z,5.6);bx(-5,5,1.4,5.6,zs-3,zs-2.6,RED);roof(-5.6,5.6,zs-3.6,zs+3.6,5.6,8,1);col(-5,5,zs-3,zs+3,0,1.4);}
 {const zb=ZF-7;add(new THREE.CylinderGeometry(1.1,1.4,1.3,8),L(0x2f2b27),0,.75,zb);for(let i=0;i<3;i++){add(new THREE.CylinderGeometry(1-i*.25,1.2-i*.25,.18,8),L(0x2f2b27),0,1.6+i*.75,zb);add(new THREE.CylinderGeometry(.5-i*.1,.5-i*.1,.6,8),L(0x2f2b27),0,1.95+i*.75,zb)}add(new THREE.SphereGeometry(.25,8,6),GOLD,0,4.2,zb);col(-1.4,1.4,zb-1.4,zb+1.4,0,4);
  const xf=-14,zf=ZF-9;bx(xf-1.4,xf+1.4,0,3.2,zf-1.4,zf+1.4,RED);bx(xf-.6,xf+.6,.8,1.9,zf-1.42,zf-1.4,L(0x1a1a1a));roof(xf-1.9,xf+1.9,zf-1.9,zf+1.9,3.2,4.6,.6);add(new THREE.CylinderGeometry(.35,.4,2,8),RED,xf,5.4,zf);col(xf-1.4,xf+1.4,zf-1.4,zf+1.4,0,4)}
 S.add(G);col(-19.5,19.5,ZF+2.4,20,0,14);
 endXF();
 // name plaque and stage sign in world space
 {const P=(x,y,z)=>{const c=fx.c,s=fx.s,k=fx.k;const xr=(x-0)*k,zr=(z-2)*k;return[fx.tx+xr*c-zr*s,y,fx.tz+xr*s+zr*c]},ry=-Math.atan2(fx.s,fx.c)+Math.PI;
  const a=P(0,.75+5.05,ZF+2.52);textPlane('樂成宮',3.4,1.05,'#1d2a5c','#e8c24a',a[0],a[1],a[2],ry);const b=P(0,.75+7.5,ZF+11.9);textPlane('天上聖母',3,.8,'#1d2a5c','#e8c24a',b[0],b[1],b[2],ry)}}
