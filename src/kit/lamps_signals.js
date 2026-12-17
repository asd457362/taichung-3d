// ---- street lamps v2 ----
inst(LAMPG,new THREE.MeshLambertMaterial({vertexColors:true}),LAMPS,(l,i,m)=>{Q.setFromAxisAngle(UP,l[2]);M4.compose(V.set(l[0],0,l[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},true,{r1:QN==='high'?700:350});
LAMPS.forEach(l=>{if(Math.hypot(l[0],l[1])<1400)col(l[0]-.2,l[0]+.2,l[1]-.2,l[1]+.2,0,8)});
// ---- traffic signals at junctions of major streets (Taiwan style: horizontal red-yellow-green on a mast arm) ----
const SIGJ=[],SIGH=[],SIGP=[];const CYC=34;
function sigState(j,g,t){const tt=((t+j.sig.off)%CYC+CYC)%CYC;if(g===0)return tt<13?'G':tt<16?'Y':'R';return tt<17?'R':tt<30?'G':tt<33?'Y':'R'}
const sigGroup=(j,ux,uz)=>Math.abs(Math.cos(Math.atan2(ux,uz)-j.sig.axis))>.7?0:1;
JN.forEach(j=>{if(j.n<3||!j.ways.some(r=>MAJOR.has(r.t))||inHand(j.p[0],j.p[1])||Math.hypot(j.p[0]-150,j.p[1])>1300)return;
 const wide=j.ways.reduce((a,b)=>b.w>a.w?b:a),wi=wide.p.findIndex(p=>jk(p)===jk(j.p)),q=wide.p[wi+1]||wide.p[wi-1];j.sig={off:rnd()*CYC,axis:Math.atan2(q[0]-j.p[0],q[1]-j.p[1])};SIGJ.push(j);
 const R=j.w/2+2.5;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));for(const k of[i-1,i+1]){const p=r.p[k];if(!p)continue;if(r.o&&k===i+1)continue;const L=Math.hypot(j.p[0]-p[0],j.p[1]-p[1]);if(L<R+5)continue;
  const ux=(j.p[0]-p[0])/L,uz=(j.p[1]-p[1])/L,nx=-uz,nz=ux,hw=r.w/2,g=sigGroup(j,ux,uz);
  const px=j.p[0]-ux*(R+3.6)+nx*(hw+1.1),pz=j.p[1]-uz*(R+3.6)+nz*(hw+1.1),La=Math.min(r.o?r.w*.55:hw*.85,7.5),hx=px-nx*La,hz=pz-nz*La;
  SIGH.push({j,g,pole:[px,pz],arm:[Math.atan2(-nx,-nz),La],head:[hx,hz,Math.atan2(-ux,-uz)],st:''});
  SIGP.push({j,g:1-g,pos:[px-nx*.2,pz-nz*.2],face:Math.atan2(-nx,-nz),st:''});col(px-.2,px+.2,pz-.2,pz+.2,0,7)}})});
{const poleG2=mergeG([bx(.3,.4,.3,0,.2,0,0x5d646b),vcol((()=>{const g=new THREE.CylinderGeometry(.1,.13,6.8,10);g.translate(0,3.4,0);return g})(),0x6d757c)],['position','normal','color']);
 const armG=bx(.12,.12,1,0,6.45,.5,0x6d757c),houseG=mergeG([bx(1.32,.44,.3,0,0,0,0x1c1e21),bx(1.4,.06,.3,0,.25,.05,0x1c1e21),...[-.42,0,.42].map(x=>bx(.3,.05,.2,x,.2,.22,0x111111))],['position','normal','color']);
 const lampG=new THREE.CircleGeometry(.13,16),pedG=mergeG([bx(.3,.62,.24,0,0,0,0x2a2d31)],['position','normal','color']),pedL=new THREE.PlaneGeometry(.2,.2);
 const vm=new THREE.MeshLambertMaterial({vertexColors:true}),pole=SIGH.map(h=>h.pole);
 inst(poleG2,vm,pole,(p,i,m)=>{M4.compose(V.set(p[0],0,p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)},true,{r1:600});
 const ARM=new THREE.InstancedMesh(armG,vm,Math.max(1,SIGH.length)),HOU=new THREE.InstancedMesh(houseG,vm,Math.max(1,SIGH.length));
 SIGH.forEach((h,i)=>{Q.setFromAxisAngle(UP,h.arm[0]);M4.compose(V.set(h.pole[0],0,h.pole[1]),Q,SC.set(1,1,h.arm[1]));ARM.setMatrixAt(i,M4);Q.setFromAxisAngle(UP,h.head[2]);M4.compose(V.set(h.head[0],6.2,h.head[1]),Q,SC.set(1,1,1));HOU.setMatrixAt(i,M4)});
 [ARM,HOU].forEach(m=>{m.castShadow=true;S.add(m)});
 window.SIGL=['R','Y','G'].map((c,ci)=>{const m=new THREE.InstancedMesh(lampG,new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(1,SIGH.length));const lx=[-.42,0,.42][ci];
  SIGH.forEach((h,i)=>{Q.setFromAxisAngle(UP,h.head[2]);const ox=Math.cos(h.head[2])*lx,oz=-Math.sin(h.head[2])*lx;M4.compose(V.set(h.head[0]+ox+Math.sin(h.head[2])*.16,6.2,h.head[1]+oz+Math.cos(h.head[2])*.16),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(0x222222))});S.add(m);return m});
 const PED=new THREE.InstancedMesh(pedG,vm,Math.max(1,SIGP.length));SIGP.forEach((p,i)=>{Q.setFromAxisAngle(UP,p.face);M4.compose(V.set(p.pos[0],2.7,p.pos[1]),Q,SC.set(1,1,1));PED.setMatrixAt(i,M4)});S.add(PED);
 window.PEDL=[0,1].map(k=>{const m=new THREE.InstancedMesh(pedL,new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(1,SIGP.length));SIGP.forEach((p,i)=>{Q.setFromAxisAngle(UP,p.face);M4.compose(V.set(p.pos[0]+Math.sin(p.face)*.13,2.85-k*.3,p.pos[1]+Math.cos(p.face)*.13),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(0x222222))});S.add(m);return m})}
const LAMPCOL={R:[C(0xff2a1a),C(0x3a2a10),C(0x10301a)],Y:[C(0x3a1210),C(0xffb21a),C(0x10301a)],G:[C(0x3a1210),C(0x3a2a10),C(0x22ff66)]};
function updateSignals(t){let ch=false;SIGH.forEach((h,i)=>{const s=sigState(h.j,h.g,t);if(s===h.st)return;h.st=s;ch=true;SIGL.forEach((m,k)=>m.setColorAt(i,LAMPCOL[s][k]))});
 if(ch)SIGL.forEach(m=>m.instanceColor.needsUpdate=true);let cp=false;SIGP.forEach((p,i)=>{const s=sigState(p.j,p.g,t)==='G'?'G':'R';if(s===p.st)return;p.st=s;cp=true;PEDL[0].setColorAt(i,s==='R'?C(0xff3322):C(0x331111));PEDL[1].setColorAt(i,s==='G'?C(0x33ff77):C(0x113311))});if(cp)PEDL.forEach(m=>m.instanceColor.needsUpdate=true)}
// stop points along each vehicle path
MOV.forEach(m=>{m.stops=[];m.cv=m.v;for(let k=1;k<m.path.length;k++){const j=JN.get(jk(m.path[k]));if(!j||!j.sig)continue;const a=m.path[k-1],b=m.path[k],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;m.stops.push({s:m.cum[k]-(j.w/2+2.5+4.2),j,g:sigGroup(j,(b[0]-a[0])/L,(b[1]-a[1])/L)})}});
