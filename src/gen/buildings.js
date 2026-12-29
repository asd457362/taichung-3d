await LOAD.step(.2,'蓋街屋');
// buildings
let PLATF=null,TRANSFER=null,TRF2=null,TRCOLS=[],BAKECTL=null;const BLD=[],BGRID=new Map(),gkey=(x,z)=>Math.floor(x/25)+','+Math.floor(z/25);
// is a point inside any building outline; the box first, because the full test over every outline in the city takes seconds when asked for thousands of points.
// Goes through BLD and not BGRID: some outlines are only in BLD, to keep trees out (treeBlock in zones/west/museum.js)
const PLANG=growGrid(BLD,b=>b.bb,25),inPlan=(x,z)=>PLANG(x,z,b=>{const q=b.bb;return x>=q[0]&&x<=q[1]&&z>=q[2]&&z<=q[3]&&inPoly(x,z,b.poly)});
// some building whose box comes within 6 m of the point and for which f holds
const BNEAR=growGrid(BLD,b=>[b.bb[0]-6,b.bb[1]+6,b.bb[2]-6,b.bb[3]+6],25);
const BPAL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8,0xeae3d2,0xc8ccd0];
// outward side of an edge from the winding of the outline: a centre point is on the wrong side of some walls of an L- or U-shaped plan
function wallQuads(p,y0,y1,g,col,uvf){const sg=pArea(p)>0?1:-1;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.2)continue;quadOut(g,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[(a[0]+b[0])/2-(b[1]-a[1])/L*sg,(y0+y1)/2,(a[1]+b[1])/2+(b[0]-a[0])/L*sg],uvf(L,i),col)}}
function edgeOut(p,i){const sg=pArea(p)>0?1:-1,a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const nx=(b[1]-a[1])/L*sg,nz=-(b[0]-a[0])/L*sg,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;return{a,b,L,nx,nz,mx,mz,ry:Math.atan2(nx,nz)}}
const longest=p=>{let bi=0,bl=0;for(let i=0;i<p.length;i++){const L=Math.hypot(p[(i+1)%p.length][0]-p[i][0],p[(i+1)%p.length][1]-p[i][1]);if(L>bl){bl=L;bi=i}}return bi};
const MALLSIGN={};
const BUSY=(x,z)=>[ZONE.busStation.asphalt,ZONE.taxiLane.rim,ZONE.taxiLane.poly].some(P=>inPoly(x,z,P));// bus and taxi lanes: nothing is parked there
const TRP0=(WORLD.buildings.find(b=>b.k==='transfer')||{}).p;// OSM shophouses overlapping the transfer centre footprint sit inside its bus hall — drop them
const inTRP=(p,cx,cz)=>TRP0&&[[cx,cz],...p].some(([x,z])=>inPoly(x,z,TRP0));
// station-front deck and grand stair (zones/station/front_platform.js): an infill plot in here is hidden inside the stair and only its collision shows
const DECKP=[[111.5,-14.2],[59.6,-29.7],[64.6,-46.6],[116.5,-31.1]];
// b.x: plots added by scripts/zone_infill.py (last in the list; own random sequence, so the rest of the city stays as it was); b.s: footprint replaced by such plots
let seedX=null;await LOAD.each(WORLD.buildings,b=>{if(b.x&&seedX===null){seedX=-854639356/* where the shared sequence stood after the OSM buildings before streetHouse() got its own; keeps trees, cars and the station as they were */;seed=4242}if(b.s)return;let p=b.p;if(b.k==='house'&&Math.hypot(p[0][0]-143.4,p[0][1]+44.1)<.2)p=p.map(([x,z])=>[x-43,z+20]);/* the station-front lift tower is modelled in front_platform.js: its plain box goes inside the solid podium, so the shared random sequence stays the same */const[cx,cz]=cen(p);if(inHand(cx,cz)||(b.k!=='transfer'&&inTRP(p,cx,cz))||b.n==='精武火車站'||b.n==='舊臺中後站'||b.n==='大魯閣新時代'||b.n==='臺中市公有建國零售市場'||b.n==='天幕空橋'||b.k==='brick'||(b.k==='mall'&&(b.n==='北館'||b.n==='南館')))return;const A=Math.abs(pArea(p));
 let H=3.6+(b.lv-1)*3.3;const col0=C(pick(BPAL)).offsetHSL(0,0,(rnd()-.5)*.05),roofC=C(0x9b9893),sty=b.lv>=8?pick([1,3,3,1,2,3]):pick([0,0,2,1,0,2,3]),ftint=col0.clone().lerp(WHITE,.6),fuv=(L,v0,v1)=>[sty*100,v0,sty*100+L/12,v1];
 if(b.lmk==='open')return;// walk-in landmark with its own colliders (after the shared draws, so the rest of the city keeps its looks)
 if(b.x&&inPoly(cx,cz,DECKP)){rnd();return}// same number of draws as if it were built, so the plots that follow keep their looks
 if(b.k==='warehouse'){H=6.5;wallQuads(p,0,H,'wall',C(0xd8cfbf),L=>[0,0,L/2,H/2]);fillPoly(p,H,'plain',C(0x5f5a55))}
 else if(b.k==='mall'){H=Math.max(18,b.lv*4.2);wallQuads(p,0,6,'shop',WHITE,L=>[0,0,L/16,1]);wallQuads(p,6,H,'office',C(b.n?0xe4d8c4:0xf2f0eb),L=>[0,6/3.6,L/4,H/3.6]);fillPoly(p,H,'plain',C(0xb0b3b6));const i=longest(p);(MALLSIGN[b.n||'lala']=MALLSIGN[b.n||'lala']||[]).push({e:edgeOut(p,i),H,A})}
 else if(b.k==='transfer'){TRANSFER=p;return}
 else if(b.k==='temple'){H=7;wallQuads(p,0,H,'plain',C(0xa3261f),L=>[0,0,1,1]);fillPoly(p,H,'plain',C(0xc46a2c))}
 else if(b.k==='brick'){H=11;wallQuads(p,0,H,'brick',WHITE,L=>[0,0,L/1.5,H/1.5]);fillPoly(p,H,'plain',C(0x9c4a30));MALLSIGN['宮原眼科']=[{e:edgeOut(p,longest(p)),H,A}]}
 else if(b.lmk)H=CLM[b.lmk].H;// drawn in zones/central; keeps its collision
 else{const r=streetHouse(b,p,A);p=r.p;H=r.H;b.ty=r.ty;for(const u of zUps(b))streetHouse(u,u.p,Math.abs(pArea(u.p)))}
 const poly=p,bb=[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))],rec={poly,bb,H};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}});if(seedX!==null)seed=seedX;
// building signs for named big buildings
{const put=(key,txt,h,bg,fg)=>{const L=MALLSIGN[key];if(!L)return;const s=L.reduce((a,b)=>b.A>a.A?b:a);const e=s.e;textPlane(txt,Math.min(e.L*.7,txt.length*h*.75),h,bg,fg,e.mx+e.nx*.3,Math.min(s.H-2,s.H*.8),e.mz+e.nz*.3,e.ry)};
 put('大魯閣新時代','iFG 遠雄台中店',3,'#8b1a1a','#ffffff');put('lala','LaLaport TAICHUNG',3.4,'#ffffff','#1d1d1d');put('transfer','臺中轉運中心 TAICHUNG TRANSFER CENTER',2,'#f4f4f2','#0b5d3b');put('宮原眼科','宮原眼科',1.6,'#2d1e16','#f3d9a4')}
// trees, lamps and parked scooters along the real streets
const LSB=lateSeed();await LOAD.each(RD,r=>{LSB.at(r);const big=['primary','trunk','secondary'].includes(r.t),mid=r.t==='tertiary';for(const q of trimmed(r.p))for(let i=1;i<q.length;i++){const[x0,z0]=q[i-1],[x1,z1]=q[i],L=Math.hypot(x1-x0,z1-z0);if(L<1)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;
 let med=0;if(r.o&&r.n){const P=partner(r,(x0+x1)/2,(z0+z1)/2);if(P&&P.d-r.w/2-P.w/2<40)med=((P.px-(x0+x1)/2)*nx+(P.pz-(z0+z1)/2)*nz)>0?1:-1}
 for(let s=4;s<L-3;s+=big?11:mid?15:40){const t=s/L,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(inHand(x,z))continue;const o=r.w/2+(big||mid?1.5:.8);
  if(big||mid||rnd()<.25)for(const sd of[-1,1])if(sd!==med)TREES.push([x+nx*o*sd,z+nz*o*sd,big?1.1:.9]);
  if((big||mid)&&Math.round(s/11)%3===0)for(const sd of[-1,1])if(sd!==med)LAMPS.push([x+nx*(o-.7)*sd,z+nz*(o-.7)*sd,Math.atan2(-nx*sd,-nz*sd)]);
  if(!big&&r.w>=6&&rnd()<(mid?.28:.18)&&!inHand(x-nx*(r.w/2-1.15),z-nz*(r.w/2-1.15)))rnd();// cars at the kerb: kit/parking.js; the draws stay, so that everything after them stays
  if(!big&&rnd()<.5)for(let k=0;k<3;k++){const q=[x+nx*(r.w/2+.6)+(x1-x0)/L*k*.9,z+nz*(r.w/2+.6)+(z1-z0)/L*k*.9,Math.atan2(nx,nz)];if(!BUSY(q[0],q[1]))PARK.push(q)}}}});LSB.end();
MEDTREE.forEach(t=>TREES.push(t));
// collision with real building footprints
function collideBld(pos,y,r){if(y>8||y<-3.4)return;const k=gkey(pos.x,pos.z),L=BGRID.get(k);if(!L)return;for(const b of L){if(pos.x<b.bb[0]-r||pos.x>b.bb[1]+r||pos.z<b.bb[2]-r||pos.z>b.bb[3]+r)continue;const p=b.poly;let best=1e9,bx=0,bz=0;
 for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1;let t=((pos.x-a[0])*dx+(pos.z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(pos.x-qx,pos.z-qz);if(d<best){best=d;bx=qx;bz=qz}}
 const ins=inPoly(pos.x,pos.z,p);if(ins||best<r){let nx=pos.x-bx,nz=pos.z-bz,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(ins){nx=-nx;nz=-nz}pos.x=bx+nx*r;pos.z=bz+nz*r}}}
// fit a hand-made model into a real footprint (oriented bounding box)
function fitXF(poly,mc,mw,md,scaleFit){let best=null;for(let a=0;a<180;a+=1){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;poly.forEach(([x,z])=>{const u=x*c+z*s,v=-x*s+z*c;x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,v);z1=Math.max(z1,v)});const ar=(x1-x0)*(z1-z0);if(!best||ar<best.ar)best={ar,r,c,s,x0,x1,z0,z1}}
 let{r,c,s,x0,x1,z0,z1}=best;let w=x1-x0,d=z1-z0;if(w<d){r+=Math.PI/2;[w,d]=[d,w]}const[cx,cz]=cen(poly);const k=scaleFit?Math.min(w/mw,d/md):1;
 // choose the 180° flip that puts the model's front (-z) toward the nearest street
 let pick=r;{let bd=1e9;for(const rr of[r,r+Math.PI]){const fx=cx+Math.sin(rr)*d,fz=cz-Math.cos(rr)*d;let m=1e9;RD.forEach(q=>q.p.forEach(([x,z])=>{const dd=Math.hypot(x-fx,z-fz);if(dd<m)m=dd}));if(m<bd){bd=m;pick=rr}}}
 return{tx:cx,tz:cz,ox:mc[0],oz:mc[1],c:Math.cos(pick),s:Math.sin(pick),k}}

