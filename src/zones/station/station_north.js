// ---------- 臺中車站 2F 東側：通往大智北路的通道、7-ELEVEN 與鐵鹿大街 2F 四家店、洗手間、停車場電梯、3 號與 4 號出口 ----------
// Called by station_hall.js with its geometry collector (K), so everything here shares its materials, sign atlas and baked light map.
// Plan: TRA 2F drawing (12 m grid) and the 鐵鹿大街 floor guide; sources in refs/station_hall_SOURCES.md. World coordinates.
//   passage x 197.5 → 244, z 50–57.6 · shop row F1–F4 z 31.6–38.6 facing the walkway z 27.5–31.6 · 7-ELEVEN (F5) on the corner
//   slanted corridor parallel to 大智北路 · exit 3 well x 203–217 · bridge over the road z 50.4–55.4 · exit 4 hall x 270–299
function stationNorth(K){const{Y,CH,M,MT,UNLIT,cv,speck,rr,Q4,B,up,down,post,prism,rrect,spot,put,print,patch,T1,plate,hang,wall,wallW,win,rail,bank,hyd,cam2,seat,exS,COLS,WHT,BLK,YEL,lowQ,SE,props}=K;
 const SL=-.441,L1=z=>243.4+SL*(z-31.6),L2x=z=>231.4+SL*(z-57.6),RX=z=>z<33.5?251.7:251.7+SL*(z-33.5),SB=L2-1;// slanted edges: shop side, south arm, road side; SB: underside of the slab
 // ---- materials only used here
 const tWood=cv(512,512,(k,w)=>{for(let i=0;i<8;i++){const v=rr()*16;k.fillStyle=`rgb(${104+v},${68+v*.8},${44+v*.6})`;k.fillRect(i*64,0,64,w);for(let j=0;j<26;j++){k.fillStyle=`rgba(${rr()<.6?'52,30,16':'160,112,76'},${.05+rr()*.12})`;k.fillRect(i*64+rr()*60,rr()*w*.4,1+rr()*2,w*(.3+rr()*.7))}k.fillStyle='rgba(30,16,8,.75)';k.fillRect(i*64,0,2,w)}});tWood.repeat.set(1/1.6,1/2.6);
 const tPave=cv(512,512,(k,w)=>{for(let j=0;j<8;j++)for(let i=0;i<4;i++){const v=rr()*22;k.fillStyle=`rgb(${132+v},${130+v},${125+v})`;k.fillRect(i*128-(j%2)*64,j*64,128,64);if(j%2&&!i)k.fillRect(448,j*64,64,64)}speck(k,w,w,5000,.2);k.fillStyle='rgba(70,68,64,.8)';for(let j=0;j<8;j++){k.fillRect(0,j*64,w,2);for(let i=0;i<4;i++)k.fillRect((i*128+(j%2)*64)%512,j*64,2,64)}});tPave.repeat.set(1/2.4,1/2.4);
 MT.nfloor=M(0xe4e0d8,{map:MT.floor.map,roughness:.4,envMapIntensity:0},lowQ?null:'north');MT.pave=M(0xffffff,{map:tPave,roughness:.85});MT.wood=M(0xffffff,{map:tWood,roughness:.5});MT.green=M(0x0c7a48,{roughness:.5});
 // ---- helpers for the slanted parts
 // floor / ceiling between two edges given as x(z), cut into strips so the light map stays even
 const strip=(n,z0,z1,xl,xr,y,dn=false,step=2.6)=>{const N=Math.max(1,Math.ceil((z1-z0)/step));for(let i=0;i<N;i++){const a=z0+(z1-z0)*i/N-SE,b=z0+(z1-z0)*(i+1)/N+SE,p=[xl(b),xr(b),xr(a),xl(a)],zz=[b,b,a,a],v=p.map((x,j)=>[x,y,zz[j]]),uv=p.flatMap((x,j)=>[x,-zz[j]]);dn?Q4(n,v[3],v[2],v[1],v[0],[3,2,1,0].flatMap(j=>[uv[j*2],uv[j*2+1]])):Q4(n,...v,uv)}};
 const seg=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return{l,u:[dx/l,dz/l],n:[-dz/l,dx/l],f:{cx:a[0],cz:a[1],ax:dx/l,az:dz/l}}};
 // upright slab along a→b, th thick
 const OW=(n,a,b,y0,y1,th=.12,lid=true)=>{const{l,n:m}=seg(a,b),h=th/2,P=(p,s,y)=>[p[0]+m[0]*h*s,y,p[1]+m[1]*h*s],q=(p,r,s)=>Q4(n,P(p,s,y0),P(r,s,y0),P(r,s,y1),P(p,s,y1),[0,y0,l,y0,l,y1,0,y1]);q(a,b,1);q(b,a,-1);
  for(const[p,s]of[[b,1],[a,-1]])Q4(n,P(p,s,y0),P(p,-s,y0),P(p,-s,y1),P(p,s,y1),[0,y0,th,y0,th,y1,0,y1]);if(lid){Q4(n,P(a,1,y1),P(b,1,y1),P(b,-1,y1),P(a,-1,y1),[0,0,l,0,l,th,0,th]);Q4(n,P(a,-1,y0),P(b,-1,y0),P(b,1,y0),P(a,1,y0),[0,0,l,0,l,th,0,th])}};
 const pane=(a,b,y0,y1)=>Q4('glass',[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]);
 const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],solid=(a,b,y0,y1,w=.1)=>{const s=seg(a,b);ocol(s.f,0,s.l,-w,w,y0,y1)};
 const railO=(a,b,h=1.15)=>{pane(a,b,Y+.1,Y+h-.05);OW('steel',a,b,Y+h-.05,Y+h,.07);OW('steel',a,b,Y,Y+.08,.07);const n=Math.max(1,Math.round(seg(a,b).l/1.8));for(let i=0;i<=n;i++){const p=at(a,b,i/n);post('steel',p[0],p[1],.03,Y,Y+h)}solid(a,b,L2-.3,Y+h+.1)};
 // tall window wall: low sill, white mullions, glass up to the lintel
 const winO=(a,b,y0=Y,y1=CH-.35,sill=.9)=>{const n=Math.max(1,Math.round(seg(a,b).l/1.6));OW('tile',a,b,y0,y0+sill,.16);OW('white',a,b,y1,y1+.1,.14);OW('white',a,b,y0+sill,y0+sill+.05,.2);if(y1-y0>2.6)OW('white',a,b,y0+2.35,y0+2.41,.1);pane(a,b,y0+sill,y1);for(let i=0;i<=n;i++){const p=at(a,b,i/n);post('white',p[0],p[1],.045,y0+sill,y1)}solid(a,b,y0-.3,y1)};
 // concrete slab edge seen from the street
 const edge=(a,b)=>OW('conc',a,b,SB-.1,Y+.12,.3);

 // ---- floors, soffit, ceiling
 const c=x=>()=>x,ZP0=50,ZP1=57.6,ZN=27.5,ZS=69;
 strip('nfloor',ZP0,68.3,c(197.5),c(203.2),Y);strip('nfloor',ZP0,ZP1,c(203.2),c(218),Y);strip('nfloor',ZP0,ZP1,c(218),c(232),Y);strip('nfloor',ZP0,ZP1,c(232),RX,Y);
 strip('nfloor',44.3,ZP0,c(222),c(228.4),Y);
 strip('pave',26.7,31.6,c(197.5),c(206),Y);strip('pave',ZN,31.6,c(206),c(222),Y);strip('pave',ZN,31.6,c(222),c(238),Y);strip('pave',ZN,31.6,c(238),c(251.7),Y);strip('pave',31.6,33.5,L1,RX,Y,false,2);strip('pave',33.5,ZP0,L1,RX,Y);strip('pave',ZP1,ZS,L2x,RX,Y);
 // underside: shops, passage, corridor (the road side stays clear of the carriageway)
 for(const[a,b,l,r]of[[ZN,33.5,c(206),c(228)],[ZN,33.5,c(228),RX],[33.5,ZP1,c(206),c(228)],[33.5,ZP1,c(228),RX],[ZP1,ZS,L2x,RX]])strip('conc',a,b,l,r,SB,true,5);
 for(const[a,b,l,r]of[[26.7,31.6,c(197.9),c(206)],[ZN,31.6,c(206),c(228)],[ZN,31.6,c(228),c(251.7)],[31.6,ZP0,L1,RX],[ZP0,ZP1,c(197.9),c(218)],[ZP0,ZP1,c(218),RX],[44.3,ZP0,c(222),c(228.4)],[ZP1,68.3,c(197.9),c(218)],[ZP1,ZS,L2x,RX]])strip('panel',a,b,l,r,CH,true);
 // dark beams with downlights, along the tracks (photo of the passage and of exit 4)
 const beam=(z,x0,x1,sp=2.2)=>{if(x1-x0<1)return;B('dark',x0,x1,CH-.24,CH-.06,z-.34,z+.34);for(let x=x0+.9;x<x1-.3;x+=sp)spot(x,z,CH-.245)};
 for(const z of[51.3,53.8,56.3]){beam(z,198,222);beam(z,222.2,RX(z)-.4)}for(const z of[59,61.6,64.2])beam(z,198,217);beam(29.4,198,251);
 for(let z=33.4;z<49.5;z+=2.6)beam(z,L1(z)+.3,RX(z)-.3,2.4);for(let z=59.2;z<68.8;z+=2.6)beam(z,L2x(z)+.3,RX(z)-.3,2.4);beam(47,222.6,228,1.8);
 // edges and balustrades
 const R=z=>[RX(z),z],LL=z=>[L2x(z),z];
 edge([206,ZN-.05],[251.75,ZN-.05]);edge([251.75,ZN],[251.75,33.5]);edge(R(33.5),R(50.4));edge(R(55.4),R(ZS));edge(R(ZS),LL(ZS));edge(LL(ZS),LL(ZP1));edge([231.4,ZP1+.05],[217.3,ZP1+.05]);
 rail(206,251.7,ZN,ZN+.1);railO([251.6,ZN+.1],[251.6,33.5]);railO([RX(33.5)-.1,33.5],[RX(50.4)-.1,50.4]);railO([RX(55.4)-.1,55.4],[RX(ZS)-.1,ZS]);railO([RX(ZS),ZS-.1],[L2x(ZS),ZS-.1]);railO([L2x(ZS)+.1,ZS],[L2x(ZP1)+.1,ZP1]);
 rail(203.2,231.4,ZP1-.05,ZP1+.05);rail(203.2,206.6,65.75,65.85);
 wall('tile',197.5,203.3,68.3,68.5);wall('tile',203.2,203.4,65.8,68.4);
 // columns: 12 m grid inside, round ones along the road side as on the plan
 for(const[x,z]of[[198.4,57.9],[221.5,57.2]]){B('conc',x-.42,x+.42,Y,CH+.1,z-.42,z+.42,'pyny');B('steel',x-.432,x+.432,Y,Y+.1,z-.432,z+.432,'ny');COLS.push([x,z,.42]);col(x-.42,x+.42,z-.42,z+.42,L2,CH)}
 for(const z of[29.2,38.6,47.8,58.6,66.6]){const x=RX(z)-.75;prism('conc',rrect(x-.38,x+.38,z-.38,z+.38,.38,3),Y,CH,false);prism('steel',rrect(x-.392,x+.392,z-.392,z+.392,.392,3),Y,Y+.1);col(x-.33,x+.33,z-.33,z+.33,L2,CH)}
 // supports down to the street
 for(const[x,z]of[[210,33],[222,33],[234,33],[246.5,30],[210,49],[222,49],[234,49],[240.5,49],[229.5,66.5],[222,57]]){prism('conc',rrect(x-.5,x+.5,z-.5,z+.5,.5,3),0,SB,false);col(x-.45,x+.45,z-.45,z+.45,0,SB)}

 // ---- walkable floor and camera ceiling (ymax: ignored from the platforms above)
 const wf=(f,...a)=>{walkFloor(f,...a,L2,null,L2+4.1);WALK[WALK.length-1].ymax=11.5},F0={cx:0,cz:0,ax:1,az:0};
 wf(F0,205,234,ZP0,ZP1);wf(F0,234,RX(55),ZP0,ZP1);wf(F0,205,251.7,ZN,31.6);wf(F0,222,228.4,44.3,ZP0+.1);wf(F0,228.4,239.6,40.2,ZP0+.1);wf(F0,205,243.4,31.5,38.6);
 {const s=seg([L1(31.6),31.6],[L1(ZP1),ZP1]),w=(251.7-L1(33.5))*Math.abs(s.u[1])+.05;const f={...s.f};const o1=-w;wf(f,-2,s.l+13,o1,.05)}// corridor frame: t runs down the slant, o < 0 toward the road
 wf(F0,238,280,50.4,55.5);wf(F0,243,251.7,31.4,36);wf(F0,270,279.1,55.3,64.2);

 // ---- passage, north side: enquiry window, cash machines, vending machines, lockers
 wallW('mint',197.5,204.6,49.8,50,[[198.6,203.6]]);win('z',50,198.6,203.6,1);plate([['旅客服務中心','Information Center',WHT],['無障礙專用窗口','Disabled Only',WHT]],201.1,L2+2.85,50.04,5.4,.55,'pz');CLERKS.push([199.9,48.9,0,L2],[202.3,48.9,0,L2]);
 down('panel',197.5,204.6,46.6,49.8,CH-.3);B('panel',197.5,204.6,Y,CH,46.4,46.6);B('panel',204.4,204.6,Y,CH,46.6,49.8);up('nfloor',197.5,204.4,46.6,49.8,Y);for(const x of[199,201.4])down('lamp',x,x+1.2,47.6,48.2,CH-.31);for(let i=0;i<3;i++)B(['white','mint','white'][i],198+i*2.1,199.7+i*2.1,Y,Y+1.9,46.6,47);
 wall('tile',204.6,222.1,49.8,50);
 const atm=patch(.8,1.7,(k,w,h)=>{k.fillStyle='#0f7a5a';k.fillRect(0,0,w,h);k.fillStyle='#e9ecec';k.fillRect(.05,.34,w-.1,1.0);k.fillStyle='#10202c';k.fillRect(.12,.42,.42,.32);k.fillStyle='#3c8fd0';k.fillRect(.14,.44,.38,.28);T1(k,'請插入金融卡',.33,.58,.05,'#fff','center');T1(k,'ATM',w/2,.14,.15,'#fff','center');T1(k,'自動櫃員機',w/2,.27,.07,'#d8f3e8','center');k.fillStyle='#2b3136';k.fillRect(.6,.44,.12,.05);k.fillRect(.6,.56,.12,.12);k.fillRect(.14,.86,.3,.05);k.fillStyle='#b9c0c3';for(let i=0;i<12;i++)k.fillRect(.5+(i%3)*.075,.86+(i/3|0)*.07,.06,.05);k.fillStyle='#0b5c43';k.fillRect(0,1.45,w,.25)});
 for(const x of[206.4,207.5]){B('white',x-.42,x+.42,Y,Y+1.8,50,50.55);print(atm,x,Y+.93,50.556,.8,1.7,'pz');col(x-.42,x+.42,50,50.6,L2,Y+1.8)}
 const vend=(bg,seedy)=>patch(1,1.8,(k,w,h)=>{k.fillStyle=bg;k.fillRect(0,0,w,h);k.fillStyle='#f6fbff';k.fillRect(.06,.1,w-.12,1.02);for(let r=0;r<4;r++){for(let i=0;i<8;i++){k.fillStyle=`hsl(${(i*47+r*83+seedy*31)%360},${55+rr()*30}%,${38+rr()*22}%)`;k.fillRect(.1+i*.103,.15+r*.25,.065,.16);k.fillStyle='rgba(255,255,255,.6)';k.fillRect(.112+i*.103,.18+r*.25,.02,.1)}k.fillStyle='#c33';k.fillRect(.09,.325+r*.25,w-.18,.025)}k.fillStyle='#22272b';k.fillRect(.12,1.42,.55,.2);k.fillStyle='#e8eaea';k.fillRect(.76,1.18,.14,.3);k.fillStyle='#111';k.fillRect(.79,1.22,.08,.05)});
 const vA=vend('#c62f28',1),vB=vend('#1f5fae',2),vC=vend('#f0f1ee',3);[vA,vB,vC].forEach((v,i)=>{const x=210+i*1.15;B(['red','navy','white'][i],x-.52,x+.52,Y,Y+1.88,50,50.75);put(v,x,Y+.95,50.756,1,1.8,'pz');col(x-.52,x+.52,50,50.8,L2,Y+1.9)});
 const lk=patch(1.6,1.8,(k,w,h)=>{k.fillStyle='#d6d9d8';k.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){k.fillStyle='#f0b51f';k.fillRect(.03+i*.395,.03+j*.44,.365,.41);k.fillStyle='#333';k.fillRect(.33+i*.395,.2+j*.44,.03,.08);T1(k,String(j*4+i+1),.1+i*.395,.12+j*.44,.08,'#333','center')}});
 for(let i=0;i<3;i++){const x=214.6+i*1.65;B('white',x-.81,x+.81,Y,Y+1.88,50,50.5);print(lk,x,Y+.94,50.506,1.6,1.8,'pz')}col(213.8,218.8,50,50.55,L2,Y+1.9);plate([['置物櫃','Lockers',BLK]],216.25,L2+2.6,50.03,2.2,.42,'pz');plate([['自動提款機','ATM',BLK]],207,L2+2.6,50.03,2,.42,'pz');hyd&&B('red',220.2,220.9,Y+.5,Y+1.5,50,50.14);
 put(exS,221.2,L2+3.2,50.03,.6,.22,'pz');
 // ---- lifts to the car park and restrooms, in the bay beside 7-ELEVEN
 wall('tile',221.9,222.1,49.6,50);/* between them: the working lift, station_mall.js */col(204.5,204.7,31.5,50,L2,CH);
 for(const z of[48.3]){if(z<47){B('steel',222.1,222.14,Y,Y+2.2,z-.6,z+.6);B('black',222.1,222.145,Y,Y+2.2,z-.008,z+.008)}for(const o of[-.74,.6])B('white',222.1,222.18,Y,Y+2.34,z+o,z+o+.14);B('white',222.1,222.18,Y+2.2,Y+2.34,z-.6,z+.6);B('steel',222.1,222.13,Y+.95,Y+1.3,z+.86,z+1);B('lamp',222.1,222.135,Y+1.15,Y+1.2,z+.91,z+.95)}plate([['P 停車場電梯','Parking Lifts',BLK]],222.13,L2+2.85,48.3,2.2,.42,'px');
 hang([['↑ 洗手間','Restrooms',WHT],['← P 停車場電梯','Parking',BLK]],null,225.2,L2+3.15,49.6,4.6,.5,'pz');

 // ---- shops: printed shelves, lit fridges, baked light from their own ceiling panels
 const goods=n=>patch(2.4,1.6,(k,w,h)=>{k.fillStyle='#ece9e2';k.fillRect(0,0,w,h);for(let r=0;r<5;r++){const y=r*.32;k.fillStyle='rgba(0,0,0,.16)';k.fillRect(0,y,w,.05);let x=.02;while(x<w-.05){const g=1+(rr()*3|0),bw=.07+rr()*.09,bh=.13+rr()*.1,hue=rr()*360|0,s=45+rr()*40|0,l=34+rr()*34|0;for(let i=0;i<g&&x<w-.05;i++){k.fillStyle=`hsl(${hue},${s}%,${l}%)`;k.fillRect(x,y+.27-bh,bw-.008,bh);k.fillStyle='rgba(255,255,255,.75)';k.fillRect(x+bw*.18,y+.27-bh*.72,bw*.55,bh*.2);k.fillStyle='rgba(0,0,0,.25)';k.fillRect(x+bw-.014,y+.27-bh,.006,bh);x+=bw}}k.fillStyle='#f8f8f4';k.fillRect(0,y+.27,w,.05);for(let q=.06;q<w;q+=.22){k.fillStyle=(q*50|0)%3?'#fff27a':'#ff6a4a';k.fillRect(q,y+.28,.09,.03)}}}),gA=goods(),gB=goods();
 const fridge=patch(3.2,2,(k,w,h)=>{k.fillStyle='#e6edf0';k.fillRect(0,0,w,h);for(let d=0;d<4;d++){const X=d*.8+.04;k.fillStyle='#f7fcff';k.fillRect(X,.06,.72,1.88);for(let r=0;r<6;r++){let x=X+.02;while(x<X+.66){const hue=rr()*360|0,bw=.055+rr()*.02,n=2+(rr()*2|0);for(let i=0;i<n&&x<X+.68;i++){k.fillStyle=`hsl(${hue},${60+rr()*20}%,${42+rr()*14}%)`;k.fillRect(x,.13+r*.3,bw,.2);k.fillStyle='rgba(255,255,255,.7)';k.fillRect(x+.01,.2+r*.3,bw-.02,.06);x+=bw+.006}}k.fillStyle='#b9c4c9';k.fillRect(X,.335+r*.3,.72,.022)}k.fillStyle='#2f373c';k.fillRect(d*.8,0,.04,h);k.fillStyle='#8f999e';k.fillRect(X+.67,.75,.025,.5)}});
 const shelf=(x0,x1,z0,z1,g,sides='pznz',h=1.55)=>{B('white',x0,x1,Y,Y+h,z0,z1,'ny');const w=x1-x0,u=t=>{const[a,b,c1,d]=t,f=Math.min(1,w/2.4);return[a,b,a+(c1-a)*f,d]};if(sides.includes('pz'))print(u(g),(x0+x1)/2,Y+h/2+.02,z1+.008,w-.04,h-.08,'pz');if(sides.includes('nz'))print(u(g),(x0+x1)/2,Y+h/2+.02,z0-.008,w-.04,h-.08,'nz');col(x0,x1,z0,z1,L2,Y+h)};
 const shell=(x0,x1,z0,z1,h=3.35)=>{down('white',x0,x1,z0,z1,Y+h);for(let x=x0+.7;x<x1-1;x+=1.9)for(let z=z0+.8;z<z1-.8;z+=2.2)down('lamp',x,x+1.2,z,z+.3,Y+h-.012)};
 // letters only, lit, on whatever wall is behind them
 const letters=(w,h,f)=>patch(w,h,f);
 // 7-ELEVEN, unit F5: walnut cladding, wide opening to the passage, glass along the corridor, counter on the left (photos)
 {const z0=40,z1=50,xl=228.4,q=z=>L1(z)-.12;strip('nfloor',z0,z1,c(xl),L1,Y);strip('white',z0+.1,z1-.1,c(xl+.1),q,Y+3.2,true);for(const z of[41.6,43.7,45.8,47.9])for(let x=xl+.8;x<L1(z)-1.7;x+=1.9)down('lamp',x,x+1.3,z-.16,z+.16,Y+3.188);
  const fr=(a,b,y0,y1)=>B('wood',a,b,y0,y1,z1-.12,z1+.06);fr(xl-.1,229.5,Y,CH);fr(233.7,L1(z1)+.03,Y,CH);fr(229.5,233.7,Y+2.75,CH);col(xl-.1,229.5,z1-.15,z1+.1,L2,CH);col(233.7,L1(z1),z1-.15,z1+.1,L2,CH);B('dark',229.46,229.54,Y,Y+2.79,z1-.14,z1+.08);B('dark',233.66,233.74,Y,Y+2.79,z1-.14,z1+.08);B('dark',229.5,233.7,Y+2.71,Y+2.79,z1-.14,z1+.08);
  put(letters(3.6,.62,(k,w,h)=>{k.lineJoin='round';T1(k,'7',.3,h*.52,.62,'#ff5a24','center');T1(k,'-ELEVEN.',.52,h*.54,.5,'#19c46a','left',3)}),231.7,Y+3.25,z1+.075,3.6,.62,'pz','cut');
  B('wood',xl-.1,xl+.04,Y,CH,44.3,z1);col(xl-.15,xl+.08,z0,z1,L2,CH);wall('tile',xl-.1,239.8,z0-.1,z0+.1);B('white',xl+.04,xl+.06,Y,Y+3.2,z0,z1);
  // corridor side: cladding at the ends, glass between, low plinth
  const S=z=>[L1(z),z];OW('wood',S(50),S(48.3),Y,CH,.16);OW('wood',S(41.6),S(40),Y,CH,.16);OW('wood',S(48.3),S(41.6),Y+2.75,CH,.16);OW('dark',S(48.3),S(41.6),Y,Y+.25,.16);pane(S(48.3),S(41.6),Y+.25,Y+2.75);for(let i=0;i<=4;i++){const p=at(S(48.3),S(41.6),i/4);post('dark',p[0],p[1],.03,Y+.2,Y+2.75)}solid(S(50),S(40),L2,CH,.12);
  put(letters(2.2,.38,(k,w,h)=>{T1(k,'7',.18,h*.52,.38,'#ff5a24','center');T1(k,'-ELEVEN',.31,h*.54,.31,'#19c46a','left',1.8)}),L1(50)-1.0,Y+2.15,z1+.075,1.3,.225,'pz','cut');
  const PK=[0xd9d2c2,0xa33a30,0xcaa04a,0x3c6450,0x3f567f,0xc08050,0xdedbd2,0x7d4a38,0x7c9a68,0xa9bcc8,0x5c4a62,0xcfa5a6],pb=[232.6,Y+.1,48.4],row=(ax,p,a,b,y,h,yaw,bk=.3)=>{let u=a;while(u<b-.08){const cc=PK[(rr()*PK.length)|0],bt=rr()<bk,w=bt?.066:.07+rr()*.085,n=2+(rr()*3|0),hh=h*(.5+rr()*.45);for(let k=0;k<n&&u+w<=b;k++){props.add(bt?'bott':'pack',ax==='x'?u+w/2:p,y,ax==='x'?p:u+w/2,yaw,[w*.92,hh,bt?w*.92:.12],cc,pb);u+=w+.006}u+=.015}};
  // counter (photo): white with CITY CAFE, lit edge, coffee machines behind, screens on arms above
  B('white',229.95,230.6,Y+.08,Y+.96,42.6,48.6);B('dark',229.98,230.55,Y,Y+.08,42.65,48.55);B('stone3' in MT?'stone3':'white',229.88,230.7,Y+.96,Y+1.0,42.52,48.68);B('cove',230.6,230.615,Y+.93,Y+.955,42.6,48.6);for(const[y0,y1,n]of[[.62,.68,'green'],[.7,.74,'red'],[.76,.8,'orange']])B(MT[n]?n:'yellow',230.6,230.607,Y+y0-.5,Y+y1-.5,42.6,48.6);col(229.9,230.7,42.5,48.7,L2,Y+1.1);
  put(patch(2.4,.42,(k,w,h)=>T1(k,'CITY CAFE',w/2,h/2,.34,'#6b4a34','center')),230.612,Y+.62,47,2.4,.42,'px','cut');
  for(const z of[43.3,43.9])props.add('brew',229.62-.35,Y+.92,z,Math.PI/2,1.1,null,pb);B('white',228.55,229.0,Y,Y+.92,42.6,48.4);B('black',228.52,229.4-.3,Y+.9,Y+.92,42.6,48.4);for(const z of[45.2,47.4])props.add('pos',230.3,Y+1,z,-Math.PI/2,1,null,pb);
  for(let i=0;i<4;i++)props.add('cup',230.15+(i%2)*.1,Y+1,44+i*.11,0,1,null,pb);// hot snack case and tea eggs
  B('steel',230.02,230.5,Y+1,Y+1.06,45.75,46.75);B('glass',230.02,230.5,Y+1.06,Y+1.5,45.75,46.75);B('ss' in MT?'ss':'steel',230.02,230.5,Y+1.5,Y+1.54,45.75,46.75);for(let i=0;i<8;i++)props.add('loaf',230.14+(i%2)*.2,Y+1.06+(i>3?.2:0),45.95+(i%4)*.2,i,.75,null,pb);props.add('pot',230.3,Y+1,48.15,0,.95,null,pb);
  for(let i=0;i<5;i++)row('z',230.58,42.7+i*.55,43.15+i*.55,Y+1,.12,Math.PI/2,.1);
  const menu=patch(1.5,.8,(k,w,h)=>{k.fillStyle='#24160f';k.fillRect(0,0,w,h);const g=k.createLinearGradient(.9,0,w,0);g.addColorStop(0,'rgba(150,92,48,0)');g.addColorStop(1,'rgba(176,112,60,.9)');k.fillStyle=g;k.fillRect(.8,0,.7,h);T1(k,'CITY CAFE 現煮咖啡',.08,.12,.11,'#ffe6b0');['美式咖啡  45','拿鐵咖啡  55','珍珠奶茶  60','茶葉蛋  13'].forEach((t,i)=>T1(k,t,.1,.3+i*.13,.09,'#fff'));k.fillStyle='#f3e9da';k.beginPath();k.ellipse(1.22,.42,.13,.05,0,0,7);k.fill();k.fillRect(1.1,.42,.24,.2);k.fillStyle='#5b3018';k.beginPath();k.ellipse(1.22,.42,.11,.035,0,0,7);k.fill()});
  for(const z of[43.8,45.6,47.4]){B('black',230.0,230.06,Y+2.05,Y+2.89,z-.78,z+.78);put(menu,230.066,Y+2.47,z,1.5,.8,'px');for(const o of[-.4,.4])B('black',230.01,230.04,Y+2.89,Y+3.2,z+o-.015,z+o+.015)}
  // back wall behind the counter: cigarettes and spirits
  for(let r=0;r<4;r++){B('white',xl+.06,xl+.4,Y+1.0+r*.38,Y+1.02+r*.38,42.7,47.6);row('z',xl+.26,42.75,47.5,Y+1.02+r*.38,.27,Math.PI/2,.35)}
  CLERKS.push([229.45,45.2,Math.PI/2,L2],[229.45,47.4,Math.PI/2,L2]);
  // glass-door fridges along the back wall: lit shelves of bottles behind framed doors
  for(let d=0;d<8;d++){const a=230.7+d*.8,b=a+.8;B('dark',a,a+.04,Y,Y+2.15,z0+.1,z0+.8);B('white',a+.04,b,Y+.1,Y+2.1,z0+.1,z0+.13,'nypypxnx');for(let r=0;r<5;r++){const y=Y+.14+r*.39;B('ss' in MT?'ss':'steel',a+.04,b,y-.02,y,z0+.13,z0+.7);row('x',z0+.55,a+.06,b-.03,y,.32,0,.72)}B('ss' in MT?'ss':'steel',b-.09,b-.06,Y+.8,Y+1.4,z0+.82,z0+.86);Q4('glass',[a+.04,Y+.1,z0+.81],[b,Y+.1,z0+.81],[b,Y+2.1,z0+.81],[a+.04,Y+2.1,z0+.81])}B('dark',230.7,237.14,Y+2.1,Y+2.2,z0+.1,z0+.84);B('dark',230.7,237.14,Y,Y+.1,z0+.1,z0+.8);B('dark',237.1,237.14,Y,Y+2.15,z0+.1,z0+.8);B('lamp',230.75,237.1,Y+2.07,Y+2.095,z0+.7,z0+.74);put(patch(5,.34,(k,w,h)=>{k.fillStyle='#f0f4f4';k.fillRect(0,0,w,h);T1(k,'冷藏飲料　DRINKS　鮮食便當',w/2,h/2,.2,'#1d6b45','center')}),233.9,Y+2.4,z0+.12,5,.34,'pz');col(230.6,237.2,z0,z0+.86,L2,Y+2.1);
  // gondolas: open shelves with goods on both sides
  const gond=(x0,x1,zc)=>{B('white',x0,x1,Y+.1,Y+1.42,zc-.015,zc+.015);B('dark',x0,x1,Y,Y+.1,zc-.38,zc+.38);for(const x of[x0,x1-.03])B('white',x,x+.03,Y,Y+1.45,zc-.38,zc+.38);for(let r=0;r<4;r++){const y=Y+.12+r*.33,d=r?.34:.38;B('white',x0,x1,y,y+.02,zc-d,zc+d);for(const s of[-1,1]){B(r%2?'yellow':'white',x0+.03,x1-.03,y-.012,y+.028,s>0?zc+d:zc-d-.006,s>0?zc+d+.006:zc-d);row('x',zc+s*.22,x0+.05,x1-.05,y+.02,.27,s>0?0:Math.PI)}}col(x0,x1,zc-.38,zc+.38,L2,Y+1.45)};gond(232.3,235.7,43.3);gond(232.3,235.1,45.9);
  // wire racks and magazines by the door
  for(const[x,z]of[[234.6,49.2],[235.4,49.2]]){for(const e of[-.28,.28])for(const o of[-.16,.16])post('green',x+e,z+o,.012,Y+.06,Y+1.4);for(let r=0;r<4;r++){B('ss' in MT?'ss':'steel',x-.29,x+.29,Y+.15+r*.34,Y+.17+r*.34,z-.17,z+.17);row('x',z,x-.27,x+.27,Y+.17+r*.34,.24,0,.1)}}col(234.3,235.7,49,49.4,L2,Y+1.4)}
 // shop row F1–F4: walnut front, lit sign, glass with an open doorway, counter and menu wall inside
 const unit=(a,b,o)=>{const x1=b??L1(31.6),z0=31.6,z1=38.6,w=x1-a,right=b?c(b):L1,d0=a+w*(o.door??.35),d1=d0+2.3;
  strip('nfloor',z0,z1,c(a),b?c(b):L1,Y);strip('white',z0+.1,z1-.1,c(a+.1),b?c(b-.1):z=>L1(z)-.1,Y+3.2,true,4);for(const z of[33.4,35.6,37.4])for(let x=a+.8;x<right(z)-1.6;x+=2.1)down('lamp',x,x+1.2,z-.14,z+.14,Y+3.188);
  B('wood',a,x1,Y+2.7,CH,z0-.12,z0+.06);for(const[p,q]of[[a,a+.5],[x1-.5,x1]]){B('wood',p,q,Y,Y+2.7,z0-.12,z0+.06);col(p,q,z0-.15,z0+.1,L2,CH)}
  for(const[p,q]of[[a+.5,d0],[d1,x1-.5]]){if(q-p<.2)continue;B('dark',p,q,Y,Y+.18,z0-.05,z0+.03);pane([p,z0],[q,z0],Y+.18,Y+2.7);const n=Math.max(1,Math.round((q-p)/1.5));for(let i=0;i<=n;i++)post('dark',p+(q-p)*i/n,z0,.03,Y,Y+2.7);col(p,q,z0-.1,z0+.1,L2,CH);if(o.band)B(o.band,p+.04,q-.04,Y+.3,Y+.75,z0-.02,z0-.012,'pxnxpypz')}
  put(o.sign,(a+x1)/2,Y+3.3,z0-.135,o.sw,o.sh,'nz','cut');
  // inside
  B('panel',a+.1,(b||L1(z1))-.1,Y,Y+3.2,z1-.1,z1);B('white',a,a+.1,Y,CH,z0+.06,z1);col(a-.05,a+.1,z0,z1,L2,CH);col(a,b||L1(z1),z1-.2,z1,L2,CH);if(b)col(b-.05,b+.05,z0,z1,L2,CH);
  const cz=35.4,ca=a+.6,cb=(b||L1(cz))-1.4;B(o.face||'wood',ca,cb,Y,Y+1,cz,cz+.6);B('white',ca-.04,cb+.04,Y+1,Y+1.05,cz-.05,cz+.65);col(ca,(b||L1(cz))-.1,cz,cz+.6,L2,Y+1.1);B('glass',ca+.3,ca+1.9,Y+1.05,Y+1.4,cz+.02,cz+.5);
  const mw=Math.min(3,(cb-ca)*.8),mp=patch(mw,.85,(k,W,h)=>{k.fillStyle=o.mbg;k.fillRect(0,0,W,h);T1(k,o.mt,.1,.14,.15,'#fff');o.items.forEach((t,i)=>T1(k,t,.1+(i%2)*W/2,.36+(i>>1)*.17,.105,'#fff','left',W/2-.15));k.fillStyle=o.dot;for(let i=0;i<3;i++){k.beginPath();k.arc(W-.2-i*.26,.14,.09,0,7);k.fill()}});B('dark',(ca+cb)/2-mw/2-.03,(ca+cb)/2+mw/2+.03,Y+2.02,Y+2.93,z1-.16,z1-.1);put(mp,(ca+cb)/2,Y+2.48,z1-.17,mw,.85,'nz');
  B('steel',ca,cb,Y,Y+.95,z1-.75,z1-.1);B('white',ca+.2,ca+1,Y+.95,Y+1.6,z1-.6,z1-.12);B('steel',cb-1,cb-.4,Y+.95,Y+1.45,z1-.6,z1-.12);CLERKS.push([(ca+cb)/2,37,Math.PI,L2]);
  if(o.seats)for(let x=d1+1;x<x1-1;x+=1.9){props.add('round',x,Y,33.2);for(const s of[-.62,.62])props.add('chair',x+s,Y,33.2,s<0?Math.PI/2:-Math.PI/2);col(x-.8,x+.8,32.9,33.5,L2,Y+.75)}
  for(let x=ca+.8;x<cb-.4;x+=1.7){props.add('shade',x,Y+1.75,cz+.3);props.add('bulb',x,Y+1.75,cz+.3)}props.add('pos',cb-.45,Y+1.05,cz+.25,Math.PI);props.add('brew',ca+2.5,Y+1.05,cz+.3,0,.9);for(let i=0;i<4;i++)props.add(i%2?'cup':'drink',ca+3.1+i*.12,Y+1.05,cz+.2+(i%2)*.1);for(let i=0;i<5;i++)props.add('loaf',ca+.5+i*.28,Y+1.05,cz+.25,i,1.1);for(let x=ca+1.4;x<cb-1.2;x+=.3)props.add((x*9|0)%2?'cup':'pack',x,Y+.95,z1-.4,0,(x*9|0)%2?1:[.16,.2,.14],(x*9|0)%2?null:0xb98a5a)};
 const nm=(w,h,zh,en,c1,c2=c1)=>letters(w,h,(k)=>{T1(k,zh,w/2,en?h*.36:h*.52,en?h*.56:h*.8,c1,'center',w*.98);if(en)T1(k,en,w/2,h*.82,h*.26,c2,'center',w*.95)});
 unit(204.6,210.4,{sign:nm(4.2,.72,'豐牧手作乳品','研製牧場','#ffffff','#ffe9b8'),sw:4.2,sh:.72,mbg:'#2f5d50',dot:'#fff',mt:'手作鮮乳',items:['鮮乳  60','優酪乳  70','鮮奶茶  65','奶酪  55'],door:.3,face:'mint'});
 unit(210.4,221.6,{sign:nm(5,.78,'西雅圖極品咖啡','BARISTA COFFEE','#ffffff','#ffd9a0'),sw:5,sh:.78,mbg:'#3a2418',dot:'#d9a560',mt:'咖啡 COFFEE',items:['美式  80','拿鐵  110','卡布奇諾  110','摩卡  120'],door:.12,seats:true});
 unit(221.6,233.2,{sign:letters(3.4,.72,(k,w,h)=>{T1(k,'SUB',w*.47,h*.53,.68,'#ffffff','right');T1(k,'WAY',w*.48,h*.53,.68,'#ffd21f','left')}),sw:3.4,sh:.72,mbg:'#0b6b3c',dot:'#ffd21f',mt:'潛艇堡 MENU',items:['火雞胸肉  119','照燒雞肉  129','嫩切牛肉  149','蔬菜  99'],door:.4,face:'green',band:'green',seats:true});
 unit(233.2,null,{sign:nm(4.4,.72,'甜上心','SWEETHEART FRUIT JUICES','#ffffff'),sw:4.4,sh:.72,mbg:'#1f7a4d',dot:'#ff9a2e',mt:'鮮果茶飲',items:['現打西瓜汁  70','百香綠茶  60','芒果冰沙  85','檸檬多多  60'],door:.35,face:'green'});
 {const S=z=>[L1(z),z];OW('wood',S(38.6),S(31.6),Y,CH,.14);solid(S(40),S(31.6),L2,CH,.12);OW('wood',S(40),S(38.6),Y,CH,.14)}wall('tile',197.5,204.7,31.4,31.6);wall('tile',197.5,197.7,30.3,31.5);
 // ---- seats, bins, planters, cameras
 for(const z of[36.2,41.4]){const x=RX(z)-1.6;seat(x-2.4,z,3)}seat(224,56.6,4);seat(206.8,56.7,4);seat(211,56.7,4);for(const x of[224,206.8,211])col(x,x+2.48,56.4,57.6,L2,Y+.9);cam2(229,L2+3.7,51,-1,.6);cam2(204.4,L2+3.5,50.4,1,.5);

 // ---- exit 3: stairs between two escalators down to 大智北路
 bank(217.2,0,-1,14,Y,[['e',57.95,59.35],['s',59.45,63.95],['e',64.05,65.45]],{soffit:'conc',flank:'ss'});{const s=STAIRS[STAIRS.length-1];s.y0=0;s.y1=L2}
 rail(217.2,217.3,ZP1,65.6);
 hang([['↓ 3 出口 大智北路','Exit 3  Dazhi N. Rd.',YEL,1.4],['↓ 公車站・計程車','Bus / Taxi',WHT,1]],[['剪票口・售票處 ↑','Ticket Gate / Tickets',WHT]],203.6,L2+3.05,61.7,6.2,.6,'nx');
 // street end: post with the exit sign, station name on the viaduct pier
 hang([['← 大智北路　復興路 →','Dazhi N. Rd. / Fuxing Rd.',YEL]],[['3 出口','Exit 3',YEL,1],['↑ 2F 大廳・月台','Hall / Platforms',WHT,1.6]],216.4,4.5,61.7,5.4,.56,'nx',SB);

 // ---- bridge over 大智北路 and exit 4
 const BX0=RX(50.4),HX4=270,EX4=279,FT=293,LX=299,z0=50.4,z1=55.4,zS=64.2;
 strip('nfloor',z0,z1,RX,c(256),Y);strip('nfloor',z0,z1,c(256),c(HX4),Y);strip('nfloor',z0,zS,c(HX4),c(EX4),Y);strip('panel',z0,z1,RX,c(256),CH,true);strip('panel',z0,z1,c(256),c(HX4),CH,true);strip('panel',z0,zS,c(HX4),c(EX4),CH,true);strip('panel',57.4,zS,c(EX4),c(LX),CH,true);
 strip('conc',z0,z1,RX,c(256),SB,true,6);strip('conc',z0,z1,c(256),c(268),SB,true,6);
 for(const z of[51.6,54.1]){beam(z,RX(z)+.2,256);beam(z,256.2,278.6)}for(const z of[56.7,59.2,61.8]){beam(z,270.4,278.8)}for(const z of[59.2,61.8])beam(z,279.4,298.6,2.8);
 edge([BX0,z0-.1],[268,z0-.1]);edge([268,z1+.1],[RX(z1),z1+.1]);winO([BX0+.1,z0],[HX4,z0]);winO([HX4,z1],[RX(z1)+.1,z1]);OW('white',[BX0,z0-.02],[HX4,z0-.02],CH-.26,CH+.05,.2);OW('white',[HX4,z1+.02],[RX(z1),z1+.02],CH-.26,CH+.05,.2);
 for(const x of[262])for(const z of[51.4,54.4]){prism('conc',rrect(x-.5,x+.5,z-.5,z+.5,.5,3),0,SB,false);col(x-.45,x+.45,z-.45,z+.45,0,SB)}
 winO([HX4,zS],[HX4,z1]);winO([EX4,zS],[HX4,zS]);OW('white',[LX,zS+.02],[HX4,zS+.02],CH-.26,CH+.05,.2);OW('white',[HX4,zS],[HX4,z1],CH-.26,CH+.05,.2);
 // stair hall: tall windows on the road side of the escalators, tiled wall on the stairs side
 winO([LX,zS],[EX4,zS],Y-3.6,CH-.35,.9);B('tile',268,LX,0,Y-3.6,zS-.08,zS+.08);B('tile',268,EX4,Y-3.6,Y,zS-.08,zS+.08);col(268,LX,zS-.12,zS+.12,0,L2-3);
 B('tile',EX4,FT,0,CH,57.1,57.3);B('tile',FT,LX,3.4,CH,57.1,57.3);B('dark',FT,LX,3.28,3.4,57.05,57.35);col(EX4,FT,57.1,57.35,0,CH);
 bank(FT,0,-1,14,Y,[['s',57.55,60.35],['e',60.5,62.0],['e',62.1,63.6]],{soffit:'conc',flank:'tile'});{const s=STAIRS[STAIRS.length-1];s.y0=0;s.y1=L2}
 rail(EX4,EX4+.1,63.65,zS-.05);
 // 2F: railway police office beside the stairs
 wall('tile',EX4,EX4+.2,z0,57.2);wall('tile',HX4,LX,z0-.1,z0+.1);B('dark',EX4-.02,EX4,Y,Y+2.12,53.2,54.2);for(const z of[53.15,54.2])B('steel',EX4-.09,EX4,Y,Y+2.17,z,z+.05);B('steel',EX4-.09,EX4,Y+2.12,Y+2.17,53.15,54.25);
 plate([['鐵路警察局臺中分局','Railway Police',['#1c3f94','#ffffff']]],EX4-.03,L2+2.75,53.7,3.4,.55,'nx');B('red',EX4-.14,EX4,Y+.5,Y+1.5,56,56.7);put(exS,EX4-.02,L2+2.75,56.4,.6,.22,'nx');cam2(EX4-.3,L2+3.5,51,-1,.4);
 hang([['↓ 行李房','Baggage Room',WHT,1],['↓ P 4A停車場','Parking Lot 4A',WHT,1.2],['4 出口 大智路 ↓','Exit 4  Dazhi Rd.',YEL,1.3]],[['售票處・剪票口 ↑','Tickets / Ticket Gate',WHT,1.3],['月台 ↑','Platform',BLK,1]],EX4-1.6,L2+3.05,60.4,6,.56,'nx');
 // 1F: the way out turns back under the hall to the pavement of 大智北路, shop windows either side of the mouth (photo)
 const C1=SB-.15;B('tile',268,LX,0,Y,z0-.1,z0+.1);col(268,LX,z0-.12,z0+.12,0,CH);B('tile',EX4,EX4+.1,0,Y,57.3,zS);col(EX4-.1,EX4+.1,57.3,zS,0,5);col(268,EX4,57.2,57.4,0,Y);strip('panel',z0,57.2,c(266.8),c(LX),C1,true);strip('panel',57.2,zS,c(268),c(EX4),C1,true);
 strip('gran',z0+.1,57.2,c(266),c(LX),.13);strip('gran',57.2,zS,c(268),c(EX4),.13);strip('gran',57.2,zS,c(FT),c(LX),.13);
 for(const z of[52,55.4])for(let x=268.4;x<298;x+=2.6)down('lamp',x,x+1.5,z-.1,z+.1,C1-.01);for(let x=269.4;x<278;x+=2.4)down('lamp',x,x+1.4,60.6,60.9,C1-.01);
 B('white',266.8,267,C1-.1,Y+.12,z0-.1,zS+.1);
 const front=(a,b)=>{OW('dark',a,b,0,.3,.14);OW('dark',a,b,3.1,3.3,.14);OW('tile',a,b,3.3,C1,.16);pane(a,b,.3,3.1);const n=Math.max(1,Math.round(seg(a,b).l/1.5));for(let i=0;i<=n;i++){const p=at(a,b,i/n);post('steel',p[0],p[1],.035,.3,3.1)}solid(a,b,0,C1)};
 front([268,57.3],[EX4,57.3].map((v,i)=>i?v:276));B('tile',276,EX4,0,C1,57.2,57.4);front([266.9,zS],[266.9,59.4]);front([266.9,59.4],[268,57.3]);for(let i=0;i<3;i++){const x=270+i*2.6;B('white',x-.9,x+.9,.13,1.1,60.8,61.4);B(['red','navy','yellow'][i],x-.5,x+.5,1.1,1.5,60.9,61.3)}
 plate([['4 出口','Exit 4',YEL,1],['大智路・4A 停車場','Dazhi Rd. / Parking 4A',WHT,1.4]],266.78,SB+.35,53.8,4.6,.7,'nx');
 // ---- the end wall at the foot of the stairs: glass from floor to ceiling, automatic doors standing open to the pavement and the 4A car park
 const DA=58.5,DB=62.7,DH=2.75,wx=(n,y0,y1,a,b,t=.1)=>B(n,LX-t,LX+t,y0,y1,a,b);
 wx('tile',0,CH,z0-.1,50.8);wx('tile',0,CH,57.0,57.5);wx('tile',0,CH,63.8,zS+.1);wx('tile',C1-.1,CH,50.8,57);wx('dark',DH,DH+.34,57.5,63.8,.16);wx('dark',C1-.45,C1-.1,50.8,57,.12);
 {const mull=(a,b,y0,y1,n)=>{pane([LX,a],[LX,b],y0,y1);for(let i=0;i<=n;i++)post('steel',LX,a+(b-a)*i/n,.04,y0,y1)};
  wx('dark',.1,.35,50.8,57);mull(50.8,57,.35,C1-.45,4);wx('steel',2.7,2.78,50.8,57,.05);
  mull(57.5,63.8,DH+.34,CH-.4,4);wx('white',CH-.4,CH-.3,57.5,63.8);wx('tile',CH-.3,CH,57.5,63.8);for(const y of[5.4,8])wx('white',y,y+.07,57.5,63.8,.06);
  for(const[a,b]of[[57.5,DA],[DB,63.8]]){wx('steel',.13,.2,a,b,.04);mull(a,b,.2,DH,1)}
  // the sliding leaves, parked in front of the fixed panes, with the usual coloured strip at eye height
  for(const[a,b]of[[57.55,DA+.12],[DB-.12,63.75]]){B('steel',LX+.12,LX+.17,.14,.2,a,b);B('steel',LX+.12,LX+.17,DH-.07,DH,a,b);for(const z of[a,b-.06])B('steel',LX+.12,LX+.17,.2,DH-.07,z,z+.06);pane([LX+.145,a],[LX+.145,b],.2,DH-.07);B('green',LX+.14,LX+.15,1.3,1.4,a+.06,b-.06)}
  B('black',LX-.17,LX-.14,DH+.1,DH+.24,60.3,60.9)}
 col(LX-.12,LX+.12,z0,DA,0,CH);col(LX-.12,LX+.12,DB,zS,0,CH);col(LX-.12,LX+.12,DA,DB,DH,CH);
 for(const z of[59.9,61.3]){post('steel',LX+1.5,z,.07,.05,.95,3);col(LX+1.42,LX+1.58,z-.08,z+.08,0,1)}
 // the foot of the flight, seen on the way down: exit 4 to the left, the car park straight ahead
 hang([['← 4 出口 大智路','Exit 4  Dazhi Rd.',YEL,1.3],['↑ P 4A停車場','Parking Lot 4A',WHT,1.1]],[['↑ 售票處・剪票口','Tickets / Ticket Gate',WHT,1.3],['↑ 月台','Platform',BLK,.9]],295.4,3.45,60.5,5.6,.6,'nx',CH);
 // ---- outside: granite apron round the building to the pavement, the 4A car park under the viaduct
 K.zone('~fr');
 {const pv=(pts,y=.1)=>Q4('pave',...pts.map(p=>[p[0],y,p[1]]),pts.flatMap(p=>[p[0],-p[1]]));
  pv([[259.2,65.4],[266.95,65.4],[266.95,50.3],[266.2,50.3]]);pv([[257.8,68],[LX,68],[LX,zS+.05],[259.7,zS+.05]],.098);pv([[LX,68],[308,68],[308,47],[LX,47]]);pv([[266.2,50.3],[LX,50.3],[LX,47],[267.8,47]],.098);
  B('conc',308,308.2,0,.16,47,68);
  // daylight skin over the outer faces of the box: the walls themselves carry the indoor light map and would glow at night
  for(const[a,b,y0,y1]of[[z0-.12,50.8,0,CH],[57,57.5,0,CH],[63.8,zS+.12,0,CH],[50.8,57,C1-.1,CH],[57.5,63.8,CH-.3,CH]])B('tile',LX+.1,LX+.13,y0,y1,a,b);
  B('tile',268,LX+.13,0,Y-3.6,zS+.085,zS+.1);B('tile',268,LX+.13,0,CH,z0-.13,z0-.115);
  // plinth, light boxes and lamps on the long blank sides
  for(const[a,b,z]of[[268,LX,zS+.1],[268,LX,z0-.13]])B('dark',a,b,0,.45,z-.02,z+.04);
  for(const x of[274,281,288]){B('steel',x-1.6,x+1.6,.95,2.75,zS+.08,zS+.2);put(patch(3,1.6,(k,w,h)=>{k.fillStyle=['#e9efe8','#1f5f8f','#f0e2c4'][(x-274)/7];k.fillRect(0,0,w,h);const t=[['臺中驛鐵道文化園區','Taichung Station Cultural Park'],['臺中車站','Taichung Station'],['鐵鹿大街','Tielu Avenue']][(x-274)/7],f=x===281?'#ffffff':'#2f3a34';T1(k,t[0],w/2,h*.42,.27,f,'center');T1(k,t[1],w/2,h*.66,.13,f,'center')}),x,1.85,zS+.205,3,1.6,'pz')}
  wx('dark',DH+.36,DH+.42,57.2,64,.9);B('dark',LX+.1,LX+1.9,3.1,3.2,57.4,63.9);for(const z of[59,62.2])B('steel',LX+.1,LX+1.85,3.2,3.26,z-.04,z+.04);
  plate([['4 出口','Exit 4',YEL,1],['售票處・剪票口・月台','Tickets / Gates / Platforms',WHT,1.9]],LX+.2,3.75,60.6,5.2,.7,'px')}
 fillPoly([[308.2,66.6],[344,66.6],[344,33],[308.2,33]],.072,'asph');
 {const bay=(x,z,s)=>{fillPoly([[x-.05,z],[x+.05,z],[x+.05,z+5.2*s],[x-.05,z+5.2*s]],.085,'plain')},car=(x,z,r)=>PCAR.push([x,z,r]);
  for(const[z,s]of[[66.4,-1],[51,1],[51,-1],[33.2,1]]){let i=0;for(let x=312;x<=342;x+=2.5,i++){bay(x,z,s);if(x<342&&(i*7+Math.round(z))%5<3)car(x+1.25,z+2.6*s,Math.PI/2*((i%3)?1:-1))}}
  // lot sign and ticket machine by the walk to the door
  const bx=(a,b,c,d,e,f,h)=>box(a,b,c,d,e,f,C(h),'plain');bx(308.6,308.75,0,3.6,56.1,56.25,0x9aa0a6);bx(308.6,308.75,2.2,3.6,54.7,56.1,0x1c4fa8);{const m=textPlane('P 4A',1.3,.62,'#1c4fa8','#ffffff',308.58,2.95,55.4,-Math.PI/2);textPlane('P 4A',1.3,.62,'#1c4fa8','#ffffff',308.77,2.95,55.4,Math.PI/2)}
  bx(308.7,309.2,0,1.5,57.6,58.2,0xe0a92a);bx(308.69,308.7,.9,1.3,57.7,58.1,0x20262b);col(308.5,309.3,55.9,58.3,0,1.6);
  for(let z=48;z<67;z+=2.3)if(Math.abs(z-61)>2.4&&Math.abs(z-56)>1.6)bx(308.35,308.5,0,.75,z-.07,z+.07,0xd8b23a)}
 K.zone('');
 hang([['售票處・剪票口 ↰','Tickets / Ticket Gate',WHT,1.4],['月台 ↰','Platform',BLK,1]],[['4 出口 大智路 ↑','Exit 4  Dazhi Rd.',YEL]],269.6,3.3,53.8,5,.56,'nx',C1);
 for(const x of[272,280,288]){B('red',x-.36,x+.36,.65,1.65,z0+.1,z0+.22)}

 // ---- way-finding along the passage
 hang([['↑ 4 出口 大智路','Exit 4  Dazhi Rd.',YEL,1.1],['↑ 商店・洗手間','Shops / Restrooms',WHT,1],['3 出口 ↘','Exit 3  Dazhi N. Rd.',YEL,1]],[['↑ 剪票口・售票處','Ticket Gate / Tickets',WHT,1.2],['2 出口 復興路 ←','Exit 2  Fuxing Rd.',YEL,1]],199.2,L2+3.05,53.8,6.6,.6,'nx');
 hang([['← 5 出口 轉運中心','Exit 5  Transfer Center',YEL,1.2],['↑ 4 出口 大智路','Exit 4  Dazhi Rd.',YEL,1]],[['↑ 剪票口・售票處','Ticket Gate / Tickets',WHT,1.2],['↖ 3 出口','Exit 3',YEL,.9]],236.6,L2+3.05,53.8,6,.6,'nx');
 hang([['↑ 剪票口','Ticket Gate',WHT,1],['↑ 5 出口 TAXI','Exit 5',YEL,1]],[['↑ 7-ELEVEN・3・4 出口','Exits 3 / 4',YEL,1.5]],212,L2+3.05,29.6,3.4,.5,'px');
 // the big blue station name over the road, on both faces of the viaduct, and down the pier by exit 3
 {const cn=document.createElement('canvas');cn.width=2048;cn.height=160;const k=cn.getContext('2d');k.fillStyle='#1c4fa8';k.textBaseline='middle';k.font='bold 120px "Noto Sans TC","Microsoft JhengHei",sans-serif';k.fillText('臺 中 車 站',330,84);k.font='bold 74px sans-serif';k.fillText('Taichung Station',1080,88);const t=new THREE.CanvasTexture(cn);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const m=new THREE.MeshLambertMaterial({map:t,alphaTest:.4});
  for(const[x,z,r]of[[241,73.06,0],[263,14.94,Math.PI]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(20,1.56),m);o.position.set(x,13.5,z);o.rotation.y=r;S.add(o)}
  const cp=document.createElement('canvas');cp.width=256;cp.height=1024;const q=cp.getContext('2d');q.fillStyle='#f2f2ee';q.fillRect(0,0,256,1024);q.fillStyle='#1c4fa8';q.textAlign='center';q.textBaseline='middle';q.font='bold 170px "Noto Sans TC","Microsoft JhengHei",sans-serif';[...'臺中車站'].forEach((s,i)=>q.fillText(s,128,120+i*200));q.font='bold 44px sans-serif';q.fillText('Taichung',128,905);q.fillText('Station',128,960);const tp=new THREE.CanvasTexture(cp);tp.colorSpace=THREE.SRGBColorSpace;tp.anisotropy=ANISO;const mp=new THREE.MeshLambertMaterial({map:tp});
  for(const[x,z,r]of[[227.5,71.03,0],[228.53,70,Math.PI/2],[252.5,71.03,0],[251.47,70,-Math.PI/2]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(1.7,6.8),mp);o.position.set(x,4.6,z);o.rotation.y=r;S.add(o)}}
}
