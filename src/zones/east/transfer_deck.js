// ---------- 臺中轉運中心: second floor (gardens, shops, market, escalators) and the ground round the building (pavements, lawns, coach driveways) ----------
// After photos of 4–6 November 2026, the 2F plan posted in the hall and aerial footage of August 2026 (docs/quality/refs/SOURCES.md). The plan gives the three gardens, the opening, the four rooms along the 大智北路 side
// and the paved areas on 建國路 with the two coach driveways between them. Estimated: measurements, planting, the shop interiors, and the lawns between 新民街 and 八德街. The room next to 南京路 has no readable name on
// the plan, so it carries none; the pop-up shop changes its brand every few months and is shown without one.
if(TRF2&&TRF2.h){const{O,U,V,FR,F2,PL,oRange,roadL,toW,toL,OVAL,OV2,COLS,GARD,SHT,shY,HOLE}=TRF2.h,LO=QN==='low',hx=MKHX,K=landmarkKit(),F={o:O,u:U,n:V},W1=[1,1,1];
 const{AT,put,rod,lathe,sign,text,sub}=K,bx=(m,...a)=>K.bx(m,F,...a),h=(a,b)=>zh(a,b,83),A=(s,o,y)=>AT(F,s,o,y),W2=p=>p.map(q=>toW(q[0],q[1])),solid=(s0,s1,o0,o1,y0,y1)=>ocol(FR,s0,s1,o0,o1,y0,y1);
 const GRN=hx(0xa9a69e),STL=hx(0x8f9596),DK=hx(0x2a2e31),WHT=hx(0xeceeee),CON=hx(0xc6c3ba),GR=[0x5d7c39,0x6c8b42,0x4f6e35,0x7c9a4a],XW=TRF2.h.XW;
 {const T=(w,q,f)=>ctex(w,q,f),spk=(k,w,n,a,s)=>{for(let i=0;i<n;i++){k.fillStyle=h(i,s)<.5?`rgba(20,20,20,${a})`:`rgba(255,255,255,${a})`;k.fillRect(zh(i,s,1)*w,zh(i,s,2)*w,1.6,1.6)}};
  // dark clay-grey setts with white joints (建國路 pavement), pale slabs, roof-garden planting, granite kerb, timber
  LMT.dset=MKSTD({map:T(512,512,k=>{k.fillStyle='#b4b2ac';k.fillRect(0,0,512,512);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const v=88+zh(x+1&7,y,3)*30;k.fillStyle=`rgb(${v|0},${v-1|0},${v-3|0})`;k.fillRect(x*64+(y%2?32:0)+2,y*32+2,60,28)}spk(k,512,6000,.08,4)}),roughness:.9});
  LMT.dslb=MKSTD({map:T(512,512,k=>{for(let y=0;y<4;y++)for(let x=0;x<8;x++){const v=164+zh(x,y,5)*16;k.fillStyle=`rgb(${v|0},${v-2|0},${v-7|0})`;k.fillRect(x*64,y*128,64,128)}k.fillStyle='rgba(80,78,72,.5)';for(let i=0;i<8;i++)k.fillRect(i*64,0,2,512);for(let i=0;i<4;i++)k.fillRect(0,i*128,512,2);spk(k,512,5000,.06,6)}),roughness:.85});
  LMT.dgrs=MKSTD({map:T(512,512,k=>{k.fillStyle='#4c6a2c';k.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=zh(i,7,1),x=zh(i,7,2)*512,y=zh(i,7,3)*512;k.strokeStyle=`rgba(${58+v*66|0},${88+v*70|0},${30+v*34|0},.8)`;k.lineWidth=1.4;k.beginPath();k.moveTo(x,y);k.lineTo(x+(zh(i,7,4)-.5)*9,y-4-zh(i,7,5)*8);k.stroke()}}),roughness:1});
  LMT.dgrn=MKSTD({map:T(256,256,k=>{k.fillStyle='#a8a59d';k.fillRect(0,0,256,256);spk(k,256,5000,.2,8)}),roughness:.75});
  LMT.dwod=MKSTD({map:T(256,256,k=>{k.fillStyle='#c9a877';k.fillRect(0,0,256,256);for(let i=0;i<70;i++){k.fillStyle=`rgba(${i%2?'120,84,46':'236,206,160'},.16)`;k.fillRect(zh(i,9,1)*256,0,1+zh(i,9,2)*5,256)}}),roughness:.6})}
 // strips of a polygon that has one or two spans across: calls f(s0, s1, [lo, hi] at s0, [lo, hi] at s1)
 const strips=(P,st,cut,f)=>{const S0=Math.min(...P.map(p=>p[0])),S1=Math.max(...P.map(p=>p[0])),L=[...new Set([...P,...(cut||[])].map(p=>p[0]).filter(s=>s>=S0&&s<=S1))];for(let s=Math.ceil(S0/st)*st;s<S1;s+=st)L.push(s);L.sort((a,b)=>a-b);
  for(let i=1;i<L.length;i++){const a=L[i-1]+1e-3,b=L[i]-1e-3;if(b-a<.02)continue;const p=oRange(P,a),q=oRange(P,b);if(!p||!q)continue;const c=cut&&oRange(cut,a),d=cut&&oRange(cut,b);if(c&&d){f(a,b,[c[1],p[1]],[d[1],q[1]]);f(a,b,[p[0],c[0]],[q[0],d[0]])}else f(a,b,p,q)}};
 const segD=(P,s,o)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((s-a[0])*x+(o-a[1])*z)/(x*x+z*z||1)));m=Math.min(m,Math.hypot(s-a[0]-x*t,o-a[1]-z*t))}return m};
 // granite kerb along a polygon, on its inside; seats on top
 const kerb=(P,y,H,w,m,skip=()=>false,lamp=false)=>P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(skip(p,q))return;const ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l,e=[U[0]*ux+V[0]*uz,U[1]*ux+V[1]*uz],G={o:toW(...p),u:e},c=[(p[0]+q[0])/2,(p[1]+q[1])/2],
   t=AT(G,l/2,.2,0),d=inPoly(...toL([t[0],t[2]]),P)?1:-1,b=(m2,a0,a1,d0,d1,y0,y1,cl)=>K.bx(m2,G,a0,a1,Math.min(d*d0,d*d1),Math.max(d*d0,d*d1),y0,y1,cl);
   b(m,0,l,0,w,y,y+H,W1);if(lamp){b(m,-.04,l+.04,-.05,w,y+H-.07,y+H+.001,W1);b('hlmp',.1,l-.1,-.012,.0,y+H-.12,y+H-.085,hx(0xffdf9e))}});
 // ---- second floor: planted beds. Height: seat-high kerb, then a gentle mound
 {const VO=TRF2.h.VOID,cone=(s,o)=>[...OVAL,...OV2].some(q=>Math.hypot((s-q[0])/(q[2]*1.22+.1),(o-q[1])/(q[3]*1.22+.1))<1),B=K.buf('dgrs');
  for(const[n,P,rise]of[['L1',GARD.L1,.35],['L2',GARD.L2,1.05],['L3',GARD.L3,.12]]){const cut=n==='L3'?VO:null,under=(s,o)=>{const r=oRange(SHT,s);return r&&o>r[0]&&o<r[1]?shY(s,o)-F2-.12:9},y=(s,o)=>F2+Math.min(under(s,o),.42+rise*Math.min(1,segD(P,s,o)/4.2));
   strips(P,LO?3:1.3,cut,(a,b,p,q)=>{if(cut&&p[1]<-7&&p[1]-p[0]<2.2&&q[1]<-7)return;const N=6;for(let k=0;k<N;k++){const v=[[a,p,k],[a,p,k+1],[b,q,k+1],[b,q,k]].map(([s,r,j])=>[s,r[0]+(r[1]-r[0])*j/N]),o0=B.p.length/3;for(const[s,o]of v){B.p.push(...A(s,o,y(s,o)));B.n.push(0,1,0);B.c.push(1,1,1);B.u.push(s/2.2,o/2.2)}B.i.push(o0,o0+2,o0+1,o0,o0+3,o0+2,o0,o0+1,o0+2,o0,o0+2,o0+3)}});
   kerb(P,F2,.45,.38,'dgrn',(p,q)=>Math.max(p[1],q[1])<-20||n==='L2'&&p[0]===98.2||n==='L2'&&q[0]===124.6&&p[1]>-1&&p[1]<1.2,!LO);
   // nobody walks through the beds: 1.5 m strips as tall as the kerb and the plants
   strips(P,1.5,cut,(a,b,p,q)=>solid(a,b,Math.min(p[0],q[0]),Math.max(p[1],q[1]),F2,F2+1.1));
   // ground cover, denser along the edge
   const S0=Math.min(...P.map(p=>p[0])),S1=Math.max(...P.map(p=>p[0])),st=LO?2.6:n==='L3'?.95:1.25;for(let s=S0;s<S1;s+=st)for(let o=-22;o<13;o+=st){const i=Math.round(s*7),j=Math.round(o*7),S=s+(h(i,j)-.5)*st*.8,Q=o+(h(j,i)-.5)*st*.8;if(!inPoly(S,Q,P)||segD(P,S,Q)<.62||cone(S,Q)||cut&&(inPoly(S,Q,cut)||segD(cut,S,Q)<.45)||under(S,Q)<1.1)continue;const t=h(i+3,j+5),big=n!=='L3'&&t>.9,w=toW(S,Q),r=big?.75:.5+t*.16;LEAFY.push(['bush',w[0],y(S,Q)-(big?.12:.2),w[1],r,big?.95:.3+t*.16,r,t*6,GR[(t*37|0)%4]])}
  }
  // hedge at the foot of the second roof, behind a white bar railing
  const a=[128,-.6],b=[99,-20.2],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=.6;d<l;d+=LO?1.5:.8){const s=a[0]+(b[0]-a[0])*d/l+.6,o=a[1]+(b[1]-a[1])*d/l+.7,w=toW(s,o),t=h(d*9|0,4);LEAFY.push(['bush',w[0],F2+.55,w[1],.62+t*.12,.95+t*.2,.55,t*6,GR[t*4|0]])}
  // no way under the low part of the second roof
  strips(SHT,2,null,(p,q,r1,r2)=>{const lo=Math.min(r1[0],r2[0]),hi=Math.max(r1[1],r2[1]);let e=null;for(let o=lo;o<=hi;o+=.5)if(shY((p+q)/2,o)<F2+2.05)e=o;if(e!==null){let f=lo;while(f<hi&&shY((p+q)/2,f)>=F2+2.05)f+=.5;solid(p,q,f,e,F2,F2+3)}})}
 // darker bands in the paving
 for(const[a,b,c,d]of[[[60,2.6],[66,2.4],[52,-18],[49,-18]],[[104,8.6],[111,12.6],[104,-6.3],[102,-6.8]],[[134,25],[141,25],[150,9],[147,7]],[[228,22],[236,22],[230,-12],[227,-13]],[[165,-14.8],[176,-14.8],[184,-18.4],[179,-18.4]]])put('dslb',A(...a,F2+.012),A(...b,F2+.012),A(...c,F2+.012),A(...d,F2+.012),[0,0,2,6],hx(0xc9c4ba),A(a[0],a[1],0));
 // ---- rooms along the 大智北路 side: ribbed metal band, grey frames, rounded corners
 const Y0=F2,YB=F2+2.75,YT=F2+4.25;
 // outline from the back corner round the front; every point carries whether the wall between it and the next one is glazed
 const room=(s0,s1,o0,o1,{doors=[],glass=[1,1,1],r=1.6,floor='hgry',inside=true}={})=>{const N=LO?3:6,arc=(cs,co,a0,a1)=>Array.from({length:N+1},(_,i)=>{const t=a0+(a1-a0)*i/N;return[cs+Math.cos(t)*r,co+Math.sin(t)*r]}),PI=Math.PI;
  const c1=arc(s0+r,o0+r,PI,PI*1.5),c2=arc(s1-r,o0+r,-PI/2,0),out=[[s0,o1],...c1,...c2,[s1,o1]];
  const wall=(m,p,q,y0,y1,off=0,c=W1,k=2)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l,mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],sg=Math.hypot(mid[0]+nx-(s0+s1)/2,(mid[1]+nz-(o0+o1)/2)*1)>Math.hypot(mid[0]-nx-(s0+s1)/2,mid[1]-nz-(o0+o1)/2)?1:-1,e=v=>[v[0]+nx*sg*off,v[1]+nz*sg*off],a=e(p),b=e(q),u0=(p.u||0)/k;
   put(m,A(...a,y0),A(...b,y0),A(...b,y1),A(...a,y1),[u0,y0/k,u0+l/k,y1/k],c,A(mid[0]-nx*sg,mid[1]-nz*sg,(y0+y1)/2));if(m!=='glz')put(m,A(...a,y0),A(...b,y0),A(...b,y1),A(...a,y1),[u0,y0/k,u0+l/k,y1/k],c,A(mid[0]+nx*sg,mid[1]+nz*sg,(y0+y1)/2))};
  let u=0;for(let i=0;i<out.length;i++){out[i].u=u;if(i<out.length-1)u+=Math.hypot(out[i+1][0]-out[i][0],out[i+1][1]-out[i][1])}
  for(let i=0;i<out.length-1;i++)wall('hrib',out[i],out[i+1],YB,YT,.12);// band
  K.flat('hstl',W2([...out]),YT-.05,2,hx(0xb9bdbd));if(inside)K.flat('hstl',W2(out),YB+.02,2,hx(0xd9dbd8),-1);else K.flat('hstl',W2(out),YB+.02,2,hx(0x55595b),-1);
  for(const c of[c1,c2])for(let i=0;i<N;i++){wall('hrib',c[i],c[i+1],Y0,YB,0);const p=c[i],q=c[i+1];solid(Math.min(p[0],q[0])-.08,Math.max(p[0],q[0])+.08,Math.min(p[1],q[1])-.08,Math.max(p[1],q[1])+.08,Y0,YT)}
  wall('hrib',[s0,o1],[s1,o1],Y0,YB,0);solid(s0,s1,o1-.1,o1+.1,Y0,YT);K.flat(floor,W2(out),Y0+.014,2.4);
  // the straight fronts: 0 = short side at s0, 1 = long front, 2 = short side at s1
  [[[s0,o1],[s0,o0+r]],[[s0+r,o0],[s1-r,o0]],[[s1,o0+r],[s1,o1]]].forEach(([p,q],f)=>{if(!glass[f]){wall('hrib',p,q,Y0,YB,0);solid(Math.min(p[0],q[0])-.08,Math.max(p[0],q[0])+.08,Math.min(p[1],q[1])-.08,Math.max(p[1],q[1])+.08,Y0,YT);return}
   const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(2,Math.round(l/1.3)),at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],post=(v,w,y0,y1,d=.07)=>bx('hstl',v[0]-(f===1?w:d),v[0]+(f===1?w:d),v[1]-(f===1?d:w),v[1]+(f===1?d:w),y0,y1,STL),beam=(a,b,y0,y1,d=.06)=>bx('hstl',Math.min(a[0],b[0])-(f===1?0:d),Math.max(a[0],b[0])+(f===1?0:d),Math.min(a[1],b[1])-(f===1?d:0),Math.max(a[1],b[1])+(f===1?d:0),y0,y1,STL);
   beam(p,q,YB-.08,YB+.02);beam(p,q,Y0+2.12,Y0+2.2);for(let i=0;i<=n;i++)post(at(i/n),.05,Y0,YB);
   for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n),door=doors.some(d=>d[0]===f&&d[1]===i);wall('glz',a,b,Y0+2.2,YB,0);if(door){beam(a,b,Y0,Y0+.02);continue}wall('glz',a,b,Y0+.1,Y0+2.12,0);beam(a,b,Y0,Y0+.1);solid(Math.min(a[0],b[0])-.08,Math.max(a[0],b[0])+.08,Math.min(a[1],b[1])-.08,Math.max(a[1],b[1])+.08,Y0,YB)}});
  return{n:Math.max(2,Math.round((s1-s0-2*r)/1.3)),bay:i=>s0+r+(s1-s0-2*r)*i/Math.max(2,Math.round((s1-s0-2*r)/1.3))}};
 const lampR=(s0,s1,o)=>{bx('hstl',s0,s1,o-.02,o+.02,YB-.2,YB-.16,DK);for(let s=s0+.6;s<s1;s+=1.6){lathe('hstl',F,s,o,[[.05,YB-.2],[.07,YB-.38]],8,DK);lathe('hlmp',F,s,o,[[.06,YB-.385],[0,YB-.385]],8,hx(0xfff1d8))}};
 const SO0=16.4,SO1=22.9,table=(s,o,c=WHT)=>{const y=Y0;bx('hstl',s-.6,s+.6,o-.35,o+.35,y+.71,y+.75,c);for(const[a,b]of[[-.54,-.3],[.54,-.3],[-.54,.3],[.54,.3]])bx('hstl',s+a-.02,s+a+.02,o+b-.02,o+b+.02,y,y+.71,c);solid(s-.55,s+.55,o-.3,o+.3,y,y+.8);
  for(const[a,d]of[[-.3,-1],[.3,-1],[-.3,1],[.3,1]]){const q=o+d*.68;bx('hstl',s+a-.2,s+a+.2,q-.2,q+.2,y+.43,y+.47,c);bx('hstl',s+a-.2,s+a+.2,q+d*.18-.015,q+d*.18+.015,y+.47,y+.84,c);for(const e of[-.17,.17])for(const g of[-.17,.17])bx('hstl',s+a+e-.012,s+a+e+.012,q+g-.012,q+g+.012,y,y+.43,c);const w=toW(s+a,q);SITP.push({x:w[0],y,z:w[1],yaw:Math.atan2(-V[0]*d,-V[1]*d),sh:.46})}};
 // 橘町故事館
 {const a=162.7,b=179.3,R=room(a,b,SO0,SO1,{doors:[[1,4],[1,5]]}),D=R.bay(5);
  sign(F,D-3.1,D+3.1,YB+.18,YT-.12,SO0-.19,(k,w,q)=>{const x=w*.05;k.lineJoin='round';k.lineCap='round';const ln=(c,l,f)=>{k.strokeStyle='#fff';k.lineWidth=l*2.1;f();k.stroke();k.strokeStyle=c;k.lineWidth=l;f();k.stroke()};
    ln('#f08a24',q*.055,()=>{k.beginPath();k.moveTo(x+q*.1,q*.86);k.lineTo(x+q*.1,q*.56);k.lineTo(x+q*.62,q*.3);k.lineTo(x+q*1.08,q*.5);k.lineTo(x+q*1.08,q*.86);k.closePath()});ln('#2b2f33',q*.05,()=>{k.beginPath();k.roundRect(x,q*.6,q*.66,q*.17,q*.05)});
    for(let i=0;i<6;i++){k.fillStyle='#ef7d22';k.beginPath();k.ellipse(x+q*.98+Math.cos(i*1.047)*q*.09,q*.17+Math.sin(i*1.047)*q*.09,q*.075,q*.045,i*1.047,0,7);k.fill()}
    k.textBaseline='middle';k.textAlign='left';k.font=`bold ${q*.5}px sans-serif`;k.strokeStyle='#fff';k.lineWidth=q*.1;k.strokeText('橘町故事館',w*.34,q*.68,w*.62);k.fillStyle='#2b2f33';k.fillText('橘町故事館',w*.34,q*.68,w*.62);k.fillStyle='#fff';k.strokeStyle='#2b2f33';k.lineWidth=q*.03;k.beginPath();k.roundRect(w*.34,q*.1,w*.22,q*.24,q*.12);k.fill();k.stroke();k.fillStyle='#2b2f33';k.textAlign='center';k.font=`bold ${q*.17}px sans-serif`;k.fillText('TAICHUNG',w*.45,q*.225)},110,-1);
  // timber panels and exhibition posters behind the glass, counter, low display tables
  for(const i of[0,2,7,9])if(i<R.n){const s=R.bay(i)+.65;bx('dwod',s-.42,s+.42,SO0+.5,SO0+.56,Y0+.1,Y0+2.3,W1)}
  for(let i=0;i<7;i++){const s=a+2+i*2;bx('dwod',s-.85,s+.85,SO1-.35,SO1-.25,Y0+.3,Y0+2.45,W1);sign(F,s-.6,s+.6,Y0+.75,Y0+2.25,SO1-.37,(k,w,q)=>{k.fillStyle=['#1f6fb5','#2a8f8a','#e08a2c','#35558c'][i%4];k.fillRect(0,0,w,q);k.fillStyle='#fff';k.textAlign='center';k.font=`bold ${q*.085}px sans-serif`;k.fillText(['橘町的由來','鐵道與車站','綠川','市場與商店','老照片','轉運中心','生活地圖'][i],w/2,q*.13,w*.86);for(let j=0;j<7;j++)k.fillRect(w*.1,q*(.62+j*.045),w*(.8-.25*zh(i,j,5)),q*.014);k.fillStyle='rgba(255,255,255,.35)';k.fillRect(w*.1,q*.2,w*.8,q*.36);k.fillStyle='rgba(20,40,60,.4)';for(let j=0;j<5;j++)k.fillRect(w*(.14+j*.15),q*(.4-.12*zh(i,j,6)),w*.1,q*(.16+.12*zh(i,j,6)))},96,-1)}
  for(const s of[a+5,b-4]){bx('dwod',s-1,s+1,19.6,20.5,Y0,Y0+.8,W1);solid(s-1,s+1,19.6,20.5,Y0,Y0+.8);for(let i=0;i<5;i++)bx('plain',s-.8+i*.36,s-.6+i*.36,19.8,20.2,Y0+.8,Y0+.86+.16*h(i,s|0),hx([0xe08a2c,0x35558c,0xf2efe6,0x2a8f8a][i%4]))}
  lampR(a+1,b-1,18.2);lampR(a+1,b-1,21);
  // notice board and a potted plant beside the door
  const s=D+1.75;bx('hstl',s-.35,s+.35,SO0-.9,SO0-.84,Y0+.35,Y0+1.75,DK);sign(F,s-.31,s+.31,Y0+.42,Y0+1.7,SO0-.915,(k,w,q)=>{k.fillStyle='#e9ecf2';k.fillRect(0,0,w,q);k.fillStyle='#35406b';k.textAlign='center';k.font=`bold ${q*.07}px sans-serif`;k.fillText('故事館開放時間',w/2,q*.14,w*.9);k.fillText('週二至週日',w/2,q*.28,w*.9);k.fillText('11:00–17:00',w/2,q*.38,w*.9);k.fillStyle='#aab4cf';k.fillRect(w*.12,q*.5,w*.76,q*.38)},110,-1);solid(s-.35,s+.35,SO0-1,SO0-.7,Y0,Y0+1.6);
  lathe('plain',F,s+.9,SO0-.8,[[.2,Y0],[.26,Y0+.42],[.2,Y0+.42]],12,WHT);const w=toW(s+.9,SO0-.8);LEAFY.push(['bush',w[0],Y0+.45,w[1],.42,.75,.42,1,0x3f6e34])}
 // pop-up shop: window panels with sky, sun and stars, café tables, shelves
 {const a=144.6,b=161,R=room(a,b,SO0,SO1,{doors:[[1,5],[0,1]]});
  for(let i=0;i<R.n;i++){if(i===5)continue;const s0=R.bay(i)+.1,s1=R.bay(i+1)-.1;sign(F,s0,s1,Y0+.14,Y0+2.08,SO0-.02,(k,w,q)=>{const nt=i%2,cx=(x,y,r)=>{k.beginPath();k.arc(x,y,r,0,7);k.fill()};if(i%3!==2){k.fillStyle=nt?'#2456a8':'#58b4e6';k.fillRect(0,0,w,q)}k.strokeStyle='#f6cf2a';k.lineWidth=w*.1;k.strokeRect(w*.05,w*.05,w*.9,q-w*.1);
    k.fillStyle='#6db646';k.beginPath();k.ellipse(w*.5,q*1.0,w*.6,q*.13,0,0,7);k.fill();if(nt){k.fillStyle='#fbe04a';for(const[x,y]of[[.3,.2],[.68,.42],[.35,.62]]){k.beginPath();for(let j=0;j<10;j++){const t=j*Math.PI/5-Math.PI/2,r=w*(j%2?.045:.11);k.lineTo(w*x+Math.cos(t)*r,q*y+Math.sin(t)*r)}k.fill()}}else{k.fillStyle='#fbd334';cx(w*.5,q*.24,w*.17);k.fillStyle='#fff';for(const y of[.45,.62]){cx(w*.4,q*y,w*.09);cx(w*.53,q*(y-.015),w*.12);cx(w*.66,q*y,w*.08)}}},80,-1)}
  sign(F,R.bay(5)-2.2,R.bay(5)+3.5,YB+.35,YT-.3,SO0-.19,text('期間限定店 POP-UP STORE',{fg:'#2b3338',sz:.72}),100,-1);
  for(const s of[a+3,a+6,a+9])table(s,20.6);table(a+4.5,18.4);for(let i=0;i<4;i++){const s=b-1.2-i*0;bx('dwod',s-.05,s+.7,SO0+1.2+i*1.25,SO0+2.3+i*1.25,Y0,Y0+1.1,W1);for(let j=0;j<5;j++)bx('plain',s,s+.4,SO0+1.25+i*1.25+j*.2,SO0+1.4+i*1.25+j*.2,Y0+1.1,Y0+1.3+.15*h(i,j),hx([0xd8443c,0xf2c42c,0x4a9be0,0x6db646,0x8a5cc0][(i+j)%5]))}solid(b-1.3,b,SO0+1,SO1,Y0,Y0+1.3);
  sign(F,a+1,b-1,Y0+.1,Y0+2.6,SO1-.12,(k,w,q)=>{k.fillStyle='#4fb0e2';k.fillRect(0,0,w,q);k.fillStyle='#fff';for(let i=0;i<9;i++)for(const d of[-.03,0,.03]){k.beginPath();k.arc(w*(.06+i*.11+d*.6),q*(.2+.2*zh(i,1,5)),q*(.07+(d?0:.03)),0,7);k.fill()}k.fillStyle='#6db646';for(let i=0;i<7;i++){k.beginPath();k.ellipse(w*(i/6),q*1.02,w*.13,q*.3,0,0,7);k.fill()}},60,-1);lampR(a+1,b-1,19.4);
  // bunting between the shops
  const COL=[0xd8443c,0xf2c42c,0x6db646,0x7a5cc0,0x4a9be0];for(const[p,q,ya,yb]of[[[a+.5,SO0-.3],[a+15,SO0-.9],YB+.5,YB+.5],[[a+.5,SO0-.3],[a-6,SO0-7],YB+.5,F2+3.4]]){const n=LO?8:16,P=i=>{const t=i/n;return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,ya+(yb-ya)*t-.75*4*t*(1-t)]};for(let i=0;i<n;i++){const c=P(i),d=P(i+1);rod('plain',A(...c),A(...d),.008,WHT,4);const e=[(c[0]+d[0])/2,(c[1]+d[1])/2,(c[2]+d[2])/2];for(const g of[-1,1])put('plain',A(c[0]*.7+d[0]*.3,c[1]*.7+d[1]*.3,c[2]*.7+d[2]*.3),A(c[0]*.3+d[0]*.7,c[1]*.3+d[1]*.7,c[2]*.3+d[2]*.7),A(e[0],e[1],e[2]-.34),A(e[0],e[1],e[2]-.34),MKUV,hx(COL[i%5]),A(e[0],e[1]+g,e[2]-.1))}}}
 // toilets and lift lobby, and the room next to 南京路
 {room(192.7,211,SO0,SO1,{glass:[0,0,0],inside:false});room(215.6,232.7,18.9,SO1,{glass:[0,0,0],inside:false,r:1.1});
  for(const[s,t]of[[199.5,'♀'],[205.5,'♂']]){bx('hstl',s-.75,s+.75,SO0-.05,SO0+.01,Y0,Y0+2.3,hx(0x4c5256));sign(F,s-.32,s+.32,Y0+1.45,Y0+2.1,SO0-.07,text(t,{bg:'#eceeee',fg:'#2b3338',sz:.85}),96,-1)}
  sign(F,199.8,205.2,YB+.4,YT-.35,SO0-.19,text('廁所 Restroom',{fg:'#2b3338',sz:.75}),90,-1);bx('hstl',222,223.2,18.84,18.9,Y0,Y0+2.2,hx(0x5e6568));bx('hstl',225.4,226.6,18.84,18.9,Y0,Y0+2.2,hx(0x5e6568))}
 // ---- weekend market along the slope garden: cream parasols, cloth-covered tables
 [[107.5,-3.2,0],[111.5,-1.7,1],[115.4,-.4,2],[118.4,2.3,3]].forEach(([s,o,i])=>{const c=hx([0xb9b6ac,0x3b3734,0x2f3a55,0xcfcabb][i]),G=sub(F,s,o,1),e=[.93,.36],n=[U[0]*e[0]+V[0]*e[1],U[1]*e[0]+V[1]*e[1]],Q={o:toW(s,o),u:n};K.bx('hstl',Q,-1.1,1.1,-.35,.35,Y0+.02,Y0+.78,c);
  for(let j=0;j<11;j++){const t=h(j,i+20);K.bx('plain',Q,-1+j*.18,-.86+j*.18,-.25+t*.2,-.1+t*.3,Y0+.78,Y0+.84+t*.24,hx([0x9a5a34,0xd9b98a,0xe8e2d0,0x7a8a5c,0xc9574a][(j+i)%5]))}const w=toW(s,o);solid(s-1.1,s+1.1,o-.7,o+.7,Y0,Y0+.9);
  const p=AT(Q,0,-.55,0),pl=toL([p[0],p[2]]);rod('hstl',[p[0],Y0,p[2]],[p[0],Y0+2.75,p[2]],.025,DK,6);for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,c1=[pl[0]+Math.cos(a)*1.45,pl[1]+Math.sin(a)*1.45],c2=[pl[0]+Math.cos(b)*1.45,pl[1]+Math.sin(b)*1.45];for(const g of[9,-9])put('hstl',A(...c1,Y0+2.28),A(...c2,Y0+2.28),A(pl[0]+(c2[0]-c1[0])*.01,pl[1]+(c2[1]-c1[1])*.01,Y0+2.75),A(pl[0],pl[1],Y0+2.75),MKUV,hx(k%2?0xeee3bf:0xf4ebcd),A(pl[0],pl[1],Y0+2.4-g));for(const g of[-1,1])put('hstl',A(...c1,Y0+2.28),A(...c2,Y0+2.28),A(...c2,Y0+2.14),A(...c1,Y0+2.14),MKUV,hx(0xe6d9ae),A(pl[0]+g*9*Math.cos(a+.4),pl[1]+g*9*Math.sin(a+.4),Y0+2.2))}});
 // way-finding totem on the walkway
 for(const[s,o,a,b]of[[100,4.6,'國道客運','E.F.G.H 月台 →'],[56,1.6,'← 臺中車站','轉運中心 →']]){const G=sub(F,s,o,1);K.bx('hstl',G,-.55,.55,-.09,.09,Y0,Y0+2.5,DK);for(const d of[-1,1])K.sign(G,-.5,.5,Y0+.9,Y0+2.4,d*.1,(k,w,q)=>{k.fillStyle='#23282c';k.fillRect(0,0,w,q);k.fillStyle='#fff';k.textAlign='center';k.font=`bold ${q*.12}px sans-serif`;k.fillText(a,w/2,q*.25,w*.9);k.fillText(b,w/2,q*.45,w*.9);k.fillStyle='#f2c511';k.fillRect(w*.1,q*.6,w*.8,q*.02)},110,d);solid(s-.12,s+.12,o-.55,o+.55,Y0,Y0+2.4)}
 // ---- escalators from the walkway down to the block between 新民街 and 八德街
 {const[s0,s1,o0,o1]=HOLE,L=s1-s0,mid=(o0+o1)/2,yy=s=>Math.max(0,Math.min(F2,(s-s0)/L*F2));for(const c of[o0+.95,mid+.0,o1-.95]){if(c===mid){for(let i=0;i<30;i++){const a=s0+L*i/30;bx('hstl',a,a+L/30,c-.3,c+.3,Math.max(0,yy(a)-.3),yy(a+L/30)+.06,STL)}continue}const n=LO?20:42;for(let i=0;i<n;i++){const a=s0+L*i/n,y=F2*(i+1)/n;bx('hstl',a,a+L/n,c-.52,c+.52,Math.max(0,y-.4),y,hx(0x2c2f32));bx('plain',a,a+.035,c-.52,c+.52,y,y+.006,hx(0xe6bd2a))}
   for(const d of[-.62,.62]){const o=c+d;put('glz',A(s0-.6,o,.1),A(s1,o,F2+.1),A(s1,o,F2+.95),A(s0-.6,o,.95),MKUV,W1,A(s0,o-d,3));for(const[q,r,k]of[[1,.045,DK],[.1,.07,STL]]){rod('hstl',A(s0-.9,o,q),A(s0,o,q),r,k,7);rod('hstl',A(s0,o,q),A(s1,o,F2+q),r,k,7);rod('hstl',A(s1,o,F2+q),A(s1+1.1,o,F2+q),r,k,7)}put('glz',A(s1,o,F2+.05),A(s1+1.1,o,F2+.05),A(s1+1.1,o,F2+.97),A(s1,o,F2+.97),MKUV,W1,A(s1,o-d,F2+.5))}bx('hstl',s1,s1+1.2,c-.52,c+.52,F2+.005,F2+.03,hx(0xb7bcbe))}
  solid(s0,s1,mid-.25,mid+.25,0,F2+1);for(const o of[o0,o1]){K.poly('hstl',F,[[s0,0],[s0+1.2,0],[s1,F2-1.2],[s1,F2],[s0,.1]],o,hx(0x777d80),o===o0?-1:1);for(let i=0;i<8;i++)solid(s0+L*i/8,s0+L*(i+1)/8,o-.08,o+.08,0,F2*(i+1)/8+1.1)}solid(s0+L*.3,s1,o0,o1,0,1.6)}
 // ================= ground round the building =================
 // paved areas on the plan and the coach driveways between them; the line of the carriageway (roadL) trims every strip
 const lay=(P,m,y,k=2.4,c=W1,gap=.55)=>strips(P,2,null,(a,b,p,q)=>{const t=(s,r)=>{let[l,u]=r;while(l<u&&roadL(s,l)<gap)l+=.4;while(u>l&&roadL(s,u)<gap)u-=.4;return[l,u]},v=t(a,p),w=t(b,q);if(v[1]-v[0]<.1&&w[1]-w[0]<.1)return;const B=K.buf(m),i=B.p.length/3;for(const[s,o]of[[a,v[0]],[b,w[0]],[b,w[1]],[a,v[1]]]){B.p.push(...A(s,o,y));B.n.push(0,1,0);B.c.push(...c);B.u.push(s/k,o/k)}B.i.push(i,i+2,i+1,i,i+3,i+2)});
 const Y=.208,E=s=>{const r=oRange(PL,s);return r?r[0]:-21.6},P1=[[241.2,31],[253,31],[253,-45],[238.6,-45],[238.6,-12.6],[240.9,-12.2]],D1=[[219.8,-19.4],[238.6,-12.4],[238.6,-46],[219.8,-46]],P2=[[157,-22.2],[219.8,-22.2],[219.8,-46],[157,-46]],D2=[[141.7,-21.4],[157,-21.4],[157,-46],[141.7,-46]],P3=[[119,-19],[141.7,-19],[141.7,-46],[119,-46]];
 for(const P of[P1,P2,P3])lay(P,'dset',Y);for(const D of[D1,D2])lay(D,'hasp',Y-.004,5);
 // pale slabs along the building and at the sign
 lay([[157,-22.2],[219.8,-22.2],[219.8,-24.2],[157,-24.2]],'dslb',Y+.004);lay([[238.6,-20],[242.4,-20],[242.4,-41],[238.6,-41]],'dslb',Y+.004);lay([[241,14],[243.6,14],[243.6,-20],[238.8,-20],[240,-12]],'dslb',Y+.004);lay([[127,-21.6],[141.7,-21.6],[141.7,-24.4],[127,-24.4]],'dslb',Y+.004);
 for(const s of[219.8,238.6,157,141.7])lay([[s-.14,-22.4],[s+.14,-22.4],[s+.14,-46],[s-.14,-46]],'plain',Y+.008,2,CON);
 // markings on the driveways: crossing on the pavement line, stop line, lane line, arrows
 {const mk=(s0,s1,o0,o1,c=WHT)=>put('plain',A(s0,o0,Y+.004),A(s1,o0,Y+.004),A(s1,o1,Y+.004),A(s0,o1,Y+.004),MKUV,c,A(s0,o0,-9)),arrow=(s,o,d)=>{mk(s-.09,s+.09,o-1.1,o+1.1);put('plain',A(s-.45,o+d*1,Y+.004),A(s+.45,o+d*1,Y+.004),A(s,o+d*2.1,Y+.004),A(s,o+d*2.1,Y+.004),MKUV,WHT,A(s,o,-9))};
  for(const[a,b]of[[219.8,238.6],[141.7,157]]){for(let s=a+.7;s<b-.7;s+=1.15){mk(s,s+.55,-33.4,-30.2);mk(s+.55,s+1.15,-33.4,-30.2,hx(0x5fa08e))}mk(a+.5,b-.5,-24.6,-24.3);const m=(a+b)/2;for(let o=-41;o<-34.4;o+=.1+6.6)mk(m-.07,m+.07,o,o+6.2);arrow(m-3.6,-37.4,1);arrow(m+3.6,-37.4,-1)}}
 // lawns with a granite kerb; real grass blades come from kit/nature.js through the 'grass' ground group
 const bed=(P,tr=[],hedge=0,y0=Y)=>{const w=W2(P);let a=0;for(let i=0;i<w.length;i++){const p=w[i],q=w[(i+1)%w.length];a+=p[0]*q[1]-q[0]*p[1]}fillPoly(w,y0+.1,'grass');kerb(P,0,y0+.15,.16,'dgrn');
  if(hedge)P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!(hedge>>i&1))return;for(let d=.4;d<l;d+=LO?1.4:.7){const c=[p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l],m=[P.reduce((x,v)=>x+v[0],0)/P.length,P.reduce((x,v)=>x+v[1],0)/P.length],z=Math.hypot(m[0]-c[0],m[1]-c[1]),g=toW(c[0]+(m[0]-c[0])/z*.55,c[1]+(m[1]-c[1])/z*.55),t=h(d*9|0,i+60);LEAFY.push(['bush',g[0],y0+.08,g[1],.5+t*.1,.6+t*.12,.5,t*6,GR[t*4|0]])}});
  for(const[s,o,z,k]of tr){const g=toW(s,o),t=[g[0],g[1],z,k];TREES.push(t);XTREE.add(t)}};
 // on the 建國路 side (the triangle at the driveway and the row of young trees are in the aerial footage)
 bed([[218.6,-24.6],[203,-24.6],[203,-27.4],[211,-29.6]],[[206,-27,.5,'luan']],0b0110);
 bed([[199,-34.2],[184,-34],[184,-37.6],[199,-37.8]],[[195.5,-36,.6,'luan'],[187.5,-36,.62,'luan']],0b0100);
 bed([[179.5,-34],[164,-33.8],[164,-37],[179.5,-37.4]],[[176,-35.6,.62,'luan'],[168,-35.4,.58,'luan']],0b0100);
 bed([[139.4,-26],[126.5,-26],[126.5,-33.5],[136,-36.5],[139.4,-34]],[[135.5,-31.5,.65,'camphor'],[129.5,-30,.55,'luan']],0b1110);
 // along 南京路
 bed([[249.2,11],[246,11],[246,-2],[249.2,-2]],[[247.6,8,.6,'luan'],[247.6,1.5,.62,'luan']],0b1000);
 bed([[249,-6],[246,-6],[246,-20],[248.8,-20]],[[247.4,-9,.62,'luan'],[247.4,-16.5,.6,'luan']],0b1000);
 // between 新民街 and 八德街: lawns on both sides of the walkway, with paths to the escalators
 for(const P of[[[34.5,-24],[112,-24],[112,-20],[34.5,-19]]])lay(P,'dslb',.1);
 bed([[66,-24],[40,-24],[41,-36],[64,-37]],[[45,-32,.7,'camphor'],[56,-33.5,.65,'luan'],[61,-29.5,.5,'luan']],0b0010,.09);
 bed([[104,-24.4],[72,-24.4],[72,-32],[100,-32]],[[77,-29.5,.6,'luan'],[88,-29.8,.65,'camphor'],[98,-29.5,.6,'luan']],0b0010,.09);
 lay([[34.5,4],[91,1],[106,10.5],[92,11],[34.5,11.4]],'dslb',.1);
 bed([[88,5.6],[88,9],[43,9.4],[43,6]],[[49,8.8,.5,'luan'],[60,8.7,.52,'luan'],[71,8.5,.5,'luan'],[82,8.2,.5,'luan']],0b0010,.09);
 // behind the building (大智北路 side): narrow lawn beside the footpath
 for(let s=134;s<240;s+=2)if(roadL(s+1,25)>.6)put('dslb',A(s,23.4,.1),A(s+2,23.4,.1),A(s+2,27,.1),A(s,27,.1),[s/2.4,0,(s+2)/2.4,1.5],W1,A(s,25,-9));
 bed([[212,27],[212,30],[142,30],[142,27]],[[148,29.8,.5,'luan'],[160,29.8,.5,'luan'],[172,29.8,.5,'luan'],[184,29.8,.5,'luan'],[196,29.8,.5,'luan'],[207,29.8,.5,'luan']],0b0010,.09);
 // large round planters at the driveways (aerial footage)
 for(const[s,o]of[[217.6,-37.6],[240.6,-23]]){lathe('dgrn',F,s,o,[[.55,Y],[.85,Y+.55],[.78,Y+.6],[.7,Y+.5],[0,Y+.5]],16);const w=toW(s,o);LEAFY.push(['bush',w[0],Y+.45,w[1],.7,.6,.7,1,0x5d7c39]);solid(s-.8,s+.8,o-.8,o+.8,0,.8)}
 // street trees that stood in the driveways or in the sign's way move into the beds; nothing else may be planted there (kit/street_lamps.js asks TRF2.drive)
 TRF2.drive=(x,z)=>{const[s,o]=toL([x,z]);return o<-12&&o>-46&&(s>219&&s<239.4||s>141&&s<157.8)};
 {const spare=[[191.5,-36],[172,-35.6],[132.5,-33.5],[247.4,-13],[247.6,4.8],[208,-26.6]];let i=0;for(const t of TREES)if(!XTREE.has(t)){const[s,o]=toL(t);if(o<-20&&o>-46&&s>119&&s<253||s>239&&s<251.5&&o<14&&o>-46){const p=spare[i++];const w=p?toW(...p):toW(30,-900);if(p){t[0]=w[0];t[1]=w[1];t[2]=.55}else t[2]=.001}}}
 K.done(.55)}
