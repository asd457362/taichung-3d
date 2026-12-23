// ---------- 第四信用合作社 (中山路72號, 1966) and 中山路76號 ----------
// 第四信用合作社 after photos of 2023–2025: blue-grey mosaic, six rows of folded concrete sunshades on both street sides, a plain corner with a red steel post,
// two-storey glazed base with bare concrete columns, the old name in raised letters read from right to left, terrazzo arcade.
// 中山路76號 only from written descriptions (arched window frames, mosaic tiles, 5 storeys): proportions, bays and colours are estimates.
// Shared by both: glazed shop fronts painted on one canvas, lit at dusk and night.
const CGL={pos:[],nor:[],uv:[],idx:[]},CBL=[];
{const glass=(f,t0,t1,o,y0,y1,row=0)=>{const g=CGL,n=g.pos.length/3;for(const[t,y]of[[t0,y0],[t1,y0],[t1,y1],[t0,y1]]){g.pos.push(...EP(f,t,o,y));g.nor.push(f.nx,0,f.nz);g.uv.push((t+f.L*row)/8,row*.5+.5*(y-y0)/(y1-y0))}const s=f.ux*f.nz-f.uz*f.nx>0?0:1;g.idx.push(...(s?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]))};
 const tri=(m,a,b,c,col,ctr)=>zq(m,a,b,c,c,[0,0,1,1],col,ctr),CONC=C(0x9a968e),CONL=C(0xb3aea4),DARK=C(0x24282b),STEEL=C(0x1d1f21);
 // arcade: floor, ceiling, columns, the glazed ground floor behind; the player walks in up to the glass
 const arcade=(m,e,f,D,cols,cw,top,colMat,colC,floorC)=>{const i0=m.p[0],i1=m.p[1],j0=EP(f,0,-D,0),j1=EP(f,f.L,-D,0);
  quadOut('side',[[i0[0],.1,i0[1]],[i1[0],.1,i1[1]],[j1[0],.1,j1[2]],[j0[0],.1,j0[2]]],[e.mx,-1,e.mz],[0,0,f.L/2,D/2],floorC);quadOut('plain',[[i0[0],top,i0[1]],[i1[0],top,i1[1]],[j1[0],top,j1[2]],[j0[0],top,j0[2]]],[e.mx,top+1,e.mz],[0,0,1,1],CONL);
  zface('zpaint',f,0,f.L,.02,0,.1,CONC);const of={cx:f.ax,cz:f.az,ax:f.ux,az:f.uz},s=-f.uz*f.nx+f.ux*f.nz>0?1:-1;
  for(const t of cols){const c=EP(f,t,-cw/2,0),b=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,o])=>EP(f,t+a*cw/2,-cw/2+o*cw/2,0));for(let i=0;i<4;i++){const p=b[i],q=b[(i+1)%4];zq(colMat,[p[0],.1,p[2]],[q[0],.1,q[2]],[q[0],top,q[2]],[p[0],top,p[2]],[0,0,cw/ZTS[colMat],top/ZTS[colMat]],colC,[c[0],top/2,c[2]])}ocol(of,t-cw/2,t+cw/2,s>0?-cw:0,s>0?0:cw,0,top)}
  for(let t=1.5;t<f.L-1;t+=2.7){const c=EP(f,t,-D*.55,0),h=.5;quad('lit',[c[0]-f.ux*h,top-.05,c[2]-f.uz*h],[c[0]+f.ux*h,top-.05,c[2]+f.uz*h],[c[0]+f.ux*h+f.nx*.1,top-.05,c[2]+f.uz*h+f.nz*.1],[c[0]-f.ux*h+f.nx*.1,top-.05,c[2]-f.uz*h+f.nz*.1],[0,0,1,1],C(0xffe2b0))}};
 const wins=(f,t0,t1,n,ys,h,mat)=>{for(const y of ys)for(let i=0;i<n;i++){const w=(t1-t0)/n,a=t0+w*i+w*.16,b=t0+w*(i+1)-w*.16;ebox('zpaint',f,a-.07,b+.07,0,.07,y-.07,y+h+.07,CONL,'',false);zface('zwin',f,a,b,.09,y,y+h,WHITE,0,[0,0,.25,.25])}};
 // ---- 第四信用合作社
 const m=CLM['第四信用合作社'];if(m){const p=m.p,F=edgeOut(p,0),B=edgeOut(p,3),f=EFr(F),e3=EFr(B),L=f.L,LB=e3.L;
  const g={ax:B.b[0],az:B.b[1],ux:-e3.ux,uz:-e3.uz,nx:B.nx,nz:B.nz,L:LB};// lane side measured from the corner, like the front
  const MOS=C(0x8d9cab),MOD=C(0x7c8b99),Y0=7,N=6,RH=2.1,H=m.H;
  // upper body, corner and back
  zface('zmos',f,0,L,0,Y0,H,MOS);zface('zmos',f,0,2.4,0,.1,Y0,MOS);zface('zmos',g,0,LB,0,Y0,H,MOS);zface('zmos',g,0,1.7,0,0,Y0,MOS);
  for(const i of[1,2]){const q=EFr(edgeOut(p,i));zface('zpaint',q,0,q.L,0,0,H,CONC);wins(q,.8,q.L-.8,i===1?3:5,[7.8,11,14.2,17.2],1.5)}
  // sunshades: every cell is flush at its top and folds out to a point at its foot, near the corner side; the underside shows from the street, some undersides painted red or blue
  const shade=(q,t0,n,w,red,blue)=>{for(let r=0;r<N;r++){const y0=Y0+.35+r*RH,y1=y0+RH-.1;for(let i=0;i<n;i++){const a=t0+w*i,b=a+w,k=a+w*.24,O=.82,A=EP(q,a,.06,y0),K=EP(q,k,O,y0),D=EP(q,b,.06,y0),A1=EP(q,a,.06,y1),D1=EP(q,b,.06,y1),c=EP(q,(a+b)/2,-.6,y0+1),s=.94+.1*zh(i,r,3),wc=MOD.clone().multiplyScalar(s);ZDET=false;
     tri('zmos',A,K,A1,wc.clone().multiplyScalar(.9),c);const u=w/1.2,v=RH/1.2;zq('zmos',K,D,D1,A1,[0,0,u,v],wc,c);
     const uc=red(r,i)?C(0xb0301f):blue(r,i)?C(0x2a3f9a):C(0x3a3d40);tri('zpaint',A,K,D,uc,[c[0],y1,c[2]]);
     // slim concrete lip along the folded foot, dark strip of window between the rows
     const lip=(P,Q)=>{zq('zpaint',[P[0],y0-.09,P[2]],[Q[0],y0-.09,Q[2]],Q,P,[0,0,.4,.05],CONL,c)};lip(A,K);lip(K,D);
     if(QN!=='low'&&blue(r,i))CBL.push([K,D,D1,A1])}
    zface('zpaint',q,t0,t0+n*w,.03,y0-.12,y0+.02,DARK)}};
  shade(f,2.4,9,(L-2.7)/9,(r,i)=>i<2&&(r===3||r===4),(r,i)=>r===0||(r===2&&i>2&&i<7));shade(g,2.1,4,1.45,(r,i)=>i<2&&(r>1&&r<5),()=>false);
  zface('zpaint',f,L-.3,L,.05,Y0,H,CONC);
  // rest of the lane side: ribbon windows; red steel post at the corner
  wins(g,8.2,LB-.3,1,[7.8,11,14.2,17.2],1.6);ebox('zpaint',g,1.74,1.96,0,.26,0,15.5,C(0x8f2f28),'',false);ebox('zpaint',g,1.68,2.02,.02,.32,15.5,15.7,C(0x8f2f28),'',false);
  for(const[t,y]of[[2.9,8.1],[2.9,10.2]])ebox('zpaint',g,t-.7,t+.7,.1,.95,y,y+1.05,CONC,'',false);
  // base: arcade on 中山路 with the glazed upper gallery flush above it; full-height glass on the lane
  const cols=[4.5,8.3,12.1,L-.35];arcade(m,F,f,m.D,cols,.6,3.35,'zpaint',CONC,C(0xb9b2a6));const inn={...f,ax:EP(f,0,-m.D,0)[0],az:EP(f,0,-m.D,0)[2]};
  zface('zpaint',inn,0,L,0,.1,.5,CONC);glass(inn,2.4,L-.3,.02,.5,3.35,0);zface('zmos',inn,0,2.4,.03,.1,3.35,MOS);
  zface('zpaint',f,2.4,L,-.03,3.35,4.15,CONC);glass(f,2.4,L-.3,-.02,4.15,6.75,1);for(const t of cols)ebox('zpaint',f,t-.3,t+.3,0,.03,3.35,6.75,CONC,'',false);
  ebox('zpaint',f,4.2,12.4,0,.3,3.05,3.95,CONC,'',false);ebox('zpaint',f,2.2,L,0,.75,6.75,7.05,CONL,'',false);ebox('zpaint',f,0,L,-.02,.05,H-.15,H+.05,CONL,'',false);
  zface('zpaint',g,1.7,LB,-.02,0,.45,CONC);zface('zpaint',g,1.7,LB,-.02,3.2,3.75,CONC);glass(g,2,8.1,.0,.45,3.2,0);glass(g,2,8.1,.0,3.75,6.7,1);for(const t of[2,5,8.1])ebox('zpaint',g,t-.2,t+.2,0,.12,0,6.75,CONC,'',false);ebox('zpaint',g,1.7,LB,0,.5,6.75,7.05,CONL,'',false);zface('zpaint',g,8.1,LB,.01,0,6.75,CONC);
  {const c=ctex(1024,104,k=>{k.clearRect(0,0,1024,104);k.font='600 74px "Noto Serif TC","PMingLiU","MingLiU",serif';k.textAlign='center';k.textBaseline='middle';k.shadowColor='rgba(255,255,255,.95)';k.shadowBlur=14;k.fillStyle='#e9e6de';[...'社作合用信四第市中臺'].forEach((s,i)=>{for(let j=0;j<2;j++)k.fillText(s,60+i*100,54)});k.shadowBlur=0;k.fillStyle='#4a4b4c';[...'社作合用信四第市中臺'].forEach((s,i)=>k.fillText(s,60+i*100,54))}),sg=new THREE.Mesh(new THREE.PlaneGeometry(7.6,.77),new THREE.MeshBasicMaterial({map:c,transparent:true,depthWrite:false}));const q=EP(f,8.3,.33,3.5);sg.position.set(...q);sg.rotation.y=F.ry;sg.userData.dynamic=true;sg.onBeforeRender=()=>sg.material.color.setScalar(TODS[TOD].win>.5?1:.8);S.add(sg)}
  // roof: parapet, stair head, dark steel pergola set back from the street
  fillPoly(p,H-.75,'plain',C(0x8f8c86));for(let i=0;i<4;i++){const q=EFr(edgeOut(p,i));ebox('zpaint',q,0,q.L,-.2,-.001,H-.75,H,CONL,'b',false)}
  for(let t=3;t<L;t+=2.6){for(const o of[-1,-5])ebox('zpaint',f,t-.05,t+.05,o-.05,o+.05,H-.75,H+2.2,STEEL);ebox('zpaint',f,t-.05,t+.05,-5.6,-.4,H+2.2,H+2.32,STEEL)}for(const o of[-.9,-2.2,-3.6,-5])ebox('zpaint',f,2.8,L-.4,o-.05,o+.05,H+2.32,H+2.42,STEEL);
  b4rec(m,f)}
 // ---- 中山路76號
 const n=CLM['中山路76號'];if(n){const p=n.p,F=edgeOut(p,0),f=EFr(F),s=EFr(edgeOut(p,1)),H=n.H,MO=C(0xd9c7a6),TR=C(0xefe6d4),Y=3.7,FH=3.3;
  for(const[q,y]of[[f,Y],[s,0]])zface('zmos',q,0,q.L,0,y,H,MO);for(const i of[2,3]){const q=EFr(edgeOut(p,i));zface('zpaint',q,0,q.L,0,0,H,CONL);if(i===2)wins(q,.8,q.L-.8,2,[4.6,7.9,11.2,14.5],1.4)}
  // arched window: dark glass, a raised frame round it with a reveal, a sill
  const arch=(q,c,w,y0,h)=>{const r=w/2,ys=y0+h-r,K=QN==='low'?6:12,R=.17,O=.17,ct=EP(q,c,-1,y0+h/2),P=[[c-r,y0],[c-r,ys]],E=[[c-r-R,y0],[c-r-R,ys]];for(let i=1;i<=K;i++){const a=Math.PI*(1-i/K);P.push([c+r*Math.cos(a),ys+r*Math.sin(a)]);E.push([c+(r+R)*Math.cos(a),ys+(r+R)*Math.sin(a)])}P.push([c+r,y0]);E.push([c+r+R,y0]);const at=(v,o)=>EP(q,v[0],o,v[1]);ZDET=false;
    zface('zwin',q,c-r,c+r,.05,y0,ys,WHITE,0,[0,0,.25,.25]);for(let i=1;i<P.length-2;i++)tri('zpaint',at(P[i],.045),at(P[i+1],.045),EP(q,c,.045,ys),C(0x39434a),ct);
    for(let i=0;i<P.length-1;i++){zq('zpaint',at(P[i],O),at(P[i+1],O),at(E[i+1],O),at(E[i],O),[0,0,.1,.1],TR,ct);zq('zpaint',at(P[i],0),at(P[i+1],0),at(P[i+1],O),at(P[i],O),[0,0,.1,.1],TR,EP(q,...(i<1?[c-r-1,0,y0+1]:i>P.length-3?[c+r+1,0,y0+1]:[(P[i][0]-c)*2+c,0,(P[i][1]-ys)*2+ys])));zq('zpaint',at(E[i],0),at(E[i+1],0),at(E[i+1],O),at(E[i],O),[0,0,.1,.1],TR,EP(q,c,.05,ys))}
    ebox('zpaint',q,c-.03,c+.03,.05,.1,y0,ys+r,C(0x4a5257),'',false);ebox('zpaint',q,c-r-.25,c+r+.25,0,.26,y0-.14,y0,TR,'',false)};
  for(let k=0;k<4;k++){const y=Y+.75+k*FH;for(let i=0;i<3;i++)arch(f,f.L*(i+.5)/3,1.55,y,2.1);for(let i=0;i<4;i++)arch(s,s.L*(i+.5)/4,1.5,y,2.1);for(const q of[f,s])ebox('zmos',q,0,q.L,0,.09,Y+k*FH-.1,Y+k*FH+.12,C(0xb98f62),'',false)}
  arcade(n,F,f,n.D,[.35,f.L-.35],.62,3.5,'zmos',MO,C(0xb7a48d));const inn={...f,ax:EP(f,0,-n.D,0)[0],az:EP(f,0,-n.D,0)[2]};glass(inn,.4,f.L-.3,.02,.35,3.5,0);zface('zmos',inn,0,f.L,0,.1,.35,MO);ebox('zmos',f,0,f.L,-.3,.02,3.05,Y,MO,'',false);glass(s,3.4,8.6,.03,.5,3,0);
  fillPoly(p,H-.8,'plain',C(0x99958d));for(let i=0;i<4;i++){const q=EFr(edgeOut(p,i));ebox('zpaint',q,0,q.L,-.2,.12,H-.12,H+.03,TR,'',false);ebox('zmos',q,0,q.L,-.2,-.001,H-.8,H-.12,MO,'b',false)}
  b4rec(n,f)}
 function b4rec(m,f){const r=BLD.find(r=>r.poly===m.p);if(!r)return;const s=EP(f,0,-m.D,0),t=EP(f,f.L,-m.D,0);r.poly=[[s[0],s[2]],[t[0],t[2]],m.p[2],m.p[3]]}
 // glass: black steel grid, warm rooms with hanging bulbs behind it
 if(CGL.idx.length){const paint=(k,lit)=>{for(let r=0;r<2;r++){const y=r?0:256,g=k.createLinearGradient(0,y,0,y+256);g.addColorStop(0,lit?'#7a5a38':'#3a3f42');g.addColorStop(1,lit?'#3a2815':'#23272a');k.fillStyle=g;k.fillRect(0,y,512,256);
    for(let i=0;i<9;i++){k.fillStyle=lit?['#8a5f34','#5f4021','#a87944'][i%3]:['#4a4a45','#33383a','#565148'][i%3];const h=50+zh(i,r,4)*70;k.fillRect(i*58+6,y+256-h,44,h)}
    for(let i=0;i<46;i++){const x=zh(i,r,1)*512,b=y+20+zh(i,r,2)*130;k.strokeStyle=lit?'rgba(255,214,150,.25)':'rgba(190,190,180,.16)';k.beginPath();k.moveTo(x,y);k.lineTo(x,b);k.stroke();const q=k.createRadialGradient(x,b,0,x,b,lit?11:5);q.addColorStop(0,lit?'#fff3d2':'#ffe9bd');q.addColorStop(1,'rgba(255,200,120,0)');k.fillStyle=q;k.fillRect(x-12,b-12,24,24)}
    if(!lit){k.fillStyle='rgba(150,175,190,.13)';for(let i=0;i<4;i++){k.beginPath();k.moveTo(i*140,y);k.lineTo(i*140+60,y);k.lineTo(i*140-20,y+256);k.lineTo(i*140-80,y+256);k.fill()}}
    k.fillStyle='#17181a';for(let i=0;i<=8;i++)k.fillRect(i*64-(i%2?2:4),y,i%2?4:8,256);for(const h of r?[0,122,248]:[0,60,150,248])k.fillRect(0,y+h,512,h&&h<248?4:8)}},T0=ctex(512,512,k=>paint(k,false)),T1=ctex(512,512,k=>paint(k,true));T0.wrapS=T1.wrapS=THREE.RepeatWrapping;T0.anisotropy=ANISO;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(CGL.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(CGL.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(CGL.uv,2));g.setIndex(CGL.idx);const q=new THREE.Mesh(g,new THREE.MeshPhongMaterial({map:T0,shininess:70,specular:0x33383c,emissive:0,side:THREE.DoubleSide}));q.receiveShadow=true;q.userData.dynamic=true;let tod;q.onBeforeRender=()=>{if(tod===TOD)return;tod=TOD;const w=TODS[TOD].win,M=q.material;/* swapped by core/pbr_upgrade.js */M.emissiveMap=w>0?T1:null;M.emissive.setScalar(w>0?Math.min(1,.35+w):0);M.needsUpdate=true};S.add(q)}
 // the blue light on part of the sunshades at night
 if(CBL.length){const v=[];for(const[a,b,c,d]of CBL)v.push(...a,...b,...c,...a,...c,...d);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1b34ff,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));q.userData.dynamic=true;q.onBeforeRender=()=>q.material.opacity=TODS[TOD].win>.5?.62:0;S.add(q)}
}
