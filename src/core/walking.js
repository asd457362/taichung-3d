// ---------- walking physics ----------
const PLAT=[[109.5,117.5],[126.5,134.5],[141,149.5]].map(([a,b])=>[-67+SDX,272+SDX,a+SDZ,b+SDZ]);
const inR=(r,x,z)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3];
const L2R=[[42+SDX,153+SDX,71+SDZ,158+SDZ],[SKYB[0]+SDX,SKYB[1]+SDX,SKYZ+SDZ,71.5+SDZ]],L2H=H2.map(h=>[h[0]+SDX,h[1]+SDX,h[2]+SDZ,h[3]+SDZ]);
function groundAt(x,z,cy){const lg=liftGround(x,z,cy);if(lg!==null)return lg;let best=-1e9;for(const w of WALK){if(w.ymax!==undefined&&cy>w.ymax)continue;const[t,o]=fLoc(w,x,z);if(t<w.t0||t>w.t1||o<w.o0||o>w.o1)continue;
  if(w.stair){const h=w.y0+(t-w.t0)/(w.t1-w.t0)*(w.y1-w.y0);if(Math.abs(h-cy)<1.6)return h;continue}
  if(w.holes&&w.holes.some(h=>t>h[0]&&t<h[1]&&o>h[2]&&o<h[3]))continue;if(w.y<=cy+1&&w.y>best)best=w.y}
 if(best>-1e9)return best;
 for(const s of STAIRS)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1){let t=s.ax==='z'?(z-s.z0)/(s.z1-s.z0):(x-s.x0)/(s.x1-s.x0);if(s.rev)t=1-t;const h=(s.y0||0)+t*(s.y1-(s.y0||0));if(Math.abs(h-cy)<1.6)return h}
 if(cy>11.5&&x<340&&x>-1000){if(PLAT.some(r=>inR(r,x,z)))return 15.3;return 14.65}
 if(TRF2&&cy>4&&cy<12&&TRF2.on(x,z))return TRF2.y;
 if(cy>4&&L2R.some(r=>inR(r,x,z))&&!L2H.some(r=>inR(r,x,z)))return L2;
 if(WUND&&cy<4){const g=WUND.ground(x,z,cy);if(g!==null)return g}
 if(WKANG&&cy<4){const g=WKANG.ground(x,z,cy);if(g!==null)return g}
 if(WHAN&&cy<4){const g=WHAN.ground(x,z,cy);if(g!==null)return g}
 if(RIVER&&cy<3){const g=RIVER.ground(x,z,cy);if(g!==null)return g}
 if(CMKT&&CMKT.ground&&cy<6){const g=CMKT.ground(x,z,cy);if(g!==null)return g}
 if(WMEI&&WMEI.ground&&cy<4){const g=WMEI.ground(x,z,cy);if(g!==null)return g}
 if(TCPARK&&TCPARK.ground&&cy<6){const g=TCPARK.ground(x,z);if(g!==null)return g}
 if(LAKEP&&cy<3){const g=LAKEP.ground(x,z);if(g!==null)return g}
 return 0}
// The lists hold tens of thousands of boxes, so they are looked up by 8 m cell: a cell knows every box that comes within SOLM metres of it, in the order of the list
// (the order matters: each box pushes on from where the one before left the walker). New boxes are taken in on the next look-up; boxes must not move sideways afterwards.
const SOLC=8,SOLM=1.5,solidGrid=(list,box)=>{const G=new Map(),none=[];let n=0;return(x,z)=>{for(;n<list.length;n++){const c=list[n],[x0,x1,z0,z1]=box(c);for(let i=Math.floor((x0-SOLM)/SOLC);i<=Math.floor((x1+SOLM)/SOLC);i++)for(let j=Math.floor((z0-SOLM)/SOLC);j<=Math.floor((z1+SOLM)/SOLC);j++){const k=(i+4096)*8192+j+4096,L=G.get(k);if(L)L.push(n);else G.set(k,[n])}}
 return G.get((Math.floor(x/SOLC)+4096)*8192+Math.floor(z/SOLC)+4096)||none}};
const oBox=c=>{const X=[],Z=[];for(const t of[c.t0,c.t1])for(const o of[c.o0,c.o1]){X.push(c.cx+t*c.ax-o*c.az);Z.push(c.cz+t*c.az+o*c.ax)}return[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]};
const colAt=solidGrid(COL,c=>[c.x0,c.x1,c.z0,c.z1]),ocolAt=solidGrid(OCOL,oBox);
// the boxes near pos, one by one; when a push has carried the walker further than the margin, it goes on with the cell of the new place
function*nearPos(list,at){let x=pos.x,z=pos.z,L=at(x,z);for(let i=0;i<L.length;i++){const n=L[i];yield list[n];if(Math.abs(pos.x-x)>1||Math.abs(pos.z-z)>1){x=pos.x;z=pos.z;L=at(x,z);i=L.findIndex(q=>q>n)-1;if(i<-1)return}}}
// all boxes that may lie within R metres of (x,z), in list order
const solidsIn=(list,at,x,z,R)=>{const s=new Set();for(let a=Math.floor((x-R)/SOLC);a<=Math.floor((x+R)/SOLC);a++)for(let b=Math.floor((z-R)/SOLC);b<=Math.floor((z+R)/SOLC);b++)for(const n of at((a+.5)*SOLC,(b+.5)*SOLC))s.add(n);return[...s].sort((p,q)=>p-q).map(n=>list[n])};
function collide(y,O=nearPos(OCOL,ocolAt),B=nearPos(COL,colAt)){const r=.35;for(const c of O){if(y+1.6<c.y0||y+.3>c.y1)continue;const[t,o]=fLoc(c,pos.x,pos.z);if(t<c.t0-r||t>c.t1+r||o<c.o0-r||o>c.o1+r)continue;
  const nt=Math.max(c.t0,Math.min(t,c.t1)),no=Math.max(c.o0,Math.min(o,c.o1));let dt=t-nt,dd=o-no,d=Math.hypot(dt,dd),T=t,O=o;
  if(d>1e-6){if(d<r){T=nt+dt/d*r;O=no+dd/d*r}}else{const e=[t-c.t0,c.t1-t,o-c.o0,c.o1-o],m=Math.min(...e);if(m===e[0])T=c.t0-r;else if(m===e[1])T=c.t1+r;else if(m===e[2])O=c.o0-r;else O=c.o1+r}
  pos.x=c.cx+T*c.ax-O*c.az;pos.z=c.cz+T*c.az+O*c.ax}
 for(const c of B){if(y+1.6<c.y0||y+.3>c.y1)continue;const nx=Math.max(c.x0,Math.min(pos.x,c.x1)),nz=Math.max(c.z0,Math.min(pos.z,c.z1));let dx=pos.x-nx,dz=pos.z-nz;const d=Math.hypot(dx,dz);
 if(d<r){if(d>1e-6){pos.x=nx+dx/d*r;pos.z=nz+dz/d*r}else{const e=[pos.x-c.x0,c.x1-pos.x,pos.z-c.z0,c.z1-pos.z],m=Math.min(...e);if(m===e[0])pos.x=c.x0-r;else if(m===e[1])pos.x=c.x1+r;else if(m===e[2])pos.z=c.z0-r;else pos.z=c.z1+r}}}}
function walk(dt){if(ride)return drive(dt);if(SIT.s)return sitStep(dt);if(TRD.tr)return trainWalk(dt);const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
 if(keys.ArrowLeft)yaw+=1.6*dt;if(keys.ArrowRight)yaw-=1.6*dt;
 const jm=Math.hypot(joy.x,joy.y),run=keys.ShiftLeft||keys.ShiftRight||jm>.95,v=run?7.5:4.2,sp=v*dt;
 const mvx=-Math.sin(yaw)*f+Math.cos(yaw)*r,mvz=-Math.cos(yaw)*f-Math.sin(yaw)*r,mv=Math.min(1,Math.hypot(mvx,mvz)),moving=mv>.05;spd=moving?v*mv:0;
 const ox=pos.x,oz=pos.z;pos.x+=mvx*sp;pos.z+=mvz*sp;
 collide(pos.y);collideBld(pos,pos.y,.35);if((pos.y>9.5||pos.x>4200||pos.x<-5900)&&trainWall())return trainWalk(dt);/* 北屯總站, 高鐵臺中站, 烏日 and 新烏日 lie on the ground */if(WQS&&pos.y>11.5&&pos.x<-1000){const q=wsAt(pos.x,pos.z,6);if(q){let[a,b]=wsLoc(q,pos.x,pos.z);const h=q===WQS?11.2:WDQ.B1-.1;a=Math.max(-q.L+.4,Math.min(q.L-.4,a));b=Math.max(-h,Math.min(h,b));if(!(q===WDQ&&WDQ.gap(...wsLoc(q,pos.x,pos.z))))pos.x=q.cx+a*q.u[0]-b*q.u[1],pos.z=q.cz+a*q.u[1]+b*q.u[0]}}/* 五權車站, 大慶車站 */else if(pos.y>11.5&&pos.x<340&&pos.z>-600){pos.z=Math.max(101+SDZ,Math.min(157+SDZ,pos.z));pos.x=Math.max(-66+SDX,Math.min(645+SDX,pos.x))}
 const wx=WSE&&WSE.g.shu,wz=pos.z,wj=MRS&&pos.x<-4600&&MLOC(MRS.ST[0],pos.x,wz)[1];/* along 建國路 to 捷運九張犁站 */const lx=pos.x;pos.x=Math.max(MRS&&wj<13&&wj>-75?-5278:wx&&wz>300&&wz<1115?-4990:wx&&wz>=1115&&wz<1560?-4700:wx&&wz>-80&&wz<160?-4682:-4440,WEDGE(wz),Math.min(EEDGE(wz),pos.x));pos.z=Math.max(NMAP?NEDGE(pos.x,wz):-3130,Math.min(WHAN&&pos.x<-2230&&pos.x>-2700?2066:WSE&&WSE.g.fut&&pos.x<-3560&&pos.x>-4020?2060:1880,pos.z));if((MRM||MRE||MRW)&&(pos.x!==lx||pos.z!==wz)){const q=MCORR(lx,wz,pos);if(q)[pos.x,pos.z]=q}
 const g=groundAt(pos.x,pos.z,pos.y);if(g>pos.y+1.0&&!STAIRS.some(s=>pos.x>s.x0&&pos.x<s.x1&&pos.z>s.z0&&pos.z<s.z1)){pos.x=ox;pos.z=oz}else pos.y+=(g-pos.y)*Math.min(1,dt*(g<pos.y-1?4:14));
 liftStep(dt);updatePlayer(dt,moving,mvx,mvz,spd)}

