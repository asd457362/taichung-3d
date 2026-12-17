// ---- train v2: rounded body, side panels, cab noses, bogies, pantographs, gangways ----
T.train=ctex(1024,256,(k)=>{k.fillStyle='#f3f4f5';k.fillRect(0,0,1024,256);k.fillStyle='#d9dde0';k.fillRect(0,0,1024,14);
 for(let i=0;i<9;i++){const x=24+i*112;if(i===2||i===6)continue;k.fillStyle='#1d2833';k.beginPath();k.roundRect?k.roundRect(x,58,92,70,10):k.rect(x,58,92,70);k.fill();k.fillStyle='rgba(255,255,255,.18)';k.fillRect(x+8,62,20,62)}
 for(const x of[248,700]){k.fillStyle='#c4cacf';k.fillRect(x,40,70,200);k.strokeStyle='#8a9399';k.lineWidth=3;k.strokeRect(x,40,70,200);k.beginPath();k.moveTo(x+35,40);k.lineTo(x+35,240);k.stroke();k.fillStyle='#1d2833';k.fillRect(x+8,62,20,70);k.fillRect(x+42,62,20,70)}
 k.fillStyle='#1d4f9c';k.fillRect(0,150,1024,26);k.fillStyle='#f2b705';k.fillRect(0,180,1024,7);k.fillStyle='#9aa1a7';k.fillRect(0,236,1024,20)});
const trBodyM=new THREE.MeshPhongMaterial({color:0xf0f1f2,shininess:60}),trPanelM=new THREE.MeshLambertMaterial({map:T.train}),trDetM=new THREE.MeshLambertMaterial({vertexColors:true});
const TRAING=(()=>{const Lc=20,sec=new THREE.Shape();[[-1.52,.35],[1.52,.35],[1.56,2.95],[1.38,3.48],[.65,3.76],[-.65,3.76],[-1.38,3.48],[-1.56,2.95]].forEach(([z,y],i)=>sec[i?'lineTo':'moveTo'](z,y));
 const mid=new THREE.ExtrudeGeometry(sec,{depth:Lc,bevelEnabled:false});mid.translate(0,0,-Lc/2);mid.rotateY(Math.PI/2);
 const shortB=new THREE.ExtrudeGeometry(sec,{depth:Lc-2.6,bevelEnabled:false});shortB.translate(0,0,-(Lc-2.6)/2-1.3);shortB.rotateY(Math.PI/2);
 const nose=prof([[0,.35],[2.3,.35],[2.62,.85],[2.62,1.65],[2.2,3.15],[1.6,3.62],[0,3.76]],3.1,.08);nose.rotateY(Math.PI/2);nose.translate(Lc/2-2.62,0,0);
 const det=[];for(const x of[-Lc/2+3.2,Lc/2-3.2]){det.push(bx(2.6,.55,2.3,0,.42,0,0x2b2e31).translate(x,0,0));for(const dx of[-1,1])for(const dz of[-.72,.72]){const w=new THREE.CylinderGeometry(.43,.43,.14,14);w.rotateX(Math.PI/2);w.translate(x+dx*.9,.43,dz);det.push(vcol(w,0x3a3d40))}}
 det.push(bx(Lc-1,.35,2.6,0,.2,0,0x44484c),bx(.7,2.9,2.0,Lc/2+.35,1.85,0,0x2a2d30));
 const cabDet=[...det,vcol((()=>{const g=prof([[2.24,3.05],[2.58,1.78],[2.66,1.8],[2.32,3.1]],2.7,0);g.rotateY(Math.PI/2);g.translate(Lc/2-2.62,0,0);return g})(),0x141b22),bx(.06,.16,.4,Lc/2+.02,1.15,-1.05,LITE),bx(.06,.16,.4,Lc/2+.02,1.15,1.05,LITE),bx(.08,.3,3.0,Lc/2-.02,.62,0,0x1d4f9c)];
 const panto=[];for(const s of[-1,1]){const a=new THREE.CylinderGeometry(.03,.03,1.4,5);a.rotateZ(s*.9);a.translate(s*.45,4.25,0);panto.push(vcol(a,0x333333))}panto.push(bx(.08,.06,1.6,0,4.75,0,0x333333),bx(1.4,.12,.8,0,3.85,0,0x5a5f63));
 return{mid,short:mergeG([vcol(shortB,0xffffff),vcol(nose,0xffffff)],['position','normal','color']),det:mergeG(det,['position','normal','color']),cabDet:mergeG(cabDet,['position','normal','color']),panto:mergeG(panto,['position','normal','color'])}})();
const panelG=new THREE.PlaneGeometry(17.4,2.4);
function mkTrain(z){const g=new THREE.Group();for(let i=0;i<8;i++){const cab=i===0||i===7,c=new THREE.Group();c.position.set(-i*20.7,0,0);if(i===7)c.rotation.y=Math.PI;
  const b=new THREE.Mesh(cab?TRAING.short:TRAING.mid,cab?new THREE.MeshPhongMaterial({color:0xf0f1f2,vertexColors:true,shininess:60}):trBodyM);b.castShadow=true;c.add(b);c.add(new THREE.Mesh(cab?TRAING.cabDet:TRAING.det,trDetM));
  for(const s of[-1,1]){const p=new THREE.Mesh(panelG,trPanelM);p.position.set(cab?-1.2:0,1.95,s*1.565);p.rotation.y=s>0?0:Math.PI;c.add(p)}
  if(i===2||i===5)c.add(new THREE.Mesh(TRAING.panto,trDetM));g.add(c)}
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
function moveTrains(time){trains.forEach(tr=>{const t=(time+tr.off)%tr.T;let s=-1e9;for(const p of tr.ph)if(t>=p.t&&t<p.t+p.d){const u=t-p.t;s=p.s+p.v*u+.5*p.a*u*u;break}
 tr.g.visible=s>-1e8;if(!tr.g.visible)return;tr.g.position.set(0,14.65,0);tr.g.rotation.y=0;
 tr.g.children.forEach((car,i)=>{const r=ELINE.at(tr.P,tr.c,s-i*CARL_);car.position.set(r[0],0,r[1]);car.rotation.y=Math.atan2(-r[3],r[2])+(i===7?Math.PI:0)})})}
const CARL_=20.7;
