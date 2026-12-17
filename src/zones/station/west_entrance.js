// ---------- 新站西端入口：站前廣場 → 2F 大廳。Wide stairs, a glass lift and an outdoor escalator pair side by side (photos of the
// station; OSM escalators 1004874772 up / 1004874773 down), rising north-east through the opening in the west end into the 2F hall.
{const O=[89.2,-5.8],D=[0.911,0.413],FR={cx:O[0],cz:O[1],ax:D[0],az:D[1]},N=[-D[1],D[0]],RUN=8/Math.tan(Math.PI/6),H=L2;
 const g=new THREE.Group();g.position.set(O[0],0,O[1]);g.rotation.y=Math.atan2(-D[1],D[0]);S.add(g);// local x = t (up the flight), local z = o
 const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,...o}),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const ang=Math.atan2(H,RUN),len=Math.hypot(RUN,H),seg=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),m);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(c)};
 const HR=M(0x1d1f22),steel=M(0x9aa1a6,{metalness:.6,roughness:.35}),stone=M(0xc9c5bc,{roughness:.85}),truss=M(0x7b8186,{metalness:.5,roughness:.45});
 // escalator pair (up at o 0, down at o -1.38): grey truss under the steps, glass balustrades, black handrails
 const steps=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});steps.wrapS=THREE.RepeatWrapping;steps.repeat.set(len/2,1);
 const SM=new THREE.MeshStandardMaterial({map:steps,roughness:.5,metalness:.5});
 for(const o of[0,-1.38]){add(new THREE.BoxGeometry(len,.06,1.0),SM,RUN/2,H/2+.25,o,ang);add(new THREE.BoxGeometry(len+1.2,.9,1.25),truss,RUN/2,H/2-.3,o,ang);walkStair(FR,0,RUN,o-.5,o+.5,0,H)}
 for(const o of[-2.05,.69]){add(new THREE.BoxGeometry(len,.85,.03),GL,RUN/2,H/2+.75,o,ang);seg([0,1.08,o],[RUN,H+1.08,o],.045,HR);ocol(FR,-.5,RUN+.5,o-.08,o+.08,0,H+1.2)}
 add(new THREE.BoxGeometry(len,.85,.03),GL,RUN/2,H/2+.75,-.69,ang);seg([0,1.08,-.69],[RUN,H+1.08,-.69],.045,HR);
 // glass lift between the escalators and the stairs
 add(new THREE.BoxGeometry(2.2,H+3.2,2.2),GL,5.5,(H+3.2)/2,2.1);add(new THREE.BoxGeometry(2.4,.3,2.4),steel,5.5,H+3.3,2.1);for(const[a,b]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])add(new THREE.BoxGeometry(.1,H+3.2,.1),steel,5.5+a,(H+3.2)/2,2.1+b);
 ocol(FR,4.4,6.6,1.0,3.2,0,H+3.4);
 // wide stone stairs (o 3.4 .. 8.6) with a mid handrail and side cheek walls
 {const n=Math.round(H/.16),d=RUN/n;for(let i=0;i<n;i++){const y=(i+1)/n*H;add(new THREE.BoxGeometry(d+.02,.32,5.2),stone,(i+.5)*d,y-.16,6)}walkStair(FR,0,RUN,3.4,8.6,0,H);
  for(const o of[3.25,8.75]){add(new THREE.BoxGeometry(len,.9,.3),stone,RUN/2,H/2+.2,o,ang);ocol(FR,0,RUN,o-.15,o+.15,0,H+1.1)}seg([0,1,6],[RUN,H+1,6],.04,steel);for(const o of[3.25,8.75])seg([0,1.25,o],[RUN,H+1.25,o],.04,steel)}
 // landing slab into the hall (covers the part of the 2F opening beyond the flights)
 add(new THREE.BoxGeometry(5,.4,11.2),M(0xdedcd6,{roughness:.8}),RUN+2.5,H-.2,3.3);walkFloor(FR,RUN-.05,RUN+5,-2.3,8.9,H);}

CLERKS.forEach(c=>{c[0]+=SDX;c[1]+=SDZ});SHOPR.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});STAIRS.forEach(r=>{r.x0+=SDX;r.x1+=SDX;r.z0+=SDZ;r.z1+=SDZ});OPEN.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});
// skybridge from the transfer centre's north tip across 建國路, landing on the station's 2F hall through the fascia
{const bx0=SKYB[0]+SDX,bx1=SKYB[1]+SDX,z0=SKYZ+SDZ,z1=71+SDZ,G=C(0xdedcd6);box(bx0,bx1,L2-.5,L2+.09,z0,z1,G,{s:'plain',t:'floor'});box(bx0-.2,bx1+.2,12.1,12.6,z0,z1,C(0xf4f4f2),'plain');
 for(const x of[bx0,bx1-.15]){box(x,x+.15,L2+.09,12.1,z0,z1,WHITE,{s:'glass',k:'py'});box(x,x+.15,L2+.09,L2+1.1,z0,z1,C(0xc9ccce),'plain');col(x,x+.15,z0,z1,L2,12.1)}
 for(let z=z0+1;z<z1;z+=4)for(const x of[bx0,bx1-.15])box(x,x+.15,L2+.09,12.1,z-.06,z+.06,C(0xbfc3c6),'plain');
 for(const z of[z0+7,z1-7])for(const x of[bx0+.6,bx1-.6]){box(x-.45,x+.45,0,L2-.5,z-.45,z+.45,C(0xd9d7d0),'plain');col(x-.55,x+.55,z-.55,z+.55,0,L2-.5)}}
