// ---------- sitting down: train seats (TRIN.seats) and the station's chairs, benches and stools (SITP) ----------
// F or the button sits on the nearest free place, F or walking stands up again. On a seat the view changes to the player's own eyes, so that the
// window fills the picture; 第三人稱 shows the seated player from the front.
// SIT.s = {tr,i,a,o,ph} in a train (car frame: a forward, o right, ph = facing, 0 forward, + left) or {x,y,z,h} in the station; `sh` = seat height, `look` = first glance.
const SIT={s:null,near:null,tp:true,was:true,arm:false,dy:0,dp:0,k:0,off:new THREE.Vector3()};
const SEYE=.79,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),carYaw=c=>Math.atan2(-c.dz,c.dx)-Math.PI/2;
const sitInput=()=>Math.hypot((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x)>.3;
// nearest place within reach, preferring what the player looks at
function seatNear(){let best=null,bs=1e9;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 const see=(x,z,mk)=>{const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz);if(d>1.3)return;const s=d-(dx*fx+dz*fz)*.6;if(s<bs){bs=s;best=mk}};
 if(TRD.tr){const{tr,i}=TRD,c=tr.cars[i],e=i===tr.k.n-1?-1:1;for(const[n,q]of tr.k.seats(i).entries()){if(!RIDER.free(tr,i,n))continue;const a=q[0]*e,o=q[1]*e;if(Math.abs(a-TRD.a)>1.3)continue;const[x,z]=carP(c,a,o);see(x,z,()=>({tr,i,a,o,ph:q[2]+(e<0?Math.PI:0),look:q[3],sh:.44}))}}
 else for(const q of SITP){if(Math.abs(q.x-pos.x)>1.3||Math.abs(q.z-pos.z)>1.3||Math.abs(q.y-pos.y)>.5)continue;
  see(q.x,q.z,()=>{let h=q.yaw+Math.PI;if(q.free==='round')h=yaw;else if(q.free&&Math.cos(h-yaw)>0)h+=Math.PI;return{x:q.x,y:q.y,z:q.z,h,look:0,sh:q.sh}})}
 return best}
function sitDown(){if(SIT.s||!SIT.near||mode!=='walk'||ride)return;const s=SIT.near();SIT.s=s;s.back=pos.clone();if(s.tr)TRD.o=Math.max(-.5,Math.min(.5,TRD.o));// not left standing in a doorway: the train would wait
 SIT.was=tp;SIT.tp=tp=false;SIT.arm=false;viewLabel();sitAt();SIT.dy=wrapA(heading+s.look-yaw);SIT.dp=-.03-pitch;SIT.k=1;SIT.off.copy(cam.position).sub(sitEye(V));say(s.tr?'坐好了，拖曳畫面看窗外，按 F 站起來':'坐好了，按 F 站起來')}
function sitUp(){const s=SIT.s;if(!s)return;SIT.s=null;if(!s.tr)pos.copy(s.back);if(tp===SIT.tp&&!tp)tp=SIT.was;viewLabel();pitch=0;camT=.9;walkD=1.2;nearClip(s.tr?.1:NEAR)}
const viewLabel=()=>{$('bView').textContent=tp?'第一人稱':'第三人稱'};
$('bSit').onclick=()=>SIT.s?sitUp():sitDown();addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&mode==='walk'&&!ride)SIT.s?sitUp():sitDown()});
function sitAt(){const s=SIT.s;if(s.tr){const c=s.tr.cars[s.i],[x,z]=carP(c,s.a,s.o);pos.set(x,s.tr.k.RY+s.tr.k.F+c.y,z);heading=carYaw(c)+s.ph}else{pos.set(s.x,s.y,s.z);heading=s.h}}
const sitEye=out=>out.set(pos.x-Math.sin(heading)*.14,pos.y+SIT.s.sh+SEYE,pos.z-Math.cos(heading)*.14);
function sitPose(sh){if(!HERO.kid){const hi=sh>.6,fy=hi?.33:.09,fz=hi?-.3:-.45,v=HERO.v3;HERO.sit({hip:[0,sh+.1,0],lean:-.06,curve:.02,knee:.2,splay:.14,feet:[[-.12,fy,fz],[.12,fy,fz+.03]],toe:0,nod:-.03,look:Math.max(-.9,Math.min(.9,tp?0:wrapA(yaw-heading))),grip:.35,grip2:.45,pole:s=>v(s*.7,-1,.5),
 hands:[-1,1].map(s=>({p:v(s*.13,sh+.2,-.3),f:v(-s*.18,-.12,-1),k:v(-s,.25,0)}))});return}
 const v=HERO.v3;HERO.sit({seat:sh+.012,lap:true,hip:[0,sh+.08,-.1],lean:-.05,curve:.02,knee:.02,splay:.08,feet:[[-.055,sh-.13,-.335],[.055,sh-.13,-.32]],toe:0,nod:-.03,look:Math.max(-.9,Math.min(.9,tp?0:wrapA(yaw-heading))),grip:.35,grip2:.45,pole:s=>v(s*.7,-1,.5),
 hands:[-1,1].map(s=>({p:v(s*.085,sh+.185,-.235),f:v(-s*.18,-.12,-1),k:v(-s,.25,0)}))})}
// replaces walk() while seated
function sitStep(dt){const s=SIT.s,inp=sitInput();if(!inp)SIT.arm=true;else if(SIT.arm){sitUp();return}
 if(s.tr)trainTurn();if(keys.ArrowLeft)yaw+=1.6*dt;if(keys.ArrowRight)yaw-=1.6*dt;
 if(tp!==SIT.tp){SIT.tp=tp;SIT.k=0;SIT.dp=0;pitch=tp?-.05:-.03;SIT.dy=0;yaw=tp?heading+Math.PI-.5:heading+s.look}
 {const e=Math.min(1,dt*5),a=SIT.dy*e,b=SIT.dp*e;yaw+=a;SIT.dy-=a;pitch+=b;SIT.dp-=b}
 sitAt();spd=0;updatePlayer(dt,false,0,0,0);if(HERO.ready)sitPose(s.sh);
 if(!tp){nearClip(.08);PL.g.visible=false;SIT.k=Math.max(0,SIT.k-dt*2);const e=SIT.k*SIT.k*(3-2*SIT.k);sitEye(cam.position).addScaledVector(SIT.off,e);cam.rotation.set(pitch,yaw,0,'YXZ')}
 else{nearClip(s.tr?.1:NEAR);if(s.tr)trainView(dt,s.tr.cars[s.i],pos.x,pos.z,1);else cam.position.y-=.45}
 if(s.tr)trainSway(s.tr)}
function sitHUD(){const b=$('bSit');if(mode!=='walk'||ride){if(SIT.s){SIT.s.back=pos.clone();sitUp()}b.hidden=true;return}
 SIT.near=SIT.s?null:seatNear();b.hidden=!SIT.s&&!SIT.near;b.textContent=SIT.s?'站起來 (F)':'坐下 (F)'}
