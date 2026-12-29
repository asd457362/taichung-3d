// ---------- 站內家具與小物：椅子、桌子、吧台椅、候車椅、廁所設備、盆栽、櫃檯與貨架上的東西 ----------
// Modelled once each (curved shells, tapered legs, turned bowls) and drawn as InstancedMesh, so a detailed chair costs one draw call for the whole station.
// Vertex colours carry the materials and a little top-to-bottom shading. Every instance takes its light from the baked light map at the floor
// under it, so furniture is as bright or dim as the spot it stands on. station_hall.js calls stationProps(K) first and K.props.build() at the very end.
// Only the pieces near the camera and in front of it are drawn: every set is repacked when the camera has moved or turned. Reach in metres by size.
// places to sit in the station, for kit/sitting.js: {x,y,z,yaw (the seat faces +z at 0),sh seat height,free: no back, any direction}
const SITP=[],SITK={chair:[.44,-.04],seatG:[.43,-.06],seatR:[.43,-.06],bench:[.455,0,1],stool:[.7,0,'round'],metal:[.735,0,'round'],low:[.48,0,'round']};
const PROPSETS=[],PROPR={pack:26,bott:26,cup:18,drink:18,bowl:20,loaf:18,pot:26,pos:30,brew:30,dryer:30,grab:30,bulb:60,shade:60,blob:45,spray:80,arm:50,basin:40,wc:40,urinal:40,pole:220,'pack@':40},propC=new THREE.Vector3(1e9,0,0),propD=new THREE.Vector3(),propE=new THREE.Vector3();
function cullProps(){if(!PROPSETS.length)return;cam.getWorldDirection(propE);const p=cam.position;if(p.distanceToSquared(propC)<.64&&propE.dot(propD)>.992)return;propC.copy(p);propD.copy(propE);
 const t=Math.tan(cam.fov*Math.PI/360),co=Math.cos(Math.min(1.5,Math.atan(t*Math.hypot(1,cam.aspect))+.2));
 for(const s of PROPSETS){let k=0;const r2=s.r*s.r;for(let i=0;i<s.n;i++){const x=s.X[i]-p.x,y=s.YY[i]-p.y,z=s.Z[i]-p.z,d=x*x+y*y+z*z;if(d>r2||DECK.on&&s.YY[i]<12.5||(d>16&&x*propD.x+y*propD.y+z*propD.z<co*Math.sqrt(d)-1.2))continue;
   for(const{a,full}of s.at){const w=a.itemSize;for(let j=0;j<w;j++)a.array[k*w+j]=full[i*w+j]}k++}
  s.o.count=k;s.o.visible=k>0;if(k)for(const{a}of s.at){a.clearUpdateRanges();a.addUpdateRange(0,k*a.itemSize);a.needsUpdate=true}}}
function stationProps({M,lowQ}){
 const LIST={},hex=c=>{const k=new THREE.Color(c);return[k.r,k.g,k.b]};
 // ---- small modelling kit: faces go in as smooth patches
 const kit=()=>{const p=[],n=[],c=[],ix=[];
  // surf: grid patch f(u,v) → point, both sides get the same normal direction (materials are double sided)
  const surf=(f,nu,nv,col,flip)=>{const o=p.length/3,k=typeof col==='function'?col:()=>col,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[Math.max(0,Math.min(nv,j))*(nu+1)+Math.max(0,Math.min(nu,i))];
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=at(i-1,j),b=at(i+1,j),d=at(i,j-1),e=at(i,j+1),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[e[0]-d[0],e[1]-d[1],e[2]-d[2]];let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...m)||1;m=m.map(t=>t/l*(flip?-1:1));if(!isFinite(m[0])||Math.hypot(...m)<.5)m=[0,1,0];const q=at(i,j),h=k(i/nu,j/nv),s=.8+.2*m[1];p.push(...q);n.push(...m);c.push(h[0]*s,h[1]*s,h[2]*s)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;flip?ix.push(a,d,b,b,d,e):ix.push(a,b,d,b,e,d)}};
  const quad=(a,b,d,e,col)=>surf((u,v)=>[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(e[i]*(1-u)+d[i]*u)*v),1,1,col);
  // rod between two points, radius r0 → r1
  const rod=(a,b,r0,r1,col,seg=6)=>{const d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d),w=d.map(v=>v/l),t=Math.abs(w[1])>.9?[1,0,0]:[0,1,0];let u=[w[1]*t[2]-w[2]*t[1],w[2]*t[0]-w[0]*t[2],w[0]*t[1]-w[1]*t[0]];const k=Math.hypot(...u);u=u.map(v=>v/k);const v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]];surf((s,h)=>{const q=-s*Math.PI*2,r=r0+(r1-r0)*h;return[0,1,2].map(i=>a[i]+d[i]*h+(u[i]*Math.cos(q)+v[i]*Math.sin(q))*r)},seg,1,col)};
  // turned shape: rings [y, rx, rz=rx, cx=0, cz=0]
  const turn=(R,col,seg=14)=>surf((s,h)=>{const t=Math.min(R.length-1.0001,h*(R.length-1)),i=t|0,f=t-i,A=R[i],B=R[i+1],g=j=>{const d=j===2?[A[1],B[1]]:[0,0],x=A[j]??d[0],y=B[j]??d[1];return x+(y-x)*f},q=-s*Math.PI*2;return[g(3)+Math.cos(q)*g(1),g(0),g(4)+Math.sin(q)*g(2)]},seg,R.length-1,typeof col==='function'?(s,h)=>col(Math.round(h*(R.length-1))):col);
  // box with rounded vertical edges
  const rbox=(x0,x1,y0,y1,z0,z1,r,col,seg=2)=>{const O=[];for(const[cx,cz,a0]of[[x1-r,z1-r,0],[x0+r,z1-r,1],[x0+r,z0+r,2],[x1-r,z0+r,3]])for(let i=0;i<=seg;i++){const a=(a0+i/seg)*Math.PI/2;O.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}O.push(O[0]);const L=O.length-1,mx=(x0+x1)/2,mz=(z0+z1)/2,e=Math.min(r,.012);
   surf((s,h)=>{const q=O[Math.round((1-s)*L)];return[q[0],y0+(y1-y0-e)*h,q[1]]},L,1,col);surf((s,h)=>{const q=O[Math.round((1-s)*L)],k=1-h*e/Math.max(x1-mx,z1-mz);return[mx+(q[0]-mx)*k,y1-e+h*e,mz+(q[1]-mz)*k]},L,1,col);surf((s,h)=>{const q=O[Math.round((1-s)*L)],k=(1-e/Math.max(x1-mx,z1-mz))*(1-h);return[mx+(q[0]-mx)*k,y1,mz+(q[1]-mz)*k]},L,1,col)};
  return{surf,quad,rod,turn,rbox,geo:()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}}};
 const W=hex(0xf4f3ef),OAK=hex(0xc79a63),OAKD=hex(0xa87a48),BLK=hex(0x1c1e21),STL=hex(0xaeb4b8),DST=hex(0x6d7377),YL=hex(0xe3ac1c),CER=hex(0xfbfbf9),RED=hex(0xb32a26),CHR=hex(0xcfd4d7),GRY=hex(0x8d9498),LEAF=hex(0x4d8a3a),LEAF2=hex(0x7fae4e),SOIL=hex(0x3d2c1f);
 const lerp=(P,t)=>{const s=Math.min(P.length-1.0001,t*(P.length-1)),i=s|0,f=s-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];return b.map((v,k)=>.5*(2*v+(c[k]-a[k])*f+(2*a[k]-5*v+4*c[k]-d[k])*f*f+(3*v-a[k]-3*c[k]+d[k])*f*f*f))};
 const D={
  // dining chair (photo): one-piece white shell on splayed, tapered beech legs. Sits facing +z
  chair:{r:.3,f(k){const pr=[[.23,.435,.2],[.19,.452,.215],[.05,.44,.225],[-.1,.432,.225],[-.19,.46,.222],[-.225,.55,.218],[-.25,.68,.208],[-.268,.79,.17]];
   k.surf((u,v)=>{const[z,y,w]=lerp(pr,v),x=(u-.5)*2;return[x*w,y+Math.pow(Math.abs(x),3)*.05*(v<.55?1:.2)+(v>.96?-.05*Math.pow(Math.abs(x),4):0),z+Math.pow(Math.abs(x),2)*(v>.5?.055:0)]},lowQ?6:10,lowQ?8:14,W,true);k.surf((u,v)=>{const[z,y,w]=lerp(pr,v),x=(u-.5)*2;return[x*w,y+Math.pow(Math.abs(x),3)*.05*(v<.55?1:.2)+(v>.96?-.05*Math.pow(Math.abs(x),4):0)-(v<.55?.014:0),z+Math.pow(Math.abs(x),2)*(v>.5?.055:0)-(v>=.55?.014:0)]},lowQ?6:10,lowQ?6:10,W);
   for(const x of[-1,1])for(const z of[-1,1])k.rod([x*.15,.43,z*.13-.01],[x*.215,0,z*.2-.02],.019,.011,OAK);for(const z of[-1,1])k.rod([-.16,.4,z*.135-.01],[.16,.4,z*.135-.01],.01,.01,DST,4)}},
  table:{r:.75,rz:.55,a:.3,f(k){k.rbox(-.6,.6,.715,.738,-.375,.375,.04,OAKD);k.rbox(-.6,.6,.738,.746,-.375,.375,.04,W);for(const a of[0,1]){const w=.22,t=.035;a?k.rbox(-t,t,.03,.715,-w,w,.02,W):k.rbox(-w,w,.03,.715,-t,t,.02,W)}k.rbox(-.36,.36,0,.03,-.05,.05,.03,W);k.rbox(-.05,.05,0,.03,-.3,.3,.03,W)}},
  round:{r:.55,a:.3,f(k){k.turn([[.715,.001],[.715,.38],[.728,.385],[.742,.38],[.742,.001]],q=>q<2?OAKD:q<4?OAK:OAK,20);k.turn([[0,.24],[.012,.24],[.03,.05],[.06,.032],[.715,.032]],BLK,14)}},
  // high stool: black steel frame with a yellow pad (photo)
  // slatted timber bench, 2 m, on steel frames
  bench:{r:1,rz:.4,a:.3,f(k){for(let i=0;i<6;i++)k.rbox(-1,1,.42,.455,-.25+i*.084,-.18+i*.084,.012,OAKD);for(const x of[-.78,.78]){k.rbox(x-.025,x+.025,.38,.42,-.24,.24,.01,BLK);for(const z of[-.2,.2])k.rbox(x-.025,x+.025,0,.38,z-.03,z+.03,.01,BLK)}k.rbox(-.78,.78,.385,.41,-.02,.02,.01,BLK)}},
  stool:{r:.24,f(k){for(const x of[-1,1])for(const z of[-1,1])k.rod([x*.13,.7,z*.13],[x*.2,0,z*.2],.011,.011,BLK,4);for(const[a,b]of[[[-.182,.25,-.182],[.182,.25,-.182]],[[.182,.25,-.182],[.182,.25,.182]],[[.182,.25,.182],[-.182,.25,.182]],[[-.182,.25,.182],[-.182,.25,-.182]]])k.rod(a,b,.009,.009,BLK,4);k.rbox(-.165,.165,.69,.705,-.165,.165,.03,BLK);k.rbox(-.17,.17,.705,.755,-.17,.17,.045,YL)}},
  metal:{r:.25,f(k){k.rbox(-.16,.16,.72,.735,-.16,.16,.04,W);for(const x of[-1,1])for(const z of[-1,1])k.rod([x*.135,.72,z*.135],[x*.205,0,z*.205],.02,.013,W,4);for(const[a,b]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])k.rod([a[0]*.183,.24,a[1]*.183],[b[0]*.183,.24,b[1]*.183],.008,.008,W,4)}},
  low:{r:.24,f(k){for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;k.rod([Math.cos(a)*.11,.42,Math.sin(a)*.11],[Math.cos(a)*.17,0,Math.sin(a)*.17],.014,.01,BLK,5)}k.turn([[.42,.001],[.42,.17],[.45,.18],[.475,.165],[.48,.001]],OAKD,16)}},
  // one place of a waiting bench: pressed steel bucket with a rolled front edge; `seatR` is the red priority seat (photo)
  ...Object.fromEntries([['seatG',hex(0x8f979c)],['seatR',hex(0xa62c33)]].map(([n,C])=>[n,{f(k){const dk=C.map(v=>v*.55),pr=[[.235,.385],[.25,.42],[.22,.44],[.08,.425],[-.1,.41],[-.19,.44],[-.235,.53],[-.27,.68],[-.3,.8],[-.325,.83],[-.345,.81]];
   k.surf((u,v)=>{const[z,y]=lerp(pr,v),x=(u-.5)*2;return[x*.265,y+Math.pow(Math.abs(x),4)*.02,z]},lowQ?4:12,lowQ?10:26,(u,v)=>(!lowQ&&v>.2&&v<.86&&u>.1&&u<.9&&(Math.round(u*12)+Math.round(v*26))%2)?dk:C,true)}}])),
  arm:{f(k){k.rbox(-.022,.022,.6,.63,-.2,.2,.02,BLK);k.rod([0,.36,.02],[0,.6,.1],.013,.013,BLK,5);k.rod([0,.36,-.02],[0,.6,-.12],.013,.013,BLK,5)}},
  // sanitary ware
  wc:{r:.3,a:.3,f(k){k.turn([[0,.12,.2,0,-.02],[.03,.115,.2,0,-.02],[.2,.1,.17,0,0],[.32,.15,.23,0,.05],[.385,.185,.27,0,.07],[.4,.185,.27,0,.07]],CER,18);k.turn([[.402,.19,.275,0,.07],[.418,.192,.278,0,.07],[.428,.17,.25,0,.07],[.43,.001,.001,0,.07]],hex(0xf0f0ec),18);k.rbox(-.17,.17,.43,.47,-.24,-.17,.03,CER);k.rbox(-.02,.02,.42,.85,-.262,-.225,.015,CHR);k.rbox(-.05,.05,.8,.9,-.275,-.225,.015,CHR)}},
  urinal:{f(k){k.surf((u,v)=>{const a=(u-.5)*Math.PI,y=.42+v*.68,w=.19-.03*Math.pow(1-v,3),d=.3*(1-.35*Math.pow(v,2))*(v<.12?.6+v*3.3:1);return[Math.sin(a)*w,y,Math.cos(a)*d*.9]},12,10,CER);k.surf((u,v)=>{const a=(u-.5)*Math.PI,y=.56+v*.5,w=.125,d=.245*(1-.35*v*v);return[Math.sin(a)*w*Math.sqrt(Math.max(.02,1-Math.pow(v*2-1,4))),y,.02+Math.cos(a)*d*1.02+.012]},10,6,(u,v)=>{const s=.62+.25*v;return[s,s,s*.99]});k.rbox(-.045,.045,1.22,1.36,0,.03,.01,CHR);k.rod([0,1.1,.03],[0,1.24,.03],.012,.012,CHR)}},
  basin:{f(k){k.turn([[0,.13,.1],[.03,.17,.13],[.1,.215,.165],[.13,.22,.17],[.135,.21,.16],[.1,.19,.145],[.04,.12,.09],[.035,.001]],CER,20);k.rod([0,0,-.2],[0,.25,-.2],.016,.014,CHR);k.rod([0,.245,-.2],[0,.235,-.07],.013,.012,CHR);k.rod([0,.236,-.07],[0,.215,-.07],.011,.011,CHR)}},
  grab:{f(k){k.rod([0,.72,0],[0,.72,.65],.016,.016,CHR);k.rod([0,.5,0],[0,.5,.6],.016,.016,CHR);k.rod([0,.72,.65],[0,.5,.6],.016,.016,CHR)}},
  dryer:{f(k){k.rbox(-.14,.14,.95,1.4,0,.2,.04,W);k.rbox(-.11,.11,1.3,1.36,.19,.205,.005,BLK)}},
  bin:{r:.25,f(k){k.turn([[0,.18],[.02,.19],[.7,.19],[.72,.2],[.78,.2],[.8,.16],[.74,.15],[.7,.001]],q=>q<3?STL:q<5?BLK:hex(0x0c0d0e),18)}},
  ext:{f(k){k.turn([[0,.07],[.02,.075],[.42,.075],[.47,.05],[.5,.025],[.52,.02]],RED,12);k.rbox(-.02,.02,.52,.58,-.015,.09,.01,BLK);k.rod([.03,.53,0],[.095,.4,.01],.01,.01,BLK,5);k.rod([.095,.4,.01],[.085,.1,.01],.01,.013,BLK,5);k.quad([-.045,.16,.077],[.045,.16,.077],[.045,.34,.077],[-.045,.34,.077],W)}},
  plant:{r:.45,a:.35,f(k){k.turn([[0,.17],[.42,.24],[.45,.245],[.45,.21],[.4,.2],[.4,.001]],q=>q<5?hex(0x4a4d50):SOIL,16);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<(lowQ?8:13);i++){const a=i*2.4,L=.55+r()*.45,H=.75+r()*.75,q=t=>[Math.cos(a)*(.04+L*t*t),.4+H*Math.sin(t*1.9)/Math.sin(1.55),Math.sin(a)*(.04+L*t*t)];for(let j=0;j<4;j++)k.rod(q(j/4),q((j+1)/4),.008-.0013*j,.007-.0013*j,LEAF2,4);
    for(let j=2;j<11;j++){const t=j/11,b=q(t),e=q(t+.05),w=.2*Math.sin(t*2.9)+.05;for(const o of[-1,1]){const tip=[b[0]-Math.sin(a)*o*w+(e[0]-b[0])*2.4,b[1]-.05-.06*r(),b[2]+Math.cos(a)*o*w+(e[2]-b[2])*2.4],m=[(b[0]+tip[0])/2,(b[1]+tip[1])/2+.025,(b[2]+tip[2])/2];k.quad(b,[m[0]+(e[0]-b[0])*.45,m[1],m[2]+(e[2]-b[2])*.45],tip,[m[0]-(e[0]-b[0])*.35,m[1]-.01,m[2]-(e[2]-b[2])*.35],r()<.5?LEAF:LEAF2)}}}}},
  // a spray of leaves for the tree in the dining area
  spray:{f(k){let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<(lowQ?16:34);i++){const a=r()*6.283,u=r()*2-1,q=Math.sqrt(1-u*u),R=.12+r()*.3,c=[Math.cos(a)*q*R,u*R*.7,Math.sin(a)*q*R],b=r()*6.283,l=.055+r()*.035,w=l*.42,t=(r()-.5)*l,d=[Math.cos(b)*l,t,Math.sin(b)*l],e=[-Math.sin(b)*w,.012,Math.cos(b)*w];k.quad([c[0]-d[0],c[1]-d[1],c[2]-d[2]],[c[0]+e[0],c[1]+e[1],c[2]+e[2]],[c[0]+d[0],c[1]+d[1],c[2]+d[2]],[c[0]-e[0],c[1]+e[1],c[2]-e[2]],r()<.6?LEAF2:LEAF)}}},
  // counter and shelf goods
  bowl:{f(k){k.turn([[0,.045],[.015,.045],[.03,.07],[.075,.1],[.08,.1],[.07,.092]],hex(0xe9e2d4),14);k.turn([[.066,.092],[.075,.05],[.082,.001]],q=>q<1?hex(0x9a4a22):hex(0xc98a3c),14);for(const[a,c]of[[.4,hex(0x5f8f3a)],[2.4,hex(0xe8c35a)],[4.4,hex(0xc4472e)]])k.turn([[.07,.026,.026,Math.cos(a)*.045,Math.sin(a)*.045],[.092,.018,.018,Math.cos(a)*.045,Math.sin(a)*.045],[.095,.001,.001,Math.cos(a)*.045,Math.sin(a)*.045]],c,7)}},
  cup:{f(k){k.turn([[0,.027],[.1,.037],[.102,.04],[.112,.04],[.118,.034],[.119,.001]],q=>q<2?W:BLK,12);k.turn([[.03,.0315],[.075,.0365]],OAKD,12)}},
  drink:{f(k){k.turn([[0,.032],[.13,.042],[.132,.045],[.138,.045],[.139,.001]],q=>q<2?hex(0xc99a62):W,12);k.rod([.005,.06,0],[.02,.2,.01],.006,.006,hex(0xc4472e),5)}},
  pot:{f(k){k.turn([[0,.13],[.02,.14],[.2,.14],[.205,.148],[.215,.145],[.235,.1],[.245,.02],[.27,.018],[.275,.001]],STL,16);for(const s of[-1,1])k.rbox(s*.165-.02,s*.165+.02,.14,.155,-.045,.045,.01,DST)}},
  pos:{f(k){k.rbox(-.07,.07,0,.015,-.07,.07,.02,BLK);k.rod([0,.01,-.02],[0,.16,-.03],.014,.012,BLK);k.quad([-.15,.13,.05],[.15,.13,.05],[.15,.33,-.05],[-.15,.33,-.05],hex(0x6fa8d6));k.quad([-.16,.12,.045],[-.16,.34,-.06],[.16,.34,-.06],[.16,.12,.045],BLK)}},
  brew:{f(k){k.rbox(-.19,.19,.03,.5,-.23,.12,.03,BLK);k.rbox(-.19,.19,0,.03,-.23,.23,.03,STL);k.rbox(-.05,.05,.27,.34,.12,.18,.015,CHR);k.quad([-.12,.38,.124],[.12,.38,.124],[.12,.47,.124],[-.12,.47,.124],hex(0x88b9de));k.turn([[.5,.1,.1,0,-.05],[.62,.12,.12,0,-.05],[.625,.001,.001,0,-.05]],hex(0x6b4a30),12)}},
  loaf:{f(k){k.turn([[0,.07,.05],[.02,.085,.06],[.05,.075,.05],[.068,.04,.025],[.07,.001]],q=>q<1?hex(0xb9793a):hex(0xd99a4e),12)}},
  // white base + label: tinted per instance
  pack:{f(k){k.rbox(-.5,.5,0,1,-.5,.5,.03,[1,1,1],1);k.quad([-.36,.18,.506],[.36,.18,.506],[.36,.52,.506],[-.36,.52,.506],[1.9,1.9,1.85]);k.quad([-.3,.62,.506],[.3,.62,.506],[.3,.72,.506],[-.3,.72,.506],[.35,.35,.35])}},
  bott:{f(k){k.turn([[0,.45],[.05,.5],[.62,.5],[.78,.22],[.86,.2],[.86,.24],[1,.24],[1,.001]],q=>q<5?[1,1,1]:[1.8,1.8,1.8],9);k.turn([[.22,.51],[.52,.51]],[1.7,1.7,1.65],9)}},
  // pendant: black metal shade over a glass globe; the bulb is a separate glowing piece
  shade:{f(k){k.rod([0,.32,0],[0,1.25,0],.006,.006,BLK,4);k.turn([[.32,.02],[.3,.035],[.24,.05],[.2,.12],[.13,.19],[.125,.185],[.19,.115]],BLK,16)}},
  bulb:{glow:0xffe3ad,f(k){k.turn([[.07,.001],[.08,.035],[.12,.055],[.17,.045],[.2,.02]],[1,1,1],10)}},
  globe:{glow:0xffffff,f(k){k.turn([[-.17,.001],[-.15,.085],[-.09,.145],[0,.17],[.09,.145],[.15,.085],[.17,.001]],[1,1,1],16)}},
  shoji:{glow:0xffe9c4,f(k){k.quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],[1,1,1])}},
  pole:{out:1,f(k){k.turn([[0,.17],[.03,.17],[.05,.06],[.9,.05],[3.1,.045]],GRY,10);k.turn([[3.1,.05],[3.16,.42],[3.2,.44],[3.24,.3],[3.27,.001]],q=>q<1?W:GRY,16)}}};
 // a name ending in @ is the same piece standing outdoors: lit by the sun, not by the light map
 const add=(n,x,y,z,yaw=0,s=1,col=null,at=null)=>{const K=SITK[n.replace('@','')];if(K)for(const u of n.startsWith('bench')?[-.5,.5]:[0])SITP.push({x:x+Math.cos(yaw)*u+Math.sin(yaw)*K[1],y,z:z-Math.sin(yaw)*u+Math.cos(yaw)*K[1],yaw,sh:K[0],free:K[2]});(LIST[n]||(LIST[n]=[])).push([x,y,z,yaw,s,col,at])};
 // ---- after the light map has been laid out: one InstancedMesh per piece
 const build=(parent,org,QLIST,LUV)=>{const ups=QLIST.filter(r=>{const[,,a,b,c]=r.q;return Math.abs(a[1]-c[1])<.001&&Math.abs(a[1]-b[1])<.001}).map(r=>{const P=r.q.slice(2);return{r,y:P[0][1],x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),z0:Math.min(...P.map(p=>p[2])),z1:Math.max(...P.map(p=>p[2]))}}).filter(u=>(u.x1-u.x0)*(u.z1-u.z0)>1.2);
  const cell=new Map(),ky=(x,z)=>(x/6|0)+','+(z/6|0);for(const u of ups)for(let i=u.x0/6|0;i<=(u.x1/6|0);i++)for(let j=u.z0/6|0;j<=(u.z1/6|0);j++){const k=i+','+j;(cell.get(k)||cell.set(k,[]).get(k)).push(u)}
  const probe=(x,y,z)=>{let best=null;for(const u of cell.get(ky(x,z))||[])if(x>=u.x0&&x<=u.x1&&z>=u.z0&&z<=u.z1&&u.y<=y+.15&&(!best||u.y>best.y))best=u;if(!best)return LUV.none;const[a,b,,d]=best.r.q.slice(2),U=[b[0]-a[0],b[2]-a[2]],V=[d[0]-a[0],d[2]-a[2]],det=U[0]*V[1]-U[1]*V[0]||1,px=x-a[0],pz=z-a[2],q=v=>Math.max(.02,Math.min(.98,v));return LUV.at(best.r,q((px*V[1]-pz*V[0])/det),q((U[0]*pz-U[1]*px)/det))};
  const mat=M(0xffffff,{roughness:.42,side:THREE.DoubleSide,envMapIntensity:.8});mat.vertexColors=true;const outM=new THREE[lowQ?'MeshLambertMaterial':'MeshStandardMaterial']({vertexColors:true,side:THREE.DoubleSide,...(lowQ?{}:{roughness:.5})});
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),Yx=new THREE.Vector3(0,1,0),blobs=[],cc=new THREE.Color();
  const mesh=(g,m,L,name)=>{const o=new THREE.InstancedMesh(g,m,L.length);o.name='prop_'+name;L.forEach(([x,y,z,yaw,s,c],i)=>{const S=Array.isArray(s)?s:[s,s,s];m4.compose(new THREE.Vector3(x-org.x,y-org.y,z-org.z),q4.setFromAxisAngle(Yx,yaw),new THREE.Vector3(...S));o.setMatrixAt(i,m4);if(c!=null)o.setColorAt(i,cc.set(c))});o.computeBoundingSphere();o.receiveShadow=false;o.frustumCulled=false;parent.add(o);
   PROPSETS.push({o,n:L.length,X:L.map(l=>l[0]),YY:L.map(l=>l[1]),Z:L.map(l=>l[2]),r:PROPR[name]||PROPR[name.replace('@','')]||75,at:[o.instanceMatrix,o.instanceColor,g.attributes.lmuv].filter(Boolean).map(a=>({a,full:a.array.slice()}))});return o};
  for(const n in LIST){const d=n.endsWith('@')?{...D[n.slice(0,-1)],out:1}:D[n],L=LIST[n],k=kit();d.f(k);const g=k.geo();
   if(!d.glow&&!d.out){const lm=new Float32Array(L.length*2);L.forEach(([x,y,z,,,,at],i)=>{const v=at?probe(...at):probe(x,y,z);lm[i*2]=v[0];lm[i*2+1]=v[1]});g.setAttribute('lmuv',new THREE.InstancedBufferAttribute(lm,2))}
   mesh(g,d.glow?new THREE.MeshBasicMaterial({color:d.glow,side:THREE.DoubleSide}):d.out?outM:mat,L,n);if(d.r)for(const[x,y,z,yaw,s]of L)blobs.push([x,y+.012,z,yaw,[d.r*2*(+s||1),1,(d.rz||d.r)*2*(+s||1)]])}
  // soft contact shadows
  const bc=document.createElement('canvas');bc.width=bc.height=64;const bk=bc.getContext('2d'),gr=bk.createRadialGradient(32,32,4,32,32,31);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(.6,'rgba(0,0,0,.26)');gr.addColorStop(1,'rgba(0,0,0,0)');bk.fillStyle=gr;bk.fillRect(0,0,64,64);const bg=new THREE.PlaneGeometry(1,1);bg.rotateX(-Math.PI/2);
  mesh(bg,new THREE.MeshBasicMaterial({map:cvTex(bc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),blobs,'blob').renderOrder=1;for(const n in LIST)delete LIST[n]};
 return{add,build}}
