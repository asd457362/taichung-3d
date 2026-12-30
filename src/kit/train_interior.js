// ---------- kit：區間車內裝（臺鐵 EMU800） ----------
// 依 EMU800 的配置：中間車廂門邊是靠窗長椅、兩門之間是背對背的橫向座椅；頭尾車全部是長椅，有自行車位和博愛座。
// 一般座椅深藍、博愛座紫色；吊環白色，博愛座上方黃色，車門區的吊環排成一圈；車門邊地板是黃色的月台間隙警語。
// 尺寸和外殼共用 VEH.TR。燈光是畫在頂點顏色裡的（車廂日光燈一直亮著），不吃場景的太陽和陰影，所以很省。
// 座標和外殼相同：+x 往車頭，+z 是右側，y = 0 是軌面。
const TRIN=(()=>{const TR=VEH.TR,F=TR.F,CEIL=2.92,WX=1.33,HL=9.88,GW=.42,GH=2.75;
 const AT=1024,sc=QN==='low'?.5:1,[cv,K]=cvNew(AT*sc,AT*sc);K.scale(sc,sc);let sx=0,sy=0,sh=0;
 const cell=(w,h,ppm,draw)=>{const pw=Math.ceil(w*ppm),ph=Math.ceil(h*ppm);if(sx+pw+4>AT){sx=0;sy+=sh;sh=0}const x=sx+2,y=sy+2;sx+=pw+4;sh=Math.max(sh,ph+4);if(sy+sh>AT)console.warn('train interior atlas full',sy+sh);
  K.save();K.beginPath();K.rect(x-1,y-1,pw+2,ph+2);K.clip();K.translate(x,y);K.scale(ppm,ppm);draw(K,w,h);K.restore();return[(x+.5)/AT,1-(y+ph-.5)/AT,(x+pw-.5)/AT,1-(y+.5)/AT]};
 const R=(k,x,y,w,h,c,r=0)=>{k.fillStyle=c;k.beginPath();k.roundRect(x,y,w,h,r);k.fill()};
 const T=(k,s,x,y,h,c,al='center',b=1)=>{k.save();k.translate(x,y);k.scale(.01,.01);k.fillStyle=c;k.font=`${b?'bold ':''}${h*100}px "Noto Sans TC","Microsoft JhengHei",Arial,sans-serif`;k.textAlign=al;k.textBaseline='middle';k.fillText(s,0,0);k.restore()};
 let q=5;const rr=()=>(q=q*16807%2147483647)/2147483647;
 const U={w:cell(.05,.05,200,(k,w,h)=>R(k,-1,-1,3,3,'#fff')),
  floor:cell(1.4,1.4,110,(k,w,h)=>{R(k,0,0,w,h,'#a4bfcd');for(let i=0;i<700;i++)R(k,rr()*w,rr()*h,.01,.01,['#b3ccd8','#93b0bf','#c0d5de'][i%3])}),
  gap:cell(1.3,.5,150,(k,w,h)=>{R(k,0,0,w,h,'#dda945');for(let x=0;x<w;x+=.1)R(k,x,0,.012,h,'rgba(0,0,0,.08)');T(k,'注意月台間隙',w/2,h*.4,.15,'#c0231b');T(k,'Mind the gap',w/2,h*.74,.085,'#c0231b')}),
  // blue corduroy, in the middle a panel with purple and pale bars
  fab:cell(.46,.46,200,(k,w,h)=>{R(k,0,0,w,h,'#fff');for(let x=0;x<w;x+=.02)R(k,x,0,.007,h,'rgba(0,0,30,.22)');R(k,.07,0,w-.14,h,'#c9c4f2');for(let i=0;i<150;i++){const v=rr()>.5,x=.075+rr()*(w-.2),y=rr()*h;R(k,x,y,v?.012:.05,v?.05:.012,['#7d63d8','#5a4fc0','#f2ecff','#4a3f9e'][i%4])}}),
  door:cell(.68,1.98,130,(k,w,h)=>{R(k,0,0,w,h,'#a3a7aa');for(let i=0;i<200;i++)R(k,0,rr()*h,w,.004,i%2?'rgba(255,255,255,.12)':'rgba(40,46,52,.08)');R(k,.08,.23,.52,1.01,'#33383c',.12);R(k,.0,0,.022,h,'#26282a');R(k,.022,1.27,w,.13,'#e8c62a');for(const x of[.14,.36,.58]){k.fillStyle='#f4f4f0';k.beginPath();k.arc(x,1.335,.042,0,7);k.fill();k.strokeStyle='#c4231c';k.lineWidth=.012;k.beginPath();k.arc(x,1.335,.037,0,7);k.stroke();R(k,x-.01,1.315,.02,.04,'#222',.004)}for(const x of[.25,.47])for(let i=0;i<3;i++)R(k,x-.045,1.305+i*.022,.09,.009,'#3a3320');R(k,0,h-.05,w,.05,'#8a8f92')}),
  ad1:cell(.72,.5,130,(k,w,h)=>{const g=k.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2b7fb8');g.addColorStop(1,'#9ed7d6');R(k,0,0,w,h,'#eee');R(k,.02,.02,w-.04,h-.04,g);k.fillStyle='#2d6b4a';k.beginPath();k.moveTo(.02,.4);k.quadraticCurveTo(.2,.18,.36,.36);k.quadraticCurveTo(.52,.2,.7,.38);k.lineTo(.7,.48);k.lineTo(.02,.48);k.fill();T(k,'搭火車遊台中',w/2,.13,.085,'#fff');T(k,'Taichung by Rail',w/2,.21,.04,'#fff')}),
  ad2:cell(.72,.5,130,(k,w,h)=>{R(k,0,0,w,h,'#eee');R(k,.02,.02,w-.04,h-.04,'#f5efe0');R(k,.02,.02,w-.04,.12,'#b3392d');T(k,'鐵路便當',w/2,.08,.08,'#fff');R(k,.12,.19,.48,.24,'#3a2417',.03);R(k,.14,.21,.24,.2,'#f8f4ea',.02);R(k,.16,.23,.2,.1,'#9b5a2a',.03);R(k,.4,.21,.18,.09,'#4f8a3c',.02);R(k,.4,.32,.18,.09,'#e2a93a',.02)}),
  ad3:cell(.72,.5,130,(k,w,h)=>{R(k,0,0,w,h,'#eee');R(k,.02,.02,w-.04,h-.04,'#fff');T(k,'請禮讓座位給需要的旅客',w/2,.1,.05,'#5b3d8a');['#5b3d8a','#8a5ab8','#5b3d8a','#8a5ab8'].forEach((c,i)=>{const x=.15+i*.14;k.fillStyle=c;k.beginPath();k.arc(x,.22,.03,0,7);k.fill();R(k,x-.035,.26,.07,.14,c,.03)});T(k,'Priority Seats',w/2,.45,.04,'#5b3d8a')}),
  map:cell(1.5,.26,150,(k,w,h)=>{R(k,0,0,w,h,'#f7f8f8');T(k,'臺中地區 區間車路線圖',.04,.035,.036,'#1d4f9c','left');R(k,.05,.125,w-.1,.014,'#1d4f9c');['豐原','栗林','潭子','頭家厝','松竹','太原','精武','臺中','五權','大慶','烏日','新烏日','成功','彰化'].forEach((n,i)=>{const x=.07+i*(w-.14)/13,hot=n==='臺中'||n==='精武';k.fillStyle=hot?'#c4231c':'#fff';k.strokeStyle='#1d4f9c';k.lineWidth=.007;k.beginPath();k.arc(x,.132,hot?.018:.013,0,7);k.fill();k.stroke();T(k,n,x,.185,.032,hot?'#c4231c':'#222')})}),
  ac:cell(1.2,.3,90,(k,w,h)=>{R(k,0,0,w,h,'#d7dadb');for(let x=.03;x<w;x+=.035)R(k,x,.04,.014,h-.08,'#8b9194')}),
  lcd:cell(.62,.36,170,(k,w,h)=>{R(k,0,0,w,h,'#111');R(k,.02,.02,w-.04,h-.04,'#0f3f7a');T(k,'區間車 Local',w/2,.08,.055,'#fff');R(k,.04,.13,w-.08,.13,'#fff',.01);T(k,'車廂內請勿飲食',w/2,.195,.055,'#0f3f7a');T(k,'本車廂無廁所',w/2,.305,.04,'#ffe07a')}),
  end:cell(.84,2,90,(k,w,h)=>{R(k,0,0,w,h,'#c9cdd0');R(k,.14,.3,.56,.95,'#22303a',.06);R(k,.17,.33,.24,.89,'rgba(200,225,235,.22)',.04);R(k,.74,1,.04,.24,'#6f757a',.01);T(k,'司機員室',w/2,1.5,.09,'#1d4f9c');T(k,'旅客請勿進入',w/2,1.61,.06,'#c4231c')}),
  sos:cell(.24,.34,150,(k,w,h)=>{R(k,0,0,w,h,'#f2f2ef',.02);R(k,.02,.02,w-.04,.08,'#c4231c');T(k,'SOS',w/2,.06,.06,'#fff');R(k,.05,.13,.14,.09,'#333',.01);k.fillStyle='#c4231c';k.beginPath();k.arc(w/2,.28,.035,0,7);k.fill()}),
  bike:cell(.6,.6,90,(k,w,h)=>{R(k,0,0,w,h,'#1d6fb0',.03);k.strokeStyle='#fff';k.lineWidth=.025;for(const x of[.17,.43]){k.beginPath();k.arc(x,.36,.1,0,7);k.stroke()}k.beginPath();k.moveTo(.17,.36);k.lineTo(.25,.2);k.lineTo(.4,.2);k.lineTo(.43,.36);k.moveTo(.25,.2);k.lineTo(.31,.36);k.lineTo(.4,.2);k.stroke();T(k,'自行車停放區',w/2,.53,.06,'#fff')}),
  rack:cell(1,.12,90,(k,w,h)=>{R(k,0,0,w,h,'#b7bcbf');for(let i=0;i<60;i++)R(k,0,rr()*h,w,.002,rr()>.5?'#d2d6d8':'#9aa0a4')}),
  fire:cell(.2,.55,90,(k,w,h)=>{R(k,0,0,w,h,'#e8e9e7');R(k,.05,.14,.1,.36,'#c4231c',.03);R(k,.075,.08,.05,.07,'#222')})};
 const tex=cvTex(cv);cv.letters=false;/* a whole vehicle, not a sign */tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,ANISO);
 // ---- collector: position, vertex colour with the lamp light baked in, uv. a b c d counter-clockwise as seen
 // W0: uv of plain white, F: height of the floor (kit/metro_train.js has an atlas of its own)
 const collector=(W0,F)=>class{constructor(){this.p=[];this.c=[];this.u=[]}
  quad(a,b,c,d,col,uv=W0,lit=0){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],l=Math.hypot(...n)||1,C1=new THREE.Color(col),
    sh=y=>lit||(.72+.2*n[1]/l+.05*Math.abs(n[0]/l))*(.74+.26*Math.min(1,Math.max(0,(y-F)/1.1)));
   for(const[q,i,j]of[[a,0,1],[b,2,1],[c,2,3],[a,0,1],[c,2,3],[d,0,3]]){const s=sh(q[1]);this.p.push(...q);this.c.push(C1.r*s,C1.g*s,C1.b*s);this.u.push(uv[i],uv[j])}return this}
  box(x0,x1,y0,y1,z0,z1,col,lit=0){const q=(a,b,c,d)=>this.quad(a,b,c,d,col,W0,lit);q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]);q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);return this}
  geo(g,col,lit=0){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,C1=new THREE.Color(col);for(let i=0;i<P.count;i++){const y=P.getY(i),s=lit||(.76+.24*N.getY(i))*(.8+.2*Math.min(1,Math.max(0,y-F)));this.p.push(P.getX(i),y,P.getZ(i));this.c.push(C1.r*s,C1.g*s,C1.b*s);this.u.push(W0[0],W0[1])}return this}
  rod(a,b,r,col,n=6){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new THREE.CylinderGeometry(r,r,L,n,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return this.geo(g,col)}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));return g}};
 const G=collector(U.w,F);
 const CREAM=0xeceef0,STEEL=0xc3c8cb,NAVY=0x47609a,PURP=0x85528f,lowQ=QN==='low';
 // flat picture on a side wall (s = ±1), readable from inside. Seen from inside the right wall (+z) runs −x to the right
 const wallPic=(g,s,x,y,w,h,uv,z=WX-.012,col=0xffffff,lit=0)=>{const e=s*w/2;g.quad([x+e,y-h/2,s*z],[x-e,y-h/2,s*z],[x-e,y+h/2,s*z],[x+e,y+h/2,s*z],col,uv,lit)};
 // seat for one: profile (depth from the back, height above floor) drawn across `w`. at(d,h,a) → car coordinates; a runs across the seat. mir: at() mirrors
 const PROF=[[.44,.36],[.47,.42],[.45,.46],[.3,.45],[.13,.435],[.1,.48],[.075,.7],[.045,.93],[.02,.96],[0,.94]];
 function seat(g,at,w,col,mir){const a0=-w/2+.008,a1=w/2-.008,P=lowQ?PROF.filter((_,i)=>i!==1&&i!==7):PROF;const q=(a,b,c,d,co,uv)=>mir?g.quad(b,a,d,c,co,uv&&[uv[2],uv[1],uv[0],uv[3]]):g.quad(a,b,c,d,co,uv);
  for(let i=1;i<P.length;i++){const[p,h]=P[i-1],[e,k]=P[i];q(at(p,h,a0),at(p,h,a1),at(e,k,a1),at(e,k,a0),col,U.fab)}
  for(const[a,f]of[[a0,1],[a1,0]]){for(let i=1;i<P.length;i++){const[p,h]=P[i-1],[e,k]=P[i],v=[at(p,h,a),at(e,k,a),at(0,k,a),at(0,h,a)];f?q(v[0],v[1],v[2],v[3],col):q(v[1],v[0],v[3],v[2],col)}}
  q(at(.44,.36,a1),at(.44,.36,a0),at(0,.36,a0),at(0,.36,a1),0x4a4f54)}
 const SEATS={cab:[],mid:[]};// places to sit, for kit/sitting.js: [a, o, facing (0 = forward, + = left), first glance: straight at the opposite window, or toward the near one]
 const along=(s,x)=>[(d,h,a)=>[x+a,F+h,s*(WX-.02-d)],s>0],// back to the window
  across=(dir,x,z)=>[(d,h,a)=>[x+dir*d,F+h,z+a],dir>0];// looking toward dir·x
 function ring(g,x,z,y,col,ry=0){if(lowQ){g.box(x-.008,x+.008,y-.02,y+.2,z-.015,z+.015,0xe4e5e3);const t=new THREE.TorusGeometry(.055,.009,3,3);t.rotateZ(Math.PI/2);t.rotateY(ry);t.translate(x,y-.065,z);g.geo(t,col);return}
  g.box(x-.006,x+.006,y,y+.2,z-.016,z+.016,0xe4e5e3);g.box(x-.013,x+.013,y-.02,y+.05,z-.024,z+.024,col);const t=new THREE.TorusGeometry(.068,.011,5,3);/* a triangle */t.rotateZ(Math.PI/2);t.rotateY(ry);t.translate(x,y-.08,z);g.geo(t,col)}
 function car(cab){const g=new G(),D=TR.doors(cab),W=TR.wins(cab),X0=-HL,X1=cab?TR.CZ-.25:HL,[wa,wb]=TR.WY,DW=TR.DW,DT=TR.DT;
  // floor: grey, yellow with the gap warning at the doors
  {const cut=[X0,...D.flatMap(d=>[d-DW,d+DW]),X1];for(let i=1;i<cut.length;i++){const a=cut[i-1],b=cut[i],dz=i%2===0,n=Math.max(1,Math.round((b-a)/1.4));for(let j=0;j<n;j++){const p=a+(b-a)*j/n,e=a+(b-a)*(j+1)/n;for(const[z0,z1]of dz?[[-.83,.83]]:[[-WX,0],[0,WX]])g.quad([p,F,z1],[e,F,z1],[e,F,z0],[p,F,z0],0xffffff,U.floor)}
    if(dz)for(const s of[-1,1]){g.quad([s>0?b:a,F+.002,s*.83],[s>0?a:b,F+.002,s*.83],[s>0?a:b,F+.002,s*WX],[s>0?b:a,F+.002,s*WX],0xffffff,U.gap);g.quad([a,F+.001,s>0?1.44:-WX],[b,F+.001,s>0?1.44:-WX],[b,F+.001,s>0?WX:-1.44],[a,F+.001,s>0?WX:-1.44],0x9aa0a4)}}}
  g.quad([X0,F-.012,1.44],[X1,F-.012,1.44],[X1,F-.012,-1.44],[X0,F-.012,-1.44],0x7f8488);
  // side walls: panels round the windows and doors, window and door reveals
  const cols=[...new Set([X0,X1,...W.flatMap(w=>w.slice(0,2)),...D.flatMap(d=>[d-DW,d+DW])])].sort((a,b)=>a-b);
  for(const s of[-1,1]){const pan=(a,b,y0,y1,c=CREAM)=>{if(b-a<.005)return;const e=s>0?[b,a]:[a,b];g.quad([e[0],y0,s*WX],[e[1],y0,s*WX],[e[1],y1,s*WX],[e[0],y1,s*WX],c);if(b-a>.3)g.quad([e[1],y0,s*1.4],[e[0],y0,s*1.4],[e[0],y1,s*1.4],[e[1],y1,s*1.4],0x15181a)};// dark lining behind the shell
   for(let i=1;i<cols.length;i++){const a=cols[i-1],b=cols[i],m=(a+b)/2;if(D.some(d=>Math.abs(m-d)<DW)){pan(a,b,DT,2.62);continue}const w=W.some(v=>m>v[0]&&m<v[1]);pan(a,b,F,F+.12,0x7d848a);if(w){pan(a,b,F+.12,wa);pan(a,b,wb,2.62)}else{pan(a,b,F+.12,wa);pan(a,b,wa,wb);pan(a,b,wb,2.62)}}
   const O=1.42;const rim=(a,b,y0,y1,c,bot=true)=>{const z0=Math.min(s*WX,s*O),z1=Math.max(s*WX,s*O),q=(...v)=>g.quad(...v,c);q([a,y0,z1],[a,y0,z0],[a,y1,z0],[a,y1,z1]);q([b,y0,z0],[b,y0,z1],[b,y1,z1],[b,y1,z0]);q([a,y1,z0],[b,y1,z0],[b,y1,z1],[a,y1,z1]);if(bot)q([a,y0,z1],[b,y0,z1],[b,y0,z0],[a,y0,z0])};
   for(const[a,b]of W){rim(a,b,wa,wb,0xcfd2d2);for(const[y0,y1]of[[wa-.035,wa],[wb,wb+.035]])g.box(a-.035,b+.035,y0,y1,s>0?WX-.018:-WX,s>0?WX:-WX+.018,0xb4b9bc);
    // roller blind, pulled down a little, not the same everywhere
    const h=.04+.2*((Math.abs(a*7.3)+s*1.7)%1+1)%1*.8;wallPic(g,s,(a+b)/2,wb-h/2,b-a,h,U.w,WX+.03,0xc9c3ad);g.box(a,b,wb-h-.02,wb-h,s>0?WX+.02:-WX-.035,s>0?WX+.035:-WX-.02,0x8f9598)}
   for(const d of D)rim(d-DW,d+DW,F,DT,0xaeb4b8,false);
   // cove with adverts up to the ceiling, luggage rack above the windows
   for(let x=X0;x<X1-.01;x+=(X1-X0)/8){const b=Math.min(X1,x+(X1-X0)/8),e=s>0?[b,x]:[x,b];g.quad([e[0],2.62,s*WX],[e[1],2.62,s*WX],[e[1],2.84,s*1.2],[e[0],2.84,s*1.2],CREAM,U.w,.9);g.quad([e[0],2.84,s*1.2],[e[1],2.84,s*1.2],[e[1],CEIL,s*.98],[e[0],CEIL,s*.98],CREAM,U.w,.95)}
   const spans=[];{let p=X0+.1;for(const d of D){spans.push([p,d-DW-.1]);p=d+DW+.1}spans.push([p,X1-.1])}
   spans.forEach(([a,b],si)=>{if(b-a<.6)return;const z=v=>s*(WX-v),zz=(u,v)=>[Math.min(z(u),z(v)),Math.max(z(u),z(v))];g.box(a,b,2.585,2.6,...zz(.02,.34),0xc3c8cb);g.box(a,b,2.575,2.625,...zz(.33,.36),0x3d5690);g.quad([a,2.583,zz(.02,.34)[0]],[b,2.583,zz(.02,.34)[0]],[b,2.583,zz(.02,.34)[1]],[a,2.583,zz(.02,.34)[1]],0xffffff,U.rack);for(let x=a+.02;x<=b;x+=Math.max(.8,(b-a-.04)/3))g.box(x-.012,x+.012,2.5,2.6,...zz(0,.3),0x3d5690);
    const e=s>0?[b,a]:[a,b];for(let x=a+.5,n=si;x<b-.35;x+=1.55,n++){const c=[U.ad1,U.ad2,U.ad3][(n+(s>0?1:0))%3];const y=2.73;g.quad([x+s*.26,2.635,s*(WX-.02)],[x-s*.26,2.635,s*(WX-.02)],[x-s*.26,2.835,s*1.19],[x+s*.26,2.835,s*1.19],0xffffff,c,.95)}});
   // over each door: route map and the display (its text is a separate mesh, see trains.js), emergency intercom beside it
   for(const d of D){const e=s;g.quad([d+e*.62,2.625,s*(WX-.012)],[d-e*.62,2.625,s*(WX-.012)],[d-e*.62,2.72,s*1.262],[d+e*.62,2.72,s*1.262],0xffffff,U.map,.95);
    g.box(d-.36,d+.36,2.735,2.86,s>0?1.1:-1.2,s>0?1.2:-1.1,0x2a2d30);if(d+DW+.3<X1)wallPic(g,s,d+DW+.17,1.75,.17,.24,U.sos)}
   // low screens and curved grab rails either side of the doors
   for(const d of D)for(const e of[-1,1]){const x=d+e*(DW+.07);if(x<X0+.4||x>X1-.4)continue;const z0=s*(WX-.02),z1=s*(WX-.56);{const P=[[F,.5],[F+1.05,.56],[F+1.45,.5],[F+1.7,.34],[F+1.8,.04]];for(let i=1;i<P.length;i++)g.rod([x,P[i-1][0],s*(WX-P[i-1][1])],[x,P[i][0],s*(WX-P[i][1])],.018,STEEL)}g.box(x-.012,x+.012,F+.34,F+.94,Math.min(z0,z1),Math.max(z0,z1),0xc9d3d8);g.rod([x,F+1.02,z0],[x,F+1.02,z1],.014,STEEL)}
   // seats
   const SL=SEATS[cab?'cab':'mid'],L=(x,n,pr,arm=true)=>{for(let i=0;i<n;i++){const[at,m]=along(s,x+(i-(n-1)/2)*.47);SL.push([x+(i-(n-1)/2)*.47,s*(WX-.2),s*Math.PI/2,0]);seat(g,at,.47,pr?PURP:NAVY,m)}const w=n*.235;g.box(x-w,x+w,F+.1,F+.36,Math.min(s*(WX-.02),s*(WX-.2)),Math.max(s*(WX-.02),s*(WX-.2)),0x6a7177);if(pr)for(let i=0;i<=n;i+=2){const p=x-w+i*.47,z=s*(WX-.4);g.rod([p,F+.42,z],[p,F+.66,z],.012,STEEL);g.rod([p,F+.66,z],[p,F+.66,s*(WX-.08)],.012,STEEL)}},
    X=(x,dir,pr)=>{for(const a of[0,1]){SL.push([x+dir*.18,s*(WX-.265-a*.47),dir>0?0:Math.PI,-s*dir*1.05]);const[at,m]=across(dir,x,s*(WX-.03-.235-a*.47));seat(g,at,.47,pr?PURP:NAVY,m)}const zi=s*(WX-.03-.94),x1=x+dir*.02;g.box(Math.min(x,x+dir*.4),Math.max(x,x+dir*.4),F+.06,F+.36,Math.min(s*(WX-.2),s*(WX-.7)),Math.max(s*(WX-.2),s*(WX-.7)),0x6a7177);
     g.rod([x1,F+.86,zi],[x1,F+1.02,zi+s*.03],.016,0x2f6fd0);g.rod([x1,F+1.02,zi+s*.03],[x1,F+1.02,zi+s*.2],.016,0x2f6fd0);g.rod([x1,F+1.02,zi+s*.2],[x1,F+.9,zi+s*.22],.016,0x2f6fd0)};
   if(!cab){for(const c of[-3.45,3.45]){const pr=c>0&&s>0;L(c-2.2,2,pr);L(c+2.2,2,pr);X(c-.03,-1,false);X(c+.03,1,false)}
    for(const e of[-1,1]){L(e*8.15,2,e<0&&s<0);X(e*9.82,-e,false)}}
   else{L(-3.9,4,true);L(-8.75,2,true);if(s>0)L(2.05,8,false);else{L(1.0,4,false);// bicycle bay: folded seats, rail and strap
     wallPic(g,s,2.9,1.32,.42,.42,U.bike);for(const x of[2.35,2.82,3.29])g.box(x-.21,x+.21,F+.42,F+.86,-WX+.02,-WX+.12,NAVY);g.rod([2.1,F+.95,-WX+.16],[3.6,F+.95,-WX+.16],.016,STEEL);for(const x of[2.1,3.6])g.rod([x,F+.95,-WX+.16],[x,F+.95,-WX],.014,STEEL)}}}
  g.quad([X0,3.02,1.2],[X1,3.02,1.2],[X1,3.02,-1.2],[X0,3.02,-1.2],0x55595c);
  // ceiling: panels, two light strips, air outlets, hanging screens
  for(let x=X0;x<X1-.01;x+=(X1-X0)/8){const b=x+(X1-X0)/8;for(const[z0,z1,c,l]of[[-.98,-.7,CREAM,.9],[-.7,-.52,0xffffff,1.35],[-.52,-.2,CREAM,.94],[.2,.52,CREAM,.94],[.52,.7,0xffffff,1.35],[.7,.98,CREAM,.9]])g.quad([x,CEIL,z0],[b,CEIL,z0],[b,CEIL,z1],[x,CEIL,z1],c,U.w,l);g.quad([x,CEIL-.015,-.2],[b,CEIL-.015,-.2],[b,CEIL-.015,.2],[x,CEIL-.015,.2],0xffffff,U.ac,.85)}
  for(const z of[-.71,-.51,-.2,.2,.51,.71])g.box(X0,X1,CEIL-.022,CEIL+.01,z-.008,z+.008,0xb9bec1);
  for(const x of cab?[-3.9,2]:[-3.45,3.45]){g.rod([x,CEIL,0],[x,CEIL-.1,0],.02,0x55595d);g.box(x-.035,x+.035,CEIL-.42,CEIL-.09,-.31,.31,0x1b1d1f);for(const e of[-1,1])g.quad([x+e*.037,CEIL-.41,e*.3],[x+e*.037,CEIL-.41,-e*.3],[x+e*.037,CEIL-.1,-e*.3],[x+e*.037,CEIL-.1,e*.3],0xffffff,U.lcd,1.1)}
  // straps on two rails; a ring of straps in every door area
  for(const s of[-1,1]){let p=X0+.35;for(const d of[...D,1e3]){const e=Math.min(d-DW-.15,X1-.3);if(e-p>.5){const z=s*.62;g.rod([p,2.66,z],[e,2.66,z],.015,STEEL);const n=Math.max(1,Math.floor((e-p)/(lowQ?.7:.36)));for(let i=0;i<=n;i++){const x=p+.05+(e-p-.1)*i/n;if(i%4===0)g.rod([x,2.66,z],[x,CEIL,z],.012,STEEL);const pr=cab?x<0:s>0?x>0&&x<6.9&&(x<2.4||x>4.5):x<-7.5;ring(g,x+.02,z,2.45,pr?0xf0c020:0xf2f2ee,Math.PI/2)}}p=d+DW+.15}}
  for(const d of D){const t=new THREE.TorusGeometry(.42,.016,5,lowQ?12:22);t.rotateX(Math.PI/2);t.translate(d,2.62,0);g.geo(t,STEEL);const n=lowQ?6:10;for(let i=0;i<n;i++){const a=i/n*6.283;ring(g,d+Math.cos(a)*.42,Math.sin(a)*.42,2.4,0xf2f2ee,-a+Math.PI/2)}for(let i=0;i<4;i++){const a=i*1.571+.78;g.rod([d+Math.cos(a)*.42,2.62,Math.sin(a)*.42],[d+Math.cos(a)*.42,CEIL,Math.sin(a)*.42],.013,STEEL)}}
  // end walls with the open gangway, passage plates; the front one has the crew door
  for(const e of cab?[-1]:[-1,1]){const x=e*HL,wq=(z0,z1,y0,y1,c=CREAM)=>g.quad([x,y0,e>0?z0:z1],[x,y0,e>0?z1:z0],[x,y1,e>0?z1:z0],[x,y1,e>0?z0:z1],c);wq(-WX,-GW,F,CEIL);wq(GW,WX,F,CEIL);wq(-GW,GW,GH,CEIL);const X=e*(10.36),a=Math.min(x,X),b=Math.max(x,X);
   g.quad([a,F+.004,GW+.1],[b,F+.004,GW+.1],[b,F+.004,-GW-.1],[a,F+.004,-GW-.1],0x8f9599);for(const s of[-1,1]){for(let i=0;i<4;i++){const p=a+(b-a)*i/4,q=a+(b-a)*(i+1)/4,m=(p+q)/2,z=s*(GW+.02),z2=s*(GW+.09);for(const[u,v,zu,zv]of[[p,m,z,z2],[m,q,z2,z]])s>0?g.quad([v,F,zv],[u,F,zu],[u,GH,zu],[v,GH,zv],0x3b3f43):g.quad([u,F,zu],[v,F,zv],[v,GH,zv],[u,GH,zu],0x3b3f43)}}g.quad([a,GH,-GW-.1],[b,GH,-GW-.1],[b,GH,GW+.1],[a,GH,GW+.1],0x5a5f63);
   for(const s of[-1,1]){g.rod([x-e*.05,F+.7,s*(GW+.06)],[x-e*.05,F+1.35,s*(GW+.06)],.014,STEEL)}const pz=-.88;g.quad([x-e*.01,1.95,pz+(e>0?-.1:.1)],[x-e*.01,1.95,pz+(e>0?.1:-.1)],[x-e*.01,2.45,pz+(e>0?.1:-.1)],[x-e*.01,2.45,pz+(e>0?-.1:.1)],0xffffff,U.fire)}
  if(cab){const x=X1;g.quad([x,F,-WX],[x,F,WX],[x,CEIL,WX],[x,CEIL,-WX],CREAM);g.quad([x-.01,F,-.42],[x-.01,F,.42],[x-.01,F+2,.42],[x-.01,F+2,-.42],0xffffff,U.end);for(const s of[-1,1]){const z=s*.88;g.quad([x-.01,1.7,z-.32],[x-.01,1.7,z+.32],[x-.01,2.5,z+.32],[x-.01,2.5,z-.32],0x2a3138);g.quad([x-.015,1.95,z-.3],[x-.015,1.95,z+.3],[x-.015,2.48,z+.3],[x-.015,2.48,z-.3],0x8a8672)}}
  return g.build()}
 // window panes of a car
 const panes=cab=>{const L=[];for(const[a,b]of TR.wins(cab))for(const s of[-1,1]){const g=new THREE.PlaneGeometry(b-a,TR.WY[1]-TR.WY[0]);if(s<0)g.rotateY(Math.PI);g.translate((a+b)/2,(TR.WY[0]+TR.WY[1])/2,s*1.41);L.push(g)}return mergeG(L,['position','normal'])};
 // inside face of a door leaf; same origin as VEH.leaf: bottom left corner as seen from outside, so x runs 0…DW and it is seen from −z. The window stays open
 // the left leaf of a doorway is the right one mirrored, which turns its faces round: every face once more the other way, so that it shows from inside
 const both=q=>{const i=q.index?[...q.index.array]:Array.from({length:q.attributes.position.count},(_,k)=>k),n=i.length;for(let k=0;k<n;k+=3)i.push(i[k],i[k+2],i[k+1]);q.setIndex(i);return q};
 const leafIn=()=>{const g=new G(),w=TR.DW,y0=F,h=TR.DT-F+.03,uv=(x,y)=>[U.door[0]+(U.door[2]-U.door[0])*x/w,U.door[1]+(U.door[3]-U.door[1])*(y-y0)/h];for(const[a,b,c,d]of[[0,w,y0,1.53],[0,w,2.42,y0+h],[0,.13,1.53,2.42],[.53,w,1.53,2.42]]){const p=uv(a,c),q=uv(b,d);g.quad([b,c,-.02],[a,c,-.02],[a,d,-.02],[b,d,-.02],0xffffff,[q[0],p[1],p[0],q[1]],.8)}g.box(0,.02,y0,y0+h,-.02,.02,0x1d1e20);return both(g.build())};
 const mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true});mat.name='train interior';
 return{cab:car(true),mid:car(false),paneCab:panes(true),paneMid:panes(false),leafIn:leafIn(),mat,F,seats:SEATS,collector,both,used:[sy+sh,AT],
  glass:new THREE.MeshStandardMaterial({color:0x56666e,roughness:.06,metalness:.4,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide})}})();
