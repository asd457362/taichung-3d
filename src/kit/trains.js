// ---------- trains that can be boarded: two 8-car local trains (EMU800) and the 2-car metro trains of the 臺中捷運綠線 ----------
// Shell and door leaves: kit/vehicle_models.js (VEH.train); interior: kit/train_interior.js (TRIN). Every part is one instanced mesh for all 16 cars.
// Cars near the camera get cut-out windows, sliding doors and the interior; the rest use the closed shell with everything painted on.
// Trains follow the track centrelines (ELINE): eastbound from 新烏日 (大慶 where the west is not built) along platform 2 of 臺中 to platform 2 of 頭家厝, westbound from platform 1 of 頭家厝 back.
// Metro: both ways between 高鐵臺中站 and 北屯總站 (M1, M2, each a row of trains; core/metro_data.js), 18 m/s, 1 m/s². What differs between the two kinds of train is in KIND: k.L car length, n cars, RY rail top, F floor above it, PY platform, doors, room inside, meshes (T).
// Local trains: cruise 25 m/s, brake/accelerate 0.9 m/s². Each train has its own clock: it waits for its doors, and for a passenger who has to get off at the last stop.
const CARL_=20.7,TRY=14.6,TDW={open:2,close:5,dwell:30,warn:22};// TRY: rail top; TDW: seconds after stopping / before leaving, stop length, warning lights ahead of arrival
// doors of car i, as distances along the travel direction from the car's centre (the last car faces backwards)
const trDoors=i=>i===0?VEH.TR.doors(true):i===7?VEH.TR.doors(true).map(d=>-d).reverse():VEH.TR.doors(false);
const KIND={emu:{L:CARL_,n:8,RY:TRY,F:TRIN.F,PY:15.3,VM:25,AC:.9,bog:6.9,half:10.36,nd:3,doors:trDoors,leafO:1.375,ledO:1.094,ledY:2.797,pan:[2,5],name:'區間車',sta:'車站',keep:'列車進站，請退到黃線後面',top:2.62,
  end:i=>i===0?[-1e9,6.3]:i===7?[-6.3,1e9]:[-1e9,1e9],seats:i=>TRIN.seats[i===0||i===7?'cab':'mid'],tight:a=>Math.abs(a)>9.75,
  // how far from the middle one can stand at distance a from the car's centre
  aisle(i,a){const D=trDoors(i);if(D.some(d=>Math.abs(a-d)<.62))return 1.1;if(Math.abs(a)>9.55)return .2;if(i===0||i===7)return .52;const b=Math.min(...[-3.45,3.45,-9.8,9.8].map(x=>Math.abs(a-x)));return b<.75?.24:.52}},
 metro:METC&&{m:true,L:METC.L,n:2,RY:MRT.RY,F:METC.F,PY:MRT.PY,VM:18,AC:1,bog:7.2,half:METC.HL,nd:5,doors:i=>i?METC.D.map(d=>-d).reverse():METC.D,leafO:1.43,ledO:1.108,ledY:3.055,pan:[],name:'捷運綠線',sta:'站',keep:'列車進站，請勿倚靠月台門',top:2.95,
  end:i=>i?[-9.15,1e9]:[-1e9,9.15],seats:()=>METC.seats,tight:()=>false,aisle(i,a){const q=i?-a:a;if(q>8.2)return 1.02;if(q<-10.7)return .7;return this.doors(i).some(d=>Math.abs(a-d)<.62)?1.15:q<-9.3?1:.62}}};
const trains=(()=>{
 // stop where the front car's centre sits at the given world x on the straight station section, or with the train centred on 精武
 const atX=x=>(P,c)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])return c[i-1]+Math.abs(x-a[0])/Math.abs(b[0]-a[0])*(c[i]-c[i-1])}return 0};
 const atJ=(P,c)=>{let best=0,bd=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=c[i]-c[i-1]||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,t=Math.max(0,Math.min(l,(ELINE.JC[0]-a[0])*ux+(ELINE.JC[1]-a[1])*uz)),d=Math.hypot(a[0]+ux*t-ELINE.JC[0],a[1]+uz*t-ELINE.JC[1]);if(d<bd){bd=d;best=c[i-1]+t}}return best+CARL_*3.5};
 const mk=(id,P,stops,off,k=KIND.emu)=>{const{VM,AC,n}=k,DB=VM*VM/(2*AC),c=ELINE.cum(P),L=c[c.length-1],st=stops.map(q=>({...q,s:q.f(P,c)})).sort((a,b)=>a.s-b.s),ph=[];let t=0,s=0;const add=(v,a,d)=>{ph.push({t,s,v,a,d});t+=d;s+=v*d+.5*a*d*d};
  for(const q of st){add(VM,0,Math.max(0,q.s-DB-s)/VM);q.brake=t;add(VM,-AC,VM/AC);s=q.s;q.t=t;add(0,0,TDW.dwell);q.go=t;add(0,AC,VM/AC)}
  add(VM,0,Math.max(0,L+k.L*n+20-s)/VM);return{id,k,P,c,st,ph,T:t+10,t:off,s:-1e9,v:0,at:null,u:0,cars:Array.from({length:n},()=>({on:false,x:0,y:0,z:0,dx:1,dz:0,lod:0})),door:new Float32Array(n*k.nd*2),ov:new Map(),g:new THREE.Group()}};
 // stop with the train's middle nearest to a point
 const nearTo=q=>(P,c)=>{let best=0,bd=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=c[i]-c[i-1]||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,t=Math.max(0,Math.min(l,(q[0]-a[0])*ux+(q[1]-a[1])*uz)),d=Math.hypot(a[0]+ux*t-q[0],a[1]+uz*t-q[1]);if(d<bd){bd=d;best=c[i-1]+t}}return best},atP=q=>(P,c)=>nearTo(q)(P,c)+KIND.metro.L/2,atN=q=>(P,c)=>nearTo([q.cx,q.cz])(P,c)+CARL_*3.5,ms=(l,pf)=>l.ST.map(q=>({n:q.n,f:atP(q.o),side:1,pf,m:true}));
 // several trains one behind the other on the same track, about HEAD seconds apart: same way and stops, each with its own clock and doors. The first stands for all of them (grp) on the platforms
 const HEAD=190,fleet=(a,off)=>{const n=Math.max(1,Math.round(a.T/HEAD)),grp=Array.from({length:n},(_,i)=>i?{...a,id:a.id+'.'+i,cars:a.cars.map(c=>({...c})),door:new Float32Array(a.door.length),ov:new Map(),g:new THREE.Group()}:a);grp.forEach((t,i)=>{t.t=t.fx=off+i*a.T/n;t.grp=grp;t.gi=i});return grp};
 const tw=(pf)=>TWS.map(q=>({n:q.n,f:(P,c)=>nearTo(TWP(q,q.A,q.CB))(P,c)+CARL_*3.5,side:q.side,pf})),TP=(i,P)=>TWEST?[...TWT[i],...P.slice(1)]:P;
 return[mk('T1',TP(0,ELINE.T1),[...tw('2'),...WDQ?[{n:'大慶',f:atX(WDQ.cx+CARL_*3.5*WDQ.u[0]),side:-1,pf:'2'}]:[],...WQS?[{n:'五權',f:atX(WQS.cx+CARL_*3.5),side:-1,pf:'2'}]:[],{n:'臺中',f:atX(240.5),side:1,pf:'2'},{n:'精武',f:atJ,side:-1,pf:'2'},...NST.map(q=>({n:q.n,f:atN(q),side:-1,pf:'2'}))],0),mk('T2',TP(1,ELINE.T2).slice().reverse(),[...tw('1'),...NST.map(q=>({n:q.n,f:atN(q),side:-1,pf:'1'})),{n:'精武',f:atJ,side:-1,pf:'1'},{n:'臺中',f:atX(84.5),side:-1,pf:'1'},...WQS?[{n:'五權',f:atX(WQS.cx-CARL_*3.5),side:-1,pf:'1'}]:[],...WDQ?[{n:'大慶',f:atX(WDQ.cx-CARL_*3.5*WDQ.u[0]),side:-1,pf:'1'}]:[]],90),...METC?MRT.lines.flatMap(l=>[...fleet(Object.assign(mk('M1',l.off(MRT.T),ms(l,'1'),0,KIND.metro),{line:l}),20),...fleet(Object.assign(mk('M2',l.off(-MRT.T).reverse(),ms(l,'2'),0,KIND.metro),{line:l}),80)]):[]]})();
const TRK=(()=>{const root=trains[0].g;root.userData.dynamic=true;for(const t of trains)S.add(t.g);
 const shadow=QN==='high';// mid redraws its shadow map only now and then: a moving train would drag its shadow behind
 const im=(g,m,n,cast)=>{const q=new THREE.InstancedMesh(g,m,n);q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.frustumCulled=false;q.count=0;q.castShadow=!!cast;q.receiveShadow=shadow&&!m.isMeshBasicMaterial;root.add(q);return q};
 const mat=(o,map)=>{const m=VEH.material(o,map);m.color.set(0xe9ebec);return m};
 // line of text over the doors, inside; follows the train of that kind nearest to the camera
 const text=(on='#ffae2b')=>{const lc=document.createElement('canvas');lc.width=512;lc.height=64;const lk=lc.getContext('2d'),lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;let ltx='';return[lt,t=>{if(t===ltx)return;ltx=t;lk.fillStyle='#0b0c0c';lk.fillRect(0,0,512,64);lk.font='bold 46px "Noto Sans TC","Microsoft JhengHei",sans-serif';lk.textAlign='center';lk.textBaseline='middle';lk.fillStyle=t.includes('開門')||t.includes('關門')?'#ff4a34':on;lk.fillText(t,256,34,500);lt.needsUpdate=true}]};
 const lamps=n=>{const q=im(new THREE.BoxGeometry(.16,.07,.05),new THREE.MeshBasicMaterial(),n);q.setColorAt(0,new THREE.Color(1,1,1));return q};
 const emu=(()=>{const N=16,ex=mat(),nr=mat('train'),far={cab:im(VEH.train(true),ex,4,shadow),mid:im(VEH.train(false),ex,12,shadow)},near={cab:im(VEH.train(true,true),nr,4,shadow),mid:im(VEH.train(false,true),nr,12,shadow)},ins={cab:im(TRIN.cab,TRIN.mat,4),mid:im(TRIN.mid,TRIN.mat,12)},pane={cab:im(TRIN.paneCab,TRIN.glass,4),mid:im(TRIN.paneMid,TRIN.glass,12)},
  leaf=im(VEH.leaf(),nr,N*12),leafIn=im(TRIN.leafIn,TRIN.mat,N*12),panto=im(VEH.panto(),ex,4),lamp=lamps(N*6);
 for(const p of[pane.cab,pane.mid])p.renderOrder=2;
 const[lt,ledText]=text('#4be070'),led=im(new THREE.PlaneGeometry(.68,.085),new THREE.MeshBasicMaterial({map:lt}),N*6);
 return{ex,nr,far,near,ins,pane,leaf,leafIn,panto,lamp,led,ledText,mat:TRIN.mat,all:[far.cab,far.mid,near.cab,near.mid,ins.cab,ins.mid,pane.cab,pane.mid,leaf,leafIn,panto,lamp,led]}})();
 // metro: every car is the same mesh
 const metro=METC&&(()=>{const N=trains.reduce((n,t)=>n+(t.k.m?t.k.n:0),0),ex=mat('',METC.skin),nr=mat('metro',METC.skin),one=(g,m)=>{const q=im(g,m,N,m===ex||m===nr?shadow:0);return{cab:q,mid:q}},far=one(METC.far,ex),near=one(METC.near,nr),ins=one(METC.inside,METC.mat),pane=one(METC.pane,METC.glass),leaf=im(METC.leaf,nr,N*20),leafIn=im(METC.leafIn,METC.mat,N*20),lamp=lamps(N*10),[lt,ledText]=text(),led=im(new THREE.PlaneGeometry(.94,.115),new THREE.MeshBasicMaterial({map:lt}),N*10);pane.cab.renderOrder=2;
  return{ex,nr,far,near,ins,pane,leaf,leafIn,lamp,led,ledText,mat:METC.mat,all:[far.cab,near.cab,ins.cab,pane.cab,leaf,leafIn,lamp,led]}})();
 KIND.emu.T=emu;if(metro)KIND.metro.T=metro;return{emu,metro,kinds:[emu,metro].filter(Boolean),all:[...emu.all,...metro?metro.all:[]],R:{high:85,mid:62,low:38}[QN]}})();
// ---- platform equipment: red warning lights sunk into the platform edge, train indicator, starting signals ----
// platform stretches taken by stairs, escalators and lifts (local frames of 臺中 and 精武)
const atStair=(x,z)=>{if(x>108&&x<166&&z>20&&z<70)return true;const w=wsAt(x,z,0,14);if(w){const a=wsLoc(w,x,z)[0];return w===WQS?a>-31&&a<-2:a>WDQ.stair[0]&&a<WDQ.stair[1]}const Y=twAt(x,z);if(Y){const a=TWL(Y,x,z)[0];return Y.stair.some(s=>a>s[0]&&a<s[1])}const N=nsAt(x,z);if(N){const a=wsLoc(N,x,z)[0];return N.stair.some(s=>a>s[0]&&a<s[1])}const J=ELINE.JF,t=(x-J.cx)*J.ax+(z-J.cz)*J.az;return Math.hypot(x-J.cx,z-J.cz)<100&&t>1&&t<29};
const TPF=(()=>{const root=new THREE.Group();root.userData.dynamic=true;S.add(root);const out=[],LG=mergeG([new THREE.BoxGeometry(.13,.014,.075).toNonIndexed()],['position','normal']);
 const frame=new THREE.MeshLambertMaterial({color:0x2a2d30}),housG=[],P3=(f,a,o)=>[f.x+f.dx*a-f.dz*o,f.z+f.dz*a+f.dx*o];
 for(const tr of trains)for(const st of tr.st)if(!st.m){const r=ELINE.at(tr.P,tr.c,st.s-CARL_*3.5),f={x:r[0],z:r[1],dx:r[2],dz:r[3]},ry=Math.atan2(-f.dz,f.dx),sd=st.side,e=sd*1.56,dy=TDY(f.x,f.z);// frame at the middle of the standing train; +o = right of travel
  const lm=new THREE.MeshBasicMaterial({color:0x4a1512}),n=Math.floor(176/.55),lights=new THREE.InstancedMesh(LG,lm,n);for(let i=0;i<n;i++){const[x,z]=P3(f,-88+i*.55,e+sd*.17);lights.setMatrixAt(i,M4.compose(V.set(x,15.309+dy,z),Q.setFromAxisAngle(UP,ry),SC.set(1,1,1)))}lights.computeBoundingSphere();root.add(lights);
  // indicator boards on a post, both faces
  const c=document.createElement('canvas');c.width=c.height=1;const k=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const bm=new THREE.MeshBasicMaterial({map:t}),bg=[];
  for(const a0 of[-52,2,50]){const o=e+sd*2.3;let a=a0;for(let q=0;q<40&&atStair(...P3(f,a,o));q++)a+=a0>0&&a0<9?-2:Math.sign(a0)*2;const[x,z]=P3(f,a,o),bx=(w,h,d,y,da)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(da,y+dy,0);g.rotateY(ry+Math.PI/2);g.translate(x,0,z);housG.push(g)};
   bx(2.5,.6,.16,18.05,0);for(const q of[-1.15,1.15])bx(.07,2.5,.07,16.55,q);for(const q of[0,Math.PI]){const g=new THREE.PlaneGeometry(2.38,.496);g.translate(0,18.05+dy,.085);g.rotateY(ry+Math.PI/2+q);g.translate(x,0,z);bg.push(g)}
   for(const q of[-1.15,1.15]){const[cx,cz]=P3(f,a,o+q);col(cx-.07,cx+.07,cz-.07,cz+.07,15.3+dy,18+dy)}}
  const boards=new THREE.Mesh(mergeG(bg,['position','normal','uv']),bm);boards.geometry.computeBoundingSphere();root.add(boards);
  // starting signal past the front of the train, on the side away from the platform
  const[sx,sz]=P3(f,CARL_*3.5+15,-sd*1.95),sg=(g,y,d=0)=>{g.translate(d,y+dy,0);g.rotateY(ry);g.translate(sx,0,sz);return g};housG.push(sg(new THREE.CylinderGeometry(.06,.07,3.6,8),16.35),sg(new THREE.BoxGeometry(.16,1.05,.42),18.3),sg(new THREE.BoxGeometry(.05,1.3,.62),18.3,.08));
  const lampAt=y=>{const m=new THREE.Mesh(sg(new THREE.CircleGeometry(.12,16).rotateY(-Math.PI/2),y,-.09),new THREE.MeshBasicMaterial());root.add(m);return m},grn=lampAt(18.55),red=lampAt(18.05);
  out.push({tr,st,f,sd,e,lm,lights,boards,k,t,txt:'',grn,red,id:st.n+st.pf,dy,len:95,wide:7.2})}
 if(METC)for(const tr of trains)for(const st of tr.st)if(st.m&&!tr.gi)out.push(MTRP.place(root,tr,st));
 const hg=mergeG(housG.map(g=>g.toNonIndexed()),['position','normal']);root.add(new THREE.Mesh(hg,frame));
 const write=(p,a,b,hot)=>{const key=a+b+hot;if(p.txt===key)return;p.txt=key;const k=p.k;bigCanvas(k,p.t,768,160);k.fillStyle='#0a0c0b';k.fillRect(0,0,768,160);k.fillStyle='#e8e5da';k.fillRect(0,0,110,160);k.fillStyle='#15181a';k.textAlign='center';k.textBaseline='middle';k.font='bold 84px Arial';k.fillText(p.st.pf,55,66);k.font='bold 26px "Noto Sans TC",sans-serif';k.fillText('月台',55,130);
  k.textAlign='left';k.font='bold 54px "Noto Sans TC","Microsoft JhengHei",sans-serif';k.fillStyle='#ffb02e';k.fillText(a,130,46,620);k.fillStyle=hot?'#ff4a2e':'#5fe37a';k.fillText(b,130,116,620);p.t.needsUpdate=true};
 return{list:out,write}})();
// ---- sound: door chime, closing buzzer, a low hum on board. Made with oscillators, starts only after a click or key press ----
const TSND=(()=>{let A=null,hum=null;const on=()=>{if(!A){try{A=new AudioContext()}catch(e){return null}}if(A.state==='suspended')A.resume();return A};addEventListener('pointerdown',()=>{if(mode==='walk')on()});addEventListener('keydown',()=>{if(mode==='walk')on()});
 const note=(f,t,d,v,type='sine')=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,A.currentTime+t);g.gain.linearRampToValueAtTime(v,A.currentTime+t+.01);g.gain.exponentialRampToValueAtTime(.0004,A.currentTime+t+d);o.connect(g).connect(A.destination);o.start(A.currentTime+t);o.stop(A.currentTime+t+d+.02)};
 return{open(v){if(A&&v>.01){note(988,0,.5,.07*v);note(784,.32,.7,.07*v)}},close(v){if(A&&v>.01)for(let i=0;i<5;i++)note(1175,i*.24,.13,.045*v,'triangle')},
  run(v){if(!A)return;if(!hum){if(!v)return;const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o2.type='triangle';f.type='lowpass';f.frequency.value=320;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(A.destination);o.start();o2.start();hum={o,o2,g}}
   hum.o.frequency.setTargetAtTime(38+v*3.2,A.currentTime,.2);hum.o2.frequency.setTargetAtTime(70+v*9,A.currentTime,.2);hum.g.gain.setTargetAtTime(v>.2?.012+.0009*v:0,A.currentTime,.25)}}})();
// ---- running ----
const TRD={tr:null,i:0,a:0,o:0,yw:0};// the player on board: train, car, place in the car (a forward, o to the right), last heading of the car
const carP=(c,a,o)=>[c.x+c.dx*a-c.dz*o,c.z+c.dz*a+c.dx*o],carL=(c,x,z)=>{const X=x-c.x,Z=z-c.z;return[X*c.dx+Z*c.dz,-X*c.dz+Z*c.dx]};
let trLast=null;
function moveTrains(time){TRKW.tick();const fixed=window.__ft!==undefined,dt=trLast===null||fixed?0:Math.max(0,Math.min(.5,time-trLast));trLast=fixed?null:time;const night=TOD==='night';for(const T of TRK.kinds){T.ex.userData.lit.value=T.nr.userData.lit.value=night?2:.8;T.ex.userData.win.value=night?.75:TOD==='dusk'?.4:.12;T.mat.color.setScalar(night?.82:.95);T.ledD=1e9;T.ledS=''}TRIN.glass.opacity=TRD.tr?.1:.34;/* clear from the inside, tinted from the platform */
 const cx=cam.position.x,cz=cam.position.z,cy=cam.position.y;for(const m of TRK.all)m.count=0;
 for(const tr of trains){const aboard=TRD.tr===tr,k=tr.k,T=k.T,nd=k.nd;
  if(fixed)tr.t=(time+(tr.fx===undefined?tr.id==='T2'?90:0:tr.fx-20))%tr.T;else{let hold=false;if(tr.at){const u=tr.u,last=tr.at===tr.st[tr.st.length-1];// the last stop keeps its doors open until the player is off; no departure with a door open
    hold=last&&aboard&&u+dt>TDW.dwell-TDW.close-3||u+dt>TDW.dwell-.3&&(tr.door.some(d=>d>.02)||tr.grp&&tr.grp.length>1&&(tr.grp[(tr.gi+1)%tr.grp.length].t-tr.t+tr.T)%tr.T<75/* the one ahead was held up */)}if(!hold)tr.t=(tr.t+dt)%tr.T}
  tr.s=-1e9;tr.v=0;tr.acc=0;for(const p of tr.ph)if(tr.t>=p.t&&tr.t<p.t+p.d){const u=tr.t-p.t;tr.s=p.s+p.v*u+.5*p.a*u*u;tr.v=p.v+p.a*u;tr.acc=p.a;break}
  const was=tr.at;tr.at=tr.st.find(q=>tr.t>=q.t&&tr.t<q.go)||null;tr.u=tr.at?tr.t-tr.at.t:0;if(tr.at!==was)tr.ov.clear();
  const auto=!!tr.at&&tr.u>TDW.open&&tr.u<TDW.dwell-TDW.close;if(!auto&&tr.auto)tr.ov.clear();
  // doors: the right (0) or left (1) set of the car opens, whichever faces the platform
  const sd=tr.at?tr.at.side:0;let near=1e9;
  tr.cars.forEach((c,i)=>{const s=tr.s-i*k.L,A=ELINE.at(tr.P,tr.c,s+k.bog),B=ELINE.at(tr.P,tr.c,s-k.bog),dx=A[0]-B[0],dz=A[1]-B[1],l=Math.hypot(dx,dz)||1;c.on=s>0&&s<tr.c[tr.c.length-1];c.x=(A[0]+B[0])/2;c.z=(A[1]+B[1])/2;c.y=k.m?tr.line.DY(c.x,c.z):TDY(c.x,c.z);/* parts of both lines lie lower */c.dx=dx/l;c.dz=dz/l;/* carried by its two bogies: with the direction of the track piece under the middle, the view snapped 2-3° at every joint of a curve */const D=k.doors(i);
   for(let e=0;e<nd;e++)for(const q of[1,-1]){const j=(i*nd+e)*2+(q>0?0:1);let tg=q===sd&&auto?1:0;if(q===sd&&auto&&tr.ov.has(j))tg=tr.ov.get(j);if(q===sd&&aboard&&TRD.i===i&&Math.abs(TRD.a-D[e])<.7&&TRD.o*q>1.02&&tr.door[j]>.3)tg=1;// somebody in the doorway
    tr.door[j]=fixed?tg:tr.door[j]+Math.max(-dt/1.6,Math.min(dt/1.4,tg-tr.door[j]))}
   if(!c.on)return;const d=Math.hypot(c.x-cx,c.z-cz,(k.RY-cy)*.8);near=Math.min(near,d);if(d>Math.max(900,QP.view*1.4))return;
   const fl=i===k.n-1,cab=i===0||fl,ry=Math.atan2(-c.dz,c.dx)+(fl?Math.PI:0),kind=cab?'cab':'mid',nr=d<TRK.R;const y0=c.y,RY=k.RY+y0,pt=y0<0?k.m?Math.atan((tr.line.DY(c.x+c.dx*4,c.z+c.dz*4)-tr.line.DY(c.x-c.dx*4,c.z-c.dz*4))/8):Math.atan((TDY(c.x+c.dx*4,c.z+c.dz*4)-TDY(c.x-c.dx*4,c.z-c.dz*4))/8):0;M4.compose(V.set(c.x,RY,c.z),Q.setFromAxisAngle(UP,ry),SC.set(1,1,1));if(pt)M4.multiply(MPT.makeRotationZ(fl?-pt:pt));const put=m=>m.setMatrixAt(m.count++,M4);
   if(k.pan.includes(i))put(T.panto);if(!nr){put(T.far[kind]);return}
   put(T.near[kind]);put(T.ins[kind]);put(T.pane[kind]);
   for(let n=0;n<nd;n++)for(const q of[1,-1]){const o=tr.door[(i*nd+n)*2+(q>0?0:1)],e=o*o*(3-2*o)*.62,ry0=Math.atan2(-c.dz,c.dx)+(q>0?0:Math.PI);// seen from outside, both leaves of a doorway
     for(const w of[-1,1]){const a=D[n]+q*w*e,[x,z]=carP(c,a,q*k.leafO);M4.compose(V.set(x,RY,z),Q.setFromAxisAngle(UP,ry0),SC.set(w>0?1:-1,1,1));put(T.leaf);T.leafIn.setMatrixAt(T.leafIn.count++,M4)}
     {const[x,z]=carP(c,D[n],q*(k.leafO+.07));M4.compose(V.set(x,RY+(k.m?3.07:2.83),z),Q.setFromAxisAngle(UP,ry0),SC.set(1,1,1));T.lamp.setColorAt(T.lamp.count,CL.set(o>.02&&(o>.98||Math.sin(tr.u*14)>0)?0xff7a1e:0x4a2a18));put(T.lamp)}
     {const[x,z]=carP(c,D[n],q*k.ledO);M4.compose(V.set(x,RY+k.ledY,z),Q.setFromAxisAngle(UP,ry0+Math.PI),SC.set(1,1,1));put(T.led)}}});
  // sounds, and the text over the doors of the nearest train
  const vol=Math.max(0,1-near/60)*(mode==='walk'?1:0);if(auto&&!tr.auto)TSND.open(vol);if(!auto&&tr.auto)TSND.close(vol);tr.auto=auto;
  const nx=tr.at||tr.st.find(q=>q.t>tr.t);tr.next=nx;if(near<T.ledD){T.ledD=near;const l=tr.st[tr.st.length-1];T.ledS=!nx?k.name:tr.at?tr.u<TDW.open?nx.n+' 到了':auto?(nx===l?'終點站 '+nx.n+' 請下車':nx.n+' 車門已開門'):'車門即將關門':tr.v<20&&tr.acc<0?nx.n+' 快到了':'下一站 '+nx.n}}
 for(const T of TRK.kinds)T.ledText(T.ledS);for(const m of TRK.all){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 // platforms: lights flash red from before the train comes in until it has left; indicator; signal goes green before departure
 const fl=Math.floor(time*3)%2;for(const p of TPF.list){const{tr,st}=p,far=Math.hypot(p.f.x-cx,p.f.z-cz)>420;if(p.upd){p.upd(dt,far,fixed);continue}p.lights.visible=p.boards.visible=p.grn.visible=p.red.visible=!far;if(far)continue;
  const eta=(st.t-tr.t+tr.T)%tr.T,here=tr.at===st,leaving=tr.t>=st.go&&tr.t<st.go+16,warn=!here&&eta<TDW.warn||here&&(tr.u<1||tr.u>TDW.dwell-TDW.close-2)||leaving;p.warn=warn;
  p.lm.color.set(warn?(fl?0xff2414:0x7a1410):here?0xc41e12:0x4a1512);const go=here&&tr.u>TDW.dwell-TDW.close-4||leaving&&tr.t<st.go+8;p.grn.material.color.set(go?0x3dff8a:0x10301c);p.red.material.color.set(go?0x3a0d0a:0xff2a1c);
  const dest=tr.st[tr.st.length-1]===st?'終點站':'往 '+tr.st[tr.st.length-1].n;TPF.write(p,'區間車　'+dest,here?tr.u>TDW.dwell-TDW.close?'車門關閉　請勿上車':'列車停靠中':warn?leaving?'列車離站　請勿靠近':'列車進站　請退後':eta<90?'約 '+Math.ceil(eta/10)*10+' 秒後進站':'約 '+Math.ceil(eta/60)+' 分後進站',warn)}}
const CL=new THREE.Color(),MPT=new THREE.Matrix4();
// ---- the player and the trains ----
const doorNear=(tr,i,a,o)=>{if(!tr.at||tr.u<1||tr.u>TDW.dwell-TDW.close-.2)return -1;const D=tr.k.doors(i),q=tr.at.side;if(o*q<.2)return -1;const k=D.findIndex(d=>Math.abs(a-d)<1.3);return k<0?-1:(i*tr.k.nd+k)*2+(q>0?0:1)};
let trBtn=null;// door the E key would work: {tr,j}
const useDoor=()=>{if(!trBtn)return false;const{tr,j}=trBtn,open=tr.ov.has(j)?tr.ov.get(j):tr.auto?1:0;if(!tr.auto)return false;tr.ov.set(j,open?0:1);(open?TSND.close:TSND.open)(.8);return true};
$('bDoor').onclick=useDoor;addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&mode==='walk'&&!ride)useDoor()});
// on foot outside: carriages are solid, an open doorway lets you in. Called after the walker has moved
function trainWall(){for(const tr of trains){const K=tr.k;for(let i=0;i<K.n;i++){const c=tr.cars[i];if(Math.abs(pos.y-K.PY-c.y+.3)>1.6||!c.on||Math.abs(c.x-pos.x)>13||Math.abs(c.z-pos.z)>13)continue;const[a,o]=carL(c,pos.x,pos.z);if(Math.abs(a)>K.half||Math.abs(o)>1.78)continue;const s=Math.sign(o)||1;
   if(tr.at&&s===tr.at.side){const k=K.doors(i).findIndex(d=>Math.abs(a-d)<.5);if(k>=0&&tr.door[(i*K.nd+k)*2+(s>0?0:1)]>.7){pos.y=K.RY+K.F-.04+c.y;if(Math.abs(o)<1.36){Object.assign(TRD,{tr,i,a,o:s*1.08,yw:Math.atan2(-c.dz,c.dx)});ridingUI(true);return true}continue}}
   const[x,z]=carP(c,a,s*1.78);pos.x=x;pos.z=z}}return false}
function ridingUI(on){$('help').textContent=on?'WASD 在車廂裡走動・F 坐下看窗外・E 開關身旁的車門（停靠時）｜到站車門打開後，走出車門就能下車':HELP0;$('help').hidden=false;clearTimeout(window._ht);window._ht=setTimeout(()=>{$('help').hidden=true},7000)}
function trainOff(){if(!TRD.tr)return;TRD.tr=null;nearClip(NEAR);TSND.run(0);$('help').textContent=HELP0}
// walking inside: everything happens in the car's own frame, so the train may move, turn and brake underneath
function trainTurn(){const c=TRD.tr.cars[TRD.i],yw=Math.atan2(-c.dz,c.dx);let dy=yw-TRD.yw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));TRD.yw=yw;yaw+=dy;heading+=dy}
function trainWalk(dt){const{tr}=TRD,K=tr.k;let c=tr.cars[TRD.i];trainTurn();
 const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;if(keys.ArrowLeft)yaw+=1.6*dt;if(keys.ArrowRight)yaw-=1.6*dt;
 const mvx=-Math.sin(yaw)*f+Math.cos(yaw)*r,mvz=-Math.cos(yaw)*f-Math.sin(yaw)*r,mv=Math.min(1,Math.hypot(mvx,mvz)),moving=mv>.05,v=keys.ShiftLeft||keys.ShiftRight?4:2.4,da=(mvx*c.dx+mvz*c.dz)*v*dt,dO=(-mvx*c.dz+mvz*c.dx)*v*dt;
 const D=K.doors(TRD.i),q=tr.at?tr.at.side:0,k=D.findIndex(d=>Math.abs(TRD.a+da-d)<.5),out=k>=0&&q&&tr.door[(TRD.i*K.nd+k)*2+(q>0?0:1)]>.7;
 let a=TRD.a+da,o=TRD.o+dO;const[e0,e1]=K.end(TRD.i);a=Math.max(e0,Math.min(e1,a));let lim=K.aisle(TRD.i,a);if(Math.abs(o)>lim+.3&&Math.abs(TRD.o)>lim+.05&&!(out&&o*q>0)){a=TRD.a;lim=K.aisle(TRD.i,a)}// a seat or screen is in the way
 if(out&&o*q>0){if(o*q>1.45){const[x,z]=carP(c,a,q*1.86);pos.set(x,K.PY+c.y,z);trainOff();say('下車：'+(tr.at.n+K.sta).replace('站站','站'));updatePlayer(dt,moving,mvx,mvz,moving?v*mv:0);return}}else o=Math.abs(o)>lim?Math.sign(o)*Math.max(lim,Math.abs(o)-dt*3-Math.abs(dO)):o;
 if(!(out&&o*q>1.1)){[a,o]=RIDER.push(tr,TRD.i,a,o);a=Math.max(e0,Math.min(e1,a))}
 if(a>K.L/2&&TRD.i>0){TRD.i--;a-=K.L}else if(a<-K.L/2&&TRD.i<K.n-1){TRD.i++;a+=K.L}
 TRD.a=a;TRD.o=o;c=tr.cars[TRD.i];TRD.yw=Math.atan2(-c.dz,c.dx);const[x,z]=carP(c,a,o);pos.set(x,K.RY+K.F+c.y,z);spd=moving?v*mv:0;updatePlayer(dt,moving,mvx,mvz,spd);nearClip(.1);
 if(tp)trainView(dt,c,x,z,1.32);else cam.position.y=pos.y+1.6;trainSway(tr)}
// third person camera: stays inside the carriage; looks at height h over the floor
function trainView(dt,c,x,z,h){const K=TRD.tr.k,[e0,e1]=K.end(TRD.i),cp=Math.max(-.1,Math.min(.9,.06-pitch)),ty=pos.y+h;let E=.5;for(let d=.5;d<=2.6;d+=.1){const[pa,po]=carL(c,x+Math.sin(yaw)*Math.cos(cp)*d,z+Math.cos(yaw)*Math.cos(cp)*d),tight=K.tight(pa);if(Math.abs(po)>(tight?.3:1.12)||ty+Math.sin(cp)*d>K.RY+K.top+c.y||pa>e1+.1||pa<e0-.1)break;E=d}
  camT+=(E-camT)*Math.min(1,dt*(E<camT?16:3));if(HERO.ready||PL.g)PL.g.visible=camT>.8;cam.position.set(x+Math.sin(yaw)*Math.cos(cp)*camT,ty+Math.sin(cp)*camT,z+Math.cos(yaw)*Math.cos(cp)*camT);cam.lookAt(x,ty-.02,z);if(camT<=.8){cam.position.set(x,ty+.28,z);cam.rotation.set(pitch,yaw,0,'YXZ')}}
// slight sway at speed
function trainSway(tr){const n=performance.now()/1000,w=tr.v/25;cam.position.y+=Math.sin(n*7.3)*.004*w;cam.rotateZ(Math.sin(n*2.1)*.0025*w);TSND.run(tr.v)}
let camT=1.6;
// line at the bottom of the screen: next train on the platform, next stop on board. A long wait is cut short while the train is out of sight
function trainHUD(){trBtn=null;const b=$('bDoor');if(mode!=='walk'){if(TRD.tr)trainOff();b.hidden=true;return}if(ride){b.hidden=true;return}
 let msg='';if(TRD.tr){const{tr}=TRD,n=tr.next,j=SIT.s?-1:doorNear(tr,TRD.i,TRD.a,TRD.o);if(j>=0)trBtn={tr,j};msg=tr.at?tr.auto?(n===tr.st[tr.st.length-1]?`終點站 ${n.n}，請從${n.side>0?'右':'左'}側車門下車${SIT.s?'（按 F 站起來）':''}`:`${n.n}　停靠中`):tr.u<TDW.open?`${n.n}到了`:'車門關閉，準備開車':n?`下一站 ${n.n}　${Math.round(tr.v*3.6)} km/h${tr.acc<0?`　${n.side>0?'右':'左'}側開門`:''}`:''}
 else if(pos.y<23)for(const p of TPF.list){if(Math.abs(pos.y-p.tr.k.PY-(p.dy||0))>1.6)continue;const X=pos.x-p.f.x,Z=pos.z-p.f.z,a=X*p.f.dx+Z*p.f.dz,o=(-X*p.f.dz+Z*p.f.dx)*p.sd;if(Math.abs(a)>p.len||o<1.4||o>p.wide)continue;const{tr,st}=p,K=tr.k,here=tr.at===st;let eta=(st.t-tr.t+tr.T)%tr.T;
   if(!here&&eta>45&&(tr.grp||[tr]).every(g=>g.cars.every(c=>!c.on||Math.hypot(c.x-pos.x,c.z-pos.z)>750))&&!window.__ft){for(const g of tr.grp||[tr])g.t=(g.t+eta-42)%tr.T;eta=42}
   const l=tr.st[tr.st.length-1];if(st===l)msg=here?'本列車到此為止，不能上車往前':`${st.n} ${st.pf} 月台　終點列車 ${Math.ceil(eta)} 秒後進站`;else msg=here?tr.auto?`往${l.n}的${K.name}　走進車門就能上車`:'車門關閉，請等下一班':eta<TDW.warn?K.keep:`${st.pf} 月台　往${l.n}的${K.name}　${Math.ceil(eta)} 秒後進站`;
   if(here){for(let i=0;i<K.n;i++){const[ca,co]=carL(tr.cars[i],pos.x,pos.z);if(Math.abs(ca)<K.half){const j=doorNear(tr,i,ca,co);if(j>=0&&Math.abs(co)<3)trBtn={tr,j};break}}}break}
 if(trBtn&&!trBtn.tr.auto)trBtn=null;b.hidden=!trBtn;if(trBtn){const o=trBtn.tr.ov.has(trBtn.j)?trBtn.tr.ov.get(trBtn.j):1;b.textContent=o?'關車門 (E)':'開車門 (E)'}
 if(msg&&toastT<0){hud.textContent=msg;hud.hidden=false}}
