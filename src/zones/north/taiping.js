// ---------- 臺中市北區太平國民小學 and 臺中女兒館 on 太平路 ----------
// Known: outlines, heights (3D building model of the land survey), roofs, track, trees (aerial view of the land survey, 2024), arches on the ground floor, red and orange panels, booth with a tiled roof, coloured fence (street photos of 2024 and 2025).
// Estimated: backs of the buildings, the hall, planting.
if(NSITE&&NSITE.tai&&AREA.site('zones/north/taiping.js')){const S=NSITE.tai,LO=QN==='low',K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),{AT,put,bx,rod,lathe,flat,sign,text,hx}=K,{quad,win,edges,under,rect,xz,bars,block,gallery,plain}=N,{near,long,arches}=Y,[done,take]=NTAKE('tai');
 for(const L of[TREES,LAMPS])for(let i=L.length;i--;)if(inPoly(L[i][0],L[i][1],S))L.splice(i,1);fillPoly(S,.045,'yard');
 const WH=[.8,.78,.72],RD=hx(0xb4553f),OG=hx(0xd08a4a),GY=[.6,.6,.57],DK=[.08,.085,.09],n=5,h=3.65,H=n*h;
 // ==== front building along 太平路
 {const P=take(247,-1403),E=edges(P),A=near(E,240,-1392,40);solidBlock(P,H);treeBlock(P);under(P);E.forEach((X,j)=>{const L=X.L;if(X!==A){if(L>25&&X.n[1]<0)gallery(X,{n,h,d:2.3,wall:WH,room:[.8,.78,.72],rail:'solid',col:.2,k:66000+j*40,bay:4.4});else plain(X,{n,h,wall:WH,k:66100+j*30,top:1});return}
   const m=Math.round(L/4.4),w=L/m;gallery(X,{n:1,h,d:2.6,wall:WH,room:[.72,.66,.58],col:0,k:66200,bay:4.4});arches(X,0,L,m,0,h+.1,WH,{b:.12,d:.5,pier:.5});quad('plain',X,0,L,h,H+1,0,WH);bx('plain',X,-.05,L+.05,-.3,.3,H+.8,H+1.05,RD);
   for(let f=1;f<n;f++)for(let i=0;i<m;i++){win(X,w*i+.6,w*(i+1)-.6,f*h+1.15,f*h+h-.6,66300+i+f*11,.03);bx('plain',X,w*i+.5,w*(i+1)-.5,.02,.16,f*h+.05,f*h+.95,(i+f)%3?RD:OG)}for(let i=0;i<=m;i++){const a=Math.min(L-.22,Math.max(.22,w*i));bx('plain',X,a-.22,a+.22,0,.34,h,H+1,WH)}
   sign(X,L/2-9,L/2+9,H-.55,H+.75,.36,text('臺中市北區太平國民小學',{fg:'#8a3a28',f:K.SERIF,sz:.86}),56)});flat('plain',P,H+.1,3,[.6,.59,.55])}
 // round stair towers on the yard side, stair houses between the wings
 for(const[x,z]of[[247,-1418],[282,-1382]]){const P=take(x,z);if(!P)continue;const c=cen(P),F={o:c,u:[.7,-.71],n:[.71,.7]};lathe('plain',F,0,0,[[3.2,0],[3.2,21.8],[2.6,22.4],[0,22.6]],LO?12:26,WH);for(let f=0;f<5;f++)lathe('glass',F,0,0,[[3.24,f*h+1.2],[3.24,f*h+2.8]],LO?12:26,[.7,.8,.84]);solidBlock(P,21.8);treeBlock(P);under(P)}
 for(const[x,z]of[[313,-1420],[221,-1436],[257,-1471],[289,-1446]]){const P=take(x,z);if(P)block(P,{n:6,h:3.5,h0:3.7,w:hx(0xc98f72),t:WH,ww:.7,bay:4},66400+x|0)}
 for(const[x,z]of[[239,-1449],[273,-1463],[301,-1433]]){const P=take(x,z);if(!P)continue;solidBlock(P,H);treeBlock(P);under(P);const m=[262,-1425];edges(P).forEach((X,j)=>{const p=xz(X,X.L/2,0),inn=(m[0]-p[0])*X.n[0]+(m[1]-p[1])*X.n[1]>0;if(X.L>14&&inn)gallery(X,{n,h,d:2.2,wall:WH,room:[.8,.78,.72],rail:'solid',col:.2,k:66500+j*30+x|0,bay:4.4});else plain(X,{n,h,wall:WH,k:66700+j*30+x|0,top:.6})});Y.ridge(P,H+.65,1.3,[.8,.81,.79],.4,0)}
 // 大禮堂: folded pale roof
 {const P=take(317,-1371);block(P,{n:3,h:5.4,h0:6,w:WH,t:RD,style:'fin',pier:.4,door:[300,-1350]},66800);Y.ridge([[311,-1385],[343,-1395],[339,-1370],[307,-1342]],17.9,1.9,[.74,.79,.75],0,0)}
 // guard booth with an orange hipped roof, gate, name on tiles
 {const F={o:[224,-1386.5],u:[.6975,.7166],n:[.7166,-.6975],L:20},E=edges(S).filter(X=>X.L>40).reduce((r,X)=>{const d=Math.abs((224-X.o[0])*X.n[0]+(-1386-X.o[1])*X.n[1]);return d<r[0]?[d,X]:r},[1e9])[1],t=(224-E.o[0])*E.u[0]+(-1386-E.o[1])*E.u[1],L=E.L,q=[[t+7,t+10.4],[-3.8,-.6]];treeBlock(rect(E,t-8,t+12,-5,3));
  const B=rect(E,q[0][0],q[0][1],q[1][0],q[1][1]);solidBlock(B,2.8);under(B);for(const X of edges(B)){quad('plain',X,0,X.L,0,2.8,0,WH);win(X,.5,X.L-.5,1,2.2,66900,.02,RD)}Y.ridge(B,2.85,1.3,OG,.7,1.7,LMT.rtile?'rtile':'rib');
  for(const a of[t-6,t+6]){bx('plain',E,a-.45,a+.45,-.5,.4,0,3.4,RD);bx('plain',E,a-.55,a+.55,-.6,.5,3.4,3.6,WH);ocol(K.wf(E),a-.45,a+.45,-.5,.4,0,3.4)}bars(E,t-5.5,t-1.5,-.7,.05,1.6,[.7,.72,.74]);ocol(K.wf(E),t-5.5,t-1.5,-.8,-.6,0,1.7);
  bx('plain',E,t-15.5,t-6.6,-.35,.1,0,2.3,hx(0x8e4a3a));sign(E,t-15,t-7.1,.9,1.8,.13,text('太平國小',{fg:'#f3e7cf',f:K.SERIF,sz:.86}),60);ocol(K.wf(E),t-15.5,t-6.6,-.35,.1,0,2.3);flat('ashlar',rect(E,t-5.4,t+5.4,-14,1),.135,1.4,[.5,.46,.42]);
  // coloured fence with a pattern of diamonds
  const CC=[RD,OG,hx(0xe0bf52),hx(0x6fa36a),hx(0x4f86b0),hx(0x8a6aa6)];for(const X of edges(S)){const l=X.L;if(l<6||roadsAt(...xz(X,l/2,0),.2))continue;const m=Math.round(l/3.2);for(let i=0;i<m;i++){const a=l*i/m,b=l*(i+1)/m;if(X===E&&b>t-15.6&&a<t+6.3)continue;const p=xz(X,(a+b)/2,3.4);if(!roadsAt(...p,3)||inPlan(...xz(X,(a+b)/2,-.6)))continue;const c=CC[i%6];bx('plain',X,a,b,-.15,.1,0,.55,WH);bx('plain',X,a-.13,a+.13,-.15,.13,0,1.75,c);bx('metal',X,a,b,-.03,.03,1.5,1.58,c);bx('metal',X,a,b,-.03,.03,.62,.68,c);const g=LO?2:4,v=(b-a)/g;for(let j=0;j<g;j++){const s=a+v*j;rod('metal',AT(X,s,0,.65),AT(X,s+v,0,1.54),.025,c,4);rod('metal',AT(X,s+v,0,.65),AT(X,s,0,1.54),.025,c,4)}ocol(K.wf(X),a,b,-.15,.12,0,1.75)}}
  const L2=[];for(let i=0;i<9;i++){const a=t+16+i*7;if(a>L-3)break;const p=xz(E,a,-4.4);if(!inPlan(...p)&&inPoly(...p,S))L2.push([...p,9+2*zh(i,2,785)])}palmSet(L2)}
 // sports ground of the school, lawn in the inner yard
 {for(const X of[SCHOOLG,WMAP])if(X){const t=X.tracks.find(t=>Math.hypot(t.c[0]-325,t.c[1]+1510)<10);if(t){t.col=[.24,.17,.21];t.c=[327.6,-1511]}}
  fillPoly([[250,-1424],[284,-1391],[299,-1406],[299,-1420],[285,-1434],[270,-1450],[262,-1454],[243,-1436]],.055,'grass');
  const c=[372,-1512],u=[.7369,-.676],n=[.676,.7369],bc=(o,l,d,x)=>{const E={o,u:x},r=rect(E,-l/2-1,l/2+1,-d/2-1,d/2+1);if(!NSITE.b.some(b=>r.some(q=>inPoly(...q,b.p))))ballCourt({p:r,k:0,blue:1,c:[[...o,l,d,...x]]})};bc([370.5,-1526],24,13,u);bc([351,-1506.5],24,13,u);
  const no=NSITE.b.filter(b=>b.k==='tai').map(b=>b.p),add=N.fence(S,WMAP.tracks.filter(t=>Math.hypot(t.c[0]-327,t.c[1]+1511)<10),no,6.6,['banyan','camphor','luan','banyan']);let k=950;for(const[x,z]of[[248,-1440],[255,-1447],[296,-1410],[292,-1424],[252,-1427],[274,-1505],[280,-1498],[268,-1492],[290,-1520],[284,-1512],[296,-1530]])add(x,z,k++,.85+.4*zh(k,5,786))}
 Y.rest('tai',WH,RD,done,66950);
 // ==== 臺中女兒館: three storeys behind upright fins in purple, yellow and grey
 if(NSITE.nv){fillPoly(NSITE.nv,.05,'yard');const P=NSITE.of('nv','臺中女兒館'),n=3,h=3.9,T=n*h,E=edges(P),A=near(E,280,-1322,8);solidBlock(P,T);treeBlock(P);under(P);E.forEach((X,j)=>{if(X!==A&&X.L<12){plain(X,{n,h,wall:WH,k:67000+j*20,top:.6});return}const L=X.L,f=X===A;quad('plain',X,0,L,0,T+.6,0,WH);for(let q=0;q<n;q++){const m=Math.round(L/2.2);for(let i=0;i<m;i++)win(X,L*i/m+.15,L*(i+1)/m-.15,q*h+.6,q*h+h-.5,67050+i+q*9,.02,DK)}
   const m=Math.round(L/.62),CC=[hx(0x7d5a9c),hx(0xe2bb3e),[.66,.67,.68],hx(0xa98cc0),[.78,.78,.77]];for(let i=0;i<=m;i++){const a=L*i/m;bx('plain',X,a-.05,a+.05,.35,.8,h-.2-(zh(i,1,787)*.8),T+.6-zh(i,2,787)*1.2,CC[zh(i,3,787)*5|0])}for(const y of[h+.1,T-.6])bx('metal',X,0,L,.1,.4,y,y+.1,[.6,.62,.63])});
  if(A){N.entry(A,A.L/2,{w:4.4,h:2.9,d:0});sign(A,A.L/2-3,A.L/2+3,3.05,3.6,.86,text('臺中女兒館',{fg:'#6a4590',sz:.9}),60)}flat('plain',P,T+.1,3,[.45,.45,.43])}
 HZP.push(['太平國小','太平路上的百年小學，一樓是一整排拱廊，樓上貼紅橘色的板子，圍牆有彩色菱形花格。校內的牆面和植栽是推估的。',[238,6,-1398],[-22,9,30],70]);
 K.done(.25)}
