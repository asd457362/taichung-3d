// ---------- 東區 ground, plot by plot, as surveyed (data: scripts/zone_infill.py → world.json lots / bays / trees) ----------
// parking (painted bays), grass, dry fields, paved yards, farm plots, orchards, woods, building sites, unmapped lanes, the 旱溪 channel, school pitches and tracks, the 振興路 driving school
{const h=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
 const LK={parking:[.045,'asph',C(0xd2d2d2)],drive:[.045,'asph',C(0xe2e0da)],lane:[.03,'asph',C(0xc4c4c4)],paved:[.04,'asph',C(0xf4f0e6)],grass:[.045,'grass',WHITE],dry:[.035,'gravel',C(0xd9bd84)],wood:[.04,'grass',C(0x7f9a68)],orchard:[.04,'grass',C(0xa9b57a)],farm:[.04,'grass',C(0xb8a878)],
  site:[.045,'gravel',C(0xd8c4a0)],frame:[.045,'gravel',C(0xd0c2a8)],river:[.026,'grass',C(0x8fa064)],pitch:[.055,'plain',C(0x4d7f68)],track:[.045,'plain',C(0xa65342)]};
 const LINE=C(0xe9e9e4),bays=(WORLD.bays||[]);
 // a rectangle on the ground / an upright box, both in a rotated frame (o origin, u along, v across)
 const FR=(p,i)=>{const e=edgeOut(p,i),L=e.L,u=[(e.b[0]-e.a[0])/L,(e.b[1]-e.a[1])/L];return{o:e.a,u,v:[-e.nx,-e.nz],L}},AT=(f,s,t)=>[f.o[0]+f.u[0]*s+f.v[0]*t,f.o[1]+f.u[1]*s+f.v[1]*t];
 const flat=(f,s0,s1,t0,t1,y,c)=>{const q=(s,t)=>{const p=AT(f,s,t);return[p[0],y,p[1]]};quadOut('plain',[q(s0,t0),q(s1,t0),q(s1,t1),q(s0,t1)],[f.o[0],-9,f.o[1]],[0,0,1,1],c)};
 const rbox=(f,s0,s1,t0,t1,y0,y1,c,bottom)=>{const q=(s,t,y)=>{const p=AT(f,s,t);return[p[0],y,p[1]]},m=q((s0+s1)/2,(t0+t1)/2,(y0+y1)/2),F=(a,b,d,e)=>quadOut('plain',[a,b,d,e],m,[0,0,1,1],c);
  F(q(s0,t0,y0),q(s1,t0,y0),q(s1,t0,y1),q(s0,t0,y1));F(q(s0,t1,y0),q(s1,t1,y0),q(s1,t1,y1),q(s0,t1,y1));F(q(s0,t0,y0),q(s0,t1,y0),q(s0,t1,y1),q(s0,t0,y1));F(q(s1,t0,y0),q(s1,t1,y0),q(s1,t1,y1),q(s1,t0,y1));F(q(s0,t0,y1),q(s1,t0,y1),q(s1,t1,y1),q(s0,t1,y1));if(bottom)F(q(s0,t0,y0),q(s1,t0,y0),q(s1,t1,y0),q(s0,t1,y0))};
 const depth=(p,f)=>Math.max(...p.map(q=>(q[0]-f.o[0])*f.v[0]+(q[1]-f.o[1])*f.v[1])),span=(p,f)=>{const s=p.map(q=>(q[0]-f.o[0])*f.u[0]+(q[1]-f.o[1])*f.u[1]);return[Math.min(...s),Math.max(...s)]};
 for(const l of WORLD.lots||[]){await LOAD.breathe();const p=l.p,k=LK[l.t],[cx,cz]=cen(p),A=Math.abs(pArea(p));if(!k||l.t==='parking'&&inPoly(cx,cz,NMLOT))continue;// (the car park the night market stands on is shown with its stalls up)
  if(l.t!=='river'||!WORLD.riv)fillPoly(p,k[0],k[1],k[2]);
  if(l.t==='parking'){for(let i=0;i<p.length;i++){const e=edgeOut(p,i),L=e.L;if(L<6)continue;const f=FR(p,i);
    // low kerb, broken where a driveway could pass
    for(const[t0,t1]of L>16?[[0,L/2-3.5],[L/2+3.5,L]]:[[0,L]])rbox(f,t0,t1,0,.18,0,.16,C(0xb5b3ac))}
   if(A>500){const e=edgeOut(p,longest(p)),x=e.mx-e.nx*1.2,z=e.mz-e.nz*1.2;box(x-.07,x+.07,0,3.1,z-.07,z+.07,C(0x8d9396),'plain');textPlane('P 停車場',1.5,.62,'#0b4f9e','#ffffff',x+e.nx*.1,2.75,z+e.nz*.1,e.ry);col(x-.1,x+.1,z-.1,z+.1,0,3)}
   // lots whose bays nobody mapped: rows of 2.5 x 5.2 m bays either side of 6 m aisles, laid out along the longest side
   if(!bays.some(b=>inPoly(b[0],b[1],p))){const f=FR(p,longest(p)),D=depth(p,f),[s0,s1]=span(p,f);let row=0;for(let t=1;t<D-4;t+=row++%2?5.4:11.4)for(let s=s0+1;s<s1-1;s+=2.5){const ok=[[s+.2,t+.2],[s+2.3,t+.2],[s+.2,t+5],[s+2.3,t+5]].every(([a,b])=>{const q=AT(f,a,b);return inPoly(q[0],q[1],p)});if(!ok)continue;flat(f,s,s+.1,t,t+5.2,.062,LINE);
     const c=AT(f,s+1.25,t+2.6),r=h(c[0],c[1]);if(r<.1)PCAR.push([c[0],c[1],Math.atan2(f.v[0],f.v[1])+(r<.05?Math.PI:0)])}}}
  else if(l.t==='farm'){// raised beds of earth with rows of leafy vegetables, each bed its own crop and age
   const f=FR(p,longest(p)),D=depth(p,f),[s0,s1]=span(p,f),SOIL=C(0x5f4c38);let bed=0;
   for(let t=1;t<D;t+=1.9,bed++){let a=null;const crop=[0x5f7f3e,0x6d8747,0x4f6f38,0x7f8f55,0][Math.floor(h(cx+bed*3.1,cz)*5)];for(let s=s0;s<=s1+3;s+=3){const q=AT(f,s,t+1.2),r=AT(f,s,t-.1),i=s<=s1&&inPoly(q[0],q[1],p)&&inPoly(r[0],r[1],p);if(i&&a===null)a=s;if(!i&&a!==null){const e=s-3;if(e-a>2){rbox(f,a,e,t,t+1.15,0,.16,SOIL);if(crop)for(let x=a+.4;x<e-.3;x+=1.15)for(const w of[.32,.84]){const g=AT(f,x+(h(x,t)-.5)*.2,t+w),z=.17+h(t,x)*.13;LEAFY.push(['veg',g[0],.13,g[1],z*1.15,z,z*1.15,h(x,w)*6,crop])}}a=null}}}}
  else if((l.t==='site'||l.t==='frame')&&A>180){// hoarding round the site: white sheets with a green band
   for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L<2)continue;const f=FR(p,i);rbox(f,0,e.L,.1,.16,0,2.4,C(0xe9ebe8));rbox(f,0,e.L,.06,.1,1.5,1.9,C(0x3f8f5f))}
   if(l.t==='frame'){// a concrete frame going up: columns and slabs on a grid that stays inside the plot
    const f=FR(p,longest(p)),D=depth(p,f),[s0,s1]=span(p,f),S=7,cell=[];for(let s=s0+5;s<s1-S;s+=S)for(let t=6;t<D-S;t+=S)if([[s,t],[s+S,t],[s,t+S],[s+S,t+S]].every(([a,b])=>{const q=AT(f,a,b);return inPoly(q[0],q[1],p)}))cell.push([s,t]);
    const N=6,cc=C(0xb9b6ae),seen=new Set();for(const[s,t]of cell){for(let n=1;n<=N;n++)rbox(f,s,s+S,t,t+S,n*3.3-.22,n*3.3,cc,true);for(const[a,b]of[[s,t],[s+S,t],[s,t+S],[s+S,t+S]]){const k=a.toFixed(1)+','+b.toFixed(1);if(seen.has(k))continue;seen.add(k);rbox(f,a-.3,a+.3,b-.3,b+.3,0,N*3.3+1.4,cc);const q=AT(f,a,b);col(q[0]-.4,q[0]+.4,q[1]-.4,q[1]+.4,0,20)}}}}
  else if(l.t==='river'){// flood wall with a handrail along the river roads
   for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L<3)continue;const a=p[i],b=p[(i+1)%p.length];let nx=-(b[1]-a[1])/e.L,nz=(b[0]-a[0])/e.L;if(inPoly(e.mx+nx*2,e.mz+nz*2,p)){nx=-nx;nz=-nz}const f={o:a,u:[(b[0]-a[0])/e.L,(b[1]-a[1])/e.L],v:[-nx,-nz]};
    const n=Math.ceil(e.L/12);for(let j=0;j<n;j++){const s0=e.L*j/n,s1=e.L*(j+1)/n;if([s0,(s0+s1)/2,s1].some(s=>{const q=AT(f,s,.5);return roadsAt(q[0],q[1],.4)}))continue;flat(f,s0,s1,.3,WORLD.riv?1.1:5,.034,C(0xa3a298));rbox(f,s0,s1,0,.3,0,.5,C(0x9f9d94));rbox(f,s0,s1,.12,.18,.95,1.02,C(0x777d7d));rbox(f,s0,s0+.08,.1,.2,.5,1,C(0x777d7d))}}}
  else if(l.t==='drive'){// 駕訓場: lane loops, reversing bays and S-bends painted on concrete
   const f=FR(p,longest(p)),D=depth(p,f),[s0,s1]=span(p,f),Y=C(0xe8c33a),ln=(s,t,s2,t2,c)=>{const n=Math.max(1,Math.round(Math.hypot(s2-s,t2-t)/4));for(let i=0;i<n;i++){const a=AT(f,s+(s2-s)*i/n,t+(t2-t)*i/n),b=AT(f,s+(s2-s)*(i+1)/n,t+(t2-t)*(i+1)/n);if(!inPoly(a[0],a[1],p)||!inPoly(b[0],b[1],p))continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,g={o:a,u:[(b[0]-a[0])/L,(b[1]-a[1])/L],v:[-(b[1]-a[1])/L,(b[0]-a[0])/L]};flat(g,0,L,-.07,.07,.062,c)}};
   for(const m of[3,7.5]){ln(s0+m,m,s1-m,m,LINE);ln(s1-m,m,s1-m,D-m,LINE);ln(s1-m,D-m,s0+m,D-m,LINE);ln(s0+m,D-m,s0+m,m,LINE)}
   for(let t=16;t<D-22;t+=24){for(let k=0;k<5;k++){const s=s0+14+k*6;ln(s,t,s,t+6,Y);ln(s,t,s+3,t,Y);ln(s+3,t,s+3,t+6,Y)}for(const o of[0,3.6])for(let k=0;k<14;k++){const x=k=>s0+52+k*2.6,w=k=>t+4+o+Math.sin(k*.9)*3.2;if(x(k+1)<s1-10)ln(x(k),w(k),x(k+1),w(k+1),Y)}}
   for(let k=0;k<7;k++){const q=AT(f,s0+20+k*9,10.5+(k%3));if(inPoly(q[0],q[1],p))PCAR.push([q[0],q[1],Math.atan2(f.u[0],f.u[1])])}}}
 // trees at the crowns seen from the air
 for(const[x,z,s]of WORLD.trees||[])if(!inHand(x,z))TREES.push([x,z,s]);
 // mapped bays: [x, z, length, width, heading]; painted lines on three sides, and cars in about a third of them
 for(const[x,z,L,W,a]of bays){const f={o:[x,z],u:[Math.cos(a),-Math.sin(a)],v:[Math.sin(a),Math.cos(a)]};
  for(const s of[-1,1])flat(f,-L/2,L/2,s*W/2-.05,s*W/2+.05,.065,LINE);flat(f,-L/2,-L/2+.1,-W/2,W/2,.065,LINE);
  const r=h(x,z);if(L>4&&W>1.9&&r<.3)PCAR.push([x,z,a+Math.PI/2+(r<.1?Math.PI:0)])}}
