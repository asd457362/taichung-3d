// ---------- working lifts: walk in, the doors close and the cab takes you to the other floor ----------
// lift(frame, half length t, half width o, stops): frame origin = middle of the shaft, t along (ax,az). stops: [{y: walking height, v: visible floor above y, side: -1 | 1 | 0 = both t ends}]
// The shaft's walls are drawn by whoever places the lift; this file owns the cab, the door leaves, the colliders and the ride itself.
const LIFTS=[],LDW=.6,LDH=2.2,LWT=.2;// half door width, door height, shaft wall thickness
function lift(f,ht,ho,stops){const L={f,ht,ho,stops,at:0,to:0,y:stops[0].y,v:stops[0].v||0,open:0,wait:0,rode:false,rider:false,side:0,doors:[]},y0=Math.min(...stops.map(s=>s.y))-.1,y1=Math.max(...stops.map(s=>s.y))+3;
 for(const s of[-1,1])ocol(f,-ht,ht,s>0?ho-LWT:-ho,s>0?ho:-ho+LWT,y0,y1);
 for(const e of[-1,1]){const a=e>0?ht-LWT:-ht,b=e>0?ht:-ht+LWT;ocol(f,a,b,-ho,-LDW,y0,y1);ocol(f,a,b,LDW,ho,y0,y1);
  stops.forEach((s,i)=>{ocol(f,a,b,-LDW,LDW,s.y-.1,s.y+3);if(!s.side||s.side===e)L.doors.push({i,e,c:OCOL[OCOL.length-1],y0:s.y-.1})})}
 LIFTS.push(L);return L}
const liftIn=(L,x,z)=>{const[t,o]=fLoc(L.f,x,z);return Math.abs(t)<L.ht&&Math.abs(o)<L.ho};
function liftGround(x,z,cy){for(const L of LIFTS)if(Math.abs(cy-L.y)<1.3&&liftIn(L,x,z))return L.y;return null}
function liftStep(dt){for(const L of LIFTS){const[t,o]=fLoc(L.f,pos.x,pos.z),far=Math.hypot(Math.max(0,Math.abs(t)-L.ht),o)>12;if(far&&L.at===L.to&&!L.open)continue;
  const inside=Math.abs(t)<L.ht-LWT-.05&&Math.abs(o)<L.ho&&Math.abs(pos.y-L.y)<.9;
  const at=(i,r)=>{const s=L.stops[i];return Math.abs(pos.y-s.y)<1.2&&Math.abs(o)<r&&L.doors.some(d=>d.i===i&&t*d.e>0&&t*d.e<L.ht+r)};
  if(L.at!==L.to){if(L.open>0){L.open=Math.max(0,L.open-dt/.6);if(L.rider&&!inside)L.to=L.at}// stepped out while the doors were closing
   else{const s=L.stops[L.to],a=L.stops[L.at],d=s.y-L.y,st=2.6*dt;L.y=Math.abs(d)<=st?s.y:L.y+Math.sign(d)*st;L.v=(a.v||0)+((s.v||0)-(a.v||0))*(L.y-a.y)/(s.y-a.y);
    if(L.rider){const m=Math.max(-L.ht+.6,Math.min(L.ht-.6,t)),n=Math.max(-L.ho+.6,Math.min(L.ho-.6,o));pos.x=L.f.cx+m*L.f.ax-n*L.f.az;pos.z=L.f.cz+m*L.f.az+n*L.f.ax;pos.y=L.y}
    if(L.y===s.y){L.at=L.to;L.rode=L.rider;L.side=0;L.rider=false;L.wait=0}}}
  else{const near=inside||at(L.at,2.6)||liftIn(L,pos.x,pos.z)&&Math.abs(pos.y-L.y)<.9;L.open=Math.max(0,Math.min(1,L.open+(near?dt:-dt)/.6));if(!inside)L.rode=false;if(L.open<.5&&!inside&&at(L.at,2.6))L.side=Math.sign(t);// a lift with doors at both ends opens the one you come from, and both on arrival
   
   if(inside&&(!L.rode||L.at&&L.at<L.stops.length-1)){L.wait+=dt;/* at a floor in between it goes on after a while */if(L.wait>(L.rode?3:1)){L.to=(L.at+1)%L.stops.length;L.rider=true}}else L.wait=0;
   if(!near)for(let i=0;i<L.stops.length;i++)if(i!==L.at&&at(i,4))L.to=i}
  for(const d of L.doors)d.c.y0=d.i===L.at&&L.open>.6&&(!L.side||L.side===d.e)?1e6:d.y0}
 liftDraw()}
// ---- cab and door leaves (unlit colours: the cab carries its own light)
let LFM=null;
function liftDraw(){if(!LFM){const m=new THREE.MeshBasicMaterial({vertexColors:true}),bx=(P,C0,x0,x1,y0,y1,z0,z1,c,g=.82)=>{const b=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).toNonIndexed();b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const p=b.attributes.position,n=b.attributes.normal,col=new THREE.Color(c);
   for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));const k=(Math.abs(n.getX(i))>.5?.93:1)*(g+(1-g)*Math.min(1,Math.max(0,p.getY(i)/2.4)));C0.push(col.r*k,col.g*k,col.b*k)}},geo=(P,C0)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));return g};
  LIFTS.forEach(L=>{const P=[],C0=[],a=L.ht-LWT-.02,b=L.ho-LWT-.02,S0=0xb3b8bb,b1=(...q)=>bx(P,C0,...q);b1(-a,a,-.12,0,-b,b,0x77726a,1);b1(-a,a,2.42,2.5,-b,b,0xe6e7e4,1);b1(-a+.3,a-.3,2.4,2.421,-b+.35,-b+.6,0xfffbea,1);b1(-a+.3,a-.3,2.4,2.421,b-.6,b-.35,0xfffbea,1);
   for(const s of[-1,1]){const w=s*b;b1(-a,a,0,2.42,Math.min(w,w-s*.05),Math.max(w,w-s*.05),S0);b1(-a+.2,a-.2,.88,.93,Math.min(w-s*.07,w-s*.12),Math.max(w-s*.07,w-s*.12),0x6d7276);for(const x of[-.5,0,.5])b1(x*a-.008,x*a+.008,.05,2.4,Math.min(w-s*.05,w-s*.054),Math.max(w-s*.05,w-s*.054),0x83898d)}
   for(const e of[-1,1]){const w=e*a,X=[Math.min(w,w-e*.05),Math.max(w,w-e*.05)],door=L.stops.some(s=>!s.side||s.side===e);if(door){b1(...X,0,2.42,-b,-LDW,S0);b1(...X,0,2.42,LDW,b,S0);b1(...X,LDH,2.42,-LDW,LDW,S0);const p=[Math.min(w-e*.05,w-e*.06),Math.max(w-e*.05,w-e*.06)];b1(...p,.9,1.6,LDW+.1,Math.min(b-.05,LDW+.32),0x2a2f33);L.stops.forEach((s,i)=>b1(Math.min(w-e*.06,w-e*.066),Math.max(w-e*.06,w-e*.066),1.05+i*.18,1.15+i*.18,LDW+.16,LDW+.26,0xffd36b,1))}
    else{b1(...X,0,2.42,-b,b,S0);b1(Math.min(w-e*.05,w-e*.056),Math.max(w-e*.05,w-e*.056),.95,2.1,-b+.25,b-.25,0xcfd6da)}}
   const M=new THREE.Mesh(geo(P,C0),m);M.rotation.y=Math.atan2(-L.f.az,L.f.ax);M.position.set(L.f.cx,0,L.f.cz);M.userData.dynamic=true;M.name='lift_cab';S.add(M);L.cab=M});
  const P=[],C0=[];bx(P,C0,-.022,.022,0,LDH,-LDW/2,LDW/2,0xa7adb1,.8);bx(P,C0,-.024,.024,0,LDH,-LDW/2,-LDW/2+.012,0x4d5357);bx(P,C0,-.024,.024,0,LDH,LDW/2-.012,LDW/2,0x4d5357);
  const n=LIFTS.reduce((s,L)=>s+L.doors.length*2,0);LFM=new THREE.InstancedMesh(geo(P,C0),m,n);LFM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);LFM.frustumCulled=false;LFM.userData.dynamic=true;LFM.name='lift_doors';S.add(LFM);LFM.sig=''}
 let sig='';for(const L of LIFTS){L.cab.position.y=L.y+L.v;L.cab.visible=Math.hypot(cam.position.x-L.f.cx,cam.position.z-L.f.cz)<70;sig+=L.at+'/'+L.side+L.open.toFixed(2)+';'}
 if(sig===LFM.sig)return;LFM.sig=sig;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);let k=0;
 for(const L of LIFTS){q.setFromAxisAngle(up,Math.atan2(-L.f.az,L.f.ax));for(const d of L.doors){const s=L.stops[d.i],op=d.i===L.at&&(!L.side||L.side===d.e)?L.open:0,t=d.e*(L.ht-LWT/2);for(const h of[-1,1]){const o=h*(LDW/2+op*(LDW-.04));m4.compose(v.set(L.f.cx+t*L.f.ax-o*L.f.az,s.y+(s.v||0),L.f.cz+t*L.f.az+o*L.f.ax),q,one);LFM.setMatrixAt(k++,m4)}}}
 LFM.instanceMatrix.needsUpdate=true}
