// ---------- 梅川 to 公益路 in 西區: 茄苳公園 with the old bishopwood and 茄苳王公廟, 民龍公園, 慈濟靜思堂, 模範市場 ----------
// Known: outlines, canopy, lawn and pond (aerial view of 2024), height of 靜思堂 (3D building model of the land survey); street side of 茄苳公園 and 靜思堂 (street view of November 2024), hall of 模範市場 (March 2022), 民龍公園 (photo of December 2016).
// Estimated: inside and back of the small temple, garden side of 靜思堂, which tree stands where, goods in the market.
if(NSITE&&NSITE.jdp&&AREA.site('zones/north/jiadong.js')){const LO=QN==='low',X_=c=>MKHX(c),
 site=(key,f)=>{const K=landmarkKit(),N=NCHK(K),T=TKIT(K,N),G=GKIT(K,N),S=NSITE[key];f(K,N,T,G,S);K.done(.25)},
 grove=(S,seed,step,ok,pick)=>{const x0=Math.min(...S.map(p=>p[0])),x1=Math.max(...S.map(p=>p[0])),z0=Math.min(...S.map(p=>p[1])),z1=Math.max(...S.map(p=>p[1]));let k=0;for(let a=x0;a<x1;a+=step)for(let b=z0;b<z1;b+=step){k++;const x=a+zh(k,1,seed)*step*.6,z=b+zh(k,2,seed)*step*.6;if(!inPoly(x,z,S)||lineDist(x,z,[...S,S[0]])<1.6||roadsAt(x,z,1.6)||inPlan(x,z)||!ok(x,z)||TREES.some(t=>Math.hypot(t[0]-x,t[1]-z)<step*.62))continue;TREES.push([x,z,...pick(k,x,z)])}},
 bench=(K,x,z,r)=>{const F={o:[x,z],u:[Math.cos(r),Math.sin(r)],n:[-Math.sin(r),Math.cos(r)]};K.bx('plain',F,-.9,.9,-.22,.22,.42,.5,X_(0x8a6242));for(const a of[-.65,.65])K.bx('ashlar',F,a-.12,a+.12,-.2,.2,0,.42,[.62,.6,.56]);ocol(K.wf(F),-.9,.9,-.25,.25,0,.6)};
 // ==== 茄苳公園
 site('jdp',(K,N,T,G,S)=>{G.clear(S,'grass');const{AT,bx,rod,lathe,sign,text,hx,wf}=K,RD=hx(0xb8322a),ST=hx(0xb5b0a4),tree=[-723,-1749];
  // paved forecourt along 梅川東路 and the walk to the temple, pond with a stone edge
  const road=G.at(S,-761,-1748)[0];for(const p of[[[-757.5,-1741],[-738,-1789]]])G.stripe(p[0],p[1],3.4,.07,C(0xb9b4aa),'pave');
  {const q=[[-746,-1773],[-727,-1773.5],[-724.5,-1769.8],[-725,-1761],[-737,-1759.5],[-752,-1763]].filter(p=>inPoly(...p,S));if(q.length>3)fillPoly(q,.1,'pave',C(0xc4b2a4))}
  G.stripe([-737,-1760],[-736,-1722],2,.08,C(0xa89a88),'pave');G.stripe([-736,-1722],[-768,-1712],2,.08,C(0xa89a88),'pave');
  {const q=[[-752,-1743],[-747.5,-1748.5],[-742,-1746],[-742.5,-1737],[-749,-1731.5],[-754,-1735]].filter(p=>inPoly(...p,S));if(q.length>4){fillPoly(q,.12,'plain',C(0x3f5648));treeBlock(q);q.forEach((p,i)=>{const r=q[(i+1)%q.length],X=K.face(p,r,[-748,-1740]);const m=Math.max(1,Math.round(X.L/1.1));for(let j=0;j<m;j++){const a=X.L*(j+.5)/m;T.blob(X,a,.1,.12,.5+.15*zh(i,j,472),.55,1.1,.8,[.5,.49,.46],7)}ocol(wf(X),0,X.L,-.2,.5,0,1)})}}
  // temple under the tree: open porch on red columns, orange roof with raised ends, faces 梅川東路
  {const F=K.face([-725,-1770],[-724.6,-1763.4],[-715,-1767]),L=F.L,R=TKIT(K,N,{roof:'barrel',tint:[1.05,.72,.5],ridge:hx(0xb5522c),edge:hx(0xc9a04a),soffit:hx(0x8f2a24)}),P=N.rect(F,.5,L-.5,-6.6,-3);treeBlock(N.rect(F,-1.6,L+1.6,-8,2.4));bx('ashlar',F,-.9,L+.9,-7.2,.9,0,.22,[.82,.78,.72]);solidBlock(P,5);
   bx('brick',F,.5,L-.5,-6.6,-3,.22,4.6,[.95,.7,.6]);T.doors(F,1.3,L-1.3,-2.96,.3,3.3,4,hx(0x7d2a22));for(const a of[.3,L-.3])for(const b of[-.1,-2.7])T.pole(F,a,b,.22,4.4,.2,RD);bx('gold',F,.1,L-.1,-.3,.05,3.7,4.4,hx(0xb89a5a));sign(F,L/2-1.5,L/2+1.5,3.75,4.35,.08,text('茄苳王公',{bg:'#7a1c18',fg:'#e8c060',f:K.SERIF,sz:.84}),64);T.brackets(F,.1,L-.1,-.15,4.35,.75,.7);
   R.gable(F,[-.8,L+.8,-7.3,1],6.9,5.1,.9,hx(0x9a2a22));if(!LO)T.crest(F,0,L,-3.15,7.1,.7);
   for(const a of[1.2,L/2,L-1.2]){rod('plain',AT(F,a,.1,3.7),AT(F,a,.1,3.45),.02,RD,4);lathe('plain',F,a,.1,[[.07,3.46],[.24,3.35],[.29,3.14],[.24,2.94],[.07,2.82]],LO?6:12,hx(0xd8352a))}
   lathe('plain',F,L/2,1.9,[[.34,0],[.44,.25],[.3,.5],[.5,.85],[.55,1.2],[.46,1.25]],LO?8:14,hx(0x9a9890));ocol(wf(F),L/2-.5,L/2+.5,1.4,2.4,0,1.5);
   // stone lamp in the shape of a small tower
   T.lamp(F,-2.6,1.6,1.5);bx('plain',F,L/2-1.1,L/2+1.1,-1.6,-.9,.22,1.05,RD)}
  // the old bishopwood: a ring of stone posts, red cloth round the trunk
  {for(let i=0;i<3;i++)TREES.push([tree[0]+Math.cos(i*2.1+.4)*1.5,tree[1]+Math.sin(i*2.1+.4)*1.5,1.6-.15*i,'camphor']);const F={o:tree,u:[1,0],n:[0,1]},m=LO?10:16;for(let i=0;i<m;i++){const t=i/m*6.2832,p=[Math.cos(t)*3.1,Math.sin(t)*3.1];if(inPlan(tree[0]+p[0],tree[1]+p[1]))continue;bx('plain',F,p[0]-.1,p[0]+.1,p[1]-.1,p[1]+.1,0,.85,ST)}lathe('plain',F,0,0,[[1.9,0],[1.55,.35],[1.36,1.2],[1.4,2.6],[1.7,3.3],[1.2,3.5],[0,3.6]],LO?10:18,hx(0x6b5a48));lathe('plain',F,0,0,[[1.38,1.45],[1.44,1.5],[1.44,2.05],[1.38,2.1]],LO?10:18,hx(0xb8221c));ocol(wf(F),-1.5,1.5,-1.5,1.5,0,3)}
  // fence of rust-brown bars along the walk, with a name plate, low white posts by the temple
  {const F=K.face([-759.5,-1735.6],[-745.5,-1768.5],[-730,-1745]),A=2,B=F.L-2;bx('metal',F,A,B,-3.1,-3,.12,.2,hx(0x4a3428));bx('metal',F,A,B,-3.1,-3,1.02,1.1,hx(0x4a3428));const m=Math.round((B-A)/(LO?.7:.24));for(let i=0;i<=m;i++){const a=A+(B-A)*i/m;bx('metal',F,a-.03,a+.03,-3.08,-3.02,0,1.15,hx(0x5a4030))}ocol(wf(F),A,B,-3.2,-2.9,0,1.4);bx('plain',F,A-1.6,A-.1,-3.2,-2.9,0,1.25,hx(0x6a3f2c));sign(F,A-1.5,A-.2,.45,.95,-2.88,text('茄苳公園',{fg:'#efe6d4',sz:.8}),90)
   ;for(let i=0;i<7;i++){const x=-744+i*2.2,z=-1775.6-i*.1;if(inPoly(x,z,S)){const Q={o:[x,z],u:[1,0],n:[0,1]};bx('plain',Q,-.12,.12,-.12,.12,0,.8,ST)}}}
  const lawn=(x,z)=>x>-733&&z>-1757&&z<-1727||Math.hypot(x+700,z+1750)<22;
  grove(S,953,6.6,(x,z)=>!lawn(x,z)&&Math.hypot(x-tree[0],z-tree[1])>9&&!(x<-724&&z<-1758&&z>-1775)&&!(x>-756&&x<-740&&z>-1751&&z<-1730)&&!(x>-742&&x<-731),k=>[.95+.5*zh(k,3,953),k%3?'banyan':'camphor']);
  for(const[x,z,r]of[[-734,-1733,1.5],[-734,-1744,1.5],[-752,-1716.5,-.3]])if(inPoly(x,z,S))bench(K,x,z,r);
  HZP.push(['茄苳公園','梅川東路旁的小公園，樹蔭下有相傳上千年的老茄苳樹和祭拜它的茄苳王公廟，後面有水池和草地。靠路這一面照 2024 年街景，廟的背面和裡面是推估的，樹幹比例簡化了。',[-726,4,-1766],[-24,4,-9],60])});
 // ==== 梅川 runs under a green strip between 梅川西路 and 梅川東路: grass, two rows of old trees, cut at the crossings
 {const ROW=[[[[-1118,-1512.5],[-1010,-1555.5],[-968,-1572.5]],[[-1128,-1485],[-1040,-1520.5],[-972,-1548]]],[[[-944,-1582.5],[-861,-1616]],[[-934,-1562.5],[-842,-1600]]],[[[-853,-1622],[-837.5,-1655],[-811,-1711]],[[-839,-1603],[-830,-1619],[-795,-1699]]],[[[-804,-1724],[-785,-1766],[-759,-1824],[-733.5,-1879]],[[-784,-1721],[-764,-1766],[-742,-1814],[-720,-1862]]],[[[-708,-1925],[-656,-1946],[-556,-1988]],[[-700,-1909.5],[-646,-1929],[-551,-1967.5]]]],
  at=(L,t)=>{const D=L.slice(1).map((q,i)=>Math.hypot(q[0]-L[i][0],q[1]-L[i][1])),T=D.reduce((a,b)=>a+b);let l=t*T;for(let i=0;i<D.length;i++){if(l<=D[i]||i===D.length-1){const k=Math.min(1,l/D[i]);return[L[i][0]+(L[i+1][0]-L[i][0])*k,L[i][1]+(L[i+1][1]-L[i][1])*k]}l-=D[i]}},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  ROW.forEach(([A,B],r)=>{const len=Math.hypot(A[0][0]-A[A.length-1][0],A[0][1]-A[A.length-1][1]),n=Math.round(len/4);let run=[];const flush=()=>{if(run.length>1)fillPoly([...run.map(q=>q[0]),...run.map(q=>q[1]).reverse()],.07,'grass');run=[]};
   for(let i=0;i<=n;i++){const p=at(A,i/n),q=at(B,i/n),a=mix(p,q,.14),b=mix(p,q,.86);if([a,b,mix(p,q,.5)].some(c=>roadsAt(...c,1)||inPlan(...c))){flush();continue}run.push([a,b]);if(i%2===0)for(const t of[.27,.73]){const x=mix(p,q,t),j=zh(i,r*2+(t>.5?1:0),956);x[0]+=(j-.5)*2;if(!roadsAt(...x,2)&&!inPlan(...x)&&!TREES.some(e=>Math.hypot(e[0]-x[0],e[1]-x[1])<5))TREES.push([...x,.95+.4*j,j>.75?'banyan':'camphor'])}}flush()})}
 // ==== 民龍公園
 site('mlp',(K,N,T,G,S)=>{G.clear(S,'grass');const u=[.42,.907];G.stripe([-757,-2236],[-694,-2217],2.2,.08,C(0xb0a596),'pave');G.stripe([-735,-2193],[-716,-2254],2,.08,C(0xb0a596),'pave');const o=[-726,-2225];fillPoly(G.disc(...o,4.2,LO?12:24),.1,'pave',C(0xb9ad9c));for(let i=0;i<4;i++){const t=i*1.571+.4;bench(K,o[0]+Math.cos(t)*3.2,o[1]+Math.sin(t)*3.2,t+1.571)}
  // hedge along 博館路 side, gaps at the paths
  for(const X of N.edges(S)){if(X.L<14)continue;for(let a=1.5;a<X.L-3;a+=3){const p=N.xz(X,a+1.4,-1.6);if(Math.abs((p[0]+757)*.29-(p[1]+2236)*.957)<3||Math.abs((p[0]+735)*.955+(p[1]+2193)*.297)<3||inPlan(...p)||roadsAt(...p,1.2))continue;K.bx('plain',X,a,a+3,-2.1,-1.1,0,.8,X_(0x5f8038))}}
  TREES.push([-716,-2212,1.9,'banyan']);grove(S,954,7.4,(x,z)=>(x<-733||z>-2206||x>-700||z<-2246)&&Math.hypot(x+716,z+2212)>10&&Math.hypot(x+726,z+2225)>7&&Math.abs((x+757)*.29-(z+2236)*.957)>1.8&&Math.abs((x+735)*.955+(z+2193)*.297)>1.8,k=>[.9+.4*zh(k,3,954),['camphor','banyan','luan'][k%3]]);
  HZP.push(['民龍公園','龍邦世貿雙塔後面的社區公園，草地中央有大榕樹，西側是一片樹蔭。步道和長椅的位置是照空拍圖推估的。',[-722,4,-2222],[34,9,26],60])});
 // ==== 慈濟靜思堂: washed grey concrete with grooves, glazed boxes, curved roof
 site('jst',(K,N,T,G,S)=>{const{AT,put,bx,rod,lathe,sign,text,hx,wf}=K,{win,quad,xz,rect}=N,CO=hx(0xc4beb2),CD=hx(0x9a948a),WH=hx(0xe6e4de),R=TKIT(K,N,{roof:'slate',tint:[.78,.78,.82],ridge:hx(0x55565a),edge:hx(0xc9c7c0),soffit:hx(0x8a867d)});G.clear(S,'pave');
  // F along 民權路314巷, a from the east; b towards the lane
  const F=K.face([-819.5,-1843],[-856.8,-1858.8],[-845,-1838]),L=F.L,D=20.5,P=rect(F,0,L,-D,0),H=15.6;solidBlock(P,H);treeBlock(P);N.under(P);
  for(const X of N.edges(P)){quad('plain',X,0,X.L,0,H,0,CO);const m=LO?9:26;for(let i=1;i<m;i++)quad('plain',X,0,X.L,H*i/m-.035,H*i/m+.035,.02,CD)}
  // concave roof, ridge near the lane, side walls rising above the slopes
  R.slopes(F,[3,L-3,-5,-5],[-.6,L+.6,-D-1.4,.5],20.6,H,.9);bx('plain',F,3,L-3,-5.35,-4.65,20.3,21,hx(0x6a6b6e));
  // glazed boxes in white frames, three storeys over a blank wall
  const box=(X,a0,a1,d,k)=>{bx('plain',X,a0-.2,a1+.2,0,d+.25,4.5,5,CO);bx('plain',X,a0-.2,a1+.2,0,d+.25,14.7,15.1,CO);for(let f=0;f<3;f++){const y=5+f*3.25;bx('plain',X,a0-.15,a1+.15,0,d+.15,y+2.75,y+3.25,CO);quad('glass',X,a0,a1,y,y+2.75,d,[.62,.66,.74],[k%4/4+.01,0,k%4/4+.24,1]);for(const[s,a]of[[-1,a0],[1,a1]])put('glass',AT(X,a,0,y),AT(X,a,d,y),AT(X,a,d,y+2.75),AT(X,a,0,y+2.75),[.26,0,.49,1],[.62,.66,.74],AT(X,(a0+a1)/2,d/2,y+1));const n=Math.round((a1-a0)/.95);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;bx('plain',X,a-.05,a+.05,d,d+.09,y,y+2.75,WH)}for(let j=0;j<4;j++)bx('plain',X,a0,a1,d,d+.11,y+j*.9-.04,y+j*.9+.05,WH);for(const a of[a0,a1])for(let j=0;j<4;j++)bx('plain',X,a-.05,a+.05,0,d,y+j*.9-.04,y+j*.9+.05,WH)}};
  box(F,9,15.4,1.6,0);box(F,30.2,36.6,1.6,1);const W=N.edges(P).find(X=>Math.abs(X.L-D)<.5&&X.n[0]<0);box(W,1.6,6.6,1.4,2);box(W,13.6,18.8,1.4,3);
  // porch: curved gable of concrete on four round-footed columns, name on the face
  {const c=22.8,w=4.6,b0=.2,b1=6,g=LO?5:10,Y=t=>5.3+3.5*Math.pow(1-Math.abs(t),1.7),E=[...Array(2*g+1)].map((_,i)=>{const t=-1+i/g;return[c+t*(w+1.1),Y(t)]});
   for(let i=0;i<2*g;i++){const[p,q]=[E[i],E[i+1]];put('slate',AT(F,p[0],b1-.7,p[1]+.35),AT(F,q[0],b1-.7,q[1]+.35),AT(F,q[0],b0,q[1]+.35),AT(F,p[0],b0,p[1]+.35),[0,0,.5,2.6],[.75,.75,.78],AT(F,c,3,0));put('plain',AT(F,p[0],b1,p[1]),AT(F,q[0],b1,q[1]),AT(F,q[0],b0,q[1]),AT(F,p[0],b0,p[1]),MKUV,CD,AT(F,c,3,20));K.ext('plain',F,[[p[0],p[1]-.35],[q[0],q[1]-.35],[q[0],q[1]+.6],[p[0],p[1]+.6]],b1-.7,b1,WH)}
   K.poly('plain',F,[[c-w+.6,4.7],[c+w-.6,4.7],...E.slice(3,-3).reverse().map(p=>[p[0],p[1]-.3])],b1-.5,CO);bx('plain',F,c-w-.4,c+w+.4,b1-.9,b1-.1,4.3,4.9,CO);sign(F,c-1.9,c+1.9,5.35,6.5,b1-.46,text('靜思堂',{fg:'#3a342c',f:K.SERIF,sz:.84}),60);
   for(const s of[-1,1])for(const b of[1,b1-.5]){lathe('plain',F,c+s*(w-.4),b,[[.95,0],[.8,.3],[.52,.45],[.42,4.4]],LO?8:16,CO);if(!roadsAt(...xz(F,c+s*(w-.4),b),.2))ocol(wf(F),c+s*(w-.4)-.5,c+s*(w-.4)+.5,b-.5,b+.5,0,4)}
   N.entry(F,c,{w:6,h:3.4,d:0});for(let i=-1;i<2;i+=2)lathe('plain',F,c+i*.6,b1-1.4,[[.1,4.2],[.42,4],[.5,3.75],[.42,3.5],[.1,3.3]],LO?8:14,hx(0xc8322a))}
  // clipped junipers and a low wall towards the lane
  for(const a of[7,9.4,11.8,14.2,16.4,29,31.4,33.8,36.2]){const p=xz(F,a,3.4);if(!roadsAt(...p,.8)&&!inPlan(...p)){T.blob(F,a,3.4,.75,.95,.95,1,.9,hx(0x4d7038),LO?8:12);ocol(wf(F),a-.7,a+.7,2.8,4,0,1)}}
  // four-storey wing behind, garden between
  {const Q=[[-859.8,-1830],[-865,-1818],[-857,-1815],[-846,-1810.4],[-841,-1821.6]];const g=K.face([-841,-1821.6],[-846,-1810.4],[-853,-1820]);N.block([[-860,-1830],[-865,-1818],[-846.4,-1810.2],[-841.2,-1821.8]],{n:3,h:3.1,h0:3.4,w:WH,t:CD,style:'win',bay:3.4,top:.7},100700)}
  for(const[x,z]of[[-836,-1816.5],[-831,-1822]])if(inPoly(x,z,S)&&!inPlan(x,z)&&!roadsAt(x,z,1.4))TREES.push([x,z,.7,'luan']);
  HZP.push(['慈濟靜思堂','民權路巷口的灰色洗石子建築，牆上突出一格一格的白框玻璃窗，入口是人字形彎曲屋簷的門廊，屋頂也是弧形的。北面照 2024 年街景，花園那一側是推估的。',[-840,8,-1853],[14,3,-21],62])});
 // ==== 模範市場: covered lane between shops with roller shutters
 site('mmk',(K,N,T,G,S)=>{const{AT,bx,rod,sign,text,hx,wf}=K,{quad,rect,win}=N,F=K.face([-1051.2,-2116.8],[-1078.2,-2129.4],[-1070,-2110]),L=F.L,D=25.6,GY=hx(0xb5ada0),CR=hx(0xc9bfae),TL=hx(0x3f6068),SH=hx(0x9a8a78),h=3.9,lane=[-15.2,-10.4];G.clear(S,'pave');treeBlock(rect(F,-.5,L+.5,-D-.5,.5));
  for(const[b0,b1]of[[-D,lane[0]],[lane[1],0]]){const P=rect(F,.1,L-.1,b0+.1,b1-.1);solidBlock(P,7.2);N.under(P);for(const X of N.edges(P)){const l=X.L,m=Math.max(2,Math.round(l/3.6)),w=l/m,end=l<18;quad('plain',X,0,l,0,h,0,GY);for(let i=0;i<m;i++){const a=w*i,t=zh(i,b0*3+l,955);bx('plain',X,a+.12,a+w-.12,0,.08,2.75,3.3,TL);if(end){win(X,a+.6,a+w-.6,1,2.5,100800+i,.02,hx(0x5a5650));continue}
      if(t<.72){quad('rib',X,a+.2,a+w-.2,.05,2.75,.03,SH.map(v=>v*(.85+.3*t)));if(!LO)for(let j=1;j<9;j++)quad('plain',X,a+.2,a+w-.2,j*.3-.012,j*.3+.012,.05,hx(0x5f554a))}
      else{quad('plain',X,a+.2,a+w-.2,.05,2.75,.02,hx(0x2f2c28));bx('metal',X,a+.4,a+w-.4,.1,.75,0,.8,[.62,.63,.62]);for(let q=0;q<4;q++)bx('plain',X,a+.5+q*(w-1)/4,a+.5+(q+.8)*(w-1)/4,.15,.7,.8,1.02,[hx(0xc8542f),hx(0x6f9a3f),hx(0xe0b040),hx(0x8a5a3a)][(q+i)%4]);ocol(wf(X),a+.4,a+w-.4,.1,.75,0,1.2)}
      bx('plain',X,a-.1,a+.1,0,.12,0,h,CR)}}}
  // upper storey over everything, lane lit from below by tubes
  bx('plain',F,0,L,-D,0,h,h+.3,CR);bx('plain',F,0,L,-D,0,h+.3,7,CR);for(const X of N.edges(rect(F,0,L,-D,0))){const m=Math.round(X.L/3.4),w=X.L/m;for(let i=0;i<m;i++)win(X,w*i+.7,w*(i+1)-.7,4.9,6.2,100900+i+X.L|0,.02,hx(0x8a8880));bx('plain',X,-.2,X.L+.2,-.2,.7,h-.1,h+.12,GY);bx('plain',X,-.05,X.L+.05,-.3,.05,7,7.5,GY)}K.flat('plain',rect(F,0,L,-D,0),7.05,3,[.45,.44,.42]);
  for(let a=3;a<L;a+=6)bx('lamp',F,a-.7,a+.7,-12.9,-12.7,h-.12,h-.02,[1,.98,.9]);for(const b of[lane[0]+.35,lane[1]-.35])rod('metal',AT(F,0,b,3.5),AT(F,L,b,3.5),.05,[.2,.2,.2],4);
  for(const[a,r]of[[0,-1],[L,1]]){const X=K.sub(F,a,-12.8,a?-1:1);sign(X,-2.2,2.2,h+.12,h+.95,.08,text('模範市場',{bg:'#a8322a',fg:'#f3ead6',sz:.8}),60)}
  HZP.push(['模範市場','公益路巷子裡的老市場，中間一條有屋頂的小巷穿過去，兩邊是鐵捲門店面。巷子照 2022 年街景，樓上的窗戶和外牆是推估的。',[-1064,2.2,-2111],[13,1.6,6.2],62])})}
