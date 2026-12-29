// ---------- schools on both sides of 崇德路: 崇德國中, 文心國小, 明道普霖斯頓雙語小學 ----------
// Known: outlines (OpenStreetMap), roofs, courts, solar panels and paving (aerial view of 2024), wing of 崇德國中 along 崇德路 with its arches, gate and wall, glass tower, portal, stone pylon and gym of 文心國小, drum, gym, canopy and guard house of 普霖斯頓 (street view of 2023 to 2025).
// Estimated: yard sides, wings that no street passes, planting inside. No interiors.
if(NSITE&&NSITE.cdj&&AREA.site('zones/beitun/chongde_schools.js')){const LO=QN==='low',
 site=(key,f)=>{if(!NSITE[key])return;const K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),G=GKIT(K,N),S=NSITE[key],[done,take]=NTAKE(key),{xz,edges,under}=N;G.clear(S,'pave');
  // open bar: galleries towards the points of `mid`, windows on the other sides
  const bar=(P,n,h,mid,wall,k,o={})=>{if(!P)return;const H=n*h;solidBlock(P,H);treeBlock(P);under(P);edges(P).forEach((X,j)=>{const p=xz(X,X.L/2,0),inn=mid.some(m=>(m[0]-p[0])*X.n[0]+(m[1]-p[1])*X.n[1]>0&&Math.hypot(m[0]-p[0],m[1]-p[1])<(o.r||50));if(X.L>12&&inn)N.gallery(X,{n,h,d:2.2,wall,room:o.room||wall,rail:'solid',col:.22,k:k+j*40,bay:4.5});else N.plain(X,{n,h,wall,k:k+500+j*30,top:.9})});K.flat('plain',P,H+.1,3,[.55,.55,.52])},
   // solar panels on the part of a roof given by its middle line and width
   panels=(P,p,q,w,y,m=2)=>{const F=K.face(p,q,[p[0]+q[1]-p[1],p[1]+p[0]-q[0]]),v=w/m;for(let i=0;i<m;i++){const b=-w/2+v*i+.3,n=Math.max(1,Math.round(F.L/8));for(let j=0;j<n;j++){const a0=F.L*j/n+.3,a1=F.L*(j+1)/n-.3;if(P&&N.rect(F,a0,a1,b,b+v-.6).every(c=>inPoly(...c,P)))Y.solar(F,a0,a1,b,b+v-.6,y,.5)}}},
   plant=(L,seed,kinds,no=[],tr=[])=>{const add=N.fence(S,tr,no,8,kinds);let k=seed;for(const[x,z,s]of L)if(!inPlan(x,z)&&!tr.some(t=>Math.hypot(x-t.c[0],z-t.c[1])<t.r))add(x,z,k++,s||.95)};
  f({...K,...N,K,N,Y,G,S,take,done,bar,panels,plant,tr:WMAP.tracks.filter(t=>inPoly(...t.c,S))});K.done(.25)};
 // ==== 崇德國中
 site('cdj',({K,N,Y,G,S,take,done,bar,panels,plant,tr,bx,rod,sign,text,hx,wf,poly,quad,win,edges,xz,rect,under,flat})=>{const CR=hx(0xe6dcc6),WH=hx(0xf0eee8),GY=hx(0xa9a7a2),BR=hx(0x9a5a44),RD=hx(0x8a3a2c),h=3.8,H=4*h,SERIF=K.SERIF,mid=[[1734,-3878],[1722,-3896],[1745,-3862]],U=take(1768.5,-3862.9),n2=inPoly(1762.4,-3914.9,U||[])?null:take(1762.4,-3914.9),s2=inPoly(1718.8,-3839.7,U||[])?null:take(1718.8,-3839.7),hall=take(1715.7,-3928.3),blds=[U,n2,s2].filter(Boolean);
  blds.forEach((P,i)=>bar(P,4,h,mid,CR,150000+i*700,{r:70,room:WH}));
  // front on 崇德路: white piers, arches under the eaves
  for(const P of blds)for(const X of edges(P)){if(X.L<6||X.n[0]*.88+X.n[1]*.48<.8)continue;const p=xz(X,X.L/2,0);if(p[0]*.88+p[1]*.48<1768*.88-3863*.48)continue;const m=Math.max(1,Math.round(X.L/4.2));for(let i=0;i<=m;i++){const a=Math.min(X.L-.3,Math.max(.3,X.L*i/m));bx('plain',X,a-.28,a+.28,0,.55,0,H+.8,WH)}Y.arches(X,.1,X.L-.1,m,3*h+.2,H+.8,WH,{d:.5,b:.6,pier:.3});for(let f=1;f<4;f++)bx('plain',X,0,X.L,0,.35,f*h-.2,f*h+.15,WH)}
  // panels on the three wings and on the hall
  for(const P of blds){panels(P,[1748,-3922],[1776,-3907],10,H+.5);panels(P,[1784,-3893],[1748,-3827],7.4,H+.5);panels(P,[1741,-3829],[1713,-3843.5],9.6,H+.5)}
  if(hall){const y=16.4;N.block(hall,{n:3,h:4.6,h0:5.4,w:hx(0xd2cdc2),t:GY,style:'band',bay:4.4,top:1.2},152200);panels(hall,[1728,-3942],[1711,-3911],13,y+.2,3)}
  // entrance towards 崇德路: arch before the wing, orange paving, sliding gate, wall of white panels and brick
  {const[X,a]=G.at(S,1796,-3843),E=blds.length?Y.near(blds.flatMap(P=>edges(P)),1776,-3846,4):null;
   fillPoly([[1774.7,-3847],[1793,-3855],[1796.5,-3842],[1789,-3827],[1777.6,-3828],[1767,-3836.2]],.075,'plain',C(0xb87a54));
   if(E){const c=E.L/2,w=Math.min(4.4,E.L/2-.2),A=Array.from({length:LO?9:19},(_,i,q=LO?8:18)=>[c+Math.cos(Math.PI*i/q)*(w-1),4+Math.sin(Math.PI*i/q)*2.2]);bx('plain',E,c-w,c-w+1,0,3,0,4,WH);bx('plain',E,c+w-1,c+w,0,3,0,4,WH);poly('plain',E,[...A,[c-w+1,7.4],[c+w-1,7.4]],3,WH);for(const s of[-1,1])bx('plain',E,c+s*(w-.5)-.5,c+s*(w-.5)+.5,0,3,4,7.4,WH);K.rim('plain',E,A,.2,3,GY,-1);bx('plain',E,c-w-.3,c+w+.3,0,3.3,7.4,8,CR);N.entry(E,c,{w:5,h:3,d:0});treeBlock(rect(E,c-w-1,c+w+1,0,5));for(const s of[-1,1])ocol(wf(E),c+s*(w-.5)-.5,c+s*(w-.5)+.5,0,3,0,4)}
   G.slide(X,a-3.8,a+3.8,RD);
   for(const s of[-1,1]){const c=a+s*5;bx('ashlar',X,c-.6,c+.6,-1.3,-.2,0,2.7,[.72,.69,.63]);bx('plain',X,c-.75,c+.75,-1.45,-.05,2.7,2.95,WH);ocol(wf(X),c-.6,c+.6,-1.3,-.2,0,3)}
   {const P=rect(X,a+6.4,a+10,-4.6,-1.6);if(P.every(p=>!inPlan(...p))){solidBlock(P,3);treeBlock(P);under(P);for(const e of edges(P)){quad('plain',e,0,e.L,0,2.8,0,WH);quad('glass',e,.5,e.L-.5,1,2.3,.04,[.42,.5,.53],[.02,0,.24,1]);bx('plain',e,-.4,e.L+.4,-.3,.5,2.8,3.1,CR)}flat('plain',P,3.1,3,CR)}}
   for(let i=0;i<9;i++)for(const s of[-1,1]){const c=a+s*(8+i*4.2);if(c<2.2||c>X.L-2.2)continue;const p=xz(X,c,-.4);if(roadsAt(...p,.2)||inPlan(...p))continue;bx('plain',X,c-2.1,c+2.1,-.5,-.2,0,.55,BR);bx('plain',X,c-1.8,c+1.8,-.46,-.24,.55,1.75,WH);bx('plain',X,c-2.1,c-1.8,-.55,-.15,.55,1.95,BR);ocol(wf(X),c-2.1,c+2.1,-.5,-.2,0,2);if(i===0&&s<0)sign(X,c-1.7,c+1.7,.8,1.5,-.2,text('崇德國中',{fg:'#6a3a28',f:SERIF,sz:.82}),70)}}
  // blue track and blue ground round the courts of the map data
  for(const X of[SCHOOLG,WMAP])if(X){for(const t of X.tracks)if(inPoly(...t.c,S))t.col=[.07,.22,.42];for(const c of X.courts)if(inPoly(...c.p[0],S)){c.pad=0x4a8fc0;c.blue=0}}
  // yard in blue with the green field along the wing and the court at the southern end
  fillPoly([[1687.5,-3915.5],[1721.9,-3897.7],[1734,-3913],[1752,-3906.2],[1764.3,-3884.9],[1745.9,-3850.2],[1669.4,-3884.5]],.055,'plain',C(0x4a8fc0));
  G.court(1743,-3874.5,30,14,[1743,-3874.5],[1729,-3900],0,{pad:0x5f8a5c,blue:0});
  G.court(1675.4,-3867.4,22,13,[1675.4,-3867.4],[1665,-3886],0,{pad:0x5f8a5c,blue:0});
  G.rim(S,[[1796,-3843,44]],{hw:.9,h:2,wall:hx(0xb9b6ae)});
  Y.rest('cdj',CR,GY,done,152800);
  plant([[1681.5,-3994.3,1.2],[1667.4,-3998.5,1.2],[1687,-3971.2,1.2],[1691.2,-3960.1,1.1],[1700.9,-3976.3,1.2],[1653.7,-3988.7,1.1],[1639.6,-3963,1.1],[1640,-3953.7,1.1],[1628,-3930,1.1],[1620,-3912,1.1],[1619.9,-3884.9,1.1],[1632.4,-3876.9,1.1],[1641.3,-3861.3,1.1],[1658.4,-3853.5,1.1],[1750.8,-3939.7,1.2],[1763.9,-3938.3,1.2],[1778.3,-3929.5,1.2],[1792.6,-3920.6,1.1],[1759.7,-3899],[1763.7,-3892.6],[1715.8,-3858.3],[1724.4,-3852],[1733,-3848.1],[1770.6,-3802.3,1.1],[1805.7,-3868.8,1.1],[1813.2,-3895.2,1.1],[1690.9,-3834.1]],3100,['banyan','camphor','banyan','luan'],[[1796,-3843,12]],tr);
  HZP.push(['崇德國中','崇德路旁的國中，沿街的崇德大樓是米色牆配白色柱子，最上一層是一排圓拱。三棟校舍圍著藍色的球場，屋頂和體育館都裝了太陽能板。街道側照近年街景，校舍內側是推估的。',[1788,7,-3850],[38,9,14],95])});
 // ==== 文心國小
 site('wxe',({K,N,Y,G,S,take,done,bar,panels,plant,tr,AT,put,bx,rod,lathe,ball,sign,text,hx,wf,poly,quad,win,edges,xz,rect,under,flat})=>{const GY=hx(0xd6d5d0),LG=hx(0xc2c2be),PK=hx(0xd99a8a),TL=[.3,.56,.56],ST=[.42,.35,.33],h=3.7,H=5*h,SERIF=K.SERIF,mid=[[1452,-3757],[1432,-3764],[1470,-3752]],A=take(1492,-3748),B=take(1440,-3744),g2=B&&inPoly(1467,-3702,B)?null:take(1467,-3702),W=B&&inPoly(1403,-3759,B)?null:take(1403,-3759);
  bar(A,5,h,mid,GY,153000,{r:40});bar(B,5,h,mid,GY,153700,{r:40});if(W)bar(W,5,h,[[1420,-3775]],GY,154400);if(g2)N.block(g2,{n:3,h:5,h0:5,w:LG,t:GY,style:'win',bay:5,ww:1.6,shade:.5,top:1},154800);
  panels(A,[1482,-3737],[1504,-3769],9,H+.5);panels(A,[1500,-3770],[1460,-3793],8,H+.5);panels(B,[1422,-3757],[1476,-3723],9,H+.5);panels(B,[1408,-3770],[1396,-3750],8,H+.5);for(const P of[g2,B])panels(P,[1481,-3695],[1460,-3707],19,(P===B?H:15)+.5,4);
  // entrance: tower of green glass with a stepped gable, pink portal with a round arch
  {const E=Y.near(edges(B),1436,-3738,5);if(E){const c=(1437.5-E.o[0])*E.u[0]+(-3738.3-E.o[1])*E.u[1],q=LO?8:18,r=2.7,A0=Array.from({length:q+1},(_,i)=>[c+Math.cos(Math.PI*i/q)*r,3.4+Math.sin(Math.PI*i/q)*r]);
    for(const[w,y0,y1]of[[5.2,7.6,H+1],[3.7,H+1,H+3.2],[2.2,H+3.2,H+5.2]]){bx('plain',E,c-w,c+w,-1.4,1.6,y0,y1,LG);const m=Math.round(w*2/1.75);for(let i=0;i<m;i++){const a=c-w+.3+(w*2-.6)*i/m;quad('glass',E,a+.06,a+(w*2-.6)/m-.06,y0+.4,y1-.4,1.64,TL,[.02,0,.24,1])}for(let y=y0+3.2;y<y1-1;y+=3.2)bx('metal',E,c-w+.2,c+w-.2,1.6,1.72,y-.06,y+.06,hx(0x3f7a7a))}
    bx('plain',E,c-5.4,c-r,0,5,0,3.4,PK);bx('plain',E,c+r,c+5.4,0,5,0,3.4,PK);for(const s of[-1,1])bx('plain',E,Math.min(c+s*r,c+s*5.4),Math.max(c+s*r,c+s*5.4),0,5,3.4,7.6,PK);poly('plain',E,[...A0,[c-r,7.6],[c+r,7.6]],5,PK);K.rim('plain',E,A0,0,5,PK,-1);bx('plain',E,c-r,c+r,0,4.98,6.4,7.6,PK);bx('plain',E,c-5.7,c+5.7,0,5.3,7.6,8,LG);N.entry(E,c,{w:4.6,h:3,d:0});for(const s of[-1,1])ocol(wf(E),c+s*4.05-1.35,c+s*4.05+1.35,0,5,0,4);treeBlock(rect(E,c-7,c+7,0,8))}}
  // gym corner: curved wall of green glass and a cylinder clad in metal
  {const x=1475,z=-3680.7,q=LO?14:28,P=G.disc(x,z,3.6,q);if(!roadsAt(x,z,3.7)){solidBlock(G.disc(x,z,3.6,12),17);treeBlock(P);under(P);const F={o:[x,z],u:[1,0],n:[0,1]};lathe('metal',F,0,0,[[3.6,0],[3.6,17.4],[3.75,17.5],[3.75,17.9],[0,18]],q,[.72,.74,.75]);for(let y=2.4;y<17;y+=2.4)lathe('metal',F,0,0,[[3.61,y],[3.66,y+.03],[3.61,y+.08]],q,[.42,.45,.47])}
   for(const P of[g2,B])if(P)for(const X of edges(P)){const p=xz(X,X.L/2,0);if(p[1]<-3694||p[0]<1446||X.L<5||X.n[1]<.2)continue;const m=Math.round(X.L/1.8);for(let i=0;i<m;i++)quad('glass',X,X.L*i/m+.05,X.L*(i+1)/m-.05,5.4,12.6,.1,TL,[.02,0,.24,1]);for(const y of[5.2,9,12.6])bx('metal',X,0,X.L,.05,.2,y-.08,y+.08,hx(0x3f7a7a))}}
  // gate on 文心路: tall pylon of grey-pink stone with the name, pink wall, guard house
  {const[X,a]=G.at(S,1421,-3712);G.slide(X,a-3.4,a+.6,hx(0x9aa39f));
   const c=a+4.4;bx('ashlar',X,c-.9,c+.9,-1.9,-.7,0,7.6,ST);bx('ashlar',X,c-1.2,c+1.2,-2.1,-.5,0,.8,ST.map(v=>v*.85));bx('ashlar',X,c-1.15,c+1.15,-2.05,-.55,7.2,7.6,ST.map(v=>v*.9));sign(X,c-.62,c+.62,1.2,7,-.67,text('文心國民小學',{fg:'#f2ede2',v:true,f:SERIF,sz:.84}),64);ocol(wf(X),c-.9,c+.9,-1.9,-.7,0,6);treeBlock(rect(X,c-1.6,c+1.6,-2.6,0));
   for(let i=0;i<7;i++)for(const s of[-1,1]){const q=a+(s>0?8.2:-6.2)+s*i*4;if(q<2.1||q>X.L-2.1)continue;const p=xz(X,q,-.4);if(roadsAt(...p,.2)||inPlan(...p))continue;bx('plain',X,q-2,q+2,-.55,-.2,0,1.25,PK);bx('ashlar',X,q-2,q+2,-.62,-.13,1.25,1.4,ST);ocol(wf(X),q-2,q+2,-.55,-.2,0,2);if(i<1&&s>0)sign(X,q-1.8,q+1.8,.35,1.05,-.18,text('臺中市北屯區文心國民小學',{fg:'#5a3a34',f:SERIF,sz:.7}),50)}
   fillPoly([[1426.6,-3736.4],[1441.5,-3727.5],[1433.5,-3712.3],[1420.6,-3719.2]],.075,'plain',C(0xb9a79e));
   {const g=[[1415.7,-3751.9],[1428.5,-3742.9],[1419.4,-3724.4],[1406,-3733.1]];if(g.every(p=>inPoly(...p,S))){fillPoly(g,.09,'grass');const o=[1417,-3737];lathe('ashlar',{o,u:[1,0],n:[0,1]},0,0,[[1.6,0],[1.6,.5],[1.1,.6],[1.1,1.5],[0,1.5]],LO?8:16,ST);ocol({cx:o[0],cz:o[1],ax:1,az:0},-1.4,1.4,-1.4,1.4,0,2);treeBlock(G.disc(...o,2,8))}}}
  // green strip behind the wall on the west side, blue court between the wings
  G.court(1423,-3785,15,9,[1423,-3785],[1419.5,-3779],1,{pad:0x4a86b8,blue:0});
  G.rim(S,[[1421,-3712,34]],{hw:.8,h:1.9,wall:hx(0xc9a59a)});
  Y.rest('wxe',GY,LG,done,155200);
  plant([[1398,-3722,1.1],[1388,-3732,1.1],[1378,-3745,1.1],[1366,-3755,1.1],[1450,-3702],[1440,-3712],[1410,-3818,1.1],[1421.6,-3818,1.1],[1433,-3812,1.1],[1444.9,-3804,1.1],[1430,-3796],[1440,-3790],[1445,-3769],[1398,-3826,1.1],[1484,-3790],[1508,-3780]],3200,['luan','banyan','camphor','luan'],[[1421,-3712,20],[1432,-3728,14]],tr);
  HZP.push(['文心國小','文心路旁的小學，門口立著一根高高的石柱刻著校名，進門是粉紅色的圓拱門廊，上面接一座階梯狀的綠色玻璃塔。靠路口的體育館轉角有金屬圓筒塔。街道側照近年街景，校舍內側是推估的。',[1428,8,-3722],[8,9,38],90])});
 // ==== 明道普霖斯頓雙語小學
 site('pls',({K,N,Y,G,S,take,done,bar,panels,plant,tr,AT,put,bx,rod,lathe,sign,text,hx,wf,poly,quad,win,edges,xz,rect,under,flat})=>{const WH=hx(0xeceae4),GY=hx(0xb4b4b0),DG=hx(0x8f9290),BL=hx(0x2f62a8),BG=[.36,.56,.82],CC=hx(0xc4c0b8),YL=hx(0xe0b030),h=3.7,H=4*h,cx=1773.6,cz=-4096.6,R=18.6,M0=take(1760,-4138),near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.5,i0=M0?M0.findIndex(p=>near(p,[1746.9,-4072.8])):-1,i1=M0?M0.findIndex(p=>near(p,[1776.8,-4037.7])):-1,cut=i0>0&&i1>i0,/* the map draws the gym and the wings as one outline */M=cut?[...M0.slice(0,i0),[1740.4,-4062.3],...M0.slice(i1)]:M0,gym=cut?[[1753.1,-4082.5],[1727.8,-4098.9],[1714.4,-4078.7],[1739.7,-4061.9]]:null,gh=take(1727.5,-4112);
  if(M)N.block(M,{n:4,h,w:GY,t:WH,style:'band',bay:3.6,top:1},156000);
  // round drum: bands of blue windows, flat roof with a rim
  {const q=LO?24:48,F={o:[cx,cz],u:[1,0],n:[0,1]},y=5*h;solidBlock(G.disc(cx,cz,R,16),y);treeBlock(G.disc(cx,cz,R+.6,16));under(G.disc(cx,cz,R,16));lathe('plain',F,0,0,[[R,0],[R,y+1.1],[R-.5,y+1.1],[R-.5,y],[0,y]],q,GY);for(let f=0;f<5;f++){for(let i=0;i<q;i++){if(i%4===3)continue;const t0=(i+.06)/q*6.2832,t1=(i+.94)/q*6.2832,r=R+.05,p=(t,yy)=>[cx+Math.cos(t)*r,yy,cz+Math.sin(t)*r];put('glass',p(t0,f*h+1),p(t1,f*h+1),p(t1,f*h+3),p(t0,f*h+3),[.02,0,.24,1],BG,[cx,f*h+2,cz])}lathe('plain',F,0,0,[[R,f*h+3.4],[R+.22,f*h+3.4],[R+.22,f*h+3.65],[R,f*h+3.65]],q,WH)}}
  // gym: tall white-grey hall, blue rim, school name
  if(gym){const y=14.5;solidBlock(gym,y);treeBlock(gym);under(gym);for(const X of edges(gym)){quad('plain',X,0,X.L,0,y,0,WH);bx('ashlar',X,-.03,X.L+.03,0,.12,0,1,CC);bx('plain',X,-.1,X.L+.1,-.2,.35,y-.9,y,BL);if(X.L<8)continue;const m=Math.round(X.L/4);for(let i=0;i<m;i++){const c=X.L*(i+.5)/m;win(X,c-1.4,c+1.4,1.4,3.6,156600+i,.03,BL);win(X,c-1.4,c+1.4,y-3.4,y-1.4,156700+i,.03,BL)}for(let i=0;i<=m;i++){const a=Math.min(X.L-.25,Math.max(.25,X.L*i/m));bx('plain',X,a-.25,a+.25,0,.3,0,y-.9,GY)}}flat('plain',gym,y+.05,3,[.62,.63,.62]);
   const X=Y.near(edges(gym),1718,-4070,9);if(X){const w=Math.min(9,X.L/2-.6);sign(X,X.L/2-w,X.L/2+w,7.4,9.4,.36,text('明道普霖斯頓雙語小學',{fg:'#24549a',sz:.72}),60)}}
  // guard house in a blue frame, canopy of concrete over the gate with a yellow figure of crossed bars
  if(gh){solidBlock(gh,3.4);treeBlock(gh);under(gh);for(const X of edges(gh)){quad('plain',X,0,X.L,0,3,0,WH);if(X.L>2)quad('glass',X,.4,X.L-.4,.9,2.6,.04,BG,[.02,0,.24,1]);bx('metal',X,0,X.L,0,.12,.78,.92,BL);bx('metal',X,0,X.L,0,.12,2.6,2.74,BL);bx('plain',X,-.5,X.L+.5,-.4,.6,3,3.4,BL)}flat('plain',gh,3.4,3,CC)}
  {const[X,a0]=G.at(S,1735,-4117.5),a=a0,U=(l,r,b0,b1,y0,y1,c)=>bx('plain',X,a+l,a+r,b0,b1,y0,y1,c);U(-7,7,-6,-.6,5.2,5.9,CC);for(const s of[-6.4,6.4])for(const b of[-5.3,-1.3]){const p=xz(X,a+s,b);if(inPlan(...p))continue;U(s-.35,s+.35,b-.35,b+.35,0,5.2,CC);ocol(wf(X),a+s-.35,a+s+.35,b-.35,b+.35,0,4);treeBlock(rect(X,a+s-1,a+s+1,b-1,b+1))}
   U(3.1,3.7,-3.6,-3,5.9,9.6,YL);U(1.6,5.2,-3.6,-3,7.8,8.4,YL);treeBlock(rect(X,a-8,a+8,-7,0));G.slide(X,a-5.6,a-1.2,hx(0x5f7fa8))}
  fillPoly([[1739.8,-4116],[1753.9,-4110.9],[1746,-4098],[1737,-4104]],.075,'plain',C(0xb0a498));
  // green courts between the building and the track
  G.court(1803.6,-4105,20,11,[1803.6,-4105],[1794,-4087.6],0,{pad:0x5f9a6c,blue:0});G.court(1783,-4066,18,9.6,[1783,-4066],[1773.4,-4048.6],0,{pad:0x5f9a6c,blue:0});
  G.rim(S,[[1735,-4117.5,9]],{hw:.7,h:2,wall:hx(0xc4c0b8),bar:[.2,.36,.6]});
  Y.rest('pls',WH,GY,done,157000);
  plant([[1830,-4116,1.05],[1822,-4122,1.05],[1812,-4126],[1838,-4098,1.05],[1836,-4080,1.05],[1828,-4060,1.05],[1818,-4042,1.05],[1802,-4036],[1790,-4032],[1744,-4132],[1712,-4106],[1708,-4092]],3300,['luan','camphor','luan'],[[1735,-4117.5,9]],tr);
  HZP.push(['普霖斯頓小學','河北路上的雙語小學，最好認的是一座圓形的教學大樓，繞著一圈圈藍色的窗戶。校門是水泥雨棚，上面立著黃色的十字形雕塑。街道側照近年街景，背面和內側是推估的。',[1758,9,-4104],[-34,12,-30],95])})}
