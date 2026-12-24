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
 // 精武: platforms from OSM; the deck widens around them
 const JP=[[[1666.3,-639.1],[1762.9,-796.2],[1767.5,-793.4],[1670.9,-636.3]],[[1678.5,-631.4],[1775.2,-788.5],[1779.8,-785.7],[1683.1,-628.6]]],JC=[(1666.3+1779.8)/2,(-639.1+-785.7)/2];
 const JAX=dir(JP[0][0],JP[0][1]),JN=[-JAX[1],JAX[0]],tAt=p=>(p[0]-JC[0])*JAX[0]+(p[1]-JC[1])*JAX[1],JSK=[1e9,-1e9];
 const hwAt=p=>{const d=Math.hypot(p[0]-JC[0],p[1]-JC[1]);return d<95?13.5:d<125?13.5-(d-95)/30*7.5:6};
 const tr=[];for(let i=0;i<=8;i++){const t=i/8,x=XE+(mid[0][0]-XE)*t,z=44.75+(mid[0][1]-44.75)*t;tr.push([x,z,29-(29-6.5)*t])}
 const DK=[...tr.map(p=>[p[0],p[1]]),...mid.slice(1)],HW=[...tr.map(p=>p[2]),...mid.slice(1).map(hwAt)];
 {const N=norms(DK);for(let i=1;i<DK.length;i++){{const ta=tAt(DK[i-1]),tb=tAt(DK[i]);if(Math.abs(ta)<96&&Math.abs(tb)<96){JSK[0]=Math.min(JSK[0],ta,tb);JSK[1]=Math.max(JSK[1],ta,tb);continue}}const q=(k,s,y)=>[DK[k][0]+N[k][0]*HW[k]*s,y,DK[k][1]+N[k][1]*HW[k]*s];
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
 // 精武車站 (refs: real photos via ChatGPT search + refs/jingwu_gpt_street.jpg), walkable: 1F stair → 2F concourse (tickets, gates) → stairs → 3F side platforms.
 // Local frame: t along the line (JAX), o across (JN); platform A (o<0) beside the north line (eastbound T1), platform B (o>0) beside the south line (westbound T2).
 const ax=JAX,nx=JN,ry=Math.atan2(-ax[1],ax[0]),P2=(t,o,y)=>[JC[0]+ax[0]*t+nx[0]*o,y,JC[1]+ax[1]*t+nx[1]*o],JF={cx:JC[0],cz:JC[1],ax:ax[0],az:ax[1]};
 const Lp=184.4,SW2=11.1,HL=Lp/2+9,PA=[-9.95,-4.56],PB=[4.48,9.95],CY=8.9,CC=12.3,ST=[6,19],SA=[-8.6,-6.2],SB=[6.2,8.6],EH=[-14,2,-3,3];
 const g=new THREE.Group();g.position.set(JC[0],0,JC[1]);g.rotation.y=ry;S.add(g);
 const MC={};const mat=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=o.glass?new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.35,roughness:.1,metalness:.2,depthWrite:false}):new THREE.MeshLambertMaterial({color:c}))};
 const jb=(t0,t1,y0,y1,o0,o1,c,o={})=>{const m=new THREE.Mesh(new THREE.BoxGeometry(t1-t0,y1-y0,o1-o0),mat(c,o));m.position.set((t0+t1)/2,(y0+y1)/2,(o0+o1)/2);m.castShadow=!o.glass;m.receiveShadow=true;g.add(m);return m};
 // slab with rectangular holes: split into a grid at the hole edges
 const slab=(t0,t1,o0,o1,y0,y1,c,holes)=>{const ts=[...new Set([t0,t1,...holes.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=t0&&v<=t1).sort((a,b)=>a-b),os=[...new Set([o0,o1,...holes.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=o0&&v<=o1).sort((a,b)=>a-b);
  for(let i=1;i<ts.length;i++)for(let j=1;j<os.length;j++){const a=ts[i-1],b=ts[i],c0=os[j-1],c1=os[j];if(holes.some(h=>a>=h[0]&&b<=h[1]&&c0>=h[2]&&c1<=h[3]))continue;jb(a,b,y0,y1,c0,c1,c)}};
 const rail=(t0,t1,o0,o1,y)=>{jb(t0,t1,y,y+1.1,o0,o1,0xbfd3dd,{glass:true});jb(t0,t1,y+1.1,y+1.16,o0,o1,0x9aa1a7);ocol(JF,t0,t1,o0,o1,y,y+1.2)};
 const stairs=(t0,t1,o0,o1,y0,y1,c)=>{const n=Math.round((y1-y0)/.17),d=(t1-t0)/n;for(let i=0;i<n;i++){const y=y0+(i+1)/n*(y1-y0);jb(t0+i*d,t0+(i+1)*d,Math.max(y0,y-.35),y,o0,o1,c)}walkStair(JF,t0,t1,o0,o1,y0,y1)};
 const PH=[[ST[0],ST[1],SA[0],SA[1]],[ST[0],ST[1],SB[0],SB[1]]];
 // deck inside the station (replaces the ribbon there so it can have stair openings)
 slab(JSK[0],JSK[1],-13.5,13.5,12.5,14.5,0xcfc9bc,PH);for(const s of[-1,1]){jb(JSK[0],JSK[1],14.5,15.8,s>0?12.9:-13.5,s>0?13.5:-12.9,0xcfc9bc)}
 // platforms (slab 14.5–15.3) with the stair openings, yellow lines, name/direction boards
 slab(-92.2,92.2,-10.7,PA[1],14.5,15.3,0xd9d6cf,PH);slab(-92.2,92.2,PB[0],10.7,14.5,15.3,0xd9d6cf,PH);rail(-92.2,92.2,PA[0]-.1,PA[0],15.3);rail(-92.2,92.2,PB[1],PB[1]+.1,15.3);
 for(const[o,sd]of[[PA[1],-1],[PB[0],1]]){const a=o+sd*.6,b=o+sd*.9;jb(-91,91,15.3,15.31,Math.min(a,b),Math.max(a,b),0xf2c230)}
 for(const[o0,o1,sd,dirTxt]of[[PA[0],PA[1],-1,'往 太原・豐原'],[PB[0],PB[1],1,'往 臺中・彰化']]){const oc=(o0+o1)/2;
  for(let t=-70;t<80;t+=45){const P=P2(t,oc,17.4);textPlane('精武  Jingwu',5,1,'#ffffff','#1d3557',P[0],P[1],P[2],Math.atan2(-sd*nx[0],-sd*nx[1]));STRUT.push([P2(t-2.6,oc,15.3),P2(t-2.6,oc,16.9),.05]);STRUT.push([P2(t+2.6,oc,15.3),P2(t+2.6,oc,16.9),.05])}
  const Q=P2(ST[1]+3,oc,19.1);textPlane(dirTxt,4.2,.7,'#1d3557','#ffffff',Q[0],Q[1],Q[2],Math.atan2(-ax[0],-ax[1]));
  // railings round each platform stair opening (open toward the top of the stair, +t)
  const h=sd<0?SA:SB;rail(ST[0]-.1,ST[0],h[0],h[1],15.3);rail(ST[0],ST[1],h[0]-.1,h[0],15.3);rail(ST[0],ST[1],h[1],h[1]+.1,15.3);
  // benches
  for(let t=-60;t<70;t+=30){if(t>0&&t<25)continue;jb(t-1,t+1,.45+15.3,.53+15.3,oc-.25,oc+.25,0x2f6fb0);ocol(JF,t-1,t+1,oc-.3,oc+.3,15.3,15.9)}}
 walkFloor(JF,-92.2,92.2,PA[0],PA[1],15.3,PH);walkFloor(JF,-92.2,92.2,PB[0],PB[1],15.3,PH);walkFloor(JF,-92.2,92.2,PA[1],PB[0],14.65);
 // keep walkers on the station: louvre sides and platform ends
 for(const s of[-1,1]){ocol(JF,s>0?92.2:-92.8,s>0?92.8:-92.2,-11.6,11.6,14.5,20)}
 // 2F concourse: hollow box under the deck, glass band, floor opening for the street stair, gate line, ticketing
 slab(-28,28,-13,13,CY-.5,CY,0xd8d4cc,[EH]);slab(-28,28,-13,13,CC,CC+.12,0xe9e7e2,PH);
 for(const s of[-1,1]){jb(-28,28,CY,9.8,s*13-.2,s*13+.2,0xd2cfc8);jb(-28,28,9.8,11.6,s*13-.08,s*13+.08,0x8fb1c4,{glass:true});jb(-28,28,11.6,CC,s*13-.2,s*13+.2,0xd2cfc8);ocol(JF,-28,28,s*13-.3,s*13+.3,CY,CC);
  jb(s*28-.2,s*28+.2,CY,CC,-13,13,0xd2cfc8);ocol(JF,s*28-.3,s*28+.3,-13,13,CY,CC)}
 walkFloor(JF,-28,28,-13,13,CY,[EH],CC-.3);
 {const lm=new THREE.MeshBasicMaterial({color:0xfffbea});for(let t=-24;t<=24;t+=8)for(const o of[-8,0,8]){const l=new THREE.Mesh(new THREE.BoxGeometry(3,.04,.4),lm);l.position.set(t,CC-.03,o);g.add(l)}}
 // railings round the street-stair opening (open toward the top, +t)
 rail(EH[0]-.1,EH[0],EH[2],EH[3],CY);rail(EH[0],EH[1],EH[2]-.1,EH[2],CY);rail(EH[0],EH[1],EH[3],EH[3]+.1,CY);
 // fare gates at t=4: gate cabinets with gaps in the middle, glass barrier to the walls
 for(const o of[-8.9,-6,-4.4,-2.8,-1.2,1.2,2.8,4.4,6,8.9]){jb(3.8,4.6,CY,CY+1.05,o-.2,o+.2,0xbcc4cb);ocol(JF,3.8,4.6,o-.2,o+.2,CY,CY+1.2)}
 for(const s of[-1,1]){jb(4.1,4.3,CY,CY+1.2,s>0?9.1:-13,s>0?13:-9.1,0xbfd3dd,{glass:true});ocol(JF,4.0,4.4,s>0?9.1:-13,s>0?13:-9.1,CY,CY+1.3)}
 {const P=P2(4.5,0,CY+2.6);textPlane('剪票口 Gates  ←→  月台 Platforms',10,.8,'#1d3557','#ffffff',P[0],P[1],P[2],Math.atan2(-ax[0],-ax[1]))}
 // ticket machines along the -t wall and a ticket counter
 for(let o=-10;o<=-4;o+=1.5){jb(-27.8,-27,CY,CY+1.8,o-.5,o+.5,0x1d4f9c);ocol(JF,-27.9,-26.9,o-.5,o+.5,CY,CY+1.9)}
 jb(-27.6,-24,CY,CY+1.1,5,11,0xd8d2c4);ocol(JF,-27.6,-24,5,11,CY,CY+1.2);{const P=P2(-23.9,8,CY+2.3);textPlane('售票 Tickets',4,.7,'#1c4f9c','#ffffff',P[0],P[1],P[2],Math.atan2(ax[0],ax[1]))}
 {const P=P2(-27.7,-7,CY+2.5);textPlane('售票機 Ticket Machines',5,.6,'#1c4f9c','#ffffff',P[0],P[1],P[2],Math.atan2(ax[0],ax[1]))}
 // stairs: street → concourse (rising +t), concourse → each platform
 stairs(EH[0],EH[1],EH[2],EH[3],0,CY,0xa7a9ab);stairs(ST[0],ST[1],SA[0],SA[1],CY,15.3,0xa7a9ab);stairs(ST[0],ST[1],SB[0],SB[1],CY,15.3,0xa7a9ab);
 for(const[h,txt]of[[SA,'1 月台 往 太原・豐原'],[SB,'2 月台 往 臺中・彰化']]){const P=P2(ST[0]-.3,(h[0]+h[1])/2,CY+2.7);textPlane(txt,3.6,.55,'#1d3557','#ffffff',P[0],P[1],P[2],Math.atan2(-ax[0],-ax[1]))}
 // shell: arched section over both platforms, ends run past the platforms and curl upward into a rounded nose
 const shY=(w,t)=>{const u=Math.min(1,Math.max(0,(Math.abs(t)-(HL-11))/11));return 19.6+5.2*(1-w*w)+u*u*3.2},shW=t=>{const u=Math.min(1,Math.max(0,(Math.abs(t)-(HL-11))/11));return SW2*(1-.25*u*u)};
 const skyT=ctex(256,512,(k)=>{k.fillStyle='#7d8389';k.fillRect(0,0,256,512);k.fillStyle='#5f656b';for(let y=0;y<512;y+=64)k.fillRect(0,y,256,10);k.fillStyle='#eef4f8';for(let y=32;y<512;y+=128){k.beginPath();k.arc(128,y,34,0,6.3);k.fill()}});
 surf(28,48,(a,b)=>{const w=a*2-1,t=(b-.5)*2*HL;const P=P2(t,w*shW(t),shY(w,t));return[P[0],P[1],P[2],a,b*Math.round(HL*2/16)]},new THREE.MeshStandardMaterial({color:0xd4d8db,roughness:.5,metalness:.18,side:THREE.DoubleSide}),new THREE.MeshLambertMaterial({map:skyT,side:THREE.BackSide}));
 {const rib=new THREE.MeshLambertMaterial({color:0x4d5359});for(let t=-HL+6;t<=HL-6;t+=4.5){const pts=[];for(let i=0;i<=16;i++){const w=i/8-1;pts.push(new THREE.Vector3(t,shY(w,t)-.35,w*shW(t)))}g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.16,5),rib))}
  const lv=new THREE.MeshStandardMaterial({color:0xe2e5e7,roughness:.45,metalness:.2});{const pos=[],ix=[],T0=-HL+12,T1=HL-12,NS=72,NB=11;// each blade is a 0.55 m aluminium strip that bows outward at mid-height and ripples along the line
   for(const sd of[-1,1])for(let k=0;k<NB;k++){const b=pos.length/3;for(let i=0;i<=NS;i++){const t=T0+(T1-T0)*i/NS,e=Math.min(1,(1-Math.abs(2*i/NS-1))*5),y=11.3+k*.86+Math.sin(t*.075+k*.45)*.16*e,o=SW2+2.55+e*(1.1*Math.sin(Math.PI*(k+.6)/NB)+.32*Math.sin(t*.09+k*.7));
     pos.push(t,y,sd*o, t,y+.55,sd*(o+.2), t,y+.55,sd*(o+.13), t,y,sd*(o-.06))}
    for(let i=0;i<NS;i++)for(let q=0;q<4;q++){const a=b+i*4+q,c=b+i*4+(q+1)%4;ix.push(a,a+4,c,c,a+4,c+4)}}
   const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setIndex(ix);const bn=bg.toNonIndexed();bn.computeVertexNormals();lv.side=THREE.DoubleSide;const bm=new THREE.Mesh(bn,lv);bm.castShadow=true;g.add(bm);
   const rb=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,9.4,.16),new THREE.MeshLambertMaterial({color:0x6d7479}),2*Math.floor((T1-T0)/6+1)),RM=new THREE.Matrix4();let n=0;for(const sd of[-1,1])for(let t=T0+1;t<T1;t+=6){RM.makeTranslation(t,15.9,sd*(SW2+2.45));rb.setMatrixAt(n++,RM)}rb.count=n;g.add(rb)}
  for(const t of[-HL,HL]){const pts=[];for(let i=0;i<=20;i++){const w=i/10-1;pts.push(new THREE.Vector3(t,shY(w,t),w*shW(t)))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.45,8),new THREE.MeshStandardMaterial({color:0xdfe3e6,roughness:.4,metalness:.5}));m.castShadow=true;g.add(m)}}
 // V-braces on the outer platform edges carrying the shell
 for(const sd of[-1,1])for(let t=-Lp/2+3,k=0;t<Lp/2-3;t+=6,k++){const b=P2(t,sd*10.4,15.3),top=P2(t+(k%2?3:-3),sd*(SW2-.2),shY(1,t)-.2);STRUT.push([b,top,.14])}
 // rust-orange girder band below the platforms (both faces, station length)
 for(const sd of[-1,1]){const o=sd*(13.5+.06);quadOut('plain',[P2(-Lp/2-6,o,11),P2(Lp/2+6,o,11),P2(Lp/2+6,o,14.6),P2(-Lp/2-6,o,14.6)],P2(0,0,13),[0,0,1,1],C(0x9b5a34))}
 // hammerhead piers + signage piers beside the street stair (vertical 精武車站 board, blue-white tiles)
 {const con=0xb9b6ae;for(let t=-Lp/2+8;t<Lp/2;t+=24){if(Math.abs(t)<30)continue;jb(t-1.3,t+1.3,0,9.2,-1.3,1.3,con);jb(t-1.3,t+1.3,9.2,12.5,-11,11,con);ocol(JF,t-1.4,t+1.4,-1.4,1.4,0,9)}
  const vt=document.createElement('canvas');vt.width=128;vt.height=512;{const k=vt.getContext('2d');k.fillStyle='#f6f7f8';k.fillRect(0,0,128,512);k.fillStyle='#1b8a9a';k.font='bold 92px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';[...'精武車站'].forEach((ch,i)=>k.fillText(ch,64,70+i*124))}
  const vtx=new THREE.CanvasTexture(vt);vtx.colorSpace=THREE.SRGBColorSpace;const vm=new THREE.MeshLambertMaterial({map:vtx,emissiveMap:vtx,side:THREE.DoubleSide});TXTM.push(vm);
  const tt=ctex(128,256,(k)=>{k.fillStyle='#1f5fa8';k.fillRect(0,0,128,256);k.fillStyle='#ffffff';for(let y=8;y<256;y+=24)for(let x=8;x<128;x+=24){k.beginPath();k.arc(x+6,y+6,5,0,6.3);k.fill()}});
  for(const[t,kind]of[[-17,'name'],[-17,'tile']])for(const s of(kind==='name'?[-1]:[1])){jb(t-1.2,t+1.2,0,CY-.5,s*4.5-1.2,s*4.5+1.2,con);ocol(JF,t-1.3,t+1.3,s*4.5-1.3,s*4.5+1.3,0,CY);
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,kind==='name'?5.2:4),kind==='name'?vm:new THREE.MeshLambertMaterial({map:tt}));pl.position.set(t-1.22,4.2,s*4.5);pl.rotation.y=-Math.PI/2;g.add(pl)}}
 // pedestrians: concourse, both platforms
 const npcPaths=[[P2(-24,-6,0),P2(2,-9,0),CY],[P2(-20,7,0),P2(24,9,0),CY],[P2(-80,(PA[0]+PA[1])/2,0),P2(80,(PA[0]+PA[1])/2,0),15.3],[P2(-70,(PB[0]+PB[1])/2,0),P2(85,(PB[0]+PB[1])/2,0),15.3]].map(([a,b,y])=>[a[0],a[2],b[0],b[2],y]);
 const stations=[{name:'臺中',stop:{T1:240.5,T2:84.5}},{name:'精武',frame:JF,platforms:[{id:1,o:PA,track:'T1',to:'太原・豐原'},{id:2,o:PB,track:'T2',to:'臺中・彰化'}],walk:[...P2(-24,0,0).filter((v,i)=>i!==1),Math.atan2(-ax[0],-ax[1])]}];
 return{T1,T2,cum,at,JC,stopT:[240.5,84.5],frame:JF,stations,npcPaths,deckZ}})();
