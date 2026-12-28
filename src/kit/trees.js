// ---------- street trees: four Taichung species ----------
// foliage lit by crown direction can face away from the viewer; without this the grazing reflection turns it white
const LEAFSPEC='diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74);\n#include <lights_physical_fragment>\nmaterial.specularColor=material.specularColorBlended=vec3(0.);material.specularF90=0.;';
// 0 樟樹 camphor · 1 台灣欒樹 golden-rain tree · 2 小葉欖仁 Terminalia mantaly · 3 榕樹 banyan
// TREES entries are [x,z,scale] or [x,z,scale,species]; species = 0..3 or 'camphor'|'luan'|'terminalia'|'banyan'.
// Without a species, one is picked per ~70 m cell so a street stretch keeps one kind, like real plantings.
// Everything here draws from its own PRNG (TS_rng) so the shared rnd() sequence stays as before.
function mergeG(list,attrs){const L=list.map(g=>g.index?g.toNonIndexed():g),r=new THREE.BufferGeometry();attrs.forEach(a=>{const A=L.map(g=>g.getAttribute(a)).filter(Boolean),n=A.reduce((s,t)=>s+t.array.length,0);if(!n)return;const o=new Float32Array(n);let i=0;for(const t of A){o.set(t.array,i);i+=t.array.length}r.setAttribute(a,new THREE.BufferAttribute(o,a==='uv'?2:3))});return r}
const TS_rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TS_NAMES=['camphor','luan','terminalia','banyan'];
// atlas 1024×1280: 2×2 leaf-spray tiles (512) on top; below, per species, a 256 px tile split into opaque leaf mass (upper half) and bark (lower half)
const TS_AW=1024,TS_AH=1280,TS_tex=(()=>{const c=document.createElement('canvas');c.width=TS_AW;c.height=TS_AH;const k=c.getContext('2d',{willReadFrequently:true}),r=TS_rng(4242);
 const leaf=(x,y,a,L,W,fill,vein)=>{k.save();k.translate(x,y);k.rotate(a);k.fillStyle=fill;k.beginPath();k.moveTo(-L,0);k.quadraticCurveTo(-L*.1,-W*1.7,L,0);k.quadraticCurveTo(-L*.1,W*1.7,-L,0);k.fill();if(vein){k.strokeStyle=vein;k.lineWidth=1;k.beginPath();k.moveTo(-L*.85,0);k.lineTo(L*.85,0);k.stroke()}k.restore()};
 // one spray per species: twigs radiate from the tile centre, leaves sit along them; later leaves are lighter, so the spray reads as layered
 const HSL=[[78,46,27],[84,40,24],[80,48,30],[98,36,21]];
 const leafAt=(sp,x,y,a,q)=>{const[h,s,l]=HSL[sp],f=(dh,dl)=>`hsl(${h+(r()-.5)*16+dh},${s+(r()-.5)*14}%,${l-9+q*17+r()*6+dl}%)`;
  if(sp===0){const nw=q>.7&&r()<.16;leaf(x,y,a+(r()-.5)*1.3,12+r()*6,5.6+r()*1.6,f(nw?-14:0,nw?13:0),`rgba(255,255,205,${.1+q*.16})`)}
  else if(sp===1){const L=30+r()*14,cx=Math.cos(a),sy=Math.sin(a),col=f(0,0);for(let j=1;j<=6;j++)for(const sd of[-1,1]){const u=j/6.5*L;leaf(x+cx*u-sy*sd*5,y+sy*u+cx*sd*5,a+sd*1.05,7,2.9,col)}}
  else if(sp===2){const n=5,a0=r()*6.28,col=f(0,0);for(let j=0;j<n;j++){const b=a0+j*1.257,L=9+r()*3;leaf(x+Math.cos(b)*L*.9,y+Math.sin(b)*L*.9,b,L,L*.46,col)}}
  else leaf(x,y,a+(r()-.5)*1.7,10+r()*4,5+r()*1.4,f(0,0),`rgba(225,255,215,${.08+q*.14})`)};
 for(let sp=0;sp<4;sp++){const ox=(sp%2)*512+256,oy=(sp>>1)*512+256;k.save();k.beginPath();k.rect(ox-254,oy-254,508,508);k.clip();const TW=[];
  const twig=(x,y,a,L,w,d)=>{const N=7;let px=x,py=y;for(let i=1;i<=N;i++){a+=(r()-.5)*.35;const nx=px+Math.cos(a)*L/N,ny=py+Math.sin(a)*L/N;k.strokeStyle='#4a3e2c';k.lineWidth=w*(1-i/N*.6);k.beginPath();k.moveTo(px,py);k.lineTo(nx,ny);k.stroke();px=nx;py=ny;if(d<1||i>2)TW.push([px,py,a]);if(d<2&&i>1&&i<N&&r()<.62)twig(px,py,a+(r()<.5?-1:1)*(.5+r()*.6),L*.5,w*.6,d+1)}};
  const n0=sp===2?9:8;for(let i=0;i<n0;i++)twig(ox,oy,i/n0*6.283+r()*.5,150+r()*62,5,0);
  const M=[430,150,300,640][sp];for(let i=0;i<M;i++){const[x,y,a]=TW[Math.floor(r()*TW.length)],e=[17,10,12,18][sp];leafAt(sp,x+(r()-.5)*e*2,y+(r()-.5)*e*2,a,i/M)}
  if(sp===1)for(let i=0;i<26;i++){const[x,y]=TW[Math.floor(r()*TW.length)];for(let j=0;j<6;j++){k.fillStyle=`hsl(${10+r()*18},${26+r()*18}%,${42+r()*14}%)`;k.beginPath();k.ellipse(x+(r()-.5)*24,y+(r()-.5)*20,4+r()*2,6+r()*3,r()*3,0,6.283);k.fill()}}
  k.restore();
  // opaque leaf mass (for the shaded inner volume) and bark
  const bx0=sp*256;k.save();k.beginPath();k.rect(bx0,1024,256,128);k.clip();const[h,s,l]=HSL[sp];k.fillStyle=`hsl(${h},${s}%,${l*.35}%)`;k.fillRect(bx0,1024,256,128);k.save();k.translate(bx0,1024);k.scale(.55,.55);for(let i=0;i<(sp===1?150:420);i++)leafAt(sp,r()*466,r()*233,r()*6.28,i/420*.75);k.restore();k.restore();
  const B=[[92,78,64],[112,101,90],[138,132,121],[122,116,107]][sp];k.fillStyle=`rgb(${B})`;k.fillRect(bx0,1152,256,128);k.save();k.beginPath();k.rect(bx0,1152,256,128);k.clip();
  for(let i=0;i<(sp<2?260:90);i++){const x=bx0+r()*256,y=1152+r()*128,d=(r()<.6?-1:1)*(sp<2?34:16)*r();k.strokeStyle=`rgba(${B.map(v=>Math.round(v+d))},.8)`;k.lineWidth=1+r()*(sp<2?3:5);k.beginPath();k.moveTo(x,y);k.bezierCurveTo(x+(r()-.5)*8,y+12,x+(r()-.5)*8,y+24,x+(r()-.5)*6,y+(sp<2?36:14));k.stroke()}k.restore()}
 // straight-alpha upload with leaf colour bled under the clear pixels: no dark fringes in the mip levels
 const I=k.getImageData(0,0,TS_AW,TS_AH),D=I.data;for(let sp=0;sp<4;sp++){const x0=(sp%2)*512,y0=(sp>>1)*512;let R0=0,G0=0,B0=0,n=0;for(let y=y0;y<y0+512;y+=3)for(let x=x0;x<x0+512;x+=3){const i=(y*TS_AW+x)*4;if(D[i+3]>200){R0+=D[i];G0+=D[i+1];B0+=D[i+2];n++}}R0/=n;G0/=n;B0/=n;for(let y=y0;y<y0+512;y++)for(let x=x0;x<x0+512;x++){const i=(y*TS_AW+x)*4;if(D[i+3]<128){D[i]=R0;D[i+1]=G0;D[i+2]=B0}}}
 // DataTexture rows run bottom-up
 const F=new Uint8Array(D.length),w=TS_AW*4;for(let y=0;y<TS_AH;y++)F.set(D.subarray(y*w,y*w+w),(TS_AH-1-y)*w);c.width=c.height=1;
 const t=new THREE.DataTexture(F,TS_AW,TS_AH,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t})();
// one mesh per species and detail level: bark, inner leaf mass and leaf sprays share the atlas; vertex colour carries the shade inside the crown
function TS_build(sp,lod){const r=TS_rng(101+sp*977),V3=(x,y,z)=>new THREE.Vector3(x,y,z),UPv=V3(0,1,0),out3={p:[],n:[],u:[],c:[]},tips=[],far=lod>0;
 const u0=sp*256/TS_AW,vM=1-1152/TS_AH,vB=0,hv=128/TS_AH,tu=(sp%2)*.5,tv=1-((sp>>1)+1)*512/TS_AH,th=512/TS_AH;
 const push=(g,uvf,cf)=>{g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)];out3.p.push(...p);out3.n.push(N.getX(i),N.getY(i),N.getZ(i));out3.u.push(...uvf(U.getX(i),U.getY(i)));out3.c.push(...cf(...p))}};
 const barkUV=(u,v)=>[u0+(.02+u*.96)*.25,vB+(.03+v*.94)*hv];
 const seg=(a,b,ra,rb,sides=7)=>{if(far&&ra<.1)return;const L=a.distanceTo(b),g=new THREE.CylinderGeometry(rb,ra,L,far?5:sides,1,true);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPv,b.clone().sub(a).normalize()));g.translate(a.x,a.y,a.z);push(g,barkUV,barkC)};
 const barkC=(x,y)=>{const s=Math.min(1,.6+.4*Math.min(1,y/.7))*(y>3?.72:1);return[s,s,s]};
 // near trees: trunks and limbs are swept tubes along a gentle curve. fl = root flare at the foot, lb = depth of the ridges, col = thicker collar where a limb leaves the trunk
 const hs=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233+sp*37.7)*43758.5453;return v-Math.floor(v)};
 const tube=(a,b,ra,rb,sides,{fl=0,lb=.05,col=0,bend=.05}={})=>{const L=a.distanceTo(b),d=b.clone().sub(a).normalize(),X=(Math.abs(d.y)>.9?V3(1,0,0):V3(0,1,0)).cross(d).normalize(),Z=d.clone().cross(X),n=Math.max(2,Math.min(10,Math.round(L/(fl?.24:.5)))),p=[],u=[],ix=[],q=hs(a.x+b.x,b.z+b.y)*6.28,bd=L*bend*(.4+hs(b.x,a.z));
  for(let j=0;j<=n;j++){const t=j/n,h=t*L,m=Math.sin(t*Math.PI)*bd,f=fl*Math.exp(-h/.28),r0=(ra+(rb-ra)*t)*(col?.5+.62*Math.min(1,h/(ra*1.6))-.12*Math.min(1,h/(ra*5)):1),c=a.clone().addScaledVector(d,h).addScaledVector(X,Math.cos(q)*m).addScaledVector(Z,Math.sin(q)*m);
   for(let i=0;i<=sides;i++){const g=i/sides*6.2832,w=1+lb*(Math.sin(g*3+q+t*1.2)+.6*Math.sin(g*5-q*2+t*2.3))+f*(.55+.75*Math.pow(.5+.5*Math.sin(g*5+q),2)),e=r0*w,v=c.clone().addScaledVector(X,Math.cos(g)*e).addScaledVector(Z,Math.sin(g)*e);if(fl&&!j)v.y=-.12;p.push(v.x,v.y,v.z);u.push(i/sides,(h/2.2)%1)}}
  for(let j=0;j<n;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i,o=k+sides+1;ix.push(k,k+1,o,k+1,o+1,o)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();{const N=g.attributes.normal,W=sides+1;for(let j=0;j<=n;j++){const i=j*W,k=i+sides,m=V3(N.getX(i)+N.getX(k),N.getY(i)+N.getY(k),N.getZ(i)+N.getZ(k)).normalize();N.setXYZ(i,m.x,m.y,m.z);N.setXYZ(k,m.x,m.y,m.z)}}push(g,barkUV,barkC)};
 const branch=(a,d,L,ra,rb,sides)=>{const b=a.clone().addScaledVector(d,L);if(far)seg(a,b,ra,rb,sides);else if(a.y<.01)tube(a,b,ra,rb,sides+5,{fl:sp===2?.5:.75,lb:sp===3?.09:.045,bend:sp===2?0:.025});else tube(a.clone().addScaledVector(d,-ra*1.1),b,ra,rb,ra<.08?sides:sides+1,{col:.3,lb:.03,bend:.07});return b};
 const out=(az,el)=>V3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
 let ctr=V3(0,4,0),ext=3,lowY=0,highY=8;
 // shade: darker toward the crown's middle and underside, lighter at the outer top
 const shade=(x,y,z)=>{const d=Math.min(1,Math.hypot(x-ctr.x,(y-ctr.y)*1.25,z-ctr.z)/ext),h=Math.max(0,Math.min(1,(y-lowY)/(highY-lowY)));const s=.44+.36*d*d+.34*h;return[s*1.02,s,s*.94]};
 const blob=(c,R,sy)=>{const g=new THREE.IcosahedronGeometry(R,far?0:1),P=g.attributes.position,N=g.attributes.normal;for(let j=0;j<P.count;j++){const d=V3(P.getX(j),P.getY(j),P.getZ(j)).normalize(),f=(far?1:.74)*(1+(far?.16:.3)*Math.sin(d.x*5+c.x*3)*Math.sin(d.y*6+c.z*2));P.setXYZ(j,c.x+d.x*R*f,c.y+d.y*R*f*sy,c.z+d.z*R*f);const o=V3(c.x+d.x*R-ctr.x,c.y+d.y*R-ctr.y+.5,c.z+d.z*R-ctr.z).normalize();N.setXYZ(j,o.x,o.y,o.z)}
  const du=r()*.4,dv=r()*.3;push(g,(u,v)=>[u0+(.02+((u*2+du)%1)*.96)*.25,vM+(.03+((v+dv)%1)*.94)*hv],(x,y,z)=>shade(x,y,z).map(s=>s*(far?.9:.74)))};
 const card=(c,R,sy,n,s0,s1,flat)=>{for(let q=0;q<n;q++){const d=V3(r()*2-1,r()*1.7-.7,r()*2-1).normalize(),sz=s0+r()*(s1-s0),pl=new THREE.PlaneGeometry(sz,sz),fx=r()<.5,rq=R*(.5+.5*Math.sqrt(r()));
  // a spray faces roughly outward from its cluster, with scatter, so the silhouette is broken leaves and few cards are seen edge-on
  if(flat)pl.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.571+(r()-.5)*flat,r()*6.28,(r()-.5)*flat,'YXZ')));else{pl.rotateZ(r()*6.28);const t=d.clone().add(V3(r()-.5,r()-.2,r()-.5).multiplyScalar(1.1)).normalize();pl.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),t))}
  pl.translate(c.x+d.x*rq,c.y+d.y*rq*sy,c.z+d.z*rq);const P=pl.attributes.position,N=pl.attributes.normal;for(let j=0;j<4;j++){const o=V3(P.getX(j)-ctr.x,(P.getY(j)-ctr.y)*1.3+.9,P.getZ(j)-ctr.z).normalize();N.setXYZ(j,o.x,o.y,o.z)}
  push(pl,(u,v)=>[tu+(.004+(fx?1-u:u)*.992)*.5,tv+(.004+v*.992)*th],shade)}};
 const crown=(rr,sy,nc,s0,s1,core=.62)=>{ctr=tips.reduce((a,t)=>a.add(t),V3(0,0,0)).multiplyScalar(1/tips.length);ext=Math.max(...tips.map(t=>t.distanceTo(ctr)))+rr[1];lowY=Math.min(...tips.map(t=>t.y))-rr[1];highY=Math.max(...tips.map(t=>t.y))+rr[1];
  tips.forEach((c,i)=>{const R=rr[0]+r()*(rr[1]-rr[0]);if(!far||i%2===0)blob(c,R*core*(far?1.1:1),sy);card(c,R,sy,far?Math.max(2,Math.round(nc*.2)):Math.round(nc*1.75),s0*(far?1.75:.86),s1*(far?1.75:.92))})};
 if(sp===0){// 樟樹: short trunk splitting into 3–4 limbs, broad rounded crown
  const top=branch(V3(0,0,0),V3((r()-.5)*.15,1,(r()-.5)*.15).normalize(),2.5,.3,.24,9);const NL=3+Math.floor(r()*2);
  for(let i=0;i<NL;i++){const az=i/NL*6.28+r()*.7,d=out(az,.85+r()*.3),e=branch(top.clone().addScaledVector(d,-.1),d,2.2+r()*.6,.19,.11,7);for(let f=0;f<3;f++)tips.push(branch(e,out(az+(f-1)*(.7+r()*.3),.45+r()*.6),1.1+r()*.8,.09,.04,5))}
  tips.push(top.clone().add(V3(0,3.4,0)),top.clone().add(V3(.8,2.5,.6)),top.clone().add(V3(-.9,2.6,-.5)));crown([1.25,1.65],.85,17,1.25,1.9)}
 else if(sp===1){// 台灣欒樹: straight trunk, ascending branches, upright oval crown with gaps
  const top=branch(V3(0,0,0),V3(0,1,0),3.2,.24,.17,8);const NB=6;
  for(let i=0;i<NB;i++){const az=i/NB*6.28+r()*.5,st=V3(0,2.5+r()*.8,0),d=out(az,1.0+r()*.3),e=branch(st,d,2.6+r()*.8,.12,.06,6);for(const s of[-1,1])tips.push(branch(e,out(az+s*(.4+r()*.3),1.05+r()*.3),.9+r()*.8,.055,.025,5));if(i%2)tips.push(st.clone().addScaledVector(d,1.7).add(V3(Math.cos(az)*.7,.1,Math.sin(az)*.7)))}
  tips.push(top.clone().add(V3(0,3.6,0)),top.clone().add(V3(0,2.4,0)));crown([1.0,1.3],1.0,16,1.15,1.7,.36)}
 else if(sp===2){// 小葉欖仁: one straight trunk, tiers of horizontal branches (pagoda)
  branch(V3(0,0,0),V3(0,1,0),9,.21,.05,8);ctr=V3(0,5.6,0);ext=4;lowY=1.5;highY=9;let y=2.8,tier=0;
  while(y<8.9){const n=5+(tier%2),L=2.9*(1-(y-2.6)/7.4)+.5,a0=r()*6.28;for(let i=0;i<n;i++){const az=a0+i/n*6.28+(r()-.5)*.4,d=out(az,.05+r()*.14),yy=y+(r()-.5)*.35;branch(V3(0,yy,0),d,L,.06,.02,4);
    for(const u of L>1.6?[.42,.75,1.02]:[.55,1]){const c=V3(0,yy+.1,0).addScaledVector(d,L*u);card(c,.55,.32,far?1:4,far?1.7:1.05,far?2.2:1.5,.55)}}
   y+=.82+r()*.2;tier++}card(V3(0,9.1,0),.4,.8,far?2:5,.8,1.1)}
 else{// 榕樹: stout buttressed trunk, low spreading limbs, dense dark dome, aerial roots
  const top=branch(V3(0,0,0),V3(0,1,0),1.9,.46,.36,10);if(!far)for(let i=0;i<6;i++){const az=i*1.047+r()*.5;seg(V3(Math.cos(az)*.6,0,Math.sin(az)*.6),V3(Math.cos(az)*.22,1.2,Math.sin(az)*.22),.13,.07,6)}
  const NL=5;for(let i=0;i<NL;i++){const az=i/NL*6.28+r()*.5,d=out(az,.45+r()*.3),e=branch(top.clone().addScaledVector(d,-.2),d,2.4+r()*.5,.23,.13,7);
   if(!far)for(let k2=0;k2<5;k2++){const p=top.clone().addScaledVector(d,.6+r()*1.6),L=.9+r()*1.4;seg(p,p.clone().add(V3((r()-.5)*.1,-L,(r()-.5)*.1)),.018+r()*.014,.008,4)}
   for(const s of[-1,1])tips.push(branch(e,out(az+s*(.6+r()*.3),.5+r()*.4),1+r()*.7,.1,.045,5));tips.push(e.clone().add(V3(0,.9,0)))}
  tips.push(top.clone().add(V3(0,3.0,0)),top.clone().add(V3(.4,2.1,-.3)));crown([1.3,1.65],.75,18,1.1,1.6)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(out3.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(out3.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(out3.u,2));G.setAttribute('color',new THREE.Float32BufferAttribute(out3.c,3));return mergeVertices(G,1e-4)}
function TS_species(t){const s=t[3];if(typeof s==='number')return((s|0)%4+4)%4;if(typeof s==='string'){const i=TS_NAMES.indexOf(s);if(i>=0)return i}
 const h=TS_rng(Math.floor(t[0]/70)*7919+Math.floor(t[1]/70)*104729)(),W=[.34,.26,.26,.14];let a=0;for(let i=0;i<4;i++){a+=W[i];if(h<a)return i}return 0}
{seed=99;const rnd0=rnd;
 const trM=new (QN==='low'?THREE.MeshLambertMaterial:THREE.MeshStandardMaterial)({map:TS_tex,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:!!QP.aa});if(QN!=='low'){trM.roughness=.85;trM.metalness=0}
 // leaves are lit by the direction of the crown surface on both sides of a spray, so the back of a card is not a dark patch
 // Light comes through a crown: its shaded side keeps a good part of the sky light. Bark (the lowest strip of the atlas) gets furrows, pale lichen and a damp foot. Crowns move a little in the wind.
 const wind={value:0};trM.onBeforeCompile=sh=>{sh.uniforms.uT=wind;wpos(sh,true);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vTy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTy=position.y;{vec3 o=instanceMatrix[3].xyz;float k=smoothstep(2.2,7.,position.y)*.055;transformed.x+=k*(sin(uT*1.1+o.x*.21+position.y*.5)+.5*sin(uT*2.7+position.x*1.7+o.z));transformed.z+=k*.8*cos(uT*.9+o.z*.23+position.x*.6);}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vTy;\n'+ROADN).replace('#include <color_fragment>','#include <color_fragment>\nbool bark=vMapUv.y<.1;if(bark){vec2 q=vec2((vWP.x+vWP.z)*19.,vWP.y*2.6+vWP.x*3.);float f=aV(q)*.6+aV(q*2.3)*.4;diffuseColor.rgb*=.62+.72*f;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.32,1.15)+.02,smoothstep(.6,.72,aV(vWP.xy*2.1+vWP.z)));diffuseColor.rgb*=mix(vec3(.62,.68,.5),vec3(1.),smoothstep(.05,.7,vTy));}').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(!bark)reflectedLight.indirectDiffuse*=1.75;');sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_physical_fragment>',LEAFSPEC)};trM.customProgramCacheKey=()=>'street tree';
 // t[4] = height of the ground the tree stands on (綠空鐵道); nothing from street level grows or stands inside that bank
 if(GREENR)for(const[L,m]of[[TREES,2.6],[LAMPS,.6],[PARK,.8],[PCAR,1]]){const k=L.filter(t=>L===TREES&&t[4]||!GREENR.inside(t[0],t[1],m)&&!GREENR.onPath(t[0],t[1],L===TREES?2.3:1.5)||GREENR.keep.has(t));L.length=0;L.push(...k)}
 if(PLATF){const k=TREES.filter(t=>!inPoly(t[0],t[1],PLATF)||t[2]===.8);TREES.length=0;TREES.push(...k)}
 if(TRANSFER){const k=TREES.filter(t=>![[0,0],[4,0],[-4,0],[0,4],[0,-4]].some(([a,b])=>inPoly(t[0]+a,t[1]+b,TRANSFER)));TREES.length=0;TREES.push(...k)}// nothing grows through the transfer centre deck
 // nothing but islands may stand on a carriageway: clear street trees, lamps, parked scooters and cars that ended up on another road or in a junction
 {const keep=(L,f)=>{const k=L.filter(f);L.length=0;L.push(...k)};const JG=new Map(),jg=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);JN.forEach(j=>{if(j.n<3||!j.ways.some(w=>MAJOR.has(w.t)))return;const k=jg(...j.p);(JG.get(k)||JG.set(k,[]).get(k)).push([...j.p,j.w/2+7.5])});
  // sight clearance: no trunk within the corner and crosswalk zone of a main junction
  const corner=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of JG.get(jg(x+a*40,z+b*40))||[])if(Math.hypot(x-q[0],z-q[1])<q[2])return true;return false};
  keep(TREES,t=>inHand(t[0],t[1])||!corner(t[0],t[1]));keep(TREES,t=>MEDOK.has(t)||inHand(t[0],t[1])||!roadsAt(t[0],t[1],.6));
  // a lamp planted beside a street tree slides along the kerb until its post is clear of the trunk and of the dropped kerb
  {const TG=new Map(),k=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4),add=(x,z,d)=>{const q=k(x,z);(TG.get(q)||TG.set(q,[]).get(q)).push([x,z,d])},hit=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of TG.get(k(x+a*4,z+b*4))||[])if(Math.hypot(x-q[0],z-q[1])<q[2])return true;return false};
   TREES.forEach(t=>add(t[0],t[1],1.7));TACT.forEach(t=>add(t[0],t[1],2.2));for(const l of LAMPS){if(MEDOK.has(l)||inHand(l[0],l[1])||!hit(l[0],l[1]))continue;const c=Math.cos(l[2]),n=-Math.sin(l[2]);for(const d of[2.6,-2.6,3.8,-3.8,5,-5]){const x=l[0]+c*d,z=l[1]+n*d;if(!hit(x,z)&&!roadsAt(x,z,.2)){l[0]=x;l[1]=z;break}}}}
  // a post caught in the wall of a real house steps out toward the road
  for(const l of LAMPS)if(inPlan(l[0],l[1]))for(let d=.3;d<1.6;d+=.3){const x=l[0]+Math.sin(l[2])*d,z=l[1]+Math.cos(l[2])*d;if(!inPlan(x,z)&&!inPlan(x+Math.sin(l[2])*.25,z+Math.cos(l[2])*.25)){l[0]=x;l[1]=z;break}}
  keep(LAMPS,t=>MEDOK.has(t)||inHand(t[0],t[1])||!roadsAt(t[0],t[1],.2));keep(PARK,t=>!roadsAt(t[0],t[1],.2));keep(PCAR,t=>t[3]||roadsAt(t[0],t[1])<2)}
 // crowns stay clear of buildings: a tree beside a wall first moves toward the kerb, then its crown is trimmed on the wall side (as pruned street trees are),
 // then the whole tree gets smaller; where not even a small tree fits, none is planted. Wall clearance covers balconies (1.05 m) and blade signs (1.2 m).
 const geo=[];for(const sp of[0,1,2,3]){geo.push(TS_build(sp,1));await LOAD.breathe()}const RAD=geo.map(g=>{const P=g.attributes.position;let m=0;for(let i=0;i<P.count;i++)m=Math.max(m,Math.hypot(P.getX(i),P.getZ(i)));return m});
 const OG=new Map(),og=(x,z)=>Math.floor(x/12)*8192+Math.floor(z/12),addO=(poly,gap)=>{const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),o={poly,gap,b:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};for(let i=Math.floor((Math.min(...xs)-gap)/12);i<=Math.floor((Math.max(...xs)+gap)/12);i++)for(let j=Math.floor((Math.min(...zs)-gap)/12);j<=Math.floor((Math.max(...zs)+gap)/12);j++){const k=i*8192+j;(OG.get(k)||OG.set(k,[]).get(k)).push(o)}};
 BLD.forEach(b=>addO(b.poly,1.25));
 // 千越大樓, 遠東百貨, 綜合大樓: only the walls behind their arcades are in BLD, the storeys above reach the outline
 for(const k of['qyb','feb','zhb'])if(LMSITE[k])addO(LMSITE[k],1.25);
 // hand-built zones have no footprint in BLD: their collision boxes stand in (walls and blocks, not poles or low planters)
 COL.forEach(c=>{if(c.y1>3&&c.y0<9&&c.y1-c.y0>2.5&&Math.max(c.x1-c.x0,c.z1-c.z0)>1.5&&(inHand((c.x0+c.x1)/2,(c.z0+c.z1)/2)))addO([[c.x0,c.z0],[c.x1,c.z0],[c.x1,c.z1],[c.x0,c.z1]],.4)});
 const near=(p,q)=>{let best=null;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ez)/l2)),x=a[0]+ex*t,z=a[1]+ez*t,d=Math.hypot(p[0]-x,p[1]-z);if(!best||d<best[0])best=[d,x,z]}return best};
 // free distance from a point to the nearest wall (negative inside its clearance), and the direction away from it
 const free=(x,z,c=0)=>{let m=[99,1,0];for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++)for(const o of OG.get(og(x+i*12,z+j*12))||[]){const q=o.b,bx=Math.max(q[0]-x,x-q[1],0),bz=Math.max(q[2]-z,z-q[3],0);if(bx*bx+bz*bz>(m[0]+o.gap+.01)**2&&m[0]+o.gap>0)continue;/* its box is already farther than the nearest so far */const n=near([x,z],o.poly),inn=inPoly(x,z,o.poly),d=(inn?-n[0]:n[0])-o.gap;if(d<m[0]){const s=(inn?-1:1)/(n[0]||1);m=[d,(x-n[1])*s,(z-n[2])*s]}}return m};
 // is any wall (with its clearance) nearer than r? r under 12 m
 const walled=(x,z,r)=>{const c=r?1:0;for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const L=OG.get(og(x+i*12,z+j*12));if(L)for(const o of L){const q=o.b,R=r+o.gap,bx=Math.max(q[0]-x,x-q[1],0),bz=Math.max(q[2]-z,z-q[3],0);if(bx*bx+bz*bz>=R*R)continue;
  const P=o.poly;for(let k=0,a=P[P.length-1];k<P.length;k++){const b=P[k],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1))),dx=x-a[0]-ex*t,dz=z-a[1]-ez*t;if(dx*dx+dz*dz<R*R)return true;a=b}
  if(inPoly(x,z,P))return true}}return false};
 // the whole circle round (x,z) is tried first: with room for that, no single point of the crown needs a look
 const crownFits=(x,z,ux,uz,w,l)=>{const R=Math.max(w,l);if(R<12&&!walled(x,z,R))return true;for(const f of[1,.8,.55,.25])for(let i=0;i<24;i++){const a=i*.2618,c=Math.cos(a)*w*f,s=Math.sin(a)*l*f;if(walled(x+ux*c-uz*s,z+uz*c+ux*s,0))return false}return true};
 const tactAt=growGrid(TACT,q=>[q[0]-2.6,q[0]+2.6,q[1]-2.6,q[1]+2.6],10),TFIT=[0,0,0,0];// kept, trimmed or smaller, left out, moved
 const fit=(t,sp,s,kx,kz)=>{if(!MEDOK.has(t)&&tactAt(t[0],t[1],q=>Math.hypot(q[0]-t[0],q[1]-t[1])<2.6)){TFIT[2]++;return false}// the way onto a crosswalk stays open
  const R=RAD[sp]*s*Math.max(kx,kz);let x=t[0],z=t[1];if(crownFits(x,z,1,0,R,R)){TFIT[0]++;return null}
  let f=free(x,z,1);for(let i=0;i<6&&f[0]<R;i++){const nx=x+f[1]*.35,nz=z+f[2]*.35;if(MEDOK.has(t)||roadsAt(nx,nz,.65))break;const g=free(nx,nz,1);if(g[0]<=f[0])break;x=nx;z=nz;f=g}
  if(x!==t[0])TFIT[3]++;for(let k=1;k*s>.3;k*=.9)for(const q of[1,.8,.62])if(crownFits(x,z,f[1],f[2],R*k*q,R*k)){TFIT[1]++;return{x,z,k,q,h:Math.atan2(-f[2],f[1])}}
  TFIT[2]++;return false};
 // same rnd() draws per tree as before (scale, heading, 3× tint), also for trees left out, so later parts see the same sequence
 const per=[[],[],[],[]],out=new Set();await LOAD.each(TREES,t=>{const rnd=XTREE.has(t)?TS_rng((t[0]*19349663^t[1]*73856093)|0):rnd0,sp=TS_species(t),h=TS_rng((t[0]*73856093^t[1]*19349663)|0),e=[t[0],t[1],t[2]*(.8+rnd()*.4),rnd()*6.28,C(0xffffff).offsetHSL((rnd()-.5)*.04,(rnd()-.5)*.1,(rnd()-.5)*.1),.88+h()*.24,.88+h()*.24,t[4]||0];
  const r=fit(t,sp,e[2],e[5],e[6]);if(r===false){out.add(t);return}if(r){t[0]=e[0]=r.x;t[1]=e[1]=r.z;e[2]*=r.k;e[3]=r.h+(e[3]>3.14?Math.PI:0);const m=Math.max(e[5],e[6]);e[5]=m*r.q;e[6]=m}per[sp].push(e)});
 {const k=TREES.filter(t=>!out.has(t));TREES.length=0;TREES.push(...k)}window.__trees={fit:TFIT,per,bld:BLD,rad:RAD};
 const NEAR={high:105,mid:60,low:0}[QN],set=(t,i,m)=>{Q.setFromAxisAngle(UP,t[3]);M4.compose(V.set(t[0],t[7],t[1]),Q,SC.set(t[2]*t[5],t[2],t[2]*t[6]));m.setMatrixAt(i,M4);m.setColorAt(i,t[4])};
 {const p=S.onBeforeRender;S.onBeforeRender=function(...a){if(p)p.apply(this,a);wind.value=performance.now()/1000%3600}}
 await LOAD.each(per,(L,sp)=>{if(!L.length)return;if(NEAR)inst(TS_build(sp,0),trM,L,set,true,{r1:NEAR});inst(geo[sp],trM,L,set,false,{r0:NEAR})})}
// lamps
// road markings
const dashG=new THREE.BoxGeometry(1,.04,1),paintG=new THREE.BoxGeometry(1,.008,1);// paintG: road paint, d[6]/d[5] = paint height (bottom 0.4 cm above it)
// paint wears off: grey shows through in blotches and where the grain stands up
const paintM=c=>{const m=QN==='low'?new THREE.MeshLambertMaterial({color:c}):new THREE.MeshStandardMaterial({color:C(c).multiplyScalar(.8),roughness:.85});m.onBeforeCompile=sh=>{wpos(sh,true);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;\n'+ROADN).replace('#include <color_fragment>','#include <color_fragment>\n{float w=aV(vWP.xz*31.)*.45+aV(vWP.xz*9.)*.25+aV(vWP.xz/2.3+3.)*.3;diffuseColor.rgb*=(1.-smoothstep(.56,.68,w)*.42)*(.86+.14*aV(vWP.xz/1.3));}')};m.customProgramCacheKey=()=>'road paint';return m};
inst(paintG,paintM(0xffffff),DASH.filter(d=>d[6]),(d,i,m)=>{M4.compose(V.set(d[0],d[6]+.004,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false,{r1:QN==='high'?500:280});
inst(dashG,new THREE.MeshLambertMaterial({color:0xffffff}),DASH.filter(d=>!d[6]),(d,i,m)=>{M4.compose(V.set(d[0],.13,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false,{r1:QN==='high'?500:280});
inst(paintG,paintM(0xeeeeee),ZEBRA,(d,i,m)=>{M4.compose(V.set(d[0],(d[5]||.121)+.004,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4)},false,{r1:QN==='high'?500:280});
// white struts (tree columns)
const stG=new THREE.CylinderGeometry(1,1,1,10);
inst(stG,new THREE.MeshLambertMaterial({color:0xf6f6f4}),STRUT,(s,i,m)=>{const a=new THREE.Vector3(...s[0]),b=new THREE.Vector3(...s[1]),d=b.clone().sub(a),l=d.length();Q.setFromUnitVectors(UP,d.normalize());M4.compose(a.add(b).multiplyScalar(.5),Q,SC.set(s[2],l,s[2]));m.setMatrixAt(i,M4)});

