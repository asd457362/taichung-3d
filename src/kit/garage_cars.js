// ---------- kit：可以選的車（玩家開的）：轎車、福特旅行家、MG HS ----------
// 旅行家＝Ford Tourneo Custom（5450×2032×1969 公釐，軸距 3500）；MG HS＝台灣販售的款式（4610×1876×1685，軸距 2720）。
// 正面照台灣試駕影片的畫面做；車尾和內裝沒有找到夠清楚的照片，是依車款特徵推定的。
// 每台車第一次被選到才建模型和圖集（VEH.kit.own），沒選到就不佔記憶體。座標：+z 前進，+x 是左側（駕駛座）。
const GCARS=(()=>{const Q=VEH.kit,{curve,poly,line,rect,text,plate,GL,CHR}=Q,BK='#0d0d0d',TRIM='#1b1b1b';
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z),EXTRA={slv:'#c4c8ca',gun:'#343434',blk2:'#0a0a0a',lgt:'#8b8986',dsk:'#4a4948',ledw:'#fff6d0'};
 // points on the finished body shell, found by ray: details follow the curve of the sheet metal
 const skin=G=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p.slice(),3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),rc=new THREE.Raycaster(),hit=(o,d)=>{rc.set(o,d);const h=rc.intersectObject(m,false)[0];return h&&h.point};
  return{f:(x,y,e=0)=>{const p=hit(V3(x,y,9),V3(0,0,-1));return[x,y,(p?p.z:2)+e]},b:(x,y,e=0)=>{const p=hit(V3(x,y,-9),V3(0,0,1));return[x,y,(p?p.z:-2)-e]},s:(s,z,y,e=0)=>{const p=hit(V3(s*9,y,z),V3(-s,0,0));return[(p?p.x:s*.9)+s*e,y,z]},t:(x,z,e=0)=>{const p=hit(V3(x,9,z),V3(0,-1,0));return[x,(p?p.y:1.5)+e,z]}}};
 const rb=(G,w,h,d,x,y,z,uv,rx=0,r=.32)=>{const g=new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*r);if(rx)g.rotateX(rx);g.translate(x,y,z);G.add(g,uv)};
 // filled patch lying on the shell: rows of points from a to b
 const patch=(G,A,B,uv)=>{const u=typeof uv==='string'?Q.solid[uv](.05,.05):null,n=A.length-1,f=(a,b,c)=>{const p=V3(...a),e=V3(...b).sub(p),d=V3(...c).sub(p),m=e.cross(d).normalize().toArray();G.tri(a,b,c,m,m,m,u,u,u)};for(let i=0;i<n;i++){f(A[i],A[i+1],B[i+1]);f(A[i],B[i+1],B[i])}};
 const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 // wheel with real spokes. s = side it faces, st = style
 const wheel=(r,w,st,s)=>{const G=new Q.Geo(),R=r-.112,add=(g,uv)=>{g.rotateY(s*Math.PI/2);G.add(g,uv)},lo=QN==='low',N=lo?20:36;
  {const g=new THREE.LatheGeometry([[R,-w/2+.012],[R+.03,-w/2],[r-.022,-w/2+.006],[r,-w/2+.03],[r,w/2-.03],[r-.022,w/2-.006],[R+.03,w/2],[R,w/2-.012]].map(q=>new THREE.Vector2(...q)),N);g.rotateX(Math.PI/2);add(g,'blk')}
  {const g=new THREE.CylinderGeometry(R,R*.96,w-.03,N,1,true);g.scale(-1,1,1);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals();g.rotateX(Math.PI/2);add(g,'gun')}
  {const g=new THREE.CircleGeometry(R,N);g.translate(0,0,-.02);add(g,'blk2')}{const g=new THREE.CylinderGeometry(.155,.155,.02,24);g.rotateX(Math.PI/2);g.translate(0,0,.012);add(g,'chr')}
  {const g=new THREE.TorusGeometry(R-.004,.011,6,N);g.translate(0,0,w/2-.016);add(g,st==='mg'?'gun':'slv')}
  const blade=(P,z,d,uv,a)=>{const h=new THREE.Shape(P.map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(h,{depth:d,bevelEnabled:!lo,bevelSize:.004,bevelThickness:.004,bevelSegments:1});g.rotateZ(a);g.translate(0,0,z);add(g,uv)};
  if(st==='mg')for(let i=0;i<5;i++){const a=i*1.25664;blade([[.03,-.045],[.1,-.05],[R-.01,.0],[R-.008,.085],[.12,.035],[.04,.04]],w/2-.055,.026,'blk2',a);blade([[.075,-.036],[R-.012,.012],[R-.012,.04],[.08,-.012]],w/2-.03,.007,'slv',a);blade([[.12,.028],[R-.01,.082],[R-.014,.1],[.13,.046]],w/2-.034,.006,'gun',a)}
  else for(let i=0;i<10;i++){const a=i*.62832;for(const d of[-1,1])blade([[.045,d*.008-.007],[.12,d*.016-.008],[R-.006,d*.034-.009],[R-.006,d*.034+.009],[.12,d*.016+.008],[.045,d*.008+.007]],w/2-.05,.024,'slv',a)}
  {const g=new THREE.CylinderGeometry(.052,.062,.03,18);g.rotateX(Math.PI/2);g.translate(0,0,w/2-.03);add(g,st==='mg'?'blk2':'slv')}for(let i=0;i<5;i++){const g=new THREE.CylinderGeometry(.009,.009,.012,6);g.rotateX(Math.PI/2);g.translate(Math.cos(i*1.2566+.3)*.082,Math.sin(i*1.2566+.3)*.082,w/2-.05);add(g,'gun')}return G.build()};
 // a picture on a flat plate (centre x,y,z, leaning back by rx) that faces the driver; draw works in metres round the centre
 const screen=(G,w,h,x,y,z,rx,draw)=>{const u=Q.cell(w,h,460,-w/2,-h/2,draw,true),g=new THREE.PlaneGeometry(w,h);g.rotateY(Math.PI);const P=g.attributes.position,U=[...Array(4)].map((_,i)=>u(P.getX(i),P.getY(i)));g.rotateX(rx);g.translate(x,y,z);const ng=g.toNonIndexed(),ix=[...g.index.array];let i=0;G.add(ng,()=>U[ix[i++]])};
 // instrument cluster: two dials and a readout; centre screen: a street map with a route
 const dials=(k,w,h)=>{rect(k,-w,-h,w*2,h*2,'#0b0b0b');for(const[x,a]of[[-w*.32,.9],[w*.32,.45]]){k.strokeStyle='#8f9496';k.lineWidth=.003;k.beginPath();k.arc(x,0,h*.4,-.6,3.74);k.stroke();for(let i=0;i<9;i++){const t=-.6+i*.5425;line(k,[[x+Math.cos(t)*h*.33,Math.sin(t)*h*.33],[x+Math.cos(t)*h*.39,Math.sin(t)*h*.39]],.003,'#d8dcdc')}line(k,[[x,0],[x-Math.cos(a)*h*.33,Math.sin(a)*h*.33-h*.05]],.005,'#d23a2c')}rect(k,-w*.09,-h*.28,w*.18,h*.5,'#3b3b3b',.004);text(k,'P',0,-h*.03,h*.3,'#e8ecec')};
 const navi=(k,w,h)=>{rect(k,-w,-h,w*2,h*2,'#cfcabc');k.save();k.rotate(.18);for(let i=-3;i<4;i++){line(k,[[i*w*.19,-h],[i*w*.19,h]],i?.006:.013,'#f4f3ee');line(k,[[-w,i*h*.27],[w,i*h*.27]],i===1?.012:.005,'#f4f3ee')}rect(k,w*.03,-h*.24,w*.13,h*.2,'#8fb57e');rect(k,-w*.36,h*.04,w*.14,h*.2,'#8fb57e');line(k,[[0,-h*.6],[0,h*.27],[w*.6,h*.27]],.009,'#3a7fd0');k.restore();rect(k,-w*.5,-h*.5,w,h*.13,'#2b2b2b');rect(k,-w*.5,h*.4,w,h*.1,'#2b2b2b');text(k,'台中市',-w*.33,h*.448,h*.075,'#eceeee');for(let i=0;i<5;i++)rect(k,-w*.34+i*w*.16,-h*.465,w*.05,h*.06,['#d8dcdc','#d9a441','#d8dcdc','#6aa35c','#d8dcdc'][i],.002)};
 const glassy=(k,w,h)=>{rect(k,-w,0,w*2,h,'#9fb2bf');rect(k,-w,-h*.04,w*2,h*.13,'#6f7d6a');rect(k,-w,-h,w*2,h*.98,'#62666a');poly(k,[[-w*.1,-h],[-w*.02,0],[0,0],[-w*.02,-h]],'#c9cccc')};
 // cabin: floor, front seats, rows behind, dashboard, screens, door cards
 const cabin=c=>{const G=new Q.Geo(),{dy,dz,sx,hw}=c,S=c.seat||'dsk',seat=(x,z,y,w,one=true)=>{rb(G,w,.17,.52,x,.41+y,z,S,-.12);rb(G,w-.02,.64,.15,x,.76+y,z-.32,S,-.24);if(one){rb(G,.26,.17,.09,x,1.15+y,z-.4,S,-.16);for(const q of[-1,1]){rb(G,.075,.12,.48,x+q*(w/2-.02),.44+y,z,'seat',-.12);rb(G,.075,.5,.15,x+q*(w/2-.03),.74+y,z-.3,'seat',-.24)}}};
  const zf=.98+dz;G.box(hw*2-.1,.04,zf-c.zb,0,.28+dy,(zf+c.zb)/2,'under');
  for(const s of[-1,1]){seat(s*sx,-.1+dz,dy,.5);rb(G,.05,.46,zf-c.zb-.35,s*(hw-.1),.62+dy,(zf+c.zb)/2-.1,'seat');rb(G,.09,.05,.42,s*(hw-.15),.72+dy,-.05+dz,S)}
  for(const[z,xs,w]of c.rows)for(const x of xs)seat(x,z,dy+(c.up||0),w);
  // dashboard
  const W=hw*2-.12;rb(G,W,.17,.5,0,.86+dy,.86+dz,'seat',.1);rb(G,W,.26,.24,0,.7+dy,.76+dz,c.dash||'seat',-.35);G.box(W-.1,.012,.01,0,.79+dy,.626+dz,'chr',-.35);
  rb(G,.44,.13,.2,sx,.945+dy,.74+dz,'blk',.12);screen(G,.36,.12,sx,.962+dy,.634+dz,.2,k=>dials(k,.36,.12));
  {const[w,h]=c.screen;rb(G,w+.02,h+.02,.022,c.scx||0,.95+dy,.6+dz,'blk',.16,.2);screen(G,w,h,c.scx||0,.95+dy,.586+dz,.16,k=>navi(k,w,h))}
  // bulkhead and shelf under the windscreen, so that the engine bay does not show over the dashboard
  G.box(W+.1,.75,.03,0,c.cowl[1]-.375,c.cowl[0],'blk');{const z0=.95+dz,y0=.9+dy,L=Math.hypot(c.cowl[0]-z0,c.cowl[1]-y0);G.box(W+.06,.02,L+.06,0,(y0+c.cowl[1])/2,(z0+c.cowl[0])/2,'blk',-Math.atan2(c.cowl[1]-y0,c.cowl[0]-z0))}
  for(const x of[-hw+.32,hw-.32,...c.vents||[]])for(let i=0;i<3;i++)G.box(.15,.01,.02,x,.81+i*.018+dy,.622+dz,'gun');
  rb(G,.26,c.tun||.2,c.tl||1,0,.44+dy,.18+dz,'seat');if(!c.noStick){G.box(.03,.1,.03,0,.59+dy,.22+dz,'chr',-.2);rb(G,.05,.06,.07,0,.66+dy,.2+dz,'blk')}
  rb(G,.22,.055,.025,0,c.top-.2-(c.my||0),.44+dz+(c.mz||0),'blk');for(const x of[-.07,.08])G.box(.06,.1,.02,sx+x,.42+dy,.98+dz,'blk',.5);return G.build()};
 const plan=(hl,F,R)=>curve([[hl,F[0]],[hl-.12,F[1]],[hl-.4,F[2]],[hl-.95,1],[-hl+.7,1],[-hl+.3,.985],[-hl+.08,R[1]],[-hl,R[0]]]);
 const wsPoly=(o,p,q,m)=>{const P=[];for(let i=0;i<=8;i++){const z=p+(q-p)*i/8,b=o.belt(z),w=o.half(z)*.98-o.roofIn*Math.min(1,Math.max(0,o.top(z)-b)/(o.roofH||.5));P.push([z,w*m])}return[...P,...P.slice().reverse().map(([z,w])=>[z,-w])]};
 const panels=(o,ppm,H,d)=>{const L=o.hl*2,hl=o.hl,hw=o.hw,s=Q.cell(L+.12,H,ppm,-hl-.06,.1,d.side),f=Q.cell(hw*2+.1,H,ppm,-hw-.05,.1,d.front),b=Q.cell(hw*2+.1,H,ppm,-hw-.05,.1,d.back,true),t=Q.cell(L+.12,hw*2+.1,ppm*.8,-hl-.06,-hw-.05,d.top);o.uv={L:s,R:s,F:f,B:b,T:t}};
 // door mirror: housing with a flat glass face, on a short arm. k = size, cap = colour of the shell
 const mirror=(G,s,x,y,z,k,cap,foot)=>{const g=new RoundedBoxGeometry(k[0],k[1],k[2],4,k[2]*.48);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=.5+p.getZ(i)/k[2];p.setX(i,p.getX(i)*(1-.22*f));p.setY(i,p.getY(i)*(1-.2*f))}g.computeVertexNormals()}g.translate(s*x,y,z);G.add(g,cap);screen(G,k[0]*.86,k[1]*.8,s*x,y,z-k[2]*.5-.004,0,c=>glassy(c,k[0],k[1]));G.tube([[s*foot[0],foot[1],foot[2]],[s*(x-k[0]*.35),y-k[1]*.42,z]],.028,'blk',2,7)};
 const handle=(G,K2,s,z,y)=>{const p=K2.s(s,z,y,.012);rb(G,.022,.03,.2,p[0],y,z,'paint',0,.4);G.box(.004,.035,.16,p[0]-s*.014,y-.012,z,'blk')};
 const OUT={};
 // ======================================================= Ford Tourneo Custom 旅行家
 OUT.tourneo=()=>Q.own(2048,1180,{...EXTRA,oval:'#123f94'},()=>{const hl=2.725,hw=1.0,G=new Q.Geo(),AX=[1.76,-1.74],r=.352,ra=.425;
  const top=curve([[hl,.93],[hl-.05,1.02],[hl-.3,1.1],[2.1,1.17],[1.82,1.24],[1.42,1.53],[1.02,1.79],[.74,1.905],[.4,1.95],[-.5,1.965],[-2.2,1.95],[-2.5,1.925],[-2.62,1.88],[-2.7,1.78],[-hl,1.7]]),belt=curve([[hl,.8],[2.45,.97],[1.8,1.08],[0,1.13],[-hl,1.15]]),bot=curve([[hl,.33],[2.4,.25],[-2.4,.27],[-hl,.4]]),pl=plan(hl,[.84,.91,.972],[.955,.978]);
  const o={hl,hw,z0:-hl+.03,z1:hl-.05,top,belt:z=>Math.min(belt(z),top(z)-.05),bot,half:z=>hw*pl(z),roofIn:.17,roofH:.82,exp:4.6,sill:.03,step:.22,ends:[0,.03,.08,.16,.3,.5],axles:AX,half1:true,ry:r,ra,bulge:.085,knots:[1.82,1.42,1.02,.74]};
  const WB=z=>1.225-.02*(z/2.7),WT=1.79;
  const side=k=>{// glass: front quarter and door, sliding door, rear quarter, all joined by black pillars
   poly(k,[[1.66,1.2],[1.32,1.5],[1.0,1.7],[.86,1.755],[.5,1.785],[-2.3,WT],[-2.46,1.74],[-2.52,1.5],[-2.42,1.27],[-2.3,1.215],[.2,1.205],[1.0,1.18]],BK);
   poly(k,[[1.53,1.235],[1.3,1.455],[1.2,1.535],[1.2,1.225]],GL);poly(k,[[1.14,1.225],[1.14,1.57],[.98,1.67],[.82,1.725],[.32,1.745],[.3,1.24]],GL);
   k.fillStyle=GL;for(const[a,b]of[[.17,-1.1],[-1.18,-2.42]]){k.beginPath();k.roundRect(b,1.255,a-b,.5,[.05,.05,.05,.05]);k.fill()}
   line(k,[[1.62,1.19],[1.0,1.165],[.2,1.19],[-2.34,1.2]],.014,CHR);
   // doors, sliding rail, fuel flap, body crease, black sill
   line(k,[[1.5,1.2],[1.42,1.05],[1.3,.72],[1.26,.42],[.24,.4],[.22,1.2]],.011);line(k,[[.2,1.8],[.18,.4],[-1.12,.4],[-1.14,1.82]],.011);line(k,[[-1.14,1.13],[-2.5,1.14]],.03,'#101010');line(k,[[-1.14,1.155],[-2.5,1.165]],.008,'rgba(255,255,255,.25)');
   line(k,[[2.3,.93],[1.2,.985],[-1,1.02],[-2.66,1.03]],.016,'rgba(0,0,0,.2)');line(k,[[1.25,.55],[0,.52],[-1.2,.54]],.03,'rgba(0,0,0,.16)');k.strokeStyle='rgba(0,0,0,.4)';k.lineWidth=.008;k.beginPath();k.roundRect(.34,.78,.17,.19,.03);k.stroke();
   rect(k,-hl,.1,hl*2,.235,TRIM);for(const a of AX){k.strokeStyle=TRIM;k.lineWidth=.03;k.beginPath();k.arc(a,r,ra+.012,0,Math.PI);k.stroke()}
   // lamps round the corners
   poly(k,[[hl+.1,1.0],[2.5,1.05],[2.12,1.125],[2.2,1.03],[2.45,.93],[hl+.1,.87]],'#101010');poly(k,[[-hl-.1,1.66],[-2.61,1.66],[-2.585,1.5],[-2.6,1.02],[-hl-.1,.98]],'#7a0d0d');poly(k,[[-hl-.1,1.6],[-2.64,1.6],[-2.63,1.3],[-hl-.1,1.3]],Q.TAILC);rect(k,-hl-.05,.62,.12,.05,'#a01010');poly(k,[[hl+.1,.78],[2.6,.76],[2.555,.5],[hl+.1,.47]],BK)};
  const front=k=>{// grille between the lamps, wide lower intake, slots at the corners
   poly(k,[[-.7,.985],[.7,.985],[.76,.93],[.6,.67],[.5,.625],[-.5,.625],[-.6,.67],[-.76,.93]],BK);
   for(const s of[-1,1]){poly(k,[[s*.72,1.0],[s*1.1,1.1],[s*1.1,.9],[s*.8,.875]],'#101010');poly(k,[[s*.9,.76],[s*1.1,.78],[s*1.1,.47],[s*.94,.5]],BK);rect(k,s*.76-.05,.44,.1,.045,'#d8d9d2',.01)}
   poly(k,[[-.78,.52],[.78,.52],[.68,.33],[-.68,.33]],BK);rect(k,-1.2,.1,2.4,.2,TRIM);line(k,[[-1.1,.565],[-.8,.56],[.8,.56],[1.1,.565]],.01);line(k,[[-.7,1.03],[.7,1.03]],.012)};
  const back=k=>{// tall lamps at the corners, one-piece tailgate
   for(const s of[-1,1]){poly(k,[[s*1.1,1.68],[s*.86,1.66],[s*.83,1.5],[s*.82,1.05],[s*.88,.98],[s*1.1,.96]],'#7a0d0d');poly(k,[[s*1.1,1.62],[s*.89,1.6],[s*.87,1.32],[s*1.1,1.32]],Q.TAILC);rect(k,s*.95-.09,1.2,.18,.09,'#e8e6df',.01);rect(k,s*.95-.09,1.08,.18,.1,'#c9871f',.01);rect(k,s*.72-.09,.5,.18,.045,'#a51212')}
   k.fillStyle=BK;k.beginPath();k.roundRect(-.79,1.2,1.58,.56,.07);k.fill();k.fillStyle=GL;k.beginPath();k.roundRect(-.75,1.235,1.5,.49,.05);k.fill();line(k,[[-.4,1.24],[.32,1.27]],.02,'#050505');
   line(k,[[-.8,1.86],[-.81,.68],[.81,.68],[.8,1.86]],.013);rect(k,-.42,.8,.84,.24,'#262626',.03);rect(k,-.38,1.06,.76,.028,CHR,.01);rect(k,-1.2,.1,2.4,.33,TRIM);line(k,[[-1.1,.63],[1.1,.63]],.012);k.fillStyle='#123f94';k.beginPath();k.ellipse(-.6,1.13,.085,.036,0,0,7);k.fill();text(k,'Ford',-.6,1.128,.045,'#fff');text(k,'TOURNEO CUSTOM',.56,1.13,.04,CHR);plate(k,0,.92,'BVK-5450')};
  const topv=k=>{poly(k,wsPoly(o,1.8,.8,1.08),BK);poly(k,wsPoly(o,1.74,.86,.885),GL);for(const s of[.42,-.34])line(k,[[1.84,s],[1.72,s+.62]],.018,'#060606');
   for(const s of[-1,1]){line(k,[[1.9,s*.86],[2.2,s*.84],[2.62,s*.7]],.012);line(k,[[1.88,s*.5],[2.6,s*.42]],.03,'rgba(0,0,0,.13)');line(k,[[.5,s*.73],[-2.4,s*.73]],.02,'rgba(0,0,0,.28)')}line(k,[[1.86,-.84],[1.88,0],[1.86,.84]],.04,TRIM);for(let z=-.6;z>-2.3;z-=.42)line(k,[[z,-.6],[z,.6]],.02,'rgba(0,0,0,.09)')};
  panels(o,225,2.0,{side,front,back,top:topv});Q.loft(G,o,QN==='low'?1:0);const K2=skin(G);
  // grille: rows of short chrome dashes, chrome frame, blue oval
  const gw=y=>y>.93?.73:.6+(y-.67)/.26*.14;for(let j=0;j<6;j++){const y=.675+j*.052,w=gw(y)-.05,n=Math.floor(w*2/.115);for(let i=0;i<n;i++){const x=-w+.055+(i+(j%2)*.5)*(w*2/n);if(x>w-.03||Math.abs(x)<.17&&Math.abs(y-.82)<.065)continue;const p=K2.f(x,y,.012);rb(G,.082,.016,.02,x,y,p[2],'chr',0,.3)}for(const s of[0])G.tube(span(-w,w,8).map(x=>K2.f(x,y-.024,.002)),.006,'gun',12,4)}
  G.tube([[-.7,.985],[-.76,.93],[-.6,.67],[-.5,.625],[0,.618],[.5,.625],[.6,.67],[.76,.93],[.7,.985]].map(q=>K2.f(q[0],q[1],.004)),.011,'chr',40,5);G.tube(span(-.7,.7,8).map(x=>K2.f(x,.99,.004)),.014,'chr',14,5);
  {const z=K2.f(0,.82,.02)[2],e=new THREE.CylinderGeometry(1,1,.02,28);e.rotateX(Math.PI/2);const a=e.clone();a.scale(.15,.062,1);a.translate(0,.82,z);G.add(a,'chr');const b=e.clone();b.scale(.138,.052,1);b.translate(0,.82,z+.008);G.add(b,'oval');const u=Q.cell(.22,.09,420,-.11,-.045,k=>{rect(k,-.2,-.1,.4,.2,'#123f94');k.save();k.scale(.01,-.01);k.fillStyle='#f4f6f8';k.font='italic 700 7.2px Georgia,serif';k.textAlign='center';k.textBaseline='middle';k.fillText('Ford',0,0);k.restore()});const q=new THREE.PlaneGeometry(.19,.066);q.translate(0,.82,z+.0195);G.add(q,(x,y)=>u(x,y-.82))}
  // lamps: light line on top, two projectors
  for(const s of[-1,1]){G.tube([[.735,.99],[.83,1.012],[.92,1.03]].map(q=>K2.f(s*q[0],q[1],.012)),.011,'lit',10,5);G.tube([[.735,.985],[.77,.93],[.82,.9]].map(q=>K2.f(s*q[0],q[1],.01)),.007,'lit',8,4);for(const[x,y]of[[.81,.955],[.875,.965]]){const p=K2.f(s*x,y,-.004),g=new THREE.SphereGeometry(.027,12,8);g.translate(...p);G.add(g,'chr')}
   mirror(G,s,1.13,1.33,1.24,[.23,.27,.14],'paint',[.95,1.17,1.3]);handle(G,K2,s,.42,1.06);handle(G,K2,s,.02,1.06);G.tube(span(2.24,2.55,4).map(z=>K2.s(s,z,1.075-(z-2.24)*.13,.004)),.008,'lit',8,4);
   G.tube(span(-2.6,1.2,3).map(z=>K2.t(s*.76,z>.5?.5:z,.012)),.011,'gun',12,5);rb(G,.05,.05,2.0,s*.93,.3,0,'blk')}
  for(let j=0;j<3;j++)G.tube(span(-.68,.68,8).map(x=>K2.f(x,.375+j*.05,.004)),.008,j===2?'chr':'gun',12,4);plateBox(G,K2,.555,'BVK-5450');
  rb(G,1.4,.04,.17,0,1.858,-2.7,'paint',-.12);G.box(.34,.018,.012,0,1.845,-2.79,'red');G.tube([[-.3,K2.b(-.3,1.27)[1],K2.b(-.3,1.27,.02)[2]],[.32,1.29,K2.b(.32,1.29,.02)[2]]],.01,'blk',2,4);rb(G,1.7,.07,.12,0,.62,-hl-.03,'blk');{const g=new THREE.ConeGeometry(.03,.07,6);g.scale(.6,1,2);g.translate(0,1.995,-2.2);G.add(g,'blk')}
  return{body:G.build(),wheel:[wheel(r,.24,'ford',-1),wheel(r,.24,'ford',1)],cab:cabin({cowl:[1.8,1.2],dy:.36,dz:.62,sx:.46,hw:.98,zb:-2.45,top:1.95,seat:'dsk',rows:[[-.62,[-.52,0,.52],.48],[-1.66,[-.52,0,.52],.48]],screen:[.36,.2],vents:[-.24,.24],tl:.42,tun:.12,noStick:true,mz:-.08,my:.05}),L:3.5,rear:1.74,hw:1.016,hl,r,AX,wx:hw-.165,WC:[.46,1.24,.92],dy:.36,dz:.62}});
 const plateBox=(G,K2,y,s,x=0)=>{const p=K2.f(x,y,.022),u=Q.cell(.4,.18,420,-.2,-.09,k=>{rect(k,-.3,-.2,.6,.4,'#f1f1ee');k.strokeStyle='#333';k.lineWidth=.004;k.strokeRect(-.187,-.077,.374,.154);text(k,s,0,-.004,.078,'#111')});rb(G,.41,.185,.014,x,y,p[2]-.009,'blk',0,.2);const g=new THREE.PlaneGeometry(.38,.16);g.translate(x,y,p[2]);G.add(g,(X,Y)=>u(X-x,Y-y))};
 // ======================================================= MG HS
 OUT.hs=()=>Q.own(2048,1040,{...EXTRA,fin:'#4c4c4c'},()=>{const hl=2.305,hw=.932,G=new Q.Geo(),AX=[1.375,-1.345],r=.346,ra=.415;
  const top=curve([[hl,.86],[hl-.05,.97],[2.05,1.05],[1.55,1.115],[1.1,1.165],[.72,1.38],[.34,1.56],[-.05,1.635],[-.7,1.645],[-1.25,1.62],[-1.65,1.57],[-1.84,1.49],[-2.0,1.33],[-2.13,1.16],[-2.21,1.09],[-hl+.03,1.03],[-hl,.95]]),belt=curve([[hl,.76],[2.0,.92],[1.0,.99],[-.6,1.045],[-1.7,1.12],[-hl,.88]]),bot=curve([[hl,.37],[2.0,.28],[-2.0,.3],[-hl,.42]]),pl=plan(hl,[.8,.885,.965],[.86,.92]);
  const o={hl,hw,z0:-hl+.03,z1:hl-.05,top,belt:z=>Math.min(belt(z),top(z)-.05),bot,half:z=>hw*pl(z),roofIn:.21,roofH:.5,exp:3.2,sill:.05,step:.2,ends:[0,.03,.08,.16,.3,.5],axles:AX,half1:true,ry:r,ra,bulge:.1,knots:[1.1,.72,.34,-1.65,-1.84,-2.0,-2.13]};
  const side=k=>{const up=z=>Math.min(top(z)-.105,1.53);
   const P=[[1.02,1.03],[.72,1.235],[.4,1.425],[.12,1.505],[-.4,1.53],[-1.0,1.52],[-1.45,1.465],[-1.86,1.26],[-1.68,1.16],[-.9,1.095],[0,1.065]];poly(k,P,BK);line(k,P.slice(0,4),.07,BK);line(k,[...P.slice(6),P[0]],.018,CHR);
   poly(k,[[.93,1.055],[.7,1.22],[.4,1.395],[.13,1.475],[-.12,1.495],[-.14,1.085]],GL);poly(k,[[-.2,1.09],[-.2,1.497],[-.6,1.5],[-1.02,1.48],[-1.1,1.135]],GL);poly(k,[[-1.17,1.145],[-1.1,1.475],[-1.42,1.435],[-1.76,1.255],[-1.64,1.185]],GL);
   line(k,[[.92,1.03],[.9,.9],[.92,.6],[.86,.4],[-.17,.4],[-.17,1.06]],.011);line(k,[[-.17,.4],[-.86,.4],[-.98,.62],[-1.17,.8],[-1.15,1.12]],.011);
   line(k,[[1.72,.93],[.9,.93],[-.2,.915],[-1.2,.93],[-2.1,.98]],.018,'rgba(0,0,0,.2)');line(k,[[.9,.56],[0,.5],[-.95,.56]],.035,'rgba(0,0,0,.18)');k.strokeStyle='rgba(0,0,0,.35)';k.lineWidth=.008;k.beginPath();k.roundRect(-1.72,.9,.16,.16,.03);k.stroke();
   for(const a of AX){k.strokeStyle=TRIM;k.lineWidth=.075;k.beginPath();k.arc(a,r,ra+.032,-.2,Math.PI+.2);k.stroke()}rect(k,-hl,.1,hl*2,.27,TRIM);poly(k,[[.98,.47],[-.95,.47],[-.95,.3],[.98,.3]],TRIM);line(k,[[.95,.4],[-.9,.4]],.016,'#8d8d8d');poly(k,[[-hl-.1,.56],[-2.0,.56],[-1.74,.44],[-1.74,.2],[-hl-.1,.2]],TRIM);
   // lamps
   poly(k,[[hl+.1,.9],[2.12,.945],[1.72,.985],[1.86,.915],[2.1,.85],[hl+.1,.82]],'#101010');poly(k,[[hl+.1,.76],[2.2,.76],[2.05,.53],[2.12,.47],[hl+.1,.45]],BK);poly(k,[[-hl-.1,1.03],[-2.05,1.06],[-1.8,1.05],[-1.95,.95],[-hl-.1,.9]],'#3d0808');line(k,[[-hl-.1,.99],[-2.05,1.02],[-1.88,1.03]],.04,Q.TAILC);rect(k,-hl-.05,.55,.16,.04,'#a01010')};
  const front=k=>{// shield grille, grey fins beside it, slim lamps above, corner vents, wide lower intake
   poly(k,[[-.5,.86],[.5,.86],[.63,.8],[.6,.7],[.42,.55],[.3,.525],[-.3,.525],[-.42,.55],[-.6,.7],[-.63,.8]],BK);
   for(const s of[-1,1]){poly(k,[[s*.655,.8],[s*.8,.785],[s*.8,.68],[s*.6,.5],[s*.47,.53],[s*.63,.7]],'#4c4c4c');poly(k,[[s*.5,.9],[s*.7,.92],[s*1.0,.965],[s*1.0,.83],[s*.68,.82]],'#101010');}
   poly(k,[[-.8,.47],[.8,.47],[.7,.33],[-.7,.33]],BK);rect(k,-1.1,.1,2.2,.22,TRIM);line(k,[[-.52,.93],[0,.945],[.52,.93]],.012)};
  const back=k=>{for(const s of[-1,1]){poly(k,[[s*1.0,1.05],[s*.62,1.035],[s*.4,.99],[s*.5,.93],[s*.7,.9],[s*1.0,.88]],'#3d0808');line(k,[[s*1.0,1.02],[s*.66,1.005],[s*.47,.965]],.046,Q.TAILC);line(k,[[s*1.0,.912],[s*.72,.922]],.026,Q.TAILC);rect(k,s*.76-.045,.948,.09,.02,'#d8d6cf',.006);rect(k,s*.76-.1,.5,.2,.04,'#a51212')}
   rect(k,-.44,.972,.88,.016,CHR);line(k,[[-.66,1.14],[-.62,.66],[.62,.66],[.66,1.14]],.012);rect(k,-.26,.7,.52,.19,'#262626',.02);rect(k,-1.1,.1,2.2,.46,TRIM);line(k,[[-1,.57],[1,.57]],.012);rect(k,-.42,.3,.84,.1,'#5a5a5a',.02);plate(k,0,.795,'BQY-4610');text(k,'HS',.5,.76,.07,CHR);text(k,'MG',-.5,.76,.07,CHR)};
  const topv=k=>{poly(k,wsPoly(o,1.08,.3,1.08),BK);poly(k,wsPoly(o,1.03,.35,.88),GL);for(const s of[.36,-.28])line(k,[[1.12,s],[1.0,s+.55]],.016,'#060606');poly(k,wsPoly(o,.12,-1.05,.74),'#0b0b0b');poly(k,wsPoly(o,.07,-.42,.7),GL);poly(k,wsPoly(o,-1.72,-2.12,.91),BK);poly(k,wsPoly(o,-1.76,-2.08,.84),GL);
   for(const s of[-1,1]){line(k,[[1.14,s*.79],[1.6,s*.8],[2.2,s*.66]],.012);line(k,[[1.14,s*.42],[2.15,s*.3]],.035,'rgba(0,0,0,.15)')}line(k,[[1.13,-.78],[1.15,0],[1.13,.78]],.035,TRIM)};
  panels(o,240,1.68,{side,front,back,top:topv});Q.loft(G,o,QN==='low'?1:0);const K2=skin(G);
  // grille of upright flames: each bar bends outward and is thick at the top
  for(let i=-10;i<=10;i++){const x=i*.052,yb=.545+Math.max(0,Math.abs(x)-.3)*.55,yt=.845-Math.max(0,Math.abs(x)-.44)*.35;if(yt-yb<.06)continue;const P=span(0,1,4).map(t=>K2.f(x*(1+.1*t)+Math.sin(t*3.14)*.012*Math.sign(i),yb+(yt-yb)*t,.008));G.tube(P,.0085,Math.abs(i)%2?'gun':'dark',6,5)}
  G.tube([[-.5,.862],[-.63,.8],[-.6,.7],[-.42,.55],[-.3,.523],[0,.515],[.3,.523],[.42,.55],[.6,.7],[.63,.8],[.5,.862]].map(q=>K2.f(q[0],q[1],.004)),.009,'blk',44,5);G.tube(span(-.5,.5,8).map(x=>K2.f(x,.866,.004)),.011,'chr',14,5);
  const badge=(p,dir,R)=>{const e=new THREE.CylinderGeometry(R,R,.02,8);e.rotateY(Math.PI/8);e.rotateX(Math.PI/2);e.translate(...p);G.add(e,'chr');const u=Q.cell(.2,.2,360,-.1,-.1,k=>{rect(k,-.2,-.2,.4,.4,'#b9bfc4');poly(k,span(0,7,7).map(i=>[Math.cos(i*.7854+.3927)*.088,Math.sin(i*.7854+.3927)*.088]),'#1b1b1b');text(k,'MG',0,-.003,.075,'#e6e8ea')}),q=new THREE.CircleGeometry(R*.97,8,Math.PI/8);if(dir<0)q.rotateY(Math.PI);q.translate(p[0],p[1],p[2]+dir*.0112);G.add(q,(x,y)=>u((x-p[0])*dir/R*.1,(y-p[1])/R*.1))};
  badge(K2.f(0,.785,.022),1,.08);badge(K2.b(0,.99,.008),-1,.062);plateBox(G,K2,.595,'BQY-4610');
  for(const s of[-1,1]){// lamps: three blocks under a light line; fin edge and lit slot in the corner
   for(let i=0;i<3;i++){const x=.6+i*.075,p=K2.f(s*x,.872+i*.008,.004);rb(G,.05,.034,.03,p[0],p[1],p[2]-.01,'chr',0,.25);G.box(.034,.02,.004,p[0],p[1],p[2]+.007,'lit')}G.tube([[.52,.902],[.64,.914],[.735,.925]].map(q=>K2.f(s*q[0],q[1],.008)),.008,'lit',10,5);G.tube(span(1.86,2.16,4).map(z=>K2.s(s,z,.968-(z-1.8)*.09,.004)),.007,'lit',8,4);
   G.tube([[.655,.8],[.725,.79],[.725,.63],[.6,.5],[.48,.528]].map(q=>K2.f(s*q[0],q[1],.004)),.007,'chr',18,4);G.tube([[2.17,.73],[2.12,.62],[2.08,.55]].map(q=>K2.s(s,q[0],q[1],.004)),.007,'lit',8,4);
   mirror(G,s,1.04,1.14,.78,[.22,.15,.13],'blk',[.88,1.03,.84]);handle(G,K2,s,.02,.965);handle(G,K2,s,-1.0,.975);
   G.tube([...span(-1.4,.2,5)].map(z=>K2.t(s*.62,z,z<-1.3||z>.1?.012:.045)),.014,'slv',18,6);
   {const g=new RoundedBoxGeometry(.17,.055,.07,2,.018);g.translate(s*.6,.365,-hl+.05);G.add(g,'chr');G.box(.14,.032,.008,s*.6,.365,-hl+.013,'blk2')}rb(G,.05,.05,1.7,s*.86,.3,0,'blk')}
  for(let j=0;j<2;j++)G.tube(span(-.7,.7,8).map(x=>K2.f(x,.37+j*.055,.003)),.008,'gun',12,4);
  rb(G,1.12,.035,.24,0,1.525,-1.85,'paint',-.2);G.box(.3,.016,.01,0,1.498,-1.972,'red');{const g=new THREE.ConeGeometry(.032,.075,6);g.scale(.6,1,2);g.translate(0,1.665,-1.05);G.add(g,'blk')}
  return{body:G.build(),wheel:[wheel(r,.235,'mg',-1),wheel(r,.235,'mg',1)],cab:cabin({cowl:[1.16,1.1],dy:.13,dz:0,sx:.38,hw:.9,zb:-1.75,top:1.62,seat:'seat',dash:'dsk',rows:[[-1.08,[-.42,0,.42],.42]],screen:[.28,.15],vents:[-.2,.2]}),L:2.72,rear:1.345,hw:.938,hl,r,AX,wx:hw-.16,WC:[.38,1.01,.3],dy:.13,dz:0}});
 return OUT})();
