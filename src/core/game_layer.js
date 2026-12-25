// ---------- game layer: player character, scooter, pedestrians, minimap, night ----------
let tp=true,heading=0,phase=0,spd=0,gaitRun=0,gaitAmt=0,footY=0,walkD=4.4;// walkD: camera distance, shortened so that no wall comes between camera and player
const lm=c=>new THREE.MeshLambertMaterial({color:c});
const HG=(()=>{
 const tor=lathe([[.001,.86],[.165,.88],[.18,.98],[.15,1.1],[.172,1.28],[.205,1.42],[.18,1.5],[.1,1.55],[.05,1.57]],10);tor.scale(1,1,.62);
 const hip=lathe([[.001,.84],[.17,.85],[.18,.92],[.17,.98],[.001,.99]],12);hip.scale(1,1,.66);
 const torso=mergeG([vcol(tor,0xffffff),vcol(hip,0x4a4a4a)],['position','normal','color']);
 const hd=new THREE.SphereGeometry(.118,12,9);hd.scale(1,1.13,1.06);hd.translate(0,1.735,0);const jaw=new THREE.SphereGeometry(.085,8,5);jaw.scale(1,.8,1);jaw.translate(0,1.66,-.03);
 const nk=new THREE.CylinderGeometry(.052,.058,.12,10);nk.translate(0,1.6,0);const nose=new THREE.ConeGeometry(.022,.05,6);nose.rotateX(-Math.PI/2);nose.translate(0,1.72,-.13);
 const ears=[-1,1].map(s=>{const e=new THREE.SphereGeometry(.028,8,6);e.scale(.5,1,.8);e.translate(s*.118,1.73,0);return vcol(e,0xffffff)});
 const eyes=[-1,1].map(s=>{const e=new THREE.SphereGeometry(.016,8,6);e.translate(s*.042,1.755,-.112);return vcol(e,0x1a1412)});
 const brows=[-1,1].map(s=>bx(.045,.009,.01,s*.042,1.79,-.118,0x2a2018));
 const hr=new THREE.SphereGeometry(.128,12,6,0,Math.PI*2,0,Math.PI*.5);hr.scale(1,1.08,1.08);hr.translate(0,1.758,.008);const fr=new THREE.SphereGeometry(.126,8,4,Math.PI*.15,Math.PI*.7,Math.PI*.35,Math.PI*.25);fr.rotateY(Math.PI);fr.translate(0,1.74,.02);
 const head=mergeG([vcol(hd,0xffffff),vcol(jaw,0xffffff),vcol(nk,0xffffff),vcol(nose,0xffffff),...ears,...eyes,...brows,vcol(hr,0x141210),vcol(fr,0x141210)],['position','normal','color']);
 const lh=new THREE.CylinderGeometry(.13,.15,.36,14,1,true,Math.PI*.15,Math.PI*1.7);lh.rotateY(Math.PI/2+Math.PI);lh.translate(0,1.6,.03);const lb=new THREE.SphereGeometry(.135,14,8,0,Math.PI*2,0,Math.PI*.5);lb.scale(1.05,1,1.12);lb.translate(0,1.77,.01);
 const hairLong=mergeG([vcol(lh,0x15110f),vcol(lb,0x15110f)],['position','normal','color']);
 const lg=lathe([[.001,0],[.088,-.02],[.082,-.2],[.066,-.44],[.064,-.5],[.06,-.66],[.042,-.84],[.001,-.86]],10);const sho=new THREE.BoxGeometry(.11,.08,.26);sho.translate(0,-.885,-.045);const toe=new THREE.SphereGeometry(.058,8,6);toe.scale(1,.7,1.2);toe.translate(0,-.88,-.15);
 const leg=mergeG([vcol(lg,0xffffff),vcol(sho,0x1a1a1a),vcol(toe,0x1a1a1a)],['position','normal','color']);
 const ar=lathe([[.001,0],[.05,-.02],[.048,-.28],[.04,-.32],[.036,-.56],[.001,-.58]],8);const hn=new THREE.SphereGeometry(.048,8,6);hn.scale(.8,1.1,1);hn.translate(0,-.62,0);
 const arm=mergeG([vcol(ar,0xffffff),vcol(hn,0xffffff)],['position','normal','color']);
 const sl=new THREE.CylinderGeometry(.068,.062,.24,10);sl.translate(0,-.1,0);const sleeve=mergeG([vcol(sl,0xffffff)],['position','normal','color']);
 const bag=new THREE.BoxGeometry(.3,.38,.14);bag.translate(0,1.25,.19);
 return{torso,head,hairLong,leg,arm,sleeve,bag}})();
function makeHuman(shirt,pants,skin=0xe0b48f,longHair=false){const g=new THREE.Group(),legs=[],arms=[],mat=c=>new THREE.MeshLambertMaterial({color:c,vertexColors:true});
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.095,.93,0);p.add(new THREE.Mesh(HG.leg,mat(pants)));g.add(p);legs.push(p)}
 g.add(new THREE.Mesh(HG.torso,mat(shirt)));g.add(new THREE.Mesh(HG.head,mat(skin)));if(longHair)g.add(new THREE.Mesh(HG.hairLong,mat(0xffffff)));
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.25,1.46,0);p.rotation.z=s*.07;p.add(new THREE.Mesh(HG.arm,mat(skin)),new THREE.Mesh(HG.sleeve,mat(shirt)));g.add(p);arms.push(p)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return{g,legs,arms}}

// the player: skinned model from kit/hero.js; the simple figure stands in only if the model cannot be loaded
const PL={g:HERO.g};S.add(PL.g);PL.g.visible=false;HERO.load.then(ok=>{if(!ok)PL.g.add(makeHuman(0x2f6fb0,0x30343a).g)});
// height of the surface under the feet: carriageways and sidewalks are raised above the ground plane the walker moves on
const _sw=[...MAJOR];function surfaceY(x,z){if(roadsAt(x,z))return .085;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const s of RSEG.get((Math.floor(x/30)+a)+','+(Math.floor(z/30)+b))||[]){if(!_sw.includes(s.r.t))continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1);if(t>=0&&t<=1&&Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+SW_W)return SWH+.005}return .06}

// pedestrians (instanced, 4 parts each)
const NPC=[],PATHS=[[50+SDX,75+SDZ,145+SDX,92+SDZ,L2],[52+SDX,92+SDZ,140+SDX,78+SDZ,L2],[64+SDX,93.5+SDZ,130+SDX,93.5+SDZ,L2],[0+SDX,110.3+SDZ,200+SDX,110.3+SDZ,15.3],[10+SDX,127.3+SDZ,210+SDX,127.3+SDZ,15.3],[-20+SDX,148.6+SDZ,200+SDX,148.6+SDZ,15.3],[64+SDX,106+SDZ,108+SDX,106+SDZ,L2],[114+SDX,145.5+SDZ,138+SDX,119+SDZ,L2],[-60,-25,55,-25,0],[-50,-38,40,-15,0],[-40,-12,30,-12,0]];
PATHS.push(...(ELINE.npcPaths||[]),...NMPATHS);
RD.forEach(r=>{if(!['primary','trunk','secondary','tertiary'].includes(r.t))return;for(let k=1;k<r.p.length;k++){const[x0,z0]=r.p[k-1],[x1,z1]=r.p[k],L=Math.hypot(x1-x0,z1-z0);if(L<25||Math.hypot((x0+x1)/2-100,(z0+z1)/2)>800||PATHS.length>70)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L,o=r.w/2+1.6;for(const sd of[-1,1])PATHS.push([x0+nx*o*sd,z0+nz*o*sd,x1+nx*o*sd,z1+nz*o*sd,0])}});
for(let i=0;i<140;i++){const p=PATHS[i%PATHS.length];NPC.push({p,t:rnd(),dir:rnd()<.5?1:-1,v:(1.1+rnd()*.6)/Math.hypot(p[2]-p[0],p[3]-p[1]),side:(rnd()-.5)*1.6,ph:rnd()*6})}
const NN=NPC.length,hm=()=>new THREE.MeshLambertMaterial({vertexColors:true});
const torsoIM=new THREE.InstancedMesh(HG.torso,hm(),NN),headIM=new THREE.InstancedMesh(HG.head,hm(),NN),hairIM=new THREE.InstancedMesh(HG.hairLong,hm(),NN),legIM=new THREE.InstancedMesh(HG.leg,hm(),NN*2),armIM=new THREE.InstancedMesh(HG.arm,hm(),NN*2),slvIM=new THREE.InstancedMesh(HG.sleeve,hm(),NN*2),bagIM=new THREE.InstancedMesh(HG.bag,new THREE.MeshLambertMaterial({color:0xffffff}),NN);
const SHIRT=[0xffffff,0xe53935,0x1e88e5,0x43a047,0xfdd835,0x212121,0x8e24aa,0xff7043,0x90a4ae,0xf8bbd0,0xbcaaa4,0x4db6ac,0xf5f0e6,0x37474f],PANTS=[0x263238,0x1a237e,0x3e2723,0x37474f,0xd7ccc8,0x111111,0x5d4037,0x455a64,0x2f4f6f],SKIN=[0xe8c0a0,0xd9a77f,0xc68d64,0xf0cdb0,0xe2b48c];
NPC.forEach((n,i)=>{n.sc=.9+rnd()*.16;n.bag=rnd()<.35;n.long=rnd()<.4;const sh=C(pick(SHIRT));torsoIM.setColorAt(i,sh);slvIM.setColorAt(i*2,sh);slvIM.setColorAt(i*2+1,sh);const sk=C(pick(SKIN));headIM.setColorAt(i,sk);hairIM.setColorAt(i,C(pick([0xffffff,0xffffff,0xb08060,0x8a5a3a])));armIM.setColorAt(i*2,sk);armIM.setColorAt(i*2+1,sk);const pc=C(pick(PANTS));legIM.setColorAt(i*2,pc);legIM.setColorAt(i*2+1,pc);bagIM.setColorAt(i,C(pick([0x212121,0x5d4037,0x1565c0,0xc62828,0x9e9e9e])))});
const NIMS=[torsoIM,headIM,hairIM,legIM,armIM,slvIM,bagIM];NIMS.forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
const _A=new THREE.Matrix4(),_B=new THREE.Matrix4(),_R=new THREE.Matrix4(),_T=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_V=new THREE.Vector3(),_S=new THREE.Vector3(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
function moveNPC(dt){NPC.forEach((n,i)=>{const p=n.p;n.t+=n.dir*n.v*dt;if(n.t>1){n.t=1;n.dir=-1}if(n.t<0){n.t=0;n.dir=1}
 const dx=(p[2]-p[0])*n.dir,dz=(p[3]-p[1])*n.dir,L=Math.hypot(dx,dz)||1,h=Math.atan2(-dx,-dz),ox=-dz/L*n.side,oz=dx/L*n.side;
 const x=p[0]+(p[2]-p[0])*n.t+ox,z=p[1]+(p[3]-p[1])*n.t+oz,y=p[4];n.ph+=dt*6.2;const sw=Math.sin(n.ph)*.45,bob=Math.abs(Math.cos(n.ph))*.025;
 _Q.setFromAxisAngle(UP,h);_A.compose(_V.set(x,y+bob,z),_Q,_S.set(n.sc,n.sc,n.sc));
 torsoIM.setMatrixAt(i,_A);headIM.setMatrixAt(i,_A);hairIM.setMatrixAt(i,n.long?_A:ZERO);bagIM.setMatrixAt(i,n.bag?_A:ZERO);
 for(const[s,k]of[[-1,0],[1,1]]){_B.copy(_A).multiply(_T.makeTranslation(s*.095,.93,0)).multiply(_R.makeRotationX(sw*s));legIM.setMatrixAt(i*2+k,_B);
  _B.copy(_A).multiply(_T.makeTranslation(s*.25,1.46,0)).multiply(_R.makeRotationX(-sw*s*.8)).multiply(_T.makeRotationZ(s*.07));armIM.setMatrixAt(i*2+k,_B);slvIM.setMatrixAt(i*2+k,_B)}});
 NIMS.forEach(m=>m.instanceMatrix.needsUpdate=true)}

// minimap (pre-rendered, north = up)
const MM={x0:-2630,z0:-3170,s:.25},mapC=document.createElement('canvas');mapC.width=Math.round(4430*MM.s);mapC.height=Math.round(4470*MM.s);
{const k=mapC.getContext('2d'),X=x=>(x-MM.x0)*MM.s,Z=z=>(z-MM.z0)*MM.s,path=(p,close)=>{k.beginPath();p.forEach(([x,z],i)=>k[i?'lineTo':'moveTo'](X(x),Z(z)));if(close)k.closePath()};
 k.fillStyle='#e9e6dc';k.fillRect(0,0,mapC.width,mapC.height);k.fillStyle='#bfe0a8';WORLD.parks.forEach(p=>{path(p,1);k.fill()});
 k.strokeStyle='#8ec5e8';k.lineCap='round';WORLD.waterways.forEach(w=>{k.lineWidth=Math.max(2,w.w*MM.s);path(w.p);k.stroke()});k.fillStyle='#8ec5e8';WORLD.water.forEach(p=>{path(p,1);k.fill()});
 k.fillStyle='#d4d0c8';WORLD.buildings.forEach(b=>{path(b.p,1);k.fill()});
 RD.forEach(r=>{k.strokeStyle=r.w>=14?'#f5c86a':'#ffffff';k.lineWidth=Math.max(1.5,r.w*MM.s);path(r.p);k.stroke()});
 k.strokeStyle='#888';k.lineWidth=3;WORLD.rails.forEach(r=>{path(r.p);k.stroke()});
 const lm=[['臺中驛','#b5553e'],['臺中車站','#9fb3c8'],['帝國製糖廠臺中營業所','#9c9168'],['樂成宮','#c0532d']];lm.forEach(([n,c])=>{const p=WORLD.landmarks[n];if(p){k.fillStyle=c;path(p,1);k.fill()}});
 k.font='bold 13px sans-serif';k.fillStyle='#333';const lab=(t,x,z)=>k.fillText(t,X(x),Z(z));lab('舊站',-20,-20);lab('新站',130,20);lab('轉運中心',190,-160);lab('帝國糖廠',650,180);lab('樂成宮',1340,120);lab('大魯閣/iFG',120,230);}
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
function setTime(t){TOD=t;if(BAKECTL)BAKECTL.set(t==='day');const P=TODS[t],K=SKY[t];night=t==='night';$('bNight').textContent=P.lab;
 skyU.top.value.set(K.top);skyU.mid.value.set(K.mid);skyU.hor.value.set(K.hor);skyU.gnd.value.set(K.gnd);skyU.sunC.value.set(K.sun);skyU.glow.value=K.glow;skyU.sunD.value.set(...P.sun).normalize();
 S.background=new THREE.Color(K.fog);S.fog.color.set(K.fog);hemi.intensity=SKYH[t].env?LT[t].hemi:P.hi;hemi.color.set(P.hc);hemi.groundColor.set(P.hg);sun.intensity=SKYH[t].env?LT[t].sun:P.si;sun.color.set(P.sc);SUN.set(...(SKYH[t].bg?skySun(t,P.sun):P.sun));R.toneMappingExposure=LT[t].exp;glowPts.visible=P.lamps;
 const on=P.win>0,w=P.win,em=(m,map,c)=>{m.emissive.set(on?c:0x000000).multiplyScalar(w);m.emissiveMap=on?map:null;m.needsUpdate=true};em(MAT.sign,T.sign,0xffffff);em(MAT.shop,PX.shop_e,0xcccccc);em(MAT.res,T.resN,0xffffff);em(MAT.office,PX.office_e,0xcccccc);em(MAT.fac,PX.fac_e,0xffffff);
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
 if(HERO.ready){const run=Math.max(0,Math.min(1,(speed-4.4)/2.4));gaitAmt+=((moving?Math.min(1,.35+speed/5):0)-gaitAmt)*Math.min(1,dt*9);gaitRun+=((moving?run:0)-gaitRun)*Math.min(1,dt*7);phase+=dt*(speed>.1?.72+speed*.145+gaitRun*.14:0);HERO.hat.visible=false;PV.blob.visible=true;HERO.gait(phase%1,gaitRun,gaitAmt,performance.now()/1000)}
 placeRide();if((toastT-=dt)<0&&!hud.hidden)hud.hidden=true;
 const indoor=pos.y<11.5&&ceilAt(pos.x,pos.z,pos.y)<pos.y+6;
 if(tp){const D=indoor?3.2:4.4,cp=Math.max(-.15,Math.min(1.2,.28-pitch)),tx=pos.x,ty=pos.y+1.6,tz=pos.z;let E=D;if(pos.y<3)for(let d=.8;d<=D;d+=.4)if(inBld(tx+Math.sin(yaw)*Math.cos(cp)*d,tz+Math.cos(yaw)*Math.cos(cp)*d)){E=Math.max(.9,d-.4);break}walkD+=(E-walkD)*Math.min(1,dt*(E<walkD?14:3));cam.position.set(tx+Math.sin(yaw)*Math.cos(cp)*walkD,ty+Math.sin(cp)*walkD,tz+Math.cos(yaw)*Math.cos(cp)*walkD);if(cam.position.y<pos.y+.4)cam.position.y=pos.y+.4;if(pos.y<11.5){const c=ceilAt(cam.position.x,cam.position.z,pos.y);if(cam.position.y>c)cam.position.y=c}cam.lookAt(tx,ty,tz)}
 else{cam.position.set(pos.x,pos.y+1.65,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ')}}

window.__lt={R,S,sun,hemi,LT,setTime,THREE,COMP};
