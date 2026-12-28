// ---------- kit：人行道鋪面、導盲磚、石球、建物前水泥地坪 ----------
// 貼圖：地磚和路緣石 scripts/kit_paver3d.py，水泥地坪 scripts/kit_roadtex.py（kit_lot）；幾何在 roads.js（路段）和 corners.js（轉角）。
{const[pc,ph,cc,cn,lc]=await Promise.all([ldt('kit_paver_c',true),QN==='low'?null:ldt('kit_paver_h'),ldt('kit_curb_c',true),QN==='low'?null:ldt('kit_curb_n'),ldt('kit_lot_c',true)]);
 if(cc){MAT.curb.map=cc;MAT.curb.normalMap=cn;MAT.curb.needsUpdate=true}
 // paving bricks with depth: within 14 m the view ray is followed into the height map (joints 14 mm deep, drawn a little deeper), so bricks hide the joints behind them;
 // farther away the relief is carried by the normals alone. The texture lies in world coordinates, 2 m a tile, so neighbouring pieces always match.
 if(pc){const m=MAT.side;m.map=pc;m.color.set(0xffffff);
  if(ph&&m.isMeshStandardMaterial){m.normalMap=m.roughnessMap=m.metalnessMap=null;m.metalness=0;m.roughness=.88;const N=QN==='high'?14:8;
   m.onBeforeCompile=sh=>{sh.uniforms.tH={value:ph};sh.uniforms.tN=NOISEU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWP;uniform sampler2D tH;vec3 brH;
float bH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`+ROADN)
     .replace('#include <map_fragment>',`{vec2 p=vWP.xz*.5,gx=dFdx(p),gy=dFdy(p);vec3 E=cameraPosition-vWP;float ds=length(E),k=1.-smoothstep(8.,14.,ds);
 if(k>0.){vec2 st=-E.xz/max(E.y,.25*ds)*.5*.02*k/${N}.;float h=1.,q=1.;for(int i=0;i<${N};i++){q=textureGrad(tH,p,gx,gy).b;if(q>=h)break;p+=st;h-=1./${N}.;}}
 brH=textureGrad(tH,p,gx,gy).rgb;float a=aV(vWP.xz/7.3),b=aV(vWP.xz/1.9+9.);vec3 c=textureGrad(map,p,gx,gy).rgb;
 // vertex colour with blue 0 = another paving: r*255 = kind (PAVE in kit/roads.js), g = tone
 if(vColor.b<.002){int kd=int(vColor.r*255.+.5);float lu=dot(c,vec3(.35,.5,.15)),tn=vColor.g*2.;
  if(kd==1)c=lu*vec3(1.95,1.98,2.02)*tn;else if(kd==2)c=lu*vec3(2.35,1.95,1.42)*tn;
  else{float sz=kd==3?.4:kd==4?.6:.3;vec2 q=vWP.xz/sz,f=fract(q),e=min(f,1.-f)*sz;float w=max(fwidth(vWP.x),fwidth(vWP.z)),j=smoothstep(.003,.005+w,min(e.x,e.y)+w*.5),h1=bH(floor(q)+.5),gr=lu*4.2;
   vec3 t=kd==3?mix(vec3(.25,.25,.245),vec3(.36,.355,.34),step(.62,h1)):kd==4?vec3(.38,.365,.335):vec3(.30,.13,.085);
   c=t*tn*(.9+.2*h1)*mix(1.,gr,kd==3?.35:.12)*mix(kd==4?.45:.55,1.,j);brH=vec3(.5,.5,1.);}}
 diffuseColor.rgb*=c*mix(vec3(.66,.7,.74),vec3(.98,.98,.98),a*.65+b*.35);}`).replace('#include <color_fragment>','if(vColor.b>.002)diffuseColor.rgb*=vColor.rgb;')
     .replace('#include <normal_fragment_maps>','{vec2 n=(brH.rg*2.-1.)*1.25;normal=normalize((viewMatrix*vec4(n.x,sqrt(max(.05,1.-min(.95,dot(n,n)))),n.y,0.)).xyz);}')};m.customProgramCacheKey=()=>'brick'}
  m.needsUpdate=true}
 if(lc&&GROUNDM){lc.repeat.set(7000/12,7000/12);GROUNDM.material.map=lc;GROUNDM.material.needsUpdate=true}
 const far=QN==='low'?70:QN==='mid'?120:200;
 // tactile warning tiles: 3.3 × 0.6 m of 30 cm tiles with 5×5 domes
 const tt=ctex(128,128,k=>{k.fillStyle='#d9a521';k.fillRect(0,0,128,128);k.strokeStyle='#8f7124';k.lineWidth=3;k.strokeRect(0,0,128,128);for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=13+a*25.5,y=13+b*25.5;k.fillStyle='#9a7218';k.beginPath();k.arc(x+1.5,y+2,8.5,0,7);k.fill();k.fillStyle='#ecc04a';k.beginPath();k.arc(x,y,7.5,0,7);k.fill()}});
 tt.wrapS=tt.wrapT=THREE.RepeatWrapping;tt.anisotropy=ANISO;const tg=new THREE.PlaneGeometry(3.3,.6);tg.rotateX(-Math.PI/2);{const u=tg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*11,u.getY(i)*2)}
 if(TACT.length)inst(tg,new THREE.MeshLambertMaterial({map:tt}),TACT,(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.setFromAxisAngle(UP,p[3]),SC.set(1,1,1));m.setMatrixAt(i,M4)},false,{r1:far}).frustumCulled=false;
 // granite balls that keep cars off the corners
 const sg=mergeG([vcol(new THREE.SphereGeometry(.23,14,10).translate(0,.42,0),0xa8a39a),vcol(new THREE.CylinderGeometry(.13,.16,.05,12).translate(0,.205,0),0x8d8981)],['position','normal','color']);
 if(STONEB.length)inst(sg,new THREE.MeshLambertMaterial({vertexColors:true}),STONEB,(p,i,m)=>{M4.makeTranslation(p[0],0,p[1]);m.setMatrixAt(i,M4)},true,{r1:far}).frustumCulled=false}
