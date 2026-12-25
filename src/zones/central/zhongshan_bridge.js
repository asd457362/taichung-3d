await LOAD.step(.53,'蓋中區');
// ---------- 中山綠橋 (1908, repaired 2018) and the planted ledges of the 綠川 ----------
// Arch bridge with concrete posts, a railing with openings and Art Nouveau cast-iron spacers, lamp posts at the ends (after written descriptions of the 2018 repair; sizes of the parts are estimates).
if(RIVER){const CON=C(0xcfc6b4),CO2=C(0xb9b09e),IRON=C(0x2f3d38),DK=C(0x3b3a36),BR=C(0xa9a294);
 for(const[a,b]of CBRIDGE){let ch=RIVER.CH.find(p=>p.some(q=>Math.hypot(q[0]-a[0],q[1]-a[1])<.3)&&p.some(q=>Math.hypot(q[0]-b[0],q[1]-b[1])<.3));if(!ch)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=uz,nz=-ux;if(!inPoly((a[0]+b[0])/2+nx*.5,(a[1]+b[1])/2+nz*.5,ch)){nx=-nx;nz=-nz}
  const f={ax:a[0],az:a[1],ux,uz,nx,nz,L},Q=(t,o,y)=>EP(f,t,o,y),q4=(A,B,D,E,c,col)=>quadOut('plain',[A,B,D,E],c,[0,0,1,1],col),bx=(t0,t1,o0,o1,y0,y1,c)=>{const m=Q((t0+t1)/2,(o0+o1)/2,(y0+y1)/2),s=(p,q,r,t)=>q4(p,q,r,t,m,c);s(Q(t0,o1,y0),Q(t1,o1,y0),Q(t1,o1,y1),Q(t0,o1,y1));s(Q(t0,o0,y0),Q(t1,o0,y0),Q(t1,o0,y1),Q(t0,o0,y1));s(Q(t0,o0,y1),Q(t1,o0,y1),Q(t1,o1,y1),Q(t0,o1,y1));s(Q(t0,o0,y0),Q(t1,o0,y0),Q(t1,o1,y0),Q(t0,o1,y0));s(Q(t0,o0,y0),Q(t0,o1,y0),Q(t0,o1,y1),Q(t0,o0,y1));s(Q(t1,o0,y0),Q(t1,o1,y0),Q(t1,o1,y1),Q(t1,o0,y1))};
  // arch: face with voussoirs, 3 m of vault behind it, dark beyond
  const t0=.9,t1=L-.9,K=QN==='low'?10:22,ya=t=>{const u=(t-t0)/(t1-t0)*2-1;return -2+1.5*Math.sqrt(Math.max(0,1-u*u))},c0=Q(L/2,-2,-1);let pv=null;
  bx(0,t0,-.3,.12,-2.6,0,BR);bx(t1,L,-.3,.12,-2.6,0,BR);
  for(let i=0;i<=K;i++){const t=t0+(t1-t0)*(1-Math.cos(Math.PI*i/K))/2,y=ya(t);if(pv){const[s,z]=pv,vc=i%2?CON:CO2,y2=Math.min(0,z+.32),y3=Math.min(0,y+.32);q4(Q(s,.12,z),Q(t,.12,y),Q(t,.12,0),Q(s,.12,0),c0,BR);q4(Q(s,.17,z),Q(t,.17,y),Q(t,.17,y3),Q(s,.17,y2),c0,vc);q4(Q(s,.17,z),Q(t,.17,y),Q(t,-3,y),Q(s,-3,z),Q((s+t)/2,-1.5,3),DK.clone().lerp(BR,.35))}pv=[t,y]}
  q4(Q(0,-3,-2.6),Q(L,-3,-2.6),Q(L,-3,-.4),Q(0,-3,-.4),Q(L/2,-6,-1),C(0x0c0d0c));q4(Q(0,.1,-2.1),Q(L,.1,-2.1),Q(L,-3,-2.1),Q(0,-3,-2.1),Q(L/2,-1,-5),C(0x20271f));
  // deck edge and railing
  bx(-.2,L+.2,-.32,.24,-.16,.3,CON);const n=6,s=(L-.6)/n;for(let i=0;i<=n;i++){const t=.3+s*i,end=i===0||i===n,w=end?.3:.17,h=end?1.45:1.12;bx(t-w,t+w,-.04-w,-.04+w,.3,h,CON);bx(t-w-.05,t+w+.05,-.09-w,.01+w,h,h+.1,CO2);
   if(end){bx(t-.05,t+.05,-.09,.01,h+.1,h+1.75,IRON);bx(t-.11,t+.11,-.15,.07,h+.1,h+.32,IRON);bx(t-.1,t+.1,-.14,.06,h+1.7,h+1.8,IRON);
    const G=QN==='low'?6:10,R=.2,gy=h+1.98,gc=Q(t,-.04,gy);for(let j=0;j<G/2;j++)for(let k=0;k<G;k++){const S1=(j,k)=>{const p=Math.PI*j/(G/2),q=k/G*6.2832;return[gc[0]+R*Math.sin(p)*Math.cos(q),gy+R*Math.cos(p),gc[2]+R*Math.sin(p)*Math.sin(q)]};quadOut('lit',[S1(j,k),S1(j,k+1),S1(j+1,k+1),S1(j+1,k)],gc,[0,0,1,1],C(0xfff0cf))}}
   if(i<n){const p=t+(i===0?.3:.17),q=t+s-(i===n-1?.3:.17),m=(p+q)/2;bx(p,q,-.13,.05,.86,1.02,CON);bx(p,q,-.13,.05,.3,.38,CO2);if(QN==='low'){bx(p,q,-.06,-.02,.6,.64,IRON);continue}
    // iron spacer: two rings with whiplash curves to the posts
    const ring=(c,y,r,a0=0,a1=6.2832,N=14)=>{for(let k=0;k<N;k++){const A=a0+(a1-a0)*k/N,B=a0+(a1-a0)*(k+1)/N,P=(g,e)=>Q(c+Math.cos(g)*(r+e),-.02,y+Math.sin(g)*(r+e));quad('plain',P(A,-.014),P(B,-.014),P(B,.014),P(A,.014),[0,0,1,1],IRON)}};
    ring(m,.62,.2);ring(m,.62,.1);for(const g of[-1,1]){ring(m+g*.42,.62,.22,g>0?1.57:-1.57,g>0?4.71:1.57,9);ring(m+g*.36,.62,.1);bx(m+g*.64-.012,m+g*.64+.012,-.04,-.015,.38,.86,IRON)}bx(p,q,-.035,-.015,.6,.63,IRON)}}
  ocol({cx:a[0],cz:a[1],ax:ux,az:uz},-.3,L+.3,-.35,.35,-.5,1.3)}
 // ---- 綠川 and 柳川 in 中區: a low planted ledge in stone along the foot of the long walls (widths and planting are estimates)
 RIVER.plants=[];const inC=(x,z)=>CENTRAL&&inPoly(x,z,CENTRAL.district);for(const p of RIVER.CH)for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<16||!inC((a[0]+b[0])/2,(a[1]+b[1])/2))continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=-uz,nz=ux;if(!inPoly((a[0]+b[0])/2+nx*.6,(a[1]+b[1])/2+nz*.6,p)){nx=-nx;nz=-nz}
   // only where the channel is wide enough to keep its water
   let W=0;while(W<14&&inPoly((a[0]+b[0])/2+nx*(W+.5),(a[1]+b[1])/2+nz*(W+.5),p))W+=.5;const w=Math.min(1.7,W*.2);if(w<.7)continue;const q=(t,o,y)=>[a[0]+ux*t+nx*o,y,a[1]+uz*t+nz*o],Y=-1.35,ctr=q(L/2,0,-3),n=Math.ceil(L/6);
   for(let k=0;k<n;k++){const t0=L*k/n,t1=L*(k+1)/n,m=q((t0+t1)/2,w,0);if(!inPoly(m[0]+nx*.3,m[2]+nz*.3,p))continue;const v=.9+.2*zh(k,i,4);quadOut('wall',[q(t0,w,-2.6),q(t1,w,-2.6),q(t1,w,Y+.12),q(t0,w,Y+.12)],ctr,[t0/2,0,t1/2,.65],C(0xb4aea0).multiplyScalar(v));quadOut('plain',[q(t0,w,Y+.12),q(t1,w,Y+.12),q(t1,w-.28,Y+.12),q(t0,w-.28,Y+.12)],ctr,[0,0,1,1],C(0xc4beb0).multiplyScalar(v));quadOut('gravel',[q(t0,0,Y),q(t1,0,Y),q(t1,w-.28,Y),q(t0,w-.28,Y)],ctr,[t0/2,0,t1/2,.4],C(0x6f6a4c));
    for(let j=0;j<(t1-t0)*2.6;j++){const u=zh(j,k,i+1),r=zh(k,j,i+7),c=q(t0+(t1-t0)*u,.15+r*(w-.5),0);RIVER.plants.push([c[0],c[2],Y-.03,.5+zh(j,i,k)*.75,r*6.28,u])}}}}
