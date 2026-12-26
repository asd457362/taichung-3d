// ---------- a sharp hero on screens with small pixels ----------
// Phones draw the city at 0.75-1.25 pixels per point (PR) while the screen has up to 3, so everything was stretched and the hero looked blocky.
// Here the city keeps that size: it is drawn into a target of its own, stretched onto a canvas with more pixels (HR), and only the hero is drawn again at full
// sharpness on top. The stretched picture brings its depth along, so poles, cars and people in front of the hero still cover her.
const SHARP={max:2.25,on:false,rt:null,extra:0,calm:0,
 // a fast phone may also draw the city (passers-by, signs) a little sharper: after 10 s without a dropped frame, and for good back again at the first sign of strain
 spare(fps){if(this.extra&&fps<50){this.extra=0;this.calm=-1e9}else if(QN==='mid'&&this.on&&!this.extra&&PR>=QP.pr)this.calm=fps>57?this.calm+1:Math.min(0,this.calm);if(this.calm>3)this.extra=.35},
 want(){return QN!=='high'&&LOAD.done&&mode==='walk'?Math.min(devicePixelRatio,this.max):0},
 off(){if(this.on){this.on=false;R.setSize(innerWidth,innerHeight)}},// canvas back to PR
 // isXRRenderTarget: three then writes the finished picture (film curve, sRGB) as it does on the screen, with the same programs
 target(w,h){if(!this.rt){const d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType),q=this.rt=new THREE.WebGLRenderTarget(w,h,{depthTexture:d});d.minFilter=d.magFilter=THREE.NearestFilter;q.texture.colorSpace=THREE.SRGBColorSpace;q.isXRRenderTarget=true;
   const m=this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:q.texture},z:{value:d},px:{value:new THREE.Vector2()},aa:{value:0}},depthFunc:THREE.AlwaysDepth,toneMapped:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // the colours are sRGB numbers already. The depth is pushed back by 1.5 %, or its coarse steps would cut into feet and hands
    fragmentShader:`uniform sampler2D t;uniform highp sampler2D z;uniform vec2 px;uniform float aa;varying vec2 u;${FXAA_GLSL}void main(){gl_FragColor=vec4(aa>.5?smoothed(t,u,px):texture2D(t,u).rgb,1.);gl_FragDepth=1.-(1.-texture2D(z,u).r)*.985;}`}));
   m.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(m);this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1)}
  else if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);
  this.quad.material.uniforms.px.value.set(1/w,1/h);return this.rt},
 // draws the frame; false when the ordinary way is good enough
 run(){const hr=this.want();if(hr<PR*1.1){this.off();return false}
  const w=innerWidth,h=innerHeight,C=R.domElement,W=Math.floor(w*hr),H=Math.floor(h*hr),rt=this.target(Math.floor(w*PR),Math.floor(h*PR));
  if(C.width!==W||C.height!==H){C.width=W;C.height=H}this.on=true;
  // in a car she sits behind glass, which the second drawing would leave out
  const g=PL.g,own=[],rest=[];if(g.visible&&ride!=='car')g.traverseVisible(o=>{if(o.isMesh)(o.material.transparent?rest:own).push(o)});
  for(const o of own){o.material.colorWrite=o.material.depthWrite=false}// still there for her shadow
  R.setRenderTarget(rt);R.render(S,cam);R.setRenderTarget(null);
  for(const o of own){o.material.colorWrite=o.material.depthWrite=true}
  const ac=R.autoClear,ic=R.info.autoReset;R.info.autoReset=false;R.setViewport(0,0,W/PR,H/PR);this.quad.material.uniforms.aa.value=FXAA&&FXAA.on?1:0;R.render(this.sc,this.oc);
  if(own.length){const ch=S.children,bg=S.background;R.autoClear=false;S.background=null;for(const o of rest)o.visible=false;S.children=[g,sun,hemi];try{R.render(S,cam)}finally{S.children=ch;S.background=bg;for(const o of rest)o.visible=true}}
  R.autoClear=ac;R.info.autoReset=ic;R.setViewport(0,0,w,h);return true}};

