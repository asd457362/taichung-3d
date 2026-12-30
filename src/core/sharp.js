// ---------- a sharp hero on screens with small pixels ----------
// Phones draw the city at 0.75-1.25 pixels per point (PR) while the screen has up to 3, so everything was stretched and the hero looked blocky.
// Here the city keeps that size: it is drawn into a target of its own, stretched onto a canvas with more pixels (HR), and only the hero is drawn again at full
// sharpness on top. The stretched picture brings its depth along, so poles, cars and people in front of the hero still cover her.
// High quality does the same once it has dropped AO (TIER in core/loop.js): on a GT 1030 the city is drawn at 0.7-1 pixels per point.
// Whatever carries letters (canvas.letters, set in core/setup.js) within TXT.far metres is drawn again at full sharpness as well: strokes one or two pixels wide do not survive the stretching, nor the edge smoothing.
const TXT={far:70,all:[],near:[],t0:-1e9,t1:-1e9,v:new THREE.Vector3(),n:0,
 has:o=>{const m=o.material;if(!m||Array.isArray(m)||m.transparent||m.blending!==THREE.NormalBlending||o.children.length||o.userData.txt===false)return false;const t=m.map||m.emissiveMap,c=t&&t.source&&t.source.data;return!!(c&&c.letters)},
 dist(o,p){const g=o.geometry,b=o.isInstancedMesh?o.boundingSphere||(o.computeBoundingSphere(),o.boundingSphere):g.boundingSphere||(g.attributes.position.array?(g.computeBoundingSphere(),g.boundingSphere):null);if(!b)return 0;const e=o.matrixWorld;return this.v.copy(b.center).applyMatrix4(e).distanceTo(p)-b.radius*e.getMaxScaleOnAxis()},
 // How the second drawing knows where the letters can be seen: in the first one these materials write 0 into the alpha of the picture (everything else 1, and glass in front something between). The stretched picture turns that
 // into a mask, and the second drawing is blended in by it. So a pane keeps its tint and an edge stays smooth. Only blend settings change, no program does; a material that has none yet waits for the next frame
 mats:[],mark(k){for(const m of this.mats){const n=k===0;if(k===2){m.blending=THREE.NormalBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=m.blendDstAlpha=null;continue}
  m.blending=THREE.CustomBlending;m.blendSrc=n?THREE.OneFactor:THREE.DstAlphaFactor;m.blendDst=n?THREE.ZeroFactor:THREE.OneMinusDstAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=n?THREE.ZeroFactor:THREE.OneFactor}},
 // which meshes: looked up every 2 s (districts come and go), the ones within reach 5 times a second
 list(now){if(now-this.t0>2000){this.t0=now;const L=this.all=[];S.traverse(o=>{if(o.isMesh&&this.has(o))L.push(o)});this.t1=-1e9}
  if(now-this.t1>200){this.t1=now;const p=cam.position;this.near=this.all.filter(o=>this.dist(o,p)<this.far);this.shops(p)}
  const out=[];for(const o of this.near){let q=o;while(q&&q.visible)q=q.parent===S?null:q.parent;if(!q&&o.parent&&(!o.isInstancedMesh||o.count)&&R.properties.get(o.material).__version===o.material.version)out.push(o)}this.mats=[...new Set(out.map(o=>o.material))];return out},
 // the names of the nearest shops, drawn one by one at 2.5 times the size they have on the shared picture (zones/east/shop_signs.js)
 slots:[],shops(p){if(QN==='low'||typeof shopFace==='undefined')return;const W=[],seen=new Set();for(const o of this.near){const N=o.material.map?.userData?.near;if(!N||!o.parent||seen.has(N))continue;seen.add(N);for(const q of N){const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z);if(d<17&&(p.x-q.x)*q.n[0]+(p.z-q.z)*q.n[1]>0)W.push([d,q,o])}}
  W.sort((a,b)=>a[0]-b[0]);W.length=Math.min(W.length,12);const keep=new Set(W.map(w=>w[1])),L=this.slots;for(const s of L)if(s.q&&!keep.has(s.q)&&(!s.o.parent||Math.hypot(s.q.x-p.x,s.q.z-p.z)>22)){s.q=null;s.m.visible=false}
  // night light comes and goes with that of the shared picture
  for(const s of L)if(s.q){const a=s.m.material,b=s.o.material;a.emissive.copy(b.emissive);if(!a.emissiveMap!==!b.emissiveMap){a.emissiveMap=b.emissiveMap?s.t:null;a.needsUpdate=true}}
  const w=W.find(w=>!L.some(s=>s.q===w[1]));if(!w)return;let s=L.find(s=>!s.q);if(!s){if(L.length>=16)return;const c=document.createElement('canvas');c.width=640;c.height=160;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const g=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['normal',3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(4*n),n));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);const m=new THREE.Mesh(g,w[2].material.clone());m.material.map=t;m.name='shop_sign_near';m.userData.cell=true;S.add(m);this.all.push(m);this.near.push(m);L.push(s={c,k:c.getContext('2d'),t,g,m})}
  const q=s.q=w[1],k=s.k;s.o=w[2];k.setTransform(2.5,0,0,2.5,0,0);k.textAlign='center';k.textBaseline='middle';shopFace(k,0,0,256,64,q.col,q.name);s.t.needsUpdate=true;const P=s.g.attributes.position,N=s.g.attributes.normal;q.Q.forEach((v,i)=>{P.setXYZ(i,v[0]+q.n[0]*.012,v[1],v[2]+q.n[1]*.012);N.setXYZ(i,q.n[0],0,q.n[1])});P.needsUpdate=N.needsUpdate=true;s.g.computeBoundingSphere();s.m.material.emissiveMap=s.o.material.emissiveMap?s.t:null;s.m.material.emissive.copy(s.o.material.emissive);s.m.visible=true}};
const SHARP={max:2.25,on:false,rt:null,extra:0,calm:0,
 // a fast phone may also draw the city (passers-by, signs) a little sharper: after 10 s without a dropped frame, and for good back again at the first sign of strain
 spare(fps){if(this.extra&&fps<50){this.extra=0;this.calm=-1e9}else if(QN==='mid'&&this.on&&!this.extra&&PR>=QP.pr)this.calm=fps>57?this.calm+1:Math.min(0,this.calm);if(this.calm>3)this.extra=.35},
 want(){return QN==='high'?LOAD.done&&TIER.n>1?Math.min(devicePixelRatio,1.5):0:LOAD.done&&mode==='walk'?Math.min(devicePixelRatio,this.max):0},
 off(){if(this.on){this.on=false;R.setSize(innerWidth,innerHeight)}},// canvas back to PR
 // isXRRenderTarget: three then writes the finished picture (film curve, sRGB) as it does on the screen, with the same programs
 target(w,h){if(!this.rt){const d=new THREE.DepthTexture(w,h,QN==='high'?THREE.FloatType:THREE.UnsignedIntType),q=this.rt=new THREE.WebGLRenderTarget(w,h,{depthTexture:d});d.minFilter=d.magFilter=THREE.NearestFilter;q.texture.colorSpace=THREE.SRGBColorSpace;q.isXRRenderTarget=true;
   const m=this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:q.texture},z:{value:d},px:{value:new THREE.Vector2()},aa:{value:0},cr:{value:0}},depthFunc:THREE.AlwaysDepth,toneMapped:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // the colours are sRGB numbers already. The depth is the farthest of the four pixels around, pushed back by 0.8 %, or its coarse steps would cut into feet, hands and letters.
    // cr: a stretched picture gets some of its crispness back
    fragmentShader:`uniform sampler2D t;uniform highp sampler2D z;uniform vec2 px;uniform float aa,cr;varying vec2 u;${FXAA_GLSL}
     float Z(float x,float y){return texture2D(z,u+px*vec2(x,y)).r;}
     void main(){vec3 c=aa>.5?smoothed(t,u,px):texture2D(t,u).rgb;
      if(cr>0.){vec3 a=texture2D(t,u+px*vec2(-.7,-.7)).rgb,b=texture2D(t,u+px*vec2(.7,.7)).rgb,d=texture2D(t,u+px*vec2(-.7,.7)).rgb,e=texture2D(t,u+px*vec2(.7,-.7)).rgb;c=clamp(c+cr*(c-.25*(a+b+d+e)),min(c,min(min(a,b),min(d,e))),max(c,max(max(a,b),max(d,e))));}
      gl_FragColor=vec4(c,smoothstep(.78,1.,1.-texture2D(t,u).a));
      ${QP.log&&GPU.clip?'gl_FragDepth=min(min(Z(-.5,-.5),Z(.5,.5)),min(Z(-.5,.5),Z(.5,-.5)))*.992;':QP.log?'gl_FragDepth=min(1.,max(max(Z(-.5,-.5),Z(.5,.5)),max(Z(-.5,.5),Z(.5,-.5)))+.0010);':'gl_FragDepth=1.-(1.-max(max(Z(-.5,-.5),Z(.5,.5)),max(Z(-.5,.5),Z(.5,-.5))))*.992;'}}`}));
   m.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(m);this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1)}
  else if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);
  this.quad.material.uniforms.px.value.set(1/w,1/h);return this.rt},
 // draws the frame; false when the ordinary way is good enough
 run(now){const hr=this.want();if(QN==='high'?!hr:hr<PR*1.1){this.off();return false}
  const w=innerWidth,h=innerHeight,C=R.domElement,W=Math.floor(w*hr),H=Math.floor(h*hr),rt=this.target(Math.floor(w*PR),Math.floor(h*PR));
  if(C.width!==W||C.height!==H){C.width=W;C.height=H}this.on=true;
  // in a car she sits behind glass, which the second drawing would leave out
  const g=PL.g,own=[],rest=[];if(g.visible&&ride!=='car')g.traverseVisible(o=>{if(o.isMesh)(o.material.transparent?rest:own).push(o)});
  for(const o of own){o.material.colorWrite=o.material.depthWrite=false}// still there for her shadow
  const txt=TXT.list(now);TXT.n=txt.length;TXT.mark(0);R.setRenderTarget(rt);R.render(S,cam);R.setRenderTarget(null);TXT.mark(1);
  for(const o of own){o.material.colorWrite=o.material.depthWrite=true}
  const ac=R.autoClear,ic=R.info.autoReset;R.info.autoReset=false;R.setViewport(0,0,W/PR,H/PR);this.quad.material.uniforms.aa.value=FXAA&&FXAA.on?1:0;this.quad.material.uniforms.cr.value=QN==='high'&&PR<hr?.45:0;R.render(this.sc,this.oc);
  if(own.length||txt.length){const ch=S.children,bg=S.background;R.autoClear=false;S.background=null;for(const o of rest)o.visible=false;S.children=own.length?[g,sun,hemi,...txt]:[sun,hemi,...txt];try{R.render(S,cam)}finally{S.children=ch;S.background=bg;for(const o of rest)o.visible=true}}
  TXT.mark(2);{const C=R.state.buffers.color,g=R.getContext();C.setMask(true);g.colorMask(false,false,false,true);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);g.colorMask(true,true,true,true);C.reset()}// the canvas must not stay see-through
  R.autoClear=ac;R.info.autoReset=ic;R.setViewport(0,0,w,h);return true}};

