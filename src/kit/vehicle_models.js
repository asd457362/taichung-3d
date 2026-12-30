await LOAD.step(.7,'安排車流');
// ---------- kit：車輛模型（轎車、休旅、小車、貨車、市區公車、國道客運、機車） ----------
// 車身是沿車長方向放樣的圓滑曲面（含輪拱開口），正面／背面／側面／頂面各投影到一張共用圖集。
// 圖集規則：透明＝車漆（用 instanceColor 上色），有畫的地方蓋在車漆上（玻璃、車燈、車門縫、車牌、輪框）。
// 一種車只有一個網格、所有車共用一個材質，所以每種車每級 LOD 只要一次 draw call。
// 座標：+z 前進方向，y 向上，公尺；右側（靠人行道、車門側）是 -x。
const VEH=(()=>{
 let AT=2048,AH=4096,K;const SCL={high:1,mid:.75,low:.5}[QN],CV=cvNew(AT*SCL,AH*SCL),cv=CV[0];K=CV[1];K.scale(SCL,SCL);
 let sx=0,sy=0,sh=0;// shelf packer
 // cell of w×h metres at ppm px/m. draw(k) works in metres with y up, origin at (x0,y0). Returns uv(x,y).
 function cell(w,h,ppm,x0,y0,draw,mirrored){const W=AT,H=AH;flip=mirrored?-1:1;const pw=Math.ceil(w*ppm),ph=Math.ceil(h*ppm);if(sx+pw+8>AT){sx=0;sy+=sh;sh=0}const px=sx+4,py=sy+4;sx+=pw+8;sh=Math.max(sh,ph+8);if(sy+sh>AH)console.warn('vehicle atlas full',sy+sh);
  K.save();K.beginPath();K.rect(px-3,py-3,pw+6,ph+6);K.clip();K.translate(px,py+ph);K.scale(ppm,-ppm);K.translate(-x0,-y0);draw(K);K.restore();
  return(x,y)=>[(px+(x-x0)*ppm)/W,1-(py+ph-(y-y0)*ppm)/H]}
 const GL='#131f2c',RUB='#161616',GREY='#5a5a5a',CHR='#b9bfc4',HEAD='#fff3c0',TAILC='#c81414',AMB='#ff9a1f',SEAM='rgba(10,10,12,.62)';
 const poly=(k,P,f)=>{k.fillStyle=f;k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](p[0],p[1]));k.closePath();k.fill()};
 const line=(k,P,w=.012,c=SEAM)=>{k.strokeStyle=c;k.lineWidth=w;k.lineJoin='round';k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](p[0],p[1]));k.stroke()};
 const rect=(k,x,y,w,h,f,r=0)=>{k.fillStyle=f;k.beginPath();k.roundRect(x,y,w,h,r);k.fill()};
 let flip=1;// -1 while drawing a panel that is seen mirrored (left side, rear), so lettering reads the right way round
 const text=(k,s,x,y,h,f,bold=1)=>{k.save();k.translate(x,y);k.scale(.01*flip,-.01);k.fillStyle=f;k.font=`${bold?'bold ':''}${h*100}px "Noto Sans TC","Microsoft JhengHei",Arial,sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText(s,0,0);k.restore()};
 const plate=(k,x,y,s)=>{rect(k,x-.19,y-.08,.38,.16,'#f1f1ee',.015);text(k,s,x,y-.005,.074,'#111')};
 const solid={},SOLIDS={blk:RUB,dark:'#282828',grey:GREY,chr:CHR,wht:'#eceeef',gls:GL,red:TAILC,amb:AMB,lit:HEAD,skin:'#c99775',jean:'#35373b',seat:'#1b1b1c',under:'#0c0c0d',roof:'#85786c'},solids=L=>{for(const n in L)solid[n]=cell(.1,.1,120,0,0,k=>rect(k,-.1,-.1,.4,.4,L[n]))};solids(SOLIDS);
 let paintUV=cell(.1,.1,120,0,0,()=>{});
 // wheel face: tyre wall, alloy spokes, dark gaps, hub. steel=true: bus/truck steel wheel with hand holes
 const wheelCell=(n,steel)=>cell(2,2,68,-1,-1,k=>{const disc=(r,f)=>{k.fillStyle=f;k.beginPath();k.arc(0,0,r,0,7);k.fill()};disc(1.2,RUB);k.strokeStyle='#2b2b2b';k.lineWidth=.03;k.beginPath();k.arc(0,0,.84,0,7);k.stroke();
  if(steel){disc(.62,'#a9adb0');disc(.55,'#8d9295');for(let i=0;i<8;i++){const a=i*.785;k.fillStyle='#1c1d1e';k.beginPath();k.ellipse(Math.cos(a)*.42,Math.sin(a)*.42,.07,.05,a,0,7);k.fill()}disc(.24,'#b9bdc0');for(let i=0;i<8;i++){const a=i*.785+.39;k.fillStyle='#4a4d50';k.beginPath();k.arc(Math.cos(a)*.2,Math.sin(a)*.2,.03,0,7);k.fill()}disc(.12,'#6b6f73')}
  else{disc(.68,'#c4c8cb');disc(.63,'#1e2022');k.lineCap='round';for(let i=0;i<n;i++){const a=i*6.283/n;for(const d of[-.13,.13]){k.strokeStyle='#bcc1c5';k.lineWidth=.085;k.beginPath();k.moveTo(Math.cos(a)*.12,Math.sin(a)*.12);k.lineTo(Math.cos(a+d)*.64,Math.sin(a+d)*.64);k.stroke()}}disc(.17,'#a7acb0');disc(.08,'#5a5e62')}});
 const uvAlloy=wheelCell(5),uvSteel=wheelCell(0,true);
 // ---- geometry collector (indexed per quad group, normals supplied) ----
 class Geo{constructor(){this.p=[];this.n=[];this.u=[]}
  tri(a,b,c,na,nb,nc,ua,ub,uc){this.p.push(...a,...b,...c);this.n.push(...na,...nb,...nc);this.u.push(...ua,...ub,...uc)}
  add(g,uv){// three geometry with one flat atlas colour, or uv = function(x,y,z,nx,ny,nz)
   g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,f=typeof uv==='string'?(()=>{const q=solid[uv]?solid[uv](.05,.05):paintUV(.05,.05);return()=>q})():uv;
   for(let i=0;i<P.count;i++){const a=[P.getX(i),P.getY(i),P.getZ(i)],b=[N.getX(i),N.getY(i),N.getZ(i)];this.p.push(...a);this.n.push(...b);this.u.push(...f(...a,...b))}return this}
  box(w,h,d,x,y,z,uv='blk',rx=0){const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(x,y,z);return this.add(g,uv)}
  tube(pts,r,uv='blk',seg=8,sides=5){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,sides),uv)}
  build(){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g=mergeVertices(g,1e-4);g.computeBoundingSphere();return g}}
 // monotone cubic through [z,v] knots (z descending or ascending)
 const curve=KN=>{const P=[...KN].sort((a,b)=>a[0]-b[0]),n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return z=>{if(z<=P[0][0])return P[0][1];if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(z-P[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*P[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*P[i+1][1]+(t3-t2)*h*m[i+1]}};
 // body loft. o: {z0,z1 (rear, front), top, belt, bot, half (plan half width), roofIn, exp, axles, ry, ra, lean(y), bulge, uv:{L,R,F,B,T}}; lod 0 | 1
 function loft(G,o,lod){const nl=lod?2:6,nu=lod?3:8,A=[];
  for(const e of o.ends||[0,.05,.14,.3,.5])A.push(o.z0+e,o.z1-e);const stp=lod?o.stepFar||.8:o.step||.36;for(let z=o.z0+.5+stp;z<o.z1-.5;z+=stp)A.push(z);
  for(const ax of o.axles)for(const c of lod?[-1,-.7,0,.7,1]:[-1,-.97,-.85,-.62,-.32,0,.32,.62,.85,.97,1])A.push(ax+c*o.ra);
  (o.knots||[]).forEach(z=>A.push(z));A.sort((a,b)=>a-b);const Z=A.filter((z,i)=>i===0||z-A[i-1]>.012);
  const sec=z=>{let yl=o.bot(z);for(const ax of o.axles){const d=Math.abs(z-ax);if(d<o.ra-.001)yl=Math.max(yl,o.ry+Math.sqrt(o.ra*o.ra-d*d))}const b=o.belt(z),tp=o.top(z),w=o.half(z),P=[],ro=o.roofIn;
   for(let k=0;k<=nl;k++){const t=k/nl,y=yl+(b-yl)*t,q=(y-o.bot(z))/(b-o.bot(z));P.push([w*(1-(o.sill??.045)*(1-q)**2.4-.02*q**3),y])}
   for(let k=1;k<=nu;k++){const th=k/nu*Math.PI/2,e=2/(o.exp||3.4),y=b+(tp-b)*Math.pow(Math.sin(th),e),x=k===nu?0:Math.pow(Math.cos(th),e)*(w*.98-ro*Math.min(1,(y-b)/(o.roofH||.5)));P.push([x,y])}return P};
  const V=[],I=[],N2=nl+nu+1,row=2*N2-1,idx=(i,j)=>i*row+j;
  Z.forEach(z=>{const P=sec(z);for(let j=0;j<row;j++){const s=j<N2?-1:1,q=P[j<N2?j:row-1-j];let zz=z;if(o.lean){const f=(z-(o.z1-.6))/.6,r=((o.z0+.6)-z)/.6;if(f>0)zz+=o.lean(q[1])*f*f;if(r>0&&o.leanB)zz-=o.leanB(q[1])*r*r}V.push([s*q[0],q[1],zz])}});
  for(let i=0;i<Z.length-1;i++)for(let j=0;j<row-1;j++){const a=idx(i,j),b=idx(i+1,j),c=idx(i+1,j+1),d=idx(i,j+1);I.push([a,b,c],[a,c,d])}
  // end caps: rows across the section, bulging toward the middle
  const cap=(i,dir)=>{const cols=lod?2:6,R=[];for(let j=0;j<N2;j++){const l=V[idx(i,j)],w=Math.abs(l[0]),r=[idx(i,j)];if(j<N2-1)for(let c=1;c<cols;c++){const u=-1+2*c/cols;V.push([w*u,l[1],l[2]+dir*(o.bulge||.06)*(1-u*u)*Math.min(1,w/.6)]);r.push(V.length-1)}r.push(idx(i,row-1-j));R.push(r)}
   for(let j=0;j<N2-1;j++){const a=R[j],b=R[j+1],tip=b.length===2;for(let c=0;c<cols;c++){const p=a[c],q=a[c+1],r2=tip?b[0]:b[c],s=tip?b[0]:b[c+1];const T=dir>0?[[p,q,s],[p,s,r2]]:[[p,s,q],[p,r2,s]];T.forEach(t=>{if(new Set(t).size===3)I.push(t)})}}};
  cap(Z.length-1,1);cap(0,-1);
  // smooth normals, then per-face projection to an atlas panel
  const N=V.map(()=>[0,0,0]),fn=I.map(([a,b,c])=>{const A=V[a],B=V[b],C2=V[c],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C2[0]-A[0],C2[1]-A[1],C2[2]-A[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let i=0;i<3;i++)N[q][i]+=n[i];return n});
  N.forEach(n=>{const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l});
  I.forEach((t,i)=>{const n=fn[i],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);if(ax+ay+az<1e-9)return;const pn=ax>=ay*.9&&ax>=az?(n[0]<0?'R':'L'):az>=ay*(o.fz||1.4)?(n[2]>0?'F':'B'):'T',f=o.uv[pn]||(()=>paintUV(.05,.05));
   const U=t.map(q=>pn==='T'?f(V[q][2],V[q][0]):pn==='F'||pn==='B'?f(V[q][0],V[q][1]):f(V[q][2],V[q][1]));G.tri(...t.map(q=>V[q]),...t.map(q=>N[q]),...U)});
  // sill / wheel-arch lip turned inward, so the shell has thickness; and a dark floor
  if(!lod){const uL=solid.blk(.05,.05);for(let i=0;i<Z.length-1;i++)for(const s of[0,row-1]){const a=V[idx(i,s)],b=V[idx(i+1,s)],sg=Math.sign(a[0]),a2=[a[0]-sg*.16,a[1],a[2]],b2=[b[0]-sg*.16,b[1],b[2]],n=[0,-1,0];G.tri(a,b,b2,n,n,n,uL,uL,uL);G.tri(a,b2,a2,n,n,n,uL,uL,uL);G.tri(b,a,b2,n,n,n,uL,uL,uL);G.tri(b2,a,a2,n,n,n,uL,uL,uL)}}
  const hw=o.half(0)*.93,yb=o.bot(0);G.box(hw*2,.05,o.z1-o.z0-.3,0,yb+.05,(o.z0+o.z1)/2,'under');
  for(const ax of o.axles){const g=new THREE.CylinderGeometry(o.ra+.02,o.ra+.02,hw*2-(o.well||.44),lod?8:14,1,false,0,o.half1?Math.PI:Math.PI*2);g.rotateZ(Math.PI/2);g.translate(0,o.ry,ax);G.add(g,'under')}}
 // tyre + textured wheel face
 function wheel(G,x,y,z,r,w,uvf,lod){const s=Math.sign(x)||1,n=lod?9:20,b=lod?0:.022;const prof2=lod?[[r,-w/2],[r,w/2]]:[[r-b*2,-w/2],[r,-w/2+b],[r,w/2-b],[r-b*2,w/2]];const g=new THREE.LatheGeometry(prof2.map(q=>new THREE.Vector2(...q)),n);g.rotateZ(-Math.PI/2*s);g.translate(x,y,z);G.add(g,'blk');
  const c=new THREE.CircleGeometry(r-b*2,n);c.rotateY(s*Math.PI/2);c.translate(x+s*(w/2-.004),y,z);G.add(c,(X,Y,Zz)=>uvf((Zz-z)/r,(Y-y)/r))}
 // low quality has no shadow map: a dark patch on the road keeps vehicles from floating
 const patch=(G,w,l)=>{if(QN==='low'){const g=new THREE.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);g.translate(0,.012,0);G.add(g,'dark')}};
 // ---- passenger cars ----
 const CARS={
  sedan:{L:4.62,W:1.78,ax:[1.36,-1.34],r:.325,ra:.385,top:[[2.31,.66],[2.24,.76],[2.0,.845],[1.5,.93],[1.02,1.0],[.62,1.2],[.22,1.385],[-.25,1.455],[-.8,1.435],[-1.25,1.31],[-1.72,1.09],[-2.05,1.045],[-2.25,1.0],[-2.31,.92]],belt:[[2.31,.56],[2.1,.7],[1.0,.88],[-.8,.95],[-1.8,.97],[-2.31,.82]],bot:[[2.31,.25],[2.0,.19],[-2.0,.21],[-2.31,.32]],win:[.98,-1.52],doors:[.88,-.1,-1.06],ws:[1.0,.3],rw:[-.88,-1.66],roofIn:.2},
  suv:{L:4.6,W:1.86,ax:[1.38,-1.3],r:.365,ra:.435,top:[[2.3,.84],[2.22,.96],[1.95,1.05],[1.45,1.12],[1.12,1.17],[.75,1.4],[.4,1.6],[-.1,1.69],[-1.2,1.68],[-1.85,1.6],[-2.12,1.32],[-2.25,1.08],[-2.3,.98]],belt:[[2.3,.72],[2.0,.88],[1.0,1.03],[-1,1.09],[-2.0,1.12],[-2.3,.9]],bot:[[2.3,.36],[2.0,.27],[-2.0,.27],[-2.3,.4]],win:[1.0,-1.86],doors:[.86,-.14,-1.02],ws:[1.12,.42],rw:[-1.88,-2.16],roofIn:.17},
  hatch:{L:3.92,W:1.69,ax:[1.22,-1.23],r:.305,ra:.365,top:[[1.96,.72],[1.9,.82],[1.65,.92],[1.25,1.0],[1.0,1.06],[.65,1.27],[.3,1.44],[-.15,1.5],[-.95,1.47],[-1.5,1.36],[-1.8,1.1],[-1.92,.95],[-1.96,.86]],belt:[[1.96,.62],[1.7,.77],[1.0,.93],[-.8,.99],[-1.6,1.02],[-1.96,.8]],bot:[[1.96,.26],[1.7,.2],[-1.7,.21],[-1.96,.33]],win:[.94,-1.52],doors:[.82,-.16,-.98],ws:[1.02,.32],rw:[-1.52,-1.84],roofIn:.17}};
 const PL_NO=['BKR-5281','AVE-7703','BLT-0936'];
 function carSpec(kind,ki){const c=CARS[kind],hl=c.L/2,hw=c.W/2,top=curve(c.top),belt=curve(c.belt),bot=curve(c.bot),plan=curve([[hl,.84],[hl-.12,.915],[hl-.4,.975],[hl-.9,1],[-hl+.8,1],[-hl+.35,.97],[-hl+.1,.92],[-hl,.86]]),suv=kind==='suv',hat=kind==='hatch';
  const H=suv?1.8:1.6,ppm=132,wz=[];// window band outline follows the roof curve
  const side=k=>{const[z1,z2]=c.win,up=[],dn=[];for(let i=0;i<=30;i++){const z=z1+(z2-z1)*i/30;up.push([z,Math.max(belt(z)+.035,top(z)-(suv?.115:.1))]);dn.push([z,belt(z)+.035])}
   poly(k,[...up,...dn.reverse()],GL);line(k,[...up],.018,'#101112');line(k,dn,.02,suv?'#101112':CHR);
   const[d0,d1,d2]=c.doors,gt=z=>top(z)-.09;
   // pillars and door seams
   rect(k,d1-.045,belt(d1)-.02,.09,gt(d1)-belt(d1)+.03,'#0b0c0d');line(k,[[d2-(suv?.12:.05),belt(d2)+.03],[d2-(suv?.12:.05)-.02,gt(d2)]],suv?.1:.05,suv?'#0b0c0d':'#0b0c0d');
   const yb=bot(0)+.12;line(k,[[d0-.02,belt(d0)],[d0+.03,.62],[d0-.03,yb],[d1,yb],[d1,belt(d1)]]);line(k,[[d1,yb],[d2+.22,yb],[d2+.0,.5+(suv?.12:0)],[d2-.13,.72+(suv?.14:0)],[d2-.12,belt(d2)]]);
   for(const z of[d1+.2,d2+.1]){const y=belt(z)-.13;rect(k,z-.1,y-.02,.2,.045,'rgba(0,0,0,.35)',.02);rect(k,z-.095,y-.005,.19,.026,CHR,.012)}
   line(k,[[hl-.55,belt(hl-.55)-.04],[0,belt(0)-.17],[-hl+.4,belt(-hl+.4)-.1]],.014,'rgba(0,0,0,.18)');line(k,[[1.1,.42],[0,.4],[-1,.43]],.03,'rgba(0,0,0,.16)');
   if(suv){k.strokeStyle='#232425';k.lineWidth=.07;for(const a of c.ax){k.beginPath();k.arc(a,c.r,c.ra+.035,0,Math.PI);k.stroke()}rect(k,-hl,bot(0)-.1,c.L,.2,'#232425')}
   else rect(k,-1,bot(0)-.05,2,.075,'rgba(15,15,16,.8)');
   rect(k,-1.0-(suv?.06:0),belt(-1)-.0,.001,.001,GL);// fuel cap
   k.strokeStyle='rgba(0,0,0,.3)';k.lineWidth=.008;k.strokeRect(-1.52,belt(-1.5)-.24,.16,.16);
   // lamps wrap round the corners
   poly(k,[[hl+.05,belt(hl)+.02],[hl-.34,belt(hl-.34)-.0],[hl-.42,belt(hl-.4)-.035],[hl+.05,belt(hl)-.12]],'#22272b');poly(k,[[hl+.05,belt(hl)-.0],[hl-.25,belt(hl-.25)-.03],[hl-.28,belt(hl-.25)-.05],[hl+.05,belt(hl)-.09]],HEAD);
   poly(k,suv||hat?[[-hl-.05,1.12],[-hl+.22,1.12],[-hl+.2,.86],[-hl-.05,.84]]:[[-hl-.05,.95],[-hl+.36,.96],[-hl+.28,.8],[-hl-.05,.79]],TAILC)};
  const yL=belt(hl)-.02,front=k=>{// grille, lamps, bumper intake, plate
   const gy=yL-.13;poly(k,[[-.5,yL+.02],[.5,yL+.02],[.42,gy-.04],[-.42,gy-.04]],'#111213');for(let i=0;i<4;i++)line(k,[[-.45,yL-i*.042],[.45,yL-i*.042]],.01,'#4a4e52');rect(k,-.07,yL-.09,.14,.08,CHR,.03);
   for(const s of[-1,1]){poly(k,[[s*.5,yL+.035],[s*(hw+.1),yL+.1],[s*(hw+.1),yL-.1],[s*.52,yL-.075]],'#22272b');poly(k,[[s*.54,yL+.015],[s*(hw+.1),yL+.065],[s*(hw+.1),yL-.045],[s*.56,yL-.045]],HEAD);line(k,[[s*.72,yL+.03],[s*.72,yL-.05]],.02,'#5b636a');rect(k,s*.68-.11,gy-.24,.22,.07,'#d8d9d2',.03)}
   poly(k,[[-.62,gy-.12],[.62,gy-.12],[.5,gy-.3],[-.5,gy-.3]],'#151617');line(k,[[-hw,gy-.09],[hw,gy-.09]],.008);rect(k,-hw,bot(hl)-.1,c.W,.13,suv?'#232425':'#1b1c1d');plate(k,0,gy-.13,PL_NO[ki])};
  const yT=suv?1.0:hat?.98:.87,back=k=>{for(const s of[-1,1]){if(suv||hat)poly(k,[[s*(hw+.1),yT+.14],[s*.56,yT+.12],[s*.58,yT-.12],[s*(hw+.1),yT-.16]],TAILC);else poly(k,[[s*(hw+.1),yT+.09],[s*.42,yT+.075],[s*.46,yT-.05],[s*(hw+.1),yT-.08]],TAILC);rect(k,s*.66-.09,yT-.07,.18,.045,'#e9e3dc',.01)}
   line(k,[[-.56,yT+.2],[-.56,yT-.2],[.56,yT-.2],[.56,yT+.2]],.012);rect(k,-.3,yT+.03,.6,.03,CHR);line(k,[[-hw,.6],[hw,.6]],.01);rect(k,-hw,bot(-hl)-.12,c.W,.2,'#1c1d1e');for(const s of[-1,1])rect(k,s*.7-.09,.42,.18,.04,'#a51212');plate(k,0,suv||hat?yT-.05:yT-.02,PL_NO[ki])};
  const topv=k=>{const gw=z=>(hw*.98-c.roofIn*Math.min(1,Math.max(0,top(z)-belt(z)-.03)/.42));const[a,b]=c.ws,[d,e]=c.rw,trap=(p,q,m)=>{const P=[];for(let i=0;i<=8;i++){const z=p+(q-p)*i/8;P.push([z,gw(z)*m])}return[...P,...[...P].reverse().map(([z,w])=>[z,-w])]};
   poly(k,trap(a,b,.9),GL);line(k,trap(a,b,.9).concat([[a,gw(a)*.9]]),.02,'#0e0f10');for(const s of[.35,-.25])line(k,[[a+.02,s],[a-.1,s+.5]],.014,'#0a0a0a');
   poly(k,trap(d,e,.88),GL);line(k,trap(d,e,.88).concat([[d,gw(d)*.88]]),.02,'#0e0f10');
   for(const s of[-1,1]){line(k,[[a+.05,s*(hw-.14)],[hl-.3,s*(hw-.22)]]);line(k,[[a,s*.42],[hl-.2,s*.36]],.02,'rgba(0,0,0,.12)')}line(k,[[a+.05,hw-.14],[a+.05,-hw+.14]],.03,'#141516');line(k,[[hl-.2,-hw+.25],[hl-.17,0],[hl-.2,hw-.25]]);if(!suv&&!hat)line(k,[[e-.03,hw-.2],[-hl+.08,hw-.24]]),line(k,[[e-.03,-hw+.2],[-hl+.08,-hw+.24]]);
   if(suv)for(const s of[-1,1])line(k,[[.1,s*(hw-.27)],[-1.6,s*(hw-.27)]],.035,'#1d1f21')};
  const S1=cell(c.L+.12,H,ppm,-hl-.06,.1,side),F1=cell(c.W+.1,H,ppm,-hw-.05,.1,front),B1=cell(c.W+.1,H,ppm,-hw-.05,.1,back,true),T1=cell(c.L+.12,c.W+.1,ppm*.8,-hl-.06,-hw-.05,topv);
  return{z0:-hl+.04,z1:hl-.04,top,belt:z=>Math.min(belt(z),top(z)-.05),bot,half:z=>hw*plan(z),roofIn:c.roofIn,exp:3.1,axles:c.ax,ry:c.r,ra:c.ra,bulge:.07,knots:c.top.map(t=>t[0]).filter(z=>Math.abs(z)<hl-.1),uv:{L:S1,R:S1,F:F1,B:B1,T:T1},c,hw,hl}}
 const taxiSign=cell(.62,.24,300,-.31,0,k=>{rect(k,-.4,-.1,1,.5,'#fff3c0');text(k,'TAXI',0,.11,.17,'#16407c')});
 const SPEC={};['sedan','suv','hatch'].forEach((k,i)=>SPEC[k]=carSpec(k,i));
 // part: none = everything in one mesh (traffic, parked); 'body' = without wheels (the player's car turns them itself)
 function car(kind,lod,part){const G=new Geo(),o=SPEC[kind==='taxi'?'sedan':kind],c=o.c;loft(G,o,lod);
  if(!part)for(const s of[-1,1])for(const z of c.ax)wheel(G,s*(o.hw-.125),c.r,z,c.r,.215,uvAlloy,lod);
  if(!lod){for(const s of[-1,1]){const z=c.doors[0]-.1,y=o.belt(z)+.1,g=new THREE.SphereGeometry(.12,10,7);g.scale(.85,.6,.55);g.translate(s*(o.hw+.09),y,z);G.add(g,'paint');G.box(.15,.03,.05,s*(o.hw-.01),y-.05,z,'blk');G.box(.17,.1,.012,s*(o.hw+.09),y,z-.065,part?'chr':'gls')}
   const ex=new THREE.CylinderGeometry(.03,.03,.14,8);ex.rotateX(Math.PI/2);ex.translate(-.5,.27,-o.hl+.02);G.add(ex,'chr');if(kind==='suv'||kind==='hatch'){G.box(o.hw*1.35,.03,.2,0,o.top(kind==='suv'?-1.8:-1.42)+.005,(kind==='suv'?-1.9:-1.55),'paint',-.12)}
   const an=new THREE.ConeGeometry(.035,.09,6);an.scale(.6,1,1.8);an.translate(0,o.top(-.95)+.03,-.95);G.add(an,'blk')}
  if(kind==='taxi'){const g=new THREE.BoxGeometry(.62,.2,.2);const y=o.top(-.2)+.1;g.translate(0,y,-.2);G.add(g,(x,Y,z,nx,ny,nz)=>Math.abs(nz)>.5?taxiSign(nz>0?x:-x,Y-y+.12):solid.lit(.05,.05));G.box(.66,.03,.24,0,y-.1,-.2,'blk')}
  if(!part)patch(G,c.W+.25,c.L+.2);return G.build()}
 const carWheel=(kind,s)=>{const G=new Geo(),c=SPEC[kind].c;wheel(G,s*1e-6,0,0,c.r,.215,uvAlloy,0);return G.build()};// s = side, centred on the axle end
 // cabin of the player's car: seats, dashboard, centre console, floor, door cards. The steering wheel is separate
 function cabin(kind){const G=new Geo(),o=SPEC[kind],hw=o.hw-.16,rb=(w,h,d,x,y,z,uv,rx=0)=>{const g=new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.32);if(rx)g.rotateX(rx);g.translate(x,y,z);G.add(g,uv)};
  G.box(hw*2,.04,2.75,0,.3,-.2,'under');
  for(const s of[-1,1]){rb(.5,.17,.52,s*.37,.41,-.1,'grey',-.12);rb(.48,.62,.15,s*.37,.75,-.42,'grey',-.24);rb(.26,.17,.09,s*.37,1.14,-.5,'grey',-.16);for(const q of[-1,1]){rb(.08,.12,.48,s*.37+q*.23,.44,-.1,'seat',-.12);rb(.08,.5,.15,s*.37+q*.21,.72,-.4,'seat',-.24)}
   rb(.05,.42,2.1,s*(o.hw-.1),.62,-.2,'seat');rb(.1,.05,.42,s*(o.hw-.16),.72,-.05,'grey')}
  rb(hw*2,.19,.5,0,.4,-1.08,'grey');rb(hw*2,.6,.16,0,.73,-1.4,'grey',-.3);for(const x of[-.45,0,.45])rb(.24,.14,.08,x,1.05,-1.5,'grey',-.2);
  rb(hw*2+.04,.17,.5,0,.86,.86,'seat',.1);rb(hw*2,.26,.24,0,.7,.76,'seat',-.35);rb(.4,.13,.24,.37,.945,.74,'blk',.12);G.box(.3,.075,.004,.37,.955,.615,'gls',.25);rb(.26,.16,.02,0,.93,.66,'blk',.2);G.box(.225,.125,.004,0,.932,.648,'gls',.2);
  rb(.26,.2,1.0,0,.44,.18,'seat');G.box(.03,.11,.03,0,.59,.22,'chr',-.2);rb(.05,.05,.06,0,.65,.2,'blk');for(const s of[-1,1])G.box(.13,.045,.02,s*.55,.83,.625,'blk');
  rb(.2,.055,.025,0,1.255,.44,'blk');for(const x of[.3,.45])G.box(.06,.1,.02,x,.42,.98,'blk',.5);return G.build()}
 // open-face helmet (3/4) around a head centred on the origin, facing +z
 function openHelmet(){const G=new Geo(),R=[.137,.15,.158],nA=48,nT=12,sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  // each meridian runs from the crown to its own edge: brow in front, below the ear at the sides, nape behind
  const end=f=>1.2+1.02*sm(.95,1.22,f)-.12*sm(2.2,3.1,f),at=(i,j)=>{const f=i/nA*2*Math.PI-Math.PI,t=j/nT*end(Math.abs(f));return[Math.sin(t)*Math.sin(f),Math.cos(t),Math.sin(t)*Math.cos(f)]};
  const mk=(m,uv,sg)=>{const P=[],N=[],I=[];for(let i=0;i<=nA;i++)for(let j=0;j<=nT;j++){const q=at(i,j);P.push(q[0]*R[0]*m,q[1]*R[1]*m,q[2]*R[2]*m);N.push(q[0]*sg,q[1]*sg,q[2]*sg);if(i<nA&&j<nT){const a=i*(nT+1)+j,b=a+1,c=a+nT+1,d=c+1;sg>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);G.add(g,uv)};
  mk(1,'paint',1);mk(.92,'seat',-1);{const E=[];for(let i=0;i<nA;i++){const q=at(i,nT);E.push(new THREE.Vector3(q[0]*R[0]*.965,q[1]*R[1]*.965,q[2]*R[2]*.965))}G.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E,true),96,.0075,6,true),'blk')}
  const v=new THREE.SphereGeometry(1,24,5,Math.PI*.12,Math.PI*.76,.98,.34);v.scale(R[0]*1.03,R[1]*1.03,R[2]*1.05);v.translate(0,.012,.004);G.add(v,'gls');
  for(const q of[-1,1]){const c=new THREE.CylinderGeometry(.013,.013,.008,12);c.rotateZ(Math.PI/2);c.translate(q*.139,.02,.02);G.add(c,'blk');G.tube([[q*.12,-.05,.01],[q*.085,-.105,.035],[0,-.128,.055]],.005,'blk',6,6)}return G.build()}
 function steeringWheel(){const G=new Geo(),t=new THREE.TorusGeometry(.18,.016,8,28);G.add(t,'blk');const h=new RoundedBoxGeometry(.15,.11,.05,3,.02);G.add(h,'seat');G.box(.3,.032,.018,0,0,0,'grey');G.box(.032,.17,.018,0,-.09,0,'grey');G.box(.03,.03,.004,0,0,-.028,'chr');const c=new THREE.CylinderGeometry(.03,.045,.42,10);c.rotateX(Math.PI/2);c.translate(0,0,.22);G.add(c,'blk');return G.build()}
 // ---- buses ----
 // (the material reads some colours as glass or lamps: keep green and blue-grey paint b <= r, and yellow / red paint below r 0xdd / above g 0x38)
 // Taichung liveries, from photos of buses at the station. The painted body colour is the instance colour (white for power and fy).
 //  city: 台中客運, blue with a white and yellow sweep; power: the electric city buses "Taichung Power", white with a green and yellow sweep and a bolt;
 //  fy: 豐原客運, white with a spray of coloured petals; coach: highway coach; ubus: 統聯客運, lime green with red lettering
 const ROUTE={city:['台中客運','304','臺中車站','EAL-0386'],power:['台中電動公車','300','臺中車站','EAL-0117'],fy:['豐原客運','51','臺中車站','FAE-859'],coach:['國道客運','6187','台中－台北','KKA-6172'],ubus:['統聯客運','1620','台中－台北','KKB-0528']};
 const PETAL=['#dcae2a','#8f9699','#4a9c40','#cc4438','#1f3f8a','#dc7a28'],petals=(k,L)=>L.forEach(([x,y,r,a,c])=>{k.save();k.translate(x,y);k.rotate(a);k.fillStyle=PETAL[c];k.beginPath();k.moveTo(-r,0);k.quadraticCurveTo(0,r*.62,r,0);k.quadraticCurveTo(0,-r*.62,-r,0);k.fill();k.restore()}),
  bolt=(k,x,y,h,f)=>poly(k,[[x+.16*h,y+.5*h],[x-.26*h,y-.06*h],[x-.02*h,y-.06*h],[x-.16*h,y-.5*h],[x+.26*h,y+.1*h],[x+.02*h,y+.1*h]],f);
 function busSpec(kind){const city=kind!=='coach'&&kind!=='ubus',lv=kind,white=lv==='power'||lv==='fy',RT=ROUTE[kind],L=city?11.6:12,W=2.5,H=city?3.12:3.5,hl=L/2,hw=W/2,ax=city?[3.05,-2.9]:[3.55,-3.1],r=.49,wy0=city?1.12:1.72,wy1=city?2.42:2.92,ppm=84,fl=city?.34:.42;
  const top=curve([[hl,H-.2],[hl-.18,H-.05],[hl-.6,H],[-hl+.4,H],[-hl+.1,H-.06],[-hl,H-.16]]),belt=()=>H-.62,bot=curve([[hl,.36],[hl-.4,.3],[-hl+.4,.3],[-hl,.42]]);
  const side=door=>k=>{// window band with thin black joints
   rect(k,-hl+.5,wy0,L-.62,wy1-wy0,'#0f1113',.06);const zs=[];for(let z=-hl+.62;z<hl-1.5;z+=1.36)zs.push(z);zs.forEach(z=>{rect(k,z,wy0+.06,1.29,wy1-wy0-.12,GL,.05);if(city)line(k,[[z+.02,wy1-.38],[z+1.27,wy1-.38]],.022,'#0c0d0e')});rect(k,hl-1.42,wy0-.1,1.0,wy1-wy0+.05,GL,.08);
   rect(k,-hl,wy1+.07,L,.05,'rgba(0,0,0,.22)');// gutter
   if(white){rect(k,-hl+.02,wy1-.02,L-.5,.1,'#0f1113');rect(k,-hl+.1,wy0,.5,wy1-wy0,'#0f1113',.05);rect(k,hl-1.5,wy0-.1,.12,wy1-wy0+.06,'#0f1113')}
   if(lv==='power'){const g='#4a9c40',y='#dcbc2a';poly(k,[[-hl-.1,.3],[-hl-.1,1.12],[-3.6,1.12],[-1.2,.9],[1.4,.56],[3.0,.3]],g);poly(k,[[-hl-.1,1.12],[-3.6,1.12],[-1.2,.9],[1.4,.56],[3.0,.3],[3.5,.3],[1.6,.66],[-1.0,1.01],[-2.6,1.12]],y);poly(k,[[-hl-.1,wy1+.12],[-hl-.1,H+.1],[-3.4,H+.1],[-4.6,wy1+.12]],g);bolt(k,-4.6,.74,.62,y);text(k,'Taichung Power',-2.55,.62,.27,'#f7f8f4');text(k,'台中市公車',door?.9:1.2,2.76,.22,g);bolt(k,3.55,.78,.5,g);rect(k,door?1.55:.2,wy1-.36,1.05,.3,'#060606');text(k,'300 臺中車站',door?2.07:.72,wy1-.2,.17,AMB)}
   else if(lv==='fy'){petals(k,[[-5.3,.75,.62,.5,0],[-4.75,.95,.5,-.5,2],[-4.35,.58,.52,.35,4],[-3.75,.86,.46,1.0,3],[-3.3,.55,.44,-.35,1],[-2.8,.86,.36,.5,0],[-2.35,.58,.32,-.6,2],[-1.9,.82,.26,.3,4],[1.0,.6,.3,.6,1],[1.4,.85,.34,-.5,3],[1.9,.62,.4,.4,0],[2.5,.84,.42,-.3,2],[3.1,.6,.32,.7,4],[-5.35,2.8,.5,.2,2],[-4.6,2.86,.36,-.3,0],[-4.0,2.8,.3,.4,3]]);text(k,'豐原客運',-1.4,2.75,.27,'#1f3f8a');rect(k,door?.95:1.4,wy0-.42,.0001,.0001,'#fff');rect(k,2.15,2.6,1.2,.3,'#f3c62b',.02);text(k,'豐原客運',2.75,2.75,.21,'#1c1c1c');rect(k,door?1.55:.2,wy1-.36,1.05,.3,'#060606');text(k,'51 臺中車站',door?2.07:.72,wy1-.2,.17,AMB)}
   else if(city){poly(k,[[-hl-.1,.3],[-hl-.1,1.02],[-1.5,.98],[.8,.62],[2.2,.3]],'#f3f4f2');poly(k,[[-hl-.1,1.02],[-1.5,.98],[.8,.62],[2.2,.3],[2.5,.3],[.9,.72],[-1.5,1.08],[-hl-.1,1.12]],'#dcae2a');text(k,ROUTE.city[0],-.2,2.74,.24,'#f7f7f4');rect(k,door?1.55:.2,wy1-.36,1.05,.3,'#060606');text(k,'304 臺中車站',door?2.07:.72,wy1-.2,.17,AMB)}
   else{for(let z=-2.2;z<2.9;z+=1.3){k.strokeStyle='rgba(0,0,0,.4)';k.lineWidth=.014;k.strokeRect(z,.42,1.24,.78);rect(k,z+.52,.98,.2,.05,'#2a2c2e',.01)}if(lv==='ubus'){poly(k,[[-hl-.1,1.3],[-hl-.1,1.6],[.6,1.6],[hl+.1,1.34],[hl+.1,1.22],[.6,1.42]],'#f4f6ee');text(k,'統聯客運',-.2,.86,.52,'#c23a30');text(k,'UBUS',-4.35,.88,.42,'#f4f6ee');text(k,'統聯客運',-3.9,3.13,.28,'#c23a30')}else{poly(k,[[-hl-.1,1.24],[-hl-.1,1.62],[1.5,1.62],[hl+.1,1.2],[hl+.1,1.02],[1.2,1.34]],'#f2f3f1');poly(k,[[-hl-.1,1.14],[-hl-.1,1.2],[1.2,1.29],[hl+.1,.98],[hl+.1,.92],[1.2,1.22]],'#d8342a');text(k,ROUTE.coach[0],-3.9,3.13,.26,'#f7f7f4')}}
   if(door){const D=(z,w,y1)=>{rect(k,z,fl,w,y1-fl,'#0d0f11',.05);for(const q of[0,1]){rect(k,z+.05+q*(w/2-.01),fl+.1,w/2-.09,y1-fl-.18,GL,.04);line(k,[[z+w*(q?.6:.4),fl+.7],[z+w*(q?.6:.4),fl+1.2]],.03,'#e8b417')}};if(city){D(hl-1.5,1.12,2.5);D(-.55,1.36,2.5)}else D(hl-1.35,.95,2.75)}
   else line(k,[[hl-1.45,2.4],[hl-1.45,.5]],.012);
   rect(k,-hl,.24,L,.12,'#1b1d1f');for(const a of ax){k.strokeStyle='#17181a';k.lineWidth=.06;k.beginPath();k.arc(a,r,r+.1,0,Math.PI);k.stroke()}
   for(let z=-hl+.7;z<hl-.6;z+=2.1)rect(k,z,.44,.1,.05,'#ff9a1f',.01);rect(k,-hl-.05,.95,.12,.5,TAILC)};
  const lamps=k=>{for(const s of[-1,1]){rect(k,s*.92-.27,.72,.54,.2,'#1d2226',.09);for(const q of[-.13,.1]){k.fillStyle=HEAD;k.beginPath();k.arc(s*.92+q,.82,.082,0,7);k.fill()}rect(k,s*1.13-.06,.94,.12,.05,'#ff9a1f',.02);rect(k,s*.9-.1,.47,.2,.07,'#d9dad4',.03)}};
  const front=k=>{const y0=city?1.02:1.12;rect(k,-hw-.05,y0,W+.1,(city?2.9:3.25)-y0,'#0c0e10',.12);poly(k,[[-1.13,y0+.12],[1.13,y0+.12],[1.13,city?2.42:2.78],[-1.13,city?2.42:2.78]],GL);line(k,[[0,y0+.12],[0,city?2.42:2.78]],city?.0001:.02,'#0a0b0c');for(const s of[-.95,.1])line(k,[[s,y0+.1],[s+.85,y0+.32]],.028,'#050505');
   const ly=city?2.65:3.02;rect(k,-1.0,ly-.15,2.0,.3,'#050505',.03);text(k,RT[1]+'  '+RT[2],0,ly-.01,.23,AMB);
   lamps(k);
   rect(k,-.62,.58,1.24,.1,'#232628',.03);line(k,[[-hw,.6],[hw,.6]],.012);rect(k,-hw,.26,W,.12,'#1b1d1f');plate(k,0,.47,RT[3]);if(lv==='power'){poly(k,[[-hw-.05,.6],[-hw-.05,.98],[-.5,.66],[.5,.66],[hw+.05,.98],[hw+.05,.6]],'#4a9c40');poly(k,[[-hw-.05,.98],[-.5,.66],[.5,.66],[hw+.05,.98],[hw+.05,1.03],[.5,.72],[-.5,.72],[-hw-.05,1.03]],'#dcbc2a');bolt(k,0,.84,.3,'#4a9c40');lamps(k)}else if(lv==='fy'){text(k,'豐原',-.36,.84,.24,'#1f3f8a');text(k,'客運',.36,.84,.24,'#1f3f8a');for(let i=0;i<6;i++){const a=i*1.047;petals(k,[[Math.cos(a)*.07,.84+Math.sin(a)*.07,.07,a,i]])}}else text(k,RT[0],0,lv==='ubus'?.86:.92,lv==='ubus'?.24:.12,lv==='ubus'?'#c23a30':'#f4f4f0')};
  const back=k=>{if(lv==='power'){rect(k,-hw-.1,.3,W+.2,1.12,'#4a9c40');rect(k,-hw-.1,1.42,W+.2,.1,'#dcbc2a')}else if(lv==='fy')petals(k,[[-.9,1.5,.4,.6,0],[-.45,1.58,.3,-.4,2],[.9,1.5,.4,-.6,3],[.45,1.58,.3,.4,4]]);rect(k,-.95,city?1.75:2.1,1.9,city?.75:.7,GL,.1);rect(k,-.5,(city?2.62:2.95),1.0,.24,'#050505',.02);text(k,RT[1],0,(city?2.74:3.07),.2,AMB);rect(k,-.85,.72,1.7,.62,'#2a2d30',.03);for(let i=0;i<7;i++)line(k,[[-.8,.8+i*.08],[.8,.8+i*.08]],.016,'#121314');for(const s of[-1,1]){rect(k,s*1.08-.1,.75,.2,.28,TAILC,.04);rect(k,s*1.08-.1,1.05,.2,.14,'#ff9a1f',.03);rect(k,s*1.08-.1,1.21,.2,.1,'#e8e6df',.03);rect(k,s*1.0-.06,H-.42,.12,.06,TAILC)}rect(k,-hw,.3,W,.26,'#232628');plate(k,0,.62,RT[3])};
  const topv=k=>{rect(k,-hl-.1,-hw-.1,L+.2,W+.2,'#e4e6e6');for(let z=-hl+1;z<hl;z+=1.5)line(k,[[z,-hw],[z,hw]],.015,'rgba(0,0,0,.2)')};
  const uv={R:cell(L+.3,H+.05,ppm,-hl-.15,.2,side(true)),L:cell(L+.3,H+.05,ppm,-hl-.15,.2,side(false),true),F:cell(W+.1,H+.05,ppm,-hw-.05,.2,front),B:cell(W+.1,H+.05,ppm,-hw-.05,.2,back,true),T:cell(L+.3,W+.1,18,-hl-.15,-hw-.05,topv)};
  const pl=curve([[hl,.9],[hl-.08,.95],[hl-.3,.99],[hl-.6,1],[-hl+.3,1],[-hl+.05,.97],[-hl,.94]]);
  return{z0:-hl+.05,z1:hl-.12,ends:[0,.05,.15,.35,.6],step:1.6,stepFar:4,top,belt,bot,half:z=>hw*pl(z),roofIn:.12,roofH:.5,sill:.012,exp:3.6,axles:ax,ry:r,ra:r+.09,bulge:.14,lean:y=>y>1.2?-(y-1.2)*(city?.03:.1):0,uv,fz:.8,well:.62,r,hw,hl,H,city}}
 SPEC.bus=busSpec('city');SPEC.coach=busSpec('coach');SPEC.bus2=busSpec('power');SPEC.bus3=busSpec('fy');SPEC.ubus=busSpec('ubus');
 function bus(kind,lod){const G=new Geo(),o=SPEC[kind],{H,hl,hw,city}=o;loft(G,o,lod);
  for(const s of[-1,1])for(const z of o.axles)wheel(G,s*(hw-.17),o.r,z,o.r,.3,uvSteel,lod);
  const pod=(w,h,l,z)=>{const g=new THREE.CylinderGeometry(1,1.08,h,4,1);g.rotateY(Math.PI/4);g.scale(w/1.414,1,l/1.414);g.translate(0,H+h/2-.02,z);const n=g.toNonIndexed();n.computeVertexNormals();G.add(n,'wht')};
  if(city){pod(1.7,.26,2.6,.6);pod(1.5,.2,1.7,-3.6)}else pod(1.8,.22,3.4,-.6);
  if(!lod){for(const s of[-1,1]){const y=H-.42;G.tube([[s*(hw-.12),y,hl-.18],[s*(hw+.14),y+.06,hl+.12],[s*(hw+.18),y-.12,hl+.24],[s*(hw+.16),y-.3,hl+.24]],.026,'blk',8,6);const g=new THREE.SphereGeometry(.5,10,8);g.scale(.26,.62*.9,.2);g.translate(s*(hw+.15),y-.52,hl+.24);G.add(g,'blk');G.box(.2,.44,.012,s*(hw+.15),y-.52,hl+.14,'gls')}
   for(const z of[-hl+1.2,1.2]){G.box(.6,.05,.6,0,H+.01,z>0?z+2.2:z,'grey')}}
  patch(G,2.8,hl*2+.3);return G.build()}
 // ---- 3.5 t box truck (小貨車) ----
 {const hw=.95;const side=k=>{poly(k,[[1.32,1.32],[2.0,1.32],[1.86,1.86],[1.32,1.9]],GL);line(k,[[1.25,1.95],[1.25,.62],[1.95,.62],[2.08,1.25],[1.9,1.92],[1.25,1.95]],.014);rect(k,1.34,1.14,.17,.035,'#1c1d1e',.01);rect(k,1.0,.3,1.7,.24,'#1d1f21');poly(k,[[2.5,.92],[2.24,.94],[2.24,.78],[2.5,.76]],HEAD);rect(k,2.26,.7,.2,.05,AMB)};
  const front=k=>{poly(k,[[-.82,1.28],[.82,1.28],[.74,1.86],[-.74,1.86]],GL);line(k,[[-.5,1.28],[.1,1.42]],.02,'#070707');rect(k,-.5,.98,1.0,.16,'#17191a',.03);text(k,'3.49T',0,1.06,.1,CHR);for(const s of[-1,1]){rect(k,s*.74-.17,.76,.34,.18,HEAD,.05);rect(k,s*.74-.17,.69,.34,.05,AMB,.01)}rect(k,-1,.32,2,.3,'#26292b',.03);plate(k,0,.47,'RCB-3318')};
  const F=cell(2.0,2.0,120,-1,.2,front),L=cell(1.7,2.0,120,.85,.2,side),bs=cell(3.4,2.1,60,-2.6,.75,k=>{rect(k,-3,.5,4.5,2.6,'#e6e8e7');for(let z=-2.5;z<.8;z+=.42)line(k,[[z,.8],[z,2.8]],.012,'rgba(0,0,0,.16)');rect(k,-2.6,.75,3.4,.1,'#8d9296');rect(k,-2.6,2.72,3.4,.1,'#a7acaf');text(k,'冷凍宅配',-.9,1.85,.5,'#1f5fa8')}),bb=cell(1.95,2.1,60,-.975,.75,k=>{rect(k,-2,.5,4,2.6,'#dcdfde');line(k,[[0,.8],[0,2.8]],.02,'#555');for(const x of[-.12,.12])line(k,[[x,.9],[x,2.7]],.035,'#8b9094');rect(k,-1,.75,2,.1,'#8d9296')});
  SPEC.truck={z0:.95,z1:2.42,ends:[0,.06,.2,.4],step:.3,top:curve([[2.42,1.02],[2.32,1.2],[2.15,1.62],[2.0,1.93],[1.8,2.02],[.95,2.04]]),belt:curve([[2.42,.95],[2.3,1.08],[2.0,1.22],[.95,1.24]]),bot:()=>.42,half:z=>hw*curve([[2.42,.95],[2.3,.985],[2,1],[.95,1]])(z),roofIn:.1,exp:4,axles:[1.62],ry:.35,ra:.42,bulge:.07,uv:{L,R:L,F,B:null,T:(z,x)=>F(-Math.max(-.7,Math.min(.7,x)),z>2.02?1.3+(2.36-z)/.36*.5:1.99)},bs,bb,fz:.55}}
 function truck(lod){const G=new Geo(),o=SPEC.truck;loft(G,{...o,uv:{...o.uv,B:()=>solid.dark(.05,.05),T:(z,x)=>z>1.98?o.uv.F(Math.max(-.8,Math.min(.8,x)),Math.min(1.9,1.25+(2.36-z)*1.6)):paintUV(.05,.05)}},lod);
  const b=new THREE.BoxGeometry(1.95,2.02,3.35);b.translate(0,1.79,-.9);G.add(b,(x,y,z,nx,ny,nz)=>Math.abs(nx)>.5?o.bs(nx<0?z:-1.8-z,y):Math.abs(nz)>.5?o.bb(x,y):solid.wht(.05,.05));
  G.box(1.0,.16,3.6,0,.62,-.8,'dark');for(const s of[-1,1]){wheel(G,s*.79,.35,1.62,.35,.2,uvSteel,lod);wheel(G,s*.76,.35,-1.55,.35,.3,uvSteel,lod);G.box(.04,.3,.9,s*.9,.55,-.2,'grey');if(!lod){G.box(.34,.12,.05,s*.72,.6,-2.6,'red');G.box(.05,.34,.2,s*1.13,1.55,2.08,'blk');G.box(.2,.03,.03,s*1.03,1.68,2.05,'blk');G.box(.5,.4,.03,s*.7,.35,-2.1,'blk')}}
  G.box(1.8,.12,.08,0,.52,-2.58,'dark');patch(G,2.2,5.3);return G.build()}
 // ---- scooter (125 cc) and rider ----
 function sweep(G,P,uv,n=10){// P: [z,y,halfw,halfh] rings along the piece, smooth ellipse-ish sections, closed ends
  const V=[],I=[];P.forEach(([z,y,w,h,tilt=0])=>{for(let i=0;i<n;i++){const a=i/n*6.283,c=Math.cos(a),s=Math.sin(a),e=.72,X=Math.sign(c)*Math.abs(c)**e*w,Y=Math.sign(s)*Math.abs(s)**e*h;V.push([X,y+Y*Math.cos(tilt),z+Y*Math.sin(tilt)])}});
  for(let k=0;k<P.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=k*n+i,b=k*n+j,c=(k+1)*n+j,d=(k+1)*n+i;I.push(a,b,c,a,c,d)}
  for(const[k,f]of[[0,1],[P.length-1,0]]){const m=V.length,[z,y]=P[k];V.push([0,y,z]);for(let i=0;i<n;i++){const j=(i+1)%n;f?I.push(m,k*n+j,k*n+i):I.push(m,k*n+i,k*n+j)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V.flat(),3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal,p=g.attributes.position;let sgn=0;for(let i=0;i<p.count;i++)sgn+=N.getX(i)*p.getX(i);if(sgn<0){g.setIndex(I.map((_,i)=>I[i-i%3+[0,2,1][i%3]]));g.computeVertexNormals()}return G.add(g,uv)}
 const scPlate=cell(.24,.16,300,-.12,0,k=>{rect(k,-.2,-.1,.5,.4,'#f1f1ee');text(k,'MXT-6085',0,.075,.05,'#111')});
 function scooter(lod){const G=new Geo(),n=lod?6:12;
  sweep(G,[[-.98,.8,.05,.03],[-.92,.77,.115,.075],[-.7,.73,.165,.12],[-.42,.66,.18,.16],[-.18,.55,.165,.17],[-.08,.46,.13,.12]],'paint',n);// rear body
  sweep(G,[[-.9,.875,.09,.02],[-.72,.885,.15,.035],[-.45,.87,.155,.04],[-.25,.83,.13,.045],[-.12,.8,.07,.03]],'seat',n);// saddle
  sweep(G,[[-.16,.4,.12,.05],[.08,.36,.15,.04],[.3,.36,.14,.045],[.4,.4,.11,.05]],'dark',lod?6:8);// floorboard
  sweep(G,[[.36,.46,.13,.1,-.2],[.45,.62,.19,.12,-.25],[.5,.8,.2,.12,-.25],[.5,.96,.15,.1,-.3],[.47,1.05,.09,.05,-.3]],'paint',n);// leg shield / front apron
  sweep(G,[[.36,1.06,.1,.05],[.46,1.1,.13,.07],[.56,1.08,.1,.06],[.6,1.06,.05,.03]],'paint',n);// handlebar cowl
  sweep(G,[[.44,.47,.05,.02],[.6,.53,.085,.03],[.78,.5,.085,.03],[.9,.41,.06,.02]],'paint',lod?6:8);// front mudguard
  const wh=(z,r)=>{for(const s of[-1,1]){const c=new THREE.CircleGeometry(r*.97,lod?10:18);c.rotateY(s*Math.PI/2);c.translate(s*.048,r,z);G.add(c,(X,Y,Zz)=>uvAlloy((Zz-z)/r,(Y-r)/r))}const t=new THREE.LatheGeometry((lod?[[r,-.05],[r,.05]]:[[r*.9,-.05],[r*.98,-.04],[r,0],[r*.98,.04],[r*.9,.05]]).map(q=>new THREE.Vector2(...q)),lod?10:18);t.rotateZ(Math.PI/2);t.translate(0,r,z);G.add(t,'blk')};wh(.72,.225);wh(-.66,.225);
  G.box(.12,.13,.42,-.0,.3,-.4,'grey');
  if(!lod){for(const s of[-1,1]){G.tube([[s*.05,.62,.6],[s*.065,.42,.68],[s*.065,.225,.72]],.018,'chr',4,5);G.tube([[0,1.1,.44],[s*.2,1.14,.42],[s*.33,1.12,.36]],.014,'blk',6,5);G.box(.1,.03,.03,s*.32,1.12,.365,'seat');G.tube([[s*.2,1.13,.44],[s*.25,1.24,.46],[s*.27,1.3,.45]],.007,'blk',4,4);const m=new THREE.SphereGeometry(.06,8,6);m.scale(1.1,.75,.3);m.translate(s*.28,1.33,.45);G.add(m,'blk');G.box(.1,.065,.004,s*.28,1.33,.43,'chr');G.box(.06,.03,.05,s*.12,.98,.6,'amb')}
   G.tube([[-.13,.27,-.2],[-.17,.27,-.5],[-.18,.34,-.92]],.045,'dark',5,7);G.tube([[-.16,.84,-.75],[-.14,.92,-.98],[.14,.92,-.98],[.16,.84,-.75]],.014,'dark',8,5);}
  const hl=new THREE.SphereGeometry(.085,lod?6:10,6);hl.scale(1.15,.7,.5);hl.translate(0,1.06,.575);G.add(hl,'lit');G.box(.2,.06,.04,0,.76,-.96,'red');const pl=new THREE.BoxGeometry(.24,.15,.012);pl.translate(0,.5,-.98);G.add(pl,(x,y,z,nx,ny,nz)=>nz<-.5?scPlate(-x,y-.425):solid.wht(.05,.05));G.box(.03,.2,.02,0,.62,-.95,'blk');
  return G.build()}
 // the player's scooter: same size and layout as scooter(), finer surfaces, in pieces so that the bars turn and the wheels spin.
 // part = 'body' | 'steer' (bars, headlamp, fork, front mudguard; turns about HEADSET) | 'wheel' (centred on its axle)
 const HEADSET={y:1.02,z:.44,tilt:-.34,front:[.225,.72],rear:[.235,-.66],r:.235};
 function myScooter(part){const G=new Geo(),n=22,rb=(w,h,d,x,y,z,uv,rx=0,ry=0)=>{const g=new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.4);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);G.add(g,uv)},cyl=(r0,r1,h,x,y,z,uv,ax='x',sg=18)=>{const g=new THREE.CylinderGeometry(r0,r1,h,sg);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);G.add(g,uv)};
  if(part==='wheel'){const r=HEADSET.r,q=[[r*.72,-.045],[r*.86,-.052],[r*.955,-.045],[r*.99,-.025],[r,0],[r*.99,.025],[r*.955,.045],[r*.86,.052],[r*.72,.045]].map(a=>new THREE.Vector2(...a)),t=new THREE.LatheGeometry(q,32);t.rotateZ(Math.PI/2);G.add(t,'blk');
   for(const s of[-1,1]){const c=new THREE.CircleGeometry(r*.86,32);c.rotateY(s*Math.PI/2);c.translate(s*.03,0,0);G.add(c,(X,Y,Z)=>uvAlloy(Z/r*.82,Y/r*.82))}cyl(.1,.1,.006,.042,0,0,'chr','x',24);cyl(.045,.045,.12,0,0,0,'grey');return G.build()}
  if(part==='steer'){
   sweep(G,[[.33,1.03,.05,.03],[.37,1.055,.115,.05],[.45,1.085,.16,.065],[.53,1.08,.145,.075],[.59,1.05,.1,.065],[.615,1.03,.05,.035]],'paint',n);// cowl
   const hl=new THREE.SphereGeometry(.1,20,12);hl.scale(1.12,.62,.42);hl.rotateX(.28);hl.translate(0,1.045,.585);G.add(hl,'lit');for(const s of[-1,1])rb(.075,.02,.02,s*.115,1.105,.535,'lit',0,s*.45);
   rb(.2,.012,.1,0,1.128,.405,'blk',-.45);G.box(.15,.004,.065,0,1.137,.4,'gls',-.45);// instrument panel
   for(const s of[-1,1]){G.tube([[s*.1,1.08,.43],[s*.2,1.115,.42],[s*.36,1.11,.35]],.013,'blk',8,8);
    const gp=new THREE.CylinderGeometry(.0175,.0175,.125,12);gp.rotateZ(Math.PI/2);gp.rotateY(s*.42);gp.translate(s*.335,1.111,.361);G.add(gp,'seat');cyl(.021,.021,.014,s*.396,1.109,.336,'chr');rb(.055,.05,.05,s*.235,1.115,.408,'blk',0,s*.42);
    G.tube([[s*.24,1.113,.435],[s*.3,1.108,.43],[s*.39,1.1,.392]],.0065,'chr',8,6);// brake lever
    G.tube([[s*.2,1.12,.43],[s*.235,1.23,.45],[s*.285,1.325,.44]],.006,'blk',8,6);const m=new RoundedBoxGeometry(.13,.078,.03,3,.015);m.translate(s*.3,1.355,.44);G.add(m,'blk');G.box(.112,.062,.002,s*.3,1.355,.4235,'chr');
    G.tube([[s*.05,.66,.565],[s*.07,.44,.65],[s*.07,.225,.72]],.019,'chr',6,10);cyl(.026,.026,.2,s*.07,.345,.68,'grey','y',12)}
   cyl(.02,.02,.17,0,.225,.72,'grey');
   {const P=[];for(let i=0;i<=9;i++){const a=2.75-i*.235;P.push([.72+Math.cos(a)*.275,.225+Math.sin(a)*.275,.078-Math.abs(i-4.5)*.004,.02,a-1.5708])}sweep(G,P,'paint',14)}
   return G.build()}
  // rear body with a tail that rises, darker lower half, long two-step saddle
  sweep(G,[[-1.0,.85,.035,.018],[-.95,.825,.085,.045],[-.8,.785,.145,.085],[-.6,.735,.178,.125],[-.4,.68,.186,.15],[-.24,.61,.175,.165],[-.13,.53,.15,.15],[-.07,.46,.12,.1]],'paint',n);
  sweep(G,[[-.86,.66,.08,.05],[-.6,.58,.135,.09],[-.34,.5,.15,.1],[-.12,.42,.13,.07]],'dark',n);
  sweep(G,[[-.93,.925,.06,.02],[-.8,.94,.135,.04],[-.62,.925,.16,.052],[-.5,.895,.165,.055],[-.36,.875,.155,.055],[-.2,.85,.12,.05],[-.1,.815,.07,.03]],'seat',n);
  G.tube([[-.13,.86,-.72],[-.15,.915,-.9],[-.1,.945,-1.03],[.1,.945,-1.03],[.15,.915,-.9],[.13,.86,-.72]],.013,'grey',20,8);
  // floor, tunnel to the apron, leg shield with inner panel and glove box, bag hook
  sweep(G,[[-.18,.4,.15,.055],[0,.365,.185,.045],[.2,.36,.19,.042],[.36,.38,.17,.05],[.43,.42,.13,.06]],'dark',n);for(let i=0;i<5;i++)for(const s of[-1,1])G.box(.1,.006,.02,s*.095,.408,.02+i*.06,'blk');
  sweep(G,[[.33,.42,.15,.09,-.2],[.43,.56,.205,.12,-.28],[.485,.72,.225,.13,-.3],[.5,.87,.2,.115,-.32],[.48,.985,.145,.07,-.34],[.455,1.045,.07,.035,-.34]],'paint',n);
  rb(.3,.46,.05,0,.74,.375,'dark',-.16);rb(.2,.13,.02,0,.83,.35,'blk',-.16);cyl(.012,.012,.05,0,.95,.35,'chr','z',10);rb(.11,.05,.012,0,.7,.61,'blk',-.2);
  for(const s of[-1,1]){rb(.085,.045,.04,s*.15,.83,.575,'amb',-.3,s*.5);rb(.02,.17,.02,s*.2,.6,.545,'grey',-.25,s*.4)}
  // engine, belt case, exhaust, shocks, stand
  rb(.13,.17,.5,.115,.3,-.47,'grey');cyl(.085,.085,.05,.19,.3,-.3,'dark');cyl(.07,.07,.05,.19,.29,-.62,'dark');rb(.16,.18,.26,0,.4,-.32,'dark');
{const g=new THREE.LatheGeometry([[.001,-.3],[.03,-.3],[.052,-.27],[.064,-.05],[.06,.16],[.035,.27],[.02,.32],[.001,.32]].map(a=>new THREE.Vector2(...a)),20);g.rotateX(Math.PI/2+.12);g.translate(-.165,.335,-.7);G.add(g,'dark')}
  rb(.012,.08,.26,-.228,.335,-.74,'chr',.04);G.tube([[-.1,.33,-.25],[-.15,.27,-.34],[-.165,.29,-.42]],.018,'grey',8,8);
  for(const s of[-1,1]){G.tube([[s*.115,.3,-.7],[s*.12,.62,-.62]],.013,'chr',2,8);G.tube([[s*.115,.38,-.68],[s*.12,.58,-.63]],.024,'red',2,10)}
  G.tube([[.1,.3,-.12],[.15,.18,-.2],[.17,.13,-.27]],.01,'dark',6,6);cyl(.02,.02,.2,0,.235,-.66,'grey');
  // tail: lamp, indicators, mudguard, plate
  rb(.19,.05,.045,0,.845,-.975,'red',.3);for(const s of[-1,1])rb(.055,.035,.03,s*.13,.83,-.94,'amb',0,-s*.5);rb(.12,.36,.022,0,.62,-.965,'blk',.16);{const pl=new THREE.BoxGeometry(.24,.15,.008);pl.rotateX(.12);pl.translate(0,.6,-.99);G.add(pl,(x,y,z,nx,ny,nz)=>nz<-.5?scPlate(-x,y-.525):solid.wht(.05,.05))}
  return G.build()}
 // rider: seated pose; shirt = paint (instanceColor), helmet is a separate mesh with its own colour
 function rider(lod){const G=new Geo(),q=lod?5:7;
  const limb=(P,uv)=>G.add((()=>{const g=mergeG(P.slice(1).map((b,i)=>{const a=P[i],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),c=new THREE.CapsuleGeometry((a[3]+b[3])/2,L,lod?1:2,q);const T=c.attributes.position;for(let k=0;k<T.count;k++){const t=Math.max(0,Math.min(1,T.getY(k)/L+.5)),s=(a[3]+(b[3]-a[3])*t)/((a[3]+b[3])/2);T.setX(k,T.getX(k)*s);T.setZ(k,T.getZ(k)*s)}c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));c.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return c}),['position','normal']);return g})(),uv);
  for(const s of[-1,1]){limb([[s*.1,.95,-.38,.095],[s*.15,.93,.04,.075],[s*.13,.47,.12,.05]],'jean');limb([[s*.13,.43,.08,.045],[s*.14,.425,.27,.04]],'seat')}
  limb([[0,1.0,-.38,.15],[0,1.2,-.34,.155],[0,1.42,-.27,.15]],'paint');limb([[0,1.5,-.25,.055],[0,1.6,-.23,.055]],'skin');
  for(const s of[-1,1]){limb([[s*.17,1.42,-.26,.07],[s*.26,1.2,-.06,.055],[s*.29,1.15,.2,.042]],'paint');limb([[s*.29,1.15,.2,.036],[s*.3,1.14,.33,.036]],'skin')}
  const hd=new THREE.SphereGeometry(.115,q+3,q);hd.scale(.9,1.12,1);hd.translate(0,1.69,-.2);G.add(hd,'skin');return G.build()}
 function helmet(lod){const G=new Geo();const h=new THREE.SphereGeometry(.15,lod?8:16,lod?5:10,0,6.2832,0,1.9);h.scale(.95,1.05,1.12);h.translate(0,1.72,-.215);G.add(h,'paint');const v=new THREE.SphereGeometry(.155,lod?6:12,4,.55,2.05,1.15,.62);v.scale(.95,1.05,1.12);v.translate(0,1.72,-.21);G.add(v,'gls');return G.build()}
 // ---- electric multiple unit (臺鐵 EMU800): 20 m cars, along +z, y = 0 at rail top. Interior, doors and running: kit/train_interior.js, kit/trains.js ----
 // near = same shell seen close up: windows, doors and car ends are painted in a key colour that the 'train' material cuts out
 const TR={W:2.88,H:3.62,L:20,F:.8,CZ:6.9,DW:.65,DT:2.72,WY:[1.6,2.52],doors:cab=>cab?[-6.9,-.9,5.0]:[-6.9,0,6.9],
  wins:cab=>(cab?[[-9.5,-8.28,1],[-5.52,-2.28,2],[.48,3.62,2]]:[[-9.5,-8.28,1],[-5.52,-1.38,2],[1.38,5.52,2],[8.28,9.5,1]]).flatMap(([a,b,n])=>{const w=(b-a)/n;return Array.from({length:n},(_,i)=>[a+i*w+w*.12,a+(i+1)*w-w*.12])})};
 const KEY='#00ff00',keyUV=cell(.1,.1,120,0,0,k=>rect(k,-.1,-.1,.4,.4,KEY));
 // Looks follow films of 2024–2026: silver-grey cars with a thin yellow and a thin blue line, a raked blue face, and a broad yellow line that runs from the roof edge down round the nose (the "smile")
 // nose of the leading car: half width, top, belt and underside along z; NX = half width of the shell at (z, y); the smile is given by its lower edge NY(z), so that the side and the front picture meet
 const NZ=7.6,SIL='#c2c2bd',YEL='#e2c800',BLU='#2747a8',NT=curve([[10,1.52],[9.86,1.78],[9.6,2.08],[8.8,2.86],[8.3,3.24],[7.9,3.5],[NZ-.2,TR.H],[-10,TR.H]]),NH=curve([[10,.7],[9.86,.8],[9.5,.885],[8.9,.955],[8.2,.99],[NZ-.2,1],[-10,1]]),NB=curve([[10,1.0],[9.6,1.4],[8.8,2.05],[8,2.6],[NZ-.2,2.76],[-10,2.76]]),NU=curve([[10,.42],[9.5,.32],[8,.3],[7.5,.5],[-10,.5]]),
  NX=(z,y)=>{const w=TR.W/2*NH(z),b=NB(z),t=NT(z);if(y<=b)return w*.985;const q=Math.min(1,(y-b)/(t-b)),e=2/2.9,th=Math.asin(Math.min(1,Math.pow(q,1/e)));return Math.max(0,Math.pow(Math.cos(th),e)*(w*.98-.16*Math.min(1,(y-b)/.6)))},
  NY=z=>1.12+2.2*Math.pow(Math.max(0,(10.02-z)/2.42),.86),smile=(up,x)=>{const P=[];for(let z=NZ;z<=10.001;z+=.08){const y=NY(z)+(up?.3-.1*(10-z)/2.4:0);P.push(x?[NX(z,y),y]:[z,y])}return P};
 function trainSide(cab,near){return k=>{const hl=TR.L/2,cz=cab?TR.CZ:hl+.1,W=near?KEY:GL,[wa,wb]=TR.WY;
  rect(k,-hl-.2,.25,TR.L+.4,3.6,SIL);rect(k,-hl-.2,.25,(cab?7.5:hl+.2)+hl+.2,.42,'#3a3d3f');rect(k,-hl-.2,1.36,(cab?8.9:hl+.2)+hl+.2,.07,YEL);rect(k,-hl-.2,1.27,(cab?8.75:hl+.2)+hl+.2,.075,BLU);rect(k,-hl-.2,2.93,(cab?NZ:hl+.2)+hl+.2,.1,YEL);
  for(let z=-hl+1.7;z<cz;z+=3.4)line(k,[[z,.7],[z,2.9]],.008,'rgba(0,0,0,.2)');rect(k,-hl-.2,.67,cz+hl+.3,.05,'#8f908c');for(const z of[-4.2,-2.6,1.6,3.2]){rect(k,z,.32,1.1,.32,'#2a2d30',.02);for(let i=1;i<6;i++)line(k,[[z+.06,.33+i*.05],[z+1.04,.33+i*.05]],.012,'#1a1c1e')}
  for(const[a,b]of TR.wins(cab)){rect(k,a-.045,wa-.045,b-a+.09,wb-wa+.09,'#8d918f',.16);rect(k,a-.025,wa-.025,b-a+.05,wb-wa+.05,'#1f2224',.14);rect(k,a,wa,b-a,wb-wa,W,.12);if(!near)line(k,[[a+.05,wb-.24],[b-.05,wb-.24]],.02,'#3a464f')}
  for(const d of TR.doors(cab)){const w=TR.DW;if(near)rect(k,d-w,.8,w*2,TR.DT-.8,KEY);else{rect(k,d-w,.8,w*2,TR.DT-.8,'#b5b6b2',.02);line(k,[[d,.8],[d,TR.DT]],.018,'#33373a');rect(k,d-w,1.36,w*2,.07,YEL);rect(k,d-w,1.27,w*2,.075,BLU);for(const s of[-1,1])rect(k,d+s*w/2-.2,1.5,.4,.95,GL,.09)}
   line(k,[[d-w-.03,.78],[d-w-.03,TR.DT+.03],[d+w+.03,TR.DT+.03],[d+w+.03,.78]],.05,'#74777a');rect(k,d-w,.72,w*2,.075,'#8b8f91');rect(k,d+w+.12,1.62,.13,.2,'#e4e6e4',.02);rect(k,d+w+.155,1.7,.06,.06,'#2e8b57',.03);rect(k,d-.16,2.79,.32,.09,'#6d7072',.02);
   rect(k,d-w-.34,2.05,.2,.2,'#2458a6',.02);text(k,'♿',d-w-.24,2.15,.14,'#fff')}
  // destination display and running number
  rect(k,TR.doors(cab)[1]+.86,2.6,.62,.2,'#050505',.02);text(k,'區間',TR.doors(cab)[1]+1.17,2.69,.16,AMB);
  text(k,cab?'EM801':'EP801',hl-(cab?4.2:1.2),.95,.12,'#3b4a78');
  if(cab){// crew door, cab window, the smile with the blue face above it, the 800 emblem
   rect(k,7.0,.8,.5,1.98,'#b8b9b5',.02);line(k,[[7,.8],[7,2.78],[7.5,2.78],[7.5,.8]],.02,'#74777a');rect(k,7.09,1.62,.32,.86,GL,.07);rect(k,7,1.36,.5,.07,YEL);rect(k,7,1.27,.5,.075,BLU);line(k,[[6.92,.95],[6.92,2.1]],.03,CHR);line(k,[[7.56,.95],[7.56,2.1]],.03,CHR);line(k,[[NZ+.02,.3],[NZ+.02,3.3]],.014,'#4a4d4e');
   const L=smile(0),H2=smile(1);poly(k,[...H2,[10.3,1.5],[10.3,3.7],[NZ-.1,3.7],[NZ-.1,H2[0][1]]],BLU);poly(k,[[NZ,2.93],...L,[10.3,1.12],[10.3,1.42],...[...H2].reverse(),[NZ,3.03]],YEL);
   poly(k,[[7.72,1.62],[8.98,1.62],[8.72,1.9],[8.2,2.42],[8.05,2.5],[7.72,2.5]],'#1f2224');poly(k,[[7.77,1.67],[8.88,1.67],[8.66,1.88],[8.16,2.38],[8.02,2.45],[7.77,2.45]],'#15181a');line(k,[[8.12,1.67],[8.12,2.42]],.025,'#1f2224');
   k.save();k.translate(8.42,1.02);k.scale(.01*flip,-.01);k.fillStyle='#2c3f7d';k.font='italic 34px Georgia,"Times New Roman",serif';k.textAlign='center';k.textBaseline='middle';k.fillText('800',0,0);k.font='6px Arial,sans-serif';k.fillText('Taiwan Railway',0,22);k.restore();line(k,[[8.9,.34],[8.9,1.2]],.01,'rgba(0,0,0,.45)');k.strokeStyle='rgba(0,0,0,.3)';k.lineWidth=.01;k.strokeRect(8.0,.42,.34,.3)}}}
 const trCell=(cab,near,mir)=>cell(TR.L+.3,3.5,48,-TR.L/2-.15,.25,trainSide(cab,near),mir),TRUV={};for(const n of['m','c'])for(const near of[0,1])for(const s of['R','L'])TRUV[n+s+near]=trCell(n==='c',near,s==='L');
 TRUV.F=cell(3,3.5,72,-1.5,.3,k=>{rect(k,-1.6,.2,3.2,3.7,SIL);const L=smile(0,1),H2=smile(1,1),both=P=>[...P,...[...P].reverse().map(p=>[-p[0],p[1]])];
  poly(k,[...both(H2),[-1.6,H2[0][1]],[-1.6,3.9],[1.6,3.9],[1.6,H2[0][1]]],BLU);poly(k,[...both(L),...both(H2).reverse()],YEL);
  // windscreen, wipers, number, lamps above and below it, display
  poly(k,[[-.86,1.98],[.86,1.98],[1.03,2.82],[-1.03,2.82]],'#0e1113');poly(k,[[-.81,2.03],[.81,2.03],[.96,2.77],[-.96,2.77]],GL);text(k,'ED801',-.7,2.71,.09,'#e9ebec');line(k,[[-.62,2.32],[-.05,2.0]],.028,'#050505');line(k,[[.02,2.3],[.6,2.02]],.028,'#050505');
  for(const s of[-1,1]){rect(k,s*.72-.2,2.95,.4,.23,'#7f8a94',.08);rect(k,s*.72-.17,2.975,.34,.18,HEAD,.07);for(const[x,y]of[[.36,1.66],[.7,1.74]]){const g=(r,f)=>{k.fillStyle=f;k.beginPath();k.ellipse(s*x,y,r,r*.92,0,0,7);k.fill()};g(.16,'#5a636c');g(.135,x<.5?HEAD:'#aeb6bb');g(.05,x<.5?'#ffffff':'#d8433a')}}
  rect(k,-.27,2.95,.54,.23,'#7f8a94',.06);rect(k,-.24,2.975,.48,.18,'#050505',.05);text(k,'區間車',0,3.06,.13,AMB);
  // cover of the coupler, vents
  line(k,[[0,.42],[0,1.42]],.014,'#3a3d3f');for(const s of[-1,1]){line(k,[[s*.78,.42],[s*.88,.75],[s*.88,1.2],[s*.72,1.42],[0,1.42]],.016,'#3a3d3f');for(let i=0;i<4;i++)rect(k,s*.45-.14,.62+i*.055,.28,.028,'#26292b',.01)}});
 TRUV.D=cell(.68,1.98,110,0,.78,k=>{rect(k,0,.78,.68,2,'#b5b6b2');rect(k,0,1.36,.68,.07,YEL);rect(k,0,1.27,.68,.075,BLU);rect(k,.1,1.5,.48,.95,'#1f2224',.11);rect(k,.13,1.53,.42,.89,KEY,.09);rect(k,.0,.78,.025,2,'#1c1d1f')/* no lettering: one leaf is the mirror image of the other */});
 function train(cab,near){const G=new Geo(),hl=TR.L/2,hw=TR.W/2,n=cab?'c':'m',e=near?1:0,cst=v=>()=>v,end=near?()=>keyUV(.05,.05):()=>solid.dark(.05,.05);
  const T=()=>solid.roof(.05,.05);loft(G,{z0:-hl+.02,z1:cab?hl:hl-.02,ends:cab?[0,.05]:[0,.04],knots:cab?Array.from({length:18},(_,i)=>7.3+i*.15).filter(z=>z<hl-.06):[],step:4.9,stepFar:5,axles:[],ry:.5,ra:.1,top:cab?NT:cst(TR.H),belt:cab?NB:cst(2.76),bot:cab?NU:cst(.5),half:cab?z=>hw*NH(z):cst(hw),roofIn:.16,roofH:.6,sill:.02,exp:2.9,bulge:cab?.16:0,fz:cab?.3:.75,uv:{R:TRUV[n+'R'+e],L:TRUV[n+'L'+e],F:cab?TRUV.F:end,B:end,T:cab?(z,x)=>z>NZ-.3?TRUV.F(x,Math.min(3.7,NT(z))):T():T}},0);
  // under-floor equipment, bogies, wheels on the 1067 mm gauge
  for(const[z,l,h]of[[-3.4,2.6,.36],[-.4,1.8,.3],[2.6,2.8,.36]])for(const s of[-1,1])G.box(.75,h,l,s*.92,.52-h/2,z,'dark');
  for(const bz of[-6.9,6.9]){for(const s of[-1,1]){G.box(.14,.2,2.5,s*.86,.42,bz,'grey');for(const d of[-.14,.14]){const g=new THREE.CylinderGeometry(.09,.09,.22,8);g.translate(s*.88,.42,bz+d);G.add(g,'blk')}G.box(.05,.05,.7,s*.97,.36,bz+.5,'dark')}G.box(1.6,.2,.6,0,.45,bz,'dark');
   for(const d of[-1.05,1.05]){const x=new THREE.CylinderGeometry(.07,.07,1.5,6);x.rotateZ(Math.PI/2);x.translate(0,.39,bz+d);G.add(x,'dark');for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.39,.39,.12,18);g.rotateZ(Math.PI/2);g.translate(s*.56,.39,bz+d);G.add(g,'grey');G.box(.2,.24,.26,s*.88,.39,bz+d,'dark')}}}
  // car ends: gangway bellows (hollow close up, the passage goes through), couplers
  for(const s of cab?[-1]:[-1,1]){const z=s*(hl+.16);if(!near)G.box(1.5,2.3,.36,0,1.8,z,'blk');else{for(const q of[-1,1])G.box(.2,2.3,.36,q*.65,1.8,z,'blk');G.box(1.5,.2,.36,0,2.95,z,'blk');G.box(1.5,.12,.36,0,.72,z,'blk');for(const q of[-1,1])G.box(.92,2.2,.03,q*.97,1.68,s*(hl-.03),'dark');G.box(2.86,.62,.03,0,3.08,s*(hl-.03),'dark')}G.box(.3,.22,.5,0,.42,s*(hl+.1),'dark')}
  // roof: air conditioners with fan grilles, ribs, cable duct
  for(const z of[-4.6,4.2]){G.add(new THREE.BoxGeometry(1.7,.26,3.4).translate(0,TR.H+.08,z),'roof');for(const d of[-1.05,0,1.05]){const g=new THREE.CylinderGeometry(.36,.36,.03,14);g.translate(0,TR.H+.225,z+d);G.add(g,'dark')}}
  for(let z=-9;z<(cab?7.5:9.5);z+=1.5)G.box(1.5,.025,.05,0,TR.H+.004,z,'dark');for(const s of[-1,1])G.box(.1,.08,cab?16.5:18,s*.98,TR.H-.08,cab?-1.2:0,'grey');
  const g=G.build();g.rotateY(Math.PI/2);return g}
 // door leaf seen from outside, on the car's right side (after rotation: +z), bottom left corner at the origin; s = which way it slides
 function leaf(){const G=new Geo(),y0=.8,h=TR.DT-.8+.03,w=TR.DW,q=(x,y,z)=>TRUV.D(x/w*.68,y),n=[0,0,1];G.tri([0,y0,.02],[w,y0,.02],[w,y0+h,.02],n,n,n,q(0,y0),q(w,y0),q(w,y0+h));G.tri([0,y0,.02],[w,y0+h,.02],[0,y0+h,.02],n,n,n,q(0,y0),q(w,y0+h),q(0,y0+h));return G.build()}
 // single-arm pantograph raised to the contact wire (about 5.1 m above the rail)
 function panto(){const G=new Geo(),H=TR.H;for(const s of[-1,1]){G.box(.12,.2,.12,s*.45,H+.12,-.7,'red');G.box(.12,.2,.12,s*.45,H+.12,.5,'red')}G.box(1.1,.06,1.5,0,H+.24,-.1,'dark');G.tube([[0,H+.28,-.7],[0,4.5,.85]],.045,'dark',1,6);G.tube([[.2,H+.28,-.5],[.06,4.4,.75]],.018,'dark',1,5);for(const s of[-1,1])G.tube([[0,4.5,.85],[s*.3,5.02,-.3]],.026,'dark',1,6);for(const d of[-.16,.16])G.tube([[-.85,4.9,-.3+d],[-.6,5.04,-.3+d],[.6,5.04,-.3+d],[.85,4.9,-.3+d]],.02,'dark',8,4);const g=G.build();g.rotateY(Math.PI/2);return g}
 const tex=cvTex(cv);cv.letters=false;/* a whole vehicle, not a sign */tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,ANISO);
 // material: paint where the atlas is clear; glass / lamps are recognised by colour
 // opt 'cut': glass is left out and the inside of the shell reads dark; 'glass': only the glass, see-through (player's car)
 function material(opt='',map=tex){const m=QN==='low'?new THREE.MeshLambertMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:.3,metalness:0});const u={value:0},w={value:0};m.userData.lit=u;m.userData.win=w;m.name='vehicle';
  m.onBeforeCompile=sh=>{sh.uniforms.uLit=u;sh.uniforms.uWin=w;let f=sh.fragmentShader;const std=f.includes('#include <roughnessmap_fragment>');
   f=f.replace('#include <common>','#include <common>\nuniform float uLit,uWin;').replace('#include <map_fragment>','').replace('#include <color_fragment>',`#include <color_fragment>
 vec4 vt=texture2D(map,vMapUv);float gls=vt.a*smoothstep(.006,.014,vt.b-vt.r)*(1.-step(.12,vt.b));
 vec3 paintC=diffuseColor.rgb;diffuseColor=vec4(mix(paintC,vt.rgb,vt.a),1.);
 float lampM=vt.a*max(smoothstep(.75,.95,vt.r)*smoothstep(.62,.45,vt.b),smoothstep(.45,.55,vt.r)*smoothstep(.04,.01,vt.g));`);
   if(std)f=f.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.62,vt.a),.07,gls);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gls*.85;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.235,.26),gls);');
   f=f.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vt.rgb*lampM*uLit+vec3(1.,.86,.62)*gls*uWin;');if(opt==='cut')f=f.replace(' float lampM=',' if(gls>.5)discard;if(!gl_FrontFacing)diffuseColor.rgb=vec3(.035);\n float lampM=');
   if(opt==='train')f=f.replace(' float lampM=',' float kg=max(vt.r,vt.b);if(vt.a*(vt.g-kg)>.1)discard;diffuseColor.g=min(diffuseColor.g,max(diffuseColor.r,diffuseColor.b)+.03);if(!gl_FrontFacing)diffuseColor.rgb=vec3(.035);\n float lampM=');
   // like 'train', but the key colour is magenta: the metro cars are green
   if(opt==='metro')f=f.replace(' float lampM=',' if(vt.a*(min(vt.r,vt.b)-vt.g)>.12)discard;if(!gl_FrontFacing)diffuseColor.rgb=vec3(.035);\n float lampM=');
   if(opt.startsWith('glass'))f=f.replace('#include <opaque_fragment>','if(gls<.5)discard;diffuseColor.a='+(opt==='glass2'?'.62':'.42')+';\n#include <opaque_fragment>').replace('float metalnessFactor=gls*.85','float metalnessFactor=gls*.5');sh.fragmentShader=f};
  if(opt==='cut'||opt==='train'||opt==='metro')m.side=THREE.DoubleSide;if(opt.startsWith('glass')){m.transparent=true;m.depthWrite=false}m.customProgramCacheKey=()=>'vehicle'+opt;return m}
 // a car with an atlas of its own, built when somebody asks for it (kit/garage_cars.js): build() draws cells and collects geometry, the usual atlas is put back afterwards
 function own(w,h,extra,build){const keep=[AT,AH,K,sx,sy,sh,{...solid},paintUV],nc=cvNew(w*SCL,h*SCL),c=nc[0];AT=w;AH=h;K=nc[1];K.scale(SCL,SCL);sx=sy=sh=0;solids({...SOLIDS,...extra});paintUV=cell(.1,.1,120,0,0,()=>{});
  const r=build();[AT,AH,K,sx,sy,sh]=keep;for(const n in solid)delete solid[n];Object.assign(solid,keep[6]);paintUV=keep[7];r.tex=cvTex(c);r.tex.colorSpace=THREE.SRGBColorSpace;r.tex.anisotropy=Math.min(8,ANISO);return r}
 const kit={own,Geo,loft,curve,cell,poly,line,rect,text,plate,solid,GL,HEAD,TAILC,CHR};
 return{kit,train,leaf,TR,panto,car,bus,truck,scooter,rider,helmet,material,tex,cv,myScooter,HEADSET,carWheel,cabin,steeringWheel,openHelmet,SPEC}})();
