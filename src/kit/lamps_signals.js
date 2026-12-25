// ---- street lamps ----
const lampM=QN==='low'?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.35});
const lampSet=(l,i,m)=>{Q.setFromAxisAngle(UP,l[2]);M4.compose(V.set(l[0],0,l[1]),Q,SC.setScalar(l[3]||1));m.setMatrixAt(i,M4)};
// the small-street lamps drop out nearer than the tall ones on main roads
const LAMPB=LAMPS.filter(l=>!l[3]||l[3]===1),LAMPS2=LAMPS.filter(l=>l[3]&&l[3]!==1);
inst2(PROP.lamp,()=>LAMPG,lampM,LAMPB,lampSet,true,QN==='high'?700:350,true);inst2(PROP.lamp,()=>LAMPG,lampM,LAMPS2,lampSet,true,QN==='high'?260:170,true);
const lensM=new THREE.MeshBasicMaterial({color:0xffffff});inst(LAMPLENS,lensM,LAMPS,lampSet,false,{r1:QN==='high'?500:250});
LAMPS.forEach(l=>{if(Math.hypot(l[0],l[1])<2400)col(l[0]-.2,l[0]+.2,l[1]-.2,l[1]+.2,0,8)});
// ---- traffic signals at junctions of major streets (台灣樣式：橫式三色燈＋懸臂、行人小綠人＋倒數) ----
const SIGJ=[],SIGH=[],SIGP=[];const CYC=34;
// phase g (0/1) at time t: colour and seconds until it changes
function sigPhase(j,g,t){const tt=((t+j.sig.off)%CYC+CYC)%CYC;if(g===0)return tt<13?['G',13-tt]:tt<16?['Y',16-tt]:['R',CYC-tt];return tt<17?['R',17-tt]:tt<30?['G',30-tt]:tt<33?['Y',33-tt]:['R',CYC-tt+17]}
const sigState=(j,g,t)=>sigPhase(j,g,t)[0];
const sigGroup=(j,ux,uz)=>Math.abs(Math.cos(Math.atan2(ux,uz)-j.sig.axis))>.7?0:1;
// 東區、中區: signals stand where the map has them (SIGNALS in kit/areas.js); elsewhere at every junction of three or more ways with a main street
const realSig=(x,z,d,L=SIGNALS)=>L.some(p=>Math.hypot(p[0]-x,p[1]-z)<d);
// mapped beside a junction instead of on its node (五岔路口): they count for the main-street junction next to them
const sigBeside=SIGNALS.filter(p=>{for(const j of JN.values())if(j.n>=2&&Math.hypot(j.p[0]-p[0],j.p[1]-p[1])<3)return false;return true});
await LOAD.each([...JN.values()],j=>{const old=j.n>=3&&j.ways.some(r=>MAJOR.has(r.t))&&!inHand(j.p[0],j.p[1])&&inTraffic(j.p[0],j.p[1]),off=old?rnd()*CYC:kh(j.p[0],j.p[1])*CYC;// one rnd() per old junction whatever happens to it
 if(kitArea(j.p[0],j.p[1])?!(j.n>=2&&(realSig(j.p[0],j.p[1],3)||old&&realSig(j.p[0],j.p[1],35,sigBeside))):!old)return;
 const wide=j.ways.reduce((a,b)=>b.w>a.w?b:a),wi=wide.p.findIndex(p=>jk(p)===jk(j.p)),q=wide.p[wi+1]||wide.p[wi-1];const mate=SIGJ.find(k=>Math.hypot(k.p[0]-j.p[0],k.p[1]-j.p[1])<32);// the nodes of one divided-road junction change together
 j.sig=mate?mate.sig:{off,axis:Math.atan2(q[0]-j.p[0],q[1]-j.p[1])};SIGJ.push(j);
 const R=j.w/2+2.5;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));for(const k of[i-1,i+1]){let p=r.p[k];if(!p)continue;if(r.o&&k===i+1)continue;let L=Math.hypot(j.p[0]-p[0],j.p[1]-p[1]);
  // a short first piece: look further down the street, up to the next signalled node
  if(L<R+5&&kitArea(j.p[0],j.p[1]))for(let q=k;L<R+5;){const n=JN.get(jk(r.p[q]));if(n&&n!==j&&n.n>=2&&realSig(...n.p,3))break;q+=k-i;if(!r.p[q])break;p=r.p[q];L=Math.hypot(j.p[0]-p[0],j.p[1]-p[1])}
  if(L<R+5)continue;
  const ux=(j.p[0]-p[0])/L,uz=(j.p[1]-p[1])/L,nx=-uz,nz=ux,hw=r.w/2,g=sigGroup(j,ux,uz);
  // the pole must stand off every carriageway: slide it outward past a side road if needed, otherwise leave this approach without one
  let ex=0;const bx0=j.p[0]-ux*(R+3.6)+nx*(hw+1.1),bz0=j.p[1]-uz*(R+3.6)+nz*(hw+1.1);while(ex<=6&&(roadsAt(bx0+nx*ex,bz0+nz*ex,.3)||onGap(bx0+nx*ex,bz0+nz*ex,.3)))ex+=.5;if(ex>6)continue;
  const px=bx0+nx*ex,pz=bz0+nz*ex,La=Math.min(r.o?r.w*.55:hw*.85,7.5)+ex,hx=px-nx*La,hz=pz-nz*La;
  j.heads=(j.heads||0)+1;SIGH.push({j,g,r,pole:[px,pz],arm:[Math.atan2(-nx,-nz),La],head:[hx,hz,Math.atan2(-ux,-uz)],st:''});
  SIGP.push({j,g:1-g,pos:[px-nx*.32,pz-nz*.32],face:Math.atan2(-nx,-nz),st:'',d:-1});col(px-.2,px+.2,pz-.2,pz+.2,0,7)}})});
{const n=Math.max(1,SIGH.length),vm=lampM,HB=0x17191b,HY=0x2b2e30;
 const poleG2=mergeG([...poleBase(),...poleRun([[0,.16,0,.15],[0,6.9,0,.105]],POLEC,8),vcol(new THREE.SphereGeometry(.105,8,4,0,6.3,0,1.6).translate(0,6.9,0),POLEC),bx(.3,.44,.2,0,1.5,.2,0xa9adaa)],['position','normal','color']);
 // arm is 1 m long and stretched per junction; stays straight, slightly tapered, with the clamp at the pole
 const armG=mergeG([...poleRun([[0,6.35,0,.085],[0,6.62,1,.055]],POLEC,8),...poleRun([[0,5.75,0,.03],[0,6.42,.3,.03]],POLEC,5)],['position','normal','color']);
 // horizontal three-lens head: housing, back edge, hoods over each 30 cm lens
 const hood=x=>{const g=new THREE.CylinderGeometry(.165,.175,.26,12,1,true,-Math.PI*.62,Math.PI*1.24);g.rotateX(-Math.PI/2);g.rotateZ(Math.PI);g.translate(x,0,.26);return vcol(g,HB)};
 const houseG=mergeG([bx(1.24,.42,.2,0,0,0,HY),bx(1.3,.48,.03,0,0,-.1,HB),bx(1.26,.03,.24,0,.215,.02,HB),...[-.4,0,.4].map(hood),bx(.08,.3,.08,0,.32,-.04,POLEC)],['position','normal','color']);
 const pedG=mergeG([bx(.36,.7,.2,0,0,0,HY),bx(.4,.03,.36,0,.36,.06,HB),bx(.4,.03,.3,0,.0,.04,HB),bx(.03,.36,.3,-.19,.18,.05,HB),bx(.03,.36,.3,.19,.18,.05,HB),bx(.08,.06,.26,0,.12,-.2,POLEC),bx(.08,.06,.26,0,-.2,-.2,POLEC)],['position','normal','color']);
 const pole=SIGH.map(h=>h.pole);inst2(PROP.signalPole,()=>poleG2,vm,pole,(p,i,m)=>{M4.compose(V.set(p[0],0,p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)},true,600,true);
 const HYY=6.26,r1=QN==='high'?400:280;
 inst(armG,vm,SIGH.map(h=>[...h.pole,h.arm[0],h.arm[1]+.5]),(a,i,m)=>m.setMatrixAt(i,M4.compose(V.set(a[0],0,a[1]),Q.setFromAxisAngle(UP,a[2]),SC.set(1,1,a[3]))),true,{r1:r1*1.5});
 inst2(PROP.signal,()=>houseG,vm,SIGH.map(h=>h.head),(a,i,m)=>m.setMatrixAt(i,M4.compose(V.set(a[0],HYY,a[1]),Q.setFromAxisAngle(UP,a[2]),SC.set(1,1,1))),true,r1,true);
 inst2(PROP.pedSignal,()=>pedG,vm,SIGP.map(p=>[...p.pos,p.face]),(a,i,m)=>m.setMatrixAt(i,M4.compose(V.set(a[0],2.7,a[1]),Q.setFromAxisAngle(UP,a[2]),SC.set(1,1,1))),true,r1*.6,true);
 // LED faces: strip of 14 cells — 0..9 digits, 10 round lens, 11 red man, 12 green man, 13 off
 const tx=ctex(14*64,128,k=>{k.fillStyle='#000';k.fillRect(0,0,14*64,128);k.strokeStyle=k.fillStyle='#fff';k.lineCap='round';k.lineJoin='round';
  const SEG=[[14,18,50,18],[50,18,50,62],[50,66,50,110],[14,110,50,110],[14,66,14,110],[14,18,14,62],[14,64,50,64]],DG=['012345','12','01346','01236','1256','02356','023456','012','0123456','012356'];k.lineWidth=11;DG.forEach((d,i)=>{for(const s of d){const[a,b,c,e]=SEG[s];k.beginPath();k.moveTo(i*64+a,b);k.lineTo(i*64+c,e);k.stroke()}});
  const c=(x,f)=>{k.save();k.translate(x*64,0);f();k.restore()};c(10,()=>{k.save();k.scale(1,2);k.beginPath();k.arc(32,32,30,0,7);k.fill();k.restore()});
  c(11,()=>{k.beginPath();k.ellipse(32,22,8,12,0,0,7);k.fill();k.lineWidth=13;k.beginPath();k.moveTo(32,48);k.lineTo(32,70);k.stroke();k.lineWidth=7;for(const s of[-1,1]){k.beginPath();k.moveTo(32+s*8,46);k.lineTo(32+s*13,76);k.stroke();k.beginPath();k.moveTo(32+s*4,74);k.lineTo(32+s*5,114);k.stroke()}});
  c(12,()=>{k.beginPath();k.ellipse(36,20,8,12,0,0,7);k.fill();k.lineWidth=12;k.beginPath();k.moveTo(34,44);k.lineTo(31,68);k.stroke();k.lineWidth=7;for(const P of[[[34,42],[46,58],[54,54]],[[33,42],[20,54],[16,70]],[[31,70],[44,88],[48,114]],[[30,70],[24,92],[10,110]]]){k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.stroke()}});
  // LED dot raster
  k.globalCompositeOperation='multiply';k.fillStyle='#777';for(let x=0;x<14*64;x+=5)k.fillRect(x,0,1.6,128);for(let y=0;y<128;y+=10)k.fillRect(0,y,14*64,3)});
 // quad set whose picture is chosen per instance (attribute aCell); transparent where the picture is black
 const ledSet=(w,h,cnt,cell)=>{const g=new THREE.PlaneGeometry(w,h),a=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,cnt)).fill(cell),1);g.setAttribute('aCell',a);const mt=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false});
  mt.onBeforeCompile=sh=>{sh.vertexShader='attribute float aCell;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+aCell)/14.,uv.y);')};mt.customProgramCacheKey=()=>'led';
  const m=new THREE.InstancedMesh(g,mt,Math.max(1,cnt));m.count=cnt;m.frustumCulled=false;m.userData.cell=a;S.add(m);return m};
 const face=(m,i,x,y,z,ry,ox,oz)=>{Q.setFromAxisAngle(UP,ry);const c=Math.cos(ry),s=Math.sin(ry);M4.compose(V.set(x+c*ox+s*oz,y,z-s*ox+c*oz),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)};
 // unlit glass of the lenses, so a dark lamp still reads as a lens
 const dk=new THREE.InstancedMesh(new THREE.CircleGeometry(.15,14),QN==='low'?new THREE.MeshLambertMaterial({color:0xffffff}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:.25}),n*3);
 SIGH.forEach((h,i)=>[0x3a1512,0x3a2c10,0x10301c].forEach((c,k)=>{face(dk,i*3+k,h.head[0],HYY,h.head[1],h.head[2],[-.4,0,.4][k],.105);dk.setColorAt(i*3+k,C(c))}));S.add(dk);
 window.SIGL=['R','Y','G'].map((c,ci)=>{const m=ledSet(.3,.3,SIGH.length,10);SIGH.forEach((h,i)=>{face(m,i,h.head[0],HYY,h.head[1],h.head[2],[-.4,0,.4][ci],.115);m.setColorAt(i,C(0))});return m});
 // pedestrian head: upper cell = red man or two countdown digits, lower cell = walking green man
 const N2=SIGP.length,pk=[ledSet(.24,.27,N2,11),ledSet(.13,.25,N2,13),ledSet(.13,.25,N2,13),ledSet(.24,.27,N2,12)];
 SIGP.forEach((p,i)=>[[0,.18],[-.075,.18],[.075,.18],[0,-.17]].forEach(([x,y],k)=>{face(pk[k],i,p.pos[0],2.7+y,p.pos[1],p.face,x,.105);pk[k].setColorAt(i,C(0))}));window.PEDL=pk}
const LAMPCOL={R:[C(0xff2414),C(0),C(0)],Y:[C(0),C(0xffa60a),C(0)],G:[C(0),C(0),C(0x18f56a)]},LEDR=C(0xff2a18),LEDG=C(0x2cff7a),LED0=C(0);
let sigT=0;function updateSignals(t){lensM.color.set(TOD==='day'?0xc9ccc8:0xfff0cf);if(t-sigT<.1&&t>=sigT)return;sigT=t;
 let ch=false;SIGH.forEach((h,i)=>{const s=sigState(h.j,h.g,t);if(s===h.st)return;h.st=s;ch=true;SIGL.forEach((m,k)=>m.setColorAt(i,LAMPCOL[s][k]))});if(ch)SIGL.forEach(m=>m.instanceColor.needsUpdate=true);
 let cp=false;SIGP.forEach((p,i)=>{const[c,left]=sigPhase(p.j,p.g,t),go=c==='G',d=go?Math.min(99,Math.ceil(left)):0,run=go&&left<5&&Math.floor(t*4)%2;if(p.st===c+run&&p.d===d)return;p.st=c+run;p.d=d;cp=true;
  PEDL[0].setColorAt(i,go?LED0:LEDR);PEDL[1].setColorAt(i,d>9?LEDG:LED0);PEDL[2].setColorAt(i,go?LEDG:LED0);PEDL[1].userData.cell.setX(i,Math.floor(d/10));PEDL[2].userData.cell.setX(i,d%10);PEDL[3].setColorAt(i,go&&!run?LEDG:LED0)});
 if(cp)PEDL.forEach(m=>{m.instanceColor.needsUpdate=true;m.userData.cell.needsUpdate=true})}
// stop points along each vehicle path
MOV.forEach(m=>{m.stops=[];m.cv=m.v;for(let k=1;k<m.path.length;k++){const j=JN.get(jk(m.path[k]));if(!j||!j.sig)continue;const a=m.path[k-1],b=m.path[k],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;m.stops.push({s:m.cum[k]-(j.w/2+2.5+4.2),j,g:sigGroup(j,(b[0]-a[0])/L,(b[1]-a[1])/L)})}});
