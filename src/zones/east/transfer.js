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
 const MRoof=pbrT('tc_roof',1/4,{color:0xffffff,metalness:.35,side:THREE.DoubleSide}),MSteel=MAT(0xf1f3f4,{roughness:.35,metalness:.2}),MConc=pbrT('tc_conc',1/2.4),
  MFasc=MAT(0x50565c,{roughness:.5,metalness:.4,side:THREE.DoubleSide}),MCeil=MAT(0x2c2f33,{roughness:.8,side:THREE.DoubleSide}),MBeam=MAT(0x3a3e43,{roughness:.6,metalness:.3}),
  MGlass=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,metalness:.1,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),MFrame=MAT(0x8d959b,{roughness:.4,metalness:.6}),MPanel=MAT(0xc9cdcf,{roughness:.45,metalness:.4}),
  MDeck=pbrT('tc_pave',1/2.4,{side:THREE.DoubleSide,color:0xf4efe6,emissive:0x5e5a53,envMapIntensity:.5}),MSky=new THREE.MeshStandardMaterial({color:0xeaf2f5,roughness:.2,metalness:0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});MDeck.emissiveMap=MDeck.map;
 const G=new THREE.Group();G.position.set(O[0],0,O[1]);G.rotation.y=Math.atan2(-U[1],U[0]);S.add(G);// local x = s, local z = o
 const add=(geo,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;G.add(o);return o};
 const inst=(geo,m,list,fn,sh=true)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,m,list.length),M4=new THREE.Matrix4();list.forEach((v,i)=>{fn(M4,v);im.setMatrixAt(i,M4)});im.castShadow=sh;im.receiveShadow=true;G.add(im);return im};
 const seg=(a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),L=D.length();return[A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(r,L,r)]};
 // --- canopy over the deck (aerial footage 2026-08, photos 2026-11/12): one continuous white standing-seam roof from the station to the far end,
 // low where it slips under the station roof and rising toward the centre, a glazed strip along the middle of the skybridge, shallow folds over
 // the main building. Lofted across the outline (the tip runs 5.5 m on, in under the station roof): o = lo … skylight … hi.
 const RP=offL(1.6).map(p=>p[0]<3?[p[0]-5.5,p[1]]:p),FOLD=13,SL=2.6,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},tri=s=>{const t=((s/FOLD)%2+2)%2;return t<1?t:2-t};
 const roofM=(()=>{const T=[];for(let s=0;s<=250;s++){const r=oRange(RP,s);T.push(r?(r[0]+r[1])/2:T[s-1]||0)}const M=T.map((_,i)=>{let a=0,n=0;for(let k=-14;k<=14;k++){const v=T[i+k];if(v!==undefined){a+=v;n++}}return a/n});return s=>{const i=Math.max(0,Math.min(249,Math.floor(s))),t=Math.max(0,Math.min(1,s-i));return M[i]*(1-t)+M[i+1]*t}})();// smoothed middle line
 const roofY=(s,o)=>{const d=Math.abs(o-roofM(s));return F2+4.7+3.4*ss(16,112,s)-1.6*ss(150,240,s)+1.4*tri(s)*ss(112,142,s)+.5*ss(0,1,1-d/12)*(1-ss(112,142,s))};
 const SKW=1.5,SKE=128;// half width of the glazed strip, and where it ends
 {const pos=[],uv=[],spos=[],smin=Math.min(...RP.map(p=>p[0])),smax=Math.max(...RP.map(p=>p[0])),ST=[smin+.02];for(let s=Math.ceil(smin/SL)*SL;s<smax-.05;s+=SL)if(s>smin+.1)ST.push(s);RP.forEach(p=>{if(!ST.some(s=>Math.abs(s-p[0])<.05))ST.push(p[0])});ST.sort((x,y)=>x-y);
  const row=s=>{const r=oRange(RP,s);if(!r||r[1]-r[0]<.4)return null;const m=Math.max(r[0]+.1,Math.min(r[1]-.1,roofM(s))),w=Math.min(SKW,(r[1]-r[0])/2-.15),a=Math.max(r[0]+.02,m-w),b=Math.min(r[1]-.02,m+w),O=[];for(let k=0;k<=4;k++)O.push(r[0]+(a-r[0])*k/4);for(let k=0;k<=4;k++)O.push(b+(r[1]-b)*k/4);return O.map(o=>[s,roofY(s,o),o])};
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
  for(let s=6.5,k=0;s<SKE-SL;s+=SL,k++){const m=roofM(s),m2=roofM(s+SL),y=(q,o)=>roofY(q,o)+.03,a=[s,y(s,m-SKW),m-SKW],b=[s,y(s,m+SKW),m+SKW],c=[s+SL,y(s+SL,m2-SKW),m2-SKW],d=[s+SL,y(s+SL,m2+SKW),m2+SKW];tr(a,b,.045);tr(a,c,.06);tr(b,d,.06);if(k%2)tr(a,d,.04);else tr(b,c,.04)}
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?8:5,1,true),MSteel,T,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // --- columns: round white steel Y-columns from the deck to the canopy, round grey concrete columns below the deck; none in a road
 const COLS=[];{const br=[],trunk=[],cc=[];for(let s=6.5;s<240;s+=FOLD){const r=oRange(PL,s);if(!r)continue;const w=r[1]-r[0],os=s>150&&s<175?[]:s>MAIN0+10&&s<212?[4.5,-7]:w>26?[r[0]+w*.27,r[0]+w*.73]:[(r[0]+r[1])/2];
  for(const o of os){const[x,z]=toW(s,o);if(roadD(x,z)<1.4||(s>9&&s<31&&Math.abs(o+1)<4))continue;COLS.push([x,z]);trunk.push([s,o]);col(x-.5,x+.5,z-.5,z+.5,0,F2+4);
   for(const d of[-1,1])for(const e of[-1,1]){const q=s+d*4.2,r2=oRange(RP,q)||r,o2=Math.max(r2[0]+.6,Math.min(r2[1]-.6,o+e*2.6));br.push(seg([s,F2+3,o],[q,roofY(q,o2)-.5,o2],.15))}}}
  inst(new THREE.CylinderGeometry(.42,.42,F2-1.2,hiQ?20:10),MConc,trunk,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o));
  inst(new THREE.CylinderGeometry(.26,.32,3.1,hiQ?20:10),MSteel,trunk,(M,[s,o])=>M.makeTranslation(s,F2+1.55,o));
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?12:6),MSteel,br,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // edge columns under the slab, every ~9 m along the outline (skipped in roads)
 {const pc=[];for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const n=Math.max(1,Math.round(L/9));for(let k=0;k<n;k++){const t=k/n,s=a[0]+(b[0]-a[0])*t,o=a[1]+(b[1]-a[1])*t,[x,z]=toW(s,o);if(roadD(x,z)<1)continue;pc.push([s,o]);COLS.push([x,z]);col(x-.4,x+.4,z-.4,z+.4,0,F2)}}
  inst(new THREE.CylinderGeometry(.38,.38,F2-1.2,hiQ?18:9),MConc,pc,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o))}
 TRCOLS=COLS;
 // --- 2F slab: paving on top, dark exposed ceiling with beams and downlights below, thick dark-grey edge band, steel bar railing
 const HOLE=(()=>{for(let s=40;s<110;s+=2){const r=oRange(PL,s);if(!r)continue;for(let o=r[0]+3;o<r[1]-7;o+=1){let ok=true;for(let ss=s;ss<=s+16&&ok;ss+=2)for(let oo=o;oo<=o+4&&ok;oo+=1){if(!inL(ss,oo)||roadL(ss,oo)<1.5)ok=false}if(ok)return[s,s+16,o,o+4]}}return[44,60,-2,2]})();
 const HOLES=[HOLE],hrE=[];let BAYS=null;
 // --- 1F bus hall, laid out after the station's own platform map (月台路線一覽表) and photos:
 // across the hall from 大智北路 (o+) to 建國路 (o-): service strip (ticket counters, waiting hall, departure board, parking ramps at both ends),
 // E platform along it, then lanes and the F and G island platforms (each with an escalator pair up to 2F), H kerb on the 建國路 side.
 // The lanes follow OSM's covered busways (o ≈ 10, -1, -12.5); buses enter from 建國路 across the 八德街 end (s ≈ 142).
 {const sh=new THREE.Shape();const pts=[];for(let s=MAIN0;s<=242;s+=2){const r=oRange(PL,s);if(r)pts.push([s,r[0]+.4,r[1]-.4])}
  const ring=[...pts.map(p=>[p[0],p[1]]),...pts.reverse().map(p=>[p[0],p[2]])];sh.setFromPoints(ring.map(p=>new THREE.Vector2(p[0],-p[1])));const ag=new THREE.ShapeGeometry(sh);ag.rotateX(-Math.PI/2);
  const at=ctex(256,256,k=>{k.fillStyle='#46484a';k.fillRect(0,0,256,256);for(let i=0;i<2500;i++){const v=55+Math.random()*30|0;k.fillStyle=`rgb(${v},${v},${v+2})`;k.fillRect(Math.random()*256,Math.random()*256,2,2)}});at.wrapS=at.wrapT=THREE.RepeatWrapping;at.repeat.set(.25,.25);
  const auv=ag.attributes.uv,ap=ag.attributes.position;for(let i=0;i<auv.count;i++)auv.setXY(i,ap.getX(i),ap.getZ(i));add(ag,new THREE.MeshStandardMaterial({map:at,emissiveMap:at,emissive:0x3a3a3a,roughness:.75,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}),0,.07,0,false);
  const MKerb=MAT(0xb9bab6,{roughness:.85,emissive:0x2c2c2a}),MTop=pbrT('tc_pave',1/2.4,{color:0xe8e6e0,emissive:0x4a4844}),MYel=new THREE.MeshBasicMaterial({color:0xe2b21a}),MWhite=new THREE.MeshBasicMaterial({color:0xf2f2ee});
  MTop.emissiveMap=MTop.map;
  const slab=(s0,s1,o0,o1,h=.2)=>{add(new THREE.BoxGeometry(s1-s0,h,o1-o0),[MKerb,MKerb,MTop,MKerb,MKerb,MKerb],(s0+s1)/2,h/2,(o0+o1)/2,false);for(const o of[o0+.15,o1-.15])add(new THREE.BoxGeometry(s1-s0,.01,.12),MYel,(s0+s1)/2,h+.006,o,false)};
  const line=(s0,s1,o,w=.15)=>add(new THREE.BoxGeometry(s1-s0,.01,w),MWhite,(s0+s1)/2,.08,o,false);
  // platforms
  const PF={E:[146,214,13,15.6],F:[150,210,2.5,6.5],G:[150,210,-9,-5],H:[150,214,-22,-16]};
  slab(146,214,13,15.6);slab(...PF.F);slab(...PF.G);slab(150,214,-22.3,-16);
  for(const o of[9.8,-1,-12.5]){line(150,210,o+3.3,.12);line(150,210,o-3.3,.12)}for(let s=152;s<210;s+=14)for(const o of[9.8,-1,-12.5])line(s,s+.25,o,6.4);// lane edges + stop lines
  // escalator pairs on F and G (rising toward 南京路), plus one at the 八德街 end of the service strip; each needs an opening in the deck
  const ESC=[[156,4.5],[156,-7],[138.5,19.5,-1]],RUN=F2/Math.tan(Math.PI/6),EW=2.7;
  ESC.forEach(([s0,o,dir=1])=>{const s1=s0+RUN,H2=F2,ang=Math.atan2(H2,RUN),len=Math.hypot(RUN,H2);// dir -1: rises toward 八德街 (top at s0)
   const eg=new THREE.Group();eg.position.set(dir>0?s0:s1,0,o);eg.scale.x=dir;G.add(eg);const ad=(geo,m,x,y,z,sh=false)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=sh;q.receiveShadow=true;eg.add(q);return q};
   const steps=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});steps.wrapS=THREE.RepeatWrapping;steps.repeat.set(len/2,1);
   const SM=new THREE.MeshStandardMaterial({map:steps,roughness:.5,metalness:.5,side:THREE.DoubleSide});for(const d of[-.68,.68]){const tr=ad(new THREE.BoxGeometry(len,.06,1.05),SM,RUN/2,H2/2+.25,d);tr.rotation.z=ang}
   const enc=new THREE.Shape([new THREE.Vector2(-1.2,-.05),new THREE.Vector2(1.6,-.05),new THREE.Vector2(RUN+1.2,H2-1.15),new THREE.Vector2(RUN+1.2,H2-.4),new THREE.Vector2(RUN,H2-.4),new THREE.Vector2(0,.12),new THREE.Vector2(-1.2,.12)]);
   const EM=MAT(0x6f747a,{roughness:.5,metalness:.5,side:THREE.DoubleSide});
   for(const d of[-EW/2,EW/2]){ad(new THREE.ExtrudeGeometry(enc,{depth:.12,bevelEnabled:false}),EM,0,0,d-.06,true);
    ad(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.8,.25),new THREE.Vector2(0,.25),new THREE.Vector2(RUN,H2+.25),new THREE.Vector2(RUN+.6,H2+.25),new THREE.Vector2(RUN+.6,H2+1.05),new THREE.Vector2(RUN,H2+1.05),new THREE.Vector2(0,1.05),new THREE.Vector2(-.8,1.05)])),MGlass,0,0,d*.97);
    const a2=dir>0?s0:s1,b2=dir>0?s1:s0;hrE.push(seg([a2,1.08,o+d*.97],[b2,H2+1.08,o+d*.97],.045))}
   ad(new THREE.BoxGeometry(len*.98,.8,.04),MGlass,RUN/2,H2/2+.65,0).rotation.z=ang;hrE.push(seg([dir>0?s0:s1,1.08,o],[dir>0?s1:s0,H2+1.08,o],.045));
   walkStair(FR,s0,s1,o-EW/2,o+EW/2,dir>0?.2:F2,dir>0?F2:.2);ocol(FR,s0-1.3,s1+1.3,o-EW/2-.15,o-EW/2,0,F2+1.2);ocol(FR,s0-1.3,s1+1.3,o+EW/2,o+EW/2+.15,0,F2+1.2);
   HOLES.push(dir>0?[s0+RUN-9,s1-.05,o-EW/2-.1,o+EW/2+.1,s0+RUN-9]:[s0+.05,s1-RUN+9,o-EW/2-.1,o+EW/2+.1,s1-RUN+9]);
   if(o<15){const es=dir>0?s0-4.2:s1+4.2;add(new THREE.BoxGeometry(2.2,F2+2.6,2.2),MGlass,es,(F2+2.6)/2,o,false);add(new THREE.BoxGeometry(2.3,.3,2.3),MAT(0x8d959b,{metalness:.6}),es,F2+2.7,o);const[x,z]=toW(es,o);col(x-1.2,x+1.2,z-1.2,z+1.2,0,F2+2.8)}});
  // island furniture: seat rows, route totems, hanging platform signs, fire hydrant boxes
  const seats=[];for(const k of['F','G'])for(let s=PF[k][0]+RUN+12;s<PF[k][1]-4;s+=7)seats.push([s,(PF[k][2]+PF[k][3])/2]);for(let s=189;s<211;s+=5)for(const o of[18.5,21])seats.push([s,o]);
  inst(new THREE.BoxGeometry(4.2,.45,.55),MAT(0x2f4d7a,{roughness:.6}),seats,(M,[s,o])=>M.makeTranslation(s,.65,o));inst(new THREE.BoxGeometry(4.2,.5,.08),MAT(0x2f4d7a,{roughness:.6}),seats,(M,[s,o])=>M.makeTranslation(s,1.05,o+.25));
  const tot=[];for(const k of['E','F','G','H']){const p=PF[k];for(let s=p[0]+(k==='F'||k==='G'?RUN+8:6);s<p[1]-3;s+=16)tot.push([s,k==='E'?p[2]+.6:k==='H'?p[3]-.6:(p[2]+p[3])/2+1.3])}
  inst(new THREE.BoxGeometry(.9,2.2,.25),MAT(0x6f757b,{metalness:.5,roughness:.4}),tot,(M,[s,o])=>M.makeTranslation(s,1.3,o));inst(new THREE.PlaneGeometry(.7,1.8),MAT(0xf7f7f5,{emissive:0x2a2a2a}),tot,(M,[s,o])=>M.makeTranslation(s+.46,1.3,o).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2)),false);
  for(const k of['E','F','G','H']){const p=PF[k],c=(p[2]+p[3])/2,sTop=k==='F'||k==='G'?p[0]+RUN+4:p[0]+4;for(const s of[sTop,(p[0]+p[1])/2+12]){const[x,z]=toW(s,c);textPlane(k+'  月台 Platform',3.2,.75,'#1d2b38','#ffffff',x,F2-2.3,z,Math.atan2(U[0],U[1])+Math.PI);textPlane(k+'  月台 Platform',3.2,.75,'#1d2b38','#ffffff',x,F2-2.3,z,Math.atan2(U[0],U[1]))}}
  // service strip (o 15.6 → edge): grey ribbed metal wall, ticket counters, waiting hall, departure board
  const rib=ctex(128,64,k=>{k.fillStyle='#a9adb0';k.fillRect(0,0,128,64);for(let x=0;x<128;x+=8){k.fillStyle='#c4c8cb';k.fillRect(x,0,4,64);k.fillStyle='#8f9397';k.fillRect(x+4,0,1,64)}});rib.wrapS=rib.wrapT=THREE.RepeatWrapping;
  const MRib=new THREE.MeshStandardMaterial({map:rib,roughness:.45,metalness:.5,side:THREE.DoubleSide}),WALLO=16.2,CH=F2-1.15;
  const wall=(s0,s1,y0,y1)=>{const g=new THREE.PlaneGeometry(s1-s0,y1-y0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(s1-s0)/1.2,uv.getY(i)*(y1-y0)/2);const m=add(g,MRib,(s0+s1)/2,(y0+y1)/2,WALLO,false);m.rotation.y=Math.PI;ocol(FR,s0,s1,WALLO,WALLO+.3,0,y1>3?y1:0)};
  {const a=[146,oRange(PL,146)[1]-.3],b=[214,oRange(PL,214)[1]-.3],L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new THREE.PlaneGeometry(L,CH),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/1.2,uv.getY(i)*CH/2);const m=add(g,MRib,(a[0]+b[0])/2,CH/2,(a[1]+b[1])/2,false);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);const[wa,wb]=[toW(...a),toW(...b)];ocol({cx:wa[0],cz:wa[1],ax:(wb[0]-wa[0])/L,az:(wb[1]-wa[1])/L},0,L,-.2,.2,0,CH);
   add(new THREE.BoxGeometry(26,.12,8),pbrT('tc_pave',1/2.4,{color:0xf1efe9}),199,.13,20.2,false)}// outer wall on 大智北路 + waiting-hall floor
  wall(148,160,0,CH);wall(160,186,4.2,CH);wall(186,212,4.6,CH);wall(212,214,0,CH);
  // ticket counters (white frames, wood-slat aprons, company boards) s 160-186
  const CO=[['國光客運','#1c3f94'],['台中客運','#c2185b'],['統聯客運','#1b8a3a'],['南投客運','#0d5c8c']],wood=ctex(64,64,k=>{k.fillStyle='#8a7562';k.fillRect(0,0,64,64);for(let x=0;x<64;x+=6){k.fillStyle='#6f5b49';k.fillRect(x,0,2,64)}});wood.wrapS=THREE.RepeatWrapping;wood.repeat.set(4,1);
  CO.forEach(([n,c],i)=>{const s0=160+i*6.5,s1=s0+6.1,sc=(s0+s1)/2;add(new THREE.BoxGeometry(s1-s0,4.2,.35),MAT(0xf6f6f4,{roughness:.4}),sc,2.1,WALLO-.18,false);
   add(new THREE.BoxGeometry(s1-s0-.6,1.05,.05),new THREE.MeshStandardMaterial({map:wood,roughness:.7}),sc,.55,WALLO-.38,false);
   for(let w=0;w<3;w++){const wx=s0+.5+w*1.75;add(new THREE.BoxGeometry(1.5,1.1,.04),MAT(0xfaf3dc,{emissive:0x5a5440}),wx+.75,1.75,WALLO-.37,false);add(new THREE.BoxGeometry(1.6,.05,.4),MAT(0xeeeeec),wx+.75,1.12,WALLO-.55,false)}
   const[x,z]=toW(sc,WALLO-.4);textPlane(n,4.6,.75,'#f6f6f4',c,x,3.4,z,Math.atan2(-V[0],-V[1]))});
  for(const s of[158.5,186.5])add(new THREE.BoxGeometry(.7,1.6,.6),MAT(0xf2f2f2),s,.8,WALLO-.6,false);// ticket machines
  // waiting hall (glass, air-conditioned) s 186-212
  add(new THREE.PlaneGeometry(26,4.6),MGlass,199,2.3,WALLO-.05,false).rotation.y=Math.PI;for(let s=186;s<=212;s+=1.6)add(new THREE.BoxGeometry(.07,4.6,.07),MFrame,s,2.3,WALLO-.05,false);ocol(FR,186,197.5,WALLO-.1,WALLO,0,4.6);ocol(FR,200.5,212,WALLO-.1,WALLO,0,4.6);
  {const[x,z]=toW(199,WALLO-.1);textPlane('候車大廳 Waiting Hall',5,.55,'#1f2a33','#ffffff',x,5.1,z,Math.atan2(-V[0],-V[1]))}
  // departure board on the wall near the escalator
  {const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');k.fillStyle='#0c1630';k.fillRect(0,0,512,256);k.font='bold 20px sans-serif';k.fillStyle='#ffd54f';k.fillText('時刻 Time   路線 Route   目的地 To   月台',14,30);
   const rows=[['14:10','1619','臺北','E'],['14:15','1827','臺北','F'],['14:20','6670','日月潭','G'],['14:25','1620','臺北','E'],['14:30','1871','臺北','F'],['14:40','6871','埔里','G'],['14:45','1621','高雄','E']];rows.forEach((r,i)=>{k.fillStyle=i%2?'#e0e6f0':'#9fd3ff';k.fillText(r[0]+'      '+r[1]+'        '+r[2]+'           '+r[3],14,64+i*28)});
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});add(new THREE.PlaneGeometry(4.2,2.1),m,153,4.6,WALLO-.06,false).rotation.y=Math.PI}
  // parking ramps down to B1-B3 at both ends of the strip (P sign, barrier, dark portal)
  for(const[s0,s1,lab]of[[138,147,'停車場入口 P'],[213,221,'停車場出入口 P']]){const r=oRange(PL,(s0+s1)/2);if(!r)continue;const o0=r[1]-8.2,o1=r[1]-1.2,sc=(s0+s1)/2,oc=(o0+o1)/2;
   for(const o of[o0,o1])add(new THREE.BoxGeometry(s1-s0,1.1,.3),MConc,sc,.55,o);add(new THREE.BoxGeometry(s1-s0,2.6,o1-o0),MAT(0x0b0c0e,{roughness:1}),sc,-1.25,oc,false);
   const port=add(new THREE.PlaneGeometry(o1-o0-.4,2.6),MAT(0x07080a,{roughness:1}),s0+.02,1.3,oc,false);port.rotation.y=-Math.PI/2;
   add(new THREE.BoxGeometry(.25,.25,o1-o0-1),MAT(0xffd400),s0-.6,1.05,oc,false);add(new THREE.BoxGeometry(.5,1.1,.5),MAT(0xd0d3d6,{metalness:.5}),s0-.6,.55,o0+.4,false);
   const[x,z]=toW(s0-.1,oc);textPlane(lab,4.2,.9,'#0b4f9c','#ffffff',x,3.2,z,Math.atan2(U[0],U[1])+Math.PI);for(const o of[o0,o1]){const[a,b]=toW(sc,o);col(a-1,a+1,b-1,b+1,0,1.1)}}
  // tactile warning strips along every platform edge, kerb noses
  {const tt=ctex(128,32,k=>{k.fillStyle='#d9a91a';k.fillRect(0,0,128,32);for(let x=4;x<128;x+=8)for(let y=4;y<32;y+=8){k.fillStyle='#f0c43a';k.beginPath();k.arc(x,y,2.6,0,6.3);k.fill();k.fillStyle='#a27c10';k.fillRect(x-1,y+2,3,1)}});tt.wrapS=THREE.RepeatWrapping;const TM=new THREE.MeshStandardMaterial({map:tt,roughness:.6});
   const strip=(s0,s1,o,h=.2)=>{const g=new THREE.BoxGeometry(s1-s0,.012,.4);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*(s1-s0)/1.6);add(g,TM,(s0+s1)/2,h+.007,o,false);add(new THREE.BoxGeometry(s1-s0,.06,.08),MAT(0x6d7175),(s0+s1)/2,h-.03,o+(o>0?-.38:.38)*0,false)};
   strip(146,214,13.55);strip(150,156,2.95);strip(150,210,6.05);strip(150,156,-5.45);strip(150,210,-8.55);strip(150,214,-16.45);
   strip(156+RUN+.5,210,2.95);strip(156+RUN+.5,210,-5.45)}
  // exposed services under the slab, as in the photos: secondary joists, red sprinkler mains, round grey ducts, cable trays, ringed downlights
  {const jo=[],pipes=[],ducts=[],trays=[];for(let s=MAIN0+1;s<216;s+=1.5){const r=oRange(PL,s);if(r)jo.push([s,(r[0]+r[1])/2,r[1]-r[0]-.5])}
   inst(new THREE.BoxGeometry(.12,.28,1),MBeam,jo,(M,[s,o,w])=>M.compose(new THREE.Vector3(s,F2-1.25,o),new THREE.Quaternion(),new THREE.Vector3(1,1,w)),false);
   for(const o of[-18,-9,0,9,18])pipes.push(o);for(const o of[-3.5,12])ducts.push(o);for(const o of[-14,6])trays.push(o);const L=216-MAIN0;
   pipes.forEach(o=>add(new THREE.CylinderGeometry(.06,.06,L,8).rotateZ(Math.PI/2),MAT(0xb3261e,{roughness:.5}),MAIN0+L/2,F2-1.55,o,false));
   ducts.forEach(o=>add(new THREE.CylinderGeometry(.32,.32,L,16).rotateZ(Math.PI/2),MAT(0x9ea4a8,{metalness:.6,roughness:.4}),MAIN0+L/2,F2-1.75,o,false));
   trays.forEach(o=>add(new THREE.BoxGeometry(L,.08,.5),MAT(0x7b8185,{metalness:.5,roughness:.5}),MAIN0+L/2,F2-1.5,o,false));
   const rings=[];for(let s=MAIN0+3;s<214;s+=6){const r=oRange(PL,s);if(!r)continue;for(let o=r[0]+2;o<r[1]-1.5;o+=4)rings.push([s,o])}
   const rg=new THREE.CylinderGeometry(.34,.3,.14,20,1,true);inst(rg,MAT(0xd9dcde,{metalness:.5,roughness:.3,side:THREE.DoubleSide}),rings,(M,[s,o])=>M.makeTranslation(s,F2-1.2,o),false)}
  // column bases (steel collars) and litter bins on the islands
  {const bs=COLS.map(([x,z])=>toL([x,z])).filter(([a])=>a>MAIN0);inst(new THREE.CylinderGeometry(.5,.52,.35,20),MAT(0x6f757b,{metalness:.6,roughness:.35}),bs,(M,[a,b])=>M.makeTranslation(a,.18,b),false);
   const bins=[];for(const o of[4.5,-7])for(const s of[186,204])bins.push([s,o+1.4]);inst(new THREE.CylinderGeometry(.25,.25,.9,14),MAT(0x8a9096,{metalness:.6,roughness:.3}),bins,(M,[a,b])=>M.makeTranslation(a,.65,b),false)}
  // buses waiting at the platforms (rendered with the city's bus fleet)
  const ry=Math.atan2(U[0],U[1]);BAYS=[[160,10.6],[178,10.6],[198,10.6],[170,1.2],[194,1.2],[172,-10.3],[192,-10.3],[180,-14.8]].map(([s,o])=>{const[x,z]=toW(s,o);return[x,z,ry]})}
 inst(new THREE.CylinderGeometry(1,1,1,8),MAT(0x1d1f22),hrE,(M,[p,q,sc])=>M.compose(p,q,sc),false);
 {const sh=new THREE.Shape(PL.map(p=>new THREE.Vector2(p[0],-p[1]))),h=new THREE.Path();h.moveTo(HOLE[0],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[2]);sh.holes.push(h);HOLES.slice(1).forEach(([a,b,c,d])=>{const q=new THREE.Path();q.moveTo(a,-c);q.lineTo(b,-c);q.lineTo(b,-d);q.lineTo(a,-d);q.lineTo(a,-c);sh.holes.push(q)});
  const ex=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});ex.rotateX(-Math.PI/2);ex.translate(0,F2-1.1,0);add(ex,[MDeck,MFasc]);
  const ce=new THREE.ShapeGeometry(sh);ce.rotateX(-Math.PI/2);ce.translate(0,F2-1.12,0);add(ce,MCeil,0,0,0,false);
  const bm=[],dl=[];for(let s=3;s<242;s+=6){const r=oRange(PL,s);if(!r)continue;bm.push([s,(r[0]+r[1])/2,r[1]-r[0]-.6]);for(let o=r[0]+2;o<r[1]-1.5;o+=4)if(!HOLES.some(H=>s+3>H[0]-1&&s+3<H[1]+1&&o>H[2]-1&&o<H[3]+1))dl.push([s+3,o])}
  inst(new THREE.BoxGeometry(.35,.55,1),MBeam,bm,(M,[s,o,w])=>M.compose(new THREE.Vector3(s,F2-1.38,o),new THREE.Quaternion(),new THREE.Vector3(1,1,w)),false);
  const lm=new THREE.MeshBasicMaterial({color:0xfff8ea});const dg=new THREE.CircleGeometry(.22,14);dg.rotateX(Math.PI/2);inst(dg,lm,dl,(M,[s,o])=>M.makeTranslation(s,F2-1.15,o),false);
  // railing: steel bars (alpha texture) + handrail, colliders; open where the skybridge lands at the north tip
  const bars=ctex(256,64,k=>{k.clearRect(0,0,256,64);k.fillStyle='#b9bfc3';for(let x=0;x<256;x+=16)k.fillRect(x,0,3,64);k.fillRect(0,0,256,5);k.fillRect(0,58,256,6)});bars.wrapS=THREE.RepeatWrapping;
  const MBar=new THREE.MeshStandardMaterial({map:bars,alphaTest:.5,side:THREE.DoubleSide,metalness:.6,roughness:.4}),hr=[];
  for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3||Math.max(a[0],b[0])<3)continue;
   const g=new THREE.PlaneGeometry(L,1.15);const uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*L/1.3);const m=add(g,MBar,(a[0]+b[0])/2,F2+.58,(a[1]+b[1])/2,false);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   hr.push(seg([a[0],F2+1.15,a[1]],[b[0],F2+1.15,b[1]],.035));const[wa,wb]=[toW(...a),toW(...b)];ocol({cx:wa[0],cz:wa[1],ax:(wb[0]-wa[0])/L,az:(wb[1]-wa[1])/L},0,L,-.25,.25,F2,F2+1.2)}
  inst(new THREE.CylinderGeometry(1,1,1,8),MFrame,hr,(M,[p,q,sc])=>M.compose(p,q,sc),false);
  // stair from the ground to the deck (away from the roads) with railings around its opening
  for(const[o0,o1]of[[HOLE[2]-.1,HOLE[2]],[HOLE[3],HOLE[3]+.1]]){ocol(FR,HOLE[0],HOLE[1],o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(HOLE[1]-HOLE[0],1.15),MBar,(HOLE[0]+HOLE[1])/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(HOLE[1]-HOLE[0])/1.3)}
  ocol(FR,HOLE[0]-.1,HOLE[0],HOLE[2],HOLE[3],F2,F2+1.2);
  HOLES.slice(1).forEach(([a,b,c,d,cap])=>{for(const[o0,o1]of[[c-.1,c],[d,d+.1]]){ocol(FR,a,b,o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(b-a,1.15),MBar,(a+b)/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(b-a)/1.3)}ocol(FR,cap-.1,cap+.1,c,d,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(d-c,1.15),MBar,cap,F2+.58,(c+d)/2,false);m.rotation.y=Math.PI/2});
  const n=Math.round(F2/.17),d=(HOLE[1]-HOLE[0])/n;for(let i=0;i<n;i++){const y=(i+1)/n*F2;add(new THREE.BoxGeometry(d,.3,HOLE[3]-HOLE[2]),MConc,HOLE[0]+(i+.5)*d,y-.15,(HOLE[2]+HOLE[3])/2,false)}walkStair(FR,HOLE[0],HOLE[1],HOLE[2],HOLE[3],0,F2)}
 // --- 2F shops: the OSM shop footprints on the deck become glass kiosks with white roofs and name boards
 {const SHN=[['伴手禮 SOUVENIRS','#b71c1c'],['咖啡 CAFÉ','#6d4c41'],['市集 MARKET','#ef6c00'],['便利商店','#1f8a4c']];let k=0;
  WORLD.buildings.filter(b=>b.k!=='transfer'&&b.p.every(([x,z])=>inPoly(x,z,P))&&Math.abs(pArea(b.p))<500).forEach(b=>{const lp=b.p.map(toL),cs=lp.reduce((a,p)=>a+p[0],0)/lp.length,co=lp.reduce((a,p)=>a+p[1],0)/lp.length;
   const s0=Math.min(...lp.map(p=>p[0]))+.3,s1=Math.max(...lp.map(p=>p[0]))-.3,o0=Math.min(...lp.map(p=>p[1]))+.3,o1=Math.max(...lp.map(p=>p[1]))-.3;if(s1-s0<2||o1-o0<2)return;
   const[name,c]=SHN[k++%SHN.length];add(new THREE.BoxGeometry(s1-s0,3.6,o1-o0),MGlass,cs,F2+1.8,co,false);add(new THREE.BoxGeometry(s1-s0+.5,.35,o1-o0+.5),MAT(0xf4f5f5),cs,F2+3.75,co);
   add(new THREE.BoxGeometry(s1-s0-.8,2.2,o1-o0-.8),MAT(0xf3ead8),cs,F2+1.1,co,false);ocol(FR,s0,s1,o0,o1,F2,F2+3.6);
   const face=co>0?o0-.3:o1+.3,[x,z]=toW(cs,face);textPlane(name,Math.min(s1-s0-.6,name.length*.75),.65,c,'#ffffff',x,F2+3.2,z,Math.atan2(co>0?-V[0]:V[0],co>0?-V[1]:V[1]))})}
 // --- planters and benches on the deck
 {const sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),soil=MAT(0x3e3022,{roughness:1});
  const shrubG=(()=>{const parts=[];let seed=3;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;const pal=[0x3d6b2a,0x4f7d3a,0x5d8c3e,0x2f5a24,0x6a9a46];
   for(let i=0;i<9;i++){const r=.22+rr()*.22,g=mergeVertices(new THREE.IcosahedronGeometry(r,3)),p=g.attributes.position,c=new THREE.Color(pal[i%5]),cs=[];for(let k=0;k<p.count;k++){const j=1+(rr()-.5)*.35;p.setXYZ(k,p.getX(k)*j,p.getY(k)*j*.8,p.getZ(k)*j);const t=.8+rr()*.35;cs.push(c.r*t,c.g*t,c.b*t)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.translate((rr()-.5)*1.1,.15+rr()*.25,(rr()-.5)*.6);g.computeVertexNormals();parts.push(g)}return mergeGeometries(parts)})();
  const SH=[],PB=[];for(let s=20;s<236;s+=17){const r=oRange(PL,s);if(!r||r[1]-r[0]<12)continue;for(const o of[r[0]+4,r[1]-4]){if(!inL(s,o)||(s>HOLE[0]-3&&s<HOLE[1]+3))continue;if(COLS.some(([x,z])=>{const[a,b]=toL([x,z]);return Math.abs(a-s)<4&&Math.abs(b-o)<2}))continue;PB.push([s,o]);for(let k=-2;k<=2;k++)SH.push([s+k*1.15,F2+.58,o,k]);const[x,z]=toW(s,o);col(x-1,x+1,z-1,z+1,F2,F2+.7)}}
  inst(new THREE.BoxGeometry(6,.62,1.4),MConc,PB,(M,[s,o])=>M.makeTranslation(s,F2+.31,o));inst(new THREE.BoxGeometry(5.7,.04,1.1),soil,PB,(M,[s,o])=>M.makeTranslation(s,F2+.6,o),false);
  inst(shrubG,sm,SH,(M,[x,y,z,k])=>M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,k,0)),new THREE.Vector3(1,1,1)));
  const bn=[];PB.forEach(([s,o])=>bn.push([s,o+(o>0?-1.4:1.4)]));inst(new THREE.BoxGeometry(3.6,.12,.5),MAT(0x9a7b5a,{roughness:.8}),bn,(M,[s,o])=>M.makeTranslation(s,F2+.45,o))}
 // --- the leaning white pylon sign at the 建國路 corner (vertical 臺中轉運中心)
 {const s=MAIN0+4,r=oRange(PL,s),o=r[0]-4.5,[px,pz]=toW(s,o);if(roadD(px,pz)>1){const c=document.createElement('canvas');c.width=128;c.height=1024;const k=c.getContext('2d');k.fillStyle='#eceeef';k.fillRect(0,0,128,1024);k.fillStyle='#3a3f44';k.font='bold 120px "Noto Sans TC",sans-serif';k.textAlign='center';[...'臺中轉運中心'].forEach((ch,i)=>k.fillText(ch,64,150+i*140));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const mm=new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.3});TXTM.push(mm);
  const g=new THREE.Group();g.position.set(s,0,o);g.rotation.y=Math.PI/2;G.add(g);const slab=new THREE.Group();slab.rotation.z=.12;g.add(slab);
  const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,16,.9),[MAT(0x8f979d,{metalness:.6,roughness:.35}),MAT(0x8f979d,{metalness:.6,roughness:.35}),MSteel,MSteel,mm,mm]);b.position.y=8;b.castShadow=true;slab.add(b);
  const ft=new THREE.Mesh(new THREE.BoxGeometry(3.4,.5,1.8),MConc);ft.position.y=.25;g.add(ft);col(px-1.4,px+1.4,pz-1.4,pz+1.4,0,16)}}
 window.__TRG={G,toL,toW,F2,MAIN0};
 // baked lighting (Blender/Cycles, scripts/bake_transfer.py): full diffuse shading of the 1F hall stored in one atlas; drawn over the live-lit surfaces
 // The baked mesh replaces the opaque live surfaces inside the baked box (s BK0..BK1, below the deck top): those are clipped away with
 // clipIntersection planes (polygonOffset does nothing with the logarithmic depth buffer). Daytime only; dusk/night fall back to live light.
 const BK0=136,BK1=216,BKY=F2+.05,Uo=U[0]*O[0]+U[1]*O[1];
 if(QN!=='low'&&!new URLSearchParams(location.search).has('nobake')){const TL=new THREE.TextureLoader(),tl=(n,cs)=>new Promise(r=>TL.load(n,t=>{t.flipY=false;t.colorSpace=cs;t.anisotropy=ANISO;r(t)},undefined,()=>r(null)));
  const planes=[new THREE.Plane(new THREE.Vector3(-U[0],0,-U[1]),Uo+BK0),new THREE.Plane(new THREE.Vector3(U[0],0,U[1]),-Uo-BK1),new THREE.Plane(new THREE.Vector3(0,1,0),-BKY)];
  const isLight=m=>m.isMeshBasicMaterial&&[0xfff8ea,0xfffaf0].includes(m.color.getHex()),baked=[];
  new GLTFLoader().load('bake/transfer_1f.glb',async gl=>{const[al,li]=await Promise.all([tl('bake/transfer_1f_albedo.jpg',THREE.SRGBColorSpace),tl('bake/transfer_1f_light.png',THREE.SRGBColorSpace)]);if(!al||!li)return;
   const m=new THREE.MeshBasicMaterial({map:al,lightMap:li,lightMapIntensity:2*Math.PI});gl.scene.traverse(o=>{if(o.isMesh){o.material=m;o.receiveShadow=o.castShadow=false}});gl.scene.position.y=.012;// lift 12 mm above coplanar city ground/kerb meshes that are not clipped
   THREE.Object3D.prototype.add.call(S,gl.scene);
   G.traverse(o=>{if(!o.isMesh)return;for(const mm of(Array.isArray(o.material)?o.material:[o.material]))if(!mm.transparent&&!mm.alphaTest&&!isLight(mm)&&!baked.includes(mm))baked.push(mm)});
   R.localClippingEnabled=true;BAKECTL={set(on){gl.scene.visible=on;baked.forEach(mm=>{mm.clippingPlanes=on?planes:null;mm.clipIntersection=true;mm.needsUpdate=true})}};{let d=false;try{d=TOD==='day'}catch(e){}BAKECTL.set(d)}/* GLB may load before core/game_layer.js declares TOD; setTime() re-applies it */window.__BAKE=gl.scene},undefined,()=>{})}
 TRF2={on:(x,z)=>{if(x>SKYB[0]+SDX&&x<SKYB[1]+SDX&&z>SKYZ+SDZ-3&&z<SKYZ+SDZ+.6)return true;const[s,o]=toL([x,z]);return inL(s,o)&&!HOLES.some(H=>s>H[0]&&s<H[1]&&o>H[2]&&o<H[3])},y:F2,bays:BAYS,hole:HOLE.map(v=>+v.toFixed(1)),toW,hall:(x,z)=>toL([x,z])[0]>MAIN0+3}}

