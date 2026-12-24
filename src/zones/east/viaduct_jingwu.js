// ---------- 東段高架鐵路 + 精武車站: from the station the four tracks converge onto the two real mainlines (OSM rails 0/1) and run on a twin-track viaduct to 精武 and beyond ----------
const ELINE=(()=>{
 // concrete parts seen from the street: a box girder below the deck slab, piers with a flared head, a plinth and a rain pipe (shuttering marks come from the 'wall' texture, 2 m to the tile)
 const vQ=(p,ctr,w,h,c)=>quadOut('wall',p,ctr,[0,0,w/2,h/2],c),VC=C(0xb7b2a7),VD=C(0x9c988e);
 const girder=(a0,a1,b1,b0)=>{// plan corners: a side start/end, b side end/start
  const L=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),W=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),P=(a,b,t,y)=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t],mx=(a0[0]+b1[0])/2,mz=(a0[1]+b1[1])/2;vQ([P(a0,b0,0,12.5),P(a1,b1,0,12.5),P(a1,b1,1,12.5),P(a0,b0,1,12.5)],[mx,20,mz],L,W,VC);
  for(const[u0,u1]of W>20?[[.06,.3],[.7,.94]]:[[.2,.8]]){const k=.5/W;vQ([P(a0,b0,u0+k,11.55),P(a1,b1,u0+k,11.55),P(a1,b1,u1-k,11.55),P(a0,b0,u1-k,11.55)],[mx,20,mz],L,W*(u1-u0),VD);const m=P(P(a0,b0,(u0+u1)/2,0).filter((_,i)=>i!==1),P(a1,b1,(u0+u1)/2,0).filter((_,i)=>i!==1),.5,12);vQ([P(a0,b0,u0+k,11.55),P(a1,b1,u0+k,11.55),P(a1,b1,u0,12.5),P(a0,b0,u0,12.5)],m,L,1,VC);vQ([P(a0,b0,u1-k,11.55),P(a1,b1,u1-k,11.55),P(a1,b1,u1,12.5),P(a0,b0,u1,12.5)],m,L,1,VC)}};
 const vPier=(x,z,ux,uz,y0)=>{const vx=-uz,vz=ux,at=(s,t,y)=>[x+ux*s+vx*t,y,z+uz*s+vz*t],ring=(a,b,y1,a2,b2,y2,c)=>{for(const[s0,t0,s1,t1]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])vQ([at(s0*a,t0*b,y1),at(s1*a,t1*b,y1),at(s1*a2,t1*b2,y2),at(s0*a2,t0*b2,y2)],[x,(y1+y2)/2,z],2*(s0===s1?b:a),y2-y1,c)},top=(a,b,y,up,c)=>vQ([at(-a,-b,y),at(a,-b,y),at(a,b,y),at(-a,b,y)],[x,y+(up?-3:3),z],2*a,2*b,c);
  ring(1.4,1.55,y0,1.4,1.55,.35,VD);top(1.4,1.55,.35,true,VD);ring(.95,1.15,.35,.95,1.15,9.3,VC);ring(.95,1.15,9.3,1.1,2.7,11.0,VC);ring(1.1,2.7,11,1.1,2.7,11.55,VC);top(1.1,2.7,11.55,true,VC);
  const p=at(.6,1.24,0);box(p[0]-.08,p[0]+.08,.35,11,p[2]-.08,p[2]+.08,C(0x7f8583),'plain');col(x-1.2,x+1.2,z-1.2,z+1.2,y0,12.5)};const R0=WORLD.rails[0].p,R1=WORLD.rails[1].p,XE=332,CONC=C(0xcfc9bc),TRK=C(0x77716a),RAIL=C(0x9aa0a6);
 const clip=P=>{const o=[];for(const p of P){o.push(p);if(p[0]>2300||p[1]<-1800)break}return o};
 const herm=(p0,d0,p1,d1,n=14)=>{const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.55,o=[];for(let i=1;i<n;i++){const t=i/n,h1=2*t**3-3*t**2+1,h2=t**3-2*t**2+t,h3=-2*t**3+3*t**2,h4=t**3-t**2;o.push([h1*p0[0]+h2*d0[0]*L+h3*p1[0]+h4*d1[0]*L,h1*p0[1]+h2*d0[1]*L+h3*p1[1]+h4*d1[1]*L])}return o};
 const dir=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/L,(b[1]-a[1])/L]};
 // through 精武 each line runs straight, a hand's width from its platform edge
 const JQ={c:[(1666.3+1779.8)/2,(-639.1+-785.7)/2],a:dir([1666.3,-639.1],[1762.9,-796.2])},jsta=(P,o)=>{const T=p=>(p[0]-JQ.c[0])*JQ.a[0]+(p[1]-JQ.c[1])*JQ.a[1],at=t=>[JQ.c[0]+JQ.a[0]*t-JQ.a[1]*o,JQ.c[1]+JQ.a[1]*t+JQ.a[0]*o],near=p=>Math.abs(T(p))<130&&Math.hypot(p[0]-JQ.c[0],p[1]-JQ.c[1])<140,i=P.findIndex((p,k)=>k&&T(P[k-1])<0&&T(p)>=0&&Math.hypot(p[0]-JQ.c[0],p[1]-JQ.c[1])<400);const A=P.slice(0,i).filter(p=>!near(p)),B=P.slice(i).filter(p=>!near(p));return[...A,at(-98),at(98),...B]};
 const r0=jsta(clip(R0),-3.0),r1=jsta(clip(R1),2.92);
 // track centrelines (world x,z): station straight → S-curve → mainline
 // west of the platforms (world x −14.5) the four tracks converge onto the two real mainlines (OSM rails 4 north / 5 south), clear of the 20號倉庫 row
 const Z1=39.94,Z2=54.44,XW=-14.5,R4=WORLD.rails[4].p.filter(p=>p[0]>-1400&&p[0]<=-149),R5=WORLD.rails[5].p.filter(p=>p[0]>-1400&&p[0]<=-102).reverse();
 const W1=[...R4,...herm(R4[R4.length-1],dir(R4[R4.length-2],R4[R4.length-1]),[XW,Z1],[1,0],16),[XW,Z1]],W2=[...R5,...herm(R5[R5.length-1],dir(R5[R5.length-2],R5[R5.length-1]),[XW,Z2],[1,0],12),[XW,Z2]];
 const zOn=(P,x)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return null},mrg=(P,x)=>{const z=zOn(P,x),z2=zOn(P,x+1);return[[x,z],dir([x,z],[x+1,z2])]};
 const W0=(()=>{const[m,d]=mrg(W1,-110);return[m,...herm(m,d,[XW,20],[1,0],12),[XW,20]]})(),W3=(()=>{const[m,d]=mrg(W2,-96);return[m,...herm(m,d,[XW,69.5],[1,0],12),[XW,69.5]]})();
 const T1=[...W1,[XE,Z1],...herm([XE,Z1],[1,0],r0[0],dir(r0[0],r0[1])),...r0],T2=[...W2,[XE,Z2],...herm([XE,Z2],[1,0],r1[0],dir(r1[0],r1[1])),...r1];
 const cum=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c};
 const at=(P,c,s)=>{let i=1;while(i<P.length-1&&c[i]<s)i++;const a=P[i-1],b=P[i],seg=c[i]-c[i-1]||1,t=(s-c[i-1])/seg,dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,dx,dz]};
 // outer station tracks merge into the mainlines
 const c1=cum(T1),c2=cum(T2),s1=c1[W1.length]+60,s2=c2[W2.length]+60,m1=at(T1,c1,s1),m2=at(T2,c2,s2);
 const T0=[[-650,20],[XE,20],...herm([XE,20],[1,0],[m1[0],m1[1]],[m1[2],m1[3]],10)],T3=[[-650,69.5],[XE,69.5],...herm([XE,69.5],[1,0],[m2[0],m2[1]],[m2[2],m2[3]],10)];
 // ribbon helper: offset a polyline by d (left of travel direction = +normal)
 const norms=P=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L]});
 const strip=(P,o0,o1,y,mat,col,up=true)=>{const N=norms(P);for(let i=1;i<P.length;i++){const q=(k,o)=>[P[k][0]+N[k][0]*o,y,P[k][1]+N[k][1]*o];const pts=[q(i-1,o0),q(i,o0),q(i,o1),q(i-1,o1)];quadOut(mat,pts,[(pts[0][0]+pts[2][0])/2,y+(up?-5:5),(pts[0][2]+pts[2][2])/2],[0,0,1,1],col)}};
 const wallStrip=(P,o,y0,y1,mat,col,side)=>{const N=norms(P);for(let i=1;i<P.length;i++){const q=(k,y)=>[P[k][0]+N[k][0]*o,y,P[k][1]+N[k][1]*o];quadOut(mat,[q(i-1,y0),q(i,y0),q(i,y1),q(i-1,y1)],[P[i][0]+N[i][0]*(o-side*3),(y0+y1)/2,P[i][1]+N[i][1]*(o-side*3)],[0,0,1,1],col)}};
 const ptrack=P=>{if(P.length<2)return;strip(P,-1.4,1.4,14.55,'plain',TRK);for(const o of[-.56,.56]){strip(P,o-.05,o+.05,14.62,'plain',RAIL)}};
 // deck centreline: midpoint of the two mainlines, resampled every 8 m; station-side transition blends from the 4-track deck
 const mid=[];{const cA=cum(r0);for(let s=0;s<cA[cA.length-1];s+=8){const a=at(r0,cA,s);let best=null;for(let i=1;i<r1.length;i++){const p=r1[i-1],q=r1[i],ex=q[0]-p[0],ez=q[1]-p[1],l2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((a[0]-p[0])*ex+(a[1]-p[1])*ez)/l2)),x=p[0]+ex*t,z=p[1]+ez*t,d=Math.hypot(x-a[0],z-a[1]);if(!best||d<best[2])best=[x,z,d]}if(best[2]<8)mid.push([(a[0]+best[0])/2,(a[1]+best[1])/2])}}
 // 精武: platforms from OSM; the deck keeps its width and the platforms hang beside it
 const JP=[[[1666.3,-639.1],[1762.9,-796.2],[1767.5,-793.4],[1670.9,-636.3]],[[1678.5,-631.4],[1775.2,-788.5],[1779.8,-785.7],[1683.1,-628.6]]],JC=[(1666.3+1779.8)/2,(-639.1+-785.7)/2];
 const JAX=dir(JP[0][0],JP[0][1]),JN=[-JAX[1],JAX[0]],tAt=p=>(p[0]-JC[0])*JAX[0]+(p[1]-JC[1])*JAX[1],JSK=[1e9,-1e9];
 const tr=[];for(let i=0;i<=8;i++){const t=i/8,x=XE+(mid[0][0]-XE)*t,z=44.75+(mid[0][1]-44.75)*t;tr.push([x,z,29-(29-6.5)*t])}
 const DK=[...tr.map(p=>[p[0],p[1]]),...mid.slice(1)],HW=[...tr.map(p=>p[2]),...mid.slice(1).map(()=>6)];
 {const N=norms(DK);for(let i=1;i<DK.length;i++){{const ta=tAt(DK[i-1]),tb=tAt(DK[i]);if(Math.min(Math.abs(ta),Math.abs(tb))<92.5){JSK[0]=Math.min(JSK[0],ta,tb);JSK[1]=Math.max(JSK[1],ta,tb);continue}}const q=(k,s,y)=>[DK[k][0]+N[k][0]*HW[k]*s,y,DK[k][1]+N[k][1]*HW[k]*s];
   quadOut('plain',[q(i-1,-1,14.5),q(i,-1,14.5),q(i,1,14.5),q(i-1,1,14.5)],[DK[i][0],10,DK[i][1]],[0,0,1,1],CONC);
   {const f=v=>[v[0],v[2]];girder(f(q(i-1,-1,0)),f(q(i,-1,0)),f(q(i,1,0)),f(q(i-1,1,0)))}
   for(const s of[-1,1]){quadOut('wall',[q(i-1,s,12.5),q(i,s,12.5),q(i,s,15.8),q(i-1,s,15.8)],[DK[i][0],13,DK[i][1]],[0,0,4,1.65],CONC);
    const r=(k,y)=>[DK[k][0]+N[k][0]*(HW[k]-.6)*s,y,DK[k][1]+N[k][1]*(HW[k]-.6)*s];quadOut('plain',[r(i-1,14.5),r(i,14.5),r(i,15.8),r(i-1,15.8)],[DK[i][0],15,DK[i][1]],[0,0,1,1],CONC);
    quadOut('plain',[q(i-1,s,15.8),q(i,s,15.8),r(i,15.8),r(i-1,15.8)],[DK[i][0],10,DK[i][1]],[0,0,1,1],CONC)}}
  // piers every ~24 m (two under the wide transition / station)
  // none on a carriageway: the deck spans the street, so the pier moves along the line to the nearest free spot (up to 12 m), or is left out
  const onRoad=(p,n,o)=>[[0,0],[1.4,1.4],[1.4,-1.4],[-1.4,1.4],[-1.4,-1.4]].some(([a,b])=>roadsAt(p[0]+n[0]*o+a,p[1]+n[1]*o+b,.3));window.__piers=[0,0];
  for(let i=1;i<DK.length;i+=3){const h=HW[i],offs=h>9?[-(h-3.5),h-3.5]:[0];if(Math.hypot(DK[i][0]-JC[0],DK[i][1]-JC[1])<102)continue;// 精武 has its own hammerhead piers
  for(const o of offs){const q=[0,4,-4,8,-8,12,-12].map(d=>{const j=Math.max(1,Math.min(DK.length-2,i+Math.trunc(d/8))),k=d%8/8,a=DK[j],b=DK[j+Math.sign(k||1)];return[a[0]+(b[0]-a[0])*Math.abs(k),a[1]+(b[1]-a[1])*Math.abs(k)]}).find(q=>!onRoad(q,N[i],o));__piers[q?0:1]++;if(!q)continue;const p=q,x=p[0]+N[i][0]*o,z=p[1]+N[i][1]*o;vPier(x,z,N[i][1],-N[i][0],-5)}}}
 [T0.slice(1),T1.slice(W1.length),T2.slice(W2.length),T3.slice(1)].forEach(ptrack);
 // west deck: spans the outermost tracks at each x, piers under it; beyond x −560 the generic OSM viaduct continues
 const deckZ=x=>{const zs=[W0,W1,W2,W3].map(P=>zOn(P,x)).filter(z=>z!==null),pad=x>-40?3.2+1.8*(x+40)/25.5:3.2;return zs.length?[Math.min(...zs)-pad,Math.max(...zs)+pad]:null};
 {let prev=null;for(let x=XW;x>=-566;x-=3){const d=deckZ(x);if(!d)continue;if(prev){const[x0,a]=prev,b=d,q=(xx,z,y)=>[xx,y,z];
   quadOut('plain',[q(x0,a[0],14.5),q(x,b[0],14.5),q(x,b[1],14.5),q(x0,a[1],14.5)],[x,10,(b[0]+b[1])/2],[0,0,1,1],CONC);girder([x0,a[0]],[x,b[0]],[x,b[1]],[x0,a[1]]);
   for(const k of[0,1]){const sg=k?1:-1;quadOut('wall',[q(x0,a[k],12.5),q(x,b[k],12.5),q(x,b[k],15.8),q(x0,a[k],15.8)],[x,13,(b[0]+b[1])/2],[0,0,1.5,1.65],CONC);quadOut('plain',[q(x0,a[k]-sg*.6,14.5),q(x,b[k]-sg*.6,14.5),q(x,b[k]-sg*.6,15.8),q(x0,a[k]-sg*.6,15.8)],[x,15,(b[0]+b[1])/2],[0,0,1,1],CONC);quadOut('plain',[q(x0,a[k],15.8),q(x,b[k],15.8),q(x,b[k]-sg*.6,15.8),q(x0,a[k]-sg*.6,15.8)],[x,10,(b[0]+b[1])/2],[0,0,1,1],CONC)}}prev=[x,d]}
  // same rule as the east side: shift along the line off any carriageway, or leave the pier out
  const wRoad=(x,z)=>[[0,0],[1.4,1.4],[1.4,-1.4],[-1.4,1.4],[-1.4,-1.4]].some(([a,b])=>roadsAt(x+a,z+b,.3));
  for(let x0=-40;x0>-560;x0-=24)for(const k of[0,1])for(const s of[0,4,-4,8,-8,12,-12]){const x=x0+s,d=deckZ(x);if(!d)continue;const w=d[1]-d[0]>15;if(k&&!w)break;const z=w?(k?d[1]-3.5:d[0]+3.5):(d[0]+d[1])/2;if(wRoad(x,z))continue;
   vPier(x,z,1,0,0);break}}
 [W0,W1,W2,W3].forEach(P=>ptrack(P.filter(p=>p[0]>-570)));
 // 精武車站 itself: zones/east/jingwu.js
 const JW=buildJingwu({JC,ax:JAX,nx:JN,JSK,girder}),stations=[{name:'臺中',stop:{T1:240.5,T2:84.5}},JW.station];
 return{T1,T2,cum,at,JC,stopT:[240.5,84.5],frame:JW.JF,stations,npcPaths:JW.npcPaths,deckZ}})();
