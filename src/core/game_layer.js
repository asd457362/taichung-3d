// ---------- game layer: player character, scooter, pedestrians, minimap, night ----------
let tp=true,heading=0,phase=0,spd=0,gaitRun=0,gaitAmt=0,footY=0,walkD=4.4;// walkD: camera distance, shortened so that no wall comes between camera and player
const lm=c=>new THREE.MeshLambertMaterial({color:c});
// someone who stands still (station clerks): drawn with the pedestrians below. The caller places the returned group
const STILL=[];function makeHuman(shirt,pants){const g=new THREE.Group(),i=STILL.length;STILL.push({g,k:[0,2,1,4,5][i%5],sc:1,top:C(shirt),bot:C(pants),tone:1,ph:i*1.7});return{g,legs:[],arms:[]}}

// the player: skinned model from kit/hero.js; the simple figure stands in only if the model cannot be loaded
const PL={g:HERO.g};S.add(PL.g);PL.g.visible=false;HERO.load.then(ok=>{if(!ok)PL.g.add(makeHuman(0x2f6fb0,0x30343a).g)});
// height of the surface under the feet: carriageways and sidewalks are raised above the ground plane the walker moves on
const _sw=[...MAJOR];function surfaceY(x,z){if(roadsAt(x,z))return .085;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const s of RSEG.get((Math.floor(x/30)+a)+','+(Math.floor(z/30)+b))||[]){if(!_sw.includes(s.r.t))continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1);if(t>=0&&t<=1&&Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+SW_W)return SWH+.005}return .06}

// pedestrians: models in kit/people.js. NPC = who walks where, PATHS = routes in and round the station and along the big roads near it
const NPC=[],PATHS=[[50+SDX,75+SDZ,145+SDX,92+SDZ,L2],[52+SDX,92+SDZ,140+SDX,78+SDZ,L2],[64+SDX,93.5+SDZ,130+SDX,93.5+SDZ,L2],[0+SDX,110.3+SDZ,200+SDX,110.3+SDZ,15.3],[10+SDX,127.3+SDZ,210+SDX,127.3+SDZ,15.3],[-20+SDX,148.6+SDZ,200+SDX,148.6+SDZ,15.3],[64+SDX,106+SDZ,108+SDX,106+SDZ,L2],[114+SDX,145.5+SDZ,138+SDX,119+SDZ,L2],[-60,-25,55,-25,0],[-50,-38,40,-15,0],[-40,-12,30,-12,0]];
PATHS.push(...(ELINE.npcPaths||[]),...NMPATHS);
RD.forEach(r=>{if(!['primary','trunk','secondary','tertiary'].includes(r.t))return;for(let k=1;k<r.p.length;k++){const[x0,z0]=r.p[k-1],[x1,z1]=r.p[k],L=Math.hypot(x1-x0,z1-z0);if(L<25||Math.hypot((x0+x1)/2-100,(z0+z1)/2)>800||PATHS.length>70)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L,o=r.w/2+1.6;for(const sd of[-1,1])PATHS.push([x0+nx*o*sd,z0+nz*o*sd,x1+nx*o*sd,z1+nz*o*sd,0])}});
for(let i=0;i<140;i++){const p=PATHS[i%PATHS.length];NPC.push({p,t:rnd(),dir:rnd()<.5?1:-1,v:(1.1+rnd()*.6)/Math.hypot(p[2]-p[0],p[3]-p[1]),side:(rnd()-.5)*1.6,ph:rnd()*6})}
// the draws from the shared rnd() stay in this order: everything placed later depends on them
const SHIRT=[0xf0f0ec,0xb23a34,0x3d6ea3,0x5b8a62,0xd9bd5c,0x26282b,0x7a5a86,0xd08258,0x8d9ba3,0xe3bcc6,0xb3a294,0x6fa39c,0xe9e2d2,0x3a4a55],PANTS=[0x2c3a4c,0x35496b,0x4a3d33,0x3f4a50,0xb8ab95,0x1b1c1e,0x5a4a3c,0x55697d,0x3f5670],SKIN=[1,.94,.86,1.05,.98];
NPC.forEach((n,i)=>{n.sc=.95+rnd()*.09;const bag=rnd()<.35;n.long=rnd()<.4;n.top=C(pick(SHIRT));n.tone=pick(SKIN);pick([0,1,2,3]);n.bot=C(pick(PANTS));const bc=C(pick([0x2a2b2d,0x5a4636,0x2f4f78,0x8f3530,0x85888a]));n.bag=bag?bc:null;n.k=n.long?[0,2,5][i%3]:[1,3,4,1][i%4];n.v*=.92;n.home=n.p;n.spd=n.v*Math.hypot(n.p[2]-n.p[0],n.p[3]-n.p[1])});
const NIMS=PEOPLE.ims;
// street walkers in every district: people whose own route is far from the camera walk on a pavement near it instead (out of sight when they change)
const SWK=(()=>{const r=TS_rng(77),N=QN==='high'?54:QN==='mid'?36:14;
 // is something in the way? (colAt: the collision grid of core/walking.js, which takes in the boxes of newly built houses by itself)
 /* rails at street level west of 大慶 */const RLS=TWEST?[...TWT,ELINE.T1.filter(p=>p[0]<-4600),ELINE.T2.filter(p=>p[0]<-4600)]:[],onRail=(x,z)=>x<-4600&&RLS.some(L=>L.some((b,i)=>{if(!i)return false;const a=L[i-1],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z)<5}));
 const boxAt=solidGrid(KERBOX,([x,z])=>[x-.4,x+.4,z-.4,z+.4]),hit=(x,z)=>colAt(x,z).some(n=>{const c=COL[n];return c.y0<1.5&&c.y1>.25&&c.x1-c.x0<200&&x>c.x0-.3&&x<c.x1+.3&&z>c.z0-.3&&z<c.z1+.3})||boxAt(x,z).some(n=>Math.abs(KERBOX[n][0]-x)<.7&&Math.abs(KERBOX[n][1]-z)<.7)||roadsAt(x,z)||inBld(x,z)||onRail(x,z);
 // a clear stretch of pavement 45 m or more from the camera (nearer on the first call of a new place)
 const find=(cx,cz,near)=>{for(let t=0;t<14;t++){const a=r()*6.283,d=(near?8:50)+r()*(near?60:55),L=RSEG.get(Math.floor((cx+Math.cos(a)*d)/30)+','+Math.floor((cz+Math.sin(a)*d)/30));if(!L||!L.length)continue;const s=L[Math.floor(r()*L.length)];if(s.r.t==='service'||s.w<5||s.r.b)continue;
  const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],l=Math.hypot(ex,ez);if(l<14)continue;const sd=r()<.5?-1:1,big=MAJOR.has?MAJOR.has(s.r.t):[...MAJOR].includes(s.r.t),o=s.w/2+(big?1.5+r()*1.1:.45+r()*.4),nx=-ez/l*sd*o,nz=ex/l*sd*o,at=u=>[s.a[0]+ex*u/l+nx,s.a[1]+ez*u/l+nz];
  let u0=Math.max(1,Math.min(l-1,(cx-s.a[0])*ex/l+(cz-s.a[1])*ez/l+(r()-.5)*90)),lo=u0,hi=u0;if(hit(...at(u0))||MRT&&MLIN.P.some(p=>Math.hypot(p[0]-at(u0)[0],p[1]-at(u0)[1])<11.5))continue;/* not on the median under the green line */while(lo>1.2&&u0-lo<60&&!hit(...at(lo-.7)))lo-=.7;while(hi<l-1.2&&hi-u0<60&&!hit(...at(hi+.7)))hi+=.7;if(hi-lo<9)continue;const A=at(lo),B=at(hi),M=at(u0);if(Math.hypot(M[0]-cx,M[1]-cz)<(near?4:45)||NPC.some(n=>n.st&&n.x!==undefined&&Math.hypot(n.x-M[0],n.z-M[1])<5))continue;return{p:[...A,...B,0],t:(u0-lo)/(hi-lo),h:Math.atan2(nx,nz)}}return null};
 return{N,find}})();
window.__npc={NPC,PEOPLE,SWK,STILL};
let npT=0,npX=1e9,npZ=1e9;
function moveNPC(dt){PEOPLE.begin();if(!PEOPLE.ready)return;const cx=cam.position.x,cz=cam.position.z,F=PEOPLE.FAR,jump=Math.hypot(cx-npX,cz-npZ)>60,sky=cam.position.y>70;npX=cx;npZ=cz;npT+=dt;
 let on=0;if(!sky)for(const n of NPC)if(n.st&&Math.hypot(n.x-cx,n.z-cz)<F+15)on++;let tries=jump?60:2;
 for(const n of NPC){const H=n.home,hd=Math.max(0,Math.hypot((H[0]+H[2])/2-cx,(H[1]+H[3])/2-cz)-Math.hypot(H[2]-H[0],H[3]-H[1])/2);
  if(!sky&&n.st&&(Math.hypot(n.x-cx,n.z-cz)>F+15)){n.st=0;n.p=H;n.t=(n.ph*.618)%1}
  if(!sky&&!n.st&&hd>F&&on<SWK.N&&tries>0){tries--;const q=SWK.find(cx,cz,jump);if(q){n.st=1+(n.ph*7.3%1<.16);n.p=q.p;n.t=q.t;n.face=q.h+Math.PI;n.x=q.p[0]+(q.p[2]-q.p[0])*q.t;n.z=q.p[1]+(q.p[3]-q.p[1])*q.t;on++}}
  if(!n.st&&hd>F)continue;
  const p=n.p,dx=p[2]-p[0],dz=p[3]-p[1],L=Math.hypot(dx,dz)||1,idle=n.st===2;if(!idle){n.t+=n.dir*n.spd/L*dt;if(n.t>1){n.t=1;n.dir=-1}if(n.t<0){n.t=0;n.dir=1}n.ph+=dt*(.5+n.spd*.36)/n.sc}
  const off=n.st?n.dir*(n.st===1?.28:0):n.side*n.dir,x=p[0]+dx*n.t-dz/L*off,z=p[1]+dz*n.t+dx/L*off,h=idle?n.face:Math.atan2(-dx*n.dir,-dz*n.dir);n.x=x;n.z=z;
  // turn round smoothly at the end of the route
  if(n.h===undefined)n.h=h;let a=h-n.h;a=Math.atan2(Math.sin(a),Math.cos(a));n.h+=a*Math.min(1,dt*5);
  let y=p[4];if(!y){if(n.y===undefined||(n.yt=(n.yt||0)-dt)<0){n.yt=.25;n.ty=surfaceY(x,z);if(n.y===undefined)n.y=n.ty}n.y+=(n.ty-n.y)*Math.min(1,dt*8);y=n.y}
  PEOPLE.put(n,x,y,z,n.h,idle?PEOPLE.PHONE:(n.ph%1)*PEOPLE.PF)}
 for(const s of STILL){const g=s.g.position;PEOPLE.put(s,g.x,g.y,g.z,s.g.rotation.y+Math.sin(npT*.25+s.ph)*.12,PEOPLE.STAND)}
 RIDER.draw();PEOPLE.end()}

// minimap (pre-rendered, north = up)
const MM={x0:-8450,z0:-5700,s:.25},mapC=document.createElement("canvas");mapC.width=Math.round(13450*MM.s);mapC.height=Math.round(7790*MM.s);
{const k=mapC.getContext('2d'),X=x=>(x-MM.x0)*MM.s,Z=z=>(z-MM.z0)*MM.s,path=(p,close)=>{k.beginPath();p.forEach(([x,z],i)=>k[i?'lineTo':'moveTo'](X(x),Z(z)));if(close)k.closePath()};
 k.fillStyle='#e9e6dc';k.fillRect(0,0,mapC.width,mapC.height);k.fillStyle='#bfe0a8';[...WORLD.parks,...WXI?WXI.field:[]].forEach(p=>{path(p,1);k.fill()});
 k.strokeStyle='#8ec5e8';k.lineCap='round';WORLD.waterways.forEach(w=>{k.lineWidth=Math.max(2,w.w*MM.s);path(w.p);k.stroke()});k.fillStyle='#8ec5e8';WORLD.water.forEach(p=>{path(p,1);k.fill()});if(MWR)MWR.river.forEach(p=>{path(p,1);k.fill()});
 k.fillStyle='#d4d0c8';WORLD.buildings.forEach(b=>{path(b.p,1);k.fill()});
 RD.forEach(r=>{k.strokeStyle=r.w>=14?'#f5c86a':'#ffffff';k.lineWidth=Math.max(1.5,r.w*MM.s);path(r.p);k.stroke()});
 k.strokeStyle='#888';k.lineWidth=3;WORLD.rails.forEach(r=>{path(r.p);k.stroke()});if(MRT){k.strokeStyle='#6faa2c';for(const l of MRT.lines){path(l.P);k.stroke()}}
 const lm=[['臺中驛','#b5553e'],['臺中車站','#9fb3c8'],['帝國製糖廠臺中營業所','#9c9168'],['樂成宮','#c0532d']];lm.forEach(([n,c])=>{const p=WORLD.landmarks[n];if(p){k.fillStyle=c;path(p,1);k.fill()}});
 k.font='bold 13px sans-serif';k.fillStyle='#333';const lab=(t,x,z)=>k.fillText(t,X(x),Z(z));lab('舊站',-20,-20);lab('新站',130,20);lab('轉運中心',190,-160);lab('帝國糖廠',650,180);lab('樂成宮',1340,120);lab('大魯閣/iFG',120,230);if(MRT)for(const t of MRT.ST)lab('捷運'+t.n,t.o[0]-100,t.o[1]-50);}
const mini=$('mini'),mk=mini.getContext('2d');
function drawMini(){const W=mini.width,H=mini.height,cx=(pos.x-MM.x0)*MM.s,cz=(pos.z-MM.z0)*MM.s;mk.save();mk.clearRect(0,0,W,H);mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.clip();mk.fillStyle='#2b2f33';mk.fillRect(0,0,W,H);
 mk.translate(W/2,H/2);mk.rotate(yaw);mk.drawImage(mapC,-cx,-cz);mk.restore();
 mk.save();mk.translate(W/2,H/2);mk.rotate(yaw-(tp?heading:yaw));mk.fillStyle='#ffcc33';mk.beginPath();mk.moveTo(0,-9);mk.lineTo(6,7);mk.lineTo(0,3);mk.lineTo(-6,7);mk.closePath();mk.fill();mk.restore();
 mk.strokeStyle='rgba(255,255,255,.8)';mk.lineWidth=3;mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.stroke();mk.fillStyle='#fff';mk.font='bold 12px sans-serif';mk.textAlign='center';const th=WORLD.theta*Math.PI/180,vx=Math.sin(th),vz=-Math.cos(th),rx=vx*Math.cos(yaw)-vz*Math.sin(yaw),rz=vx*Math.sin(yaw)+vz*Math.cos(yaw);mk.fillText('N',W/2+rx*(W/2-12),H/2+rz*(W/2-12)+4)}

// night mode
T.resN=ctex(1024,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,1024,256);for(let b=0;b<4;b++)if(b!==2){k.fillStyle=['#ffd28a','#fff1c9','#000','#ffc27a'][b];k.fillRect(b*256+40,56,176,128)}});
T.officeN=ctex(256,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,256,256);for(let i=0;i<4;i++)if(rnd()<.7){k.fillStyle='#dfeaff';k.fillRect(i*64+6,6,56,190)}});
const glowTex=ctex(64,64,(k)=>{const g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.3,'rgba(255,210,140,.6)');g.addColorStop(1,'rgba(255,200,120,0)');k.fillStyle=g;k.fillRect(0,0,64,64)});
const glowPts=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(LAMPS.flatMap(l=>{const s=l[3]||1;return[l[0]+Math.sin(l[2])*2.15*s,8.75*s,l[1]+Math.cos(l[2])*2.15*s]}),3)),new THREE.PointsMaterial({map:glowTex,size:9,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));glowPts.visible=false;S.add(glowPts);
// 綠空鐵道 and 綠空廊道 lamps: a small glow at the head and a pool of light on the paving; children of glowPts, so they switch with the street lamps
if(GREENR&&GREENR.glow.length){const L=GREENR.glow,p=[],u=[],ix=[];L.forEach((l,i)=>{const r=5.5,y=l[3]+.03;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(l[0]+a*r,y,l[2]+b*r);u.push(a/2+.5,b/2+.5)}ix.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2)});
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(p,3)).setAttribute('uv',new THREE.Float32BufferAttribute(u,2)).setIndex(ix);
 const pool=ctex(64,64,k=>{const g=k.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,214,150,.5)');g.addColorStop(.45,'rgba(255,200,130,.2)');g.addColorStop(1,'rgba(255,190,120,0)');k.fillStyle=g;k.fillRect(0,0,64,64)});
 glowPts.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(l=>l.slice(0,3)),3)),new THREE.PointsMaterial({map:glowTex,size:2.6,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true})))}
let night=false,TOD='dusk';
const TODS={dusk:{hi:1.45,hc:0xc9c8d2,hg:0x5d5048,si:4.3,sc:0xffb46b,sun:[-400,105,-20],lamps:true,win:.3,lab:'黃昏'},
 night:{hi:.85,hc:0x8aa0d0,hg:0x2a2630,si:.35,sc:0x9fb4ff,sun:[-220,380,-160],lamps:true,win:1,lab:'夜晚'},
 day:{hi:1.25,hc:0xe8f1ff,hg:0x6f6a5e,si:2.4,sc:0xfff0d6,sun:[-380,380,60],lamps:false,win:0,lab:'白天'}};
const pmrem=new THREE.PMREMGenerator(R),envS=new THREE.Scene();envS.add(new THREE.Mesh(skyDome.geometry,new THREE.ShaderMaterial({uniforms:{...skyU,rad:{value:50}},vertexShader:skyDome.material.vertexShader,fragmentShader:skyDome.material.fragmentShader,side:THREE.BackSide,depthWrite:false})));
let envRT=null;function updEnv(t){const H=SKYH[t],rot=skyRot(t,TODS[t].sun);skyDome.visible=!H.bg;if(H.bg){S.background=H.bg;S.backgroundRotation.set(0,rot,0);S.backgroundIntensity=LT[t].bg}
 if(QN==='low')return;if(H.env){if(!H.pm)H.pm=pmrem.fromEquirectangular(H.env);S.environment=H.pm.texture;S.environmentRotation.set(0,rot,0)}else{const rt=pmrem.fromScene(envS,0,.1,200);if(envRT)envRT.dispose();envRT=rt;S.environment=rt.texture}S.environmentIntensity=LT[t].env}
// light balance with the HDRI sky: the environment map carries the sky fill, the hemisphere light only a little bounce
const LT={day:{bg:1,env:1,hemi:.3,sun:3.6,exp:1},dusk:{bg:1,env:.9,hemi:.45,sun:3.4,exp:1},night:{bg:.6,env:.35,hemi:.5,sun:.35,exp:1}};
function setTime(t){TOD=t;if(LOAD.done)skyNeed(t);if(BAKECTL)BAKECTL.set(t==='day');const P=TODS[t],K=SKY[t];night=t==='night';$('bNight').textContent=P.lab;
 skyU.top.value.set(K.top);skyU.mid.value.set(K.mid);skyU.hor.value.set(K.hor);skyU.gnd.value.set(K.gnd);skyU.sunC.value.set(K.sun);skyU.glow.value=K.glow;skyU.sunD.value.set(...P.sun).normalize();
 S.background=new THREE.Color(K.fog);S.fog.color.set(K.fog);hemi.intensity=SKYH[t].env?LT[t].hemi:P.hi;hemi.color.set(P.hc);hemi.groundColor.set(P.hg);sun.intensity=SKYH[t].env?LT[t].sun:P.si;sun.color.set(P.sc);SUN.set(...(SKYH[t].bg?skySun(t,P.sun):P.sun));R.toneMappingExposure=LT[t].exp;glowPts.visible=P.lamps;
 const on=P.win>0,w=P.win,em=(m,map,c)=>{m.emissive.set(on?c:0x000000).multiplyScalar(w);m.emissiveMap=on?map:null;m.needsUpdate=true};em(MAT.shop,PX.shop_e,0xcccccc);em(MAT.res,T.resN,0xffffff);em(MAT.office,PX.office_e,0xcccccc);em(MAT.fac,PX.fac_e,0xffffff);
 underM.emissive.set(on?0x555a60:0).multiplyScalar(w);em(MAT.fins,T.fins,0x556677);TXTM.forEach(m=>{m.emissive.set(on?0x999999:0).multiplyScalar(w);m.emissiveMap=on?m.map:null;m.needsUpdate=true});if(R.shadowMap.autoUpdate===false)R.shadowMap.needsUpdate=true;updEnv(t)}
function setNight(on){setTime(on?'night':'dusk')}
$('bNight').onclick=()=>setTime({dusk:'night',night:'day',day:'dusk'}[TOD]);setTime('day');

{const lab={high:'畫質:高',mid:'畫質:中',low:'畫質:低'};$('bQ').textContent=lab[QN];$('bQ').onclick=()=>{const nx={high:'mid',mid:'low',low:'high'}[QN];QSTORE.set('tc3dQ',nx);MENU.keep();location.reload()}}
$('bView').onclick=()=>{tp=!tp;$('bView').textContent=tp?'第一人稱':'第三人稱'};
function ceilAt(x,z,y=0){for(const w of WALK){if(!w.ceil||Math.abs(w.y-y)>2)continue;const[t,o]=fLoc(w,x,z);if(t>w.t0&&t<w.t1&&o>w.o0&&o<w.o1)return w.ceil}const sh=SHOPR.find(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]&&Math.abs((r[4]||0)-y)<3);if(sh)return (sh[4]||0)+3.9;const inS=x>42.5+SDX&&x<152.5+SDX;
 if(inS&&y<4&&z>71+SDZ&&z<158+SDZ&&!L2H.some(r=>inR(r,x,z)))return FASC-.4;
 if(inS&&y>4&&y<11.5&&z>100.3+SDZ&&z<158+SDZ&&!OPEN.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]))return L2+4.1;return 1e9}
function updatePlayer(dt,moving,mvx,mvz,speed){
 if(moving){const th=Math.atan2(-mvx,-mvz);let d=th-heading;d=Math.atan2(Math.sin(d),Math.cos(d));heading+=d*Math.min(1,dt*10)}
 const fy=pos.y<.05&&pos.y>-.05?surfaceY(pos.x,pos.z):0;footY+=(fy-footY)*Math.min(1,dt*12);
 PL.g.visible=tp;PL.g.position.set(pos.x,pos.y+footY,pos.z);PL.g.rotation.y=heading;
 // cadence rises with speed, but slower than the ground covered: the game's walk is quicker than a real one
 if(HERO.ready){const run=Math.max(0,Math.min(1,(speed-4.4)/2.4));gaitAmt+=((moving?Math.min(1,.35+speed/5):0)-gaitAmt)*Math.min(1,dt*9);gaitRun+=((moving?run:0)-gaitRun)*Math.min(1,dt*7);phase+=dt*(speed>.1?.72+speed*.145+gaitRun*.14:0)/Math.sqrt(HERO.K);HERO.hat.visible=false;PV.blob.visible=true;HERO.gait(phase%1,gaitRun,gaitAmt,performance.now()/1000)}
 placeRide();if((toastT-=dt)<0&&!hud.hidden)hud.hidden=true;
 const indoor=pos.y<11.5&&ceilAt(pos.x,pos.z,pos.y)<pos.y+6;
 if(tp){const D=HERO.kid?indoor?2.1:2.3:indoor?3.2:4.4,cp=Math.max(-.15,Math.min(1.2,.28-pitch)),tx=pos.x,ty=pos.y+(HERO.kid?.8:1.6),tz=pos.z;let E=D;if(pos.y<3)for(let d=.8;d<=D;d+=.4)if(inBld(tx+Math.sin(yaw)*Math.cos(cp)*d,tz+Math.cos(yaw)*Math.cos(cp)*d)){E=Math.max(.9,d-.4);break}walkD+=(E-walkD)*Math.min(1,dt*(E<walkD?14:3));cam.position.set(tx+Math.sin(yaw)*Math.cos(cp)*walkD,ty+Math.sin(cp)*walkD,tz+Math.cos(yaw)*Math.cos(cp)*walkD);if(cam.position.y<pos.y+.4)cam.position.y=pos.y+.4;if(pos.y<11.5){const c=ceilAt(cam.position.x,cam.position.z,pos.y);if(cam.position.y>c)cam.position.y=c}cam.lookAt(tx,ty,tz)}
 else{cam.position.set(pos.x,pos.y+1.65,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ')}}

window.__lt={R,S,sun,hemi,LT,setTime,THREE,COMP};
