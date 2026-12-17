// roads: real widths, junction-aware markings, raised curbs, medians (分隔島), crosswalks, scooter boxes
const RD=[],MAJOR=new Set(['primary','trunk','secondary','tertiary']);
const MKTP=(WORLD.buildings.find(b=>b.n==='臺中市公有建國零售市場')||{p:null}).p;
WORLD.roads.forEach(r=>{if(MKTP&&r.t==='service'&&r.p.filter(p=>inPoly(p[0],p[1],MKTP)).length*2>=r.p.length)return;// 建國市場 interior aisles are built with the market
 if(r.t==='footway'||r.t==='path'||r.t==='cycleway'){ribbon(r.p,r.w,ROADY[r.t],'side');return}
 if(r.t==='pedestrian'){ribbon(r.p,r.w,ROADY[r.t],'plaza');return}
 const ln=parseInt(r.l);if(ln&&CARROAD.has(r.t))r.w=Math.max(r.w*.6,ln*3.3+1.2);RD.push(r)});
// junctions = points shared by two or more drivable ways
const JN=new Map(),jk=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
RD.forEach(r=>{const seen=new Set();r.p.forEach(p=>{const k=jk(p);if(seen.has(k))return;seen.add(k);const j=JN.get(k)||{n:0,w:0,p,ways:[]};j.n++;j.w=Math.max(j.w,r.w);j.ways.push(r);JN.set(k,j)})});
const jR=p=>{const j=JN.get(jk(p));return j&&j.n>=2?j.w/2+2.5:0};
// split a path into pieces that stop short of junctions
function trimmed(p){const out=[];let cur=[];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const ra=jR(a),rb=jR(b),ta=Math.min(1,ra/L),tb=Math.max(0,1-rb/L);
 if(ra>0&&cur.length){out.push(cur);cur=[]}if(ta<tb){const A=[a[0]+(b[0]-a[0])*ta,a[1]+(b[1]-a[1])*ta],B=[a[0]+(b[0]-a[0])*tb,a[1]+(b[1]-a[1])*tb];if(!cur.length)cur.push(A);cur.push(B)}if(rb>0&&cur.length){out.push(cur);cur=[]}}
 if(cur.length>1)out.push(cur);return out.filter(q=>q.length>1)}
function wall(p,off,y0,y1,col){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.05)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;quad('plain',[x0+nx*off,y0,z0+nz*off],[x1+nx*off,y0,z1+nz*off],[x1+nx*off,y1,z1+nz*off],[x0+nx*off,y1,z0+nz*off],[0,0,1,1],col)}}
// dual carriageways: find the opposite one-way of the same street and the gap between them
const ONE=RD.filter(r=>r.o&&r.n&&CARROAD.has(r.t));
function partner(r,x,z){let best=null;ONE.forEach(q=>{if(q===r||q.n!==r.n)return;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,px,pz,w:q.w}}});return best}
const CURB=C(0xcfccc4),CURBW=C(0xb3afa6),MEDTREE=[],MANH=[];
RD.forEach(r=>{const y=ROADY[r.t]||.07,major=MAJOR.has(r.t),wide=r.w>=14&&!r.o&&['primary','trunk'].includes(r.t);
 ribbon(r.p,r.w,y,'asph');
 for(const q of trimmed(r.p)){
  // per-segment median side (+1 right / -1 left) and gap for dual carriageways
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,seg=[a,b];
   let med=0,gap=0;if(r.o&&r.n){const P=partner(r,mx,mz);if(P){const g=P.d-r.w/2-P.w/2;if(g>.8&&g<40){gap=g;med=((P.px-mx)*nx+(P.pz-mz)*nz)>0?1:-1}}}
   const pcol=['primary','trunk'].includes(r.t)?C(0xc8302a):C(0xe9b72a),kerb=(sd)=>{ribbon(seg,3.2,.16,'side',WHITE,sd*(r.w/2+1.6));ribbon(seg,.35,.17,'plain',CURB,sd*(r.w/2+.17));wall(seg,sd*r.w/2,0,.16,pcol);ribbon(seg,.13,.113,'plain',pcol,sd*(r.w/2-.12));if(rnd()<.35)MANH.push([mx+nx*sd*(r.w/2-1.6),mz+nz*sd*(r.w/2-1.6)])};
   if(major){for(const sd of[-1,1])if(sd!==med)kerb(sd)}
   if(med){const o=med*(r.w/2+gap/4),wM=gap/2;ribbon(seg,wM,.26,'grass',WHITE,o);ribbon(seg,.35,.27,'plain',CURB,med*(r.w/2+.17));wall(seg,med*r.w/2,0,.26,CURBW);
    if(gap>=2.5){const c=med*(r.w/2+gap/2),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,ph=ux>0?6:12;for(let s=ph;s<L-2;s+=24){const x=a[0]+ux*s+nx*c,z=a[1]+uz*s+nz*c;MEDTREE.push([x,z,gap>=5?1.1:.8])}
     if(ux>0)for(let s=18;s<L-2;s+=36)LAMPS.push([a[0]+ux*s+nx*c,a[1]+uz*s+nz*c,Math.atan2(nx,nz)],[a[0]+ux*s+nx*c,a[1]+uz*s+nz*c,Math.atan2(-nx,-nz)])}}
   if(wide){{const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(let s2=8;s2<L-4;s2+=16)MEDTREE.push([a[0]+ux*s2,a[1]+uz*s2,.75])}ribbon(seg,2.2,.3,'plain',CURB);wall(seg,1.1,0,.3,CURBW);wall(seg,-1.1,0,.3,CURBW);ribbon(seg,1.6,.75,'grass',C(0x6e8f4f));wall(seg,.8,.3,.75,C(0x58763f));wall(seg,-.8,.3,.75,C(0x58763f))}
   else if(['primary','trunk','secondary'].includes(r.t)&&!r.o){ribbon(seg,.14,.115,'plain',C(0xf2c230),.18);ribbon(seg,.14,.115,'plain',C(0xf2c230),-.18)}
   if(major){ribbon(seg,.15,.112,'plain',C(0xeeeeee),r.w/2-.5);ribbon(seg,.15,.112,'plain',C(0xeeeeee),-r.w/2+.5)}
   // lane dashes from the lane count
   const lanes=Math.max(1,Math.round((r.w-1.2)/3.3)),per=r.o?lanes:Math.max(1,Math.floor(lanes/2));
   if(r.w>=9){const a2=Math.atan2(b[0]-a[0],b[1]-a[1]),offs=[];if(r.o){for(let k=1;k<lanes;k++)offs.push(-r.w/2+.6+k*(r.w-1.2)/lanes)}else{const hw=wide?(r.w/2-1.1):r.w/2;for(let k=1;k<per;k++){const o=(wide?1.1:0)+k*(hw-.6)/per;offs.push(o,-o)}}
    for(let s=2;s<L-2;s+=8){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;offs.forEach(o=>DASH.push([x+nx*o,z+nz*o,.15,3,a2,0]))}}}}});
// crosswalks, stop lines and scooter waiting boxes at junctions
JN.forEach(j=>{if(j.n<2)return;const R=j.w/2+2.5;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));if(i<0)return;for(const k of[i-1,i+1]){const q=r.p[k];if(!q)continue;const dx=q[0]-j.p[0],dz=q[1]-j.p[1],L=Math.hypot(dx,dz);if(L<R+4)continue;const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,a=Math.atan2(ux,uz),cx=j.p[0]+ux*(R+1.2),cz=j.p[1]+uz*(R+1.2);
 if(inHand(cx,cz))continue;for(let o=-r.w/2+.7;o<=r.w/2-.6;o+=1.1)ZEBRA.push([cx+nx*o,cz+nz*o,.55,3,a]);
 // stop line on the approaching (right-hand) half, 1 m behind the crosswalk
 const sx=j.p[0]+ux*(R+3.4),sz=j.p[1]+uz*(R+3.4),half=r.o?r.w-1:r.w/2-.6,side=r.o?0:-r.w/4;DASH.push([sx+nx*side,sz+nz*side,half,.4,a,0]);
 if(MAJOR.has(r.t)&&r.w>=12){const bx=j.p[0]+ux*(R+5.6),bz=j.p[1]+uz*(R+5.6),o=r.o?0:-r.w/4,w2=r.o?r.w/2-1:r.w/4-.6;for(const s2 of[-1,1])DASH.push([bx+nx*(o+s2*w2),bz+nz*(o+s2*w2),.15,3,a,0]);for(const t2 of[-1.5,1.5])DASH.push([bx+ux*t2+nx*o,bz+uz*t2+nz*o,w2*2,.15,a,0])}}})});
// rails at grade / viaducts beyond the hand-made deck
WORLD.rails.forEach(r=>{const el=+r.l>0||r.b;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inHand(mid[0],mid[1]))continue;
 if(el){ribbon([a,b],6,14.4,'plain',C(0xbdb8ae));ribbon([a,b],3,14.6,'gravel');const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=28){const t=s/L,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;box(x-.9,x+.9,0,14.4,z-.9,z+.9,C(0xbdb8ae),'plain');col(x-.9,x+.9,z-.9,z+.9,0,14)}}
 else{ribbon([a,b],3,.12,'gravel');ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),.72);ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),-.72)}}});
// street index used to find facades that face a road
const RSEG=new Map(),rkey=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30),WTANK=[],ACU=[];
RD.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],seg={a,b,w:r.w},L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/15);const ks=new Set();for(let k=0;k<=n;k++)ks.add(rkey(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));ks.forEach(k=>{if(!RSEG.has(k))RSEG.set(k,[]);RSEG.get(k).push(seg)})}});
function roadFacing(e){const mx=e.mx+e.nx,mz=e.mz+e.nz;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const L=RSEG.get((Math.floor(mx/30)+dx)+','+(Math.floor(mz/30)+dz));if(!L)continue;for(const s2 of L){const ex=s2.b[0]-s2.a[0],ez=s2.b[1]-s2.a[1],l2=ex*ex+ez*ez||1;let t=((mx-s2.a[0])*ex+(mz-s2.a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));const qx=s2.a[0]+ex*t,qz=s2.a[1]+ez*t,d=Math.hypot(qx-mx,qz-mz);if(d<s2.w/2+6&&(qx-e.mx)*e.nx+(qz-e.mz)*e.nz>0)return true}}return false}
