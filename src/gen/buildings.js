// buildings
let PLATF=null,TRANSFER=null,TRF2=null,TRCOLS=[],BAKECTL=null;const BLD=[],BGRID=new Map(),gkey=(x,z)=>Math.floor(x/25)+','+Math.floor(z/25);
const BPAL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8,0xeae3d2,0xc8ccd0];
function wallQuads(p,y0,y1,g,col,uvf){const[cx,cz]=cen(p);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.2)continue;quadOut(g,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[cx,(y0+y1)/2,cz],uvf(L,i),col)}}
function edgeOut(p,i){const[cx,cz]=cen(p),a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if((mx-cx)*nx+(mz-cz)*nz<0){nx=-nx;nz=-nz}return{a,b,L,nx,nz,mx,mz,ry:Math.atan2(nx,nz)}}
const longest=p=>{let bi=0,bl=0;for(let i=0;i<p.length;i++){const L=Math.hypot(p[(i+1)%p.length][0]-p[i][0],p[(i+1)%p.length][1]-p[i][1]);if(L>bl){bl=L;bi=i}}return bi};
const MALLSIGN={};
const TRP0=(WORLD.buildings.find(b=>b.k==='transfer')||{}).p;// OSM shophouses overlapping the transfer centre footprint sit inside its bus hall — drop them
const inTRP=(p,cx,cz)=>TRP0&&[[cx,cz],...p].some(([x,z])=>inPoly(x,z,TRP0));
WORLD.buildings.forEach(b=>{let p=b.p;const[cx,cz]=cen(p);if(inHand(cx,cz)||(b.k!=='transfer'&&inTRP(p,cx,cz))||b.n==='精武火車站'||b.n==='舊臺中後站'||b.n==='大魯閣新時代'||b.n==='臺中市公有建國零售市場'||b.n==='天幕空橋'||b.k==='brick'||(b.k==='mall'&&(b.n==='北館'||b.n==='南館')))return;const A=Math.abs(pArea(p));
 let H=3.6+(b.lv-1)*3.3;const col0=C(pick(BPAL)).offsetHSL(0,0,(rnd()-.5)*.05),roofC=C(0x9b9893),sty=b.lv>=8?pick([1,3,3,1,2,3]):pick([0,0,2,1,0,2,3]),ftint=col0.clone().lerp(WHITE,.6),fuv=(L,v0,v1)=>[sty*100,v0,sty*100+L/12,v1];
 if(b.k==='warehouse'){H=6.5;wallQuads(p,0,H,'wall',C(0xd8cfbf),L=>[0,0,L/2,H/2]);fillPoly(p,H,'plain',C(0x5f5a55))}
 else if(b.k==='mall'){H=Math.max(18,b.lv*4.2);wallQuads(p,0,6,'shop',WHITE,L=>[0,0,L/16,1]);wallQuads(p,6,H,'office',C(b.n?0xe4d8c4:0xf2f0eb),L=>[0,6/3.6,L/4,H/3.6]);fillPoly(p,H,'plain',C(0xb0b3b6));const i=longest(p);(MALLSIGN[b.n||'lala']=MALLSIGN[b.n||'lala']||[]).push({e:edgeOut(p,i),H,A})}
 else if(b.k==='transfer'){TRANSFER=p;return}
 else if(b.k==='temple'){H=7;wallQuads(p,0,H,'plain',C(0xa3261f),L=>[0,0,1,1]);fillPoly(p,H,'plain',C(0xc46a2c))}
 else if(b.k==='brick'){H=11;wallQuads(p,0,H,'brick',WHITE,L=>[0,0,L/1.5,H/1.5]);fillPoly(p,H,'plain',C(0x9c4a30));MALLSIGN['宮原眼科']=[{e:edgeOut(p,longest(p)),H,A}]}
 else{const FH=3.2,big=b.lv>=10&&A>800;H=Math.max(FH*2,b.h||b.lv*FH);
  const fronts=new Set();for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L>=3&&roadFacing(e))fronts.add(i)}
  const arc=!big&&fronts.size>0,D=2.6,ctr=cen(p),colC=col0.clone().offsetHSL(0,0,-.05),shift=p.map(()=>[0,0]);
  for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L<.2)continue;const a=e.a,bb2=e.b;
   if(arc&&fronts.has(i)){const ax=a[0]-e.nx*D,az=a[1]-e.nz*D,bx2=bb2[0]-e.nx*D,bz2=bb2[1]-e.nz*D,r=Math.floor(rnd()*4)/4;
    quadOut('shop',[[ax,0,az],[bx2,0,bz2],[bx2,FH,bz2],[ax,FH,az]],[ax-e.nx*5,1,az-e.nz*5],[r,0,r+e.L/16,1],WHITE);
    quad('plain',[a[0],FH,a[1]],[bb2[0],FH,bb2[1]],[bx2,FH,bz2],[ax,FH,az],[0,0,1,1],C(0xe2ded6));
    quadOut('side',[[a[0],.17,a[1]],[bb2[0],.17,bb2[1]],[bx2,.17,bz2],[ax,.17,az]],[e.mx,-5,e.mz],[0,0,e.L/2,D/2],WHITE);
    quadOut('wall',[[a[0],0,a[1]],[ax,0,az],[ax,FH,az],[a[0],FH,a[1]]],[e.mx,1,e.mz],[0,0,D/2,FH/2],col0);quadOut('wall',[[bb2[0],0,bb2[1]],[bx2,0,bz2],[bx2,FH,bz2],[bb2[0],FH,bb2[1]]],[e.mx,1,e.mz],[0,0,D/2,FH/2],col0);
    const nc=Math.max(1,Math.round(e.L/3.8));for(let k=0;k<=nc;k++){const t=k/nc,x=a[0]+(bb2[0]-a[0])*t-e.nx*.28,z=a[1]+(bb2[1]-a[1])*t-e.nz*.28;box(x-.24,x+.24,0,FH,z-.24,z+.24,colC,'plain');col(x-.26,x+.26,z-.26,z+.26,0,FH)}
    for(const k of[i,(i+1)%p.length]){shift[k][0]-=e.nx*D;shift[k][1]-=e.nz*D}}
   else{const sp=fronts.has(i)&&!big,r=Math.floor(rnd()*8)/8;quadOut(sp?'shop':big?'plain':'fac',[[a[0],0,a[1]],[bb2[0],0,bb2[1]],[bb2[0],FH,bb2[1]],[a[0],FH,a[1]]],[ctr[0],1,ctr[1]],sp?[r,0,r+e.L/32,1]:fuv(e.L,0,1),big?C(0xcfd3d6):sp?WHITE:ftint)}}
  if(big)wallQuads(p,FH,H,'office',C(pick([0xffffff,0xe8eef2,0xdfe6dc])),L=>[0,FH/3.6,L/4,H/3.6]);else wallQuads(p,FH,H,'fac',ftint,L=>fuv(L,1,H/FH));
  fillPoly(p,H,'roof',C(pick([0xffffff,0xf2f0ea,0xe6ece6,0xdcdad4])));
  {const pc=big?C(0xb8bcbf):ftint.clone().multiplyScalar(.92);wallQuads(p,H,H+1.05,'wall',pc,L=>[0,0,L/2,.5]);const[cx3,cz3]=cen(p);for(let i=0;i<p.length;i++){const a=p[i],q=p[(i+1)%p.length],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L<.3)continue;const ix=(cx3-a[0]),iz=(cz3-a[1]),k=.18/Math.max(1,Math.hypot(ix,iz));
   quad('plain',[a[0],H+1.05,a[1]],[q[0],H+1.05,q[1]],[q[0]+(cx3-q[0])*k,H+1.05,q[1]+(cz3-q[1])*k],[a[0]+ix*k,H+1.05,a[1]+iz*k],[0,0,1,1],pc.clone().multiplyScalar(.85))}}
  if(arc)p=p.map((v,k)=>[v[0]+shift[k][0],v[1]+shift[k][1]]);
  // rooftop: stainless / blue water tanks, some sheet-metal additions
  if(A>40){const n=A>300?2:1;for(let k=0;k<n;k++){const x=ctr[0]+(rnd()-.5)*Math.min(6,Math.sqrt(A)*.4),z=ctr[1]+(rnd()-.5)*Math.min(6,Math.sqrt(A)*.4);WTANK.push([x,z,H,rnd()<.3?1:0])}}
  if(!big&&A<500&&rnd()<.3){const s2=Math.min(4,Math.sqrt(A)*.3);box(ctr[0]-s2,ctr[0]+s2,H,H+2.6,ctr[1]-s2,ctr[1]+s2,C(pick([0x3b6fa0,0x8a8f94,0xa65a3a,0x6f8a6a])),'plain')}
  // front facade: air-conditioner boxes, horizontal sign over the arcade, vertical blade sign on floors 2-3
  const fl=[...fronts].map(i=>edgeOut(p.length===b.p.length?b.p:p,i)).filter(e=>e.L>3);if(!fl.length&&!big&&A<1500)fl.push(edgeOut(b.p,longest(b.p)));
  if(!big)fl.forEach((e,fi)=>{const lv=Math.round(H/FH);for(let f=1;f<Math.min(lv,8);f++){const n=e.L>8?2:1;for(let k=0;k<n;k++){if(rnd()<.35)continue;const t=.15+rnd()*.7;ACU.push([e.a[0]+(e.b[0]-e.a[0])*t+e.nx*.2,e.a[1]+(e.b[1]-e.a[1])*t+e.nz*.2,f*FH+.25,Math.atan2(e.nx,e.nz)])}}
   if(fi>0&&rnd()<.5)return;const o=.24,ax=e.a[0]+e.nx*o,az=e.a[1]+e.nz*o,bx=e.b[0]+e.nx*o,bz=e.b[1]+e.nz*o,i=Math.floor(rnd()*16),cc=i%2,rr=Math.floor(i/2),v1=1-(512+rr*64)/1024;
   quadOut('sign',[[ax,FH+.15,az],[bx,FH+.15,bz],[bx,FH+1.3,bz],[ax,FH+1.3,az]],[e.mx-e.nx,FH,e.mz-e.nz],[cc*.5,v1-.0625,cc*.5+.5,v1],WHITE);
   if(H>FH*2.5){const t=rnd()<.5?.12:.88,sx=e.a[0]+(e.b[0]-e.a[0])*t,sz=e.a[1]+(e.b[1]-e.a[1])*t,k=Math.floor(rnd()*16),top=Math.min(H-.5,FH*3+.2),uv=[k/16,.5,(k+1)/16,1];const p0=[sx,FH+1.5,sz],p1=[sx+e.nx*1.3,FH+1.5,sz+e.nz*1.3],p2=[sx+e.nx*1.3,top,sz+e.nz*1.3],p3=[sx,top,sz];quad('sign',p0,p1,p2,p3,uv,WHITE);quad('sign',p1,p0,p3,p2,uv,WHITE)}});
}
 const poly=p,bb=[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))],rec={poly,bb,H};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}});
// building signs for named big buildings
{const put=(key,txt,h,bg,fg)=>{const L=MALLSIGN[key];if(!L)return;const s=L.reduce((a,b)=>b.A>a.A?b:a);const e=s.e;textPlane(txt,Math.min(e.L*.7,txt.length*h*.75),h,bg,fg,e.mx+e.nx*.3,Math.min(s.H-2,s.H*.8),e.mz+e.nz*.3,e.ry)};
 put('大魯閣新時代','iFG 遠雄台中店',3,'#8b1a1a','#ffffff');put('lala','LaLaport TAICHUNG',3.4,'#ffffff','#1d1d1d');put('transfer','臺中轉運中心 TAICHUNG TRANSFER CENTER',2,'#f4f4f2','#0b5d3b');put('宮原眼科','宮原眼科',1.6,'#2d1e16','#f3d9a4')}
// trees, lamps and parked scooters along the real streets
RD.forEach(r=>{const big=['primary','trunk','secondary'].includes(r.t),mid=r.t==='tertiary';for(const q of trimmed(r.p))for(let i=1;i<q.length;i++){const[x0,z0]=q[i-1],[x1,z1]=q[i],L=Math.hypot(x1-x0,z1-z0);if(L<1)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;
 let med=0;if(r.o&&r.n){const P=partner(r,(x0+x1)/2,(z0+z1)/2);if(P&&P.d-r.w/2-P.w/2<40)med=((P.px-(x0+x1)/2)*nx+(P.pz-(z0+z1)/2)*nz)>0?1:-1}
 for(let s=4;s<L-3;s+=big?11:mid?15:40){const t=s/L,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(inHand(x,z))continue;const o=r.w/2+(big||mid?1.5:.8);
  if(big||mid||rnd()<.25)for(const sd of[-1,1])if(sd!==med)TREES.push([x+nx*o*sd,z+nz*o*sd,big?1.1:.9]);
  if((big||mid)&&Math.round(s/11)%3===0)for(const sd of[-1,1])if(sd!==med)LAMPS.push([x+nx*(o-.7)*sd,z+nz*(o-.7)*sd,Math.atan2(-nx*sd,-nz*sd)]);
  if(!big&&r.w>=6&&rnd()<(mid?.28:.18)){const cx=x-nx*(r.w/2-1.15),cz=z-nz*(r.w/2-1.15);if(!inHand(cx,cz))PCAR.push([cx,cz,Math.atan2(-(z1-z0),x1-x0)+(rnd()<.5?0:Math.PI)])}
  if(!big&&rnd()<.5)for(let k=0;k<3;k++)PARK.push([x+nx*(r.w/2+.6)+(x1-x0)/L*k*.9,z+nz*(r.w/2+.6)+(z1-z0)/L*k*.9,Math.atan2(nx,nz)])}}});
MEDTREE.forEach(t=>TREES.push(t));
// collision with real building footprints
function collideBld(pos,y,r){if(y>8)return;const k=gkey(pos.x,pos.z),L=BGRID.get(k);if(!L)return;for(const b of L){if(pos.x<b.bb[0]-r||pos.x>b.bb[1]+r||pos.z<b.bb[2]-r||pos.z>b.bb[3]+r)continue;const p=b.poly;let best=1e9,bx=0,bz=0;
 for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1;let t=((pos.x-a[0])*dx+(pos.z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(pos.x-qx,pos.z-qz);if(d<best){best=d;bx=qx;bz=qz}}
 const ins=inPoly(pos.x,pos.z,p);if(ins||best<r){let nx=pos.x-bx,nz=pos.z-bz,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(ins){nx=-nx;nz=-nz}pos.x=bx+nx*r;pos.z=bz+nz*r}}}
// fit a hand-made model into a real footprint (oriented bounding box)
function fitXF(poly,mc,mw,md,scaleFit){let best=null;for(let a=0;a<180;a+=1){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;poly.forEach(([x,z])=>{const u=x*c+z*s,v=-x*s+z*c;x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,v);z1=Math.max(z1,v)});const ar=(x1-x0)*(z1-z0);if(!best||ar<best.ar)best={ar,r,c,s,x0,x1,z0,z1}}
 let{r,c,s,x0,x1,z0,z1}=best;let w=x1-x0,d=z1-z0;if(w<d){r+=Math.PI/2;[w,d]=[d,w]}const[cx,cz]=cen(poly);const k=scaleFit?Math.min(w/mw,d/md):1;
 // choose the 180° flip that puts the model's front (-z) toward the nearest street
 let pick=r;{let bd=1e9;for(const rr of[r,r+Math.PI]){const fx=cx+Math.sin(rr)*d,fz=cz-Math.cos(rr)*d;let m=1e9;RD.forEach(q=>q.p.forEach(([x,z])=>{const dd=Math.hypot(x-fx,z-fz);if(dd<m)m=dd}));if(m<bd){bd=m;pick=rr}}}
 return{tx:cx,tz:cz,ox:mc[0],oz:mc[1],c:Math.cos(pick),s:Math.sin(pick),k}}

