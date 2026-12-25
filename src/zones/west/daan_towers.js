// ---------- 大安國王大樓 and 大安國際大樓: the twin towers of 忠明南路 (42 storeys, 151 m, 1990s) ----------
// Known: outlines (OpenStreetMap), storeys and height; from press photos of 2023 white bands between blue-green glass on every storey, a brown crown of three storeys with a sunken strip of glass, a white arch like an eye high up in the middle
// of each front, a round corner shaft in the same bands, a red and white mast on one of the two.
// Estimated: which of the two has the mast, the lowest storeys and entrances, where the round shaft stands.
if(WCLU&&WCLU.twin.every(Boolean)){const LO=QN==='low';WCLU.twin.forEach((Q,ti)=>{const K=landmarkKit(),{AT,bx,put,rod,ball,lathe,sign,text,hx}=K,{quad,edges,under,roof}=SCHK(K),WH=[.8,.81,.79],TE=[.33,.62,.6],BR=hx(0x5a4a40),BD=hx(0x443830),G0=11,NF=38,FH=3.35,H=G0+NF*FH-3*FH,TOP=H+3*FH,E=edges(Q),EY=H-6*FH;solidBlock(Q,TOP);treeBlock(Q);under(Q);
 E.forEach((G,ei)=>{const L=G.L,n=Math.max(1,Math.round(L/(LO?6:3)));
  for(let f=0;f<NF-3;f++){const y=G0+f*FH;for(let i=0;i<n;i++){const k=zh(i+f*41,ei+ti*7,355)*4|0;quad('glass',G,L*i/n,L*(i+1)/n,y+1.35,y+FH,0,TE,[k/4,.05,(k+1)/4,.95])}bx('plain',G,-.12,L+.12,-.1,.12,y,y+1.38,WH)}
  if(!LO){for(let i=0;i<=n*2;i++){const a=L*i/n/2;quad('metal',G,a-.03,a+.03,G0,H,.135,[.42,.5,.5],MKUV)}}
  // crown
  bx('plain',G,-.2,L+.2,-.4,.2,H,H+.9,BR);bx('plain',G,-.2,L+.2,-.4,.2,TOP-1.3,TOP+.6,BR);for(const[a,b]of[[-.2,1.8],[L-1.8,L+.2]])bx('plain',G,a,b,-.4,.2,H+.9,TOP-1.3,BR);quad('glass',G,1.8,L-1.8,H+.9,TOP-1.3,-.1,TE,[0,0,.25,1]);bx('plain',G,1.8,L-1.8,-.1,.08,H+4.3,H+5.4,BD);bx('plain',G,-.35,L+.35,-.5,.4,TOP+.6,TOP+.95,BD);
  // eye: white arch with a small round window under it, glass between
  {const c=L/2,m=LO?8:18,arc=(r0,r1,y,d,col)=>{const P=[];for(let i=0;i<=m;i++){const t=Math.PI*i/m;P.push([c+Math.cos(t)*r1,y+Math.sin(t)*r1])}for(let i=m;i>=0;i--){const t=Math.PI*i/m;P.push([c+Math.cos(t)*r0,y+Math.sin(t)*r0])}K.ext('plain',G,P,.1,d,col,false)};
   const D=[];for(let i=0;i<=m;i++){const t=Math.PI*i/m;D.push([c+Math.cos(t)*3.6,EY+Math.sin(t)*3.6])}K.poly('glass',G,[[c+3.6,EY-2.6],...D,[c-3.6,EY-2.6]],.16,TE.map(v=>v*.8));arc(3.1,4.4,EY,.55,WH);for(const s of[-1,1])bx('plain',G,Math.min(c+s*4.2,c+s*5.6),Math.max(c+s*4.2,c+s*5.6),.1,.5,EY-.35,EY+.5,WH);const O=[];for(let i=0;i<m;i++){const t=i/m*6.2832;O.push([c+Math.cos(t)*1.55,EY-1.1+Math.sin(t)*1.55])}K.ext('plain',G,O,.16,.42,WH,false);K.poly('glass',G,O.map(([a,y])=>[c+(a-c)*.6,EY-1.1+(y-EY+1.1)*.6+.25]),.44,[.3,.42,.42])}
  // lower storeys: stone piers, tall glass, canopy
  quad('glass',G,0,L,.2,G0-.6,-.05,[.55,.68,.7],[0,0,.25,1]);bx('ashlar',G,-.1,L+.1,-.3,.3,G0-1.1,G0+.05,[.42,.36,.31]);bx('ashlar',G,-.1,L+.1,-.3,.25,4.6,5.3,[.42,.36,.31]);const p=Math.max(2,Math.round(L/6));for(let i=0;i<=p;i++){const a=Math.min(L-.55,Math.max(.55,L*i/p));bx('ashlar',G,a-.55,a+.55,-.2,.4,0,G0-1.1,[.44,.38,.33])}
  if(!LO)for(let i=0;i<p*3;i++)quad('metal',G,L*i/p/3-.04,L*i/p/3+.04,0,G0-1.1,.0,[.2,.2,.19],MKUV)});
 roof(Q,TOP+.1);
 // front to 忠明南路
 const road=-2915,F=E.filter(G=>G.L>25).sort((a,b)=>{const d=G=>Math.abs(AT(G,G.L/2,0,0)[0]-road);return d(a)-d(b)})[0],m=F.L/2;bx('plain',F,m-5,m+5,0,3.4,4.3,4.75,BR);for(const s of[-1,1]){bx('ashlar',F,m+s*4.4-.3,m+s*4.4+.3,2.6,3.2,0,4.3,[.44,.38,.33]);ocol(K.wf(F),m+s*4.4-.3,m+s*4.4+.3,2.6,3.2,0,4)}bx('ashlar',F,m-5.4,m+5.4,0,3.8,0,.14,[.44,.43,.4]);sign(F,m-4.2,m+4.2,5.5,6.9,.34,text(ti?'大安國際大樓':'大安國王大樓',{fg:'#e0c070',f:K.SERIF,sz:.84}),60);
 // round shaft in the back corner
 {const B=E.filter(G=>Math.abs(G.n[0]*F.n[0]+G.n[1]*F.n[1])<.3)[ti],a=B.L*.5+(AT(B,B.L,0,0)[0]-AT(B,0,0,0)[0])*(F.n[0])*-.5*.7,N=LO?8:14;for(let f=0;f<NF-1;f++){const y=G0+f*FH;lathe('plain',B,a,0,[[1.9,y],[1.9,y+1.4]],N,WH);lathe('glass',B,a,0,[[1.82,y+1.4],[1.82,y+FH]],N,TE)}lathe('plain',B,a,0,[[1.9,TOP-FH],[1.9,TOP+1.2],[0,TOP+1.25]],N,WH);lathe('ashlar',B,a,0,[[1.9,0],[1.9,G0]],N,[.44,.38,.33]);ocol(K.wf(B),a-1.6,a+1.6,0,1.7,0,4)}
 // lift house and mast
 {const w=F.L*.24,D=-Math.min(...Q.map(p=>(p[0]-F.o[0])*F.n[0]+(p[1]-F.o[1])*F.n[1]));bx('plain',F,m-w,m+w,-D*.75,-D*.3,TOP,TOP+6.6,BR);bx('plain',F,m-w-.5,m+w+.5,-D*.75-.5,-D*.3+.5,TOP+6.6,TOP+7.2,BD);if(ti===0){const y=TOP+7.2,b=-D*.52;for(let i=0;i<9;i++){const c=i%2?[.75,.75,.73]:hx(0xb83228),r=1.1*(1-i/10),q=1.1*(1-(i+1)/10);for(const[x,z]of[[1,1],[1,-1],[-1,-1],[-1,1]]){rod('metal',AT(F,m+x*r,b+z*r,y+i*2.1),AT(F,m+x*q,b+z*q,y+(i+1)*2.1),.09,c,5);rod('metal',AT(F,m+x*r,b+z*r,y+i*2.1),AT(F,m-z*q,b+x*q,y+(i+1)*2.1),.05,c,4)}}rod('metal',AT(F,m,b,y+18.5),AT(F,m,b,y+25),.08,hx(0xb83228),5);for(const h of[4.2,8.4])lathe('metal',F,m,b,[[1.8,y+h],[1.8,y+h+.15],[.4,y+h+.2]],10,[.7,.7,.68])}}
 K.done(.3)});
 HZP.push(['大安雙子星大樓','忠明南路兩側的大安國王大樓和大安國際大樓，1990 年代落成，各 42 層、151 公尺。白色和藍綠色一層層相間，高處的圓拱窗看起來像眼睛。',[-2912,70,316],[120,30,-190],260])}
