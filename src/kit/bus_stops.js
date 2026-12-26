// ---------- kit：中區公車站與消防栓 ----------
// 位置取自 OpenStreetMap（kit/areas.js 的 STOPS、HYDRANTS），吸附到站牌那一側的路緣。有候車亭的站放候車亭，其他只立站牌；
// 站牌的字畫在 kit/street_signs.js 的圖集上（BSTOP）。全部用 instancing，遠處不畫。東區的公車站在 street_dressing.js。
const BSTOP=[],KERBOX=[];// BSTOP: [x,z,heading of the side facing the road,name]; KERBOX: points taken on the kerb, kept free by lamps and signs
{// nearest street edge to a point: kerb point, normal away from the road, tangent
 const kerb=(px,pz,ok)=>{let m=null;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const s of RSEG.get((Math.floor(px/30)+a)+','+(Math.floor(pz/30)+b))||[]){if(!ok(s.r))continue;const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],l=Math.hypot(ex,ez);if(l<.1)continue;const t=Math.max(0,Math.min(1,((px-s.a[0])*ex+(pz-s.a[1])*ez)/l/l)),qx=s.a[0]+ex*t,qz=s.a[1]+ez*t,d=Math.hypot(px-qx,pz-qz)-s.w/2;
   if(!m||d<m.d){let nx=-ez/l,nz=ex/l;if((px-qx)*nx+(pz-qz)*nz<0){nx=-nx;nz=-nz}m={d,x:qx+nx*s.w/2,z:qz+nz*s.w/2,nx,nz,tx:ex/l,tz:ez/l}}}return m},
  bld=(x,z,m)=>{const L=BGRID.get(gkey(x,z));return!!L&&L.some(b=>x>b.bb[0]-m&&x<b.bb[1]+m&&z>b.bb[2]-m&&z<b.bb[3]+m&&[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([a,c])=>inPoly(x+a,z+c,b.poly)))},
  TG=[TREES,LAMPS,PARK].map(L=>growGrid(L,p=>[p[0]-1,p[0]+1,p[1]-1,p[1]+1],10)),thing=(x,z,d)=>TG.some(g=>g(x,z,p=>Math.hypot(p[0]-x,p[1]-z)<d)),// d ≤ 1
  free=(x,z,m)=>!roadsAt(x,z,.1)&&!onGap(x,z,.2)&&!bld(x,z,m)&&!inHand(x,z);
 const SH=[];
 STOPS.forEach(([px,pz,name,sh])=>{const c=kerb(px,pz,r=>CARROAD.has(r.t));if(!c||c.d>25)return;
  // slide along the kerb until nothing else stands there; a shelter that fits nowhere becomes a plain sign
  for(const kind of sh?[1,0]:[0])for(const s of[0,3,-3,6,-6,9,-9,12,-12]){const at=(t,o)=>[c.x+c.tx*(s+t)+c.nx*o,c.z+c.tz*(s+t)+c.nz*o],P=kind?[-2.5,-1.2,0,1.2,2.5].flatMap(t=>[at(t,.35),at(t,1.9)]):[];
   const pole=at(kind?-3.4:0,.55);if(!free(...pole,.25)||thing(...pole,.7)||SIGNALS.some(q=>Math.hypot(q[0]-pole[0],q[1]-pole[1])<9)||!P.every(q=>free(...q,.1)&&!thing(...q,.9)))continue;
   const ry=Math.atan2(-c.nx,-c.nz);BSTOP.push([...pole,ry,name]);if(kind){const[x,z]=at(0,1.25);SH.push([x,z,ry]);OCOL.push({cx:x,cz:z,ax:Math.cos(ry),az:-Math.sin(ry),t0:-2.6,t1:2.6,o0:-.8,o1:-.6,y0:0,y1:2.6});KERBOX.push(...P)}else KERBOX.push(pole);return}});
 // 東區：先試大候車亭，放不下換小的，再不行只立站牌
 const CG=growGrid(COL,q=>[q.x0-1,q.x1+1,q.z0-1,q.z1+1],10),solid=(x,z,m)=>CG(x,z,q=>x>q.x0-m&&x<q.x1+m&&z>q.z0-m&&z<q.z1+m&&q.y0<2&&q.y1>.3)||ZPARK.some(p=>Math.abs(p[0]-x)<1.1&&Math.abs(p[1]-z)<1.1),row=(a,b)=>{const o=[];for(let t=a;t<b+.4;t+=.8)o.push(Math.min(t,b));return o};
 let kinds=[0,0,0];ZB.stopE.forEach(({s:st,build})=>{const c=kerb(...st.near,()=>true);if(!c)return;const S=[0];for(let i=2;i<=26;i+=2)S.push(i,-i);
  const put=(kind,s,P)=>{const o=[.55,1.25,1.4][kind],x=c.x+c.tx*s+c.nx*o,z=c.z+c.tz*s+c.nz*o,ry=Math.atan2(-c.nx,-c.nz),w=[.3,2.7,3.3][kind];build(x,z,ry,kind);if(kind===1)SH.push([x,z,ry]);if(kind)OCOL.push({cx:x,cz:z,ax:Math.cos(ry),az:-Math.sin(ry),t0:-w,t1:w,o0:kind===2?-1.3:-.8,o1:kind===2?-1.1:-.6,y0:0,y1:2.6});KERBOX.push(...(P||[[x,z]]));kinds[kind]++};
  for(const kind of[2,1,0])for(const s of S){const W=kind===2?row(-4,3.3):kind?row(-3.5,2.7):[0],P=W.flatMap(t=>(kind===2?[.4,1.5,2.7]:kind?[.35,1.1,1.95]:[.55]).map(o=>[c.x+c.tx*(s+t)+c.nx*o,c.z+c.tz*(s+t)+c.nz*o]));
   if(!P.every(q=>free(...q,.1)&&!thing(...q,.85)&&!solid(...q,.1))||SIGNALS.some(q=>P.some(e=>Math.hypot(q[0]-e[0],q[1]-e[1])<5))||KERBOX.some(q=>P.some(e=>Math.hypot(q[0]-e[0],q[1]-e[1])<1)))continue;put(kind,s,P);return}
  put(0,0)});
 // shelter: +z faces the road. Steel posts, slim roof, glass back wall, bench
 const ST=0x5c6469,sm=QN==='low'?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.55}),
  gl=new THREE.MeshStandardMaterial({color:0xbfd8e4,metalness:.1,roughness:.1,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),
  fr=mergeG([bx(5.4,.1,1.75,0,2.62,.1,0x7e878c),bx(5.5,.16,.06,0,2.62,.98,ST),...[-2.55,0,2.55].map(x=>bx(.09,2.6,.09,x,1.3,-.68,ST)),bx(5.1,.05,.05,0,.32,-.68,ST),bx(5.1,.05,.05,0,2.2,-.68,ST),bx(3.4,.06,.38,-.3,.46,-.4,0xb9bec1),...[-1.7,1.1].map(x=>bx(.06,.44,.3,x,.22,-.4,ST))],['position','normal','color']),
  set=(p,i,m)=>m.setMatrixAt(i,M4.compose(V.set(p[0],SWH,p[1]),Q.setFromAxisAngle(UP,p[2]),SC.set(1,1,1))),r1=QN==='high'?350:220;
 if(SH.length){inst2(PROP.shelter,()=>fr,sm,SH,set,true,r1);inst(new THREE.PlaneGeometry(5,1.85).translate(0,1.27,-.68),gl,SH,set,false,{r1})}
 // hydrant: Taiwan's red above-ground type, two hose outlets with chrome caps
 const HY=[];HYDRANTS.forEach(([px,pz])=>{const c=kerb(px,pz,r=>r.t!=='service');if(!c||c.d>12)return;for(const s of[0,1.5,-1.5,3,-3,5,-5]){const x=c.x+c.tx*s+c.nx*.55,z=c.z+c.tz*s+c.nz*.55;if(!free(x,z,.2)||thing(x,z,.7)||BSTOP.some(b=>Math.hypot(b[0]-x,b[1]-z)<1))continue;HY.push([x,z,Math.atan2(-c.nx,-c.nz)]);KERBOX.push([x,z]);col(x-.14,x+.14,z-.14,z+.14,0,.8);return}});
 const RD1=0xb3201c,cy=(r0,r1,h,y,k=10)=>vcol(new THREE.CylinderGeometry(r0,r1,h,k).translate(0,y,0),RD1),out=s=>vcol(new THREE.CylinderGeometry(.055,.055,.12,8).rotateZ(Math.PI/2).translate(s*.15,.52,0),0xb9bec1);
 if(HY.length)inst2(PROP.hydrant,()=>mergeG([cy(.15,.15,.04,.02,7),cy(.095,.1,.6,.32,7),cy(.12,.12,.05,.62,7),cy(.03,.1,.1,.7,7),out(1),out(-1)],['position','normal','color']),sm,HY,(p,i,m)=>m.setMatrixAt(i,M4.compose(V.set(p[0],SWH,p[1]),Q.setFromAxisAngle(UP,p[2]),SC.set(1,1,1))),false,QN==='high'?120:80);
 window.__stops={east:kinds,stops:BSTOP,shelters:SH,hydrants:HY}}
