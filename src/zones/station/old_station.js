// ---------- old station 台中驛 (1917): photo-textured model built from orthographic elevations (refs/, scripts/oldstation_tex.py) ----------
// footprint = OSM outline (58 m x 16 m); 1 m = 36.55 px in the front/back elevations; front faces the plaza (-z)
{const M4=new THREE.Matrix4(),V=new THREE.Vector3(),SC=new THREE.Vector3(),Q4=new THREE.Quaternion(),XA=new THREE.Vector3(1,0,0),OX=-.15,OZ=-.2,PXM=36.55,IW=2172,IH=724,GY=716,TL=new THREE.TextureLoader();
 const tx=(n,srgb=true,rep=false)=>new Promise(res=>TL.load('tex/'+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;res(t)},undefined,()=>res(null)));
 const hi=QN!=='low',[fC,fN,bC,bN,sC,sN,tC,brC,brN,rfC,rfN,cuC]=await Promise.all([tx('os_front'),hi?tx('os_front_n',false):0,tx('os_back'),hi?tx('os_back_n',false):0,tx('os_side'),hi?tx('os_side_n',false):0,tx('os_tower'),tx('os_brick',true,true),hi?tx('os_brick_n',false,true):0,tx('os_roof',true,true),hi?tx('os_roof_n',false,true):0,tx('os_copper',true,true)]);
 const mk=(map,nm,o={})=>hi?new THREE.MeshStandardMaterial({map,normalMap:nm||null,roughness:.86,metalness:0,...o}):new THREE.MeshLambertMaterial({map,...o});
 const cut={alphaTest:.5,side:THREE.DoubleSide};
 const M={f:mk(fC,fN,cut),b:mk(bC,bN,cut),s:mk(sC,sN,cut),t:mk(tC,null),br:mk(brC,brN),rf:mk(rfC,rfN,{roughness:.82,color:new THREE.Color(1.35,1.35,1.4)}),cu:mk(cuC,null,{roughness:.6,metalness:hi?.25:0,side:THREE.DoubleSide,color:new THREE.Color(.95,1.25,1.08)}),
  un:new THREE.MeshLambertMaterial({color:0xcfc6b2,side:THREE.DoubleSide}),ir:hi?new THREE.MeshStandardMaterial({color:0xe8e0cc,roughness:.5,metalness:.3}):new THREE.MeshLambertMaterial({color:0xe8e0cc})};
 [M.f,M.b,M.s,M.t].forEach(m=>TXTM.push(m));
 const GG={},g=k=>GG[k]||(GG[k]={p:[],n:[],u:[],i:[]});
 // quad with explicit per-vertex uv; winding is fixed so the face points away from ctr
 function Q(k,V,U,ctr){V=V.map(v=>[v[0]+OX,v[1],v[2]+OZ]);const c=[ctr[0]+OX,ctr[1],ctr[2]+OZ];
  const e1=V[1].map((v,i)=>v-V[0][i]),e2=V[3].map((v,i)=>v-V[0][i]);let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const m=V.reduce((s,v)=>s.map((a,i)=>a+v[i]/4),[0,0,0]);if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])+n[2]*(m[2]-c[2])<0){V=[V[0],V[3],V[2],V[1]];U=[U[0],U[3],U[2],U[1]];n=n.map(v=>-v)}
  const l=Math.hypot(...n)||1;n=n.map(v=>v/l);const G=g(k),o=G.p.length/3;V.forEach((v,i)=>{G.p.push(...v);G.n.push(...n);G.u.push(...U[i])});G.i.push(o,o+1,o+2,o,o+2,o+3)}
 // planar uv in the face's own basis (u along the horizontal edge, v up the face), tile in metres
 function QT(k,V,ctr,tile){const e1=V[1].map((v,i)=>v-V[0][i]),e2=V[3].map((v,i)=>v-V[0][i]);let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  let t=[n[2],0,-n[0]];const lt=Math.hypot(...t);t=lt<1e-6?[1,0,0]:t.map(v=>v/lt);const ln=Math.hypot(...n)||1;n=n.map(v=>v/ln);let s=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]];if(s[1]<0||(Math.abs(s[1])<1e-6&&s[2]<0))s=s.map(v=>-v);
  Q(k,V,V.map(p=>[(p[0]*t[0]+p[1]*t[1]+p[2]*t[2])/tile,(p[0]*s[0]+p[1]*s[1]+p[2]*s[2])/tile]),ctr)}
 const XF_=px=>29-(px-28)/PXM, XB=px=>(px-28)/PXM-29, Y=py=>(GY-py)/PXM, U=px=>px/IW, Vv=py=>1-py/IH;
 const ZF=-8,ZB=8,ZP=8.8,cen=[0,4,0];
 // sections across the facade (front-image px): wing | middle | central pavilion | middle | wing
 const SEC=[[28,392,470],[392,806,400],[806,1356,300],[1356,1764,400],[1764,2148,470]];
 SEC.forEach(([p0,p1,top],si)=>{const H=Y(top),z0=si===2?-ZP:ZF,z1=si===2?ZP:ZB;
  Q('f',[[XF_(p0),0,z0],[XF_(p1),0,z0],[XF_(p1),H,z0],[XF_(p0),H,z0]],[[U(p0),Vv(GY)],[U(p1),Vv(GY)],[U(p1),Vv(top)],[U(p0),Vv(top)]],cen);
  Q('b',[[XB(p0),0,z1],[XB(p1),0,z1],[XB(p1),H,z1],[XB(p0),H,z1]],[[U(p0),Vv(GY)],[U(p1),Vv(GY)],[U(p1),Vv(top)],[U(p0),Vv(top)]],cen)});
 // wing end walls from the side elevation (wall spans px 708..1450, ground 710)
 {const H=Y(470),sp=(H/(710-368)),top=710-H/sp;for(const sx of[1,-1]){const x=29*sx,zA=sx>0?ZB:ZF,zB=-zA;
   Q('s',[[x,0,zA],[x,0,zB],[x,H,zB],[x,H,zA]],[[708/IW,1-710/IH],[1450/IW,1-710/IH],[1450/IW,1-top/IH],[708/IW,1-top/IH]],cen)}}
 // brick walls exposed where sections change height, and the pavilion's projection
 for(const[xm,xp]of[[XF_(392),XF_(806)],[XF_(1764),XF_(1356)]]){QT('br',[[xm,Y(470),ZF],[xm,Y(470),ZB],[xm,Y(400),ZB],[xm,Y(400),ZF]],[0,4,0],.9);
  QT('br',[[xp,Y(400),-ZP],[xp,Y(400),ZP],[xp,Y(300),ZP],[xp,Y(300),-ZP]],[0,4,0],.9);
  for(const zz of[[-ZP,ZF],[ZB,ZP]])QT('br',[[xp,0,zz[0]],[xp,0,zz[1]],[xp,Y(400),zz[1]],[xp,Y(400),zz[0]]],[0,4,0],.9)}
 // roofs (slate): hipped wings, the big hipped middle roof, the pavilion's gable roof
 function hipR(x0,x1,z0,z1,y0,y1,i0,i1){const zc=(z0+z1)/2,c=[(x0+x1)/2,y0-1,zc],a=[x0,y0,z0],b=[x1,y0,z0],cc=[x1,y0,z1],d=[x0,y0,z1],r0=[x0+i0,y1,zc],r1=[x1-i1,y1,zc];
  QT('rf',[a,b,r1,r0],c,2.4);QT('rf',[cc,d,r0,r1],c,2.4);QT('rf',[d,a,r0,r0],c,2.4);QT('rf',[b,cc,r1,r1],c,2.4)}
 const ov=.35;hipR(XF_(392),XF_(28)+ov,ZF-ov,ZB+ov,Y(470),Y(406),.2,3.3);hipR(XF_(2148)-ov,XF_(1764),ZF-ov,ZB+ov,Y(470),Y(406),3.3,.2);
 hipR(XF_(1764),XF_(392),ZF-ov,ZB+ov,Y(400),Y(222),5.2,5.2);
 {const y0=Y(300),y1=Y(190),x0=XF_(1356)-.2,x1=XF_(806)+.2,z0=-ZP-.3,z1=ZP+.3,c=[0,y0-1,0];
  QT('rf',[[x1,y0,z0],[x1,y0,z1],[0,y1,z1],[0,y1,z0]],c,2.4);QT('rf',[[x0,y0,z1],[x0,y0,z0],[0,y1,z0],[0,y1,z1]],c,2.4);
  // the carved gable itself as a cut-out above the pavilion walls, front and back
  Q('f',[[XF_(806),y0,-ZP-.02],[XF_(1356),y0,-ZP-.02],[XF_(1356),Y(196),-ZP-.02],[XF_(806),Y(196),-ZP-.02]],[[U(806),Vv(300)],[U(1356),Vv(300)],[U(1356),Vv(196)],[U(806),Vv(196)]],[0,y0,0]);
  Q('b',[[XB(806),y0,ZP+.02],[XB(1356),y0,ZP+.02],[XB(1356),Y(196),ZP+.02],[XB(806),Y(196),ZP+.02]],[[U(806),Vv(300)],[U(1356),Vv(300)],[U(1356),Vv(196)],[U(806),Vv(196)]],[0,y0,0])}
 // clock tower: clock stage textured from the close-up on all four sides (131 px/m), copper cap and spire as geometry
 {const w=400/131,hs=440/131,y0=Y(11)-770/131,y1=y0+hs,d=w/2;
  for(const[nx,nz]of[[0,-1],[0,1],[1,0],[-1,0]]){const cx=nx*d,cz=nz*d,tx2=-nz,tz2=nx;
   Q('t',[[cx-tx2*d,y0,cz-tz2*d],[cx+tx2*d,y0,cz+tz2*d],[cx+tx2*d,y1,cz+tz2*d],[cx-tx2*d,y1,cz-tz2*d]],[[nz<0||nx>0?0:1,0],[nz<0||nx>0?1:0,0],[nz<0||nx>0?1:0,1],[nz<0||nx>0?0:1,1]],[0,y0+1,0])}
  const cu2=hi?new THREE.MeshStandardMaterial({color:0x6f9c86,roughness:.5,metalness:.45}):new THREE.MeshLambertMaterial({color:0x6f9c86});
  const capG=new THREE.CylinderGeometry(.35,w*.78,1.3,4,1,true);capG.rotateY(Math.PI/4);const cap2=new THREE.Mesh(capG,cu2);cap2.position.set(OX,y1+.65,OZ);
  const eave=new THREE.Mesh(new THREE.BoxGeometry(w*1.12,.22,w*1.12),cu2);eave.position.set(OX,y1+.05,OZ);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8),cu2);ball.position.set(OX,y1+1.5,OZ);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.03,.12,Y(11)-(y1+1.5),8),cu2);sp.position.set(OX,(Y(11)+y1+1.5)/2,OZ);
  [cap2,eave,ball,sp].forEach(o=>{o.castShadow=true;S.add(o)})}
 // verandas: copper-sheet canopies on cast-iron columns, front (plaza) and back (platforms)
 const COLS=[56,208,414,620,827,913,1264,1347,1553,1760,1961,2117],cyl=new THREE.CylinderGeometry(.1,.12,1,10),cap=new THREE.BoxGeometry(.5,.25,.5),bra=new THREE.BoxGeometry(.08,.08,1.3),IR=[];
 for(const sz of[-1,1]){const zw=sz*8,zo=sz*12.25,ya=Y(552),yb=Y(582),x0=-29.6,x1=29.6;
  QT('cu',[[x0,ya,zw],[x1,ya,zw],[x1,yb,zo],[x0,yb,zo]],[0,0,zw],2);QT('un',[[x0,ya-.12,zw],[x1,ya-.12,zw],[x1,yb-.12,zo],[x0,yb-.12,zo]],[0,99,zw],2);
  QT('cu',[[x0,yb-.28,zo],[x1,yb-.28,zo],[x1,yb,zo],[x0,yb,zo]],[0,yb,zw],2);
  for(const px of COLS){const x=(sz<0?XF_(px):XB(px)),z=zo-sz*.3;IR.push([x+OX,z+OZ,yb]);col(x+OX-.2,x+OX+.2,z+OZ-.2,z+OZ+.2,0,4)}}
 col(-29.2+OX,29.2+OX,-8.9+OZ,8.9+OZ,0,20);
 box(-29.8+OX,29.8+OX,0,.16,-12.6+OZ,-8+OZ,C(0xbdb6a8),'plain');box(-29.8+OX,29.8+OX,0,.16,8+OZ,12.6+OZ,C(0xbdb6a8),'plain');
 for(const k in GG){const G=GG[k],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));geo.setIndex(G.i);
  const m=new THREE.Mesh(geo,M[k]);m.castShadow=k!=='un';m.receiveShadow=true;S.add(m)}
 const im=(geo,mat,f)=>{const m=new THREE.InstancedMesh(geo,mat,IR.length);IR.forEach((p,i)=>{f(p,i,m)});m.castShadow=true;S.add(m)};
 im(cyl,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]/2,p[1]),Q4.identity(),SC.set(1,p[2],1));m.setMatrixAt(i,M4)});
 im(cap,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]-.1,p[1]),Q4.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)});
 im(bra,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]-.45,p[1]+(p[1]>0?-.5:.5)),Q4.setFromAxisAngle(XA,(p[1]>0?1:-1)*.55),SC.set(1,1,1));m.setMatrixAt(i,M4)})}
