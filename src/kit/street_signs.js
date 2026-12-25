// ---------- kit：路名牌、交通標誌、指示牌 ----------
// 路名來自 OSM。號誌路口的路名牌掛在號誌懸臂上，沒有號誌的路口用獨立路名牌桿；標誌依道路等級、單行、速限沿路緣設置。
// 所有牌面畫在一張圖集上，依 120 m 分格合併成幾個網格（loop.js 會依距離顯示）。
{const W0=2048,H0=4608,SS={high:1,mid:.75,low:.5}[QN],cv=document.createElement('canvas');cv.width=W0*SS;cv.height=H0*SS;const K=cv.getContext('2d');K.scale(SS,SS);
 let ax=0,ay=0,ah=0;const F='"Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';
 const cell=(w,h,draw)=>{if(ax+w+4>W0){ax=0;ay+=ah;ah=0}if(ay+h+4>H0)return null;const x=ax+2,y=ay+2;ax+=w+4;ah=Math.max(ah,h+4);K.save();K.beginPath();K.rect(x-1,y-1,w+2,h+2);K.clip();K.translate(x,y);draw(K,w,h);K.restore();return[x/W0,1-(y+h)/H0,(x+w)/W0,1-y/H0]};
 const fit=(k,s,x,y,px,max,c,b='bold ')=>{k.fillStyle=c;k.textAlign='center';k.textBaseline='middle';let f=px;k.font=b+f+'px '+F;const w=k.measureText(s).width;if(w>max){f*=max/w;k.font=b+f+'px '+F}k.fillText(s,x,y)};
 // romanised names for the main streets (official spelling); smaller streets show Chinese only
 const EN={復興路:'Fuxing Rd.',建成路:'Jiancheng Rd.',振興路:'Zhenxing Rd.',樂業路:'Leye Rd.',樂業一路:'Leye 1st Rd.',樂業二路:'Leye 2nd Rd.',樂業南路:'Leye S. Rd.',大智路:'Dazhi Rd.',大智北路:'Dazhi N. Rd.',忠孝路:'Zhongxiao Rd.',進德路:'Jinde Rd.',進德北路:'Jinde N. Rd.',東光路:'Dongguang Rd.',東光園路:'Dongguangyuan Rd.',自由路:'Ziyou Rd.',建國路:'Jianguo Rd.',臺灣大道:'Taiwan Blvd.',南京路:'Nanjing Rd.',南京東路:'Nanjing E. Rd.',精武路:'Jingwu Rd.',旱溪街:'Hanxi St.',旱溪東路:'Hanxi E. Rd.',旱溪西路:'Hanxi W. Rd.',公園東路:'Gongyuan E. Rd.',公園路:'Gongyuan Rd.',雙十路:'Shuangshi Rd.',三民路:'Sanmin Rd.',中山路:'Zhongshan Rd.',成功路:'Chenggong Rd.',光復路:'Guangfu Rd.',復興東路:'Fuxing E. Rd.',進化路:'Jinhua Rd.',十甲路:'Shijia Rd.',育英路:'Yuying Rd.',長福路:'Changfu Rd.',建德街:'Jiande St.',大興街:'Daxing St.',大勇街:'Dayong St.',大振街:'Dazhen St.',泉源街:'Quanyuan St.',信義街:'Xinyi St.',和平街:'Heping St.'};
 const en=n=>{const m=n.match(/^(.*?)([一二三四五六七八])段$/);const b=m?m[1]:n;return EN[b]?EN[b].replace(/\.?$/,'.')+(m?' Sec. '+('一二三四五六七八'.indexOf(m[2])+1):''):''};
 const ALLEY=n=>/[巷弄]$/.test(n)&&n.length<13;
 const NAMES=new Map(),plateUV=n=>{if(NAMES.has(n))return NAMES.get(n);const e=en(n),lane=ALLEY(n),u=cell(...(lane?[150,38]:[222,55]),(k,w,h)=>{k.fillStyle='#0b6b41';k.fillRect(-2,-2,w+4,h+4);k.strokeStyle='#f3f5f2';k.lineWidth=2.5;k.strokeRect(4,4,w-8,h-8);if(e){fit(k,n,w/2,20,30,w-22,'#fff');fit(k,e,w/2,42,15,w-22,'#fff','')}else fit(k,n,w/2,h/2+1,lane?22:35,w-(lane?14:22),'#fff')});NAMES.set(n,u);return u};
 const RED='#c8181e',BLU='#0f4fa0',rnd2=(k,w)=>{k.fillStyle='#f4f4f1';k.beginPath();k.arc(w/2,w/2,w/2-1,0,7);k.fill()},ring=(k,w,t=13)=>{rnd2(k,w);k.strokeStyle=RED;k.lineWidth=t;k.beginPath();k.arc(w/2,w/2,w/2-t/2-2,0,7);k.stroke()};
 const arrow=(k,P,w=11)=>{k.strokeStyle=k.fillStyle='#fff';k.lineWidth=w;k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.stroke();const a=P[P.length-2],b=P[P.length-1],t=Math.atan2(b[1]-a[1],b[0]-a[0]);k.save();k.translate(...b);k.rotate(t);k.beginPath();k.moveTo(w*1.7,0);k.lineTo(-w*.5,-w*1.5);k.lineTo(-w*.5,w*1.5);k.fill();k.restore()};
 const tri=(k,w,up=1)=>{const P=up?[[w/2,6],[w-4,w-12],[4,w-12]]:[[4,10],[w-4,10],[w/2,w-6]];k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.closePath();k.lineJoin='round';k.fillStyle='#f6f6f2';k.fill();k.lineWidth=11;k.strokeStyle=RED;k.stroke()};
 const walkman=(k,x,y,s,c)=>{k.save();k.translate(x,y);k.scale(s,s);k.strokeStyle=k.fillStyle=c;k.lineCap='round';k.beginPath();k.arc(1,-17,4.2,0,7);k.fill();const L=(w,P)=>{k.lineWidth=w;k.beginPath();P.forEach((p,i)=>k[i?'lineTo':'moveTo'](...p));k.stroke()};L(6,[[0,-9],[-1,3]]);L(3.6,[[0,-9],[7,-2],[10,-4]]);L(3.6,[[0,-9],[-7,-3],[-8,3]]);L(4,[[-1,3],[6,11],[8,20]]);L(4,[[-1,3],[-4,12],[-10,19]]);k.restore()};
 const SG={sp50:['c',k=>{ring(k,128);fit(k,'50',64,68,62,90,'#111')}],sp40:['c',k=>{ring(k,128);fit(k,'40',64,68,62,90,'#111')}],
  nopark:['c',k=>{k.fillStyle=RED;k.beginPath();k.arc(64,64,63,0,7);k.fill();k.fillStyle=BLU;k.beginPath();k.arc(64,64,49,0,7);k.fill();k.strokeStyle=RED;k.lineWidth=12;k.beginPath();k.moveTo(28,28);k.lineTo(100,100);k.stroke()}],
  noentry:['c',k=>{k.fillStyle=RED;k.beginPath();k.arc(64,64,63,0,7);k.fill();k.fillStyle='#fff';k.fillRect(20,52,88,24)}],
  oneway:['w',k=>{k.fillStyle=BLU;k.fillRect(-2,-2,200,132);k.strokeStyle='#fff';k.lineWidth=3;k.strokeRect(5,5,182,54);arrow(k,[[26,32],[150,32]],15);}],
  cross:['s',k=>{k.fillStyle=BLU;k.fillRect(-2,-2,132,132);k.fillStyle='#fff';k.beginPath();k.moveTo(64,14);k.lineTo(118,112);k.lineTo(10,112);k.fill();walkman(k,64,76,1.5,'#111');k.fillStyle='#111';for(let i=0;i<4;i++)k.fillRect(28+i*20,104,11,5)}],
  yield:['t',k=>{tri(k,128,0);fit(k,'讓',64,48,38,60,RED)}],school:['t',k=>{tri(k,128);walkman(k,52,78,1.25,'#111');walkman(k,77,82,1.0,'#111')}],
  stop:['o',k=>{k.fillStyle=RED;k.fillRect(-2,-2,132,132);k.strokeStyle='#f6f6f2';k.lineWidth=5;k.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;k[i?'lineTo':'moveTo'](64+Math.cos(a)*61,64+Math.sin(a)*61)}k.closePath();k.stroke();fit(k,'停',64,67,70,90,'#f6f6f2')}],
  slow:['c',k=>{ring(k,128,11);fit(k,'慢',64,66,58,90,'#111')}],moto:['s',k=>{k.fillStyle=BLU;k.fillRect(-2,-2,132,132);fit(k,'機慢車',64,38,34,112,'#fff');fit(k,'兩段左轉',64,84,28,112,'#fff')}]};
 const SU={};for(const n in SG)SU[n]=cell(SG[n][0]==='w'?192:128,SG[n][0]==='w'?64:128,SG[n][1]);
 // big guide sign ahead of a signalled junction: road ahead, left and right
 const guideUV=(l,s,r)=>cell(320,160,k=>{const w=400,h=200;k.scale(.8,.8);k.fillStyle='#0b6b41';k.fillRect(-2,-2,w+4,h+4);k.strokeStyle='#f3f5f2';k.lineWidth=4;k.beginPath();k.roundRect(7,7,w-14,h-14,10);k.stroke();const cx=w/2;arrow(k,[[cx,178],[cx,82]],13);if(l)arrow(k,[[cx,138],[cx-52,138]],13);if(r)arrow(k,[[cx,138],[cx+52,138]],13);
  const nm=(t,x,y,m)=>{fit(k,t,x,y,30,m,'#fff');const e=en(t);if(e)fit(k,e,x,y+26,16,m,'#fff','')};if(s)nm(s,cx,30,230);if(l)nm(l,72,128,112);if(r)nm(r,w-72,128,112)});
 // ---- collect quads per 120 m cell ----
 const CE=new Map(),STK=[],BACK=new THREE.Color(0x9a9fa2);
 const board=(uv,x,y,z,ry,w,h,both=false,shape='r')=>{if(!uv)return;const key=Math.floor(x/120)+','+Math.floor(z/120);let g=CE.get(key);if(!g)CE.set(key,g={p:[],n:[],u:[],bp:[],bn:[]});const c=Math.cos(ry),s=Math.sin(ry),P=(ox,oy,oz)=>[x+c*ox+s*oz,y+oy,z-s*ox+c*oz];
  // outline of the plate in unit coordinates
  const O=shape==='c'?Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8)*.5,Math.sin(i*Math.PI/8)*.5]):shape==='o'?Array.from({length:8},(_,i)=>[Math.cos((i+.5)*Math.PI/4)*.54,Math.sin((i+.5)*Math.PI/4)*.54]):shape==='t'?[[-.5,-.42],[.5,-.42],[0,.48]]:shape==='v'?[[-.5,.43],[0,-.48],[.5,.43]]:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
  const put=(o,nx,f)=>{for(let i=1;i<O.length-1;i++){const T=nx>0?[O[0],O[i],O[i+1]]:[O[0],O[i+1],O[i]];T.forEach(([a,b])=>{const q=P(a*w,b*h,o);if(f){g.p.push(...q);g.n.push(s*nx,0,c*nx);const uu=nx>0?a+.5:.5-a;g.u.push(uv[0]+(uv[2]-uv[0])*uu,uv[1]+(uv[3]-uv[1])*(b+.5))}else{g.bp.push(...q);g.bn.push(s*nx,0,c*nx)}})}};
  put(.012,1,true);put(-.012,-1,both)};
 const freeAt=(x,z,m=.4)=>{const L=BGRID.get(gkey(x,z));return!(L&&L.some(b=>x>b.bb[0]-m&&x<b.bb[1]+m&&z>b.bb[2]-m&&z<b.bb[3]+m&&inPoly(x,z,b.poly)))&&!inHand(x,z)};
 const near=(L,x,z,d)=>L.some(p=>Math.abs(p[0]-x)<d&&Math.abs(p[1]-z)<d),LG=new Map(),lk=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);[...LAMPS,...TREES,...KERBOX,...SIGH.map(h=>h.pole)].forEach(p=>{const k=lk(p[0],p[1]);(LG.get(k)||LG.set(k,[]).get(k)).push(p)});
 const clear=(x,z,d=1)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=LG.get((Math.floor(x/20)+a)+','+(Math.floor(z/20)+b));if(L&&near(L,x,z,d))return false}return true};
 // inside another road's surface?
 const onRoad=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=RSEG.get((Math.floor(x/30)+a)+','+(Math.floor(z/30)+b));if(L)for(const s of L){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l2));if(Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<s.w/2+.2)return true}}return false};
 const stake=(x,z,h)=>{STK.push([x,z,h]);const k=lk(x,z);(LG.get(k)||LG.set(k,[]).get(k)).push([x,z]);col(x-.08,x+.08,z-.08,z+.08,0,h)};
 const MAINN=n=>n&&!/[巷弄橋]|道路|停車|通道/.test(n)&&/[路街道]/.test(n)&&n.length<9;
 // 1. road names. At signals: on the mast arm of each approach, showing the street being crossed
 SIGH.forEach(h=>{const x=h.j.ways.map(r=>r.n).find(n=>MAINN(n)&&n!==h.r.n)||(MAINN(h.r.n)?h.r.n:null);if(!x)return;const uv=plateUV(x),f=Math.min(1.75,h.arm[1]*.42),c=Math.cos(h.arm[0]),s=Math.sin(h.arm[0]);board(uv,h.pole[0]+s*f,6.05+f*.02,h.pole[1]+c*f,h.head[2],1.7,.42,true)});
 //    elsewhere: a post on one corner with a double-sided plate along each street
 await LOAD.each([...JN.values()],j=>{const E=kitArea(j.p[0],j.p[1]);if(j.heads||j.sig&&!E||j.n<2||!E&&!inTraffic(j.p[0],j.p[1])||inHand(j.p[0],j.p[1]))return;const by=new Map();j.ways.forEach(r=>{if(MAINN(r.n)&&!by.has(r.n))by.set(r.n,r)});
  // 東區、中區: alleys get their own small plate at the mouth
  if(E&&by.size<2)j.ways.forEach(r=>{if(ALLEY(r.n)&&!by.has(r.n))by.set(r.n,r)});if(by.size<2)return;const D=[...by].slice(0,2).map(([n,r])=>{const i=r.p.findIndex(p=>jk(p)===jk(j.p)),q=r.p[i+1]||r.p[i-1],L=Math.hypot(q[0]-j.p[0],q[1]-j.p[1])||1;return{n,w:r.w,u:[(q[0]-j.p[0])/L,(q[1]-j.p[1])/L]}});
  const cr=D[0].u[0]*D[1].u[1]-D[0].u[1]*D[1].u[0];if(Math.abs(cr)<(E?.3:.5))return;const CN=[[1,1],[1,-1],[-1,1],[-1,-1]];for(const[a,b,ex]of E?[0,.8,1.8,3].flatMap(e=>CN.map(c=>[...c,e])):CN.map(c=>[...c,0])){// corner at the crossing of the two kerb lines
   const o0=(D[1].w/2+.7+ex)*a/Math.abs(cr),o1=(D[0].w/2+.7+ex)*b/Math.abs(cr),x=j.p[0]+D[0].u[0]*o0+D[1].u[0]*o1,z=j.p[1]+D[0].u[1]*o0+D[1].u[1]*o1;if(!freeAt(x,z)||!clear(x,z,.7)||onRoad(x,z)||kitArea(x,z)&&onGap(x,z,.2))continue;
   stake(x,z,2.95);D.forEach((d,i)=>{const uv=plateUV(d.n),sd=i?b:a;board(uv,x+d.u[0]*sd*.52,2.75-i*.27,z+d.u[1]*sd*.52,Math.atan2(-d.u[1],d.u[0]),1.0,.25,true)});break}});
 //    bus stops of 中區 (kit/bus_stops.js): blue plate on a pole, readable from both directions along the footway
 {const SN=new Map(),su=n=>SN.get(n)||SN.set(n,cell(192,150,(k,w,h)=>{k.fillStyle='#14549a';k.fillRect(-2,-2,w+4,h+4);k.fillStyle='#f4f6f7';k.fillRect(6,62,w-12,h-68);k.beginPath();k.roundRect(16,12,44,38,7);k.fill();k.fillStyle='#14549a';k.fillRect(22,18,32,15);k.fillRect(22,37,7,5);k.fillRect(47,37,7,5);fit(k,'公車站',122,24,28,112,'#fff');fit(k,'BUS STOP',122,48,15,112,'#fff');const m=n.match(/^(.*?)\s*(\(.*\))$/);if(m){fit(k,m[1],w/2,88,30,w-22,'#16324f');fit(k,m[2],w/2,122,20,w-22,'#16324f','')}else fit(k,n,w/2,102,32,w-22,'#16324f')})).get(n);
  BSTOP.forEach(([x,z,ry,n])=>{board(su(n),x-Math.sin(ry)*.43,2.45,z-Math.cos(ry)*.43,ry+Math.PI/2,.78,.61,true);STK.push([x,z,2.8]);col(x-.06,x+.06,z-.06,z+.06,0,2.8)})}
 // 2. regulatory signs along the kerb, facing oncoming drivers
 const USED={},sign=(kinds,x,z,ry,tight)=>{if(!freeAt(x,z,tight?.2:.4)||!clear(x,z,tight?.6:1.1)||onRoad(x,z)||kitArea(x,z)&&onGap(x,z,.2))return false;let y=2.95;kinds.forEach(k=>{const t=SG[k][0],w=t==='w'?.9:.6,h=t==='w'?.3:.6;USED[k]=(USED[k]||0)+1;board(SU[k],x+Math.sin(ry)*.045,y-h/2,z+Math.cos(ry)*.045,ry,w,h,false,t==='c'?'c':t==='o'?'o':t==='t'?(k==='yield'?'v':'t'):'r');y-=h+.05});stake(x,z,3);return true};
 // 東區、中區: a sign says what comes next on this street: hook turn before wide signals, crosswalk before other junctions, children near a school
 const school=(x,z)=>SCHOOLS.some(q=>q.some(([a,b])=>Math.hypot(a-x,b-z)<45)||inPoly(x,z,q));
 const ahead=(p,i,s,big,r,x,z,h)=>{let d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])-s,j=null;for(let q=i;q<p.length&&d<70;q++){const c=JN.get(jk(p[q]));if(c&&c.n>=2&&c.ways.some(w=>w!==r&&w.w>=6.5)){j=c;break}if(q+1<p.length)d+=Math.hypot(p[q+1][0]-p[q][0],p[q+1][1]-p[q][1])}
  return school(x,z)?['school',...(big?['sp40']:[])]:j&&j.heads&&r.w>=14?['moto']:j&&!j.sig&&d<45?['cross']:h<.55?['nopark']:[big?'sp50':'slow']};
 //    minor street meeting a main one without signals: 讓 for a named street, 停 for an alley
 JN.forEach(j=>{if(j.sig||j.n<2||!kitArea(...j.p)||inHand(...j.p))return;const top=j.ways.reduce((a,b)=>b.w>a.w?b:a);if(!MAJOR.has(top.t))return;
  j.ways.forEach(r=>{if(MAJOR.has(r.t)||!CARROAD.has(r.t)||r.n===top.n)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));for(const k of r.o?[i-1]:[i-1,i+1]){const q=r.p[k];if(!q)continue;const L=Math.hypot(j.p[0]-q[0],j.p[1]-q[1]),R=top.w/2+2.2;if(L<R+4)continue;const ux=(j.p[0]-q[0])/L,uz=(j.p[1]-q[1])/L;
   for(const e of[0,1.5,3,4.5,6])if(sign([ALLEY(r.n||'')||!r.n?'stop':'yield'],j.p[0]-ux*(R+e)-uz*(r.w/2+.5),j.p[1]-uz*(R+e)+ux*(r.w/2+.5),Math.atan2(-ux,-uz),true))break}})});
 await LOAD.each(RD,r=>{if(!CARROAD.has(r.t)||r.t==='service')return;const[mx,mz]=cen(r.p),E=kitArea(mx,mz);if(!E&&!inTraffic(mx,mz))return;const big=MAJOR.has(r.t);
  for(const dir of r.o?[1]:[1,-1]){const p=dir>0?r.p:[...r.p].reverse();let cum=0,next=16+kh(p[0][0],p[0][1])*8,k=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
    while(next<cum+L){const s=next-cum,o=r.w/2+.5,x=a[0]+ux*s+nx*o,z=a[1]+uz*s+nz*o,ry=Math.atan2(-ux,-uz),h=kh(x,z);const set=k===0?(r.o&&!big?['oneway','nopark']:big?[r.w>=14?'sp50':'sp40','nopark']:h<.35?['slow']:['nopark']):h<.3?['nopark']:h<.45&&r.w>=14?['moto']:h<.6?['cross']:h<.68&&!big?['school']:h<.8?[big?'sp50':'slow']:null;
     if(set)sign(E&&k?ahead(p,i,s,big,r,x,z,h):set,x,z,ry);k++;next+=big?80:105}cum+=L}
   // no-entry at the far end of a one-way street, facing drivers who would turn in against the flow
   if(r.o&&!big&&cum>40){const e=r.p[r.p.length-1],f=r.p[r.p.length-2],L=Math.hypot(e[0]-f[0],e[1]-f[1])||1,ux=(e[0]-f[0])/L,uz=(e[1]-f[1])/L,R=(JN.get(jk(e))||{w:7}).w/2+3;if(L>R+2)sign(['noentry'],e[0]-ux*R-uz*(r.w/2+.5),e[1]-uz*R+ux*(r.w/2+.5),Math.atan2(ux,uz))}}});
 // 3. overhead guide signs on the wide approaches, 45–70 m before the signals
 const GP=[],GUV=new Map();await LOAD.each(SIGH,h=>{if(h.r.w<(kitArea(...h.j.p)?10:14)||GP.length>=40)return;const j=h.j,i=h.r.p.findIndex(p=>jk(p)===jk(j.p));const c=Math.cos(h.head[2]),s=Math.sin(h.head[2]),ux=-s,uz=-c;// heading of this approach
  let l=null,rr=null,st=null;j.ways.forEach(w=>{if(!MAINN(w.n))return;const k=w.p.findIndex(p=>jk(p)===jk(j.p));for(const q of[w.p[k-1],w.p[k+1]]){if(!q)continue;const L=Math.hypot(q[0]-j.p[0],q[1]-j.p[1])||1,dx=(q[0]-j.p[0])/L,dz=(q[1]-j.p[1])/L,dt=dx*ux+dz*uz,cr=ux*dz-uz*dx;if(dt>.7)st=st||w.n;else if(Math.abs(dt)<.7){if(cr>0)rr=rr||w.n;else l=l||w.n}}});
  if(!l&&!rr)return;const nx=-uz,nz=ux,B=52,x=h.pole[0]-ux*B,z=h.pole[1]-uz*B;
  // the approach must still be the same straight road there
  const on=h.r.p.some((q,k)=>{if(!k)return false;const a=h.r.p[k-1],dx=q[0]-a[0],dz=q[1]-a[1],l2=dx*dx+dz*dz||1,px=x-nx*(h.r.w/2+1.1),pz=z-nz*(h.r.w/2+1.1),t=((px-a[0])*dx+(pz-a[1])*dz)/l2;return t>0&&t<1&&Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)<1.2});
  if(!on||!freeAt(x,z)||onRoad(x,z)||kitArea(x,z)&&onGap(x,z,.2)||GP.some(g=>Math.hypot(g.x-x,g.z-z)<120))return;const gk=[l,st,rr].join(),uv=GUV.get(gk)||guideUV(l,st,rr);if(!uv)return;GUV.set(gk,uv);GP.push({x,z,ry:Math.atan2(-nx,-nz)});board(uv,x-nx*3.3-ux*.16,6.35,z-nz*3.3-uz*.16,h.head[2],3.4,1.7);col(x-.2,x+.2,z-.2,z+.2,0,7)});
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=ANISO;
 // retro-reflective sheeting: a little self-light after dark
 const sm=QN==='low'?new THREE.MeshLambertMaterial({map:tex}):new THREE.MeshStandardMaterial({map:tex,roughness:.5});TXTM.push(sm);const bm=new THREE.MeshLambertMaterial({color:BACK});
 for(const g of CE.values())for(const[p,n,u,m]of[[g.p,g.n,g.u,sm],[g.bp,g.bn,null,bm]]){if(!p.length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(u)q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const o=new THREE.Mesh(q,m);o.receiveShadow=true;S.add(o)}
 const pg=mergeG(poleRun([[0,0,0,.032],[0,1,0,.032]],0xc9cdcf,7),['position','normal','color']);inst(pg,lampM,STK,(p,i,m)=>{M4.compose(V.set(p[0],.1,p[1]),Q.identity(),SC.set(1,p[2],1));m.setMatrixAt(i,M4)},true,{r1:QN==='high'?300:160});
 const gg=mergeG([...poleBase(),...poleRun([[0,.16,0,.17],[0,7.3,0,.12]],POLEC,8),...poleRun([[0,6.9,0,.08],[0,6.9,5,.06]],POLEC,8),...poleRun([[0,6.0,0,.07],[0,6.0,5,.05]],POLEC,8)],['position','normal','color']);if(GP.length){const m=new THREE.InstancedMesh(gg,lampM,GP.length);GP.forEach((p,i)=>{Q.setFromAxisAngle(UP,p.ry);m.setMatrixAt(i,M4.compose(V.set(p.x,0,p.z),Q,SC.set(1,1,1)))});m.castShadow=true;S.add(m)}
 window.__signs={used:USED,names:NAMES.size,stakes:STK.length,guides:GP,atlas:ay+ah,cv,STK}}
