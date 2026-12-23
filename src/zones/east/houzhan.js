await LOAD.step(.5,'蓋東區');
// ---------- 後站: 20號倉庫群 (臺中驛第二貨物倉庫群, 1917–19)・綠空鐵道・舊臺中後站 (refs/houzhan_gpt_warehouse.png, 臺中市文化資產處 survey via ChatGPT) ----------
const HZP=[];{const NB=name=>WORLD.buildings.find(b=>b.n===name),bbx=p=>[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))];
 // textures: one 4 m brick bay (old red brick, mortar, pilaster, barred high window, whitewash patches), dark grey tiles, steel sliding door, cream plaster for the back station
 const brickT=ctex(256,256,(k)=>{k.fillStyle='#8f4f3a';k.fillRect(0,0,256,256);for(let y=0;y<256;y+=8){for(let x=(y/8%2)*8-8;x<256;x+=16){const v=(Math.sin(x*12.9+y*7.1)*43758)%1,c=130+Math.abs(v)*40|0;k.fillStyle=`rgb(${c+20},${c*.52|0},${c*.38|0})`;k.fillRect(x+1,y+1,14,6)}}
   k.fillStyle='rgba(225,220,205,.35)';k.fillRect(60,150,120,70);k.fillRect(30,40,40,60);k.fillStyle='#7a3f2e';k.fillRect(0,0,22,256);k.fillStyle='rgba(0,0,0,.25)';k.fillRect(22,0,4,256);
   k.fillStyle='#b7b2a6';k.fillRect(88,46,86,8);k.fillRect(88,108,86,8);k.fillStyle='#2b2f33';k.fillRect(94,54,74,54);k.fillStyle='#6d7276';for(let x=100;x<168;x+=10)k.fillRect(x,54,3,54);
   k.fillStyle='#7c7a74';k.fillRect(0,236,256,20)});
 const tileT=ctex(128,128,(k)=>{k.fillStyle='#57595a';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=16){k.fillStyle='#3f4142';k.fillRect(0,y,128,3);for(let x=(y/16%2)*10;x<128;x+=20){k.fillStyle='#4a4c4d';k.fillRect(x,y+3,2,13)}}});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#8a9096';k.fillRect(0,0,128,128);k.fillStyle='#6f757b';for(let x=4;x<128;x+=12)k.fillRect(x,0,3,128);k.fillStyle='rgba(120,70,40,.35)';k.fillRect(0,90,128,38);k.fillStyle='#55595d';k.fillRect(62,0,4,128)});
 const plasT=ctex(256,128,(k)=>{k.fillStyle='#ebe3cc';k.fillRect(0,0,256,128);k.fillStyle='#9a978f';k.fillRect(0,108,256,20);k.fillStyle='#868379';for(let y=112;y<128;y+=5)k.fillRect(0,y,256,1);
   k.fillStyle='#f6f2e4';k.fillRect(70,30,116,64);k.fillStyle='#4a5763';k.fillRect(76,36,50,52);k.fillRect(130,36,50,52);k.fillStyle='#dcd6c2';k.fillRect(126,36,4,52)});
 // 20 號: weathered cream stucco over the brick, dark timber windows (docs/quality/refs/stock20.jpg)
 const stucT=ctex(256,256,(k)=>{k.fillStyle='#d9d3c2';k.fillRect(0,0,256,256);for(let i=0;i<90;i++){const v=Math.abs(Math.sin(i*91.7)*43758)%1,w=Math.abs(Math.sin(i*37.3)*24634)%1;k.fillStyle=i%3?'rgba(120,112,95,.07)':'rgba(255,252,240,.14)';k.fillRect(v*256,w*256,10+v*40,14+w*46)}
   for(let i=0;i<14;i++){const v=Math.abs(Math.sin(i*17.1)*9631)%1;k.fillStyle='rgba(84,76,62,.14)';k.fillRect(v*256,0,3+v*3,60+v*110)}k.fillStyle='#c8c1ae';k.fillRect(0,0,20,256);k.fillStyle='rgba(0,0,0,.14)';k.fillRect(20,0,3,256);k.fillStyle='#8d8779';k.fillRect(0,232,256,24);
   k.fillStyle='#b9b2a0';k.fillRect(90,50,82,62);k.fillStyle='#23282b';k.fillRect(95,55,72,52);k.fillStyle='#4b5357';for(let x=106;x<166;x+=12)k.fillRect(x,55,3,52)}),MST=new THREE.MeshLambertMaterial({map:stucT,side:THREE.DoubleSide}),MSP=new THREE.MeshLambertMaterial({color:0xd6d0be,side:THREE.DoubleSide});
 // gable end carried up as a parapet above the roof, seen from outside at x (dir = ±1)
 const parapet=(x,dir,z0,z1,h,r)=>{const zc=(z0+z1)/2,o=.8,X=x+dir*.35,pts=[[z0-.5,0],[z0-.5,h+o],[z0+1.6,h+o+.25],[zc-1.8,r+o],[zc+1.8,r+o],[z1-1.6,h+o+.25],[z1+.5,h+o],[z1+.5,0]];const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false});g.rotateY(-Math.PI/2);
  const m=new THREE.Mesh(g,MSP);m.position.x=dir>0?X:x;m.castShadow=m.receiveShadow=true;S.add(m);
  // entrance: black steel surround, awning, round number plate
  const f=X+dir*.02,bx=(z2,z3,y0,y1,d,c)=>box(Math.min(f,f+dir*d),Math.max(f,f+dir*d),y0,y1,z2,z3,C(c),'plain');bx(zc-2.2,zc+2.2,0,3.7,.06,0x1c1d1f);bx(zc-1.5,zc+1.5,0,3,.09,0x3d4a50);bx(zc-.05,zc+.05,0,3,.12,0x111111);bx(zc-3,zc+3,3.75,3.9,1.5,0x202224);
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.08,24),new THREE.MeshLambertMaterial({color:0x2b2a28}));d.rotation.z=Math.PI/2;d.position.set(f+dir*.04,h+2,zc);S.add(d);textPlane('20',.85,.7,'#2b2a28','#d8d2c0',f+dir*.1,h+2,zc,dir*Math.PI/2);
  bx(z0+.9,z0+2,1.2,2.5,.05,0x23282b);bx(z1-2,z1-.9,1.2,2.5,.05,0x23282b)};
 const MW=new THREE.MeshLambertMaterial({map:brickT,side:THREE.DoubleSide}),MR=new THREE.MeshLambertMaterial({map:tileT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),MP=new THREE.MeshLambertMaterial({map:plasT,side:THREE.DoubleSide}),MS=new THREE.MeshLambertMaterial({color:0x8e959b,side:THREE.DoubleSide});
 const B={},buf=m=>B[m.uuid]||(B[m.uuid]={m,p:[],u:[]});
 const q4=(m,a,b,c,d,U=1,V=1)=>{const o=buf(m);o.p.push(...a,...b,...c,...a,...c,...d);o.u.push(0,0,U,0,U,V,0,0,U,V,0,V)},tri=(m,a,b,c,U,V)=>{const o=buf(m);o.p.push(...a,...b,...c);o.u.push(0,0,U,0,U/2,V)};
 // walls of an axis-aligned block: brick bays every 4 m
 const walls=(m,x0,x1,z0,z1,y0,y1,bay=4)=>{const H=(y1-y0)/bay;for(const[a,b]of[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);q4(m,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],L/bay,H)}};
 // gable roof along x or z with eave overhang; gable ends in the wall material
 const gable=(x0,x1,z0,z1,h,r,alongX,wm,rm=MR,ov=.6)=>{if(alongX){const zc=(z0+z1)/2;for(const[e,s]of[[z0-ov,-1],[z1+ov,1]]){const L=Math.hypot(r-h+ov*.6,(z1-z0)/2+ov);q4(rm,[x0-ov,h-ov*.6,e],[x1+ov,h-ov*.6,e],[x1+ov,r,zc],[x0-ov,r,zc],(x1-x0)/3,L/3)}for(const x of[x0,x1])tri(wm,[x,h,z0],[x,h,z1],[x,r,zc],(z1-z0)/4,(r-h)/4)}
  else{const xc=(x0+x1)/2;for(const e of[x0-ov,x1+ov]){const L=Math.hypot(r-h+ov*.6,(x1-x0)/2+ov);q4(rm,[e,h-ov*.6,z0-ov],[e,h-ov*.6,z1+ov],[xc,r,z1+ov],[xc,r,z0-ov],(z1-z0)/3,L/3)}for(const z of[z0,z1])tri(wm,[x0,h,z],[x1,h,z],[xc,r,z],(x1-x0)/4,(r-h)/4)}};
 // north (track-side) face: steel sliding doors, raised loading platform; collider
 const fittings=(x0,x1,z0,z1,doorStep=8)=>{for(let x=x0+3;x+3.2<x1-1;x+=doorStep)q4(MD,[x,.9,z0-.04],[x+3.2,.9,z0-.04],[x+3.2,3.6,z0-.04],[x,3.6,z0-.04]);
  box(x0,x1,0,.9,z0-1.3,z0,C(0xa8a49a),'plain');col(x0,x1,z0-1.3,z1,0,7);for(let x=x0+2;x<x1;x+=12)if(x+1.2<x1){q4(MD,[x,.9,z1+.04],[x+2.4,.9,z1+.04],[x+2.4,3.3,z1+.04],[x,3.3,z1+.04])}};
 const WHS=[];
 for(let n=20;n<=27;n++){const b=NB(n+'號倉庫');if(!b)continue;const[x0,x1,z0,z1]=bbx(b.p);
  if(n===20){// L-shaped: main hall along the track (steel trusses, ~40 m) + a shorter wing to the south-east
   walls(MST,-106.5,-65,56,73.5,0,4);gable(-106.5,-65,56,73.5,4,8.6,true,MST);parapet(-65,1,56,73.5,4,8.6);parapet(-106.5,-1,56,73.5,4,8.6);fittings(-106.5,-65,56,73.5,7);walls(MST,-77.5,-65,73.5,84.4,0,3.6);gable(-77.5,-65,73.5,84.4,3.6,6.6,false,MST);col(-77.5,-65,73.5,84.4,0,7);WHS.push([-85.75,64.75]);continue}
  if(n===22){// rebuilt as a two-storey steel shed
   walls(MS,x0,x1,z0,z1,0,7.6);gable(x0,x1,z0,z1,7.6,9.4,true,MS,MS,.4);fittings(x0,x1,z0,z1,6);continue}
  const w=z1-z0,h=3.6,r=h+w/2*Math.tan(28*Math.PI/180);walls(MW,x0,x1,z0,z1,0,h);gable(x0,x1,z0,z1,h,r,true,MW);fittings(x0,x1,z0,z1,n===26||n===27?8:6.5);WHS.push([(x0+x1)/2,(z0+z1)/2])}
 // ornamental signs on the 20 號 hall front
 textPlane('20號倉庫',3.4,.9,'#3b2b22','#f1e6cf',-92,3.1,55.9,Math.PI);textPlane('Stock 20',2.6,.6,'#1f1f1f','#f4f0e6',-72,3.1,57.2,Math.PI);
 // 舊臺中後站 (中南驛): single storey, 22.4 × 8.2 m, walls 4.25 m, hipped dark-grey tile roof, front portico toward 復興路; additions to the west and north
 {const x0=-49.6,x1=-27.4,z0=88,z1=96.2,h=4.25,r=6.05,ov=.7;walls(MP,x0,x1,z0,z1,0,h,5.5);
  const hz=(z1-z0)/2+ov,zc=(z0+z1)/2,rx0=x0+hz,rx1=x1-hz,E=[[x0-ov,z0-ov],[x1+ov,z0-ov],[x1+ov,z1+ov],[x0-ov,z1+ov]],y=h-.4;
  q4(MR,[E[0][0],y,E[0][1]],[E[1][0],y,E[1][1]],[rx1,r,zc],[rx0,r,zc],8,2);q4(MR,[E[2][0],y,E[2][1]],[E[3][0],y,E[3][1]],[rx0,r,zc],[rx1,r,zc],8,2);tri(MR,[E[1][0],y,E[1][1]],[E[2][0],y,E[2][1]],[rx1,r,zc],3,2);tri(MR,[E[3][0],y,E[3][1]],[E[0][0],y,E[0][1]],[rx0,r,zc],3,2);
  col(x0,x1,z0,z1,0,7);
  // portico: posts + flat canopy, blue name board, entrance
  box(-46,-31,3.3,3.55,z1,z1+3,C(0xe6dfc9),'plain');for(let x=-45.6;x<=-31;x+=3.6){box(x-.18,x+.18,0,3.3,z1+2.7,z1+3.06,C(0xd8d0b8),'plain');col(x-.2,x+.2,z1+2.7,z1+3.1,0,3.3)}
  box(-41,-35.5,0,3,z1-.02,z1+.02,C(0x3a3f44),'plain');textPlane('臺中後站',5.2,.9,'#1f4e9c','#ffffff',-38.2,4.0,z1+3.08,0);
  // additions: west wing and north annex, flat roofs
  walls(MP,-56.9,-49.6,85,98,0,3.6,5.5);box(-57.2,-49.6,3.6,3.8,84.7,98.3,C(0x8b8c88),'plain');col(-56.9,-49.6,85,98,0,4);
  walls(MP,-39,-30.2,72.4,88,0,3.4,5.5);box(-39.3,-29.9,3.4,3.6,72.1,88,C(0x8b8c88),'plain');col(-39,-30.2,72.4,88,0,4);
  // forecourt: paving, bike racks
  fillPoly([[-58,98.5],[-26,98.5],[-26,108],[-58,108]],.07,'plaza');for(let x=-56;x<-48;x+=.9)box(x,x+.06,0,.8,101,102.6,C(0x6b7075),'plain')}
 // 綠空鐵道 strip between the viaduct and the warehouse lane: preserved track (ballast, sleepers, rails) half under the deck edge, grass with ornamental grasses, weathering-steel fence, lamps, benches
 {const P=[];for(let x=-250;x<=-62;x+=4){const d=ELINE.deckZ(x);if(d)P.push([x,d[1]-.8])}
  ribbon(P,3,.1,'gravel');for(const o of[-.54,.54])ribbon(P,.08,.24,'plain',C(0x8a7a6c),o);
  for(let i=0;i<P.length-1;i++){const[x,z]=P[i],[x2,z2]=P[i+1];for(let t=0;t<1;t+=.17){const sx=x+(x2-x)*t,sz=z+(z2-z)*t;box(sx-.1,sx+.1,.08,.18,sz-1,sz+1,C(0x5d4f43),'plain')}}
  const lane=x=>x>-214?51.6:60.2;
  for(let i=0;i<P.length-1;i++){const[x,z]=P[i],[x2,z2]=P[i+1],a=z+1.6,b=lane(x),a2=z2+1.6,b2=lane(x2);if(b-a>.5&&b2-a2>.5)quadOut('grass',[[x,.09,a],[x2,.09,a2],[x2,.09,b2],[x,.09,b]],[x,-5,a],[0,0,1,1],WHITE)}
  for(let x=-246;x<-64;x+=7){const d=ELINE.deckZ(x);if(!d)continue;const z=d[1]+1.2,b=lane(x);if(b-z<1)continue;TREES.push([x+1.5,z+(b-z)/2,.35+Math.abs(Math.sin(x))*.15])}
  for(let x=-240;x<-66;x+=26){const d=ELINE.deckZ(x);if(!d||lane(x)-d[1]<5)continue;LAMPS.push([x,lane(x)-1.2,Math.PI])}
  for(let x=-236;x<-70;x+=34){const z=lane(x)-.9;box(x-.9,x+.9,.42,.5,z-.25,z+.25,C(0x7b5a3c),'plain');for(const dx of[-.75,.75])box(x+dx-.05,x+dx+.05,0,.42,z-.2,z+.2,C(0x3d3f42),'plain');col(x-.9,x+.9,z-.3,z+.3,0,.6)}
  // low weathering-steel rail fence along the walk
  ribbon(P,.06,1,'plain',C(0x8a4b2a),1.7)}
 HZP.push(['舊臺中後站','2016 年新站啟用前的後站站房：一層樓、四坡灰瓦屋頂的戰後小車站，面向復興路，現在是歷史建築。',[-38,3,92],[25,18,45],26]);
 HZP.push(['綠空鐵道1908','鐵路高架化後，舊平面鐵道改造的線形公園，保留舊鐵軌與枕木，緊鄰 20 號倉庫群。',[-150,1,50],[-30,14,40],34]);
 for(const k in B){const o=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}}
