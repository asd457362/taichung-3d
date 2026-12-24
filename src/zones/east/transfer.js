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
  MFasc=MAT(0x50565c,{roughness:.5,metalness:.4,side:THREE.DoubleSide}),MCeil=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:.2,side:THREE.DoubleSide,map:(()=>{const t=ctex(128,64,k=>{for(let i=0;i<4;i++){const g=k.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,'#2b2c2c');g.addColorStop(.18,'#676764');g.addColorStop(.62,'#7b7b77');g.addColorStop(.8,'#343535');g.addColorStop(1,'#2b2c2c');k.fillStyle=g;k.fillRect(i*32,0,32,64)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.9,.9);return t})()}),MBeam=MAT(0x3a3e43,{roughness:.6,metalness:.3}),
  MGlass=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,metalness:.1,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),MFrame=MAT(0x8d959b,{roughness:.4,metalness:.6}),MPanel=MAT(0xc9cdcf,{roughness:.45,metalness:.4}),
  MDeck=pbrT('tc_pave',1/2.4,{side:THREE.DoubleSide,color:0xf4efe6,emissive:0x5e5a53,envMapIntensity:.5}),MSky=new THREE.MeshStandardMaterial({color:0xeaf2f5,roughness:.2,metalness:0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});MDeck.emissiveMap=MDeck.map;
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
 const COLS=[];{const br=[],trunk=[],cc=[];for(let s=6.5;s<240;s+=FOLD){const r=oRange(PL,s);if(!r)continue;const w=r[1]-r[0],os=s>155&&s<220?[2.05,-9.45]:s>145&&s<155?[-18,14]:w>26?[r[0]+w*.27,r[0]+w*.73]:[(r[0]+r[1])/2];
  for(const o of os){const[x,z]=toW(s,o);if(roadD(x,z)<1.4||(s>9&&s<31&&Math.abs(o+1)<4))continue;COLS.push([x,z]);trunk.push([s,o]);col(x-.5,x+.5,z-.5,z+.5,0,F2+4);
   for(const d of[-1,1])for(const e of[-1,1]){const q=s+d*4.2,r2=oRange(RP,q)||r,o2=Math.max(r2[0]+.6,Math.min(r2[1]-.6,o+e*2.6));br.push(seg([s,F2+3,o],[q,roofY(q,o2)-.5,o2],.15))}}}
  inst(new THREE.CylinderGeometry(.42,.42,F2,hiQ?20:10),MPost,trunk,(M,[s,o])=>M.makeTranslation(s,F2/2,o));
  inst(new THREE.CylinderGeometry(.26,.32,3.1,hiQ?20:10),MSteel,trunk,(M,[s,o])=>M.makeTranslation(s,F2+1.55,o));
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?12:6),MSteel,br,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // edge columns under the slab, every ~9 m along the outline (skipped in roads)
 {const pc=[];for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const n=Math.max(1,Math.round(L/9));for(let k=0;k<n;k++){const t=k/n,s=a[0]+(b[0]-a[0])*t,o=a[1]+(b[1]-a[1])*t,[x,z]=toW(s,o);if(roadD(x,z)<1)continue;pc.push([s,o]);COLS.push([x,z]);col(x-.4,x+.4,z-.4,z+.4,0,F2)}}
  inst(new THREE.CylinderGeometry(.38,.38,F2-1.2,hiQ?18:9),MPost,pc,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o))}
 TRCOLS=COLS;
 // --- 2F slab: paving on top, dark exposed ceiling with beams and downlights below, thick dark-grey edge band, steel bar railing
 const HOLE=(()=>{for(let s=40;s<110;s+=2){const r=oRange(PL,s);if(!r)continue;for(let o=r[0]+3;o<r[1]-7;o+=1){let ok=true;for(let ss=s;ss<=s+16&&ok;ss+=2)for(let oo=o;oo<=o+4&&ok;oo+=1){if(!inL(ss,oo)||roadL(ss,oo)<1.5)ok=false}if(ok)return[s,s+16,o,o+4]}}return[44,60,-2,2]})();
 // openings in the deck: the old stair, the escalator pair in front of the E platform's core, the two H platform stairs ([s0, s1, o0, o1, end that gets a cross rail]); lift shafts; the big garden void and two oval skylights.
 // Everything on the ground floor under them is built in zones/east/transfer_hall.js.
 const RUN=F2/Math.tan(Math.PI/6),ESCE=[195,195+RUN,13,15.7],STH=[[192,206,-21.4,-18.8,1],[158,172,-21.4,-18.8,-1]],SHAFT=[[189.4,-20.1],[174.6,-20.1],[190.6,17.6]],VOID=[[213,0],[197,7.5],[178,5],[171,-5],[184,-12.5],[206,-12]],OVAL=[[163,-2,2.8,1.9],[190,9,2,1.15]],XW=182;
 const HOLES=[HOLE,[ESCE[0]+RUN-9,ESCE[1]-.05,ESCE[2]-.1,ESCE[3]+.1,ESCE[0]+RUN-9],[197,205.95,-21.5,-18.7,197],[158.05,167,-21.5,-18.7,167]];
 const ovalP=(q,k=1,n=24)=>Array.from({length:n},(_,i)=>[q[0]+Math.cos(i/n*6.2832)*q[2]*k,q[1]+Math.sin(i/n*6.2832)*q[3]*k]);
 // buses face 南京路 with their doors on the platform side
 const ry=Math.atan2(U[0],U[1]),BAYS=[[165,10.3,'ubus'],[193,10.3,'ubus'],[167,-1.15,'coach'],[199,-1.15,'coach'],[173,-12.65,'coach'],[207,-12.65,'coach']].map(([s,o,k])=>{const[x,z]=toW(s,o);return[x,z,ry,k]});
 {const sh=new THREE.Shape(PL.map(p=>new THREE.Vector2(p[0],-p[1]))),h=new THREE.Path();h.moveTo(HOLE[0],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[2]);sh.holes.push(h);HOLES.slice(1).forEach(([a,b,c,d])=>{const q=new THREE.Path();q.moveTo(a,-c);q.lineTo(b,-c);q.lineTo(b,-d);q.lineTo(a,-d);q.lineTo(a,-c);sh.holes.push(q)});
  for(const[a,o]of SHAFT){const q=new THREE.Path();[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]].forEach(([i,j],k)=>q[k?'lineTo':'moveTo'](a+i,-o-j));sh.holes.push(q)}for(const p of[VOID,...OVAL.map(q=>ovalP(q))]){const q=new THREE.Path();p.forEach((v,k)=>q[k?'lineTo':'moveTo'](v[0],-v[1]));sh.holes.push(q)}
  lit(MCeil);
  const ex=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});ex.rotateX(-Math.PI/2);ex.translate(0,F2-1.1,0);add(ex,[MDeck,MFasc]);
  const ce=new THREE.ShapeGeometry(sh);ce.rotateX(-Math.PI/2);ce.translate(0,F2-1.12,0);add(ce,MCeil,0,0,0,false);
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
   if(cs>190){/* toilets and lifts: concrete core over the one on the ground floor */add(new THREE.BoxGeometry(s1-s0,3.9,o1-o0),MConc,cs,F2+1.95,co);ocol(FR,s0,s1,o0,o1,F2,F2+3.9);const[x,z]=toW(cs-5,o0-.05);textPlane('廁所 Restroom',3,.5,'#23282c','#ffffff',x,F2+2.7,z,Math.atan2(-V[0],-V[1]));return}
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
 BAKECTL={set(on){HGI.value=on?.3:.62}};window.__BAKE=true;
 TRF2={on:(x,z)=>{if(x>SKYB[0]+SDX&&x<SKYB[1]+SDX&&z>SKYZ+SDZ-3&&z<SKYZ+SDZ+.6)return true;const[s,o]=toL([x,z]);return inL(s,o)&&!HOLES.some(H=>s>H[0]&&s<H[1]&&o>H[2]&&o<H[3])&&!inPoly(s,o,VOID)},y:F2,bays:BAYS,hole:HOLE.map(v=>+v.toFixed(1)),toW,hall:(x,z)=>toL([x,z])[0]>MAIN0+3,h:{O,U,V,FR,PL,F2,MAIN0,oRange,roadL,toW,toL,HOLES,ESCE,RUN,STH,SHAFT,VOID,OVAL,XW,ovalP,HGI,COLS}}}

