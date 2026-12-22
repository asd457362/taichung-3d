// ---------- trains: 8-car electric units; car models live in kit/vehicle_models.js (one mesh per car) ----------
const trM=VEH.material();trM.color.set(0xe9ebec);const TRG={cab:VEH.train(true),mid:VEH.train(false),panto:VEH.panto()};
function mkTrain(z){const g=new THREE.Group();for(let i=0;i<8;i++){const cab=i===0||i===7,c=new THREE.Group();c.position.set(-i*20.7,0,0);if(i===7)c.rotation.y=Math.PI;
  const b=new THREE.Mesh(cab?TRG.cab:TRG.mid,trM);b.castShadow=b.receiveShadow=true;c.add(b);if(i===2||i===5)c.add(new THREE.Mesh(TRG.panto,trM));g.add(c)}
 g.position.set(0,14.65,z);S.add(g);return g}
// trains follow the track centrelines (ELINE): eastbound on the north line (station track 121.8 → rail 0), westbound on the south line (rail 1 → station track 138.1);
// both stop at 臺中 and 精武: cruise 25 m/s, brake/accelerate 0.9 m/s², each car placed and turned along the curve
const trains=(()=>{const VM=25,AC=.9,DB=VM*VM/(2*AC),CARL=20.7;
 const mk=(P,stops,ph)=>{const c=ELINE.cum(P),L=c[c.length-1],ss=stops.map(f=>f(P,c)).sort((a,b)=>a-b),ph2=[];let t=0,s=0;
  for(const st of ss){const cr=Math.max(0,st-DB-s);ph2.push({t,s,v:VM,a:0,d:cr/VM});t+=cr/VM;s+=cr;ph2.push({t,s,v:VM,a:-AC,d:VM/AC});t+=VM/AC;s=st;ph2.push({t,s,v:0,a:0,d:16});t+=16;ph2.push({t,s,v:0,a:AC,d:VM/AC});t+=VM/AC;s+=DB}
  const end=L+CARL*8+20;ph2.push({t,s,v:VM,a:0,d:(end-s)/VM});t+=(end-s)/VM;
  const g=mkTrain(0);g.position.z=0;return{g,P,c,L,ph:ph2,T:t+25,off:ph}};
 // stop where the front car's centre sits at the given world x on the straight station section, or nearest 精武's centre
 const atX=x=>(P,c)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])return c[i-1]+Math.abs(x-a[0])/Math.abs(b[0]-a[0])*(c[i]-c[i-1])}return 0};
 const atJ=(P,c)=>{let best=0,bd=1e9;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-ELINE.JC[0],P[i][1]-ELINE.JC[1]);if(d<bd){bd=d;best=c[i]}}return best+60};
 const T2r=[...ELINE.T2].reverse();
 return[mk(ELINE.T1,[atX(240.5),atJ],0),mk(T2r,[atJ,(P,c)=>atX(84.5)(P,c)-0],90)]})();
const ease=t=>t<0?0:t>1?1:1-(1-t)**2,easeIn=t=>t<0?0:t>1?1:t*t;
function moveTrains(time){trM.userData.lit.value=TOD==='night'?2:.8;trM.userData.win.value=TOD==='night'?.75:TOD==='dusk'?.4:.06;trains.forEach(tr=>{const t=(time+tr.off)%tr.T;let s=-1e9;for(const p of tr.ph)if(t>=p.t&&t<p.t+p.d){const u=t-p.t;s=p.s+p.v*u+.5*p.a*u*u;break}
 tr.g.visible=s>-1e8;if(!tr.g.visible)return;tr.g.position.set(0,14.65,0);tr.g.rotation.y=0;
 tr.g.children.forEach((car,i)=>{const r=ELINE.at(tr.P,tr.c,s-i*CARL_);car.position.set(r[0],0,r[1]);car.rotation.y=Math.atan2(-r[3],r[2])+(i===7?Math.PI:0)})})}
const CARL_=20.7;
