// ---------- 臺中轉運中心 (建國路 300 號, opened 2026-11-04). Modelled from photos taken after opening (refs/transfer_real_photos.jpg):
// 2 storeys. 1F: bus hall south of 八德街 (dark exposed ceiling with downlights, grey columns, glass waiting hall, boarding islands);
// 八德街 and 新民街 run straight under the 2F deck at grade. 2F: open pedestrian deck (thick dark-grey slab edge, steel bar railings,
// shops) under a low white folded-plate steel canopy (exposed trusses, translucent skylight bands) on round white Y-columns;
// a tall leaning white pylon sign stands at the 建國路 corner.
if(TRANSFER){const P=TRANSFER,F2=8.2,O=[156.5,-40],U=[0.44891,-0.89357],V=[-U[1],U[0]],FR={cx:O[0],cz:O[1],ax:U[0],az:U[1]};
 const toL=([x,z])=>{const dx=x-O[0],dz=z-O[1];return[dx*U[0]+dz*U[1],dx*V[0]+dz*V[1]]},toW=(s,o)=>[O[0]+U[0]*s+V[0]*o,O[1]+U[1]*s+V[1]*o];
 const PL=P.map(toL),inL=(s,o)=>{let c=false;for(let i=0,j=PL.length-1;i<PL.length;j=i++){const[xi,zi]=PL[i],[xj,zj]=PL[j];if((zi>o)!==(zj>o)&&s<(xj-xi)*(o-zi)/(zj-zi)+xi)c=!c}return c};
 const area=PL.reduce((a,p,i)=>{const q=PL[(i+1)%PL.length];return a+p[0]*q[1]-q[0]*p[1]},0),sg=area>0?1:-1;
 const offL=d=>PL.map((p,i)=>{const a=PL[(i-1+PL.length)%PL.length],b=PL[(i+1)%PL.length];let nx=b[1]-a[1],nz=-(b[0]-a[0]);const l=Math.hypot(nx,nz)||1;return[p[0]+nx/l*d*sg,p[1]+nz/l*d*sg]});
 const oRange=(poly,s)=>{let lo=1e9,hi=-1e9;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[0]-s)*(b[0]-s)<=0&&a[0]!==b[0]){const o=a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]);lo=Math.min(lo,o);hi=Math.max(hi,o)}}return lo<hi?[lo,hi]:null};
 // roads that pass under the deck (八德街, 新民街, parking aisles): keep columns, walls and bus bays out of them
 const RSG=[];RD.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if([a,b].some(([x,z])=>x>120&&x<320&&z>-280&&z<-10))RSG.push([a,b,r.w/2])}});
 const roadD=(x,z)=>{let d=1e9;for(const[a,b,h]of RSG){const dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),e=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-h;if(e<d)d=e}return d},roadL=(s,o)=>roadD(...toW(s,o));
 const MAIN0=136;// s where the 1F bus hall starts (south of 八德街)
 const MAT=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,...o});
 const TLx=new THREE.TextureLoader(),hiQ=QN!=='low',tx=(n,srgb,rep)=>{const t=TLx.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(rep,rep);return t};
 const pbrT=(n,rep,o={})=>new THREE.MeshStandardMaterial({map:tx(n+'_c',true,rep),normalMap:hiQ?tx(n+'_n',false,rep):null,roughnessMap:hiQ?tx(n+'_r',false,rep):null,roughness:1,metalness:0,...o});
 const MRoof=pbrT('tc_roof',1/4,{color:0xffffff,metalness:.3,side:THREE.DoubleSide,emissive:0x1d1914}),MSteel=MAT(0xf7f2e8,{roughness:.4,metalness:.1,emissive:0x332d24}),MConc=pbrT('tc_conc',1/2.4),
  MFasc=MAT(0x50565c,{roughness:.5,metalness:.4,side:THREE.DoubleSide}),MCeil=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:.2,side:THREE.DoubleSide,map:(()=>{const t=ctex(128,64,k=>{for(let i=0;i<4;i++){const g=k.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,'#2b2c2c');g.addColorStop(.18,'#676764');g.addColorStop(.62,'#7b7b77');g.addColorStop(.8,'#343535');g.addColorStop(1,'#2b2c2c');k.fillStyle=g;k.fillRect(i*32,0,32,64)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.9,.9);return t})()}),MBeam=MAT(0x3a3e43,{roughness:.6,metalness:.3}),
  MGlass=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,metalness:.1,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),MFrame=MAT(0x8d959b,{roughness:.4,metalness:.6}),MPanel=MAT(0xc9cdcf,{roughness:.45,metalness:.4}),
  MDeck=pbrT('tc_pave',1/2.4,{side:THREE.DoubleSide,color:0xf6e9d6,emissive:0x6b5e4c,envMapIntensity:.5}),MSky=new THREE.MeshStandardMaterial({color:0xeaf2f5,roughness:.2,metalness:0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});MDeck.emissiveMap=MDeck.map;
 // the steel and the ceiling under the deck are lit by the hall's own lamps, day and night: a share of their own colour is added as light (HGI, set with the time of day)
 const HGI={value:.3},lit=m=>{m.onBeforeCompile=s=>{s.uniforms.uGI=HGI;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uGI;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.12,1.,.86)*uGI;')};m.customProgramCacheKey=()=>'hallgi';return m};
 const MPost=lit(MAT(0xa9a9a5,{roughness:.55,metalness:.15}));
 const G=new THREE.Group();G.position.set(O[0],0,O[1]);G.rotation.y=Math.atan2(-U[1],U[0]);S.add(G);// local x = s, local z = o
 const add=(geo,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;G.add(o);return o};
 const inst=(geo,m,list,fn,sh=true)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,m,list.length),M4=new THREE.Matrix4();list.forEach((v,i)=>{fn(M4,v);im.setMatrixAt(i,M4)});im.castShadow=sh;im.receiveShadow=true;G.add(im);return im};
 const seg=(a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),L=D.length();return[A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(r,L,r)]};
 // --- canopy over the deck (aerial footage 2026-08, photos 2026-11/12): one continuous white standing-seam roof from the station to the far end,
 // low where it slips under the station roof and rising toward the centre, a glazed strip along the middle of the skybridge, shallow folds over
 // the main building. Lofted across the outline (the tip runs 5.5 m on, in under the station roof): o = lo … skylight … hi.
 const EAVE=[[226,-9],[130,-2.2],[118,-4.5],[97,-11],[80,-16.8],[62,-21.4]],RP=(()=>{const L=offL(1.6).map(p=>p[0]<3?[p[0]-5.5,p[1]]:p).filter(p=>!(p[0]>62&&p[1]<-5));const k=L.findIndex(p=>p[0]>20&&p[0]<62&&p[1]<0);return[...EAVE,...L.slice(k),...L.slice(0,k),[242.4,6.5]]})(),FOLD=13,SL=2.6,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},tri=s=>{const t=((s/FOLD)%2+2)%2;return t<1?t:2-t};
 const roofM=(()=>{const T=[];for(let s=0;s<=250;s++){const r=oRange(RP,s);T.push(r?(r[0]+r[1])/2:T[s-1]||0)}const M=T.map((_,i)=>{let a=0,n=0;for(let k=-14;k<=14;k++){const v=T[i+k];if(v!==undefined){a+=v;n++}}return a/n});return s=>{const i=Math.max(0,Math.min(249,Math.floor(s))),t=Math.max(0,Math.min(1,s-i));return M[i]*(1-t)+M[i+1]*t}})();// smoothed middle line
 const roofY=(s,o)=>{const d=Math.abs(o-roofM(s));return F2+4.7+3.4*ss(16,112,s)-1.6*ss(150,240,s)+1.4*tri(s)*ss(112,142,s)+.5*ss(0,1,1-d/12)*(1-ss(112,142,s))};
 const SKH=s=>1.5+3.3*ss(100,138,s),SKE=172,SKM=s=>roofM(s)+7*ss(122,168,s);// glazed strip: half width, where it ends, middle line (it widens over the hall and runs out towards 大智北路)
 {const pos=[],uv=[],spos=[],smin=Math.min(...RP.map(p=>p[0])),smax=Math.max(...RP.map(p=>p[0])),ST=[smin+.02];for(let s=Math.ceil(smin/SL)*SL;s<smax-.05;s+=SL)if(s>smin+.1)ST.push(s);RP.forEach(p=>{if(!ST.some(s=>Math.abs(s-p[0])<.05))ST.push(p[0])});ST.sort((x,y)=>x-y);
  const row=s=>{const r=oRange(RP,s);if(!r||r[1]-r[0]<.4)return null;const m=Math.max(r[0]+.1,Math.min(r[1]-.1,SKM(s))),w=Math.min(SKH(s),(r[1]-r[0])/2-.15),a=Math.max(r[0]+.02,m-w),b=Math.min(r[1]-.02,m+w),O=[];for(let k=0;k<=4;k++)O.push(r[0]+(a-r[0])*k/4);for(let k=0;k<=4;k++)O.push(b+(r[1]-b)*k/4);return O.map(o=>[s,roofY(s,o),o])};
  let P0=null;for(const s of ST){const R1=row(s);if(P0&&R1)for(let k=0;k<9;k++){const sky=k===4&&s<SKE&&s>5,A=P0[k],B=P0[k+1],Cc=R1[k+1],D=R1[k];for(const p of[A,B,Cc,A,Cc,D]){(sky?spos:pos).push(...p);if(!sky)uv.push(p[2],p[0])}}if(R1)P0=R1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,MRoof);
  const sg2=new THREE.BufferGeometry();sg2.setAttribute('position',new THREE.Float32BufferAttribute(spos,3));sg2.computeVertexNormals();add(sg2,new THREE.MeshStandardMaterial({color:0x9fc9bf,roughness:.12,metalness:.1,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),0,0,0,false);
  // edge: thin white fascia following the roof outline
  const fp=[];for(let i=0;i<RP.length;i++){const a=RP[i],b=RP[(i+1)%RP.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/1.3));for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],yp=roofY(...p),yq=roofY(...q);fp.push(p[0],yp+.1,p[1],q[0],yq+.1,q[1],q[0],yq-.35,q[1],p[0],yp+.1,p[1],q[0],yq-.35,q[1],p[0],yp-.35,p[1])}}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.computeVertexNormals();add(fg,MAT(0xf6f7f7,{roughness:.35,metalness:.3,side:THREE.DoubleSide}))}
 // --- exposed white steel under the canopy: trusses across, a zigzag between neighbouring bottom chords (the triangulated look), glazing bars over the
 // skylight, purlins along s
 {const T=[],tr=(a,b,r)=>T.push(seg(a,b,r)),dep=(s,o,r)=>.5+1.1*Math.pow(Math.max(0,1-Math.abs(2*(o-r[0])/(r[1]-r[0])-1)),.6);let pB=null;for(let s=1.2;s<244;s+=FOLD/2){const r=oRange(RP,s);if(!r||r[1]-r[0]<3){pB=null;continue}const o0=r[0]+.5,o1=r[1]-.5,n=Math.max(2,Math.round((o1-o0)/2.4));let pt=null,pb=null;const Bs=[];
   for(let k=0;k<=n;k++){const o=o0+(o1-o0)*k/n,y=roofY(s,o)-.25,t=[s,y,o],b=[s,y-dep(s,o,r),o];Bs.push(b);if(pt){tr(pt,t,.09);tr(pb,b,.08);tr(k%2?pt:pb,k%2?b:t,.05)}tr(t,b,.045);pt=t;pb=b}
   if(pB)for(let k=0;k<Bs.length;k++){const q=pB[Math.min(pB.length-1,Math.round(k*(pB.length-1)/Math.max(1,Bs.length-1)))];if(k%2)tr(q,Bs[Math.max(0,k-1)],.05);tr(q,Bs[k],.055)}pB=Bs}
  for(let o=-24;o<=28;o+=3.2){let prev=null;for(let s=0;s<244;s+=SL){const r=oRange(RP,s);if(!r||o<r[0]+.4||o>r[1]-.4){prev=null;continue}const p=[s,roofY(s,o)-.2,o];if(prev)tr(prev,p,.05);prev=p}}
  for(let s=6.5,k=0;s<SKE-SL;s+=SL,k++){const m=SKM(s),m2=SKM(s+SL),w=SKH(s),w2=SKH(s+SL),y=(q,o)=>roofY(q,o)+.03,a=[s,y(s,m-w),m-w],b=[s,y(s,m+w),m+w],c=[s+SL,y(s+SL,m2-w2),m2-w2],d=[s+SL,y(s+SL,m2+w2),m2+w2];tr(a,b,.045);tr(a,c,.06);tr(b,d,.06);if(k%2)tr(a,d,.04);else tr(b,c,.04)}
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?8:5,1,true),MSteel,T,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // --- second roof on the 建國路 side (aerial footage 2026-08, 2F plan): one flat metal sheet that starts on the deck beside the slope garden and climbs towards 南京路 under the eave of the main canopy,
 // dark steel below. Estimated: its pitch and height.
 const SHT=[[98,-20.9],[128.8,.4],[141,-7],[222,-7.6],[236,-3],[231.5,-10],[208,-24.6],[150,-23.7]],shY=(s,o)=>F2+.4+Math.min(6,.125*Math.max(0,(s-98)*.56-(o+20.9)*.83));
 {const pos=[],uv=[],low=[],ST=[...new Set([...SHT.map(p=>p[0]),...Array.from({length:52},(_,i)=>98+i*2.65).filter(s=>s<236)])].sort((a,b)=>a-b),row=s=>{const r=oRange(SHT,Math.min(235.95,Math.max(98.05,s)));return r&&Array.from({length:7},(_,k)=>{const o=r[0]+(r[1]-r[0])*k/6;return[s,shY(s,o),o]})};
  for(let i=1;i<ST.length;i++){const a=row(ST[i-1]),b=row(ST[i]);if(!a||!b)continue;for(let k=0;k<6;k++)for(const p of[a[k],a[k+1],b[k+1],a[k],b[k+1],b[k]]){pos.push(...p);uv.push(p[0],p[2]);low.push(p[0],p[1]-.16,p[2])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,MRoof);
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(low,3));g2.computeVertexNormals();const dk=lit(MAT(0x868885,{roughness:.6,metalness:.1,side:THREE.DoubleSide,map:ctex(4,4,k=>{k.fillStyle='#fff';k.fillRect(0,0,4,4)})}));add(g2,dk,0,0,0,false);
  const fp=[];SHT.forEach((a,i)=>{const b=SHT[(i+1)%SHT.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],yp=shY(...p)+.06,yq=shY(...q)+.06;fp.push(p[0],yp,p[1],q[0],yq,q[1],q[0],yq-.42,q[1],p[0],yp,p[1],q[0],yq-.42,q[1],p[0],yp-.42,p[1])}});
  const g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g3.computeVertexNormals();add(g3,MAT(0xa9afb2,{roughness:.4,metalness:.4,side:THREE.DoubleSide}));
  // the small glazed triangle near the 南京路 end
  {const t=[[222,-13.4],[213,-10],[214.5,-17]],g4=new THREE.BufferGeometry();g4.setAttribute('position',new THREE.Float32BufferAttribute(t.flatMap(p=>[p[0],shY(...p)+.05,p[1]]),3));g4.computeVertexNormals();add(g4,new THREE.MeshStandardMaterial({color:0x7fb5aa,roughness:.12,metalness:.2,side:THREE.DoubleSide}),0,0,0,false)}
  // dark girders and trusses below, only where there is headroom
  const T=[],tr=(a,b,r)=>T.push(seg(a,b,r));for(let s=126;s<235;s+=6.5){const r=oRange(SHT,s);if(!r)continue;const L=r[1]-r[0],n=Math.max(2,Math.round(L/2.6));let pt=null,pb=null;for(let k=0;k<=n;k++){const o=r[0]+.3+(L-.6)*k/n,y=shY(s,o)-.3,d=Math.min(1,Math.max(0,(y-F2-2.5)*.6));const t=[s,y,o],b=[s,y-d,o];if(pt){tr(pt,t,.1);if(d>.15){tr(pb,b,.08);tr(k%2?pt:pb,k%2?b:t,.05)}}if(d>.15)tr(t,b,.05);pt=t;pb=b}}
  for(let o=-22;o<0;o+=3.4){let p=null;for(let s=106;s<234;s+=6.5){const r=oRange(SHT,s);if(!r||o<r[0]+.3||o>r[1]-.3){p=null;continue}const q=[s,shY(s,o)-.28,o];if(p)tr(p,q,.07);p=q}}
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?7:5,1,true),dk,T,(M,[p,q,sc])=>M.compose(p,q,sc),false)}
 // --- gardens on the deck (2F plan): L1 = across the hall end beside the second roof, L2 = slope garden along the walkway to the station, L3 = round the opening over the bus platforms
 const GARD={L1:[[153,-21.6],[141,-6],[131.5,9.3],[124.6,6.2],[128.5,.9],[137.8,-11.3],[148,-21.6]],L2:[[124.6,6.2],[118.6,-1.3],[103,-6.9],[99.6,-9.4],[97.6,-14.6],[75,-15.4],[75,-20.5],[98.2,-20.7],[128.5,.9]],L3:[[215.6,9.6],[189.9,11.1],[176,-.7],[162.2,-6],[176,-9.4],[195.1,-13.7],[211.8,-10.3],[225.5,-4.7]]};
 const HOLE=[77,92.5,-13.9,-9.9];// escalators down to the block between 新民街 and 八德街 (2F plan)
 // --- columns: round white steel Y-columns from the deck to the canopy, round grey concrete columns below the deck; none in a road
 const COLS=[];{const br=[],trunk=[],cc=[];for(let s=6.5;s<240;s+=FOLD){const r=oRange(PL,s);if(!r)continue;const w=r[1]-r[0],ea=oRange(RP,s),os=s>155&&s<220?[2.05,-9.45]:s>145&&s<155?[-14.5,14]:s>62&&s<130?[ea[0]+2.1,r[1]-1.5]:w>26?[r[0]+w*.27,r[0]+w*.73]:[(r[0]+r[1])/2];
  for(let o of os){if(s>HOLE[0]-1&&s<HOLE[1]+4&&o>HOLE[2]-.8&&o<HOLE[3]+.8)o=HOLE[2]-1.6;const[x,z]=toW(s,o);if(roadD(x,z)<1.4||(s>9&&s<31&&Math.abs(o+1)<4))continue;COLS.push([x,z]);const low=o<ea[0]&&oRange(SHT,s)&&o>oRange(SHT,s)[0],yt=low?shY(s,o)-F2:99;trunk.push([s,o,Math.min(3.1,yt-.3)]);col(x-.5,x+.5,z-.5,z+.5,0,F2+4);if(yt<4.6)continue;
   for(const d of[-1,1])for(const e of[-1,1]){const q=s+d*(low?2.6:4.2),r2=(low?oRange(SHT,q):oRange(RP,q))||r,o2=Math.max(r2[0]+.6,Math.min(r2[1]-.6,o+e*2.6));br.push(seg([s,F2+3,o],[q,(low?shY:roofY)(q,o2)-.5,o2],.15))}}}
  inst(new THREE.CylinderGeometry(.42,.42,F2,hiQ?20:10),MPost,trunk,(M,[s,o])=>M.makeTranslation(s,F2/2,o));
  inst(new THREE.CylinderGeometry(.26,.32,3.1,hiQ?20:10),MSteel,trunk,(M,[s,o,h])=>M.makeScale(1,h/3.1,1).setPosition(s,F2+h/2,o));
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?12:6),MSteel,br,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // edge columns under the slab, every ~9 m along the outline (skipped in roads)
 {const pc=[];for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const n=Math.max(1,Math.round(L/9));for(let k=0;k<n;k++){const t=k/n,s=a[0]+(b[0]-a[0])*t,o=a[1]+(b[1]-a[1])*t,[x,z]=toW(s,o);if(roadD(x,z)<1)continue;pc.push([s,o]);COLS.push([x,z]);col(x-.4,x+.4,z-.4,z+.4,0,F2)}}
  inst(new THREE.CylinderGeometry(.38,.38,F2-1.2,hiQ?18:9),MPost,pc,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o))}
 TRCOLS=COLS;
 // --- 2F slab: paving on top, dark exposed ceiling with beams and downlights below, thick dark-grey edge band, steel bar railing
 // openings in the deck: the old stair, the escalator pair in front of the E platform's core, the two H platform stairs ([s0, s1, o0, o1, end that gets a cross rail]); lift shafts; the big garden void and two oval skylights.
 // Everything on the ground floor under them is built in zones/east/transfer_hall.js.
 const RUN=F2/Math.tan(Math.PI/6),ESCE=[195,195+RUN,13,15.7],STH=[[192,206,-21.4,-18.8,1],[158,172,-21.4,-18.8,-1]],SHAFT=[[189.4,-20.1],[174.6,-20.1],[190.6,17.6]],VOID=[[213,1.3],[193.4,1.3],[176.5,-9],[195,-13.2],[211.5,-9.7]],OVAL=[[184,.3,2.4,1.7],[202,6.2,2,1.3]],OV2=[[128.5,5.4,1.1,.95],[133.3,2.9,1.45,1.15]],XW=182;
 const HOLES=[HOLE,[ESCE[0]+RUN-9,ESCE[1]-.05,ESCE[2]-.1,ESCE[3]+.1,ESCE[0]+RUN-9],[197,205.95,-21.5,-18.7,197],[158.05,167,-21.5,-18.7,167]];
 const ovalP=(q,k=1,n=24)=>Array.from({length:n},(_,i)=>[q[0]+Math.cos(i/n*6.2832)*q[2]*k,q[1]+Math.sin(i/n*6.2832)*q[3]*k]);
 // buses face 南京路 with their doors on the platform side
 const ry=Math.atan2(U[0],U[1]),BAYS=[[165,10.3,'ubus'],[193,10.3,'ubus'],[167,-1.15,'coach'],[199,-1.15,'coach'],[173,-12.65,'coach'],[207,-12.65,'coach']].map(([s,o,k])=>{const[x,z]=toW(s,o);return[x,z,ry,k]});
 {const sh=new THREE.Shape(PL.map(p=>new THREE.Vector2(p[0],-p[1]))),h=new THREE.Path();h.moveTo(HOLE[0],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[2]);sh.holes.push(h);HOLES.slice(1).forEach(([a,b,c,d])=>{const q=new THREE.Path();q.moveTo(a,-c);q.lineTo(b,-c);q.lineTo(b,-d);q.lineTo(a,-d);q.lineTo(a,-c);sh.holes.push(q)});
  for(const[a,o]of SHAFT){const q=new THREE.Path();[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]].forEach(([i,j],k)=>q[k?'lineTo':'moveTo'](a+i,-o-j));sh.holes.push(q)}for(const p of[VOID,...OVAL.map(q=>ovalP(q)),...OV2.map(q=>ovalP(q))]){const q=new THREE.Path();p.forEach((v,k)=>q[k?'lineTo':'moveTo'](v[0],-v[1]));sh.holes.push(q)}
  lit(MCeil);
  const ex=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});ex.rotateX(-Math.PI/2);ex.translate(0,F2-1.1,0);add(ex,[MDeck,MFasc]);
  const ce=new THREE.ShapeGeometry(sh);ce.rotateX(-Math.PI/2);ce.translate(0,F2-1.12,0);add(ce,MCeil,0,0,0,false);
  // railing: steel bars (alpha texture) + handrail, colliders; open where the skybridge lands at the north tip
  const bars=ctex(256,64,k=>{k.clearRect(0,0,256,64);k.fillStyle='#d8dbdb';for(let x=0;x<256;x+=16)k.fillRect(x,0,3,64);k.fillRect(0,0,256,5);k.fillRect(0,58,256,6)});bars.wrapS=THREE.RepeatWrapping;
  const MBar=new THREE.MeshStandardMaterial({map:bars,alphaTest:.5,side:THREE.DoubleSide,metalness:.6,roughness:.4}),hr=[];
  for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3||Math.max(a[0],b[0])<3)continue;
   const g=new THREE.PlaneGeometry(L,1.15);const uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*L/1.3);const m=add(g,MBar,(a[0]+b[0])/2,F2+.58,(a[1]+b[1])/2,false);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   hr.push(seg([a[0],F2+1.15,a[1]],[b[0],F2+1.15,b[1]],.035));const[wa,wb]=[toW(...a),toW(...b)];ocol({cx:wa[0],cz:wa[1],ax:(wb[0]-wa[0])/L,az:(wb[1]-wa[1])/L},0,L,-.25,.25,F2,F2+1.2)}
  inst(new THREE.CylinderGeometry(1,1,1,8),MFrame,hr,(M,[p,q,sc])=>M.compose(p,q,sc),false);
  // stair from the ground to the deck (away from the roads) with railings around its opening
  for(const[o0,o1]of[[HOLE[2]-.1,HOLE[2]],[HOLE[3],HOLE[3]+.1]]){ocol(FR,HOLE[0],HOLE[1],o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(HOLE[1]-HOLE[0],1.15),MBar,(HOLE[0]+HOLE[1])/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(HOLE[1]-HOLE[0])/1.3)}
  ocol(FR,HOLE[0]-.1,HOLE[0],HOLE[2],HOLE[3],F2,F2+1.2);
  HOLES.slice(1).forEach(([a,b,c,d,cap])=>{for(const[o0,o1]of[[c-.1,c],[d,d+.1]]){ocol(FR,a,b,o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(b-a,1.15),MBar,(a+b)/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(b-a)/1.3)}ocol(FR,cap-.1,cap+.1,c,d,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(d-c,1.15),MBar,cap,F2+.58,(c+d)/2,false);m.rotation.y=Math.PI/2});
  walkStair(FR,HOLE[0],HOLE[1],HOLE[2],HOLE[3],0,F2)}
 // shops, gardens and the ground round the building: zones/east/transfer_deck.js
 BAKECTL={set(on){HGI.value=on?.3:.62}};window.__BAKE=true;
 TRF2={on:(x,z)=>{if(x>SKYB[0]+SDX&&x<SKYB[1]+SDX&&z>SKYZ+SDZ-3&&z<SKYZ+SDZ+.6)return true;const[s,o]=toL([x,z]);return inL(s,o)&&!HOLES.some(H=>s>H[0]&&s<H[1]&&o>H[2]&&o<H[3])&&!inPoly(s,o,VOID)},y:F2,bays:BAYS,hole:HOLE.map(v=>+v.toFixed(1)),toW,hall:(x,z)=>toL([x,z])[0]>MAIN0+3,h:{O,U,V,FR,PL,F2,MAIN0,oRange,roadL,toW,toL,HOLES,ESCE,RUN,STH,SHAFT,VOID,OVAL,OV2,XW,ovalP,HGI,COLS,GARD,SHT,shY,HOLE}}}

