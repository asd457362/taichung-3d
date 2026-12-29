// ---------- driving: the player's car and scooter ----------
// Vehicles exist only on carriageways: getting in moves the player to the nearest lane, and every corner of the vehicle is kept
// off kerbs, sidewalks and islands. Getting off puts the player on the nearest sidewalk.
let ride=null;// null | 'scooter' | 'car'
const DV={v:0,st:0,lean:0,pitch:0,roll:0,h:0,x:0,z:0,y:.09,look:0,last:null,hit:0};
// carriageway test. m = clearance to the edge. Returns null when (x,z) is allowed, otherwise the shortest way back [dx,dz]
function offRoad(x,z,m){if(WUND){const r=WUND.off(x,z,m,DV.y);if(r!==undefined)return r}/* 忠明地下道 */const cx=Math.floor(x/30),cz=Math.floor(z/30);
 const inR2=(q,e)=>{const dx=x-q.a[0],dz=z-q.a[1],t=dx*q.ux+dz*q.uz,o=-dx*q.uz+dz*q.ux;return t>-e&&t<q.L+e&&o>q.o0-e&&o<q.o1+e?[t,o]:null};
 for(const q of DRV.isl.get(cx+','+cz)||[]){const r=inR2(q,m);if(!r)continue;const[t,o]=r,a=o-(q.o0-m),b=q.o1+m-o,c=t+m,d=q.L+m-t,k=Math.min(a,b,c,d);return k===a?[a*q.uz,-a*q.ux]:k===b?[-b*q.uz,b*q.ux]:k===c?[-c*q.ux,-c*q.uz]:[d*q.ux,d*q.uz]}
 let best=1e9,px=0,pz=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const s of RSEG.get((cx+a)+','+(cz+b))||[]){if(s.r.t==='service'&&inHand(x,z))continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l2)),qx=s.a[0]+dx*t,qz=s.a[1]+dz*t,d=Math.hypot(x-qx,z-qz),e=d-Math.max(.3,s.w/2-m);
  if(e<=0)return null;if(e<best){best=e;px=(qx-x)/d*e;pz=(qz-z)/d*e}}
 for(const q of DRV.gap.get(cx+','+cz)||[])if(inR2(q,0))return null;
 return best<1e9?[px,pz]:[0,0]}
// outline of a vehicle at (x,z,h): corners first, then the sides
const outline=(P,x,z,h)=>{const fx=-Math.sin(h),fz=-Math.cos(h),rx=-fz,rz=fx,w=P.hw-.03,l=P.hl-.04;return[[l,w],[l,-w],[-l,w],[-l,-w],[l,0],[-l,0],[l/2,w],[l/2,-w],[0,w],[0,-w],[-l/2,w],[-l/2,-w]].map(([a,b])=>[x+fx*a+rx*b,z+fz*a+rz*b])};
const EDGE=.12;
const poseOK=(P,x,z,h)=>outline(P,x,z,h).every(p=>!offRoad(p[0],p[1],EDGE));
// parked and moving vehicles as circles along their length: [x,z,r]
function others(x,z,R){const out=[],add=(px,pz,ry,len,w)=>{const n=Math.max(1,Math.round(len/1.9)),s=Math.sin(ry),c=Math.cos(ry);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(len-w)/Math.max(1,n-1);out.push([px+s*a,pz+c*a,w/2])}};
 for(const K of PKP)for(const c of K.cells){if(Math.abs(c.x-x)>R+20||Math.abs(c.z-z)>R+20)continue;for(const p of c.L)if(Math.hypot(p.x-x,p.z-z)<R+6)add(p.x,p.z,p.ry,K.len,K.wid)}
 for(const f of[...FLEET,SCF])for(const m of f.act)if(m.px!==undefined&&!(Math.abs((m.py||0)-DV.y)>2.5)&&Math.hypot(m.px-x,m.pz-z)<R+6)add(m.px,m.pz,Math.atan2(m.hx,m.hz),m.len,m.sc?.7:m.len>9?2.5:1.8);
 const V2=ride==='car'?'scooter':'car';for(const k of['car','scooter'])if(k!==ride&&PV[k].at)add(PV[k].at.x,PV[k].at.z,PV[k].at.h,PV[k].hl*2,PV[k].hw*2);return out}
const hits=(P,x,z,h,L,m=0)=>{const fx=-Math.sin(h),fz=-Math.cos(h),n=P.hl>1.5?3:2;for(let i=0;i<n;i++){const a=(i/(n-1)*2-1)*(P.hl-P.hw),px=x+fx*a,pz=z+fz*a;for(const o of L)if(Math.hypot(px-o[0],pz-o[1])<P.hw+o[2]+m)return[o[0]-x,o[1]-z]}return null};
// walls, columns and hedges: reuse the walker's collision at points along the vehicle. Returns the push [dx,dz]
// (the lists hold thousands of boxes: keep the ones within reach, renewed every few metres)
const NS={x:1e9,z:1e9,O:[],C:[]};
function nearSolids(x,z){if(Math.hypot(x-NS.x,z-NS.z)<6)return;NS.x=x;NS.z=z;const R=14;NS.C=solidsIn(COL,colAt,x,z,R).filter(c=>c.y0<1.8&&x>c.x0-R&&x<c.x1+R&&z>c.z0-R&&z<c.z1+R);NS.O=solidsIn(OCOL,ocolAt,x,z,R*1.5).filter(c=>{if(c.y0>1.8)return false;const[t,o]=fLoc(c,x,z);return t>c.t0-R&&t<c.t1+R&&o>c.o0-R&&o<c.o1+R})}
function solidPush(P,x,z,h){nearSolids(x,z);const sx=pos.x,sy=pos.y,sz=pos.z,fx=-Math.sin(h),fz=-Math.cos(h);let dx=0,dz=0;for(const a of[P.hl-P.hw,0,P.hw-P.hl]){pos.set(x+fx*a,.1,z+fz*a);const ox=pos.x,oz=pos.z,y=DV.y<-.2?DV.y+.02:.1;collide(y,NS.O,NS.C);collideBld(pos,y,P.hw);const ax=pos.x-ox,az=pos.z-oz;if(Math.hypot(ax,az)>Math.hypot(dx,dz)){dx=ax;dz=az}}pos.set(sx,sy,sz);return[dx,dz]}
// nearest place in a lane to put the vehicle: kerb lane, right direction, clear of other vehicles, with room ahead
function nearLane(kind,x,z,yw){const P=PV[kind],sc=kind==='scooter',C=[],fx=-Math.sin(yw),fz=-Math.cos(yw);
 for(const r of RD){if(!CARROAD.has(r.t)||r.w<(sc?4:5.5))continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,t0=Math.max(0,Math.min(L,(x-a[0])*ux+(z-a[1])*uz)),d0=Math.hypot(x-a[0]-ux*t0,z-a[1]-uz*t0);if(d0>700)continue;
  for(let k=-8;k<=8;k++){const t=t0+k*3;if(t<0||t>L)continue;for(const d of r.o?[1]:[1,-1]){const o=laneOff(r,sc,sc?.3:.99,d)[0],px=a[0]+ux*t-uz*d*o,pz=a[1]+uz*t+ux*d*o,dot=ux*d*fx+uz*d*fz;C.push([Math.hypot(px-x,pz-z)+(1-dot)*3,px,pz,Math.atan2(-ux*d,-uz*d),r])}}}}
 C.sort((p,q)=>p[0]-q[0]);let n=0;for(const[,px,pz,h,r]of C){if(++n>4000)break;if(!poseOK(P,px,pz,h)||!poseOK(P,px-Math.sin(h)*7,pz-Math.cos(h)*7,h))continue;const s=solidPush(P,px,pz,h);if(s[0]||s[1])continue;const O=others(px,pz,12);if(hits(P,px,pz,h,O,.9)||hits(P,px-Math.sin(h)*3,pz-Math.cos(h)*3,h,O,.5))continue;return{x:px,z:pz,h,r}}
 return null}
// a spot beside the vehicle that is not on any carriageway and not inside something; right side (kerb) first
function kerbSpot(x,z,h){const rx=Math.cos(h),rz=-Math.sin(h),sx=pos.x,sy=pos.y,sz=pos.z;let res=null;
 // room: not level with an arcade column (house party walls stand behind them); tight spots only when nothing better is near
 out:for(const room of[1.2,0])for(let f=0;f<=24;f+=4)for(const g of f?[f,-f]:[0])for(const sd of[1,-1])for(let o=1;o<16;o+=.5){const px=x+rx*sd*o-Math.sin(h)*g,pz=z+rz*sd*o-Math.cos(h)*g;if(roadsAt(px,pz,.5)||[...DRV.isl.get(rkey(px,pz))||[],...DRV.gap.get(rkey(px,pz))||[]].some(q=>{const dx=px-q.a[0],dz=pz-q.a[1],t=dx*q.ux+dz*q.uz,w=-dx*q.uz+dz*q.ux;return t>-1&&t<q.L+1&&w>q.o0-.6&&w<q.o1+.6}))continue;
  nearSolids(px,pz);if(room&&NS.C.some(c=>{const dx=(c.x0+c.x1)/2-px,dz=(c.z0+c.z1)/2-pz;return c.y1>2&&Math.abs(dx*rx+dz*rz)<3.2&&Math.abs(dx*rz-dz*rx)<room}))continue;pos.set(px,.1,pz);collide(.1);collideBld(pos,.1,.4);if(Math.hypot(pos.x-px,pos.z-pz)<.05){res=[px,pz,NS.C.some(c=>c.y1>2&&Math.hypot((c.x0+c.x1)/2-px,(c.z0+c.z1)/2-pz)<4)?0:sd];break out}break}
 pos.set(sx,sy,sz);return res}
// name of the street at (x,z)
function streetAt(x,z){let b=1e9,n='';for(const s of RSEG.get(rkey(x,z))||[]){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)-s.w/2;if(d<3&&d+(s.r.n?0:5)<b){b=d+(s.r.n?0:5);n=s.r.n||''}}return n}
const hud=$('ride'),flash=$('fade');let toastT=0;
const say=t=>{hud.textContent=t;hud.hidden=false;toastT=2.6};
const blink=()=>{flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go')};
function rideUI(){$('bRide').textContent=ride==='scooter'?'下車':'騎機車';$('bRide').classList.toggle('on',ride==='scooter');$('bCar').textContent=ride==='car'?'下車':'開車';$('bCar').classList.toggle('on',ride==='car');
 $('help').textContent=ride?'W 油門・S 煞車／倒車・A D 轉彎・Shift 加速・E 下車｜手機：左下搖桿控制方向和油門｜車子只能開在馬路上':HELP0}
const HELP0=$('help').textContent;
const curb=()=>{nearClip(NEAR);PV[ride].at={x:DV.x,z:DV.z,h:DV.h};PV[ride].pose({st:0,lean:0,roll:DV.roll,pitch:0});ride=null;DV.v=0;HERO.hat.visible=false;PV.cushion.visible=false;HERO.g.rotation.set(0,heading,0)};
// switch to k (null = on foot). Returns false when there is no road nearby
function setRide(k,quiet){if(k===ride)return true;if(TRD.tr){say('先下火車才能開車');return false}const from=ride;
 if(!k){const s=kerbSpot(DV.x,DV.z,DV.h);curb();if(!quiet){pos.set(s?s[0]:DV.x+Math.cos(DV.h)*1.6,.05,s?s[1]:DV.z-Math.sin(DV.h)*1.6);heading=DV.h;yaw=DV.h-(s?s[2]:1)*.8;/* seen from the road side; from behind under an arcade, where columns would be in the way */pitch=0;blink();say('下車，走路')}rideUI();return true}
 const P=PV[k],near=!from&&P.at&&pos.y<3&&Math.hypot(P.at.x-pos.x,P.at.z-pos.z)<6?P.at:null,keep=P.at;P.at=null;// its own old place must not block it
 const q=near||nearLane(k,from?DV.x:pos.x,from?DV.z:pos.z,from?DV.h:tp?heading:yaw);
 if(!q){P.at=keep;say('附近沒有可以開車的馬路');return false}
 if(from)curb();if(from)PV[from].at=null;// one vehicle at a time when swapping
 ride=k;Object.assign(DV,{v:0,st:0,lean:0,pitch:0,y:.09,h:q.h,x:q.x,z:q.z,look:0});heading=yaw=q.h;pitch=0;pos.set(q.x,.09,q.z);blink();
 const n=streetAt(q.x,q.z);say((k==='car'?'開'+(/^\w/.test(P.name)?' ':'')+P.name:'騎機車')+(n?'：'+n:''));rideUI();return true}
const DSPEC={car:{max:16.7,fast:22.5,acc:5.2,brk:11,rev:3.2,steer:.6},scooter:{max:13.9,fast:18,acc:5.6,brk:10,rev:1.6,steer:.62}};
let camD=8,lastYaw=0;
function drive(dt){const P=PV[ride],K=ride==='car'?{...DSPEC.car,...P.drive}:DSPEC.scooter,car=ride==='car',dead=v=>Math.abs(v)<.12?0:v;
 const th=Math.max(-1,Math.min(1,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-dead(joy.y)*1.15)),tr=Math.max(-1,Math.min(1,(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)-dead(joy.x))),fast=keys.ShiftLeft||keys.ShiftRight||Math.hypot(joy.x,joy.y)>.97&&joy.y<-.9;
 // speed
 const v0=DV.v,top=fast?K.fast:K.max;let a;if(keys.Space)a=-Math.sign(DV.v)*K.brk;else if(th>0)a=DV.v<-.1?K.brk:K.acc*th*Math.max(0,1-(DV.v/top)**2)-(DV.v>top?3:0);else if(th<0)a=DV.v>.3?K.brk*th:DV.v>-K.rev?2.4*th:0;else a=-Math.sign(DV.v)*Math.min(Math.abs(DV.v)/dt,1.1+Math.abs(DV.v)*.09);
 DV.v+=a*dt;if(keys.Space&&v0*DV.v<0||!th&&Math.abs(DV.v)<.05)DV.v=0;
 // steering angle falls with speed so that the sideways pull stays below ~0.55 g
 const lim=Math.min(K.steer,Math.atan(P.L*5.4/Math.max(1,DV.v*DV.v)));DV.st+=(tr*lim-DV.st)*Math.min(1,dt*(tr?4.5:7));
 // several small steps: at 80 km/h a slow frame covers two metres
 const n=Math.max(1,Math.ceil(Math.abs(DV.v)*dt/.35)),sd=dt/n,O=others(DV.x,DV.z,8+Math.abs(DV.v)*dt);let yr=0;
 for(let i=0;i<n&&DV.v;i++){const fx=-Math.sin(DV.h),fz=-Math.cos(DV.h),w=DV.v/P.L*Math.tan(DV.st),h=DV.h+w*sd;yr=w;// the rear axle follows, the front is steered
  const bx=DV.x-fx*P.rear+fx*DV.v*sd,bz=DV.z-fz*P.rear+fz*DV.v*sd,q=settle(P,bx-Math.sin(h)*P.rear,bz-Math.cos(h)*P.rear,h,sd,O);
  if(!q){DV.v*=-.05;if(Math.abs(DV.v)<.3)DV.v=0;DV.hit=.3;break}DV.x=q.x;DV.z=q.z;DV.h=q.h;if(q.rub){DV.v*=Math.max(0,1-q.rub*sd);DV.hit=.15}}
 DV.roll+=DV.v*dt;DV.hit=Math.max(0,DV.hit-dt);
 const ay=DV.v*yr/9.8;DV.lean+=((car?-ay*.07:Math.max(-.62,Math.min(.62,Math.atan(ay))))-DV.lean)*Math.min(1,dt*6);DV.pitch+=((car?Math.max(-.03,Math.min(.03,(DV.v-v0)/dt*.0032)):0)-DV.pitch)*Math.min(1,dt*6);
 if(WUND){const f=d=>WUND.road(DV.x-Math.sin(DV.h)*d,DV.z-Math.cos(DV.h)*d,DV.y),y=f(0);DV.y=y===null?.09:y+.005;if(y!==null)DV.pitch+=((f(1)??y)-(f(-1)??y))/2*Math.min(1,dt*6)}
 let dh=DV.h-heading;dh=Math.atan2(Math.sin(dh),Math.cos(dh));heading=DV.h;pos.set(DV.x,DV.y,DV.z);spd=Math.abs(DV.v);
 // the view follows the vehicle; looking around with the mouse or a finger holds for a moment, then it swings back
 if(Math.abs(yaw-lastYaw)>1e-6)DV.look=1.4;yaw+=dh;if((DV.look-=dt)<0&&spd>.5){let e=heading-yaw;e=Math.atan2(Math.sin(e),Math.cos(e));yaw+=e*Math.min(1,dt*2.6);pitch+=(0-pitch)*Math.min(1,dt*1.5)}lastYaw=yaw;
 placeRide();rideCam(dt);
 if((toastT-=dt)<0){hud.textContent=`${streetAt(DV.x,DV.z)||P.name}　${Math.round(spd*3.6)} km/h`;hud.hidden=false}}
// tentative pose → allowed pose. Corners over the edge push the vehicle back and turn it along the kerb; null = cannot be there
function settle(P,x,z,h,dt,O){let rub=0;const h0=h;for(let it=0;it<6;it++){let dx=0,dz=0,tq=0,any=false;const pts=outline(P,x,z,h);for(const p of pts){const e=offRoad(p[0],p[1],EDGE);if(!e)continue;any=true;if(Math.abs(e[0])>Math.abs(dx))dx=e[0];if(Math.abs(e[1])>Math.abs(dz))dz=e[1];tq+=(p[1]-z)*e[0]-(p[0]-x)*e[1]}
  const s=solidPush(P,x,z,h);if(s[0]||s[1]){any=true;dx+=s[0];dz+=s[1]}
  if(!any){const c=hits(P,x,z,h,O),mv=c&&((x-DV.x)*c[0]+(z-DV.z)*c[1]);if(c&&mv>0)return null;return Math.hypot(x-DV.x,z-DV.z)>1.2?null:{x,z,h,rub}}
  x+=dx*1.04;z+=dz*1.04;rub+=Math.min(6,Math.hypot(dx,dz)*30);if(Math.abs(h-h0)<.05)h+=Math.sign(tq)*Math.min(.02,Math.abs(DV.v)*dt*.12)}
 return null}
function placeRide(){for(const k of['car','scooter']){const P=PV[k],g=P.g,on=k===ride;g.visible=on||!!P.at&&Math.hypot(P.at.x-cam.position.x,P.at.z-cam.position.z)<(QN==='low'?90:180);if(!g.visible)continue;const q=on?DV:P.at;g.position.set(q.x,DV.y,q.z);g.rotation.y=q.h}
 PV.lights();PV.cast();if(!ride||!HERO.ready)return;const P=PV[ride];P.pose(DV);HERO.g.position.set(DV.x,DV.y,DV.z);HERO.g.rotation.set(0,DV.h,0,'YXZ');P.seat(DV);HERO.g.visible=true;PV.blob.visible=false}
// is a point inside a building?
const _p={x:0,z:0};const inBld=(x,z)=>{_p.x=x;_p.z=z;collideBld(_p,1,.3);return _p.x!==x||_p.z!==z};
const NEAR=cam.near,nearClip=n=>{if(cam.near!==n){cam.near=n;cam.updateProjectionMatrix()}};
function rideCam(dt){const car=ride==='car';if(tp)nearClip(NEAR);
 if(!tp){HERO.g.updateMatrixWorld(true);HERO.headPos(cam.position);const e=yaw-heading;cam.position.x+=-Math.sin(heading)*(car?.1:.17);cam.position.z+=-Math.cos(heading)*(car?.1:.17);cam.position.y+=.1;nearClip(.12);cam.rotation.set(pitch-(car?.1:.4),yaw,(DV.lean||0)*.6,'YXZ');return}
 const cp=Math.max(.02,Math.min(1.2,(car?.2:.22)-pitch)),D0=car?PV.car.cam:5.2,ty=DV.y+(car?PV.car.look:1.3),sx=Math.sin(yaw)*Math.cos(cp),sz=Math.cos(yaw)*Math.cos(cp);let D=D0;for(let d=1.5;d<=D0;d+=.5)if(inBld(DV.x+sx*d,DV.z+sz*d)){D=Math.max(1.5,d-.6);break}
 camD+=(D-camD)*Math.min(1,dt*(D<camD?12:3));cam.position.set(DV.x+sx*camD,ty+Math.sin(cp)*camD,DV.z+sz*camD);cam.lookAt(DV.x-Math.sin(heading)*.6,ty+.15,DV.z-Math.cos(heading)*.6)}
// traffic waits behind the player (on foot in the road, or in a vehicle) and behind a vehicle left in a lane
const inWay=(m,x,z,half,hl)=>{const dx=x-m.px,dz=z-m.pz,al=dx*m.hx+dz*m.hz;if(al<0||al>45)return 1e9;const sd=Math.abs(dx*m.hz-dz*m.hx);return sd<half+(m.sc?.35:m.len>9?1.25:.9)?al-hl-m.len/2-1.6:1e9};
function yieldGap(m){if(m.px===undefined||mode!=='walk')return 1e9;let g=1e9;if(pos.y<3)g=ride?inWay(m,DV.x,DV.z,PV[ride].hw+.15,PV[ride].hl):inWay(m,pos.x,pos.z,.3,.3);for(const k of['car','scooter']){const q=PV[k].at;if(q)g=Math.min(g,inWay(m,q.x,q.z,PV[k].hw-.35,PV[k].hl))}return g}
addEventListener('keydown',e=>{if(mode!=='walk'||e.repeat)return;if(e.code==='Digit1')setRide(null);if(e.code==='Digit2')setRide('scooter');if(e.code==='Digit3')setRide('car');if(e.code==='Space')e.preventDefault();
 if(e.code==='KeyE'){if(ride)return setRide(null);let b=null,bd=6;for(const k of['car','scooter']){const q=PV[k].at,d=q?Math.hypot(q.x-pos.x,q.z-pos.z):1e9;if(d<bd&&pos.y<3){bd=d;b=k}}if(b)setRide(b)}});
$('bRide').onclick=()=>setRide(ride==='scooter'?null:'scooter');$('bCar').onclick=()=>setRide(ride==='car'?null:'car');
