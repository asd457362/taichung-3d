// ---------- moving traffic ----------
const MOV=[];
// streets with traffic: around the station, all of 東區 (east of the station) and 中區
const inTraffic=(x,z)=>Math.hypot(x-150,z)<1300||(x>300&&Math.hypot(x-950,z)<1150);
// lane centre for a vehicle on road r (offset to the right of its heading) and lane number; scooters keep to the kerb lane
// a street with bays at the kerb (kit/parking.js): what is left between them is shared out; d = 1 along r.p, -1 against it
function laneOff(r,sc,h,d=1){const e=r.w/2,n=Math.max(1,Math.round((r.w-1.2)/3.3));if(r.pk){const g=s=>e-(r.pk&s?BAYG+BAYW+.15:.45),R=g(d>0?1:2),W=R+g(d>0?2:1),m=r.o?Math.max(1,Math.floor(W/3)):2,k=r.o?Math.floor(h*m):1;return[R-W+(k+.5)*W/m+(sc?Math.min(.35,W/m/2-.45):0),k]}
 if(sc)return[e-.9-h*.15,-1];// between the kerb lane's cars and the edge line
 if(r.o){if(n<2)return[0,0];const k=Math.floor(h*n);return[-e+.6+(k+.5)*(r.w-1.2)/n,k]}
 const i0=r.w>=14&&['primary','trunk'].includes(r.t)?1.1:0,m=Math.max(1,Math.floor(n/2)),k=Math.floor(h*m);return[i0+(k+.5)*(e-.6-i0)/m-(k===m-1?.2:0),k]}// cars of the kerb lane leave room for scooters
RD.forEach(r=>{if(!CARROAD.has(r.t))return;const[cx,cz]=cen(r.p);if(!inTraffic(cx,cz))return;const L=segLen(r.p);if(L<40)return;const big=r.w>=14;
 const n=Math.max(1,Math.round(L/(r.w>=20?16:big?24:r.t==='tertiary'?40:90)));for(let i=0;i<n;i++){const d=r.o?1:rnd()<.5?1:-1,sc=rnd()<.45,path=d>0?r.p:(r.rev=r.rev||[...r.p].reverse());
  const cum=[0];for(let k=1;k<path.length;k++)cum.push(cum[k-1]+Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]));
  const[off,lane]=laneOff(r,sc,kh(path[0][0]+i*3.7,path[0][1]-i*1.9),d);
  MOV.push({path,cum,L,s:rnd()*L,v:sc?8+rnd()*4:9+rnd()*6,off,lane,sc,big,y:(ROADY[r.t]||.07)+.005})}});
// no lane runs through a bus platform
for(let i=MOV.length;i--;){const m=MOV[i],p=m.path;let hit=false;for(let k=1;k<p.length&&!hit;k++){const[a,b]=[p[k-1],p[k]];if(Math.min(a[1],b[1])>-2730||Math.max(a[0],b[0])<-1230||Math.min(a[0],b[0])>-1165)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;for(let s=0;s<=l&&!hit;s+=2)hit=onBusPl(a[0]+dx*s-dz*m.off,a[1]+dz*s+dx*m.off,1.1)}if(hit)MOV.splice(i,1)}
function movePos(m){let k=1;while(k<m.cum.length-1&&m.cum[k]<m.s)k++;const a=m.path[k-1],b=m.path[k],seg=(m.cum[k]-m.cum[k-1])||1,t=Math.min(1,(m.s-m.cum[k-1])/seg),dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;
 V.set(a[0]+(b[0]-a[0])*t-dz*m.off,m.y,a[1]+(b[1]-a[1])*t+dx*m.off);Q.setFromAxisAngle(UP,Math.atan2(dx,dz));
 if(m.under){const y=WUND.road(V.x,V.z,-9);if(y!==null){V.y=y+.005;Q.multiply(UQ.setFromAxisAngle(UX,Math.atan(((WUND.road(V.x+dx,V.z+dz,-9)??y)-y)*-1)))}}}
const UQ=new THREE.Quaternion(),UX=new THREE.Vector3(1,0,0);
// the rest of 中區, beyond that circle; `x` = own random numbers, so the shared rnd() sequence stays as it was
RD.forEach(r=>{if(!CARROAD.has(r.t))return;const[cx,cz]=cen(r.p),L=segLen(r.p);if(r.nt||inTraffic(cx,cz)||!kitArea(cx,cz)||L<40)return;const big=r.w>=14,n=Math.max(1,Math.round(L/(big?24:r.t==='tertiary'?40:90)));
 for(let i=0;i<n;i++){const h=k=>kh(cx+i*7.3+k*1.7,cz-i*3.1+k),d=r.o||h(0)<.5?1:-1,sc=h(1)<.45,path=d>0?r.p:(r.rev=r.rev||[...r.p].reverse()),cum=[0];for(let k=1;k<path.length;k++)cum.push(cum[k-1]+Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]));
  const[off,lane]=laneOff(r,sc,h(2),d);MOV.push({path,cum,L,s:h(3)*L,v:sc?8+h(4)*4:9+h(4)*6,off,lane,sc,big,y:(ROADY[r.t]||.07)+.005,x:true})}});
// 忠明地下道: whole ways, down one ramp and up the other; scooters keep to the outer carriageways
if(WUND)WUND.ways.forEach((r,j)=>{const cum=[0],p=r.p;for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));const L=cum[cum.length-1],slow=r.w<6,n=Math.round(L/(slow?34:27));
 for(let i=0;i<n;i++){const h=k=>kh(p[0][0]+i*7.3+k*1.7+j,p[0][1]-i*3.1+k),sc=slow&&h(1)<.75,[off,lane]=laneOff({w:r.w,o:1,t:'primary'},sc,h(2));MOV.push({path:p,cum,L,s:h(3)*L,v:sc?8+h(4)*4:10+h(4)*5,off,lane,sc,big:!slow,y:.09,x:true,under:true})}});
// where a lane still touches a parked car (streets that meet at a narrow angle), the parked one goes
{const G=new Map(),k=(x,z)=>Math.floor(x/6)*8192+Math.floor(z/6),out=new Set(),seen=new Map();for(const p of PCAR){const q=k(p[0],p[1]);(G.get(q)||G.set(q,[]).get(q)).push(p)}
 for(const m of MOV){if(m.under)continue;const o=seen.get(m.path)||seen.set(m.path,new Set()).get(m.path),c=Math.round(m.off*4)+(m.sc?.5:0);if(o.has(c))continue;o.add(c);
  for(let i=1;i<m.path.length;i++){const a=m.path[i-1],b=m.path[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   for(let s=0;s<L+1.5;s+=1.5){const x=a[0]+dx*Math.min(s,L)-dz*m.off,z=a[1]+dz*Math.min(s,L)+dx*m.off,w=m.sc?1.25:1.8;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const p of G.get(k(x+u*6,z+v*6))||[]){const S=Math.sin(p[2]),C2=Math.cos(p[2]),l=Math.max(-1.6,Math.min(1.6,(x-p[0])*S+(z-p[1])*C2));if(Math.hypot(x-p[0]-S*l,z-p[1]-C2*l)<w)out.add(p)}}}}
 if(out.size){const L=PCAR.filter(p=>!out.has(p));PCAR.length=0;for(const p of L)PCAR.push(p)}window.__park={cars:PCAR.length,cleared:out.size}}
const cars=MOV.filter(m=>!m.sc),scs=MOV.filter(m=>m.sc);
// ---- small geometry helpers shared by kit, zones and core (vehicle models: kit/vehicle_models.js) ----
function vcol(g,c){g=g.index?g.toNonIndexed():g;const n=g.getAttribute('position').count,a=[],cc=new THREE.Color(c);for(let i=0;i<n;i++)a.push(cc.r,cc.g,cc.b);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g}
function prof(pts,width,bev=.06){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(sh,{depth:width-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:2});g.translate(0,0,-(width-2*bev)/2);g.rotateY(-Math.PI/2);return g}
const bx=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return vcol(g,c)};
const LITE=0xfff3c4;
function lathe(prof,seg=12){return new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg)}
