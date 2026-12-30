// roads: real widths, junction-aware markings, raised curbs, medians (分隔島), crosswalks, scooter boxes
const RD=[],MAJOR=new Set(['primary','trunk','secondary','tertiary']);
// 東區 and 中區 (kit/areas.js) with a 15 m margin: the kit fills in signals, signs, lamps and islands there; elsewhere it keeps the plain rules
const kitTest=(x,z)=>AREAS.some(p=>inPoly(x,z,p)||inPoly(x+15,z,p)||inPoly(x-15,z,p)||inPoly(x,z+15,p)||inPoly(x,z-15,p)),
 // the same answer for a whole 16 m square when no border of an area comes within 15 m of it: 1 inside, 0 outside, 2 = ask kitTest
 KCELL=new Map(),kitCell=(x,z)=>{for(const p of AREAS)for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));if(Math.hypot(x-a[0]-ex*t,z-a[1]-ez*t)<27)return 2}return kitTest(x,z)?1:0},
 kitArea=(x,z)=>{const i=Math.floor(x/16),j=Math.floor(z/16),k=i*4096+j;let v=KCELL.get(k);if(v===undefined)KCELL.set(k,v=kitCell(i*16+8,j*16+8));return v===2?kitTest(x,z):v===1};
const MKTP=(WORLD.buildings.find(b=>b.n==='臺中市公有建國零售市場')||{p:null}).p;
WORLD.roads.forEach(r=>{if(MKTP&&r.t==='service'&&r.p.filter(p=>inPoly(p[0],p[1],MKTP)).length*2>=r.p.length)return;// 建國市場 interior aisles are built with the market
 if(GREENR&&GREENR.ways.includes(r))return;
 if(r.t==='footway'||r.t==='path'||r.t==='cycleway'){ribbon(r.p,r.w,ROADY[r.t],'side');return}
 if(r.t==='pedestrian'){ribbon(r.p,r.w,ROADY[r.t],'plaza');return}
 const ln=parseInt(r.l);if(ln&&CARROAD.has(r.t))r.w=Math.max(r.w*.6,ln*3.3+1.2);RD.push(r)});
// junctions = points shared by two or more drivable ways
const JN=new Map(),jk=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
RD.forEach(r=>{const seen=new Set();r.p.forEach(p=>{const k=jk(p);if(seen.has(k))return;seen.add(k);const j=JN.get(k)||{n:0,w:0,p,ways:[]};j.n++;j.w=Math.max(j.w,r.w);j.ways.push(r);JN.set(k,j)})});
const jR=p=>{const j=JN.get(jk(p));return j&&j.n>=2?j.w/2+2.5:0};
// street index used to find facades that face a road
const RSEG=new Map(),rkey=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30),WTANK=[],ACU=[],PBENCH=[];
RD.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],seg={a,b,w:r.w,r},L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/15);const ks=new Set();for(let k=0;k<=n;k++)ks.add(rkey(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));ks.forEach(k=>{if(!RSEG.has(k))RSEG.set(k,[]);RSEG.get(k).push(seg)})}});
// every road segment in the 3 × 3 cells round (x,z), each once. Asked for the same few thousand cells hundreds of thousands of times, so the list of a cell is kept
const RNEAR=new Map(),segsNear=(x,z)=>{const i=Math.floor(x/30),j=Math.floor(z/30),k=i*8192+j;let L=RNEAR.get(k);if(!L){const q=new Set();for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const s of RSEG.get((i+a)+','+(j+b))||[])q.add(s);RNEAR.set(k,L=[...q])}return L};
// is (x,z) on the carriageway of a road other than those in `skip`? (m = extra margin)
function onOther(x,z,skip,m=0){for(const s of segsNear(x,z)){if(skip.includes(s.r))continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l2));if(Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+m)return true}return false}
// is (x,z) on a carriageway that crosses road r (direction ux,uz)? Parallel lanes of the same street do not count.
// mg = clearance to real streets; alleys and service lanes only need 1 m. `all` also counts parallel roads with another name.
function onCross(x,z,r,ux,uz,mg=0,all=false){for(const s of segsNear(x,z)){if(s.r===r)continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz;if(l2<.01)continue;const par=Math.abs(dx*ux+dz*uz)/Math.sqrt(l2)>.8;if(par&&(s.r.n===r.n||!all))continue;
 const t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l2)),m=par?0:CARROAD.has(s.r.t)&&s.r.t!=='service'?mg:Math.min(mg,1);if(Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+m)return true}return false}
// how many carriageways cover this point
function roadsAt(x,z,m=0){let n=0;const seen=[];for(const s of segsNear(x,z)){if(n&&seen.includes(s.r))continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l2));if(Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+m){seen.push(s.r);n++}}return n}
// parts of segment ab where ok(x,z) holds along every offset: [[a,b], cut at start?, cut at end?]
function freeRuns(ab,offs,ok,min=.5,step=1){const[a,b]=ab,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return[];const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.max(1,Math.round(L/step)),out=[];let st=-1;const P=k=>[a[0]+ux*L*k/n,a[1]+uz*L*k/n];
 for(let k=0;k<=n;k++){const t=(k+.5)/n*L,f=k<n&&offs.every(o=>ok(a[0]+ux*t-uz*o,a[1]+uz*t+ux*o));if(f&&st<0)st=k;if(!f&&st>=0){if((k-st)*L/n>=min)out.push([[P(st),P(k)],st>0,k<n]);st=-1}}return out}
// split a path into pieces that stop short of junctions
function trimmed(p){const out=[];let cur=[];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const ra=jR(a),rb=jR(b),ta=Math.min(1,ra/L),tb=Math.max(0,1-rb/L);
 if(ra>0&&cur.length){out.push(cur);cur=[]}if(ta<tb){const A=[a[0]+(b[0]-a[0])*ta,a[1]+(b[1]-a[1])*ta],B=[a[0]+(b[0]-a[0])*tb,a[1]+(b[1]-a[1])*tb];if(!cur.length)cur.push(A);cur.push(B)}if(rb>0&&cur.length){out.push(cur);cur=[]}}
 if(cur.length>1)out.push(cur);return out.filter(q=>q.length>1)}
function wall(p,off,y0,y1,col,g='plain'){const t=TILE[g];for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.05)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;quad(g,[x0+nx*off,y0,z0+nz*off],[x1+nx*off,y0,z1+nz*off],[x1+nx*off,y1,z1+nz*off],[x0+nx*off,y1,z0+nz*off],g==='plain'?[0,0,1,1]:[0,0,L/t[0],(y1-y0)/t[1]],col)}}
// dual carriageways: find the opposite one-way of the same street and the gap between them
const ONE=RD.filter(r=>r.o&&r.n&&CARROAD.has(r.t));
function partner(r,x,z){let best=null;ONE.forEach(q=>{if(q===r||q.n!==r.n)return;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,px,pz,w:q.w}}});return best}
// where a vehicle may be: DRV.isl = islands (kept off), DRV.gap = asphalt between two carriageways (allowed). Rectangles along a segment, in 30 m cells; used by core/driving.js
const DRV={isl:new Map(),gap:new Map(),add(M,a,b,o0,o1){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,q={a,ux,uz,L,o0:Math.min(o0,o1),o1:Math.max(o0,o1)},n=Math.ceil(L/8),ks=new Set();
 for(let k=0;k<=n;k++)for(const o of[q.o0,0,q.o1])ks.add(rkey(a[0]+ux*L*k/n-uz*o,a[1]+uz*L*k/n+ux*o));ks.forEach(k=>{if(!M.has(k))M.set(k,[]);M.get(k).push(q)})}};
// on the asphalt between the two carriageways of a divided road (a break in the island)? m = extra margin
function onGap(x,z,m=0){const has=(M,m)=>(M.get(rkey(x,z))||[]).some(q=>{const dx=x-q.a[0],dz=z-q.a[1],s=dx*q.ux+dz*q.uz,o=dz*q.ux-dx*q.uz;return s>-m&&s<q.L+m&&o>q.o0-m&&o<q.o1+m});return has(DRV.gap,m)&&!has(DRV.isl,.1)}
// MEDOK: trees and lamps that stand on an island (already kept clear of crossings)
// XTREE: trees on the green strips of small streets; trees.js gives them their own random numbers
const MEDOK=new Set(),XTREE=new Set(),CURB=C(0xcfccc4),CURBW=C(0xb3afa6),GUTC=C(0xa9a69e),MEDTREE=[],MANH=[],GRATE=[];
// sloped strip between two offsets/heights along a polyline (kerb bevel); outward normal faces the road
// coordinate hash: kit decorations must not consume the shared rnd() sequence (it would reshuffle every zone after this fragment)
const kh=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
function kslope(p,o0,y0,o1,y1,col,g='plain'){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.05)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L,mx=(x0+x1)/2,mz=(z0+z1)/2,s2=Math.sign(o1-o0)||1;
 quadOut(g,[[x0+nx*o0,y0,z0+nz*o0],[x1+nx*o0,y0,z1+nz*o0],[x1+nx*o1,y1,z1+nz*o1],[x0+nx*o1,y1,z0+nz*o1]],[mx+nx*(o1+s2*3),-3,mz+nz*(o1+s2*3)],g==='plain'?[0,0,1,1]:[.01,.05,.01+L/2,.05+Math.abs(o1-o0)/2.4],col)}}
// kerb stones along a polyline: face at offset e, stone lies toward sd, top at yT. Face and rounded edge take the paint colour, `inn` = how far the inner side shows (planted islands)
// paving of a street's sidewalks: 0 red herringbone, 1 grey, 2 sand (same bricks), 3 grey slabs 40 cm; arcades: 4 terrazzo 60 cm, 5 dark red tiles 30 cm. Which street has which is a guess, one kind per street name.
// A colour with blue 0 is read by the shader in kit/sidewalks.js; at quality 低 it is a plain tint
const PAVE=(k,t=1)=>!k?WHITE:QN==='low'?[0,C(0x9fb0b4),C(0xe8d8b0),C(0xb4c4c4),C(0xc4ccc4),C(0xb08078)][k]:{r:k/255,g:t*.5,b:0},
 PAVN=new Map(),paveOf=r=>{const n=(r.n||'').replace(/[一二三四五六七八九十]+段$/,'');if(!n)return WHITE;let c=PAVN.get(n);if(!c){let h=25;for(const q of n)h=(h*31+q.codePointAt(0))%9973;h=h/9973;PAVN.set(n,c=PAVE(h<.46?0:h<.66?1:h<.82?2:3,.94+h*31%1*.12))}return c};
const SWH=.19,KTOP=.205,STONE=C(0xe6e3dc);// SWH: paving height of the sidewalks, KTOP: top of their kerb
function curbStones(p,e,sd,yT,col,{w=.2,y0=0,inn=0}={}){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.05)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L,ctr=[(x0+x1)/2+nx*(e+sd*w/2),yT-.3,(z0+z1)/2+nz*(e+sd*w/2)],R=[[0,y0,0],[0,yT-.05,.36],[.012,yT-.022,.41],[.045,yT,.48],[w,yT,.8]];if(inn)R.push([w,yT-inn,.95]);
 for(let k=1;k<R.length;k++){const[o0,h0,v0]=R[k-1],[o1,h1,v1]=R[k],P=(x,z,o,h)=>[x+nx*(e+sd*o),h,z+nz*(e+sd*o)];quadOut('curb',[P(x0,z0,o0,h0),P(x1,z1,o0,h0),P(x1,z1,o1,h1),P(x0,z0,o1,h1)],ctr,[0,v0,L/2,v1],k<4?col:STONE)}}}
// opposite one-way of the same street running the other way (antiparallel); unlike partner() this also accepts overlapping carriageways (建國路 舊站前)
function partnerAP(r,x,z,ux,uz){let best=null;ONE.forEach(q=>{if(q===r||q.n!==r.n)return;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;if((dx*ux+dz*uz)/Math.sqrt(L2)>-.5)continue;let t=((x-a[0])*dx+(z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,px,pz,w:q.w}}});return best}
// ---------- 分隔島 (kit)：依間距／道路等級自動選型 ----------
// A 窄混凝土＋護欄（間距 ≤1.2 m 或兩向車道重疊）  B 墊高綠帶＋綠籬（1.2–3 m；雙向主幹道中央 2.2 m）
// C 寬綠帶＋喬木（≥3 m，≥10 m 兩排）  D 快慢車道分隔島（單向 primary/trunk 寬 ≥18 m，離路緣 2.4–3.6 m）
// 島兩端退到斑馬線／停止線後（4.6 m），島頭是圓弧，路緣石黃黑相間。每條車道只蓋「自己那一半」，共用物件（護欄、路燈）由 ux>0 那側蓋。
// NOSES: ends of islands, [x, z, heading of the traffic that comes towards it, kerb height], for the keep-right boards (kit/road_marks.js)
const NOSES=[],MEDK=C(0xc4c0b8),ISLG=C(0x7f9a5c),NOSE=C(0xf0c02a),NOSEK=C(0x2a2a2a),FENCEW=C(0xe6e9eb),FENCEP=[],SHRUB=[],SOILAT=[];// SOILAT: trees standing in open lawn on an island, get a mound of soil
// bushes along a hedge band: [x, z, ground height, width, heading, hash, planting, height]
function shrubs(cs,o0,o1,y0,hh,kd){const[a,b]=cs,L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,o=(o0+o1)/2,w=Math.abs(o1-o0);for(let s2=.45;s2<L-.3;s2+=.85)SHRUB.push([a[0]+ux*s2+nx*o,a[1]+uz*s2+nz*o,y0-.04,w,Math.atan2(ux,uz),kh(a[0]+s2,a[1]-s2),kd,hh])}
// planting changes every ~26 m, like real beds: 0 dark green, 1 yellow-green 黃金露花, 2 flowering 仙丹／杜鵑, 3 mid green 黃金榕
const HKIND=[C(0x6f8f55),C(0xa9b84a),C(0x7c9a58),C(0x8fae52)],hkind=(x,z)=>[0,2,1,0,3,2][Math.floor(kh(Math.floor(x/26),Math.floor(z/26))*6)];
// clipped hedge between offsets o0..o1 on height y0: a leaf-textured core; leafy bushes (SHRUB) cover it near the camera
function hedgeRow(cs,o0,o1,y0,hh,caps){const[a,b]=cs,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)return;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,lo=QN==='low',s=Math.sign(o1-o0)||1,i=lo?0:Math.min(.07,Math.abs(o1-o0)*.2)*s,y1=y0+hh*(lo?1:.84),p0=o0+i,p1=o1-i,kd=hkind(a[0],a[1]),cl=HKIND[kd];
 for(const o of[p0,p1])wall(cs,o,y0-.05,y1,cl,'hedge');ribbon(cs,Math.abs(p1-p0),y1,'hedge',cl,(p0+p1)/2||1e-6);
 for(const p of cs)quad('hedge',[p[0]+nx*p0,y0-.05,p[1]+nz*p0],[p[0]+nx*p1,y0-.05,p[1]+nz*p1],[p[0]+nx*p1,y1,p[1]+nz*p1],[p[0]+nx*p0,y1,p[1]+nz*p0],[0,0,Math.abs(p1-p0)/1.2,(y1-y0+.05)/1.2],cl);
 shrubs(cs,o0,o1,y0,hh,kd)}
const ISLE_IN=4.6,ISH=.3;// ISH: height of an island's kerb
// dropped kerbs: TACT = tactile strips [x,z,y,heading]; the ramp is as long as the crosswalk is wide
const TACT=[],RAMPL=3.6,SW_W=3.2;
// segment [a,b] clipped to [lo,hi] of a piece whose cumulative start at a is s0
function clipSeg(a,b,s0,L,lo,hi){const t0=Math.max(0,(lo-s0)/L),t1=Math.min(1,(hi-s0)/L);if(t1-t0<.02)return null;const P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return[P(t0),P(t1)]}
// vertical end face across offsets f..c at point p (unit dir ux,uz), toward -dir if back
function capAt(p,ux,uz,f,c,h,col){const nx=-uz,nz=ux;quad('plain',[p[0]+nx*f,0,p[1]+nz*f],[p[0]+nx*c,0,p[1]+nz*c],[p[0]+nx*c,h,p[1]+nz*c],[p[0]+nx*f,h,p[1]+nz*f],[0,0,1,1],col)}
// half island from face offset f (facing this carriageway) to seam offset c
// islands stay off crossing streets: 5 m short of the crossing carriageway leaves room for the crosswalk
function isle(kind,cs0,f,c,own,y,capS,capE,trees,r){const small=!MAJOR.has(r.t);const L0=Math.hypot(cs0[1][0]-cs0[0][0],cs0[1][1]-cs0[0][1]);if(L0<.3)return[];const ux=(cs0[1][0]-cs0[0][0])/L0,uz=(cs0[1][1]-cs0[0][1])/L0,R=freeRuns(cs0,[f,(f+c)/2,c],(x,z)=>!onCross(x,z,r,ux,uz,5,true)&&!onBusPl(x,z),Math.min(4,L0*.9));
 R.forEach(([cs,s,e])=>isle1(kind,cs,f,c,own,y,capS||s,capE||e,trees,small));return R.map(q=>q[0])}
function isle1(kind,cs,f,c,own,y,capS,capE,trees,small){const[a,b]=cs,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)return;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,sg=Math.sign(c-f)||1,w=Math.abs(c-f),fr={cx:a[0],cz:a[1],ax:ux,az:uz},H=ISH,SO=H-.05;// SO: soil, a little below the kerb
 const band=(o0,o1,hh,g,col)=>{if(Math.abs(o1-o0)>.01)ribbon(cs,Math.abs(o1-o0),hh,g,col,(o0+o1)/2||1e-6)},hedge=(o0,o1,hh)=>{hedgeRow(cs,o0,o1,SO,hh);ocol(fr,0,L,Math.min(o0,o1),Math.max(o0,o1),0,SO+hh)};
 DRV.add(DRV.isl,a,b,f,c);const kw=Math.min(.2,w);curbStones(cs,f,sg,H,STONE,{w:kw,inn:kind==='A'?0:.06});
 if(kind==='A'){band(f+sg*kw,c,H,'plain',MEDK);
  if(own){wall(cs,c,H+.32,H+.38,FENCEW);wall(cs,c,H+.62,H+.68,FENCEW);for(let s2=1;s2<L;s2+=2.5)FENCEP.push([a[0]+ux*s2+nx*c,a[1]+uz*s2+nz*c,H,Math.atan2(ux,uz)]);ocol(fr,0,L,c-.08,c+.08,0,H+.75)}}
 else{band(f+sg*kw,c,SO,'grass',ISLG);if(kind==='B')hedge(f+sg*.4,c,.62);else if(kind==='D')hedge(f+sg*.27,c,.46);else if(w>2.2)hedge(f+sg*.4,f+sg*1.0,.5)}
 // rounded nose with yellow and black kerb stones
 for(const[cap,p,d]of[[capS,a,-1],[capE,b,1]])if(cap){const r=Math.min(w,1.2),N=Math.max(2,Math.round((r+w)/.45)),A=[];for(let k=0;k<=N;k++){const t=k/N*Math.PI/2,o=c-(c-f)*Math.cos(t),x=d*r*Math.sin(t);A.push([p[0]+nx*o+ux*x,p[1]+nz*o+uz*x])}
  if(own||!c&&f>0||kind==='D'&&d<0&&Math.abs(f)>Math.abs(c))NOSES.push([p[0]+nx*c+ux*d*Math.min(r*.45,.5),p[1]+nz*c+uz*d*Math.min(r*.45,.5),Math.atan2(ux*d,uz*d),H]);
  const q=[p[0]+nx*c,p[1]+nz*c],ctr=[q[0],0,q[1]],inw=(v,m)=>{const e=Math.hypot(q[0]-v[0],q[1]-v[1])||1;return[v[0]+(q[0]-v[0])/e*m,v[1]+(q[1]-v[1])/e*m]};
  for(let k=1;k<=N;k++){const u=A[k-1],v=A[k],l=Math.hypot(u[0]-v[0],u[1]-v[1])/2,co=k%2?NOSE:NOSEK,u2=inw(u,.045),v2=inw(v,.045);quadOut('curb',[[u[0],0,u[1]],[v[0],0,v[1]],[v[0],H-.04,v[1]],[u[0],H-.04,u[1]]],ctr,[.02,0,.02+l,.38],co);quadOut('curb',[[u[0],H-.04,u[1]],[v[0],H-.04,v[1]],[v2[0],H,v2[1]],[u2[0],H,u2[1]]],ctr,[.02,.38,.02+l,.46],co)}
  fillPoly([...A.map(v=>inw(v,.045)),q],H,'plain',MEDK);if(kind!=='A')capAt(p,ux,uz,f,c,H,MEDK);
  const m=[p[0]+ux*d*r*.75,p[1]+uz*d*r*.75];d<0?DRV.add(DRV.isl,m,p,f,c):DRV.add(DRV.isl,p,m,f,c)}
 if(trees)for(const[o,sp,sc,ph]of trees)for(let s2=ph;s2<L-1;s2+=sp){const t=[a[0]+ux*s2+nx*o,a[1]+uz*s2+nz*o,sc];MEDOK.add(t);if(small)XTREE.add(t);MEDTREE.push(t);if(kind==='C'&&w>1.4&&Math.abs(o-f)>1.7)SOILAT.push(t)}}
const DITCH=C(0xb7b3a8),EDGER=C(0xc8302a);
const LSR=lateSeed();await LOAD.each(RD,r=>{LSR.at(r);const y=ROADY[r.t]||.07,py=y+.012,canal=r.n==='榮德路'&&r.w===10/* open channel between the carriageways: island built by zones/beitun/rongde_parks.js */,major=MAJOR.has(r.t),wide=r.w>=14&&!r.o&&['primary','trunk'].includes(r.t),fastSlow=r.o&&r.w>=18&&['primary','trunk'].includes(r.t);
 ribbon(r.p,r.w,y,'asph');
 for(const q of trimmed(r.p)){
  // pass 1: per segment median side (+1/-1) and type
  const SG=[];let cum=0;
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5){cum+=L;continue}const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   // oldMed = the pre-kit rule; only used to keep the shared rnd() call sequence identical (see kerb calls below)
   let oldMed=0,med=0,gap=0,Pd=0;if(r.o&&r.n){const P0=partner(r,mx,mz);if(P0){const g=P0.d-r.w/2-P0.w/2;if(g>.8&&g<40)oldMed=((P0.px-mx)*nx+(P0.pz-mz)*nz)>0?1:-1}
    const P=partnerAP(r,mx,mz,ux,uz);if(P&&P.d>2.5){const g=P.d-r.w/2-P.w/2;if(g<(major?40:kitArea(mx,mz)?16:6)){gap=g;Pd=P.d;med=((P.px-mx)*nx+(P.pz-mz)*nz)>0?1:-1}}}
   const kind=med?(gap<=1.2?'A':gap<3?'B':'C'):wide?'B':'';
   SG.push({a,b,L,ux,uz,nx,nz,mx,mz,s0:cum,med,oldMed,gap,Pd,kind});cum+=L}
  // does this end of the piece meet a crosswalk (same rule as the ZEBRA loop below)?
  const zebAt=(p,p2)=>{if(r.w<6.5||jk(p)===jk(r.p[0])||jk(p)===jk(r.p[r.p.length-1])||Math.hypot(p2[0]-p[0],p2[1]-p[1])<5)return false;const L=Math.hypot(p2[0]-p[0],p2[1]-p[1]);return!inHand(p[0]+(p2[0]-p[0])/L*1.7,p[1]+(p2[1]-p[1])/L*1.7)};
  const Lq=cum,lo=ISLE_IN,hi=Lq-ISLE_IN,za=zebAt(q[0],q[1])?4.2:0,zb=zebAt(q[q.length-1],q[q.length-2])?4.2:0,// lines stop where a crosswalk begins
   jEnd=p=>jk(p)!==jk(r.p[0])&&jk(p)!==jk(r.p[r.p.length-1]),ja=jEnd(q[0]),jb=jEnd(q[q.length-1]);
  SG.forEach((g,gi)=>{const{a,b,L,ux,uz,nx,nz,mx,mz,med,oldMed,gap,Pd,kind}=g,seg=[a,b],prev=SG[gi-1],next=SG[gi+1];
   const pcol=['primary','trunk'].includes(r.t)?C(0xc8302a):r.t==='tertiary'?C(0xc9c5bb)/* bare stone: there may be parking bays (kit/parking.js) */:C(0xe9b72a),kerb=(sd,rv)=>{const e=sd*r.w/2,c0=!gi&&zebAt(q[0],q[1])?RAMPL:0,c1=gi===SG.length-1&&zebAt(q[q.length-1],q[q.length-2])?RAMPL:0,cut=(s0,s1)=>[s0,s1].map(t=>[a[0]+ux*t,a[1]+uz*t]),free=t=>[.6,2.6].every(o=>!onOther(a[0]+ux*t+nx*sd*(r.w/2+o),a[1]+uz*t+nz*sd*(r.w/2+o),[r])),runs=(s0,s1)=>{const n=Math.max(1,Math.round((s1-s0)/1.5)),o=[];let st=-1;for(let k=0;k<=n;k++){const f=k<n&&free(s0+(k+.5)/n*(s1-s0));if(f&&st<0)st=k;if(!f&&st>=0){o.push(cut(s0+st/n*(s1-s0),s0+k/n*(s1-s0)));st=-1}}return o},rmp=c0+c1<L-1&&c0+c1>0,KS=rmp?runs(c0,L-c1):runs(0,L);
     // dropped kerb with tactile strip where the crosswalk lands
     if(rmp)for(const[on,s0,d]of[[c0,0,1],[c1,L,-1]])if(on&&free(s0+d*RAMPL/2)){const rs=cut(Math.min(s0,s0+d*RAMPL),Math.max(s0,s0+d*RAMPL)),t=s0+d*RAMPL/2;kslope(rs,e,y+.012,e+sd*1.1,SWH,STONE,'curb');ribbon(rs,SW_W-1.1,SWH,'side',paveOf(r),sd*(r.w/2+1.1+(SW_W-1.1)/2));TACT.push([a[0]+ux*t+nx*sd*(r.w/2+1.45),a[1]+uz*t+nz*sd*(r.w/2+1.45),SWH+.006,Math.atan2(nx,nz)]);
       for(const s1 of[s0,s0+d*RAMPL]){const P=(o,h)=>[a[0]+ux*s1+nx*o,h,a[1]+uz*s1+nz*o];quad('plain',P(e,y),P(e+sd*1.1,SWH),P(e,KTOP),P(e,KTOP),[0,0,1,1],CURBW)}}
     if(rmp)for(const s0 of[c0&&[0,c0],c1&&[L-c1,L]])if(s0&&free((s0[0]+s0[1])/2))KS.push(Object.assign(cut(...s0),{rmp:true}));
     KS.forEach(ks=>{ribbon(ks,.45,y+.011,'plain',GUTC,sd*(r.w/2-.225));for(const p of ks)capAt(p,ux,uz,e+sd*(ks.rmp?1.1:0),sd*(r.w/2+SW_W),SWH,CURBW);wall(ks,sd*(r.w/2+SW_W),0,KTOP,CURBW);ribbon(ks,.12,KTOP,'plain',CURB,sd*(r.w/2+SW_W-.06));if(ks.rmp)return;ribbon(ks,SW_W-.18,SWH,'side',paveOf(r),sd*(r.w/2+.18+(SW_W-.18)/2));curbStones(ks,e,sd,KTOP,pcol)});
     for(let s2=4+kh(a[0],a[1])*10;s2<L-1.5;s2+=22+kh(s2,a[0])*8){const o=sd*(r.w/2-.26);if(free(s2))GRATE.push([a[0]+ux*s2+nx*o,a[1]+uz*s2+nz*o,y,Math.atan2(ux,uz)])}
     if(rv<.35)MANH.push([mx+nx*sd*(r.w/2-1.6),mz+nz*sd*(r.w/2-1.6),y])};
   if(major){for(const sd of[-1,1]){const rv=sd!==oldMed?rnd():kh(mx+sd,mz);if(sd!==med)kerb(sd,rv)}}
   const lseg=clipSeg(a,b,g.s0,L,za,Lq-zb),line=(o,col)=>lseg&&freeRuns(lseg,[o],(x,z)=>!onCross(x,z,r,ux,uz,1)).forEach(([p])=>ribbon(p,.15,py,'plain',col,o));
   // small streets: a covered drain along both sides, a painted edge line, red (no stopping) near the corners
   if(!major&&(CARROAD.has(r.t)||r.n&&r.w>=4)&&L>1.5){const gw=r.w>=6?.42:.32,h0=kh(r.p[0][0],r.p[0][1]),lc=r.w<5.5?null:h0<.45?C(0xe6e6e2):h0<.72?C(0xe9b72a):null;
    for(const sd of[-1,1]){if(sd===med)continue;const o=sd*(r.w/2-gw/2),ol=sd*(r.w/2-gw-.13),ok=(x,z)=>!onOther(x,z,[r],.25)&&!inHand(x,z);
     for(const[[p,q2]]of freeRuns(seg,[o],ok,1.2,2)){const l=Math.hypot(q2[0]-p[0],q2[1]-p[1]),P=(v,e)=>[v[0]+nx*e,y+.008,v[1]+nz*e],e0=sd*(r.w/2-gw),e1=sd*r.w/2,u0=(p[0]*ux+p[1]*uz)%2;quadOut('curb',[P(p,e0),P(q2,e0),P(q2,e1),P(p,e1)],[p[0],-9,p[1]],[u0,.52,u0+l,.78],DITCH);
      if(r.w>=6)for(let s=3+kh(p[0],p[1])*9;s<l-1;s+=15+kh(s,p[0])*9)GRATE.push([p[0]+ux*s+nx*sd*(r.w/2-.26),p[1]+uz*s+nz*sd*(r.w/2-.26),y-.008,Math.atan2(ux,uz)])}
     if(r.w>=5.5)for(const[s0,s1,c]of[[0,ja?9:0,EDGER],[ja?9:0,Lq-(jb?9:0),lc],[Lq-(jb?9:0),Lq,EDGER]]){const cs=c&&s1-s0>1&&clipSeg(a,b,g.s0,L,Math.max(s0,za),Math.min(s1,Lq-zb));if(cs)for(const[p]of freeRuns(cs,[ol],ok,.6))ribbon(p,.1,py,'plain',c,ol)}}}
   // asphalt between the two carriageways, up to the junction itself: where the island stops, the gap must read as road
   if(med&&!canal&&gap>-3&&gap<14){const reach=p=>r.p.reduce((m,v)=>{const d=Math.hypot(v[0]-p[0],v[1]-p[1]);return d<m[0]?[d,jR(v)]:m},[1e9,0])[1]+6,e0=gi?0:reach(a),e1=next?0:reach(b);const ga=[a[0]-ux*e0,a[1]-uz*e0],gb=[b[0]+ux*e1,b[1]+uz*e1];ribbon([ga,gb],Math.max(0,gap/2)+4,y-.004,'asph',WHITE,med*(r.w/2+Math.max(0,gap/4)));if(gap>0)DRV.add(DRV.gap,ga,gb,med*(r.w/2-.5),med*(r.w/2+gap/2+.3))}
   // island pieces of this segment, clipped back from the junction ends
   const cs=clipSeg(a,b,g.s0,L,lo,hi),capS=cs&&(g.s0<=lo+.01||!prev||prev.kind!==kind),capE=cs&&(g.s0+L>=hi-.01||!next||next.kind!==kind);
   let face=0;// offset of the island face on the median side (for lane range / inner edge line)
   if(med){const sg=med,c=gap>0?sg*(r.w/2+gap/2):sg*Pd/2,f=kind==='A'?c-sg*Math.max(.3,gap/2):sg*r.w/2,own=ux>0;face=f;
    if(cs&&!canal){const T=kind==='C'&&!MOVER(mx,mz,40)?(gap>=10?[[sg*(r.w/2+gap/4),12,1.1,ux>0?4:10]]:[[c,24,gap>=5?1.1:.85,ux>0?6:18]]):null;isle(kind,cs,f,c,own,y,capS,capE,T,r).forEach(cs=>{
     if(gap>=2.5&&own){const[a2,b2]=cs,L2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1]);for(let s=18;s<L2-2;s+=36)for(const q of[1,-1]){const l=[a2[0]+ux*s+nx*c,a2[1]+uz*s+nz*c,Math.atan2(nx*q,nz*q)];if(MOVER(l[0],l[1]))continue;MEDOK.add(l);LAMPS.push(l)}}})}}
   if(wide&&cs){for(const sd of[-1,1])isle('B',cs,sd*1.1,0,false,y,capS,capE,sd>0?[[0,16,.75,8]]:null,r)}
   else if(!wide&&['primary','trunk','secondary'].includes(r.t)&&!r.o){for(const o of[.15,-.15])line(o,C(0xf2c230))}
   // D: fast/slow separator on the kerb side(s) of very wide one-ways
   let lo2=-r.w/2,hi2=r.w/2;if(med>0)hi2=face;if(med<0)lo2=face;
   if(fastSlow)for(const sd of[-1,1]){if(sd===med)continue;if(sd>0)hi2=Math.min(hi2,r.w/2-3.6);else lo2=Math.max(lo2,-r.w/2+3.6);
    if(cs){const o1=sd*(r.w/2-3.6),o2=sd*(r.w/2-2.4),om=sd*(r.w/2-3);isle('D',cs,o1,om,false,y,capS,capE,sd>0?[[om,15,.7,7]]:null,r);isle('D',cs,o2,om,false,y,capS,capE,null,r);}}
   if(major){for(const sd of[-1,1]){const o=sd===med?face-sd*.6:sd*(r.w/2-.75);line(o,C(0xeeeeee))}}
   // lane dashes from the lane count (one-ways: only across the fast carriageway between island faces)
   const lanes=Math.max(1,Math.round((r.w-1.2)/3.3)),per=r.o?lanes:Math.max(1,Math.floor(lanes/2));
   if(r.w>=9){const a2=Math.atan2(b[0]-a[0],b[1]-a[1]),offs=[];if(r.o){const W2=hi2-lo2-1.2,n2=Math.max(1,Math.round(W2/3.3));for(let k=1;k<n2;k++)offs.push(lo2+.6+k*W2/n2)}else{const hw=wide?(r.w/2-1.1):r.w/2;for(let k=1;k<per;k++){const o=(wide?1.1:0)+k*(hw-.6)/per;offs.push(o,-o)}}
    for(let s=gi?3:Math.max(3,za+2.5);s<L-(next?3:Math.max(3,zb+2.5));s+=10){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;offs.forEach(o=>{if(!onCross(x+nx*o,z+nz*o,r,ux,uz,1))DASH.push([x+nx*o,z+nz*o,.15,4,a2,0,py])})}}})}});
// crosswalks, stop lines and scooter waiting boxes at junctions
await LOAD.each([...JN.values()],j=>{if(j.n<2)return;const R=j.w/2+2.5,jy=Math.max(...j.ways.map(w=>ROADY[w.t]||.07))+.012;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));if(i<0)return;for(const k of[i-1,i+1]){const q=r.p[k];if(!q)continue;const dx=q[0]-j.p[0],dz=q[1]-j.p[1],L=Math.hypot(dx,dz);if(L<R+5)continue;const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,a=Math.atan2(ux,uz),cx=j.p[0]+ux*(R+1.7),cz=j.p[1]+uz*(R+1.7);
 if(inHand(cx,cz))continue;if(onCross(cx,cz,r,ux,uz))continue;// lands on another carriageway: that junction has its own crosswalk
 for(let o=-r.w/2+.7;o<=r.w/2-.6;o+=.9)ZEBRA.push([cx+nx*o,cz+nz*o,.4,4,a,jy]);
 if(r.o&&k===i+1)continue;// one-way traffic only leaves here
 // stop line on the approaching (right-hand) half, 1 m behind the crosswalk
 const sx=j.p[0]+ux*(R+4.6),sz=j.p[1]+uz*(R+4.6),half=r.o?r.w-1:r.w/2-.6,side=r.o?0:-r.w/4;DASH.push([sx+nx*side,sz+nz*side,half,.4,a,0,jy]);
 if(MAJOR.has(r.t)&&r.w>=12){const bx=j.p[0]+ux*(R+6.8),bz=j.p[1]+uz*(R+6.8),o=r.o?0:-r.w/4,w2=r.o?r.w/2-1:r.w/4-.6;for(const s2 of[-1,1])DASH.push([bx+nx*(o+s2*w2),bz+nz*(o+s2*w2),.15,3,a,0,jy]);for(const t2 of[-1.5,1.5])DASH.push([bx+ux*t2+nx*o,bz+uz*t2+nz*o,w2*2,.15,a,0,jy])}}})});
// rails at grade / viaducts beyond the hand-made deck
// the main lines through 東區 have their own deck, tracks and piers (zones/east/viaduct_jingwu.js): rails 0/1 up to RAILEND (core/tra_north.js), rails 4/5 east of x = WXR (core/west_data.js)
LSR.end();
{const done=[0,1].map(i=>{const k=WORLD.rails[i].p.findIndex(RAILEND);return k<0?1e9:k}),own=(ri,i,a,b)=>ri<2?i<=done[ri]:(ri===4||ri===5)&&(WXR<-4000||Math.min(a[0],b[0])>WXR-1);
await LOAD.each(WORLD.rails,(r,ri)=>{const el=+r.l>0||r.b;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if(own(ri,i,a,b))continue;const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inHand(mid[0],mid[1]))continue;
 if(el){const dy=NDY(...b);ribbon([a,b],6,14.4+dy,'plain',C(0xbdb8ae));ribbon([a,b],3,14.6+dy,'gravel');const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=28){const at=q=>[a[0]+(b[0]-a[0])*q/L,a[1]+(b[1]-a[1])*q/L],q=[0,4,-4,8,-8,12,-12].map(d=>s+d).find(q=>q>=0&&q<=L&&!roadsAt(...at(q),1.4));if(q===undefined)continue;/* no pier on a carriageway: the deck spans the street */const[x,z]=at(q);box(x-.9,x+.9,0,14.4+dy,z-.9,z+.9,C(0xbdb8ae),'plain');col(x-.9,x+.9,z-.9,z+.9,0,14)}}
 else{ribbon([a,b],3,.12,'gravel');ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),.72);ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),-.72)}}});}
function roadFacing(e){const mx=e.mx+e.nx,mz=e.mz+e.nz;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const L=RSEG.get((Math.floor(mx/30)+dx)+','+(Math.floor(mz/30)+dz));if(!L)continue;for(const s2 of L){const ex=s2.b[0]-s2.a[0],ez=s2.b[1]-s2.a[1],l2=ex*ex+ez*ez||1;let t=((mx-s2.a[0])*ex+(mz-s2.a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));const qx=s2.a[0]+ex*t,qz=s2.a[1]+ez*t,d=Math.hypot(qx-mx,qz-mz);if(d<s2.w/2+6&&(qx-e.mx)*e.nx+(qz-e.mz)*e.nz>0)return true}}return false}
