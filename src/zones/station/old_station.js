// ---------- old station 台中驛 (1917): benchmark rebuild with real depth ----------
// Every opening is cut through an extruded brick wall (0.45 m), windows sit 25 cm back with frames and mullions,
// stone belts, arch surrounds, keystones, cornices and the pavilion gable stand proud of the brick.
// Proportions measured off the orthographic elevations in refs/old_station_front.jpg (36.55 px = 1 m).
// u = metres from the left end of the front elevation (0..58), y = metres above the plaza.
// PBR: Poly Haven CC0 (public/tex/ph, see public/sky/SOURCES.md).
{const OX=-.15,OZ=-.2,W=58,ZF=-8,ZB=8,ZP=8.8,hi=QN!=='low';
 const TL=new THREE.TextureLoader();
 const tx=(n,srgb,rep)=>new Promise(res=>TL.load('tex/ph/'+n+'.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,()=>res(null)));
 const pbr=async(id,tile,o={})=>{const r=1/tile,[c,n,ro]=await Promise.all([tx(id+'_c',true,r),QN==='high'?tx(id+'_n',false,r):null,QN==='high'?tx(id+'_r',false,r):null]);
  return hi?new THREE.MeshStandardMaterial({map:c,normalMap:n,roughnessMap:ro,roughness:1,metalness:0,...o}):new THREE.MeshLambertMaterial({map:c,color:o.color||0xffffff})};
 const std=(color,roughness,metalness=0,o={})=>hi?new THREE.MeshStandardMaterial({color,roughness,metalness,...o}):new THREE.MeshLambertMaterial({color,...o});
 const [mBrick,mStone,mSlate]=await Promise.all([pbr('red_brick',1.4,{color:new THREE.Color(1.25,1.08,1.0)}),pbr('white_plaster_02',1.2,{color:new THREE.Color(1.75,1.66,1.48)}),pbr('roof_slates_02',2.2,{color:0x6c7684,side:THREE.DoubleSide})]);
 if(hi){mBrick.normalScale.set(1.2,1.2);mSlate.normalScale.set(1.4,1.4)}
 const clockTex=ctex(256,256,(k)=>{k.fillStyle='#f4f1e8';k.beginPath();k.arc(128,128,124,0,7);k.fill();k.strokeStyle='#222';k.lineWidth=6;k.stroke();k.fillStyle='#222';k.font='bold 30px serif';k.textAlign='center';k.textBaseline='middle';
  for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;k.fillText(String(i),128+Math.sin(a)*96,128-Math.cos(a)*96)}k.lineCap='round';k.lineWidth=8;k.beginPath();k.moveTo(128,128);k.lineTo(128+Math.sin(5.2)*55,128-Math.cos(5.2)*55);k.stroke();k.lineWidth=5;k.beginPath();k.moveTo(128,128);k.lineTo(128+Math.sin(1.6)*85,128-Math.cos(1.6)*85);k.stroke()});
 const M={brick:mBrick,stone:mStone,slate:mSlate,copper:std(0x6e9a86,.55,.35),frame:std(0x37403b,.45,.2),glass:std(0x161d22,.06,0,{envMapIntensity:1.6}),wood:std(0x3b2619,.7),cream:std(0xe8e0c9,.5,.1),
  dark:std(0x0f1112,.9),clock:hi?new THREE.MeshStandardMaterial({map:clockTex,roughness:.4}):new THREE.MeshLambertMaterial({map:clockTex}),under:std(0xcfc7b4,.8,0,{side:THREE.DoubleSide})};
 TXTM.push(M.glass);
 const GS={};const put=(k,g)=>(GS[k]||(GS[k]=[])).push(g);
 // frames: local (u, y, d) with d outward from the wall face -> world
 const frame=(yaw,ox,oz)=>new THREE.Matrix4().makeTranslation(ox+OX,0,oz+OZ).multiply(new THREE.Matrix4().makeRotationY(yaw));
 const FR=frame(Math.PI,29,ZF),BK=frame(0,-29,ZB),FRP=frame(Math.PI,29,-ZP),BKP=frame(0,-29,ZP),SL=frame(Math.PI/2,29,ZB),SR=frame(-Math.PI/2,-29,ZF);
 // box with metric UVs on every face; d0..d1 = distance in front of the wall face
 function bx(k,F,u0,u1,y0,y1,d0,d1){const g=new THREE.BoxGeometry(u1-u0,y1-y0,d1-d0),uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<uv.count;i++){const x=p.getX(i)+(u0+u1)/2,y=p.getY(i)+(y0+y1)/2,z=p.getZ(i)+(d0+d1)/2,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));uv.setXY(i,ax>.5?z:x,ay>.5?z:y)}
  g.translate((u0+u1)/2,(y0+y1)/2,(d0+d1)/2);g.applyMatrix4(F);put(k,g)}
 // opening outline (counter-clockwise points) for rect / segmental-arch heads
 const arcR=h=>{const w=(h.u1-h.u0)/2,R=(w*w+h.rise*h.rise)/(2*h.rise);return{w,R,cu:(h.u0+h.u1)/2,cy:h.y1-R,a0:Math.asin(w/R)}};
 const archY=(h,u)=>{if(!h.rise)return h.y1;const{R,cu,cy}=arcR(h);return cy+Math.sqrt(Math.max(0,R*R-(u-cu)*(u-cu)))};
 function hole(h){const{u0,u1,y0,y1,rise=0}=h;if(!rise)return[[u0,y0],[u1,y0],[u1,y1],[u0,y1]];const{R,cu,cy,a0}=arcR(h),Q=[[u0,y0],[u1,y0]];
  for(let i=0;i<=14;i++){const a=a0-2*a0*i/14;Q.push([cu+Math.sin(a)*R,cy+Math.cos(a)*R])}return Q}
 function wall(F,u0,u1,y0,y1,holes,T=.45){const s=new THREE.Shape([[u0,y0],[u1,y0],[u1,y1],[u0,y1]].map(p=>new THREE.Vector2(...p)));
  holes.forEach(h=>s.holes.push(new THREE.Path(hole(h).slice().reverse().map(p=>new THREE.Vector2(...p)))));
  const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false,curveSegments:1});g.translate(0,0,-T);g.applyMatrix4(F);put('brick',g)}
 // a window: glass 25 cm back, outer frame, mullions/transoms, stone sill
 function win(F,h,cols,rows,o={}){const{u0,u1,y0,y1,rise=0}=h,d=-.25,fw=.07;
  const gl=new THREE.ShapeGeometry(new THREE.Shape(hole(h).map(p=>new THREE.Vector2(...p))));gl.translate(0,0,d);gl.applyMatrix4(F);put(o.door?'wood':'glass',gl);
  const top=y1-rise;bx('frame',F,u0,u0+fw,y0,top,d,d+.06);bx('frame',F,u1-fw,u1,y0,top,d,d+.06);bx('frame',F,u0,u1,y0,y0+fw,d,d+.06);
  for(let i=1;i<cols;i++){const u=u0+(u1-u0)*i/cols;bx('frame',F,u-.025,u+.025,y0,archY(h,u)-.01,d,d+.05)}
  const ys=rise?y1-rise:y1;for(let j=1;j<=rows;j++){const y=y0+(ys-y0)*j/(rows+(rise?0:1));if(y<ys-.02)bx('frame',F,u0,u1,y-.025,y+.025,d,d+.05)}
  if(!rise)bx('frame',F,u0,u1,y1-fw,y1,d,d+.06);
  if(!o.door)bx('stone',F,u0-.12,u1+.12,y0-.14,y0,-.05,.09)}
 // stone voussoir ring round a segmental head + keystone
 function archRing(F,h,t=.3,proj=.06){const{y1}=h,{R,cu,cy}=arcR(h),a0=arcR(h).a0+.04,P=[];
  for(let i=0;i<=16;i++){const a=-a0+2*a0*i/16;P.push(new THREE.Vector2(cu+Math.sin(a)*(R+t),cy+Math.cos(a)*(R+t)))}
  for(let i=16;i>=0;i--){const a=-a0+2*a0*i/16;P.push(new THREE.Vector2(cu+Math.sin(a)*R,cy+Math.cos(a)*R))}
  const g=new THREE.ExtrudeGeometry(new THREE.Shape(P),{depth:proj+.02,bevelEnabled:false});g.translate(0,0,-.02);g.applyMatrix4(F);put('stone',g);
  bx('stone',F,cu-.17,cu+.17,y1-.08,y1+t+.1,0,proj+.05)}
 const band=(F,u0,u1,y0,y1,p=.07)=>bx('stone',F,u0,u1,y0,y1,-.02,p);
 function cornice(F,u0,u1,y,s=1){band(F,u0,u1,y,y+.16*s,.1*s);band(F,u0-.05,u1+.05,y+.16*s,y+.3*s,.2*s);band(F,u0-.1,u1+.1,y+.3*s,y+.42*s,.32*s);
  for(let u=u0+.25;u<u1-.2;u+=.42)bx('stone',F,u,u+.12,y+.05,y+.15,.1,.18)}// dentils
 // ---- one long facade (front or back) ----
 function facade(F,FP,gable){
  // wings + middle blocks, mirrored about u=29
  for(const m of[0,1]){const U=(a,b)=>m?[W-b,W-a]:[a,b];
   const wg=[[1.6,4.15],[6.4,9]].map(r=>U(...r)),md=[[11.1,12.9],[14.9,16.6],[18.6,20.4]].map(r=>U(...r));
   const [w0,w1]=U(0,9.96),[m0,m1]=U(9.96,21.29);
   const wl=wg.map(([a,b])=>({u0:a,u1:b,y0:1.1,y1:3.3})),wu=wg.map(([a,b])=>({u0:a,u1:b,y0:3.95,y1:4.95,rise:.38})),ml=md.map(([a,b])=>({u0:a,u1:b,y0:1.1,y1:3.3})),mu=md.map(([a,b])=>({u0:a,u1:b,y0:4.6,y1:6.2,rise:.45}));
   wall(F,w0,w1,0,6.1,[...wl,...wu]);wall(F,m0,m1,0,8.05,[...ml,...mu]);
   wl.forEach(h=>win(F,h,4,3));ml.forEach(h=>win(F,h,4,3));wu.forEach(h=>{win(F,h,4,1);archRing(F,h)});mu.forEach(h=>{win(F,h,4,2);archRing(F,h,.34)});
   // plinth, sill course, belts
   band(F,Math.min(w0,m0),Math.max(w1,m1),0,.35,.08);band(F,Math.min(w0,m0),Math.max(w1,m1),.95,1.1,.06);
   band(F,w0,w1,5.5,5.68);cornice(F,w0,w1,6.1);bx('stone',F,w0-.15,w1+.15,6.52,6.73,-.02,.45);
   for(const u of[2.8,5.2,7.7].map(v=>m?W-v:v))bx('stone',F,u-.22,u+.22,5.3,6.1,0,.12);
   band(F,m0,m1,6.75,6.95);bx('stone',F,m0,m1,7.25,7.45,-.02,.05);cornice(F,m0,m1,7.6,.95);bx('stone',F,m0,m1,8.0,8.62,-.02,.12);
   for(const u of[9.98,13.8,17.5,21.15].map(v=>m?W-v:v)){bx('stone',F,u-.32,u+.32,6.95,8.95,-.02,.22);bx('stone',F,u-.4,u+.4,8.85,9.0,-.02,.3)}
   // quoins at the wing end and where wing meets middle
   for(const u of[m?W:0,m?W-9.96:9.96])for(let y=.4;y<6.1;y+=.56)bx('stone',F,u-.25,u+.25,y,y+.28,-.01,.04)}
  // ---- central pavilion, 0.8 m proud ----
  const P0=21.29,P1=36.71,nl=[{u0:22.6,u1:23.4,y0:1.2,y1:3.3},{u0:W-23.4,u1:W-22.6,y0:1.2,y1:3.3}],nu=[{u0:22.6,u1:23.4,y0:5.9,y1:10.3},{u0:W-23.4,u1:W-22.6,y0:5.9,y1:10.3}],
   big={u0:25.6,u1:32.4,y0:5.98,y1:10.85,rise:.85},door={u0:25.6,u1:32.4,y0:0,y1:3.3};
  wall(FP,P0,P1,0,11.0,[...nl,...nu,big,door]);
  nl.forEach(h=>win(FP,h,2,3));nu.forEach(h=>win(FP,h,2,7));win(FP,big,12,6);archRing(FP,big,.45,.1);
  // the doorway stands open: transom lights over two slim posts; the folded leaves are in old_station_inside.js
  bx('wood',FP,25.6,32.4,2.3,2.42,-.3,-.12);for(const u of[25.6,27.8,30.12,32.32])bx('wood',FP,u,u+.08,u<25.7||u>32?0:2.42,3.3,-.3,-.12);for(let u=26.7;u<32.4;u+=1.13)bx('glass',FP,Math.max(25.68,u-.5),Math.min(32.32,u+.5),2.48,3.24,-.24,-.23);bx('wood',FP,25.6,32.4,3.24,3.3,-.3,-.12);
  for(const u of[27.5,29.9])bx('stone',FP,u,u+.55,5.98,10.6,-.3,.1);// stone mullion-pilasters
  band(FP,24.7,33.3,4.95,5.95,.1);for(const u of[25.7,28.15,30.6])bx('stone',FP,u,u+1.8,5.1,5.8,.1,.14);// carved panel band
  for(let y=4.4;y<10.6;y+=1.0)for(const[a,b]of[[P0,25.3],[32.7,P1]])band(FP,a,b,y,y+.26,.04);
  for(const[a,b]of[[P0,25.6],[32.4,P1]]){band(FP,a,b,0,.35,.08);band(FP,a,b,.95,1.1,.06)}band(FP,P0,P1,3.55,3.8,.05);
  for(const[a,b]of[[P0,22.45],[23.55,24.7],[W-24.7,W-23.55],[W-22.45,P1]]){bx('stone',FP,a-.08,b+.08,10.0,11.0,-.02,.25);bx('stone',FP,a-.15,b+.15,9.75,10.0,-.02,.2)}
  cornice(FP,P0,P1,11.0,1.1);
  // corner returns of the pavilion's 0.8 m projection
  if(gable!==undefined)for(const u of[P0,P1-.2])bx('brick',FP,u,u+.2,0,11.4,-.8,0);
  // tympanum: brick triangle under the pavilion's gable roof
  {const t=new THREE.Shape([new THREE.Vector2(P0-.3,11.38),new THREE.Vector2(P1+.3,11.38),new THREE.Vector2(29,14.42)]);const g=new THREE.ExtrudeGeometry(t,{depth:.45,bevelEnabled:false});g.translate(0,0,-.5);g.applyMatrix4(FP);put('brick',g);
   for(const sgn of[-1,1]){const L=Math.hypot(7.7+.3,3.04),g2=new THREE.BoxGeometry(L+.4,.28,.5);g2.rotateZ(sgn*Math.atan2(3.04,8));g2.translate(29-sgn*4,12.95,.0);g2.applyMatrix4(FP);put('stone',g2)}}
  // gable: stone frame rising to the oculus, scroll shoulders, finials
  {const sh=new THREE.Shape();sh.moveTo(24.6,11.45);sh.lineTo(33.4,11.45);sh.lineTo(33.4,11.95);sh.quadraticCurveTo(31.6,12.3,30.2,13.0);sh.lineTo(29.6,13.55);sh.lineTo(28.4,13.55);sh.lineTo(27.8,13.0);sh.quadraticCurveTo(26.4,12.3,24.6,11.95);sh.closePath();
   const ho=new THREE.Path();ho.absarc(29,12.35,.5,0,Math.PI*2,true);sh.holes.push(ho);
   const g=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false,curveSegments:16});g.translate(0,0,-.4);g.applyMatrix4(FP);put('stone',g);
   const ring=new THREE.TorusGeometry(.68,.16,8,24);ring.translate(29,12.35,.12);ring.applyMatrix4(FP);put('stone',ring);
   const oc=new THREE.CircleGeometry(.5,20);oc.translate(29,12.35,-.2);oc.applyMatrix4(FP);put('dark',oc);
   for(const u of[24.9,33.1,28.2,29.8]){bx('stone',FP,u-.22,u+.22,11.45,12.15+(Math.abs(u-29)<1?1.5:0),-.1,.25)}
   // scroll volutes and garland swags flanking the oculus
   for(const sg of[-1,1]){for(const[r,cu,cy,a0,a1]of[[.42,29+sg*1.45,12.0,0,Math.PI*1.5],[.26,29+sg*2.3,11.85,0,Math.PI*1.6]]){const t=new THREE.TorusGeometry(r,.09,6,18,a1);t.rotateZ(sg>0?Math.PI*.25:Math.PI*.75);t.translate(cu,cy,.12);t.applyMatrix4(FP);put('stone',t)}
    for(let i=0;i<7;i++){const k=i/6,s2=new THREE.SphereGeometry(.13-.04*Math.abs(k-.5),8,6);s2.translate(29+sg*(.75+k*2.6),11.75+Math.sin(k*Math.PI)*.35-.2,.16);s2.applyMatrix4(FP);put('stone',s2)}}
   for(const u of[25.6,32.4]){const s=new THREE.SphereGeometry(.2,10,8);s.translate(u,11.75,.0);s.applyMatrix4(FP);put('stone',s)}}}
 facade(FR,FRP,true);facade(BK,BKP,true);
 // ---- wing end walls (16 m deep): two storeys of three bays ----
 for(const F of[SL,SR]){const bays=[[3.1,4.9],[7.1,8.9],[11.1,12.9]],lo=bays.map(([a,b])=>({u0:a,u1:b,y0:1.1,y1:3.3})),up=bays.map(([a,b])=>({u0:a,u1:b,y0:4.0,y1:5.15,rise:.4}));
  wall(F,0,16,0,6.1,[...lo,...up]);lo.forEach(h=>win(F,h,4,3));up.forEach(h=>{win(F,h,4,1);archRing(F,h)});
  band(F,0,16,0,.35,.08);band(F,0,16,.95,1.1,.06);band(F,0,16,3.6,3.78);band(F,0,16,5.5,5.68);cornice(F,0,16,6.1);bx('stone',F,-.15,16.15,6.52,6.73,-.02,.45)}
 // inner side walls where the wings step up to the middle block and where the middle meets the pavilion
 for(const s of[1,-1]){const x=s*(29-9.96),x2=s*(29-21.29);
  const g=new THREE.BoxGeometry(.295,8.65-6.1,16);g.translate(x+s*.078+OX,6.1+(8.65-6.1)/2,OZ);put('brick',g);
  const g2=new THREE.BoxGeometry(.4,11.4-8.65,16);g2.translate(x2+s*.025+OX,8.65+(11.4-8.65)/2,OZ);put('brick',g2)}
 // ---- roofs (slate) ----
 function hipR(x0,x1,z0,z1,y0,y1,i0,i1){// i = 0: that end is cut off square and left open
  const zc=(z0+z1)/2,a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],d=[x0,y0,z1],r0=[x0+i0,y1,zc],r1=[x1-i1,y1,zc];
  const tri=(P)=>{const g=new THREE.BufferGeometry(),pos=[],uv=[];const n=new THREE.Vector3().crossVectors(new THREE.Vector3(...P[1]).sub(new THREE.Vector3(...P[0])),new THREE.Vector3(...P[2]).sub(new THREE.Vector3(...P[0]))).normalize();
   const t=new THREE.Vector3(n.z,0,-n.x).normalize(),bt=new THREE.Vector3().crossVectors(n,t);P.forEach(p=>{pos.push(p[0]+OX,p[1],p[2]+OZ);const v=new THREE.Vector3(...p);uv.push(v.dot(t),v.dot(bt))});
   g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();put('slate',g)};
  const quadR=(A,B,C2,D)=>{tri([A,B,C2]);tri([A,C2,D])};
  quadR(b,a,r0,r1);quadR(d,c,r1,r0);if(i0)tri([a,d,r0]);if(i1)tri([c,b,r1]);
  // copper ridge and hip rolls
  const roll=(p,q)=>{const v=new THREE.Vector3(...q).sub(new THREE.Vector3(...p)),L=v.length(),g=new THREE.CylinderGeometry(.07,.07,L,6);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate(p[0]+OX,p[1]+.04,p[2]+OZ);put('copper',g)};
  roll(r0,r1);if(i0){roll(a,r0);roll(d,r0)}if(i1){roll(b,r1);roll(c,r1)}}
 const ov=.45;
 hipR(29-9.96,29+ov,ZF-ov,ZB+ov,6.73,8.48,.2,3.3);hipR(-29-ov,-29+9.96,ZF-ov,ZB+ov,6.73,8.48,3.3,.2);
 // the middle roof stops at the hall's side walls below 11 m, so it does not cut through the hall
 {const PX=7.71,zs=(8+ov)*(1-(11.02-8.62)/(13.5-8.62));hipR(-29+9.96,-PX,ZF-ov,ZB+ov,8.62,13.5,5.2,0);hipR(PX,29-9.96,ZF-ov,ZB+ov,8.62,13.5,0,5.2);hipR(-PX,PX,-zs,zs,11.02,13.5,0,0)}
 // pavilion: gable roof running front-back up to 14.4
 {const y0=11.4,y1=14.4,x0=29-36.71-.3,x1=29-21.29+.3,z0=-ZP-.4,z1=ZP+.4;for(const[a,b]of[[x1,0],[x0,0]]){const g=new THREE.BufferGeometry(),P=[[a,y0,z0],[a,y0,z1],[b,y1,z1],[b,y1,z0]];
   const pos=[],uv=[];P.forEach(p=>{pos.push(p[0]+OX,p[1],p[2]+OZ);uv.push(p[2],Math.hypot(p[0]-a,p[1]-y0))});g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(a>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();put('slate',g)}}
 // ---- clock tower on the pavilion ridge: square stone-trimmed body, clock faces front and back, arched openings on the sides, concave copper spire ----
 {const y0=13.6,cx=OX,cz=OZ,add=(k,g,x=0,y=0,z=0)=>{g.translate(cx+x,y,cz+z);put(k,g)};
  add('stone',new THREE.BoxGeometry(2.5,.35,2.5),0,y0+.17);add('brick',new THREE.BoxGeometry(2.0,3.1,2.0),0,y0+1.9);
  for(const sx of[-1,1])for(const sz of[-1,1]){add('stone',new THREE.BoxGeometry(.38,3.1,.38),sx*1.0,y0+1.9,sz*1.0);for(let y=y0+.7;y<y0+3.3;y+=.7)add('stone',new THREE.BoxGeometry(.46,.16,.46),sx*1.0,y,sz*1.0)}
  for(let i=0;i<4;i++){const a=i*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),fc=i%2===0;
   if(fc){const g=new THREE.CircleGeometry(.55,32);g.rotateY(a);g.translate(nx*1.02,0,nz*1.02);add('clock',g,0,y0+2.35);const r=new THREE.TorusGeometry(.6,.07,6,24);r.rotateY(a);r.translate(nx*1.03,0,nz*1.03);add('stone',r,0,y0+2.35);
    const o=new THREE.PlaneGeometry(.5,.9);o.rotateY(a);o.translate(nx*1.005,0,nz*1.005);add('dark',o,0,y0+1.05)}
   else{const sh=new THREE.Shape();sh.moveTo(-.32,0);sh.lineTo(.32,0);sh.lineTo(.32,1.3);sh.absarc(0,1.3,.32,0,Math.PI,false);sh.closePath();const g=new THREE.ShapeGeometry(sh,8);g.rotateY(a);g.translate(nx*1.005,0,nz*1.005);add('dark',g,0,y0+1.0);
    for(let k=0;k<6;k++){const l=new THREE.BoxGeometry(.66,.04,.08);l.rotateY(a);l.translate(nx*1.02,0,nz*1.02);add('frame',l,0,y0+1.2+k*.2)}}}
  add('stone',new THREE.BoxGeometry(2.6,.22,2.6),0,y0+3.55);add('stone',new THREE.BoxGeometry(2.85,.16,2.85),0,y0+3.74);add('copper',new THREE.BoxGeometry(3.0,.08,3.0),0,y0+3.86);
  const prof=[];for(let i=0;i<=14;i++){const t=i/14;prof.push(new THREE.Vector2(1.62*Math.pow(1-t,2.2)+.08,t*2.3))}const sp=new THREE.LatheGeometry(prof,4);sp.rotateY(Math.PI/4);add('copper',sp,0,y0+3.9);
  add('copper',new THREE.SphereGeometry(.16,10,8),0,y0+6.25);add('copper',new THREE.CylinderGeometry(.025,.06,1.3,6),0,y0+6.95)}
 // ---- verandas: copper canopy on slender cream columns with fretted brackets, front and back ----
 const COLS=[.77,4.92,10.56,16.2,21.86,24.2,33.8,36.09,41.72,47.39,52.9,57.2];
 for(const F of[FR,BK]){const ya=4.45,yb=3.68,D=4.25,u0=-.6,u1=W+.6;
  const bays=[[u0,21.29,0],[21.29,36.71,.8],[36.71,u1,0]],yd=d=>ya-(ya-yb)*d/D;// behind the pavilion's front the canopy starts 0.8 m further out
  for(const[a,b,d]of bays){const roofG=new THREE.BufferGeometry(),P=[[a,yd(d),d],[b,yd(d),d],[b,yb,D],[a,yb,D]];roofG.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));roofG.setAttribute('uv',new THREE.Float32BufferAttribute([a,d,b,d,b,D,a,D],2));roofG.setIndex([0,2,1,0,3,2]);roofG.computeVertexNormals();roofG.applyMatrix4(F);put('copper',roofG);
   const und=roofG.clone();und.translate(0,-.1,0);und.index.array.reverse();und.computeVertexNormals();put('under',und);bx('cream',F,a,b,yb-.38,yb-.3,Math.max(.2,d),D-.04)}
  {const L=Math.hypot(D,ya-yb),sl=Math.atan2(ya-yb,D);for(let u=u0+.5;u<u1;u+=.9){const d=u>21.29&&u<36.71?.8:0,g=new THREE.BoxGeometry(.04,.05,L*(1-d/D));g.rotateX(sl);g.translate(u,(yd(d)+yb)/2+.03,(D+d)/2);g.applyMatrix4(F);put('copper',g)}}// standing seams
  bx('copper',F,u0,u1,yb-.3,yb+.02,D-.06,D);
  for(const u of COLS){const pr=[[.16,0],[.16,.35],[.11,.42],[.075,.55],[.065,3.0],[.11,3.08],[.09,3.12]].map(p=>new THREE.Vector2(...p)),g=new THREE.LatheGeometry(pr,10);g.translate(u,0,D-.3);g.applyMatrix4(F);put('cream',g);
   for(const s of[-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*.9,0);sh.quadraticCurveTo(s*.25,-.15,0,-.7);sh.closePath();const h2=new THREE.Path();h2.absarc(s*.35,-.18,.1,0,Math.PI*2,true);sh.holes.push(h2);
    const bg=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false,curveSegments:6});bg.translate(u,yb-.38,D-.32);bg.applyMatrix4(F);put('cream',bg)}
   const m=new THREE.Vector3(u,0,D-.3).applyMatrix4(F);col(m.x-.2,m.x+.2,m.z-.2,m.z+.2,0,4)}}
 // build: one mesh per material
 for(const k in GS){const geos=GS[k].map(g=>{const gg=g.index?g.toNonIndexed():g;['normal','uv'].forEach(a=>{if(!gg.attributes[a])gg.computeVertexNormals()});for(const a of Object.keys(gg.attributes))if(!['position','normal','uv'].includes(a))gg.deleteAttribute(a);if(!gg.attributes.uv)gg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count*2),2));return gg});
  const m=new THREE.Mesh(mergeGeometries(geos),M[k]);m.castShadow=!['glass','under','dark','clock'].includes(k);m.receiveShadow=true;S.add(m)}
 // walls: colliders are in old_station_inside.js, with the doorways left open
 box(-29.8+OX,29.8+OX,0,.16,-12.6+OZ,-8+OZ,C(0xbdb6a8),'plain');box(-29.8+OX,29.8+OX,0,.16,8+OZ,12.6+OZ,C(0xbdb6a8),'plain')}
