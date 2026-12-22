// ---------- 新站西端入口：站前廣場 → 2F 大廳。Wide stairs, a glass lift and an outdoor escalator pair side by side (photos of the
// station; OSM escalators 1004874772 up / 1004874773 down), rising north-east through the opening in the west end into the 2F hall.
{const O=[89.2,-5.8],D=[0.911,0.413],FR={cx:O[0],cz:O[1],ax:D[0],az:D[1]},N=[-D[1],D[0]],RUN=8/Math.tan(Math.PI/6),H=L2;
 const g=new THREE.Group();g.position.set(O[0],0,O[1]);g.rotation.y=Math.atan2(-D[1],D[0]);S.add(g);// local x = t (up the flight), local z = o
 const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,...o}),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const ang=Math.atan2(H,RUN),len=Math.hypot(RUN,H),seg=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),m);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(c)};
 const HR=M(0x1d1f22),steel=M(0x9aa1a6,{metalness:.6,roughness:.35}),stone=M(0xc9c5bc,{roughness:.85}),truss=M(0x7b8186,{metalness:.5,roughness:.45});
 // 第 7 號出入口 (refs/station_exit7_escalators_2020.jpg), seen from the plaza, left to right: a sloped board-formed concrete cheek wall,
 // the narrow stair (lit stainless handrail), a low concrete divider, then the up/down escalator pair with glass balustrades, stainless
 // skirts and stainless newel posts at the foot; a concrete lift tower with a glass front stands at the top on the stair side.
 const TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const conc=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),color:0xb4b5b0,roughness:.9}),gstone=M(0x8f918e,{roughness:.85}),stain=M(0xc3c7ca,{metalness:.75,roughness:.28});
 const steps=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});steps.wrapS=THREE.RepeatWrapping;steps.repeat.set(len/2,1);
 const SM=new THREE.MeshStandardMaterial({map:steps,roughness:.5,metalness:.5}),LED=new THREE.MeshBasicMaterial({color:0xf4f8ff});
 const SW=[.2,2.8],DV=[2.8,3.2],ES=[3.9,5.28];// stair, divider, escalator centre lines (o; + is to the right looking up)
 // cheek wall (left of the stair): 0.4 m thick, 1.1 m above the pitch line, concrete
 add(new THREE.BoxGeometry(len,1.6,.4),conc,RUN/2,H/2+.3,SW[0]-.2,ang);ocol(FR,0,RUN,SW[0]-.4,SW[0],0,H+1.2);
 // stair (grey stone treads, 0.16 m risers) with a stainless handrail and LED strip on the wall side
 {const n=Math.round(H/.16),d=RUN/n;for(let i=0;i<n;i++){const y=(i+1)/n*H;add(new THREE.BoxGeometry(d+.02,.32,SW[1]-SW[0]),gstone,(i+.5)*d,y-.16,(SW[0]+SW[1])/2)}walkStair(FR,0,RUN,SW[0],SW[1],0,H);
  seg([0,.95,SW[0]+.08],[RUN,H+.95,SW[0]+.08],.035,stain);seg([0,.9,SW[0]+.03],[RUN,H+.9,SW[0]+.03],.015,LED);seg([0,.95,SW[1]-.1],[RUN,H+.95,SW[1]-.1],.035,stain)}
 // low concrete divider between the stair and the escalators
 add(new THREE.BoxGeometry(len,1.2,DV[1]-DV[0]),conc,RUN/2,H/2+.1,(DV[0]+DV[1])/2,ang);ocol(FR,0,RUN,DV[0],DV[1],0,H+1.1);
 // escalators: tread band, grey truss, glass balustrades either side of each, black handrails, stainless skirt panel under the outer side
 for(const o of ES){add(new THREE.BoxGeometry(len,.06,1.0),SM,RUN/2,H/2+.25,o,ang);add(new THREE.BoxGeometry(len+1.2,.9,1.3),truss,RUN/2,H/2-.3,o,ang);walkStair(FR,0,RUN,o-.5,o+.5,0,H);
  for(const s of[-.62,.62]){add(new THREE.BoxGeometry(len+.6,.85,.03),GL,RUN/2,H/2+.75,o+s,ang);seg([-.3,1.08,o+s],[RUN+.3,H+1.08,o+s],.05,HR);seg([-.3,.12,o+s],[RUN+.3,H+.12,o+s],.06,stain)}}
 add(new THREE.BoxGeometry(len+1.2,1.1,.06),stain,RUN/2,H/2-.55,ES[1]+.68,ang);ocol(FR,-.5,RUN+.5,ES[1]+.6,ES[1]+.8,0,H+1.2);
 // stainless newel posts / gates at the foot of each escalator
 for(const o of ES)for(const s of[-.62,.62]){add(new THREE.BoxGeometry(.16,1.05,.16),stain,-1.2,.53,o+s);add(new THREE.BoxGeometry(.03,.8,.9),GL,-1.2,.5,o+s*(s<0?1:1)-(s<0?-.0:0)).visible=false}
 for(const o of ES){add(new THREE.BoxGeometry(1.1,.9,.03),GL,-1.75,.5,o-.62);add(new THREE.BoxGeometry(1.1,.9,.03),GL,-1.75,.5,o+.62)}
 // lift: board-formed concrete tower with a full-height glass front, at the head of the stair on the left
 {const t0=RUN-2.2,t1=RUN+1.2,o0=-3.4,o1=-.4,oc=(o0+o1)/2;for(const[a,b,c,d,y0,y1]of[[t0,t1,o0,o0+.2,0,H+4.6],[t0,t1,o1-.2,o1,0,H+4.6],[t1-.2,t1,o0,oc-LDW,0,H+4.6],[t1-.2,t1,oc+LDW,o1,0,H+4.6],[t1-.2,t1,oc-LDW,oc+LDW,0,H],[t1-.2,t1,oc-LDW,oc+LDW,H+LDH,H+4.6],[t0,t0+.2,o0,oc-LDW,0,H+4.6],[t0,t0+.2,oc+LDW,o1,0,H+4.6],[t0,t0+.2,oc-LDW,oc+LDW,LDH,H+4.6],[t0,t1,o0,o1,H+4.4,H+4.6]])add(new THREE.BoxGeometry(b-a,y1-y0,d-c),conc,(a+b)/2,(y0+y1)/2,(c+d)/2);
  lift({cx:O[0]+D[0]*(t0+t1)/2+N[0]*oc,cz:O[1]+D[1]*(t0+t1)/2+N[1]*oc,ax:D[0],az:D[1]},(t1-t0)/2,(o1-o0)/2,[{y:0,v:.1,side:-1},{y:H,v:.09,side:1}]);walkFloor(FR,t1-.1,t1+1.6,o0,o1+.1,H);WALK[WALK.length-1].ymax=11.5;add(new THREE.BoxGeometry(1.6,.3,o1-o0+.1),M(0xdedcd6,{roughness:.8}),t1+.8,H-.07,oc);
  add(new THREE.BoxGeometry(.04,H+3.6-LDH,o1-o0-.7),M(0x6f8d99,{roughness:.08,metalness:.3}),t0-.02,(H+3.6+LDH)/2+.3,oc)}
 // one walkable strip across both escalators and the skirt between them
 walkStair(FR,0,RUN,SW[1],5.95,0,H);
 // landing slab into the hall (covers the part of the 2F opening beyond the flights)
 add(new THREE.BoxGeometry(5,.4,6.6),M(0xdedcd6,{roughness:.8}),RUN+2.5,H-.2,2.9);walkFloor(FR,RUN-.05,RUN+5,-.4,6.2,H);}

CLERKS.forEach(c=>{c[0]+=SDX;c[1]+=SDZ});SHOPR.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});STAIRS.forEach(r=>{r.x0+=SDX;r.x1+=SDX;r.z0+=SDZ;r.z1+=SDZ});OPEN.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});
// skybridge from the 臺中轉運中心 (2026) across 建國路 → station 2F near exit 5. As built (photos, Nov 2026): open-sided, light-grey vertical-bar
// railings, white round Y-columns carrying a light metal roof with a clear skylight strip down the middle, grey paving; it runs level
// straight into the 2F hall with no door (the photo facade is clipped open over it in new_station.js).
{const bx0=SKYB[0]+SDX,bx1=SKYB[1]+SDX,z0=SKYZ+SDZ,z1=71+SDZ,G=C(0xb9bab6),W0=C(0xf1f2f0),RL=C(0xd4d7d9);
 const xm=(bx0+bx1)/2;box(bx0-.5,xm-1,12.1,12.3,z0,z1,W0,'plain');box(xm+1,bx1+.5,12.1,12.3,z0,z1,W0,'plain');box(xm-1,xm+1,12.24,12.26,z0,z1,WHITE,{s:'glass',k:'py'});
 // (the last stretch runs over the 2F station-front deck: open to it on both sides, no railings)
 const wm=new THREE.MeshStandardMaterial({color:0xf4f5f3,roughness:.4,metalness:.3}),cyl=(x0,y0,z,x1,y1,r)=>{const A=new THREE.Vector3(x0,y0,z),B=new THREE.Vector3(x1,y1,z),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),12),wm);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());m.castShadow=true;S.add(m)};
 for(let z=z0+3;z<z1-1;z+=8)for(const[x,s]of[[bx0+.3,1],[bx1-.3,-1]]){cyl(x,L2+.09,z,x,10.6,.16);cyl(x,10.6,z,x-s*.3,12.1,.1);cyl(x,10.6,z,x+s*1.4,12.1,.1);col(x-.2,x+.2,z-.2,z+.2,L2,12.1)}
 for(const z of[z0+7,z1-7])for(const x of[bx0+.6,bx1-.6]){box(x-.45,x+.45,0,L2-.5,z-.45,z+.45,C(0xd9d7d0),'plain');col(x-.55,x+.55,z-.55,z+.55,0,L2-.5)}}
