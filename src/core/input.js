// ---------- input ----------
const cv=R.domElement;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&mode==='walk')setMode('fly')});addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('click',()=>{if(mode==='walk'&&!mobile&&cv.requestPointerLock){if(ROOMS)return ROOMS.lock();try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}});
function turnBy(dx,dy){if(mode==='walk'){yaw-=dx*.0025;pitch=Math.max(-1.3,Math.min(1.3,pitch-dy*.0025))}}// captured mouse; with rooms the outer page sends it (index.html)
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv)turnBy(e.movementX,e.movementY)});
let drag=null,pinch=null;
function syncOrbit(){const d=new THREE.Vector3();cam.getWorldDirection(d);if(d.y>-.05)d.y=-.05;const t=-cam.position.y/d.y;orbit.tx=cam.position.x+d.x*t;orbit.tz=cam.position.z+d.z*t;orbit.r=Math.max(30,cam.position.distanceTo(V.set(orbit.tx,0,orbit.tz)));orbit.ph=Math.acos(Math.min(1,Math.max(-1,cam.position.y/orbit.r)));orbit.th=Math.atan2(cam.position.x-orbit.tx,cam.position.z-orbit.tz)}
cv.addEventListener('pointerdown',e=>{if(mode==='walk'&&LOCK.on)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId,b:e.button}});
addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null});
addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||pinch)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(mode==='walk'){yaw-=dx*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-dy*.005));return}
 if(mode==='tour'){setMode('fly')}tween=null;
 if(drag.b===2||e.shiftKey){const s=orbit.r/700;orbit.tx-=(dx*Math.cos(orbit.th)+dy*Math.sin(orbit.th))*s;orbit.tz-=(-dx*Math.sin(orbit.th)+dy*Math.cos(orbit.th))*s}
 else{orbit.th-=dx*.005;orbit.ph=Math.max(.12,Math.min(1.45,orbit.ph-dy*.005))}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(mode==='fly'){tween=null;orbit.r=Math.max(25,Math.min(1200,orbit.r*(1+e.deltaY*.001)))}},{passive:true});
let pmid=null;
cv.addEventListener('touchstart',e=>{if(e.touches.length===2){drag=null;const[a,b]=e.touches;pinch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);pmid=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2]}},{passive:true});
cv.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2&&mode!=='walk'){if(mode==='tour')setMode('fly');tween=null;const[a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),m=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2];
 orbit.r=Math.max(25,Math.min(1200,orbit.r*pinch/d));const s=orbit.r/700,dx=m[0]-pmid[0],dy=m[1]-pmid[1];orbit.tx-=(dx*Math.cos(orbit.th)+dy*Math.sin(orbit.th))*s;orbit.tz-=(-dx*Math.sin(orbit.th)+dy*Math.cos(orbit.th))*s;pinch=d;pmid=m}},{passive:true});
cv.addEventListener('touchend',e=>{if(e.touches.length<2)pinch=null});
if(ROOMS)joy=ROOMS.joy;/* the outer page listens: a listener of this page would keep it alive after it is thrown away */else{const stick=$('stick'),knob=$('knob');
function js(e){const b=stick.getBoundingClientRect(),t=e.targetTouches[0];let x=(t.clientX-b.left-60)/50,y=(t.clientY-b.top-60)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joy={x,y};knob.style.left=40+x*40+'px';knob.style.top=40+y*40+'px';e.preventDefault()}
stick.addEventListener('touchstart',js,{passive:false});stick.addEventListener('touchmove',js,{passive:false});
stick.addEventListener('touchend',()=>{joy={x:0,y:0};knob.style.left=knob.style.top='40px'})}
let COMP=null;if(QN==='high'){COMP=new EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType}));const AO=new N8AOPass(S,cam,innerWidth,innerHeight);AO.configuration.aoRadius=2.2;AO.configuration.distanceFalloff=1;AO.configuration.intensity=2.4;AO.configuration.gammaCorrection=false;AO.setQualityMode('Medium');AO.configuration.halfRes=true;COMP.addPass(AO);/* GTAO removed: it reads the logarithmic depth buffer as linear and blackens large surfaces; baked AO covers the transfer hall */COMP.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.22,.4,1.05));COMP.addPass(new OutputPass());COMP.setPixelRatio(PR);COMP.setSize(innerWidth,innerHeight)}
// mid, and high once it has dropped AO (TIER in loop.js): edge smoothing as one full-screen pass over the finished picture (4× MSAA cost 5–7 ms on a GT 1030, this about 1 ms). Off again if the frame rate drops, see loop.js.
// smoothed(t,u,px): the picture t at u with its edges smoothed, px = one pixel. Also used by core/sharp.js
const FXAA_GLSL=`float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 smoothed(sampler2D t,vec2 u,vec2 px){vec3 m=texture2D(t,u).rgb;float M=L(m),a=L(texture2D(t,u+px*vec2(-.5,-.5)).rgb),b=L(texture2D(t,u+px*vec2(.5,-.5)).rgb),c=L(texture2D(t,u+px*vec2(-.5,.5)).rgb),d=L(texture2D(t,u+px*vec2(.5,.5)).rgb);
float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.09))return m;
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*px;
vec3 A=.5*(texture2D(t,u-g/6.).rgb+texture2D(t,u+g/6.).rgb),B=A*.5+.25*(texture2D(t,u-g*.5).rgb+texture2D(t,u+g*.5).rgb);float l=L(B);return l<lo||l>hi?A:B;}
`;
let FXAA=null;if(QN!=='low'){const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()}},depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform vec2 px;varying vec2 u;${FXAA_GLSL}void main(){gl_FragColor=vec4(smoothed(t,u,px),1.);}`})),
 sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sz=new THREE.Vector2(),O=new THREE.Vector2();q.frustumCulled=false;sc.add(q);let tx=null;
 FXAA={on:true,run(){R.getDrawingBufferSize(sz);if(!tx||tx.image.width!==sz.x||tx.image.height!==sz.y){if(tx)tx.dispose();tx=new THREE.FramebufferTexture(sz.x,sz.y);tx.minFilter=tx.magFilter=THREE.LinearFilter;q.material.uniforms.t.value=tx;q.material.uniforms.px.value.set(1/sz.x,1/sz.y)}
  R.copyFramebufferToTexture(tx,O);const c=R.info.autoReset;R.info.autoReset=false;R.autoClear=false;R.render(sc,oc);R.autoClear=true;R.info.autoReset=c}}}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);if(COMP)COMP.setSize(innerWidth,innerHeight)});

