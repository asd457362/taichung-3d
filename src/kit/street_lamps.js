// ---------- kit：東區、中區小路的路燈 ----------
// 主要道路的路燈在 gen/buildings.js、分隔島上的在 roads.js。這裡沿兩區（kit/areas.js）每條車道檢查，附近 26 m 內沒有路燈的地方補一盞，左右交錯；
// 小路用矮一點的燈桿（LAMPS 第 4 個數字是比例）。桿位要避開車道、房子、停放的車和其他碰撞物。不使用共用的 rnd()。
{const G=new Map(),k=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30),put=(o,x,z)=>{const q=k(x,z);(G.get(q)||G.set(q,{l:[],s:[],c:[]}).get(q))[o[0]].push(o[1])};
 const each=(x,z,f)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=G.get(k(x+a*30,z+b*30));if(q&&f(q))return true}return false};
 LAMPS.forEach(l=>put(['l',l],l[0],l[1]));[...PARK,...PCAR,...TREES,...KERBOX].forEach(p=>put(['s',p],p[0],p[1]));
 for(const c of COL){if(c.y0>7||c.x1-c.x0>120||c.z1-c.z0>120)continue;for(let x=Math.floor(c.x0/30);x<=Math.floor(c.x1/30);x++)for(let z=Math.floor(c.z0/30);z<=Math.floor(c.z1/30);z++)put(['c',c],x*30+1,z*30+1)}
 const nearest=(x,z)=>{let m=99;each(x,z,q=>{for(const l of q.l)m=Math.min(m,Math.hypot(l[0]-x,l[1]-z))});return m},
  hit=(x,z)=>roadsAt(x,z,.15)||onGap(x,z,.2)||each(x,z,q=>q.s.some(p=>Math.hypot(p[0]-x,p[1]-z)<.7)||q.c.some(c=>x>c.x0-.3&&x<c.x1+.3&&z>c.z0-.3&&z<c.z1+.3)),
  // the station halls and forecourts have their own lighting
  hall=(x,z)=>inHand(x,z)&&x<215,
  bld=(x,z)=>{const L=BGRID.get(gkey(x,z));return!!L&&L.some(b=>x>b.bb[0]-.2&&x<b.bb[1]+.2&&z>b.bb[2]-.2&&z<b.bb[3]+.2&&[[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([a,c])=>inPoly(x+a,z+c,b.poly)))};
 let side=1;await LOAD.each(RD,r=>{if(!CARROAD.has(r.t)||!r.p.some(p=>kitArea(...p)))return;const big=MAJOR.has(r.t);for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  for(let s=1;s<L;s+=2){const x=a[0]+ux*s,z=a[1]+uz*s,d=nearest(x,z);if(d<26){s+=Math.max(0,24-d);continue}// still lit for the next 26 - d metres
   if(!kitArea(x,z)||hall(x,z))continue;
   // further back on the pavement where both kerbs are taken
   // and, where houses stand on both kerbs for a long way, against the house wall with the arm over the lane
   place:for(const e of d<34?[0,.9,1.8]:[0,.9,1.8,-1])for(const sd of[side,-side]){const wall=e<0,o=sd*(r.w/2+(wall?.25:(big?.8:.45)+e)),px=x-uz*o,pz=z+ux*o;if(hit(px,pz)||!wall&&bld(px,pz))continue;
    const l=[px,pz,Math.atan2(uz*sd,-ux*sd),big?1:.78];LAMPS.push(l);put(['l',l],px,pz);side=-sd;break place}}}})}
