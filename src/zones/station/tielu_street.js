// ---------- 臺中轉運中心: open bus floor on columns, GPT elevation (refs/transfer_front.jpg) above the deck, opening for the skybridge ----------
// ---------- 鐵鹿大街：新站一樓、2F 大廳正下方的冷氣美食街（範圍取自 OSM 上 25 家店的標點 x 113–202、z 29–64；東面隔大智北路對 4 號出入口，
// 1 號出入口在街內）。舊版放在站體東邊 x 208–258，壓在大智北路上，已移回站體下。
// Food-court stalls with red name boards along the north wall, shops (MINISO, souvenirs, drinks; the 7-ELEVEN is upstairs on 2F) along the south wall,
// a large brand-directory wall at the west entrance, rows of tables in the middle, glass fronts east/west, escalator to the B1 car park.
{const X0=110,X1=204,Z0=16.2,Z1=68,ZC=(Z0+Z1)/2,H=6,M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.05,...o}),g=new THREE.Group();S.add(g);
 const add=(geo,m,x,y,z,sh=false)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
 const TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const floor=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/1.2),color:0xf3efe8,roughness:.35,metalness:.05}),wall=M(0xe9e6df),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false});
 {const f=new THREE.PlaneGeometry(X1-X0,Z1-Z0);f.rotateX(-Math.PI/2);const uv=f.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(X1-X0),uv.getY(i)*(Z1-Z0));add(f,floor,(X0+X1)/2,.24,(Z0+Z1)/2);add(new THREE.BoxGeometry(X1-X0,.24,Z1-Z0),M(0xd8d4cc),(X0+X1)/2,.11,(Z0+Z1)/2);walkFloor({cx:X0,cz:Z0,ax:1,az:0},0,X1-X0,0,Z1-Z0,.24);WALK[WALK.length-1].ymax=4}// ymax: ignored from the 2F hall above, which keeps its own floor/stair logic// raised slab hides the road/plaza meshes underneath
 add(new THREE.BoxGeometry(X1-X0,.2,Z1-Z0),M(0xf4f4f2,{side:THREE.DoubleSide}),(X0+X1)/2,H+.1,(Z0+Z1)/2);
 {const L=[];for(let x=X0+3;x<X1-2;x+=4)for(let z=Z0+4;z<Z1-3;z+=5)L.push([x,z]);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.05,.25),new THREE.MeshBasicMaterial({color:0xfffaf0}),L.length),M4=new THREE.Matrix4();L.forEach(([x,z],i)=>{M4.makeTranslation(x,H-.03,z);im.setMatrixAt(i,M4)});g.add(im)}
 // long walls (north, south) and glass fronts (west, east) with door gaps
 for(const z of[Z0,Z1]){add(new THREE.BoxGeometry(X1-X0,H,.3),wall,(X0+X1)/2,H/2,z);col(X0,X1,z-.3,z+.3,0,H)}
 for(const x of[X0,X1]){for(const[a,b]of[[Z0,ZC-5],[ZC+5,Z1]]){add(new THREE.BoxGeometry(.06,H,b-a),GL,x,H/2,(a+b)/2);col(x-.2,x+.2,a,b,0,H);for(let z=a;z<=b;z+=1.6)add(new THREE.BoxGeometry(.1,H,.1),M(0x8d959b,{metalness:.6}),x,H/2,z)}
  add(new THREE.BoxGeometry(.3,H-3.2,10),wall,x,3.2+(H-3.2)/2,ZC);add(new THREE.BoxGeometry(2.2,.15,12),M(0xb5121b),x+(x===X0?-1:1),3.25,ZC,true)}
 textPlane('鐵鹿大街 TIELU AVENUE',8,1.8,'#b5121b','#ffffff',X0-.2,4.6,ZC,-Math.PI/2);textPlane('鐵鹿大街 TIELU AVENUE',8,1.8,'#b5121b','#ffffff',X1+.2,4.6,ZC,Math.PI/2);
 // food-court stalls (north wall): counter, back kitchen panel, red name board
 const FOOD=['時懿花雕雞米飯','炸雞洋行','成功牛排','小林煎餅豆燒本舖','台式便當','日式拉麵','牛肉麵','滷肉飯・小吃','港式燒臘','義大利麵'];
 FOOD.forEach((n,i)=>{const x=X0+3+i*4.6,z=Z1-.15;add(new THREE.BoxGeometry(4.4,1.05,1.0),M(0xf2ede4),x+2.2,.53,z-3.2);add(new THREE.BoxGeometry(4.4,.06,1.1),M(0x2f2a26,{roughness:.3}),x+2.2,1.08,z-3.2);
  add(new THREE.BoxGeometry(4.4,3.4,.1),M([0xd9c7a8,0xc9b79b,0xe4d6bf][i%3]),x+2.2,1.7,z-.3);add(new THREE.BoxGeometry(.12,3.6,2.8),wall,x+4.4,1.8,z-1.6);col(x,x+4.4,z-3.75,z-2.65,0,1.1);
  textPlane(n,4.1,.75,'#b5121b','#ffffff',x+2.2,3.4,z-2.68,Math.PI);add(new THREE.BoxGeometry(3.6,.5,.04),M(0x101010,{emissive:0x202020}),x+2.2,2.55,z-.36)});
 // shops (south wall)
 [['MINISO 名創優品','#d71920',8],['太陽堂 太陽餅','#a3262a',8],['伴手禮 Souvenirs','#6d4c41',10],['甜品・飲料 Drinks','#f57c00',8],['麵包・咖啡','#8d6e63',8]].reduce((x,[n,c,w])=>{const z=Z0+.15;
  add(new THREE.BoxGeometry(w-.2,3.2,.08),GL,x+w/2,1.6,z+4);add(new THREE.BoxGeometry(w,.8,.3),M(0xf4f4f2),x+w/2,3.6,z+4);textPlane(n,Math.min(w-.8,n.length*.62),.7,c,'#ffffff',x+w/2,3.6,z+4.17,0);
  for(let k=0;k<3;k++)add(new THREE.BoxGeometry(w-1.4,1.6,.45),M([0xe8e2d6,0xdfe6ea,0xf0e4cf][k]),x+w/2,.8,z+1+k*1.1);add(new THREE.BoxGeometry(.12,H,4),wall,x+w,H/2,z+2);col(x+.1,x+w-.1,z+3.9,z+4.1,0,3.2);return x+w},X0+2);
 // brand directory wall at the west entrance (four rows: food court in red, own shops, souvenirs, sweets & drinks)
 {const c=document.createElement('canvas');c.width=1024;c.height=512;const k=c.getContext('2d');k.fillStyle='#f6f3ee';k.fillRect(0,0,1024,512);const rows=[['#b5121b',10],['#333a40',8],['#6d4c41',9],['#f57c00',10]];
  rows.forEach(([cc,n],r)=>{for(let i=0;i<n;i++){k.fillStyle=cc;const w=(1024-40)/n-8;k.fillRect(20+i*(w+8),30+r*118,w,96);k.fillStyle='#fff';k.font='bold 22px sans-serif';k.textAlign='center';k.fillText(['美食','店家','伴手禮','甜品'][r],20+i*(w+8)+w/2,30+r*118+58)}});
  k.fillStyle='#b5121b';k.font='bold 26px sans-serif';k.textAlign='left';const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});
  add(new THREE.PlaneGeometry(9,4.5),m,X0+.4,3.2,ZC+12).rotation.y=Math.PI/2}
 // tables and chairs
 {const T=[],Cs=[];for(let x=X0+6;x<X1-6;x+=3.2)for(let z=Z0+9;z<Z1-8;z+=2.8){if(x>X1-14&&z>Z1-16)continue;T.push([x,z]);Cs.push([x,z-.75],[x,z+.75])}
  const it=(geo,m,L,y)=>{const im=new THREE.InstancedMesh(geo,m,L.length),M4=new THREE.Matrix4();L.forEach(([x,z],i)=>{M4.makeTranslation(x,y,z);im.setMatrixAt(i,M4)});im.castShadow=true;g.add(im)};
  it(new THREE.BoxGeometry(1.2,.05,.8),M(0xc9a27a,{roughness:.5}),T,.75);it(new THREE.CylinderGeometry(.05,.05,.72,8),M(0x333333,{metalness:.6}),T,.37);it(new THREE.BoxGeometry(.45,.45,.45),M(0x2f4d7a),Cs,.23)}
 // escalator pair down to the B1 car park (north-east corner) inside a glass-railed opening
 {const ex=X1-12,ez=Z1-9;add(new THREE.BoxGeometry(9,.1,4.4),M(0x0d0f12),ex,-.05,ez);for(const o of[-1,1]){const t=ESCSTEP.clone();t.needsUpdate=true;t.repeat.set(4,1);const s=add(new THREE.BoxGeometry(8.5,.06,1.1),new THREE.MeshStandardMaterial({map:t,metalness:.5,roughness:.5}),ex,-1.6,ez+o*.75);s.rotation.z=-.5}
  for(const z of[ez-2.3,ez+2.3]){add(new THREE.BoxGeometry(9,1.1,.05),GL,ex,.55,z);col(ex-4.5,ex+4.5,z-.15,z+.15,0,1.1)}add(new THREE.BoxGeometry(.05,1.1,4.6),GL,ex+4.5,.55,ez);col(ex+4.4,ex+4.6,ez-2.3,ez+2.3,0,1.1);col(ex-4.6,ex-4.4,ez-2.3,ez+2.3,0,1.1);
  textPlane('B1 停車場 Parking ↓',4.2,.6,'#0b4f9c','#ffffff',ex,2.6,ez-2.4,0)}}
