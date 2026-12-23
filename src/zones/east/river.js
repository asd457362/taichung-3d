// ---------- 旱溪 and the open city channels: sunken beds (data: scripts/zone_rivers.py → world.json riv) ----------
// The 旱溪 runs between two embankments 70–130 m apart: level crest with the cycle path, stone-pitched slope, grassy flood plain, gravel bars, a shallow winding stream.
// Depth (3.2 m), slope and stream width are estimates; the outline, the cycle paths and the bridges are surveyed. Drawn in kit/nature.js; here: heights, bridges, channel walls.
const RIVER=(()=>{const V=WORLD.riv;if(!V)return null;const N=V.C.length,hz=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
 const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,s=f*f*(3-2*f),t=g*g*(3-2*g);return(hz(i,j)*(1-s)+hz(i+1,j)*s)*(1-t)+(hz(i,j+1)*(1-s)+hz(i+1,j+1)*s)*t},sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const WY=-3.72,TOE=-3.15,TOP=7,RUN=6;// water level, foot of the slope, crest width, slope length
 const PS=[];for(const p of V.path)for(let i=1;i<p.p.length;i++)PS.push([p.p[i-1],p.p[i],p.w/2]);
 const pathD=(x,z)=>{let m=99;for(const[a,b,w]of PS){if(Math.min(a[0],b[0])-20>x||Math.max(a[0],b[0])+20<x||Math.min(a[1],b[1])-20>z||Math.max(a[1],b[1])+20<z)continue;const ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));m=Math.min(m,Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z)-w)}return m};
 // cross-sections: 29 points from the left crest to the right crest; P[i][k] = [x, y, z, metres along, metres across, grass, gravel, stone]
 const P=[],ST=[];for(let i=0;i<N;i++){const l=V.L[i],r=V.R[i],W=Math.hypot(r[0]-l[0],r[1]-l[1]),s=i*8,end=sm(0,7,i)*sm(0,7,N-1-i),w=(15+vn(s/70,3)*9),lim=Math.max(0,W/2-TOP-RUN-w/2-5),c=W/2+Math.max(-lim,Math.min(lim,(Math.sin(s/95)*.6+Math.sin(s/41+1)*.4)*13)),o=[0,2.5,5,TOP,TOP+RUN*.25,TOP+RUN*.5,TOP+RUN*.75,TOP+RUN],u=W-TOP-RUN,a=c-w/2,b=c+w/2,g0=TOP+RUN,D=[...o];
  for(let k=1;k<5;k++)D.push(g0+(a-2.5-g0)*k/4);D.push(a,a+w*.22,c,b-w*.22,b,b+2.5);for(let k=1;k<4;k++)D.push(b+2.5+(u-b-2.5)*k/4);D.push(...o.slice().reverse().map(q=>W-q));
  ST.push([l,r,W,c,w]);P.push(D.map(d=>{const x=l[0]+(r[0]-l[0])*d/W,z=l[1]+(r[1]-l[1])*d/W,e=Math.min(d,W-d),t=Math.max(0,Math.min(1,(e-TOP)/RUN)),q=Math.abs(d-c)-w/2,n=vn(x/9,z/9)-.5;let y=TOE*t;
   if(e>TOP+RUN-.01){y=TOE+n*.35-sm(26,2,q)*.25;if(q<2.6)y=q>0?WY+.13+q*.09+n*.1:WY-.08-.5*sm(0,w*.4,-q)+n*.12}
   const lift=sm(9,2.2,pathD(x,z));y*=(1-lift)*end;const gr=e>TOP+RUN-.01?sm(11+n*12,2+n*5,q):0,st=t>0&&t<1||e>TOP+RUN-.01&&e<TOP+RUN+.4?1:0;return[x,y,z,s,d,1-gr-st,gr,st]}))}
 // 1 m height raster (cm) for walking, trees, plants
 const bx=[1e9,1e9,-1e9,-1e9];for(const q of[...V.L,...V.R]){bx[0]=Math.min(bx[0],q[0]);bx[1]=Math.min(bx[1],q[1]);bx[2]=Math.max(bx[2],q[0]);bx[3]=Math.max(bx[3],q[1])}const X0=Math.floor(bx[0]),Z0=Math.floor(bx[1]),GW=Math.ceil(bx[2])-X0+1,GH=Math.ceil(bx[3])-Z0+1,HG=new Int16Array(GW*GH).fill(-32768),GR=new Uint8Array(GW*GH);
 const tri=(a,b,c)=>{const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-X0)),x1=Math.min(GW-1,Math.floor(Math.max(a[0],b[0],c[0])-X0)),z0=Math.max(0,Math.ceil(Math.min(a[2],b[2],c[2])-Z0)),z1=Math.min(GH-1,Math.floor(Math.max(a[2],b[2],c[2])-Z0)),d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-6)return;
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const x=i+X0,z=j+Z0,u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;HG[j*GW+i]=Math.round((a[1]*u+b[1]*v+c[1]*w)*100);GR[j*GW+i]=Math.round(255*(a[5]*u+b[5]*v+c[5]*w))}};
 for(let i=1;i<N;i++)for(let k=1;k<P[0].length;k++){const a=P[i-1][k-1],b=P[i-1][k],c=P[i][k],d=P[i][k-1];tri(a,b,c);tri(a,c,d)}
 const h=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);if(i<0||j<0||i>=GW-1||j>=GH-1)return null;const k=j*GW+i,a=HG[k],b=HG[k+1],c=HG[k+GW],d=HG[k+GW+1];if(a<-9999||b<-9999||c<-9999||d<-9999)return null;const f=x-X0-i,g=z-Z0-j;return((a*(1-f)+b*f)*(1-g)+(c*(1-f)+d*f)*g)/100};
 const grass=(x,z)=>{const i=Math.round(x-X0),j=Math.round(z-Z0);return i<0||j<0||i>=GW||j>=GH?0:GR[j*GW+i]/255};
 // ---- bridges: deck slab, parapets with a rail, wall piers down to the bed
 const DECK=[],CON=C(0xb7b3a8),DK=C(0x8f8c84);
 for(const b of V.bridge){const foot=['cycleway','footway','path'].includes(b.t),hw=b.w/2+(foot?.5:['secondary','tertiary','primary'].includes(b.t)?3.4:1.5);let run=0;
  for(let i=1;i<b.p.length;i++){const[x0,z0]=b.p[i-1],[x1,z1]=b.p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.3)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L,n=Math.max(1,Math.round(L/6)),at=(s,o,y)=>[x0+ux*s-uz*o,y,z0+uz*s+ux*o],f={cx:x0,cz:z0,ax:ux,az:uz},mid=at(L/2,0,-.4);DECK.push({f,L,hw});
   const bx6=(s0,s1,o0,o1,y0,y1,c)=>{const m=at((s0+s1)/2,(o0+o1)/2,(y0+y1)/2),F=(a,b2,c2,d)=>quadOut('plain',[a,b2,c2,d],m,[0,0,1,1],c);F(at(s0,o0,y0),at(s1,o0,y0),at(s1,o0,y1),at(s0,o0,y1));F(at(s0,o1,y0),at(s1,o1,y0),at(s1,o1,y1),at(s0,o1,y1));F(at(s0,o0,y0),at(s0,o1,y0),at(s0,o1,y1),at(s0,o0,y1));F(at(s1,o0,y0),at(s1,o1,y0),at(s1,o1,y1),at(s1,o0,y1));F(at(s0,o0,y1),at(s1,o0,y1),at(s1,o1,y1),at(s0,o1,y1));F(at(s0,o0,y0),at(s1,o0,y0),at(s1,o1,y0),at(s0,o1,y0))};
   for(let k=0;k<n;k++){const s0=L*k/n,s1=L*(k+1)/n,m=at((s0+s1)/2,0,0),hh=h(m[0],m[2]);if(hh===null)continue;bx6(s0,s1,-hw,hw,foot?-.35:-.95,.03,DK);
    // parapet: twin bridges (精武大橋) and side streets keep the side open where another carriageway lies next to it
    for(const o of[-hw,hw]){const q=at((s0+s1)/2,o*1.02,0);if(V.bridge.some(c=>c!==b&&c.p.some((p,j)=>j&&(()=>{const a=c.p[j-1],ex=p[0]-a[0],ez=p[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*ex+(q[2]-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(a[0]+ex*t-q[0],a[1]+ez*t-q[2])<c.w/2+1})()))||hh>-.8)continue;const i0=o<0?o:o-.28,i1=o<0?o+.28:o;bx6(s0,s1,i0,i1,.03,foot?.15:.72,CON);bx6(s0,s1,(i0+i1)/2-.04,(i0+i1)/2+.04,1.02,1.1,DK);bx6(s0,s0+.1,(i0+i1)/2-.05,(i0+i1)/2+.05,.1,1.05,DK);ocol(f,s0,s1,Math.min(i0,i1),Math.max(i0,i1),-.5,1.2)}
    run+=L/n;if(run>24&&hh<-2){run=0;bx6((s0+s1)/2-.6,(s0+s1)/2+.6,-hw*.78,hw*.78,-5,-.9,CON);ocol(f,(s0+s1)/2-.6,(s0+s1)/2+.6,-hw*.78,hw*.78,-5,-.9)}}}}
 const onDeck=(x,z)=>DECK.some(({f,L,hw})=>{const[t,o]=fLoc(f,x,z);return t>-.6&&t<L+.6&&Math.abs(o)<hw});
 // ---- city channels: masonry walls, a low coping with a rail, water 2.1 m down
 const CH=V.chan,CWY=-2.1;const chanAt=(x,z)=>CH.some((p,i)=>{const b=CB[i];return x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&inPoly(x,z,p)}),CB=CH.map(p=>{const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]});
 for(const p of CH){const sg=Math.sign(pArea(p));fillPoly(p,-2.45,'gravel',C(0x8d8a7c));for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.4||onCBridge(a,b))continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=-uz,nz=ux;if(inPoly((a[0]+b[0])/2+nx*.5,(a[1]+b[1])/2+nz*.5,p)){nx=-nx;nz=-nz}const q=(t,o,y)=>[a[0]+ux*t+nx*o,y,a[1]+uz*t+nz*o],m=[(a[0]+b[0])/2+nx*3,0,(a[1]+b[1])/2+nz*3];
   const F=(o0,o1,y0,y1,c)=>{const mm=q(L/2,(o0+o1)/2,(y0+y1)/2);quadOut('plain',[q(0,o0,y0),q(L,o0,y0),q(L,o0,y1),q(0,o0,y1)],mm,[0,0,1,1],c);quadOut('plain',[q(0,o1,y0),q(L,o1,y0),q(L,o1,y1),q(0,o1,y1)],mm,[0,0,1,1],c);quadOut('plain',[q(0,o0,y1),q(L,o0,y1),q(L,o1,y1),q(0,o1,y1)],mm,[0,0,1,1],c)};
   F(0,.35,-.1,.42,CON);F(.13,.19,.92,.98,DK);for(let t=0;t<L-.2;t+=2.4){const c=q(t+.05,.16,0);box(c[0]-.035,c[0]+.035,.42,.95,c[2]-.035,c[2]+.035,DK,'plain')}
   ocol({cx:a[0],cz:a[1],ax:ux,az:uz},0,L,Math.min(nx*-uz+nz*ux>0?0:-.35,0),nx*-uz+nz*ux>0?.35:0,0,1.1)}}
 // what is left of the flat drawing: slivers beside the crest, the riverbed outside the detailed stretch
 for(const p of V.edge)fillPoly(p,.024,'grass',C(0xdfe3d0));
 for(let i=TREES.length;i--;){const t=TREES[i],y=h(t[0],t[1]);if(y!==null&&(y<-.25||onDeck(t[0],t[1]))||chanAt(t[0],t[1])||WORLD.water.some(p=>inPoly(t[0],t[1],p)))TREES.splice(i,1)}
 for(let i=LAMPS.length;i--;){const t=LAMPS[i],y=h(t[0],t[1]);if(y!==null&&y<-.25&&!onDeck(t[0],t[1])||chanAt(t[0],t[1]))LAMPS.splice(i,1)}
 return{P,ST,N,h,grass,WY,CWY,CH,onDeck,chanAt,vn,hz,sm,gnd:V.gnd,
  ground:(x,z,cy)=>{const y=h(x,z);if(y===null)return null;if(cy>-1.4&&y<-.05&&onDeck(x,z))return .1;return Math.max(y,WY-.35)}}})();
