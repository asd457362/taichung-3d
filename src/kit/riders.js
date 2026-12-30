// ---------- passengers in the carriages, and what one cannot walk through in there: poles and people who stand ----------
// Models and poses: kit/people.js (rows SIT, READ, HOLD). Who sits where is fixed per car, so nobody jumps about on the way. Only cars near the camera carry people.
// Some places stay free on purpose: one side of every bench, the seats next to the front window, the middle of the aisle. ESTIMATED: how full a train is (about a third of the seats).
const RIDER=(()=>{const LIST=new Map(),SHIRT=[0xf0f0ec,0x9a3f3a,0x3d6ea3,0x5b8a62,0xcdb468,0x26282b,0x6d5478,0x8d9ba3,0xb3a294,0x3a4a55],PANTS=[0x2c3a4c,0x35496b,0x4a3d33,0x3f4a50,0x1b1c1e,0x55697d],BAG=[0x2a2b2d,0x5a4636,0x2f4f78],LOW=QN==='low',
  // poles in the middle of the aisle; standing places under the loops: [along the car, to the right]
  POLE={metro:METC?METC.D:[]},
  of=(tr,i)=>{const k=tr.id+'|'+i;let L=LIST.get(k);if(L)return L;const K=tr.k,e=i===K.n-1?-1:1,sd=trains.indexOf(tr)*97+i*31+5,z=n=>zh(sd,n,811),S=K.seats(i),mk=n=>({k:zh(sd,n,1)*6|0,sc:.97+zh(sd,n,2)*.07,tone:.86+zh(sd,n,3)*.18,top:C(SHIRT[zh(sd,n,4)*SHIRT.length|0]),bot:C(PANTS[zh(sd,n,5)*PANTS.length|0])}),taken=new Set();L={taken,sit:[],up:[]};
   S.forEach((q,n)=>{if(L.sit.length>=(LOW?5:K.m?11:13)||z(n)>.36||n%5===2)return;taken.add(n);L.sit.push({p:mk(n),a:q[0]*e,o:q[1]*e,h:q[2]+(e<0?Math.PI:0),row:zh(sd,n,6)<.5?PEOPLE.READ:PEOPLE.SIT})});
   if(!LOW){const D=K.doors(i),cand=K.m?METC.D.slice(1).flatMap(d=>[[(d+2-.32)*e,1],[(d+2+.64)*e,-1]]):[];cand.forEach(([a,s],n)=>{if(zh(sd,n,7)<.42)L.up.push({p:{...mk(n+60),bag:zh(sd,n,8)<.4?C(BAG[n%3]):null},a,o:s*.46,h:-s*Math.PI/2,row:PEOPLE.HOLD})})}
   LIST.set(k,L);return L},
  place=(c,K,q)=>{const[x,z]=carP(c,q.a,q.o),y=K.RY+K.F+c.y;if(Math.hypot(x-cam.position.x,z-cam.position.z)<.55&&Math.abs(y+1.4-cam.position.y)<1)return;PEOPLE.put(q.p,x,y,z,carYaw(c)+q.h,q.row,6)};
 // people who wait on the platforms: fixed places beside the doors, away from stairs; most of them step out of sight when a train has just left
 const WAIT=new Map(),wait=p=>{let L=WAIT.get(p);if(L)return L;L=[];const sd=p.id.length*71+Math.round(p.f.x)%997,z=n=>zh(sd,n,823),m=p.tr.k.m,H=m?30:84;for(let n=0;n<(LOW?3:m?6:9);n++){const a=(z(n)-.5)*2*H,o=m?4.9+z(n+20)*1.2:2.9+z(n+20)*.9,X=p.f.x+p.f.dx*a-p.f.dz*o*p.sd,Z=p.f.z+p.f.dz*a+p.f.dx*o*p.sd,y=p.tr.k.PY+(p.dy||0);if(!m&&atStair(X,Z)||colAt(X,Z).some(i=>{const c=COL[i];return c.y0<y+1.5&&c.y1>y+.3&&X>c.x0-.35&&X<c.x1+.35&&Z>c.z0-.35&&Z<c.z1+.35}))continue;
    L.push({p:{k:zh(sd,n,1)*6|0,sc:.97+zh(sd,n,2)*.07,tone:.86+zh(sd,n,3)*.18,top:C(SHIRT[zh(sd,n,4)*SHIRT.length|0]),bot:C(PANTS[zh(sd,n,5)*PANTS.length|0]),bag:zh(sd,n,8)<.3?C(BAG[n%3]):null},x:X,y,z:Z,h:Math.atan2(-p.f.dz*p.sd,p.f.dx*p.sd)+(z(n+40)-.5)*1.1,row:z(n+60)<.55?PEOPLE.PHONE:PEOPLE.STAND})}WAIT.set(p,L);return L};
 return{of,
  // between PEOPLE.begin and PEOPLE.end
  draw(){if(!PEOPLE.ready)return;const R=TRD.tr?46:LOW?22:38;for(const tr of trains){if(tr.s<-1e8)continue;tr.cars.forEach((c,i)=>{if(!c.on)return;const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(d>R||Math.abs(tr.k.RY+c.y+2-cam.position.y)>9)return;const L=of(tr,i),me=SIT.s&&SIT.s.tr===tr&&SIT.s.i===i?SIT.s:null;for(const q of L.sit)if(!me||Math.hypot(q.a-me.a,q.o-me.o)>.3)place(c,tr.k,q);for(const q of L.up)place(c,tr.k,q)})}
   for(const p of TPF.list){const d=Math.hypot(p.f.x-cam.position.x,p.f.z-cam.position.z);if(d>140||Math.abs(p.tr.k.PY+(p.dy||0)+2-cam.position.y)>8||p.st===p.tr.st[p.tr.st.length-1])continue;for(const q of wait(p))if(Math.hypot(q.x-cam.position.x,q.z-cam.position.z)>.7)PEOPLE.put(q.p,q.x,q.y,q.z,q.h,q.row,10)}},
  free:(tr,i,n)=>!of(tr,i).taken.has(n),
  // pushes the walker (a, o) out of poles and people
  push(tr,i,a,o){const K=tr.k,B=[...(K.m?POLE.metro.map(d=>[i===K.n-1?-d:d,0,.25]):[]),...of(tr,i).up.map(q=>[q.a,q.o,.4])];for(const[A,O,r]of B){const x=a-A;let y=o-O;if(Math.hypot(x,y)>=r)continue;y+=(y<0||y===0&&O>0?-1:1)*.05;/* slides past instead of stopping dead in front */const d=Math.hypot(x,y);if(d<r){a=A+x/d*r;o=O+y/d*r}else o=O+y}return[a,o]}}})();
