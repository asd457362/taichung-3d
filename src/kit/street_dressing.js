// ---------- 街景佈置 street dressing, Taipei-Rush style: data in zones/station.js, built here as parametric/instanced props ----------
const ZB={bollard:[],bench:[],planter:[],pit:[],dock:[],bike:[],island:[],bus:[],totem:[]};
{const Z={...ZONE,busStops:[...ZONE.busStops,...EAST.busStops],youbike:[...ZONE.youbike,...EAST.youbike,...BIKES.map(([x,z,n,name])=>({at:[x,z],n,name}))],totems:[...(ZONE.totems||[]),...EAST.totems]};
 // nearest drivable road to a point: curb point on that side, normal toward the point, tangent along the road
 const curb=(px,pz)=>{let best=null;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const L=RSEG.get((Math.floor(px/30)+dx)+','+(Math.floor(pz/30)+dz));if(!L)continue;
   for(const s of L){const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],l2=ex*ex+ez*ez||1;let t=((px-s.a[0])*ex+(pz-s.a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));const qx=s.a[0]+ex*t,qz=s.a[1]+ez*t,d=Math.hypot(px-qx,pz-qz);
    if(!best||d-s.w/2<best.e){const l=Math.sqrt(l2),tx=ex/l,tz=ez/l;let nx=-tz,nz=tx;if((px-qx)*nx+(pz-qz)*nz<0){nx=-nx;nz=-nz}best={e:d-s.w/2,x:qx+nx*s.w/2,z:qz+nz*s.w/2,nx,nz,tx,tz,w:s.w}}}}return best};
 const curbGap=(x,z)=>{const c=curb(x,z);return c?c.e:1e9};
 const inBld=(x,z)=>{const L=BGRID.get(gkey(x,z));return!!L&&L.some(b=>x>b.bb[0]&&x<b.bb[1]&&z>b.bb[2]&&z<b.bb[3]&&inPoly(x,z,b.poly))};
 const inTr=(x,z)=>!!TRANSFER&&inPoly(x,z,TRANSFER);
 const free=(x,z,r=.6)=>curbGap(x,z)>r&&!inBld(x,z);
 const BLK=[Z.busStation&&Z.busStation.poly,Z.taxiLane&&Z.taxiLane.poly].filter(Boolean),blocked=(x,z)=>BLK.some(P=>inPoly(x,z,P));
 // walk a curb from a snapped point: k-th slot along the road, `off` metres onto the sidewalk (negative = into the road)
 const along=(c,k,gap,off)=>[c.x+c.tx*k*gap+c.nx*off,c.z+c.tz*k*gap+c.nz*off];
 const rowSlots=(c,n,gap)=>{const out=[];for(let k=0;k<n;k++)out.push(k-(n-1)/2);return out.map(k=>k*gap)};
 // ground: sidewalk paving under the whole zone, granite forecourt in front of the new station
 // (cut around the open 綠川 channel: each convex channel polygon is taken out edge by edge)
 const side=(P,a,b,k)=>{const o=[],f=q=>k*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]));P.forEach((q,i)=>{const r=P[(i+1)%P.length],u=f(q),v=f(r);if(u>=0)o.push(q);if(u>0&&v<0||u<0&&v>0){const t=u/(u-v);o.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t])}});return o};
 const minus=(P,c)=>{const k=Math.sign(pArea(c)),out=[];let rest=P;for(let i=0;i<c.length&&rest.length>2;i++){const a=c[i],b=c[(i+1)%c.length],o=side(rest,a,b,-k);if(o.length>2&&Math.abs(pArea(o))>.05)out.push(o);rest=side(rest,a,b,k)}return rest.length>2?out:[P]};
 const convex=c=>{let s=0;return c.every((a,i)=>{const b=c[(i+1)%c.length],d=c[(i+2)%c.length],v=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]);if(Math.abs(v)<1e-3)return true;if(!s)s=Math.sign(v);return Math.sign(v)===s})};
 Z.pave.forEach(([x0,x1,z0,z1])=>{const R=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];let ps=[R];for(const c of RIVER?RIVER.CH:[]){if(!convex(c)||c.every(q=>q[0]<x0)||c.every(q=>q[0]>x1)||c.every(q=>q[1]<z0)||c.every(q=>q[1]>z1))continue;ps=ps.flatMap(P=>minus(P,c))}
  if(ps.length===1&&ps[0]===R)flat(x0,x1,z0,z1,.035,'pave');else ps.forEach(P=>fillPoly(P,.035,'pave'))});
 Z.forecourt.forEach(([x0,x1,z0,z1])=>flat(x0,x1,z0,z1,.058,'plaza2'));
 // tactile paving (導盲磚)
 Z.tactile.forEach(pl=>{for(let i=1;i<pl.length;i++){const[a,b]=[pl[i-1],pl[i]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);DASH.push([(a[0]+b[0])/2,(a[1]+b[1])/2,.6,L+.6,Math.atan2(dx,dz),1])}});
 // bollards along the forecourt edge
 Z.bollards.forEach(pl=>{for(let i=1;i<pl.length;i++){const[a,b]=[pl[i-1],pl[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/Z.bollardGap);for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(!inTr(x,z)&&!blocked(x,z)&&curbGap(x,z)>.3){ZB.bollard.push([x,z]);col(x-.13,x+.13,z-.13,z+.13,0,1)}}}});
 Z.treePits.forEach(([x,z])=>{if(blocked(x,z))return;TREES.push([x,z,1.05]);ZB.pit.push([x,z]);col(x-1.4,x+1.4,z-1.4,z+1.4,0,.5)});
 Z.planters.forEach(([x,z,r])=>{if(!free(x,z)||blocked(x,z))return;ZB.planter.push([x,z,r]);col(x-1.3,x+1.3,z-.7,z+.7,0,.6)});
 Z.benches.forEach(p=>{if(!blocked(p[0],p[1]))ZB.bench.push(p)});
 Z.lamps.forEach(([x,z])=>{if(blocked(x,z))return;LAMPS.push([x,z,0]);col(x-.2,x+.2,z-.2,z+.2,0,8)});
 // signs: multi-line canvas panels that light up at night (TXTM)
 const panel=(lines,w,h,bg,fg,big=1)=>{const c=document.createElement('canvas');c.width=Math.min(2048,Math.round(256*w/h*Math.max(1,lines.length/2)));c.height=Math.round(c.width*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);k.fillStyle=fg;k.textAlign='center';k.textBaseline='middle';
   const lh=c.height/lines.length;lines.forEach((t,i)=>{let fs=lh*(i===0?.62*big:.5);k.font=`bold ${fs}px "Noto Sans TC",sans-serif`;while(k.measureText(t).width>c.width*.92&&fs>8){fs*=.92;k.font=`bold ${fs}px "Noto Sans TC",sans-serif`}k.fillText(t,c.width/2,lh*(i+.54))});
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const m=new THREE.MeshLambertMaterial({map:t,emissiveMap:t,side:THREE.DoubleSide});TXTM.push(m);return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)};
 const steel=new THREE.MeshStandardMaterial({color:0x6c7378,metalness:.6,roughness:.45}),dark=new THREE.MeshStandardMaterial({color:0x2d3236,metalness:.4,roughness:.6}),
   glassM=new THREE.MeshStandardMaterial({color:0xbfd8e4,metalness:.1,roughness:.08,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide});
 const mesh=(g,m,x,y,z,par)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;par.add(o);return o};
 const placeGroup=(g,x,z,ry)=>{g.position.set(x,0,z);g.rotation.y=ry;S.add(g)};
 const sidePost=(lines,bg,fg,w,h,top,par,x,z)=>{mesh(new THREE.CylinderGeometry(.05,.05,top),steel,x,top/2,z,par);const p=panel(lines,w,h,bg,fg);p.position.set(x,top-h/2,z+.06);par.add(p);return p};
 // bus stops (Taichung style: steel frame, glass roof and back wall, bench, blue stop sign, route board on the end panel)
 Z.busStops.forEach(s=>{const c=curb(...s.near);if(!c)return;const[x,z]=along(c,0,0,1.4),ry=Math.atan2(-c.nx,-c.nz),g=new THREE.Group();
  mesh(new THREE.BoxGeometry(6.4,.12,2.2),glassM,0,2.72,-.15,g);mesh(new THREE.BoxGeometry(6.6,.16,.12),steel,0,2.68,.95,g);mesh(new THREE.BoxGeometry(6.6,.16,.12),steel,0,2.68,-1.25,g);
  for(const px of[-3.1,3.1]){mesh(new THREE.BoxGeometry(.12,2.7,.12),steel,px,1.35,-1.2,g);mesh(new THREE.BoxGeometry(.1,.1,2.2),steel,px,2.62,-.15,g)}
  mesh(new THREE.BoxGeometry(6.2,2.1,.04),glassM,0,1.25,-1.22,g);mesh(new THREE.BoxGeometry(3.6,.08,.45),new THREE.MeshStandardMaterial({color:0xb7bcc0,metalness:.7,roughness:.3}),-.6,.48,-.9,g);
  for(const bx2 of[-2.2,1])mesh(new THREE.BoxGeometry(.06,.45,.4),steel,bx2,.24,-.9,g);
  const rb=panel(s.routes.length?[s.name,'路線 Routes  '+s.routes.join('・'),'下一班 Next  '+s.routes[0]+' 號  3 分']:[s.name,'公車站 Bus Stop','路線請見站牌 See stop sign'],1.4,1.9,'#0f3a6e','#ffffff');rb.position.set(3.16,1.45,-.3);rb.rotation.y=Math.PI/2;g.add(rb);
  sidePost(['公車站 BUS',s.name],'#1d5fa8','#ffffff',1.1,.75,3.3,g,-3.9,.5);
  placeGroup(g,x,z,ry);OCOL.push({cx:x,cz:z,ax:Math.cos(ry),az:-Math.sin(ry),t0:-3.3,t1:3.3,o0:-1.3,o1:1.1,y0:0,y1:3})});
 // 臺中轉運中心南站 + taxi lane (OSM): asphalt bus and taxi lanes, raised island platforms with canopies, benches, letter signs, buses at the bays, queued taxis
 if(Z.taxiLane){const T2=Z.taxiLane;fillPoly(T2.poly,.064,'asph');fillPoly(T2.rim,.065,'asph');T2.queue.forEach(([x,z,ry])=>PCAR.push([x,z,ry,'taxi']));
  const g=new THREE.Group();sidePost(['計程車排班','TAXI'],'#f5c518','#111111',.9,.7,2.9,g,0,0);placeGroup(g,T2.sign[0],T2.sign[1],0)}
 if(Z.busStation){const BS=Z.busStation;fillPoly(BS.asphalt,.066,'asph');
  // kerbs along the lanes, arrows, stop lines and words on the asphalt
  [...BS.kerbs,Z.taxiLane.kerb].forEach(p=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=[-uz*.17,ux*.17],y=.2,q=(s,e,yy)=>[(s?b:a)[0]+n[0]*e,yy,(s?b:a)[1]+n[1]*e],kc=C(0xbdbab2);quad('plain',q(0,1,y),q(1,1,y),q(1,-1,y),q(0,-1,y),[0,0,1,1],kc);for(const e of[-1,1])quad('plain',...(e>0?[q(0,e,0),q(1,e,0),q(1,e,y),q(0,e,y)]:[q(1,e,0),q(0,e,0),q(0,e,y),q(1,e,y)]),[0,0,1,1],kc)}});
  const PY=.082,PW=C(0xe9e9e4),dec=(x,z,dx,dz)=>(f,r)=>[x+dx*f-dz*r,PY,z+dz*f+dx*r];
  BS.arrows.forEach(([x,z,dx,dz])=>{const P=dec(x,z,dx,dz);quad('plain',P(-1.9,.1),P(.4,.1),P(.4,-.1),P(-1.9,-.1),[0,0,1,1],PW);triW('plain',P(1.9,0),P(.4,-.42),P(.4,.42),PW)});
  BS.stops.forEach(([x,z,l,dx,dz])=>{const P=dec(x,z,dx,dz);quad('plain',P(-.2,l/2),P(.2,l/2),P(.2,-l/2),P(-.2,-l/2),[0,0,1,1],PW)});
  BS.words.forEach(([t,x,z,dx,dz])=>{const n=t.length,c=document.createElement('canvas');c.width=128;c.height=n*256;const k=c.getContext('2d');k.fillStyle='#ecece6';k.textAlign='center';k.textBaseline='middle';k.font='bold 116px "Noto Sans TC","Microsoft JhengHei",sans-serif';for(let i=0;i<n;i++){k.save();k.translate(64,c.height-128-i*256);k.scale(1,1.95);k.fillText(t[i],0,0);k.restore()}// first character nearest the driver
   const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=ANISO;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,n*2.2),new THREE.MeshLambertMaterial({map:tx,alphaTest:.4}));m.rotation.set(-Math.PI/2,Math.atan2(-dx,-dz),0,'YXZ');m.position.set(x,PY+.004,z);m.receiveShadow=true;S.add(m)});
  // entrance and exit signs
  for(const[x,z,ry,l,bg,fg]of[[88.2,-47.6,-Math.PI/2+.26,['公車專用道','其他車輛禁止進入','Buses Only'],'#b3261e','#ffffff'],[207,-33.4,-Math.PI/2-.15,['公車出口','往新民街','Bus Exit'],'#0b5d3b','#ffffff']]){const g=new THREE.Group();sidePost(l,bg,fg,1.5,1.1,2.9,g,0,0);placeGroup(g,x,z,ry);col(x-.1,x+.1,z-.1,z+.1,0,3)}const roofM=new THREE.MeshStandardMaterial({color:0xe8eaec,metalness:.3,roughness:.5,side:THREE.DoubleSide}),wood=new THREE.MeshStandardMaterial({color:0x9c6b3f,roughness:.8});
  BS.platforms.forEach(pf=>{const P=pf.poly;fillPoly(P,.2,'plaza2');wallQuads(P,0,.2,'plain',C(0xb9b5ad),()=>[0,0,1,1]);
   // long axis from the polygon's longest edge
   let L=0,ax=0,az=0,ex=0,ez=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;ax=a[0];az=a[1];ex=(b[0]-a[0])/l;ez=(b[1]-a[1])/l}}
   const[cx,cz]=cen(P),ry=Math.atan2(ex,ez),wd=Math.min(...P.map(q=>Math.abs((q[0]-cx)*-ez+(q[1]-cz)*ex)))*2||3;
   // yellow safety lines along both long edges
   const nx=-ez,nz=ex,yl=C(0xf2c230);for(const sd of[-1,1]){const o=sd*(wd/2-.3),h=L/2-1.2,P0=[cx+nx*(o-.08)-ex*h,.205,cz+nz*(o-.08)-ez*h],P1=[cx+nx*(o-.08)+ex*h,.205,cz+nz*(o-.08)+ez*h],P2=[cx+nx*(o+.08)+ex*h,.205,cz+nz*(o+.08)+ez*h],P3=[cx+nx*(o+.08)-ex*h,.205,cz+nz*(o+.08)-ez*h];quad('plain',P0,P1,P2,P3,[0,0,1,1],yl)}
   const g=new THREE.Group(),cl=L-4,under=cx>110&&cx<210&&cz>-43&&cz<10;// islands under the 2F deck / station have no canopy of their own
   if(!under)mesh(new THREE.BoxGeometry(Math.max(2.4,wd+.8),.14,cl),roofM,0,3.1,0,g);for(let t=-cl/2+2;t<=cl/2-2;t+=7){if(!under)mesh(new THREE.BoxGeometry(.16,3.1,.16),steel,0,1.55,t,g);const wx=cx+ex*(t+3.5);if(t+3.5<cl/2&&!(under&&(wx>152&&wx<178||Math.abs(wx-140)<3))){/* not in front of the island's stair and lift */mesh(new THREE.BoxGeometry(.44,.07,1.8),wood,0,.46,t+3.5,g);mesh(new THREE.BoxGeometry(.06,.4,1.8),wood,-.2,.7,t+3.5,g);mesh(new THREE.BoxGeometry(.4,.44,.06),steel,0,.22,t+2.75,g);mesh(new THREE.BoxGeometry(.4,.44,.06),steel,0,.22,t+4.25,g)}}
   const sg=panel([pf.ref+' 月台',BS.name,(pf.routes||[]).join('・')],1.3,1.3,'#0b5d3b','#ffffff');sg.position.set(0,2.2,-cl/2-.4);g.add(sg);
   g.position.set(cx,.2,cz);g.rotation.y=ry;S.add(g);
   pf.axis={cx,cz,ex,ez,ry,wd,L}});
  // buses: every lane runs one way toward the exit, so the doors (right-hand side) open onto the platform south of the lane
  const NB=[].concat(BS.buses||0);BS.platforms.forEach((pf,i)=>{const A=pf.axis,n=NB[i]||0;if(!A||!n)return;const e=A.ex<0?-1:1,ex=A.ex*e,ez=A.ez*e,off=A.wd/2+1.55,gap=n>2?15:26;
   for(let k=0;k<n;k++){zr();const t=(k-(n-1)/2)*gap+2;ZB.bus.push([A.cx+ex*t+ez*off,A.cz+ez*t-ex*off,Math.atan2(ex,ez)])}})}
 // YouBike 2.0 docks: a row of posts along the curb, ~70% occupied, kiosk sign at the end
 Z.youbike.forEach(s=>{const pt=s.at||s.near,c=curb(...pt);if(!c)return;const ry=Math.atan2(-c.nx,-c.nz),[x,z]=s.at?(c.e<2.2?[pt[0]+c.nx*(2.2-c.e),pt[1]+c.nz*(2.2-c.e)]:[pt[0],pt[1]]):along(c,0,0,2.9);rowSlots(c,s.n,.8).forEach(o=>{const px=x+c.tx*o,pz=z+c.tz*o;if(inBld(px,pz)||curbGap(px,pz)<.8)return;ZB.dock.push([px,pz,ry]);if(zr()<.7)ZB.bike.push([px-c.nx*.75,pz-c.nz*.75,ry+Math.PI])});
  const g=new THREE.Group();sidePost(['YouBike 2.0',s.name],'#f39c12','#ffffff',1.2,.7,2.4,g,0,0);placeGroup(g,x+c.tx*(s.n*.4+.8),z+c.tz*(s.n*.4+.8),ry)});
 // motorcycle parks (OSM): rows of 0.9 m bays along the lot's longest edge, white bay lines, ~80% occupied
 (Z.scooterParks||[]).forEach(lot=>{const P=lot.poly;let L=0,ex=1,ez=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;ex=(b[0]-a[0])/l;ez=(b[1]-a[1])/l}}
  const nx=-ez,nz=ex,us=P.map(q=>q[0]*ex+q[1]*ez),vs=P.map(q=>q[0]*nx+q[1]*nz),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),ry=Math.atan2(nx,nz);
  for(let v=v0+1.3;v<v1-1;v+=4.6)for(const row of[0,1])for(let u=u0+.6;u<u1-.5;u+=.9){const vv=v+row*2.1,x=u*ex+vv*nx,z=u*ez+vv*nz;if(!inPoly(x,z,P)||inBld(x,z))continue;DASH.push([x+ex*.45,z+ez*.45,.06,1.9,ry,0]);if(zr()<.8)PARK.push([x,z,ry+(row?Math.PI:0)])}});
 // wayfinding totems (double sided)
 Z.totems.forEach(t=>{const[x,z,ry]=t.at,g=new THREE.Group();mesh(new THREE.BoxGeometry(.9,2.6,.24),new THREE.MeshStandardMaterial({color:0x1b4f8f,roughness:.6}),0,1.3,0,g);
  for(const sd of[-1,1]){const p=panel(t.lines,.8,1.5,'#1b4f8f','#ffffff');p.position.set(0,1.65,sd*.125);g.add(p)}placeGroup(g,x,z,ry);col(x-.5,x+.5,z-.2,z+.2,0,2.6)});
 // 轉運中心 bus floor: island platforms laid out along the building's long axis, numbered bays, parked buses
 if(TRF2&&TRF2.bays)TRF2.bays.forEach(b=>ZB.bus.push(b));
 else if(TRANSFER&&Z.busBays){const B=Z.busBays;let best=null;for(let a=0;a<180;a+=1){const r=a*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;TRANSFER.forEach(([x,z])=>{const u=x*cs+z*sn,v=-x*sn+z*cs;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)});const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar)best={ar,cs,sn,u0,u1,v0,v1}}
  const{cs,sn,u0,u1,v0,v1}=best,W=(u,v)=>[u*cs-v*sn,u*sn+v*cs],ry=Math.atan2(-sn,cs),ok=(u,v,hw,hl)=>[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl],[0,0]].every(([du,dv])=>{const[x,z]=W(u+du,v+dv);return inTr(x,z)&&(!TRF2||TRF2.hall(x,z))&&curbGap(x,z)>.5&&!TRCOLS.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<1.2)});
  let n=0;for(let v=v1-B.islandL/2-6;v>v0+B.islandL/2+6;v-=B.spacing)for(let u=u0+8;u<u1-8;u+=B.islandW+7.6){if(!ok(u,v,B.islandW/2+4,B.islandL/2+.5))continue;const[x,z]=W(u,v);n++;ZB.island.push([x,z,ry,B.islandW,B.islandL]);
   const g=new THREE.Group();sidePost([String(n),'月台 Bay '+n],'#0b5d3b','#ffffff',.8,.8,3.0,g,0,-B.islandL/2+.8);placeGroup(g,x,z,ry);
   for(const sd of[-1,1])if(zr()<B.fill){const[bx3,bz3]=W(u+sd*(B.islandW/2+1.75),v);ZB.bus.push([bx3,bz3,ry+(zr()<.5?0:Math.PI)])}}}
}
