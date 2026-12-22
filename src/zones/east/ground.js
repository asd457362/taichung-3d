// ---------- 東區 ground: parking lots with their mapped bays, school pitches and running tracks, grass, bare sites (data: scripts/zone_infill.py → world.json lots / bays) ----------
{const h=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
 const LK={parking:[.045,'asph',C(0xd2d2d2)],grass:[.045,'grass',WHITE],vacant:[.03,'grass',C(0xd9d2a4)],bare:[.045,'gravel',C(0xd8c4a0)],pitch:[.055,'plain',C(0x4d7f68)],track:[.045,'plain',C(0xa65342)]};
 for(const l of WORLD.lots||[]){const k=LK[l.t],[cx,cz]=cen(l.p);if(!k)continue;fillPoly(l.p,k[0],k[1],k[2]);
  if(l.t==='parking'){const p=l.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)continue;
    // low kerb, broken where a driveway could pass
    const e=edgeOut(p,i),q=(t,o,y)=>[a[0]+(b[0]-a[0])*t/L-e.nx*o,y,a[1]+(b[1]-a[1])*t/L-e.nz*o];for(const[t0,t1]of L>16?[[0,L/2-3.5],[L/2+3.5,L]]:[[0,L]]){quadOut('plain',[q(t0,0,.16),q(t1,0,.16),q(t1,.18,.16),q(t0,.18,.16)],[cx,-9,cz],[0,0,1,1],C(0xb9b7b0));for(const o of[0,.18])quadOut('plain',[q(t0,o,0),q(t1,o,0),q(t1,o,.16),q(t0,o,.16)],q((t0+t1)/2,.09,.08),[0,0,1,1],C(0xa9a7a0))}}
   if(Math.abs(pArea(p))>500){const e=edgeOut(p,longest(p)),x=e.mx-e.nx*1.2,z=e.mz-e.nz*1.2;box(x-.07,x+.07,0,3.1,z-.07,z+.07,C(0x8d9396),'plain');textPlane('P 停車場',1.5,.62,'#0b4f9e','#ffffff',x+e.nx*.1,2.75,z+e.nz*.1,e.ry);col(x-.1,x+.1,z-.1,z+.1,0,3)}}
  // self-sown trees on open ground
  if(l.t==='vacant'||l.t==='grass'){const xs=l.p.map(q=>q[0]),zs=l.p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),n=Math.min(9,Math.floor(Math.abs(pArea(l.p))/700));
   for(let i=0,t=0;i<n&&t<n*5;t++){const x=x0+(x1-x0)*h(cx+t,cz),z=z0+(z1-z0)*h(cz,cx+t);if(!inPoly(x,z,l.p)||inHand(x,z))continue;TREES.push([x,z,.6+h(x,z)*.6]);i++}}}
 // bays: [x, z, length, width, heading]; painted lines on three sides, and cars in about a third of them
 for(const[x,z,L,W,a]of WORLD.bays||[]){const u=[Math.cos(a),-Math.sin(a)],v=[-u[1],u[0]],P=(s,t)=>[x+u[0]*s+v[0]*t,.065,z+u[1]*s+v[1]*t],ln=(s0,s1,t0,t1)=>quadOut('plain',[P(s0,t0),P(s1,t0),P(s1,t1),P(s0,t1)],[x,-9,z],[0,0,1,1],C(0xe9e9e4));
  for(const s of[-1,1])ln(-L/2,L/2,s*W/2-.05,s*W/2+.05);ln(-L/2,-L/2+.1,-W/2,W/2);
  const r=h(x,z);if(L>4&&W>1.9&&r<.3)PCAR.push([x,z,a+(r<.1?Math.PI:0)])}}
