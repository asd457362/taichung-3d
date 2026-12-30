// ---------- kit：路人（真人比例，走路動作和主角同一套） ----------
// 模型 public/models/people.bin + people.webp：6 個人，各有近、遠兩種精細度，由 scripts/people_build.py 從 MakeHuman 核心素材（CC0）轉出。
// 載入時把每個人的走路動作（一步循環 PF 格）、站立、看手機的骨架算好存進一張小貼圖，之後全部用 instancing 畫，每人只傳位置、動作格數、衣服顏色。
// 用法：每格 PEOPLE.begin()，每個要畫的人 PEOPLE.put(...)，最後 PEOPLE.end()。太遠的人不要 put。
const PEOPLE=(()=>{const PF=24,ROWS=PF+6,NK=6,CAP=QN==='high'?70:QN==='mid'?48:26,NEAR=QN==='high'?26:QN==='mid'?15:9,FAR=QN==='high'?150:QN==='mid'?120:80,TW=150;
 const o={ready:false,ims:[],n:NK,h:[1.61,1.73,1.58,1.69,1.55,1.64],FAR,PF,STAND:PF+1,PHONE:PF+2,SIT:PF+3,READ:PF+4,HOLD:PF+5},near=[],far=[],data=new Float32Array(TW*4*ROWS*NK),tex=new THREE.DataTexture(data,TW,ROWS*NK,THREE.RGBAFormat,THREE.FloatType);
 const C0=new THREE.Color();
 const mat=lite=>{const m=lite||QN==='low'?new THREE.MeshLambertMaterial({alphaTest:.42,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({roughness:.78,metalness:0,alphaTest:.42,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.bT={value:tex};sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aJ;attribute vec4 aW;attribute float aP;attribute vec4 iT;attribute vec4 iB;uniform highp sampler2D bT;varying vec3 vTi;mat4 pSk;
void pRow(float j,int r,float w){int c=int(j)*3;vec4 a=texelFetch(bT,ivec2(c,r),0),b=texelFetch(bT,ivec2(c+1,r),0),d=texelFetch(bT,ivec2(c+2,r),0);pSk+=w*mat4(a.x,b.x,d.x,0.,a.y,b.y,d.y,0.,a.z,b.z,d.z,0.,a.w,b.w,d.w,1.);}`)
   .replace('#include <beginnormal_vertex>',`{pSk=mat4(0.);int r=int(iT.w);float f=fract(iT.w);
${lite?'pRow(aJ.x,r,aW.x+aW.z);pRow(aJ.y,r,aW.y+aW.w);':'for(int k=0;k<4;k++)if(aW[k]>.01){pRow(aJ[k],r,aW[k]*(1.-f));if(f>.01)pRow(aJ[k],r+1,aW[k]*f);}pSk/=max(pSk[3][3],.001);'}
vTi=aP<.5?vec3(iB.w):aP<1.5?iT.rgb*1.75:aP<2.5?iB.rgb*1.75:vec3(1.);}vec3 objectNormal=mat3(pSk)*normal;`).replace('#include <begin_vertex>','vec3 transformed=(pSk*vec4(position,1.)).xyz;');
   // Lambert 的頂點著色器先算法線、再算位置，兩邊都用同一個 pSk
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTi;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vTi;')};
  m.customProgramCacheKey=()=>'ppl'+(lite?1:0);return m};
 const M=[mat(false),mat(true)];
 // 圓形軟影：路人每格都在動，不進影子圖
 const bT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),g=k.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.45,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,64,64);return cvTex(c)})();
 const blob=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:bT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),CAP*3);
 // 後背包、提袋
 const bagG=(()=>{const b=new THREE.SphereGeometry(1,12,8);{const p=b.attributes.position;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);p.setXYZ(i,f(p.getX(i))*.15,f(p.getY(i))*.2,f(p.getZ(i))*.075)}b.computeVertexNormals()}
  const k=new THREE.SphereGeometry(1,10,6);k.scale(.105,.085,.03);k.translate(0,-.07,.075);const st=[-1,1].map(s=>{const t=new THREE.TorusGeometry(.15,.017,5,10,Math.PI);t.rotateY(-Math.PI/2);t.rotateX(Math.PI/2*0);t.rotateZ(0);t.scale(1,1.25,.85);t.rotateX(-Math.PI/2);t.translate(s*.085,.03,-.05);return vcol(t,0x9a9a9a)});
  return mergeG([vcol(b,0xffffff),vcol(k,0xd8d8d8),...st],['position','normal','color'])})();
 const bag=new THREE.InstancedMesh(bagG,new THREE.MeshLambertMaterial({vertexColors:true}),CAP);bag.setColorAt(0,C0);
 for(const m of[blob,bag]){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(m.instanceColor)m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.count=0;m.visible=m.frustumCulled=m.castShadow=false;S.add(m)}
 const geo=(buf,at,[off,nv,ni])=>{const g=new THREE.InstancedBufferGeometry(),q=new Int16Array(buf,at+off,nv*4),P=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let k=0;k<3;k++)P[i*3+k]=q[i*4+k]/8192;let a=at+off+nv*8;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf.slice(a,a+=nv*4)),2,true));const n=new Int8Array(buf,a,nv*4),N=new Int8Array(nv*4),T=new Uint8Array(nv*4);for(let i=0;i<nv;i++){for(let k=0;k<3;k++)N[i*4+k]=n[i*4+k];T[i*4]=n[i*4+3]}a+=nv*4;
  const nb=new THREE.InterleavedBuffer(N,4);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(nb,3,0,true));g.setAttribute('aP',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(T,4),1,0,false));
  g.setAttribute('aJ',new THREE.BufferAttribute(new Uint8Array(buf.slice(a,a+=nv*4)),4));g.setAttribute('aW',new THREE.BufferAttribute(new Uint8Array(buf.slice(a,a+=nv*4)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(a,a+ni*2)),1));return g};
 const im=(g,m,cap)=>{const x=new THREE.InstancedMesh(g,m,cap);for(const k of['iT','iB']){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);x.count=0;x.visible=x.frustumCulled=x.castShadow=false;x.receiveShadow=true;S.add(x);return x};
 // 一個人的全部動作：每根骨頭一個 3x4 矩陣（相對於模型原本的姿勢）
 const bake=(k,p)=>{const R0=makeRig(),B=p.bones.map(([n,,x,y,z])=>{const b=new THREE.Bone();b.name=n;b.position.set(x,y,z);return b});p.bones.forEach(([,q],i)=>{if(q>=0)B[q].add(B[i])});const bind=B.map((b,i)=>{const v=new THREE.Vector3();for(let j=i;j>=0;j=p.bones[j][1])v.add(new THREE.Vector3(...p.bones[j].slice(2)));return v});
  R0.rig(B[0],B[0]);const M0=new THREE.Matrix4(),T0=new THREE.Matrix4(),H=p.h/1.74;
  for(let r=0;r<ROWS;r++){if(r<=PF)R0.gait(r/PF%1,0,.92,0);else if(r===o.SIT||r===o.READ){const rd=r===o.READ,v=R0.v3;/* on a train seat 44 cm high */R0.sit({hip:[0,.44+.085*H,0],lean:rd?.05:-.05,curve:.02,knee:.12,splay:.14,feet:[[-.1,.085*H,-.4*H],[.1,.085*H,-.43*H]],nod:rd?-.42:-.06,look:rd?0:k%2?.35:-.2,grip:rd?.9:.4,grip2:rd?1:.5,pole:s=>v(s*.7,-1,.5),
     hands:[-1,1].map(s=>rd?{p:v(s*.05,.44+.44*H,-.26*H),f:v(-s*.5,.5,-.6),k:v(-s,.3,0)}:{p:v(s*.12,.44+.19*H,-.27*H),f:v(-s*.25,-.12,-1),k:v(-s,.25,0)})})}
   else if(r===o.HOLD){R0.gait(.02,0,0,0);R0.reach('upperarm_r','lowerarm_r','hand_r',R0.v3(.12,1.52,-.24),R0.v3(1,-.4,.3));R0.curl&&R0.curl('_r',1.2,1.3,.6);R0.rot('head',.02,k%2?.3:-.25,0)}else{R0.gait(.02,0,0,0);if(r===o.PHONE){R0.reach('upperarm_r','lowerarm_r','hand_r',R0.v3(.07*H,1.2*H,-.27*H),R0.v3(.6,-1,.2));R0.rot('neck_01',-.28,0,0);R0.rot('head',-.3,0,0)}}
   R0.g.updateMatrixWorld(true);B.forEach((b,i)=>{M0.multiplyMatrices(b.matrixWorld,T0.makeTranslation(-bind[i].x,-bind[i].y,-bind[i].z));const e=M0.elements,w=((k*ROWS+r)*TW+i*3)*4;for(let c=0;c<3;c++)for(let q=0;q<4;q++)data[w+c*4+q]=e[q*4+c]})}};
 o.load=new Promise(ok=>{const bin=LOAD.track(packed('models/people.bin'));bin.catch(()=>{});TLD.load('models/people.webp',t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,ANISO);
   bin.then(buf=>{const n=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));M.forEach(m=>{m.map=t;m.needsUpdate=true});
    J.forEach((p,k)=>{bake(k,p);o.h[k]=p.h;near.push(im(geo(buf,4+n,p.lod[0]),M[0],16));far.push(im(geo(buf,4+n,p.lod[1]),M[1],CAP))});tex.needsUpdate=true;o.ims.push(...near,...far);o.ready=true;ok(true)}).catch(e=>{console.warn('people model',e);ok(false)})},undefined,()=>ok(false))});
 o.ims.push(blob,bag);
 const M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),fw=new THREE.Vector3();let cx=0,cz=0,cy=0;
 o.begin=()=>{for(const m of o.ims)m.count=0;cx=cam.position.x;cy=cam.position.y;cz=cam.position.z;cam.getWorldDirection(fw)};
 // p: k 哪個人、sc 大小、top/bot 衣服顏色、tone 膚色深淺、bag 背包顏色；row 動作格（可帶小數）
 o.put=(p,x,y,z,h,row,nr=NEAR)=>{if(!o.ready||DECK.under(x,y,z))return;const dx=x-cx,dy=y-cy,dz=z-cz,d=Math.hypot(dx,dy,dz);if(d>FAR||d>4&&dx*fw.x+dy*fw.y+dz*fw.z<-1.5)return;let m=d<nr?near[p.k]:far[p.k];if(d<nr&&m.count>=16)m=far[p.k];if(m.count>=m.instanceMatrix.count)return;
  M1.compose(v.set(x,y,z),q.setFromAxisAngle(UP,h),s.set(p.sc,p.sc,p.sc));const i=m.count++,A=m.geometry.attributes;m.setMatrixAt(i,M1);A.iT.setXYZW(i,p.top.r,p.top.g,p.top.b,p.k*ROWS+(m===near[p.k]?row:Math.round(row)));A.iB.setXYZW(i,p.bot.r,p.bot.g,p.bot.b,p.tone);
  if(blob.count<blob.instanceMatrix.count)blob.setMatrixAt(blob.count++,M2.compose(v.set(x,y+.025,z),q,s.set(.75,1,.62)));
  if(p.bag&&d<60&&bag.count<CAP){bag.setMatrixAt(bag.count,M2.multiplyMatrices(M1,M2.makeTranslation(0,o.h[p.k]*.735,o.h[p.k]*.112)));bag.setColorAt(bag.count++,p.bag)}};
 o.end=()=>{for(const m of o.ims){m.visible=m.count>0;if(!m.visible)continue;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;const A=m.geometry.attributes;if(A.iT)A.iT.needsUpdate=A.iB.needsUpdate=true}};
 return o})();
