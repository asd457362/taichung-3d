// ---------- 國立臺中科技大學, 三民校區: gate on 三民路, 弘業樓, 資訊大樓, 中商大樓, 中科大樓, hall, sports ground ----------
// Known: outlines (OpenStreetMap), heights (3D building model of the land survey), roofs with solar panels, colours of the track and its four courts, trees (aerial view of the land survey, 2024), gate and the fronts on 三民路 and 錦平街 (street photos of 2024 and 2025).
// Estimated: storeys, fronts that face the inside of the campus, the garden behind the gate.
if(NSITE&&NSITE.ke&&AREA.site('zones/north/nutc.js')){const S=NSITE.ke,LO=QN==='low',K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),{AT,put,bx,rod,lathe,flat,sign,text,hx}=K,{quad,win,edges,under,rect,xz,bars,block,gallery,plain,entry}=N,{near,long,box,solarRoof,stack,arches}=Y,[done,take]=NTAKE('ke'),TL=LMT.tile9?'tile9':'plain';
 for(const L of[TREES,LAMPS])for(let i=L.length;i--;)if(inPoly(L[i][0],L[i][1],S))L.splice(i,1);fillPoly(S,.045,'yard');if(NSITE.kez)fillPoly(NSITE.kez,.045,'yard');
 const BE=hx(0xd8cbb8),GY=[.6,.6,.57],WH=[.76,.75,.71],BR=hx(0x7a5a48),PK=hx(0xcaa69c),DK=[.08,.085,.09];
 // ==== 弘業樓: ten storeys, pale tiles, ribbon windows, brown frames with arches at the head
 {const P=take(498,-1424),n=10,h=3.68;solidBlock(P,n*h);treeBlock(P);under(P);stack(P,0,n,h,{w:BE,m:TL,style:'band',bay:3,top:1.4},64000);const E=edges(P).sort((a,b)=>b.L-a.L),A=near(E,476,-1410,20)||E[0];
  for(const X of E.slice(0,2)){const m=Math.round(X.L/9);for(let i=0;i<=m;i++){const a=Math.min(X.L-.6,Math.max(.6,X.L*i/m));bx(TL,X,a-.6,a+.6,-.1,.75,0,n*h+1.5,BR);ocol(K.wf(X),a-.6,a+.6,0,.75,0,4)}arches(X,0,X.L,m,(n-1)*h,n*h+1.5,BR,{b:.8,d:.75,pier:.6,mat:TL})}
  entry(A,A.L*.5,{w:8,h:3.5,d:3.4,name:'弘業樓',col:GY});solarRoof(P,n*h+1.2,2,3);const F=long(P);bx('plain',F,3,10,-9.5,-2,n*h,n*h+5.8,BE);bx('plain',F,F.L-9,F.L-2.5,-9.5,-2,n*h,n*h+5.8,BE)}
 // ==== 資訊大樓: grey, rounded towards the gate, bands of glass and concrete fins on 三民路, lower wing behind
 {take(445,-1340);const P=[[458,-1344],[451,-1351],[448,-1348],[431,-1332],[417,-1346],[412,-1351],[392,-1330],[405,-1316],[407,-1318],[417,-1307]],Q=[[448,-1348],[434,-1363],[417,-1346],[431,-1332]],n=9,h=4,W=[.66,.67,.66];block(Q,{n:4,h:4.1,h0:4.6,w:WH,style:'band',led:.4,t:GY},64100);solidBlock(P,n*h);treeBlock(P);under(P);
  const A=near(edges(P),438,-1325,30);stack(P,0,n,h,{w:W,style:'band',bay:2.6,skip:X=>X.o===A.o&&X.L===A.L},64150);
  // front on 三民路: glass behind fins
  {const L=A.L,m=Math.round(L/1.5);for(let f=0;f<n;f++){const y=f*h;for(let i=0;i<m;i++){const c=zh(i,f,64)*4|0;quad('glass',A,L*i/m,L*(i+1)/m,y+.7,y+h-.1,.05,[.5,.68,.82],[(c+.02)/4,0,(c+.98)/4,1])}bx('plain',A,0,L,0,.9,y+h-.45,y+h+.25,W)}const q=Math.round(L/4.6);for(let i=0;i<=q;i++){const a=Math.min(L-.2,Math.max(.2,L*i/q));bx('plain',A,a-.2,a+.2,0,1.5,0,n*h+1.2,WH);ocol(K.wf(A),a-.2,a+.2,0,1.5,0,4)}entry(A,L*.62,{w:8,h:3.4,d:3,name:'資訊大樓',col:GY,y:.02})}
  // round corner towards the gate
  {const c=[452.5,-1345.5],F={o:c,u:A.u,n:A.n};for(let f=0;f<n;f++)lathe('plain',F,0,0,[[5.4,f*h],[5.4,f*h+1.15]],LO?14:30,W);lathe('glass',F,0,0,[[5.15,1],[5.15,n*h-.2]],LO?14:30,[.55,.72,.84]);lathe('plain',F,0,0,[[5.4,n*h-.3],[5.4,n*h+1.2],[5,n*h+1.2]],LO?14:30,W);{const R=Array.from({length:14},(_,i)=>[c[0]+Math.cos(i/14*6.2832)*5.4,c[1]+Math.sin(i/14*6.2832)*5.4]);solidBlock(R,n*h);treeBlock(R);flat('plain',R,n*h+.1,3,[.45,.45,.43])}}
  const G=long(P);bx('plain',G,18,27,-11,-3,n*h,n*h+4,W);for(let i=0;i<4;i++)bx('plain',G,30+i*3,32.2+i*3,-8,-5.4,n*h+.1,n*h+1.9,[.72,.73,.72])}
 // ==== the tall blocks
 {const P=take(383,-1575);block(P,{n:14,h:3.55,h0:4.2,m:TL,w:hx(0xc9b2a0),t:WH,style:'band',led:.55,door:[404,-1556],name:'中商大樓'},64300);const c=[[366,-1583],[383,-1566],[393,-1576],[376,-1593]];flat('plain',c,51.62,3,[.2,.21,.22]);for(const X of edges(c))bx('plain',X,0,X.L,-.3,0,51.4,53,WH)}
 {const P=take(383,-1373)||take(372,-1380);block(P,{n:10,h:3.65,h0:4.35,m:TL,w:hx(0xd9b9a0),t:WH,style:'band',led:.6,door:[404,-1391],name:'中科大樓'},64400);const F=near(edges(P),404,-1353,30);if(F){Y.solar(F,4,F.L-18,-13,-3,38.6,.5);Y.solar(F,6,F.L-24,-45,-34,38.6,.5)}}
 // ten storeys along 錦平街: grey and pink bands, open corridors inside
 {const P=take(495,-1600)||take(540,-1550),n=9,h=3.75;solidBlock(P,n*h);treeBlock(P);under(P);edges(P).forEach((X,j)=>{const L=X.L,out=X.n[0]+-X.n[1]>.4;quad('plain',X,0,L,0,n*h+1.1,0,GY.map(v=>v*1.1));for(let f=0;f<n;f++){if(f)bx('plain',X,0,L,0,.35,f*h-.35,f*h+.85,f%2?PK:GY);if(L<1.4)continue;const m=Math.max(1,Math.round(L/2.8)),v=L/m;for(let i=0;i<m;i++)win(X,v*i+.25,v*(i+1)-.25,f*h+(f?.9:1),f*h+h-.5,64500+i+f*9+j*5,0)}bx('plain',X,-.05,L+.05,-.3,.4,n*h+.6,n*h+1.2,PK)});flat('plain',P,n*h+.1,3,[.36,.36,.35]);const F=long(P);for(const a of[4,18])bx('plain',F,a,a+7,-10,-3,n*h,n*h+3.4,GY)}
 // 翰英樓: four storeys, long corridors towards the garden, blue-grey roof
 {const P=take(437,-1545)||take(420,-1530),n=4,h=4;solidBlock(P,n*h);treeBlock(P);under(P);const A=long(P);edges(P).forEach((X,j)=>{if(X.L>30&&X.u[0]*A.n[0]+X.u[1]*A.n[1]<.2&&(X.n[0]>0))gallery(X,{n,h,d:2.2,wall:WH,room:PK,rail:'solid',col:.2,k:64700+j*50,bay:4.4});else plain(X,{n,h,wall:WH,k:64800+j*30,top:0})});
  const R=[[479,-1590],[382,-1496],[391,-1487],[488,-1581]];Y.ridge(R,n*h+.1,1.5,[.45,.53,.62],.6,0)}
 // 昌明樓: two bars and a link, solar panels on every roof
 {const o={n:5,h:4.15,h0:4.6,m:TL,w:hx(0xcdbfa8),t:WH,shade:.7,style:'win',bay:3.4};const A=take(391,-1437),B=take(414,-1472)||take(420,-1480);block(A,{...o,door:[409,-1420],name:'昌明樓'},64900);block(B,{...o},64950);solarRoof(A,22.2,2,1.5);solarRoof([[444,-1470],[410,-1504],[396,-1490],[431,-1457]],22.2,2,1.5);solarRoof([[402,-1441],[425,-1463],[412,-1475],[389,-1455]],22.2,2,1.5)}
 // 學生活動中心, 體育館, block behind the gym
 {const P=take(344,-1430);block(P,{n:6,h:4.7,h0:5,w:WH,t:GY,style:'fin',pier:.4,door:[361,-1412],name:'學生活動中心'},65000);const F=long(P);bx('rib',F,2,F.L-3,-27,-3,29.8,31,[.68,.74,.7]);for(const X of edges(P))if(X.n[0]>.4&&X.L>12)for(let i=0;i<7;i++)bx('plain',X,X.L*(i+.4)/7-.25,X.L*(i+.4)/7+.25,0,1.4,5,28.5,hx(0xb9775c))}
 {const P=take(514,-1449);block(P,{n:2,h:5,h0:5.6,w:BE,m:TL,style:'band',led:.4,door:[532,-1431],name:'體育館'},65100);Y.ridge(P,11.5,1.5,[.13,.14,.17],.4,0)}
 block(take(537,-1488),{n:5,h:3.5,h0:3.9,w:WH,t:PK,shade:.6,ac:.2},65150);
 if(NSITE.kez){const P=NSITE.of('kez','中技大樓');block(P,{n:7,h:3.7,h0:4.4,m:TL,w:hx(0xc4a48e),t:WH,style:'band',led:.5,door:[577,-1596],name:'中技大樓'},65200)}
 // ==== gate: brown stone piers under a thick flat slab
 {take(489,-1376);const F={o:[489.5,-1376.5],u:[.7071,-.7071],n:[.7071,.7071],L:22},ST=hx(0x8a6f5e),y=5.4,sd=F.n[0]>0?1:-1;const R=(a0,a1,b0,b1)=>rect(F,a0,a1,b0,b1);treeBlock(R(-12,12,-6,6));
  for(const a of[-9.4,-4.2,4.2,9.4])for(const b of[-2.6,2.6]){bx('ashlar',F,a-.65,a+.65,b-.65,b+.65,0,y,ST);ocol(K.wf(F),a-.65,a+.65,b-.65,b+.65,0,y)}bx('plain',F,-11.4,11.4,-4,4,y,y+1.35,[.68,.67,.63]);bx('plain',F,-11.6,11.6,-4.2,4.2,y+1.3,y+1.5,GY);
  for(const[s,g]of[[1,F],[-1,{o:F.o,u:F.u.map(v=>-v),n:F.n.map(v=>-v),L:22}]]){sign(g,-7.6,7.6,y+.2,y+1.15,4.05,text('國立臺中科技大學',{fg:'#3b2a20',f:K.SERIF,sz:.88}),64)}
  bx('plain',F,9.8,12.6,-5.6,-3,0,3,WH);quad('glass',F,10.1,12.3,1,2.5,-2.97,[1,1,1],[.02,0,.23,1]);ocol(K.wf(F),9.8,12.6,-5.6,-3,0,3);
  for(const[a0,a1]of[[-8.6,-5],[5,8.6]]){bars(F,a0,a1,0,.05,1.5,[.7,.72,.74]);ocol(K.wf(F),a0,a1,-.1,.1,0,1.7)}flat('ashlar',R(-11,11,-9,9),.14,1.4,[.47,.45,.42])}
 // ==== fences: low stone wall with bars, open at the gate
 for(const X of edges(S)){const L=X.L;if(L<6||roadsAt(...xz(X,L/2,0),.2))continue;const m=Math.max(1,Math.round(L/4));for(let i=0;i<m;i++){const a=L*i/m,b=L*(i+1)/m,p=xz(X,(a+b)/2,0),q=xz(X,(a+b)/2,3.4);if(Math.hypot(p[0]-489,p[1]+1376)<14||!roadsAt(...q,3)||inPlan(...xz(X,(a+b)/2,-.6)))continue;bx('ashlar',X,a,b,-.2,.1,0,.6,[.55,.52,.48]);bars(X,a,b,-.05,.6,1.1,DK);bx('ashlar',X,a-.22,a+.22,-.3,.16,0,1.9,[.6,.57,.53]);ocol(K.wf(X),a,b,-.3,.16,0,1.9)}}
 // ==== sports ground: blue track, red middle with four tennis courts
 {const c=[487.9,-1512.5],u=[.7369,-.676],n=[.676,.7369];for(const X of[SCHOOLG,WMAP])if(X){const t=X.tracks.find(t=>Math.hypot(t.c[0]-c[0],t.c[1]-c[1])<12);if(t)Object.assign(t,{c,u,s:19,r:27.4,n:7,ch:[[19,44,-27.4,-20.1],[-42,-19,20.1,27.4]],col:[.045,.12,.27]})}
  const r=18.7,q=[];for(const s of[1,-1])for(let i=0;i<=16;i++){const a=-Math.PI/2+Math.PI*i/16,l=s*(19+r*Math.cos(a)),b=s*r*Math.sin(a);q.push([c[0]+u[0]*l+n[0]*b,c[1]+u[1]*l+n[1]*b])}flat('plain',q,.0645,4,[.45,.13,.14]);
  for(let i=0;i<4;i++){const l=(i-1.5)*16.4,o=[c[0]+u[0]*l,c[1]+u[1]*l],E={o,u:n};ballCourt({p:rect(E,-12.6,12.6,-6.4,6.4),k:2,blue:1,pad:0x8c3a3c,c:[[...o,23.8,11,...n]]})}
  // garden behind the gate: lawn beds with trees and a paved walk
  const G=[[[452,-1392],[468,-1408],[488,-1388],[474,-1375]],[[440,-1403],[456,-1420],[466,-1411],[450,-1394]],[[437,-1378],[448,-1390],[462,-1377],[450,-1366]]];for(const g of G)fillPoly(g,.055,'grass');parkPath(K,[[482,-1383],[468,-1392],[449,-1398],[436,-1412],[430,-1432]],3.2,'ashlar',[.62,.6,.57],.14);
  const T=WMAP.tracks.filter(t=>Math.hypot(t.c[0]-430,t.c[1]+1470)<140),add=N.fence(S,T,NSITE.b.filter(b=>b.k==='ke').map(b=>b.p),6.6,['banyan','camphor','luan','terminalia']);let k=900;for(const[x,z]of[[455,-1400],[461,-1403],[474,-1390],[480,-1386],[468,-1381],[444,-1405],[452,-1413],[446,-1380],[453,-1373],[436,-1424],[446,-1428],[440,-1440],[455,-1436],[462,-1470],[452,-1466],[446,-1482],[438,-1498],[448,-1508],[424,-1510]])add(x,z,k++,.85+.4*zh(k,5,784))}
 Y.rest('ke',WH,GY,done,65300);
 HZP.push(['臺中科大','國立臺中科技大學三民校區。校門在三民路上，旁邊是圓角的資訊大樓和十層的弘業樓，藍色跑道裡有四面網球場。樓層數和面向校內的立面是推估的。',[468,10,-1400],[52,16,34],90]);
 K.done(.25)}
