// ---------- kit：主角（有骨架） ----------
// 模型 public/models/hero.glb 由 scripts/hero_build.py 從 MakeHuman 核心素材（CC0）轉出。面向 -z，腳底 y=0，公尺。
// 每根骨頭的初始旋轉都是 0，所以姿勢就是繞主角自己的 x/y/z 軸轉；手腳用兩段 IK 對準握把、方向盤、踏板。
// HERO.pose(kind, t, o)：kind = idle | gait | ride | drive。沒載入完成前 HERO.ready 是 false，畫面上先沒有主角。
// 主角有兩個：大人（hero.glb）和小孩（專屬連結，core/my_hero.js）。o.kid 是模型載入後看腿長決定的；鏡頭、安全帽、坐姿照它選。
// makeRig 也給路人用（kit/people.js）：同一副骨架、同一套走路動作。
// A model whose material is called "drawn" brings its light along in the picture. Such a picture is shown as it is: the scene only makes it
// brighter or darker, and the film curve (ACES) that comes later is taken off beforehand.
// The head has two pictures, one from the front and one from the side. _side holds where a point lies in the side picture and how far it faces
// sideways; the more the camera looks at the head from the side, the more that picture takes over.
// The eyes are part of the picture too. userData.lids says where they lie in it and where, elsewhere in the picture, their shut lids are
// (alpha .15 to .85 = how far down the lid has come when it reaches that place); the third one belongs to the side picture.
const drawnLight=(sh,blink,lids)=>{const L=(lids||[]).concat([0,1,2].map(()=>[9,9,1,1,0,0,1,1])).slice(0,3);
 sh.uniforms.uBlink=blink;sh.uniforms.uEye={value:L.map(l=>new THREE.Vector4(...l.slice(0,4)))};sh.uniforms.uLid={value:L.map(l=>new THREE.Vector4(...l.slice(4)))};
 sh.vertexShader=sh.vertexShader.replace('void main() {',`varying vec3 vSide;varying vec3 vAcross;
#ifdef USE_SKINNING
attribute vec3 _side;
#endif
void main() {`).replace('#include <project_vertex>',`#include <project_vertex>
 vSide=vec3(0.,0.,-9.);vAcross=vec3(0.);
#ifdef USE_SKINNING
 vSide=_side;vAcross=(modelViewMatrix*((boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*vec4(1.,0.,0.,0.))).xyz;
#endif`);
 sh.fragmentShader=sh.fragmentShader.replace('void main() {',`varying vec3 vSide;varying vec3 vAcross;
vec3 unFilm(vec3 c){
  c=max(mat3(.64304,.05927,.00596,.31119,.93144,.06393,.04578,.00929,.93012)*c,0.);vec3 a=1.-.983729*c,b=.0245786-.432951*c,k=-.000090537-.238081*c;
  c=(sqrt(b*b-4.*a*k)-b)/(2.*a);return mat3(1.76474,-.14703,-.03634,-.67578,1.16025,-.16244,-.08896,-.01322,1.19877)*c*.6;}
uniform float uBlink;uniform vec4 uEye[3];uniform vec4 uLid[3];
vec3 lid(vec3 c,vec2 p,vec4 eye,vec4 shut){
  vec2 q=(p-eye.xy)/eye.zw;vec4 s=texture2D(map,shut.xy+clamp(q,0.,1.)*shut.zw);if(uBlink<.01||q.x<0.||q.y<0.||q.x>1.||q.y>1.)return c;
  float t=(s.a-.15)/.7,b=uBlink*1.04,on=smoothstep(0.,.12,uBlink),l=(t-b+.05)/.10;
  return mix(c,s.rgb,on*(1.-smoothstep(b-.05,b+.05,t)))*(1.-on*.78*exp(-l*l)*step(t,1.17)*smoothstep(.06,.17,q.x)*smoothstep(.06,.17,1.-q.x));}// skin down to the edge of the lid, and the lashes along it
void main() {`).replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb=lid(lid(diffuseColor.rgb,vMapUv,uEye[0],uLid[0]),vMapUv,uEye[1],uLid[1]);
 {vec2 sp=.75+clamp(vSide.xy,.004,.996)*.25;vec4 s=texture2D(map,sp);s.rgb=lid(s.rgb,sp,uEye[2],uLid[2]);
  float w=s.a*step(-1.,vSide.z)*smoothstep(.83,.93,abs(dot(normalize(vViewPosition),normalize(vAcross+vec3(0.,0.,1e-6))))+.22*(vSide.z-.6));
  if(vMapUv.y<.5&&vMapUv.x<.5)w*=1.-smoothstep(.60,.64,vSide.y)*smoothstep(.025,.08,s.g);// hair stays hair where the picture shows the neck
  diffuseColor.rgb=mix(diffuseColor.rgb,s.rgb,w);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),vMapUv.x<.5&&vMapUv.y>.5?.94:vMapUv.x>.75&&vMapUv.y>.4&&vMapUv.y<.44?.25:.8));`).replace('#include <opaque_fragment>',`{
  vec3 E=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004));float e=dot(E,vec3(.3,.5,.2));
  outgoingLight=unFilm(min(diffuseColor.rgb*min(pow(e,.45),1.)*mix(vec3(1.),E/max(e,.001),.2),vec3(.93)));}
 #include <opaque_fragment>`)};
const makeRig=()=>{const g=new THREE.Group(),B={},REST={},CH={},hat=new THREE.Group();let pel=null;
 const o={g,hat,ready:false,kid:false,H:1.74,K:1,spread:0,seat:{value:-9},blink:{value:0}};// K: leg length against the adult the walk was made for; spread: arms held off a wide skirt
 const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),q4=()=>new THREE.Quaternion();
 const MQ={},MP={},_a=v3(),_b=v3(),_c=v3(),_d=v3(),_q=q4(),_e=new THREE.Euler(),DEG=Math.PI/180;
 // forward kinematics in the hero's own space: MQ/MP = rotation/position of a bone
 const PAR={};
 function put(b,q){const p=PAR[b],P=p?MQ[p]:null;B[b].quaternion.copy(P?_q.copy(P).invert().multiply(q):q);MQ[b].copy(q);place(b)}
 function place(b){const p=PAR[b];if(!p)return MP[b].copy(B[b].position);MP[b].copy(B[b].position).applyQuaternion(MQ[p]).add(MP[p])}
 function rot(b,x=0,y=0,z=0){B[b].quaternion.setFromEuler(_e.set(x,y,z,'YXZ'));const p=PAR[b];if(p)MQ[b].copy(MQ[p]).multiply(B[b].quaternion);else MQ[b].copy(B[b].quaternion);place(b)}
 const T1=q4(),T2=q4();
 // turn bone b so that its rest direction toward `child` points along dir, with no extra twist
 function aim(b,child,dir){const p=MQ[PAR[b]];place(b);_a.copy(REST[child]).applyQuaternion(p).normalize();_b.copy(dir).normalize();T1.setFromUnitVectors(_a,_b).multiply(p);put(b,T2.copy(T1))}
 // two-bone reach: upper→lower→end at target, elbow/knee pushed toward pole
 function reach(up,lo,end,target,pole){place(up);const l1=REST[lo].length(),l2=REST[end].length(),S=MP[up],t=_c.copy(target).sub(S);let d=t.length();const m=(l1+l2)*.998;if(d>m){t.multiplyScalar(m/d);d=m}
  const u=t.clone().multiplyScalar(1/d),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),n=_d.copy(pole).addScaledVector(u,-pole.dot(u)).normalize(),E=u.clone().multiplyScalar(a).addScaledVector(n,h),F=t.clone().sub(E);aim(up,lo,E);aim(lo,end,F)}
 // hand orientation from the finger direction f and the thumb-side direction k (hero space)
 const basis=(f,k)=>{const F=f.clone().normalize(),K=k.clone().addScaledVector(F,-k.dot(F)).normalize(),M=new THREE.Matrix4().makeBasis(F,K,v3().crossVectors(F,K));return q4().setFromRotationMatrix(M)};
 const HB={},CURL={};
 function hand(s,f,k){put('hand'+s,basis(f,k).multiply(HB[s]))}
 function curl(s,a,b=a,th=0){const A=CURL[s];for(const[n,x]of[['fing1',a],['fing2',b]])B[n+s].quaternion.setFromAxisAngle(A,x);B['thumb_01'+s].quaternion.setFromAxisAngle(A,th*.5);B['thumb_02'+s].quaternion.setFromAxisAngle(A,th)}
 const bump=(p,c,w)=>{let d=Math.abs(p-c);d=Math.min(d,1-d);return Math.exp(-d*d/(2*w*w))};
 const mix=(a,b,t)=>a+(b-a)*t;
 const legs=[['_l',-1,0],['_r',1,.5]];
 // run cycle, 20 keys per stride from heel strike (0): foot on the ground until .2, both feet in the air .2–.5. The stance keys were solved so that the foot
 // stays put on the ground at 7.5 m/s; hip and knee in degrees relative to the pelvis, RH = height of the pelvis (lowest in mid-stance, highest in the air)
 const RHIP=[30.4,26.4,12.4,-4.2,-29.3,-20.8,-6.3,4.6,15.7,28.4,40.7,51,58.7,62.8,63.7,61.4,56.7,50,42.7,36.3],RKNEE=[24.4,43.6,43.9,34.9,1.8,28,62,83.9,100,109.5,113,110.1,103,93.6,82,68.9,55,40,28,23],
  RANK=[3.7,24,32.1,20.8,-15.2,-23.4,-24,-20,-14,-9.8,-6,-2.7,0,1.8,3,3.8,4,3.5,3,1.6],RH=[0.87,0.853,0.844,0.847,0.858,0.882,0.898,0.904,0.902,0.89];
 const key=(K,p)=>{const n=K.length,x=((p%1+1)%1)*n,i=Math.floor(x),t=x-i,g=j=>K[(j+n)%n],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
 // eyes: shut for a moment every few seconds, now and then twice in a row
 let shutAt=2,twice=false;const eyes=()=>{if(!o.mesh)return;const t=performance.now()/1000,d=t-shutAt;let v=0;
  if(d>.36){twice=!twice&&d<1&&Math.random()<.2;shutAt=t+(twice?.05:2.2+Math.random()*3.6)}else if(d>0)v=d<.09?d/.09:d<.15?1:Math.max(0,1-(d-.15)/.17);
  o.blink.value=o.wink??v*v*(3-2*v);const m=o.mesh.morphTargetInfluences;if(m)m[0]=o.blink.value};// o.wink holds the lids, for tests
 // walk ↔ run cycle. ph = cycle phase 0..1 (left heel strike at 0), run 0..1, amt 0 (standing) .. 1
 function gait(ph,run,amt,t){eyes();o.seat.value=-9;if(o.lap)o.lap.visible=false;const br=Math.sin(t*1.7)*.012*(1-amt),sw=Math.sin(ph*6.2832),tr=Math.cos((ph-.1*run)*6.2832);// a runner's arms and trunk reach furthest at toe-off, a walker's at heel strike
  B.pelvis.position.copy(pel);rot('pelvis',-mix(.02,.1,run)*amt,-tr*mix(.09,.14,run)*amt,sw*.03*amt+Math.sin(t*.55)*.012*(1-amt));
  const tw=tr*mix(.07,.13,run)*amt;rot('spine_01',-.03*amt-run*.05*amt,tw,-sw*.02*amt);rot('spine_02',br,tw,0);rot('spine_03',br-.02,tw*.6,0);rot('neck_01',.02+run*.06*amt,-tw*.7,0);rot('head',.03+br+run*.05*amt,-tw*.7+Math.sin(t*.37)*.12*(1-amt),0);
  for(const[s,sd,off]of legs){const p=(ph+off)%1,c=Math.cos((p-.1*run)*6.2832);
   const hip=mix(8+23*Math.cos((p-.02)*6.2832),key(RHIP,p),run),kn=mix(4+13*bump(p,.14,.06)+58*bump(p,.72,.09),key(RKNEE,p),run),an=mix(4*bump(p,.42,.12)-20*bump(p,.62,.06)+3*bump(p,.95,.06),key(RANK,p),run);
   rot('thigh'+s,(hip*amt+1*(1-amt))*DEG,sd*-.05,-sd*mix(.055,.1,amt));rot('calf'+s,-(kn*amt+3*(1-amt))*DEG,0,-sd*.02);rot('foot'+s,(an*amt+2*(1-amt))*DEG,0,sd*mix(.075,.1,amt));rot('ball'+s,mix(22*bump(p,.58,.06),42*bump(p,.19,.05),run)*amt*DEG,0,0);
   // arms swing opposite to the leg on the same side
   const a=-c*mix(.38,.62,run)*amt+mix(.04,-.24,run*amt),el=mix(mix(.28,.42,amt)+a*.35,1.72+a*.3,run*amt);rot('clavicle'+s,0,0,0);
   aim('upperarm'+s,'lowerarm'+s,_d.set(sd*(mix(.17,.2,run)+o.spread),-Math.cos(a),-Math.sin(a)).clone());aim('lowerarm'+s,'hand'+s,_d.set(sd*(mix(.06,-.16,run*amt)+o.spread*.9),-Math.cos(a+el),-Math.sin(a+el)).clone());
   {const F=v3(sd*.02,-Math.cos(a+el),-Math.sin(a+el)),K=v3(-sd*.35,Math.sin(a+el),-Math.cos(a+el));hand(s,F,K)}curl(s,mix(.16,1.1,run*amt),mix(.24,1.35,run*amt),mix(.12,.5,run*amt))}
  // the lower foot stands on the ground; a runner leaves it between steps
  let lo=1e9;for(const[s]of legs){lo=Math.min(lo,MP['foot'+s].y-SOLE.foot,MP['ball'+s].y-SOLE.ball)}
  B.pelvis.position.y=pel.y+Math.max(-lo,(key(RH,ph*2)*o.K-pel.y+lo)*run*amt-lo)}
 const SOLE={foot:0,ball:0};
 // seated: hips, lean, feet and hands are given in hero space (metres, facing -z)
 function sit(p){eyes();o.seat.value=p.seat??-9;if(o.lap){o.lap.visible=!!p.lap;o.lap.position.set(...p.hip)}B.pelvis.position.set(p.hip[0],p.hip[1],p.hip[2]);rot('pelvis',-(p.lean||0)*.7+(p.tilt||0),0,p.roll||0);const l=-(p.lean||0)*.3/3+(p.curve||0);rot('spine_01',l,0,0);rot('spine_02',l,(p.turn||0)*.2,0);rot('spine_03',l,(p.turn||0)*.2,0);
  const up=(p.lean||0)-(p.tilt||0)-(p.curve||0)*3;rot('neck_01',up*.4,(p.look||0)*.4,-(p.roll||0)*.5);rot('head',up*.5+(p.nod||0),(p.look||0)*.6,-(p.roll||0)*.4);
  for(const[s,sd]of legs){const F=p.feet[sd<0?0:1],H=p.hands[sd<0?0:1];reach('thigh'+s,'calf'+s,'foot'+s,v3(F[0],F[1],F[2]),v3(sd*(p.knee??.25),1,-.35));put('foot'+s,q4().setFromEuler(new THREE.Euler(p.toe||0,-sd*(p.splay??.12),0,'YXZ')));rot('ball'+s);
   rot('clavicle'+s,0,sd*(p.sh||0),0);reach('upperarm'+s,'lowerarm'+s,'hand'+s,H.p,p.pole(sd));hand(s,H.f,H.k);curl(s,p.grip??1.15,p.grip2??1.25,.5)}}
 // the part of the skirt that lies over the lap and hangs down in front of the knees; only shown while seated on a bench or a train seat
 const lapSheet=map=>{const C=[[.13,-.055],[.105,-.095],[.085,-.14],[.078,-.195],[.06,-.24],[.0,-.262],[-.06,-.262]],nx=28,P=[],U=[],I=[];C.forEach(([y,z],j)=>{const t=j/(C.length-1),w=.105+.07*Math.min(1,t*1.5);for(let i=0;i<=nx;i++){const s=i/nx*2-1,f=Math.sin(s*17)*.006*t;P.push(s*w,y-.10*Math.abs(s)**3*(1-t*.6)+f,z+(j>4?f:0)+Math.abs(s)**3*.03*t);U.push(.25-s*.13,(.05+.93*t)*.3125);if(i<nx&&j){const a=j*(nx+1)+i,b=a-nx-1;I.push(b,a,b+1,b+1,a,a+1)}}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const m=new THREE.Mesh(G,QN==='low'?new THREE.MeshLambertMaterial({map,alphaTest:.45,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({map,roughness:.82,alphaTest:.45,side:THREE.DoubleSide}));m.visible=false;return m};
 o.gait=gait;o.sit=sit;o.v3=v3;o.reach=reach;o.rot=rot;o.B=B;
 o.headPos=out=>g.localToWorld(out.copy(MP.head||_a.set(0,1.58,0)));
 function build(gl){let m=null;gl.scene.traverse(x=>{if(x.isSkinnedMesh)m=x});const T=m.material,low=QN==='low';T.map.anisotropy=ANISO;
  const M=low?new THREE.MeshLambertMaterial({map:T.map,vertexColors:T.vertexColors,alphaTest:.45,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({map:T.map,normalMap:T.normalMap,vertexColors:T.vertexColors,roughness:.82,metalness:0,alphaTest:.45,side:THREE.DoubleSide});
  const drawn=T.name==='drawn';
  // sitting: cloth behind the knees lies on the seat instead of hanging through it
  if(drawn)M.onBeforeCompile=sh=>{sh.uniforms.uSeat=o.seat;sh.vertexShader='uniform float uSeat;\n'+sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n if(transformed.z>-.27)transformed.y=max(transformed.y,uSeat);');drawnLight(sh,o.blink,T.userData.lids)};
  else if(!low&&T.normalMap){T.normalMap.repeat.set(2,2);T.normalMap.wrapS=T.normalMap.wrapT=THREE.ClampToEdgeWrapping;T.normalMap.needsUpdate=true;
   // skin, eyes and hair share the material: the atlas tile decides how glossy a texel is
   M.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;{vec2 q=vMapUv;if(q.x>.75&&q.y>.5&&q.y<.625&&q.x<.875)roughnessFactor=.12;else if(q.x<.5&&q.y>.5)roughnessFactor=.56;else if(q.x>.5&&q.y<.5)roughnessFactor=.5;}')}}
  m.material=M;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;o.mesh=m;if(drawn){g.add(o.lap=lapSheet(T.map));o.lap.material.onBeforeCompile=sh=>drawnLight(sh,o.blink)}o.rig(m.skeleton.bones[0],gl.scene)}
 o.rig=(root,scene)=>{const walkB=b=>{B[b.name]=b;b.children.forEach(walkB)};walkB(root);
  // the root bone only adds an offset: fold it into the pelvis
  B.pelvis.position.add(root.position);root.position.set(0,0,0);
  for(const n in B){const b=B[n];MQ[n]=q4();MP[n]=v3();REST[n]=b.position.clone();if(b!==root&&b.parent!==root)PAR[n]=b.parent.name}
  pel=REST.pelvis.clone();o.K=pel.y/.912;o.kid=o.K<.8;
  const abs=n=>{const p=v3();for(let b=B[n];b&&b.isBone;b=b.parent)p.add(b===B.pelvis?pel:REST[b.name]);return p};
  SOLE.foot=abs('foot_l').y;SOLE.ball=abs('ball_l').y;
  for(const[s,sd]of legs){const f=REST['fing1'+s].clone().normalize(),k=REST['thumb_01'+s].clone();HB[s]=basis(f,k).invert();const K=k.addScaledVector(f,-k.dot(f)).normalize(),palm=v3().crossVectors(f,K).multiplyScalar(-sd);CURL[s]=v3().crossVectors(f,palm).normalize()}
  {const h=abs('head');hat.position.set(-h.x,-h.y,-h.z)};hat.visible=false;B.head.add(hat);
  g.add(scene);o.ready=true;gait(0,0,0,0)};
 o.build=build;return o};
const HERO=makeRig();
HERO.load=LOAD.track(MYHERO.load()).then(gl=>{HERO.build(gl);if(HERO.kid)HERO.spread=.3;return true}).catch(e=>{console.warn('hero model',e);return false});
