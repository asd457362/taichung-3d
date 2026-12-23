// 旱溪觀光夜市 (旱溪東路一段 × 振興路 lot; Tue/Thu/Fri/Sat 16:00–24:00, ~220 stalls): stall rows with stainless carts, coloured tarps on poles, glowing signboards,
// warm bulbs, a dining area with tables and stools, aisles 4–5 m wide (ChatGPT survey: layout is a game-design arrangement, not the official stall plan)
const NMPATHS=[],NMLOT=[[1462,955],[1554,999],[1550,1041],[1456,1000]];{const O=[1468,960],U=[86,41],V=[-6,37],LU=Math.hypot(...U),LV=Math.hypot(...V),u=[U[0]/LU,U[1]/LU],v=[V[0]/LV,V[1]/LV],P=(a,b)=>[O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b],ry=Math.atan2(u[0],u[1]);
 const hsh=(i,j,s)=>{const x=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return x-Math.floor(x)};
 // lot surface
 {const c=[P(0,0),P(LU,0),P(LU,LV),P(0,LV)];const t=ctex(512,512,k=>{k.fillStyle='#55565a';k.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=hsh(i,3,1);k.fillStyle=v<.5?'rgba(30,30,32,.4)':'rgba(150,148,142,.3)';k.fillRect(hsh(i,1,1)*512,hsh(i,2,1)*512,2,2)}for(let i=0;i<16;i++){const x=hsh(i,4,1)*512,y=hsh(i,5,1)*512,r=14+hsh(i,6,1)*50,g=k.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(22,20,18,.4)');g.addColorStop(1,'rgba(22,20,18,0)');k.fillStyle=g;k.fillRect(0,0,512,512)}}),g=new THREE.BufferGeometry(),q=[0,2,1,0,3,2].map(i=>c[i]);
  // worn asphalt with grease spots; it takes some of the stall light at night
  g.setAttribute('position',new THREE.Float32BufferAttribute(q.flatMap(p=>[p[0],.1,p[1]]),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.flatMap(()=>[0,1,0]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.flatMap(p=>[p[0]/6,p[1]/6]),2));const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));m.receiveShadow=true;TXTM.push(m.material);S.add(m)}
 const NAMES=['雞排','臭豆腐','烤玉米','珍珠奶茶','蚵仔煎','大腸包小腸','鹽酥雞','章魚燒','地瓜球','滷味','碳烤','水煎包','綿綿冰','車輪餅','套圈圈','射氣球','撈金魚','彈珠台','襪子三雙','手機殼','烤魷魚','木瓜牛奶','雞蛋糕','炸湯圓'];
 const BG=['#c8102e','#f2c230','#0b6e4f','#1d4f9c','#e36414','#6a1b9a','#111111','#d81b60'];
 // sign atlas: 4 × 6 cells
 const cv=document.createElement('canvas');cv.width=1024;cv.height=768;{const k=cv.getContext('2d');NAMES.forEach((n,i)=>{const x=(i%4)*256,y=Math.floor(i/4)*128;k.fillStyle=BG[i%BG.length];k.fillRect(x,y,256,128);k.fillStyle=i%8===1?'#1a1a1a':'#ffffff';k.font='bold 56px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+128,y+66,236);k.strokeStyle='#ffffff';k.lineWidth=6;k.strokeRect(x+5,y+5,246,118)})}
 const st=new THREE.CanvasTexture(cv);st.colorSpace=THREE.SRGBColorSpace;const SM=new THREE.MeshLambertMaterial({map:st,side:THREE.DoubleSide});TXTM.push(SM);
 const sp=[],su=[],bulbs=[],TARP=[0xc62828,0xf5f5f5,0x1565c0,0xf9a825,0x2e7d32,0xef6c00];
 // stalls: food carts, drinks, grills, prize tiers and clothes rails from the 東區 stall kit; a striped canopy and a signboard over each
 const FOOD=['fry','soup','grill','drink','grill','soup','fry','fry','fry','soup','grill','fry','drink','fry','game','game','game','game','cloth','cloth','grill','drink','fry','fry'],SL={},CAN=[],FRM=[];
 const yaw=f=>f>0?-Math.atan2(u[1],u[0]):Math.PI-Math.atan2(u[1],u[0]);
 // stall: a = along-row position (m), b = across, face = +1/−1 (side facing the aisle)
 const stall=(a,b,face,w,i)=>{const n=i%NAMES.length,p=P(a,b),y=yaw(face);(SL[FOOD[n]]||(SL[FOOD[n]]=[])).push([p[0],.1,p[1],y,1]);CAN.push([p[0],.1,p[1],y,1,TARP[(i*7)%TARP.length]]);FRM.push([p[0],.1,p[1],y,1]);
  const cu=(n%4)/4,cv0=1-Math.floor(n/4)/6,p0=P(a-1.15,b+face*1.56),p1=P(a+1.15,b+face*1.56);const A=face>0?p0:p1,B=face>0?p1:p0,y0=2.74,y1=3.24;
  sp.push(A[0],y1,A[1],B[0],y1,B[1],B[0],y0,B[1],A[0],y1,A[1],B[0],y0,B[1],A[0],y0,A[1]);su.push(cu,cv0,cu+.25,cv0,cu+.25,cv0-1/6,cu,cv0,cu+.25,cv0-1/6,cu,cv0-1/6);
  for(const da of[-.7,.7]){const q=P(a+da,b+face*.9);bulbs.push([q[0],2.3,q[1]])}const c=[P(a-1.2,b-1),P(a+1.2,b-1),P(a+1.2,b+.9),P(a-1.2,b+.9)];ocol({cx:P(a,b)[0],cz:P(a,b)[1],ax:u[0],az:u[1]},-1.25,1.25,face>0?-1.1:-.95,face>0?.95:1.1,0,1.2)};
 // rows: back-to-back double rows separated by aisles; the first row along the lot edge is the 100 m food street
 let i=0;const rows=[[2.2,1],[10.5,-1],[13.3,1],[21.8,-1],[24.6,1],[33.4,-1]];for(const[b,f]of rows)for(let a=3;a<LU-3;a+=3.1){if(b>12&&b<26&&a>LU*.62&&a<LU*.82)continue;stall(a,b,f,2.9,i++)}
 for(const k in SL)ekInst(STALL[k],SL[k],false,95);ekInst(STALL.canopy,CAN,true);ekInst(STALL.frame,FRM,false,110);
 // dining area: folding tables and plastic stools in the gap of the middle rows
 for(let a=LU*.64;a<LU*.8;a+=2.6)for(const b of[15.5,19.5]){const p=P(a,b);box(p[0]-.45,p[0]+.45,.72,.76,p[1]-.45,p[1]+.45,C(0xe8e8e8),'plain');box(p[0]-.04,p[0]+.04,0,.72,p[1]-.04,p[1]+.04,C(0x999999),'plain');for(const[dx,dz]of[[.8,0],[-.8,0],[0,.8],[0,-.8]])box(p[0]+dx-.17,p[0]+dx+.17,0,.45,p[1]+dz-.17,p[1]+dz+.17,C(hsh(a,b+dx,3)>.5?0xd32f2f:0x1976d2),'plain')}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.computeVertexNormals();S.add(new THREE.Mesh(g,SM))}
 {const bm=new THREE.MeshBasicMaterial({color:0xffd98a}),im=new THREE.InstancedMesh(new THREE.SphereGeometry(.06,8,6),bm,bulbs.length),M4=new THREE.Matrix4();bulbs.forEach((p,k)=>{M4.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(k,M4)});S.add(im)}
 // entrance arch with the market name, string lights over the main aisles
 {const a0=P(-1,6.4),a1=P(-1,8.4+4);for(const p of[P(-1,5.9),P(-1,12.9)]){box(p[0]-.25,p[0]+.25,0,5.2,p[1]-.25,p[1]+.25,C(0xc62828),'plain');col(p[0]-.3,p[0]+.3,p[1]-.3,p[1]+.3,0,5)}const m=P(-1.1,9.4);textPlane('旱溪觀光夜市',7,1.2,'#c62828','#ffe082',m[0],4.6,m[1],ry+Math.PI)}
 {const lights=[];for(const b of[6.3,17.6,29])for(let a=2;a<LU-2;a+=1.2){const p=P(a,b);lights.push([p[0],3.9+Math.sin(a*.8)*.15,p[1],a])}const cols=[0xffd54f,0xff7043,0x4fc3f7,0xaed581,0xf06292];
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,5,4),new THREE.MeshBasicMaterial({color:0xffffff}),lights.length),M4=new THREE.Matrix4(),cc=new THREE.Color();lights.forEach(([x,y,z,a],k)=>{M4.makeTranslation(x,y,z);im.setMatrixAt(k,M4);im.setColorAt(k,cc.setHex(cols[k%cols.length]))});S.add(im);
  // the cord the lamps hang from, and a mast at both ends of every string
  const o=EK(41);for(let k=1;k<lights.length;k++){const p=lights[k-1],q=lights[k];if(q[3]>p[3])o.rod([p[0],p[1]+.08,p[2]],[q[0],q[1]+.08,q[2]],.012,0x202224)}for(const b of[6.3,17.6,29])for(const a of[2,LU-2.2]){const p=P(a,b);o.cy(p[0],0,p[1],.05,.04,4.05,0x8d9396,8);o.cy(p[0],0,p[1],.22,.22,.12,0x9a978e,10);col(p[0]-.15,p[0]+.15,p[1]-.15,p[1]+.15,0,3)}ekInst(o.done(),[[0,0,0,0,1]],false)}
 // shoppers walk the aisles
 for(const b of[6.3,17.6,29]){const a=P(2,b),c=P(LU-2,b);NMPATHS.push([a[0],a[1],c[0],c[1],0],[a[0],a[1],c[0],c[1],0])}
 HZP.push(['旱溪觀光夜市','旱溪東路一段與振興路口的露天夜市，週二、四、五、六傍晚到午夜，約 220 攤：雞排、臭豆腐、烤玉米、套圈圈⋯⋯',P(LU/2,LV/2).concat([]).length?[P(LU/2,LV/2)[0],2,P(LU/2,LV/2)[1]]:[0,0,0],[-40,30,-40],45])}
// 樂成宮 旱溪媽祖廟 (1753; 正殿 1924, 三川殿 1928 by 陳應彬; 後殿・護龍 1991): three courts, nine bays; 三川殿 with the raised centre roof (升庵假四垂),
// 正殿 double-eaved 歇山, two-storey 後殿 and 護龍; orange-red barrel tiles, swallowtail ridges, twin dragons and 剪黏 on the ridges, octagonal stone dragon columns,
// 青斗石 lions, painted door gods, red lanterns; 廟埕 with the bronze incense burner and a stage opposite (refs/lecheng_photos.png + ChatGPT survey). Faces south-west.
{const fx=fitXF(WORLD.landmarks['樂成宮'],[0,2],40,40,false);if(fx.s>0){fx.s=-fx.s;fx.c=-fx.c}beginXF(fx);// front toward the 廟埕 on the west (the temple faces south-west)
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const L=c=>new THREE.MeshLambertMaterial({color:c}),RED=L(0xa3261f),DRED=L(0x7c1a14),STN=L(0x9a958a),TILED=(w,h,m)=>{m.userData.tile=[w,h];return m},BRK=TILED(1.92,1.12,new THREE.MeshLambertMaterial({map:ctex(512,512,(k)=>{k.fillStyle='#b3a390';k.fillRect(0,0,512,512);for(let y=0,r=0;y<512;y+=32,r++)for(let x=(r%2)*32-64;x<512;x+=64){const v=hsh(x&511,y,1);k.fillStyle=v<.3?'#96503c':v<.6?'#a35a44':v<.85?'#8a4735':'#b06a50';k.fillRect(x+1.5,y+1.5,61,29);k.fillStyle='rgba(0,0,0,.10)';k.fillRect(x+1.5,y+26,61,4.5);for(let i=0;i<5;i++){k.fillStyle=`rgba(${v>.5?'40,20,14':'220,180,160'},.12)`;k.fillRect(x+2+hsh(i,x,y)*52,y+2+hsh(x,i,y)*22,6,3)}}})})),
  // painted plaster with latticed windows for the 1991 halls: one 3.2 m bay per storey, granite skirting, tie beam
  WLT=TILED(3.2,3.8,new THREE.MeshLambertMaterial({map:ctex(256,304,(k)=>{k.fillStyle='#d9ccb4';k.fillRect(0,0,256,304);for(let i=0;i<40;i++){k.fillStyle=`rgba(110,90,70,${hsh(i,2,8)*.07})`;k.fillRect(hsh(i,1,8)*256,30,3+hsh(i,3,8)*8,120+hsh(i,4,8)*120)}k.fillStyle='#8a2a20';k.fillRect(0,0,256,20);k.fillStyle='#c9a24a';k.fillRect(0,20,256,3);k.fillStyle='#a49a8a';k.fillRect(0,268,256,36);k.fillStyle='#6f685c';k.fillRect(0,266,256,3);
   k.fillStyle='#a49a8a';k.fillRect(66,74,124,132);k.fillStyle='#1f2422';k.fillRect(74,82,108,116);k.strokeStyle='#8c3a2a';k.lineWidth=5;k.strokeRect(76,84,104,112);k.lineWidth=3;for(let i=1;i<6;i++){k.beginPath();k.moveTo(74+i*18,82);k.lineTo(74+i*18,198);k.stroke()}for(const y of[110,140,170]){k.beginPath();k.moveTo(74,y);k.lineTo(182,y);k.stroke()}k.fillStyle='#8f8576';k.fillRect(60,204,136,10)})})),GRAN=TILED(1.6,1.6,new THREE.MeshLambertMaterial({map:ctex(256,256,(k)=>{k.fillStyle='#8d8a82';k.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=hsh(i,3,6);k.fillStyle=v<.4?'rgba(60,58,54,.35)':v<.8?'rgba(190,186,176,.35)':'rgba(130,110,96,.4)';k.fillRect(hsh(i,1,6)*256,hsh(i,2,6)*256,1.6,1.6)}k.fillStyle='rgba(50,48,44,.6)';k.fillRect(0,0,256,2);k.fillRect(0,0,2,256);k.fillRect(0,128,256,2);k.fillRect(128,128,2,128)})})),GOLD=new THREE.MeshStandardMaterial({color:0xd9a520,metalness:.6,roughness:.35}),GRN=L(0x2f7a4f),BLU=L(0x1d4f8c),WOOD=L(0x5b3a24);
 const tileT=ctex(256,256,(k)=>{k.fillStyle='#6f3526';k.fillRect(0,0,256,256);for(let x=0;x<256;x+=32)for(let y=0;y<256;y+=32){const v=hsh(x,y,4),g=k.createLinearGradient(x+5,0,x+27,0),c=v<.3?['#7c3f2c','#b56d4f']:v<.7?['#84442f','#c07857']:['#743a2a','#a86248'];g.addColorStop(0,c[0]);g.addColorStop(.42,c[1]);g.addColorStop(1,'#5e2c1f');k.fillStyle=g;k.fillRect(x+5,y,22,32);k.fillStyle='rgba(30,12,8,.45)';k.fillRect(x+5,y,22,3);k.fillStyle='rgba(255,220,190,.18)';k.fillRect(x+5,y+3,22,2);k.fillStyle='rgba(20,8,5,.4)';k.fillRect(x-5,y+((x/32)%2)*16,10,2)}for(let i=0;i<50;i++){k.fillStyle=`rgba(60,58,40,${hsh(i,3,5)*.16})`;k.fillRect(hsh(i,1,5)*256,hsh(i,2,5)*256,14,20)}});tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;
 const TM=new THREE.MeshLambertMaterial({map:tileT,side:THREE.DoubleSide});
 const G=new THREE.Group();const add=(geo,mat,x,y,z,ry=0,sh=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=sh;m.receiveShadow=true;G.add(m);return m},bx=(x0,x1,y0,y1,z0,z1,m)=>{const W=x1-x0,H=y1-y0,D=z1-z0,g=new THREE.BoxGeometry(W,H,D),t=m.userData.tile;if(t){const U=g.attributes.uv;for(let i=0;i<24;i++){const f=i>>2,a=f<2?D:W,b=f===2||f===3?D:H;U.setXY(i,U.getX(i)*a/t[0],U.getY(i)*b/t[1])}}return add(g,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)};
 const VCM=new THREE.MeshLambertMaterial({vertexColors:true}),sculpt=(o,x,y,z,ry=0)=>{const g=o.done();g.deleteAttribute('glow');return add(g,VCM,x,y,z,ry)};
 // curved roof: ridge along x, concave slopes, eaves and ridge ends lift (swallowtail line)
 const roof=(x0,x1,z0,z1,ye,yr,lift=1.1,hipEnds=false)=>{const nu=20,nv=8,pos=[],uv=[],ix=[],xc=(x0+x1)/2,zc=(z0+z1)/2,hw=(x1-x0)/2;
  for(const side of[-1,1]){const base=pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,x=x0+(x1-x0)*u,e=Math.pow(Math.abs(2*u-1),4)*lift,z=zc+side*v*((z1-z0)/2),y=yr+(ye-yr)*Math.pow(v,1.35)+e*(.35+.65*v);pos.push(x,y,z);uv.push(u*(x1-x0)/1.6,v*(z1-z0)/2.4)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,TM,0,0,0);
  // gable ends (red with gold edging) and eave fascia
  for(const x of[x0+.05,x1-.05]){const sh=new THREE.Shape([new THREE.Vector2(z0+.4,ye+.1),new THREE.Vector2(z1-.4,ye+.1),new THREE.Vector2(zc,yr-.1)]);const gg=new THREE.ShapeGeometry(sh);gg.rotateY(-Math.PI/2);add(gg,RED,x,0,0,0,false).scale.set(1,1,1)}
  // ridge: green-glazed band, jiannian floral strip, swallowtails at both ends
  const yl=yr+lift*.35;bx(x0+.6,x1-.6,yr-.05,yr+.55,zc-.28,zc+.28,GRN);bx(x0+.8,x1-.8,yr+.2,yr+.5,zc-.31,zc+.31,L(0xd8c79a));
  // 剪黏: cut-porcelain flowers, leaves and little figures packed along the ridge
  if(x1-x0>6){const o=EK(Math.round(x0*7+z0*13+900)),PC=[0xc8443a,0x2f5f9f,0xd9a83a,0x3f8a5a,0xe6ddc8,0xd98aa0,0x5a3f8a];for(let x=x0+1;x<x1-1;x+=.3){const c=PC[Math.floor(o.r()*7)],h=.12+o.r()*.2;for(const d of[-.2,.2])o.lump(x+o.r()*.1,yr+.36+o.r()*.1,zc+d*1.75,.1,.1,.05,PC[Math.floor(o.r()*7)]);o.lump(x,yr+.62+h*.5,zc+(o.r()-.5)*.2,.1,h,.09,c);if(o.r()<.45)o.lump(x,yr+.7+h*1.3,zc,.07,.08,.07,o.r()<.5?0xe8c8a0:0xd9a83a)}sculpt(o,0,0,0)}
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
 // a pair of painted door leaves: 秦叔寶 and 尉遲恭 in armour, facing each other, on vermilion lacquer with gilt borders and ring handles
 const DG=(()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const k=c.getContext('2d');
  const leaf=(face,robe,beard)=>{const E2=(x,y,a,b,f)=>{k.fillStyle=f;k.beginPath();k.ellipse(x,y,a,b,0,0,6.3);k.fill()},P=(pts,f)=>{k.fillStyle=f;k.beginPath();pts.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();k.fill()};
   k.fillStyle='#7d1a14';k.fillRect(0,0,256,512);for(let i=0;i<26;i++){k.fillStyle=`rgba(40,6,4,${hsh(i,2,12)*.16})`;k.fillRect(hsh(i,1,12)*256,0,2+hsh(i,3,12)*5,512)}k.strokeStyle='#c99a35';k.lineWidth=5;k.strokeRect(10,10,236,492);k.lineWidth=1.6;k.strokeRect(19,19,218,474);
   for(const[x,y]of[[30,30],[226,30],[30,482],[226,482]]){k.strokeStyle='#d9b050';k.lineWidth=2;for(const r of[5,9,13]){k.beginPath();k.arc(x,y,r,0,6.3);k.stroke()}}
   // back flags, halberd
   for(const s2 of[-1,1])for(const q of[0,1]){P([[128+s2*20,150],[128+s2*(70+q*22),70+q*34],[128+s2*(84+q*14),112+q*40]],q?'#c98a2c':'#2f6a4c');P([[128+s2*30,142],[128+s2*(66+q*22),78+q*34],[128+s2*(72+q*18),100+q*38]],q?'#e0b24a':'#4a8f68')}
   k.strokeStyle='#caa45a';k.lineWidth=6;k.beginPath();k.moveTo(206,80);k.lineTo(194,455);k.stroke();P([[206,84],[190,52],[208,24],[222,54]],'#c9cfd2');P([[214,70],[238,60],[230,96],[210,92]],'#aab3b8');
   // robe, skirt panels, boots
   P([[84,150],[172,150],[204,300],[212,440],[44,440],[52,300]],robe);P([[104,260],[152,260],[166,436],[90,436]],'#d8c08a');P([[112,266],[144,266],[152,430],[104,430]],'#8c2f28');for(let y=286;y<424;y+=22){E2(128,y,9,7,'#d9b050');E2(128,y,4,3,'#2f6a4c')}
   for(const s2 of[-1,1]){P([[128+s2*22,262],[128+s2*66,268],[128+s2*76,408],[128+s2*30,416]],'#2c4f86');for(let y=280;y<404;y+=13)for(let x=0;x<4;x++){k.strokeStyle='#d9b050';k.lineWidth=1.6;k.beginPath();k.arc(128+s2*(32+x*12+(y-280)*.05),y,6,0,Math.PI);k.stroke()}P([[128+s2*18,440],[128+s2*58,440],[128+s2*72,474],[128+s2*14,474]],'#1e1c20');k.fillStyle='#e8e2d4';k.fillRect(128+(s2>0?14:-72),472,58,7)}
   // breastplate with round mirrors, belt, sleeves
   P([[82,156],[174,156],[184,262],[72,262]],'#b98a34');for(let y=166;y<256;y+=11)for(let x=82+(y%2)*5;x<178;x+=11){k.strokeStyle='rgba(90,50,16,.8)';k.lineWidth=1.4;k.beginPath();k.arc(x,y,5.4,0,Math.PI);k.stroke()}for(const x of[104,152]){E2(x,196,19,19,'#8a5a20');E2(x,196,15,15,'#e8d8a0');E2(x-4,191,5,5,'#fff6d8')}k.fillStyle='#8c2f28';k.fillRect(70,248,116,18);k.fillStyle='#e0b24a';k.fillRect(116,244,24,26);E2(128,257,7,7,'#2f6a4c');
   for(const s2 of[-1,1]){P([[128+s2*44,152],[128+s2*78,170],[128+s2*92,244],[128+s2*62,262],[128+s2*50,204]],robe);P([[128+s2*44,150],[128+s2*76,164],[128+s2*74,198],[128+s2*48,190]],'#c99a35')}E2(196,252,12,11,face);E2(70,262,12,11,face);
   // head: face, brows, eyes, beard, helmet with pompoms and wings
   E2(128,112,33,38,face);P([[98,120],[158,120],[150,176],[128,206],[106,176]],beard);E2(128,126,14,7,face);k.fillStyle='#8c2a22';k.fillRect(121,130,14,4);for(const s2 of[-1,1]){k.fillStyle='#17130f';k.beginPath();k.ellipse(128+s2*14,103,8,3.4,s2*-.2,0,6.3);k.fill();E2(128+s2*14,104,5,2.6,'#fff');E2(128+s2*14,104,2.4,2.4,'#111');k.strokeStyle='#17130f';k.lineWidth=5;k.beginPath();k.moveTo(128+s2*5,95);k.quadraticCurveTo(128+s2*18,82,128+s2*30,90);k.stroke();P([[128+s2*30,86],[128+s2*56,66],[128+s2*46,104]],'#d9b050')}
   P([[92,92],[164,92],[156,58],[128,40],[100,58]],'#c99a35');k.fillStyle='#8c2f28';k.fillRect(92,84,72,9);for(let x=98;x<164;x+=10)E2(x,88,3.4,3.4,'#f0e0a8');for(const[x,y,r]of[[128,38,9],[108,50,7],[148,50,7],[96,66,6],[160,66,6]]){E2(x,y,r,r,'#c8342a');E2(x-2,y-2,r*.4,r*.4,'#f0a090')}
   for(let i=0;i<6;i++){k.fillStyle='rgba(230,235,240,.9)';k.beginPath();k.arc(36+i*37,486-(i%2)*4,10,Math.PI,0);k.fill()}k.fillStyle='rgba(0,0,0,.10)';k.fillRect(0,0,256,512)};
  leaf('#e8c4a0','#a8322a','#1d1815');k.save();k.translate(512,0);k.scale(-1,1);leaf('#7a5038','#2f6a4c','#120f0d');k.restore();
  for(const x of[232,280]){k.fillStyle='#d9b050';k.beginPath();k.arc(x,250,11,0,6.3);k.fill();k.strokeStyle='#8a5a20';k.lineWidth=3;k.beginPath();k.arc(x,262,10,0,6.3);k.stroke()}k.fillStyle='#1c0806';k.fillRect(254,0,4,512);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return new THREE.MeshLambertMaterial({map:t})})();
 // a doorway: both leaves on one plane, set in a stone surround with a raised sill, drum stones and a lintel with two gilt bosses
 const door=(x,w,h,y0,z)=>{add(new THREE.PlaneGeometry(w,h),DG,x,y0+h/2+.12,z-.03).rotation.y=Math.PI;for(const s of[-1,1]){bx(x+s*(w/2+.13)-.13,x+s*(w/2+.13)+.13,y0,y0+h+.2,z-.18,z,STN);const d=add(new THREE.CylinderGeometry(.3,.3,.2,18),STN,x+s*(w/2+.16),y0+.52,z-.42);d.rotation.z=Math.PI/2;bx(x+s*(w/2+.16)-.16,x+s*(w/2+.16)+.16,y0,y0+.24,z-.75,z-.1,STN)}bx(x-w/2-.3,x+w/2+.3,y0+h+.12,y0+h+.5,z-.2,z,DRED);for(const s of[-1,1]){const d=add(new THREE.CylinderGeometry(.11,.11,.14,8),GOLD,x+s*w*.22,y0+h+.3,z-.26);d.rotation.x=Math.PI/2}bx(x-w/2,x+w/2,y0,y0+.16,z-.16,z,DRED)};
 const stoneT=ctex(256,336,(k)=>{k.fillStyle='#8b8981';k.fillRect(0,0,256,336);const rim=(x,y,w,h)=>{k.fillStyle='rgba(30,30,28,.55)';k.fillRect(x,y,w,3);k.fillRect(x,y,3,h);k.fillStyle='rgba(225,222,212,.5)';k.fillRect(x,y+h-3,w,3);k.fillRect(x+w-3,y,3,h)};rim(8,8,240,320);rim(20,20,216,60);rim(20,92,216,168);rim(20,272,216,44);
  const curl=(x,y,r,a)=>{for(const[o,c]of[[1.5,'rgba(35,34,30,.6)'],[0,'rgba(214,211,200,.75)']]){k.strokeStyle=c;k.lineWidth=3.2;k.beginPath();for(let t=0;t<9;t+=.4){const q=r*(1-t/10),X=x+o+Math.cos(a+t)*q,Y=y+o+Math.sin(a+t)*q;t?k.lineTo(X,Y):k.moveTo(X,Y)}k.stroke()}};
  for(let i=0;i<7;i++)curl(38+i*30,50+(i%2)*6,14,i*1.3);for(let i=0;i<6;i++)curl(42+i*34,294,13,i*2.1);for(let i=0;i<22;i++)curl(40+hsh(i,1,14)*176,112+hsh(i,2,14)*130,9+hsh(i,3,14)*13,i);
  // dragon body winding through the clouds
  for(const[w,c]of[[20,'#5f5e57'],[14,'#a7a498'],[5,'#c9c6b9']]){k.strokeStyle=c;k.lineWidth=w;k.lineCap='round';k.beginPath();k.moveTo(48,236);k.bezierCurveTo(130,250,210,210,150,182);k.bezierCurveTo(80,160,70,120,150,116);k.stroke()}k.fillStyle='#b9b6a9';k.beginPath();k.arc(166,118,16,0,6.3);k.fill();k.fillStyle='#3a3934';k.beginPath();k.arc(170,113,3,0,6.3);k.fill()}),SW=new THREE.MeshLambertMaterial({map:stoneT});
 // octagonal stone dragon column
 const dcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.34,.38,h,8),STN,x,h/2,z);const pts=[];for(let i=0;i<0;i++){}{const o=EK(Math.round(x*9+z*5+400));for(let i=0;i<72;i++){const t=i/71,a=t*Math.PI*5,q=.42,w=.13*(1-t*.25);o.lump(Math.cos(a)*q,.5+t*(h-1.2),Math.sin(a)*q,w,w*.9,w,i%2?0x7d877f:0x66706a,1,.08);if(i%3===0)o.lump(Math.cos(a)*(q+.13),.56+t*(h-1.2),Math.sin(a)*(q+.13),.035,.07,.035,0x8d9790)}for(let i=0;i<30;i++){const a=i*2.4;o.lump(Math.cos(a)*.37,.5+i/30*(h-1),Math.sin(a)*.37,.09,.06,.09,0x8a948c)}const a=Math.PI*5,hy=h-.62;o.lump(Math.cos(a)*.5,hy,Math.sin(a)*.5-.1,.17,.15,.26,0x7d877f,1);for(const q of[-1,1])o.rod([Math.cos(a)*.5+q*.07,hy+.1,-.05],[Math.cos(a)*.5+q*.15,hy+.34,.08],.02,0x9aa49c);sculpt(o,x,0,z)}bx(x-.5,x+.5,0,.4,z-.5,z+.5,GRAN);bx(x-.45,x+.45,h-.2,h,z-.45,z+.45,GRAN);col(x-.45,x+.45,z-.45,z+.45,0,h)};
 const redcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.25,.28,h,18),L(0x7a2a22),x,h/2,z);add(new THREE.CylinderGeometry(.34,.42,.22,14),STN,x,.95,z);bx(x-.17,x+.17,1.7,h-.9,z-.29,z-.24,L(0x2a1512));for(let y=1.95;y<h-1.1;y+=.42)bx(x-.09,x+.09,y,y+.2,z-.3,z-.285,GOLD);col(x-.35,x+.35,z-.35,z+.35,0,h)};
 // guardian lion, seated on a tiered pedestal: haunches, straight forelegs, curled mane, open jaw; one holds a ball, the other a cub (青斗石)
 const lion=(x,z,ball)=>{const o=EK(ball?71:72),c=0x5f6b68,d=0x4a5553,l=0x7a8683;o.b(-.95,.95,0,.18,-1.15,1.15,0x8d8a82);o.b(-.8,.8,.18,.95,-1,1,0x837f77);for(const s of[-1,1]){o.b(-.6,.6,.3,.82,s*1.0-.02,s*1.0+.02,0x9a968c);o.b(s*.8-.02,s*.8+.02,.3,.82,-.75,.75,0x9a968c)}o.b(-.92,.92,.95,1.1,-1.1,1.1,0x8d8a82);
  const Y=1.1;o.lump(0,Y+.62,.38,.42,.55,.5,c,2,.05);o.lump(0,Y+.95,.05,.36,.62,.36,c,2,.05);o.lump(0,Y+.95,-.2,.3,.42,.2,l,2,.05);for(const s of[-1,1]){o.lump(s*.34,Y+.32,.34,.2,.34,.36,c,1,.05);o.lump(s*.36,Y+.08,.05,.14,.09,.24,l,1,.05);o.rod([s*.24,Y+.95,-.2],[s*.27,Y+.08,-.42],.115,c);o.lump(s*.27,Y+.09,-.5,.15,.1,.19,l,1,.05);for(const q of[-.07,0,.07])o.lump(s*.27+q,Y+.07,-.66,.03,.04,.04,d)}
  o.lump(0,Y+1.62,-.2,.34,.33,.32,c,2,.04);o.lump(0,Y+1.55,-.5,.23,.13,.17,l,1,.04);o.lump(0,Y+1.37,-.44,.19,.07,.15,l,1,.04);o.lump(0,Y+1.455,-.46,.15,.04,.13,0x7a2f28,1,.04);o.lump(0,Y+1.65,-.64,.08,.05,.05,d,1);for(const s of[-1,1]){o.lump(s*.14,Y+1.73,-.47,.075,.065,.05,l,1);o.lump(s*.14,Y+1.73,-.515,.035,.035,.02,0x1c2020,1);o.lump(s*.14,Y+1.81,-.46,.1,.035,.05,d,1);o.lump(s*.32,Y+1.78,-.12,.06,.12,.1,l,1)}
  for(let i=0;i<58;i++){const a=i*2.39996,v=1-1.55*(i+.5)/58,r=Math.sqrt(Math.max(0,1-v*v)),px=Math.cos(a)*r,pz=Math.sin(a)*r;if(pz<-.35&&v<.75)continue;o.lump(px*.37,Y+1.6+v*.36,-.12+pz*.36,.085,.085,.085,i%2?d:l,1,.1)}
  for(let i=0;i<7;i++)o.lump(0,Y+.55+i*.12,.72+Math.sin(i*.7)*.1,.12-i*.008,.11,.1,i%2?d:l,1);o.lump(0,Y+1.18,-.47,.07,.07,.07,0xb08a3a,1);for(let i=0;i<9;i++)o.lump(-.24+i*.06,Y+1.24-Math.sin(i/8*Math.PI)*.06,-.42,.03,.03,.03,d);
  if(ball){o.lump(.3,Y+.2,-.62,.2,.2,.2,l,2);for(let i=0;i<10;i++){const a=i*2.4;o.lump(.3+Math.cos(a)*.17,Y+.2+(i/5-1)*.12,-.62+Math.sin(a)*.17,.045,.045,.045,d)}}else{o.lump(-.3,Y+.17,-.66,.13,.14,.18,l,1);o.lump(-.3,Y+.32,-.78,.1,.1,.1,l,1);for(const s of[-1,1])o.lump(-.3+s*.08,Y+.4,-.76,.03,.04,.03,d)}
  sculpt(o,x,0,z);col(x-.95,x+.95,z-1.15,z+1.15,0,3)};
 const LNM=new THREE.MeshLambertMaterial({map:ctex(64,64,(k)=>{k.fillStyle='#d8261b';k.fillRect(0,0,64,64);k.fillStyle='#f2b23a';k.fillRect(0,0,64,6);k.fillRect(0,58,64,6);k.fillStyle='rgba(120,10,5,.35)';for(let x=0;x<64;x+=8)k.fillRect(x,0,1.5,64)})});TXTM.push(LNM);
 const lantern=(x,y,z)=>{const m=add(new THREE.SphereGeometry(.42,14,10),LNM,x,y,z,0,false);m.scale.set(1,1.25,1);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y+.42,z);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y-.42,z)};
 const ZF=-18;// front line of the 三川殿 platform
 // platform & 廟埕 (granite slabs), steps
 {const pT=ctex(512,512,(k)=>{k.fillStyle='#8f8b82';k.fillRect(0,0,512,512);for(let y=0,r=0;y<512;y+=64,r++)for(let x=(r%2)*64-64;x<512;x+=128){const v=hsh(x&511,y,9)*26|0,dk=r===0;k.fillStyle=dk?`rgb(${146+v*.5|0},${141+v*.5|0},${133+v*.5|0})`:`rgb(${168+v},${163+v},${153+v})`;k.fillRect(x+1.5,y+1.5,125,61);for(let i=0;i<34;i++){k.fillStyle=i%2?'rgba(80,76,70,.22)':'rgba(230,226,214,.22)';k.fillRect(x+3+hsh(i,x,y+1)*120,y+3+hsh(x,i,y+2)*56,2,2)}}for(let i=0;i<7;i++){const x=hsh(i,1,15)*512,y=hsh(i,2,15)*512,g=k.createRadialGradient(x,y,4,x,y,60);g.addColorStop(0,'rgba(50,46,40,.16)');g.addColorStop(1,'rgba(50,46,40,0)');k.fillStyle=g;k.fillRect(0,0,512,512)}});pT.wrapS=pT.wrapT=THREE.RepeatWrapping;pT.repeat.set(20,12.5);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(48,30),new THREE.MeshLambertMaterial({map:pT}));pl.rotation.x=-Math.PI/2;pl.position.set(0,.13,ZF-15.5);pl.receiveShadow=true;G.add(pl)}
 bx(-19.5,19.5,0,.75,ZF,20,GRAN);for(let i=0;i<3;i++)bx(-9+i*.4,9-i*.4,0,.75-i*.25,ZF-1.2+i*.4,ZF-.8+i*.4,GRAN);
 // 三川殿 (centre 3 bays) + 龍虎門 side halls; front porch with dragon columns and red columns
 {const y0=.75;bx(-8.5,8.5,y0,y0+5.6,ZF+2.6,ZF+9,BRK);for(const s of[-1,1])bx(s>0?8.5:-18.5,s>0?18.5:-8.5,y0,y0+4.6,ZF+2.4,ZF+8.6,BRK);
  // stone wall panels, central door with door gods, side doors
  for(const x of[-6.75,6.75])add(new THREE.PlaneGeometry(2.4,3.2),SW,x,y0+2.2,ZF+2.58).rotation.y=Math.PI;
  door(0,3.2,3.7,y0,ZF+2.58);for(const x of[-3.75,3.75])door(x,1.9,3.3,y0,ZF+2.58);for(const x of[-12.2,12.2])door(x,2.2,3.1,y0,ZF+2.38);
  // round carved windows in white rings on the brick wings, a carved stone dado below them, gilt plaque over the porch
  for(const x of[-16,16]){const w=add(new THREE.CircleGeometry(.85,28),SW,x,y0+2.35,ZF+2.36);w.rotation.y=Math.PI;add(new THREE.TorusGeometry(.92,.12,8,30),L(0xe6e0d2),x,y0+2.35,ZF+2.34)}for(const s of[-1,1])for(const[p,q]of[[8.6,10.75],[13.65,18.4]])bx(s>0?p:-q,s>0?q:-p,y0,y0+.85,ZF+2.3,ZF+2.42,GRAN);
  for(const x of[-3,3])dcol(x,ZF+.6,y0+5.6);for(const x of[-7.8,7.8,-10.5,10.5,-14,14,-17.6,17.6])redcol(x,ZF+.6,y0+(Math.abs(x)>8.5?4.6:5.6));
  bx(-8.6,8.6,y0+5.6,y0+6.1,ZF+.2,ZF+9.2,DRED);for(const s of[-1,1])bx(s>0?8.5:-18.6,s>0?18.6:-8.5,y0+4.6,y0+5,ZF+.3,ZF+8.8,DRED);brackets(-8.2,8.2,y0+6.1,ZF+.35);
  // 升庵假四垂: high central roof, lower flanking roofs, a skirt eave in front
  const r1=roof(-4.6,4.6,ZF-.9,ZF+10.4,y0+8.1,y0+11.6,1.3);dragons(0,r1.yr+.55,r1.zc,3);figures(-4.4,y0+8.3,ZF-.6);figures(4.4,y0+8.3,ZF-.6);
  for(const s of[-1,1]){const r2=roof(s>0?3.8:-9.2,s>0?9.2:-3.8,ZF-.6,ZF+10,y0+6.3,y0+9.3,.9);figures(s*8.9,y0+6.5,ZF-.3,4)}
  roof(-9.4,9.4,ZF-1.2,ZF+2.6,y0+5.9,y0+7.2,.6);
  for(const s of[-1,1]){const r3=roof(s>0?8.4:-18.9,s>0?18.9:-8.4,ZF-.4,ZF+9.4,y0+5.1,y0+8.1,1);figures(s*18.4,y0+5.3,ZF-.1,4);const a=add(new THREE.SphereGeometry(.3,8,6),GOLD,s*13.6,r3.yr+.9,r3.zc)}
  for(let x=-7.5;x<=7.5;x+=1.5)lantern(x,y0+4.9,ZF+.3);for(const x of[-13,-11,11,13])lantern(x,y0+3.9,ZF+.5);
  lion(-6.6,ZF-2.9,true);lion(6.6,ZF-2.9,false)}
 // 拜亭 courtyard & 正殿 (double-eaved hip-gable), side corridors
 {const y0=.75,Z0=ZF+12,Z1=ZF+27;bx(-10,10,y0,y0+6.4,Z0+1.5,Z1,BRK);for(const x of[-9.2,-5.6,-1.9,1.9,5.6,9.2])(Math.abs(x)<3?dcol:redcol)(x,Z0+.6,y0+6.4);
  bx(-10.4,10.4,y0+6.4,y0+6.9,Z0,Z1+.3,DRED);brackets(-10,10,y0+6.9,Z0+.15);
  door(0,3.4,4,y0,Z0+1.5);for(const x of[-3.75,3.75])door(x,1.9,3.4,y0,Z0+1.5);for(const x of[-7.4,7.4])add(new THREE.PlaneGeometry(2.4,3.2),SW,x,y0+2.2,Z0+1.46).rotation.y=Math.PI;
  // lower skirt eave all round, then the upper hip-gable roof
  for(const[a,b,c,d]of[[-11.6,11.6,Z0-1.4,Z0+1.4],[-11.6,11.6,Z1-1.4,Z1+1.4]])roof(a,b,c,d,y0+6.4,y0+7.9,.8);
  const r=roof(-9.6,9.6,Z0+.2,Z1-.2,y0+9.4,y0+14,1.4);bx(-8.6,8.6,y0+6.9,y0+9.5,Z0+1.6,Z1-1.6,RED);dragons(0,r.yr+.55,r.zc,4);figures(-9.3,y0+9.6,Z0+.5);figures(9.3,y0+9.6,Z0+.5);
  for(let x=-9;x<=9;x+=1.8)lantern(x,y0+5.6,Z0+.3);
  // corridors (過水廊) linking the courts
  for(const s of[-1,1]){bx(s*10.6-1.2,s*10.6+1.2,y0,y0+4.2,ZF+9,Z1,BRK);roof(s*10.6-1.6,s*10.6+1.6,ZF+9,Z1,y0+4.2,y0+5.4,.2)}
  // incense burner in front of the main hall
  {const o=EK(74);o.cy(0,0,0,.95,.9,.14,0x837f77,18);for(let i=0;i<3;i++){const a=i*2.094;o.lump(Math.cos(a)*.5,.35,Math.sin(a)*.5,.16,.3,.16,0x4a3f28,1)}o.cy(0,.5,0,.5,.8,.5,0x5a4a2c,20);o.cy(0,1,0,.88,.88,.1,0x6b5a34,20);o.cy(0,1.09,0,.72,.72,.02,0xa39d90,18);for(const s of[-1,1])o.rod([s*.86,1,0],[s*1.0,1.5,0],.07,0x6b5a34);sculpt(o,0,y0,Z0-3.5)}col(-1.1,1.1,Z0-4.6,Z0-2.4,0,3)}
 // 後殿 and 護龍 (1991, two storeys)
 {const y0=.75;bx(-14,14,y0,y0+9.5,ZF+29,ZF+38,WLT);for(const y of[y0+4.4,y0+8.8])bx(-14.4,14.4,y,y+.5,ZF+28.6,ZF+38.4,DRED);roof(-14.5,14.5,ZF+28.4,ZF+38.6,y0+9.6,y0+13.2,1.1);
  for(let x=-12;x<=12;x+=4)redcol(x,ZF+28.2,y0+4.4);for(const s of[-1,1]){bx(s*15.5-3.5,s*15.5+3.5,y0,y0+7.6,ZF+10,ZF+29,WLT);roof(s*15.5-3.9,s*15.5+3.9,ZF+10,ZF+29,y0+7.6,y0+10,.5);}}
 // 戲台 stage across the 廟埕, the 天公爐 and gold-paper furnace (金爐)
 {const zs=ZF-28;bx(-5,5,0,1.4,zs-3,zs+3,GRAN);for(const x of[-4.4,4.4])for(const z of[zs+2.4])redcol(x,z,5.6);bx(-5,5,1.4,5.6,zs-3,zs-2.6,RED);roof(-5.6,5.6,zs-3.6,zs+3.6,5.6,8,1);col(-5,5,zs-3,zs+3,0,1.4);}
 {const zb=ZF-7;// 天公爐: three-legged bronze censer with dragon handles under a two-tier pavilion roof on dragon columns
  const o=EK(73),B=0x2e2d2a,H=0x4a4842,A=0x6b5a34;o.cy(0,0,0,1.35,1.25,.16,0x837f77,20);for(let i=0;i<3;i++){const a=i*2.094+.5;o.lump(Math.cos(a)*.62,.5,Math.sin(a)*.62,.2,.4,.2,B,1);o.lump(Math.cos(a)*.74,.24,Math.sin(a)*.74,.24,.12,.24,H,1)}
  o.cy(0,.7,0,.6,.98,.45,B,22);o.cy(0,1.15,0,.98,.92,.34,H,22);o.cy(0,1.49,0,1.08,1.08,.1,B,22);o.cy(0,1.585,0,.9,.9,.02,0x9a9488,22);for(let i=0;i<20;i++){const a=i*.314;o.lump(Math.cos(a)*.99,1.3,Math.sin(a)*.99,.07,.09,.07,i%2?A:H,1)}for(let i=0;i<14;i++)o.rod([Math.cos(i*2.4)*.05*i,1.6,Math.sin(i*2.4)*.045*i],[Math.cos(i*2.4)*.055*i,1.9,Math.sin(i*2.4)*.05*i],.012,0x9a3a28);
  for(const s of[-1,1])for(let i=0;i<16;i++){const t=i/15,a=t*4.2-.6;o.lump(s*(1.12+Math.sin(a)*.26+t*.1),1.0+t*1.1+Math.cos(a)*.12,Math.sin(t*6)*.12,.13-t*.03,.12,.13-t*.03,i%2?H:B,1)}for(const s of[-1,1]){o.lump(s*1.34,2.2,-.05,.15,.16,.22,H,1);for(const q of[-1,1])o.rod([s*1.34+q*.06,2.3,0],[s*1.34+q*.13,2.55,.12],.02,A)}
  for(let i=0;i<6;i++){const a=i*1.047,x=Math.cos(a)*.82,z=Math.sin(a)*.82;o.cy(x,1.59,z,.07,.07,1.15,B,8);for(let j=0;j<9;j++)o.lump(x+Math.cos(j*1.2)*.09,1.7+j*.11,z+Math.sin(j*1.2)*.09,.045,.05,.045,H)}
  for(const[y,r,h]of[[2.74,1.42,.42],[3.42,1.0,.4]]){o.cy(0,y-.08,0,r*.72,r*.72,.12,B,6);o.cy(0,y,0,r,r*.34,h,B,6);for(let i=0;i<6;i++){const a=i*1.047+.0,x=Math.sin(a),z=Math.cos(a);o.rod([x*r*.36,y+h,z*r*.36],[x*r*1.02,y+.03,z*r*1.02],.035,H);o.lump(x*r*1.08,y+.12,z*r*1.08,.07,.14,.07,A,1)}}o.cy(0,3.16,0,.5,.5,.3,H,6);o.lump(0,3.92,0,.16,.2,.16,A,1);o.rod([0,4,0],[0,4.35,0],.03,A);
  sculpt(o,0,0,zb);col(-1.4,1.4,zb-1.4,zb+1.4,0,4);
  const xf=-14,zf=ZF-9;bx(xf-1.4,xf+1.4,0,3.2,zf-1.4,zf+1.4,RED);bx(xf-.6,xf+.6,.8,1.9,zf-1.42,zf-1.4,L(0x1a1a1a));roof(xf-1.9,xf+1.9,zf-1.9,zf+1.9,3.2,4.6,.6);add(new THREE.CylinderGeometry(.35,.4,2,8),RED,xf,5.4,zf);col(xf-1.4,xf+1.4,zf-1.4,zf+1.4,0,4)}
 S.add(G);col(-19.5,19.5,ZF+2.4,20,0,14);
 endXF();
 // name plaque and stage sign in world space
 {const P=(x,y,z)=>{const c=fx.c,s=fx.s,k=fx.k;const xr=(x-0)*k,zr=(z-2)*k;return[fx.tx+xr*c-zr*s,y,fx.tz+xr*s+zr*c]},ry=-Math.atan2(fx.s,fx.c)+Math.PI;
  const a=P(0,.75+5.05,ZF+2.52);textPlane('旱溪媽祖 樂成宮',3.6,.62,'#8a6420','#2a1a08',a[0],a[1],a[2],ry);const b=P(0,.75+7.5,ZF+11.9);textPlane('天上聖母',3,.8,'#1d2a5c','#e8c24a',b[0],b[1],b[2],ry)}}
