// ---------- painted arrows and words on the carriageway, patched asphalt, worn paint, keep-right boards on the islands ----------
// Everything here is instanced and only drawn near the camera: marks, patches and boards are one draw call each.
// Arrows follow the streets that really leave the junction; which lane may turn, the patches and the wear are guesses.
{const RM=[],PT=[],lowQ=QN==='low',hiQ=QN==='high',MK=o=>lowQ?new THREE.MeshLambertMaterial(o):new THREE.MeshStandardMaterial({roughness:.9,metalness:0,...o});
 // cells of the picture: 0 straight, 1 left, 2 right, 3 straight + left, 4 straight + right, 5 scooter, 6 慢, 7 停, 8 "50", 9 "40"
 const NC=10,CELLW=[1.1,1.3,1.3,1.5,1.5,1.5,1.9,1.9,1.7,1.7],CELLL=[4.6,4.4,4.4,4.8,4.8,2.2,3.2,3.2,3.4,3.4];
 // [x, z, heading (top of the picture points against it), height, cell]
 // no word or arrow inside a junction or on a crosswalk
 const JG=growGrid([...JN.values()].filter(j=>j.n>=2&&j.ways.filter(w=>w.w>=6).length>1),j=>{const m=j.w/2+3.5;return[j.p[0]-m,j.p[0]+m,j.p[1]-m,j.p[1]+m]},20),ZG=growGrid(ZEBRA,q=>[q[0]-3.6,q[0]+3.6,q[1]-3.6,q[1]+3.6],10),
  mark=(x,z,a,y,c)=>{if(!inHand(x,z)&&!JG(x,z,j=>Math.hypot(j.p[0]-x,j.p[1]-z)<j.w/2+3.5)&&(c===5||!ZG(x,z,q=>Math.hypot(q[0]-x,q[1]-z)<3.6)))RM.push([x,z,a,y,c])};
 const near=(j,r)=>{const i=r.p.findIndex(p=>jk(p)===jk(j.p));return[i-1,i+1].filter(k=>i>=0&&r.p[k]).map(k=>({r,k,i,q:r.p[k],L:Math.hypot(r.p[k][0]-j.p[0],r.p[k][1]-j.p[1])})).filter(e=>e.L>1).map(e=>({...e,ux:(e.q[0]-j.p[0])/e.L,uz:(e.q[1]-j.p[1])/e.L}))};
 await LOAD.each([...JN.values()],j=>{if(j.n<2||inHand(...j.p))return;const sig=j.heads||j.sig,top=j.ways.reduce((a,b)=>b.w>a.w?b:a);if(!MAJOR.has(top.t))return;
  const R=j.w/2+2.5,arms=j.ways.flatMap(r=>near(j,r));
  for(const e of arms){const{r,ux,uz,L}=e;if(r.o&&e.k===e.i+1)continue;const nx=-uz,nz=ux,a=Math.atan2(ux,uz),y=(ROADY[r.t]||.07)+.018,at=(s,o)=>[j.p[0]+ux*s+nx*o,j.p[1]+uz*s+nz*o],
    put=(s,o,c)=>{const[x,z]=at(s,o);if(!onCross(x,z,r,ux,uz,1.5))mark(x,z,a,y,c)};
   if(!sig){// a small street comes out on a main one: 停 in front of its line
    if(MAJOR.has(r.t)||!CARROAD.has(r.t)||r.w<5||r.n===top.n||L<R+11)continue;put(R+(r.w>=6.5?7.6:3),r.o?0:-r.w/4,7);continue}
   if(!MAJOR.has(r.t)||r.w<9||L<R+18||onCross(...at(R+2,0),r,ux,uz))continue;
   // where does the junction lead? (heading of the traffic is -u)
   let st=false,lf=false,rt=false;for(const q of arms){if(q===e||q.r.t==='service'||q.r.o&&q.k===q.i-1)continue;const d=-(q.ux*ux+q.uz*uz),s=-ux*q.uz+uz*q.ux;if(d>.6)st=true;else if(d>-.7){if(s>0)rt=true;else lf=true}}
   const lanes=Math.max(1,Math.round((r.w-1.2)/3.3)),fs=r.o&&r.w>=18&&['primary','trunk'].includes(r.t),wide=r.w>=14&&!r.o&&['primary','trunk'].includes(r.t),OF=[];
   if(r.o){const W=(fs?r.w-7.2:r.w)-1.2,n=Math.max(1,Math.round(W/3.3));for(let k=0;k<n;k++)OF.push(W/2-(k+.5)*W/n)}// from the left lane to the right one, seen by the driver
   else{const per=Math.max(1,Math.floor(lanes/2)),hw=wide?r.w/2-1.1:r.w/2;for(let k=0;k<per;k++)OF.push(-(wide?1.1:0)-(k+.5)*(hw-.6)/per)}
   if(OF.length>1)OF.forEach((o,k)=>{const l=lf&&!k,g=rt&&k===OF.length-1,c=st?(l?3:g?4:0):l?1:g?2:lf?1:2;for(const s of[R+14,R+46])if(L>s+4)put(s,o,c)});
   if(OF.length>1&&L>R+38)put(R+31,OF[0],r.w>=14?8:9);
   if(r.w>=12){const o=r.o?0:-r.w/4,w=r.o?r.w/2-1:r.w/4-.6;for(const s of w>3.4?[-.5,.5]:[0])put(R+6.8,o+s*w,5)}}});
 // 慢 on narrow two-way streets, patches everywhere on real streets
 await LOAD.each(RD,r=>{if(!CARROAD.has(r.t))return;const y=ROADY[r.t]||.07;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<9)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,h=kh(a[0]+1.7,b[1]),hd=Math.atan2(ux,uz);
   if(L>46&&!MAJOR.has(r.t)&&r.w>=5&&h<.4)mark(a[0]+ux*L/2+nx*(r.o?0:r.w/4),a[1]+uz*L/2+nz*(r.o?0:r.w/4),hd+Math.PI,y+.018,6);
   for(let s=5+h*20;s<L-4;s+=16+kh(s,h*50)*34){const k=kh(s+a[0],a[1]),m=kh(a[1],s-a[0]),tr=k<.4,w=tr?r.w*(.3+m*.25):1+m*1.5,l=tr?.6+m*.5:1.6+m*3.4,o=(k*7%1-.5)*(r.w-w-2.4),x=a[0]+ux*s+nx*o,z=a[1]+uz*s+nz*o;
    if(r.w<4.6||inHand(x,z)||onCross(x,z,r,ux,uz,2.6))continue;PT.push([x,z,w,l,hd+(k-.5)*.05,y+.006,m])}}});
 // ---- patches: fresh or bleached asphalt with a tar seam; the seam is as wide on every size
 const ag=new THREE.PlaneGeometry(1,1);ag.rotateX(-Math.PI/2);const pm=MK({map:MAT.asph.map,color:MAT.asph.color});
 pm.onBeforeCompile=sh=>{wpos(sh,true);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ,vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));vQ=uv*vS;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec2 vQ,vS;\n'+ROADN+ROADC).replace('#include <map_fragment>',`#ifdef USE_MAP
 {vec3 c=texture2D(map,vWP.xz/2.3).rgb;float l=dot(c,vec3(.33))+.001;c=vec3(max(l,.055));vec2 e=min(vQ,vS-vQ);float d=min(e.x,e.y)+(aV(vWP.xz*9.)-.5)*.03;diffuseColor.rgb*=mix(vec3(.022),c,smoothstep(.035,.065,d));}
 #endif`)};pm.customProgramCacheKey=()=>'road patch';
 const CB=new THREE.Color(),lay=(p,i,m,w,l,h,y)=>{Q.setFromAxisAngle(UP,h);M4.compose(V.set(p[0],y,p[1]),Q,SC.set(w,1,l));m.setMatrixAt(i,M4)},nc=m=>{m.frustumCulled=false;return m};
 if(PT.length)nc(inst(ag,pm,PT,(p,i,m)=>{lay(p,i,m,p[2],p[3],p[4],p[5]);m.setColorAt(i,CB.setScalar(p[6]<.6?.62+p[6]*.4:1.15+p[6]*.25))},false,{r1:hiQ?160:lowQ?60:95}));
 // ---- arrows and words
 if(RM.length){const cw=128,ch=256,t=ctex(cw*NC,ch,k=>{k.clearRect(0,0,cw*NC,ch);k.fillStyle=k.strokeStyle='#fff';k.lineJoin='miter';
   const poly=P=>{k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.closePath();k.fill()},cell=(c,f)=>{k.save();k.beginPath();k.rect(c*cw,0,cw,ch);k.clip();k.translate(c*cw,0);f();k.restore()};
   const up=(x,b=248)=>{poly([[x,6],[x+30,92],[x-30,92]]);k.fillRect(x-9,88,18,b-88)},side=(x,s,y,b=248)=>{k.fillRect(x-9,y,18,b-y);k.fillRect(Math.min(x,x+s*26),y-1,26,26);poly([[x+s*62,y+12],[x+s*24,y-30],[x+s*24,y+54]])};
   cell(0,()=>up(64));cell(1,()=>side(84,-1,70));cell(2,()=>side(44,1,70));cell(3,()=>{up(88);side(88,-1,150)});cell(4,()=>{up(40);side(40,1,150)});
   // scooter seen from the front, as in the waiting boxes
   cell(5,()=>{k.beginPath();k.arc(64,42,26,0,7);k.fill();k.fillRect(14,84,100,14);k.fillRect(8,74,16,26);k.fillRect(104,74,16,26);poly([[36,98],[92,98],[84,176],[44,176]]);k.beginPath();k.roundRect(52,168,24,82,10);k.fill()});
   const word=(c,s,px)=>cell(c,()=>{k.save();k.translate(64,130);k.scale(1,ch/cw*.92);k.font='900 '+px+'px "Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(s,0,4);k.restore()});word(6,'慢',116);word(7,'停',116);word(8,'50',108);word(9,'40',108)});
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const mm=MK({map:t,alphaTest:.45,color:0xd8d8d4});
  mm.onBeforeCompile=sh=>{wpos(sh,true);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=vec2((uv.x+floor(instanceColor.r*20.+.5))/'+NC+'.,uv.y);').replace('#include <color_vertex>','');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vC;varying vec3 vWP;\n'+ROADN).replace('#include <map_fragment>','{float al=texture2D(map,vC).a-aV(vWP.xz*13.)*aV(vWP.xz/1.7)*.62;diffuseColor.a=al;}').replace('#include <color_fragment>','')};mm.customProgramCacheKey=()=>'road words';
  nc(inst(ag,mm,RM,(p,i,m)=>{lay(p,i,m,CELLW[p[4]],CELLL[p[4]],p[2],p[3]);m.setColorAt(i,CB.setRGB(p[4]/20,0,0))},false,{r1:hiQ?170:lowQ?70:110}))}
 // ---- keep-right board on the nose of an island: black and yellow post, blue disc with a white arrow (遵 blue disc family), drawn as coloured faces
 if(NOSES.length){const P=[],flat=(pts,z,c)=>{const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))));g.translate(0,0,z);P.push(vcol(g,c))},disc=(r,z,c,back)=>{const g=new THREE.CircleGeometry(r,lowQ?12:24);if(back)g.rotateY(Math.PI);g.translate(0,1.12,z);P.push(vcol(g,c))};
  for(let k=0;k<5;k++)P.push(vcol(new THREE.CylinderGeometry(.055,.055,.16,lowQ?6:10,1,true).translate(0,.08+k*.16,0),k%2?0x1f1f1f:0xf0b81c));P.push(vcol(new THREE.CylinderGeometry(.13,.15,.05,lowQ?6:12).translate(0,.025,0),0x26282a));
  disc(.3,.062,0xf2f3f1);disc(.275,.066,0x0f4fa0);disc(.3,.055,0x8f9599,true);
  // arrow pointing down to the driver's right (+x when the board faces +z is the driver's right-hand side)
  const c=Math.SQRT1_2,rot=([x,y])=>[x*c-y*c,1.12-(x*c+y*c)];flat([[-.035,-.19],[.035,-.19],[.035,.04],[.1,.04],[0,.2],[-.1,.04],[-.035,.04]].map(([x,y])=>rot([x,y])).map(([x,y])=>[-x,y]).reverse(),.07,0xf4f5f3);
  const g=mergeG(P,['position','normal','color']),m=MK({vertexColors:true,roughness:.45,side:THREE.DoubleSide}),L=NOSES.filter(n=>!TREES.some(t=>Math.abs(t[0]-n[0])<.7&&Math.abs(t[1]-n[1])<.7));
  nc(inst(g,m,L,(n,i,o)=>{Q.setFromAxisAngle(UP,n[2]);o.setMatrixAt(i,M4.compose(V.set(n[0],n[3],n[1]),Q,SC.set(1,1,1)))},false,{r1:hiQ?260:lowQ?90:150}));L.forEach(n=>col(n[0]-.1,n[0]+.1,n[1]-.1,n[1]+.1,0,1.5))}
 window.__marks={marks:RM,patches:PT.length,noses:NOSES}}
