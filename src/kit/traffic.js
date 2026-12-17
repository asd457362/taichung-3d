// ---------- moving traffic ----------
const MOV=[];
RD.forEach(r=>{if(!CARROAD.has(r.t))return;const[cx,cz]=cen(r.p);if(Math.hypot(cx-150,cz)>1300)return;const L=segLen(r.p);if(L<40)return;const big=r.w>=14;
 const n=Math.max(1,Math.round(L/(r.w>=20?16:big?24:r.t==='tertiary'?40:90)));for(let i=0;i<n;i++){const d=r.o?1:rnd()<.5?1:-1,sc=rnd()<.45,path=d>0?r.p:(r.rev=r.rev||[...r.p].reverse());
  const cum=[0];for(let k=1;k<path.length;k++)cum.push(cum[k-1]+Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]));
  MOV.push({path,cum,L,s:rnd()*L,v:sc?8+rnd()*4:9+rnd()*6,off:r.o?(sc?r.w/2-1.2:(rnd()-.5)*r.w*.4):(sc?r.w/2-1.2:Math.max(1.6,r.w/4)),sc,big})}});
function movePos(m){let k=1;while(k<m.cum.length-1&&m.cum[k]<m.s)k++;const a=m.path[k-1],b=m.path[k],seg=(m.cum[k]-m.cum[k-1])||1,t=Math.min(1,(m.s-m.cum[k-1])/seg),dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;
 V.set(a[0]+(b[0]-a[0])*t-dz*m.off,0,a[1]+(b[1]-a[1])*t+dx*m.off);Q.setFromAxisAngle(UP,Math.atan2(dx,dz))}
const cars=MOV.filter(m=>!m.sc),scs=MOV.filter(m=>m.sc);
// ---- vehicle geometry (local +z = forward) ----
function vcol(g,c){g=g.index?g.toNonIndexed():g;const n=g.getAttribute('position').count,a=[],cc=new THREE.Color(c);for(let i=0;i<n;i++)a.push(cc.r,cc.g,cc.b);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g}
function prof(pts,width,bev=.06){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(sh,{depth:width-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:2});g.translate(0,0,-(width-2*bev)/2);g.rotateY(-Math.PI/2);return g}
const bx=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return vcol(g,c)};
function wheels(xo,zf,zr,r,w=.24){const out=[];for(const x of[-xo,xo])for(const z of[zf,zr]){const g=new THREE.CylinderGeometry(r,r,w,16);g.rotateZ(Math.PI/2);g.translate(x,r,z);out.push(vcol(g,0x151515));const h=new THREE.CylinderGeometry(r*.55,r*.55,w+.02,12);h.rotateZ(Math.PI/2);h.translate(x,r,z);out.push(vcol(h,0x9aa0a6))}return out}
const LITE=0xfff3c4,TAIL=0xc81e1e,GLS=0x1b242c,VDK=0x202326;
// ---- vehicle geometry v2 (local +z = forward, y up, units = metres) ----
function lathe(prof,seg=12){return new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg)}
function sideShape(pts,width,x0=0,c=null,bev=0){const g=prof(pts,width,bev);if(x0)g.translate(x0,0,0);return c===null?g:vcol(g,c)}
const VGLS=0x18222b,VCHR=0xb8bec4,VBLK=0x1b1d20,VPLT=0xf2f2ee;
function shadowBlob(w,l){const g=new THREE.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);g.translate(0,.03,0);return vcol(g,0x2a2c2e)}
function carType(kind){const suv=kind==='suv',hl=suv?2.32:2.28,W=suv?1.86:1.78,yb=suv?.42:.3,r=suv?.37:.33;
 const P=suv?[[-2.32,.42],[2.32,.42],[2.4,.62],[2.38,.9],[2.2,1.04],[1.45,1.12],[.95,1.76],[-1.9,1.82],[-2.3,1.62],[-2.4,1.1],[-2.42,.6]]
  :[[-2.28,.3],[2.28,.3],[2.36,.5],[2.34,.74],[2.15,.88],[1.1,1.0],[.45,1.44],[-.95,1.48],[-1.62,1.08],[-2.25,1.0],[-2.36,.78],[-2.38,.45]];
 const parts=[prof(P,W,.09)];
 // door pillars & roof rails share the paint colour, so they live in the body
 if(suv){for(const z of[.05,-.95]){const g=new THREE.BoxGeometry(W+.04,.6,.12);g.translate(0,1.42,z);parts.push(g)}}else{const g=new THREE.BoxGeometry(W+.04,.42,.12);g.translate(0,1.2,-.25);parts.push(g)}
 for(const s of[-1,1]){const m=new THREE.BoxGeometry(.18,.12,.24);m.translate(s*(W/2+.07),suv?1.12:.98,suv?1.2:.95);parts.push(m)}
 const body=mergeG(parts.map(g=>vcol(g,0xffffff)),['position','normal','color']);
 const G=suv?[[1.42,1.14],[.95,1.7],[-1.85,1.76],[-2.24,1.58],[-2.25,1.14]]:[[1.08,1.02],[.46,1.4],[-.93,1.44],[-1.56,1.1]];
 const det=[sideShape(G,W+.03,0,VGLS),...wheels(W/2-.06,1.42,-1.42,r,.26),shadowBlob(W+.3,4.9)];
 det.push(bx(W-.1,.24,.12,0,yb+.22,hl+.06,VBLK),bx(W-.1,.24,.12,0,yb+.22,-hl-.08,VBLK),bx(.9,.18,.04,0,yb+.5,hl+.1,0x2b2f33),bx(.52,.14,.03,0,yb+.2,-hl-.15,VPLT),bx(.52,.14,.03,0,yb+.2,hl+.13,VPLT));
 for(const s of[-1,1]){det.push(bx(.42,.13,.06,s*(W/2-.32),yb+.55,hl+.06,LITE),bx(.38,.16,.06,s*(W/2-.3),yb+.62,-hl-.09,TAIL),bx(.04,.04,.18,s*(W/2+.02),yb+.62,.25,VCHR),bx(.04,.04,.18,s*(W/2+.02),yb+.62,-.85,VCHR))}
 if(kind==='taxi')det.push(bx(.62,.22,.3,0,1.6,-.3,0xffffff),bx(.64,.08,.32,0,1.52,-.3,0x1d4f9c),bx(.03,.25,1.4,W/2+.02,.85,-.3,0x222222));
 return{body,det:mergeG(det,['position','normal','color'])}}
function busType(){// intercity coach (國道客運 style): rounded body, big raked windscreen, window band with pillars, "rabbit-ear" mirrors, luggage bays, LED destination board
 const P=[[-5.9,.42],[-5.98,.8],[-5.98,2.95],[-5.9,3.28],[-5.65,3.45],[5.2,3.45],[5.6,3.38],[5.85,3.15],[5.97,2.7],[6.02,1.9],[6.02,1.0],[5.97,.62],[5.82,.42]];
 const sh=new THREE.Shape();sh.moveTo(...P[0]);P.slice(1).forEach(p=>sh.lineTo(...p));const bg=new THREE.ExtrudeGeometry(sh,{depth:2.5-.24,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3,curveSegments:4});bg.translate(0,0,-(2.5-.24)/2);bg.rotateY(-Math.PI/2);const body=vcol(bg,0xffffff);
 const det=[],B=(w,h,d,x,y,z,c)=>det.push(bx(w,h,d,x,y,z,c)),cyl=(r,h,x,y,z,c,seg=20,rz=true)=>{const g=new THREE.CylinderGeometry(r,r,h,seg);if(rz)g.rotateZ(Math.PI/2);g.translate(x,y,z);det.push(vcol(g,c))};
 for(const sd of[-1,1]){const x=sd*1.27;
  B(.05,1.22,10.2,x,2.42,-.35,VGLS);// side window band
  for(let z=-5.2;z<=4.4;z+=1.35)B(.06,1.22,.09,x,2.42,z,0x2a2f35);// window pillars
  B(.055,.1,10.6,x,1.76,-.2,VCHR);B(.055,.05,10.6,x,3.08,-.2,0x2a2f35);// chrome sill, rain gutter
  for(const z of[-3.6,-1.9,-.2,1.5])B(.05,.68,1.55,x,.98,z,0xdadcdf);// luggage bay doors (lighter panels)
  for(const z of[-4.4,-2.75,-1.05,.65,2.35])B(.052,.68,.03,x,.98,z,0x3b3f44);
  for(const z of[4.15,-3.95]){B(.08,.62,1.5,x*1.005,.62,z,0x121416);cyl(.52,.32,sd*1.12,.52,z,0x141414,24);cyl(.34,.34,sd*1.12,.52,z,0xb8bec4,16);cyl(.1,.36,sd*1.12,.52,z,0x555b60,10)}// arches, tyres, rims, hubs
  B(.08,.35,9.6,x*1.01,.52,-.1,0x2a2d31);// skirt
  // rabbit-ear mirror: arm forward and down, mirror head in front of the windscreen pillar
  B(.06,.06,.7,sd*1.2,3.05,6.15,0x1b1d20);B(.06,.5,.06,sd*1.22,2.8,6.48,0x1b1d20);B(.12,.62,.32,sd*1.2,2.45,6.5,0x1b1d20)}
 B(2.36,1.85,.05,0,2.18,6.04,VGLS);B(2.4,.08,.07,0,1.24,6.05,0x2a2f35);// windscreen + lower frame
 B(2.0,.32,.06,0,3.15,5.92,0x0b0b0b);B(1.7,.16,.07,0,3.15,5.95,0xff9a1f);// LED destination board
 B(1.0,2.45,.05,1.28,1.62,4.75,0x1e2a33);// front door (right side)
 B(2.46,.42,.12,0,.62,6.0,0x2a2d31);B(.42,.16,.06,-.88,.92,6.05,LITE);B(.42,.16,.06,.88,.92,6.05,LITE);B(.42,.08,.06,-.88,.78,6.05,0xffb347);B(.42,.08,.06,.88,.78,6.05,0xffb347);B(.52,.14,.05,0,.6,6.08,0xf2f2ee);// bumper, lamps, plate
 B(2.3,.55,.06,0,2.65,-6.04,0x2a2f35);B(.28,.5,.06,-1.0,1.25,-6.04,TAIL);B(.28,.5,.06,1.0,1.25,-6.04,TAIL);B(2.46,.4,.12,0,.6,-6.0,0x2a2d31);B(.52,.14,.05,0,.95,-6.08,0xf2f2ee);// rear window, tail lamps, bumper, plate
 B(1.6,.32,3.2,0,3.62,-1.4,0xd8dcdf);B(1.4,.05,2.9,0,3.79,-1.4,0xc4c8cc);// roof A/C pod
 det.push(shadowBlob(2.9,12.2));return{body,det:mergeG(det,['position','normal','color'])}}
function truckType(){const cab=vcol(prof([[1.0,.42],[2.55,.42],[2.62,.8],[2.55,1.9],[2.15,2.5],[1.0,2.52]],1.9,.08),0xffffff);
 const det=[sideShape([[2.12,1.92],[2.5,1.86],[2.2,2.42],[1.95,2.44]],1.93,0,VGLS),bx(1.95,2.3,3.4,0,1.75,-.85,0xe9e9e4),bx(1.98,.12,3.45,0,.62,-.85,0x3b3f44),...wheels(.86,1.9,-1.75,.38,.28),shadowBlob(2.2,5.4),bx(1.8,.22,.1,0,.6,2.64,VBLK),bx(.36,.14,.06,-.68,.95,2.63,LITE),bx(.36,.14,.06,.68,.95,2.63,LITE),bx(.3,.18,.06,-.75,.85,-2.58,TAIL),bx(.3,.18,.06,.75,.85,-2.58,TAIL)];
 return{body:cab,det:mergeG(det,['position','normal','color'])}}
function scootType(){// step-through scooter: rear shell, floorboard, front apron, fork, bars
 const shell=prof([[-.92,.38],[-.25,.36],[-.12,.55],[-.12,.72],[-.35,.86],[-.95,.86],[-1.0,.62]],.46,.06),apron=prof([[.36,.36],[.62,.42],[.7,.62],[.66,1.12],[.54,1.16],[.44,.7],[.36,.46]],.44,.05),floor=new THREE.BoxGeometry(.34,.06,.55);floor.translate(0,.36,.1);
 const body=mergeG([vcol(shell,0xffffff),vcol(apron,0xffffff),vcol(floor,0xdddddd)],['position','normal','color']);
 const fork=new THREE.CylinderGeometry(.03,.03,.6,6);fork.rotateX(-.35);fork.translate(0,.5,.64);const tw=[];for(const z of[.66,-.62]){const t=new THREE.TorusGeometry(.2,.07,6,14);t.rotateY(Math.PI/2);t.translate(0,.25,z);tw.push(vcol(t,0x141414));const h=new THREE.CylinderGeometry(.13,.13,.1,10);h.rotateZ(Math.PI/2);h.translate(0,.25,z);tw.push(vcol(h,0xa8adb2))}
 const det=[...tw,vcol(fork,0x8e9398),bx(.4,.12,.62,0,.92,-.55,0x1a1a1a),bx(.66,.05,.05,0,1.2,.56,0x2a2a2a),bx(.16,.11,.05,0,1.04,.72,LITE),bx(.3,.06,.28,0,.88,-1.02,0x5c6166),bx(.16,.08,.04,0,.72,-1.03,TAIL),bx(.2,.12,.02,0,.55,-1.03,VPLT),shadowBlob(.6,1.9)];
 for(const s of[-1,1]){det.push(bx(.02,.25,.02,s*.27,1.32,.52,0x222222),bx(.1,.06,.02,s*.29,1.45,.52,0x333333))}
 return{body,det:mergeG(det,['position','normal','color'])}}
function riderParts(){const sk=0xd8a882,pn=0x2a2d33;const base=[];
 for(const s of[-1,1]){const th=new THREE.CylinderGeometry(.085,.075,.48,8);th.rotateX(1.25);th.translate(s*.12,.86,-.05);base.push(vcol(th,pn));const sh=new THREE.CylinderGeometry(.07,.055,.44,8);sh.rotateX(-.25);sh.translate(s*.12,.6,.2);base.push(vcol(sh,pn));base.push(bx(.11,.08,.25,s*.12,.42,.26,0x111111))}
 const hd=new THREE.SphereGeometry(.12,12,10);hd.scale(1,1.1,1);hd.translate(0,1.66,-.1);base.push(vcol(hd,sk));const nk=new THREE.CylinderGeometry(.05,.055,.12,8);nk.translate(0,1.52,-.12);base.push(vcol(nk,sk));
 const tor=lathe([[.001,.88],[.15,.9],[.165,1.0],[.145,1.12],[.17,1.3],[.19,1.42],[.1,1.5],[.04,1.52]],10);tor.scale(1,1,.65);tor.rotateX(.15);tor.translate(0,.02,-.2);const arms=[];
 for(const s of[-1,1]){const a=new THREE.CylinderGeometry(.055,.045,.6,8);a.rotateX(-1.05);a.translate(s*.23,1.24,.12);arms.push(vcol(a,0xffffff));const hnd=new THREE.SphereGeometry(.05,8,6);hnd.translate(s*.26,1.14,.4);base.push(vcol(hnd,sk))}
 const helmet=new THREE.SphereGeometry(.155,14,10,0,Math.PI*2,0,Math.PI*.58);helmet.scale(1,1.02,1.12);helmet.translate(0,1.68,-.1);
 const visor=bx(.24,.07,.03,0,1.66,.02,0x101418);base.push(visor);
 return{base:mergeG(base,['position','normal','color']),torso:mergeG([vcol(tor,0xffffff),...arms],['position','normal','color']),helmet}}
