// ---------- 審計新村 (staff housing of the provincial audit office, 1969; shops and a daily market since 2013) ----------
// Known: footprints, lanes, toilets (OpenStreetMap); from visitors' photos of 2019–2025 the cream walls over a grey dado, the grey band under the projecting upper floor, red tile roofs, timber windows, the brown timber decks with pergolas
// that join the upper floors across 2弄, the diamond floor of the courtyard, strings of bulbs, cream umbrellas, red brick strips in the lanes. Shop names and their spots are map pins (data/shops_west.json.gz).
// Estimated: heights, window rhythm, where each deck and stair ends, which house has which finish, all stalls, trees and plants. The painting on the east gable is our own picture, not the real mural.
if(WSHEN){const K=landmarkKit(),{AT,bx,put,poly,open,rod,lathe,ball,sub,sign,text,hx,ext}=K,{blk,side,corners,xz,roof}=blockKit(K),LO=QN==='low';
 const W=WSHEN.F,P=(a,b)=>xz(W,a,b),WF=K.wf(W),hit=(a0,a1,b0,b1,y0,y1)=>ocol(WF,a0,a1,b0,b1,y0,y1),box=(m,a0,a1,b0,b1,y0,y1,c)=>bx(m,W,a0,a1,b0,b1,y0,y1,c);
 const CREAM=hx(0xe9d6a2),PALE=hx(0xe6e3da),GREY=[.36,.36,.35],DADO=[.4,.4,.39],TILE=[.7,.44,.36],EDGE=hx(0x7c4a36),TB=hx(0x5a3a28),TB2=hx(0x6b4631),OAK=hx(0xa5642f),NAVY=hx(0x26406e),BLK=hx(0x24231f),GF=hx(0x8b938f),RED=hx(0xb23a2c),IRON=[.09,.075,.065],Y2=2.95,DK=3.15;
 const under=q=>fillPoly(q,.115,'plain',C(0x8a8a86)),lay=(a0,a1,b0,b1,y,m,c,s=1.6)=>{const q=[P(a0,b0),P(a1,b0),P(a1,b1),P(a0,b1)];K.flat(m,q,y,s,c);if(y>.12)under(q)};
 // shops of the map pins, moved to the nearest wall later
 const walls=[];
 // ---- two-storey house. r = plan, over: long sides whose upper floor projects, gd: gables with a door to the deck
 const house=(r,o={})=>{const[a0,a1,b0,b1]=r,col=o.col||CREAM,ns=a1-a0>=b1-b0,ov=o.over||[],e=.85,long=ns?[0,2]:[1,3],x=[a0,a1,b0,b1];if(ov.includes(0))x[3]+=e;if(ov.includes(2))x[2]-=e;if(ov.includes(1))x[1]+=e;if(ov.includes(3))x[0]-=e;
  const mk=q=>ns?blk(P(q[0],q[3]),P(q[1],q[3]),P(q[1],q[2])):blk(P(q[1],q[3]),P(q[1],q[2]),P(q[0],q[2])),nm=i=>ns?i:(i+3)%4,F1=mk(r),F2=mk(x),ye=o.ye||5.95,yr=ye+F2.D/2*(o.hip?.4:.43),fc=o.fc||[OAK,GF,TB][(a0*7+b0*3+99|0)%3];
  for(let k=0;k<4;k++){const i=nm(k),G=side(F1,i),L=G.L,H=[],lg=long.includes(k),n=Math.max(1,Math.round((L-.6)/(lg?2.7:4.2))),drs=[];const sh=(o.shop||[]).includes(k);
   for(let j=0;j<n;j++){const c=.3+(L-.6)*(j+.5)/n,h=zh(j,k+a0*3+b0|0,161),dr=sh&&j%3===1||!sh&&lg&&j===(n>>1);if(o.clad&&k===o.clad)continue;
    if(dr){drs.push(c);H.push(open(G,{c,w:sh?1.7:1.05,y0:.12,h:2.3,cols:2,rows:sh?1:3,fc,d:.18,cell:sh?3:0,rev:GREY}))}else H.push(open(G,{c,w:sh?1.9:1.35,y0:sh?.85:1.05,h:sh?1.65:1.35,cols:sh?3:2,rows:sh?1:2,fc,d:.14,rev:GREY,cell:sh?3:h*3|0,...(sh?{sill:[.28,fc]}:{})}))}
   poly(sh?'plainL':'plain',G,[[0,0],[L,0],[L,Y2+.02],[0,Y2+.02]],0,col,1,H);
   let p=0;for(const c of[...drs,99]){const q=Math.min(L,c-(sh?.9:.56));if(q>p+.05)bx('plain',G,p,q,-.02,.025,0,.84,DADO);p=c+(sh?.9:.56)}
   walls.push({G,L,k,drs,r});
   // upper floor
   const U=side(F2,i),M=U.L,V=[],gb=(o.gd||[]).includes(k),un=lg?Math.max(2,Math.round(M/2.6)):gb?1:Math.max(1,Math.round(M/4.5));
   if(gb)V.push(open(U,{c:M/2,w:1.05,y0:DK+.02,h:2.05,cols:1,rows:3,fc,d:.12,rev:GREY,cell:1}));
   for(let j=0;j<un;j++){if(gb&&!lg){for(const c of[M*.2,M*.8])V.push(open(U,{c,w:1,y0:4.15,h:1.3,cols:2,rows:3,fc,d:.12,rev:GREY,cell:j}));continue}const c=M*(j+.5)/un;if(o.mural===k)continue;V.push(open(U,{c,w:lg?1.7:1.5,y0:4.15,h:1.42,cols:lg?4:3,rows:3,fc,d:.12,rev:GREY,cell:zh(j,k+b0|0,162)*4|0,bar:.04}))}
   const gp=!lg&&!o.hip?[[M/2,yr-.06]]:[];poly('plain',U,[[0,Y2],[M,Y2],[M,ye],...gp,[0,ye]],0,col,1,V);
   if(ov.includes(k))bx('plain',U,-.02,M+.02,-.1,.05,Y2-.02,4.02,GREY);else bx('plain',U,-.02,M+.02,-.1,.04,Y2-.05,Y2+.13,GREY);
   if(!lg&&!o.hip)for(let y=ye+.45;y<ye+.9;y+=.12)bx('plain',U,M/2-.22,M/2+.22,0,.03,y,y+.05,GREY);
   if(lg&&!LO){for(let j=0;j<un-1;j+=2){const c=M*(j+1)/un;if(zh(j,k*7+a0|0,163)<.5){bx('alu',U,c-.42,c+.42,.06,.42,4.3,4.9,[.72,.72,.69]);bx('metal',U,c-.16,c+.16,.42,.44,4.42,4.78,[.2,.2,.2])}}{const c=k&1||k===2?.12:M-.12;for(const[b,y0,y1]of ov.includes(k)?[[.1,2.95,ye-.1]]:[[.08,.1,ye-.1]])rod('plain',AT(U,c,b,y0),AT(U,c,b,y1),.036,[.42,.43,.41],6)}}}
  // underside of the projecting floor
  {const c=corners(F2),y=Y2;put('plain',[c[0][0],y,c[0][1]],[c[1][0],y,c[1][1]],[c[2][0],y,c[2][1]],[c[3][0],y,c[3][1]],MKUV,GREY,AT(F2,F2.L/2,-F2.D/2,20))}
  roof(F2,ye,yr,{ov:.45,end:o.hip?.45:.4,hip:o.hip?F2.D/2+.45:0,mat:'barrel',t:1.6,col:TILE,edge:EDGE,ridge:[.36,.13,.085]});if(!o.hip)for(const s of[-.38,F2.L+.38])for(const t of[0,-F2.D])rod('barrel',AT(F2,s,t,ye-.05),AT(F2,s,-F2.D/2,yr+.03),.09,TILE,5);
  solidBlock(corners(F1),yr);treeBlock(corners(F2));under(corners(F1));return{F1,F2,ye,yr}};
 // long sides: 0 south, 2 north; gables 1 east, 3 west
 house([25.2,35.5,-13.3,-5.4],{over:[0,2],shop:[0,3],gd:[1],fc:RED});        // 6: north row, middle
 house([7,17.2,-13.6,-5.8],{over:[0],shop:[0,3],fc:OAK});                       // 8
 house([43.3,53.6,-13.5,-5.5],{over:[0,2],shop:[0,1],gd:[3],fc:GF});         // 9
 const N7=house([7,32.9,-24.1,-15.2],{over:[2],shop:[2,0],mural:1,fc:OAK});      // 7: long house behind the courtyard
 house([43.4,53.4,-23.4,-15.7],{over:[2],shop:[2,1],gd:[3],fc:NAVY});          // 10
 house([-10,-2.8,-27.3,-4.8],{over:[1],shop:[1],col:PALE,fc:OAK});              // 1: long white house on 368巷
 house([6.4,19.6,1.6,20],{over:[],shop:[2,3],col:PALE,fc:OAK,hip:1});          // 3
 house([25.2,36,2,10.4],{over:[2],shop:[2,3],gd:[1],fc:OAK});                  // 4
 house([43.4,53.1,2.2,10],{over:[2],shop:[2,1],gd:[3],fc:GF});                  // 11
 house([21,34.4,13.8,20],{over:[0],shop:[],fc:TB});                              // 5
 house([37.6,50.5,13.6,20],{over:[0],shop:[],fc:GF});                            // 12
 house([-30.7,-17,-12,-3.6],{over:[],shop:[0],col:PALE,fc:OAK,hip:1});         // 0: white house with timber cladding
 {for(const[a0,a1,b0,b1]of[[24.2,31.8,12.1,13.8],[37.7,47.3,11.9,13.6]]){const c=[P(a0,b1),P(a1,b1),P(a1,b0),P(a0,b0)];for(let i=1;i<4;i++){const G=K.face(c[i],c[(i+1)%4],P((a0+a1)/2,(b0+b1)/2));poly('plain',G,[[0,0],[G.L,0],[G.L,2.7],[0,2.7]],0,CREAM);bx('plain',G,0,G.L,-.02,.03,0,.84,DADO)}K.flat('ashlar',c,2.7,2,GREY);solidBlock(c,2.8)}}
 // timber cladding and porch of the white house
 {const F=blk(P(-30.7,-3.6),P(-17,-3.6),P(-17,-12)),L=F.L;for(let y=.95;y<2.8;y+=.17){for(const[p,q]of[[0,1.1],[3.3,5.7],[8,10.2],[12.4,L]])bx('plain',F,p,q,.03,.06,y,y+.15,y*9%2<1?hx(0xa9682f):hx(0xb87636))}bx('plain',F,-.5,L+.5,0,1.2,2.85,3,PALE);
  box('plain',-31,-17,-3.6,-1,.02,.26,TB2);walkFloor(WF,-31,-17,-3.6,-1,.27);for(let a=-31;a<-17;a+=.3)box('plain',a,a+.015,-3.6,-1,.26,.265,TB);
  for(const a of[-30.6,-26.2,-21.8,-17.4]){box('plain',a-.1,a+.1,-1.3,-1.1,.2,2.95,TB2);box('plain',a-.08,a+.08,-3.4,-.7,2.95,3.12,TB2);hit(a-.1,a+.1,-1.3,-1.1,0,3)}box('plain',-31,-17,-1.3,-1.1,2.8,2.95,TB2)}
 // ---- 成真咖啡 in the former house of the chief auditor: one storey in an L, arched porch in the corner
 {const c=[P(-16.9,19.8),P(-4.8,19.8),P(-4.8,1.6),P(-12,1.6),P(-12,11.5),P(-16.9,11.5)],ctr=[P(-8,12),P(-8,12),P(-8,12),P(-8,6),P(-8,8),P(-8,16)];
  c.forEach((p,i)=>{const G=K.face(p,c[(i+1)%6],ctr[i]),L=G.L,H=[],n=Math.max(1,Math.round(L/3.4)),inn=i===3||i===4;for(let j=0;j<n;j++){const x=L*(j+.5)/n;if(i===3&&j===(G.o[0]===c[3][0]&&G.o[1]===c[3][1]?n-1:0)){H.push(open(G,{c:x,w:1.3,y0:.12,h:2.45,kind:'round',cols:2,rows:3,fc:TB,rev:PALE,cell:3}));continue}H.push(open(G,{c:x,w:inn?L/n-.7:1.7,y0:inn?.6:1,h:inn?2:1.35,cols:inn?2:3,rows:inn?1:2,fc:inn?BLK:OAK,cell:3,rev:PALE}))}
   poly('plain',G,[[0,0],[L,0],[L,3.1],[0,3.1]],0,PALE,1,H);bx('brick',G,0,L,-.02,.035,0,i===3?.1:.55,[1,1,1]);walls.push({G,L,k:9,drs:[],r:null,inn})});
  const A=blk(P(-4.8,19.8),P(-4.8,1.6),P(-12,1.6)),B=blk(P(-16.9,19.8),P(-8.4,19.8),P(-8.4,11.5));for(const[F,h]of[[A,1],[B,1]])roof(F,3.1,3.1+F.D/2*.42,{ov:.7,end:.7,hip:F.D/2+.7,mat:'barrel',t:1.6,col:TILE,edge:EDGE,ridge:[.36,.13,.085]});
  for(const q of[[P(-12,1.6),P(-4.8,1.6),P(-4.8,19.8),P(-12,19.8)],[P(-16.9,11.5),P(-12,11.5),P(-12,19.8),P(-16.9,19.8)]]){solidBlock(q,4.6);treeBlock(q);under(q)}
  lay(-37,-12,2.6,24,.13,'pavr',[.3,.29,.27],1.6);box('plain',-19.9,-16.9,12,19.6,.1,.42,hx(0x9b6433));walkFloor(WF,-19.9,-16.9,12,19.6,.42);
  for(let i=0;i<6;i++){const a=-34.5+i%3*6.4,b=6+(i/3|0)*6.6;lathe('metal',W,a,b,[[.03,.14],[.03,.72],[.4,.74],[.4,.77],[0,.77]],10,BLK);for(const s of[-1,1]){box('plain',a+s*.8-.2,a+s*.8+.2,b-.2,b+.2,.52,.57,OAK);for(const u of[-.17,.17])for(const v of[-.17,.17])rod('metal',AT(W,a+s*.8+u,b+v,.13),AT(W,a+s*.8+u,b+v,.52),.015,BLK,4);const p=P(a+s*.8,b);SITP.push({x:p[0],y:.13,z:p[1],yaw:Math.atan2(W.u[0]*s,W.u[1]*s),sh:.46})}hit(a-.4,a+.4,b-.4,b+.4,0,.8);if(i%2===0){rod('metal',AT(W,a,b,.7),AT(W,a,b,2.75),.025,[.5,.5,.48],6);for(let k=0;k<8;k++){const t=k*Math.PI/4,e=t+Math.PI/4,A=(q,r,y)=>AT(W,a+Math.cos(q)*r,b+Math.sin(q)*r,y);put('plain',A(t,1.4,2.2),A(e,1.4,2.2),A(e,.02,2.72),A(t,.02,2.72),MKUV,[.8,.78,.72],A(t,0,0));put('plain',A(t,1.4,2.19),A(e,1.4,2.19),A(e,.02,2.71),A(t,.02,2.71),MKUV,[.6,.57,.5],A(t,0,9))}}}
  for(let i=0;i<9;i++){const a=-36.4,b=4+i*2.1;box('ashlar',a-.35,a+.35,b-.95,b+.95,.1,.5,DADO);const p=P(a,b);LEAFY.push(['bush',p[0],.42,p[1],.7,.8,.95,i,[0x4f7a34,0x6d8f3a,0x3f6f3a][i%3]]);hit(a-.35,a+.35,b-.95,b+.95,0,.8)}
  // low brick wall to 民生路 with an opening
  for(const[p,q]of[[-37,-28],[-23.5,-17.6]]){box('brick',p,q,23.6,23.84,0,1.15,[1,1,1]);box('ashlar',p-.04,q+.04,23.55,23.89,1.15,1.25,DADO);hit(p,q,23.6,23.84,0,1.2)}}
 // ---- lanes: washed pebbles in panels between strips of red brick
 const lane=(a0,a1,b0,b1,ns)=>{const L=ns?b1-b0:a1-a0,m=ns?(a0+a1)/2:(b0+b1)/2,R=(p,q,s,t,y,k,c,z)=>ns?lay(m+s,m+t,b0+p,b0+q,y,k,c,z):lay(a0+p,a0+q,m+s,m+t,y,k,c,z);R(0,L,-2.5,2.5,.125,'ashlar',[.25,.25,.24],1.2);for(let t=0;t<L-.1;t+=2.2){const e=Math.min(L,t+2.1);R(t,e,-.75,.75,.14,'pavr',[.12,.122,.12],.9);}for(const s of[-1.3,.8])R(0,L,s,s+.5,.141,'brick',[1.5,1.05,.9],1)};
 lane(2.6,56.6,-2.5,2.5);lane(-36,-2.6,-2.5,2.5);lane(-2.6,2.6,-22,26.2,1);lane(7,56.4,-30.7,-25.8);
 // courtyard of the long house: diamonds in white, grey and black
 {const a0=17.4,a1=25,b0=-15,b1=-2.5;LMT.dia=LMT.dia||MKSTD({map:ctex(128,192,k=>{k.fillStyle='#e6e6e1';k.fillRect(0,0,128,192);const w=32,h=32;for(let j=-1;j<5;j++)for(let i=-1;i<3;i++){const x=i*64+(j&1?32:0),y=j*48;for(const[c,q]of[['#e9e9e4',[[0,0],[w,-16],[w*2,0],[w,16]]],['#9aa1a5',[[0,0],[w,16],[w,16+h],[0,h]]],['#2f3335',[[w,16],[w*2,0],[w*2,h],[w,16+h]]]]){k.fillStyle=c;k.beginPath();q.forEach(([u,v],n)=>k[n?'lineTo':'moveTo'](x+u,y+v));k.fill()}}}),roughness:.7});lay(a0,a1,b0,b1,.142,'dia',[.9,.9,.9],.95)}
 // turf with stepping stones between the pairs of houses
 for(const[a0,a1,b0,b1]of[[35.7,43.2,-24,-2.5],[36.2,43.2,2.5,11.7],[20,25,2.6,12],[17.5,25,-24.2,-24.1]]){lay(a0,a1,b0,b1,.128,'plain',hx(0x4d7a3a),2);for(let b=b0+.5;b<b1-.4;b+=.75)lay(a0+2.6,a0+3.7,b,b+.45,.15,'ashlar',[.42,.41,.38],1)}
 // alleys behind the houses
 for(const r of[[25,57,10.4,13.7],[7,35.6,-15.1,-13.4],[43.2,56.5,-15.6,-13.6],[20,56,20,23.6],[2.6,6.3,2.5,23.6],[53.7,56.8,-24,10],[2.6,7,-24,-2.5]])lay(...r,.126,'ashlar',[.27,.265,.25],1.4);
 // ==== timber decks on the upper floor
 const RL=(p,q,y=DK)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),G={o:P(...p),u:[],n:[]},e=P(...q);G.u=[(e[0]-G.o[0])/L,(e[1]-G.o[1])/L];G.n=[-G.u[1],G.u[0]];const n=Math.max(1,Math.round(L/1.5));for(const h of[.12,1.05])bx('metal',G,0,L,-.025,.025,y+h-.03,y+h+.03,IRON);for(let i=0;i<=n;i++)bx('metal',G,L*i/n-.03,L*i/n+.03,-.03,.03,y,y+1.08,IRON);if(!LO){for(const h of[.35,.6,.83])bx('metal',G,0,L,-.008,.008,y+h-.008,y+h+.008,IRON);for(let i=0;i<n;i++){const s=L/n;rod('metal',AT(G,s*(i+.2),0,y+1),AT(G,s*(i+.5),0,y+.15),.016,IRON,4);rod('metal',AT(G,s*(i+.8),0,y+1),AT(G,s*(i+.5),0,y+.15),.016,IRON,4)}}ocol(K.wf(G),0,L,-.05,.05,y,y+1.2)};
 const deck=(a0,a1,b0,b1,posts)=>{box('plain',a0,a1,b0,b1,DK-.1,DK-.012,TB2);const ns=b1-b0>a1-a0,n=LO?0:Math.floor((ns?b1-b0:a1-a0)/.28);for(let i=0;i<n;i++){const t=(ns?b0:a0)+i*.28;ns?box('plain',a0,a1,t+.012,t+.27,DK-.012,DK,i%3?TB:TB2):box('plain',t+.012,t+.27,b0,b1,DK-.012,DK,i%3?TB:TB2)}if(LO)box('plain',a0,a1,b0,b1,DK-.012,DK,TB);walkFloor(WF,a0,a1,b0,b1,DK);for(const b of[b0+.08,b1-.08])box('plain',a0,a1,b-.08,b+.08,DK-.34,DK-.1,TB);for(const a of[a0+.08,a1-.08])box('plain',a-.08,a+.08,b0,b1,DK-.34,DK-.1,TB);
  for(const[a,b]of posts){box('plain',a-.11,a+.11,b-.11,b+.11,.3,DK-.1,TB2);box('ashlar',a-.2,a+.2,b-.2,b+.2,.05,.3,DADO);for(const[u,v]of[[.6,0],[-.6,0],[0,.6],[0,-.6]])if(a+u>a0&&a+u<a1&&b+v>b0&&b+v<b1)rod('plain',AT(W,a,b,DK-.95),AT(W,a+u,b+v,DK-.3),.05,TB2,4);hit(a-.13,a+.13,b-.13,b+.13,0,DK-.1)}};
 const pergola=(a0,a1,b0,b1,h=2.5)=>{const T=DK+h;for(const a of[a0+.09,a1-.09])for(const b of[b0+.09,b1-.09]){box('plain',a-.08,a+.08,b-.08,b+.08,DK,T,TB2);hit(a-.1,a+.1,b-.1,b+.1,DK,T)}for(const a of[a0+.09,a1-.09])box('plain',a-.07,a+.07,b0-.4,b1+.4,T,T+.18,TB);const n=Math.max(4,Math.round((b1-b0)/.55));for(let i=0;i<=n;i++){const b=b0-.2+(b1-b0+.4)*i/n;box('plain',a0-.5,a1+.5,b-.04,b+.04,T+.18,T+.32,TB2)}};
 const BA=37.8,BB=41.4;// bridge over 2弄
 deck(BA,BB,-4.7,1.9,[[BA+.2,-4.4],[BB-.2,-4.4],[BA+.2,1.7],[BB-.2,1.7]]);pergola(BA,BB,-4.6,1.8,3.1);
 deck(35.6,BB+1.9,-7,-4.7,[[37.6,-6.7],[41.4,-6.7]]);deck(35.6,37.6,-13.2,-7,[[37.4,-13],[37.4,-10]]);pergola(35.7,37.6,-12.6,-7.6);
 deck(41.4,43.3,-23.2,-7,[[41.6,-23],[41.6,-19],[41.6,-15],[41.6,-11]]);pergola(41.5,43.2,-12.6,-7.8);pergola(41.5,43.2,-22.6,-17.6);
 deck(36.1,43.3,1.9,4.2,[]);deck(36.1,37.8,4.2,10.4,[[37.6,7]]);deck(41.6,43.3,4.2,10.4,[[41.8,7]]);pergola(36.1,37.8,4.4,9);pergola(41.6,43.3,4.4,9);
 deck(25.3,53,10.4,11.8,[[26,11.6],[34.6,11.6],[37.2,11.6],[42,11.6],[48.6,11.6],[52.6,11.6]]);
 // stairs: one to the lawn north of the bridge, one to the yard in the south
 const stair=(a0,a1,bt,bb)=>{const n=17,d=bb-bt;for(let i=0;i<n;i++){const y=DK-DK*(i+1)/n+.12,b=bt+d*i/n,e=bt+d*(i+1)/n;box('plain',a0,a1,Math.min(b,e),Math.max(b,e)+.02,y-.05,y,i&1?TB:TB2)}for(const a of[a0,a1]){rod('plain',AT(W,a,bt,DK-.12),AT(W,a,bb,.1),.11,TB,4);for(const h of[.55,1.02])rod('metal',AT(W,a,bt,DK+h),AT(W,a,bb,.12+h),.028,IRON,5);for(let i=0;i<=5;i++){const t=i/5,y=DK*(1-t)+.12*t;rod('metal',AT(W,a,bt+d*t,y),AT(W,a,bt+d*t,y+1.02),.026,IRON,5)}for(let i=0;i<4;i++){const t=i/4,y=DK*(1-t);hit(a-.05,a+.05,Math.min(bt+d*t,bt+d*(t+.25)),Math.max(bt+d*t,bt+d*(t+.25)),Math.max(0,y-1.3),y+1.1)}}const G={cx:WF.cx,cz:WF.cz,ax:-W.u[1],az:W.u[0]};walkStair(G,Math.min(bt,bb),Math.max(bt,bb),-a1,-a0,d>0?DK:.14,d>0?.14:DK)};
 stair(38.6,40.2,-7,-12.2);stair(38.9,40.4,10.4,5.2);
 RL([BA,-4.7],[BA,1.9]);RL([BB,-4.7],[BB,1.9]);RL([37.6,-13.2],[37.6,-7]);RL([35.6,-13.2],[37.6,-13.2]);RL([37.6,-7],[38.6,-7]);RL([40.2,-7],[41.4,-7]);RL([41.4,-23.2],[41.4,-7]);RL([41.4,-23.2],[43.3,-23.2]);RL([35.6,-4.7],[BA,-4.7]);RL([BB,-4.7],[43.3,-4.7]);
 RL([36.1,1.9],[BA,1.9]);RL([BB,1.9],[43.3,1.9]);RL([37.8,4.2],[41.6,4.2]);RL([37.8,4.2],[37.8,10.4]);RL([41.6,4.2],[41.6,10.4]);RL([37.8,10.4],[38.9,10.4]);RL([40.4,10.4],[41.6,10.4]);RL([25.3,11.8],[53,11.8]);RL([25.3,10.4],[25.3,11.8]);RL([53,10.4],[53,11.8]);
 // balcony of the long house over the courtyard
 {const F=side(N7.F1,0);bx('ashlar',F,0,F.L,0,1.15,DK-.28,DK,GREY);walkFloor(K.wf(F),0,F.L,0,1.15,DK);for(let a=.6;a<F.L;a+=3)bx('ashlar',F,a-.09,a+.09,0,.9,DK-.6,DK-.28,GREY);for(const h of[.5,1])bx('metal',F,0,F.L,1.08,1.12,DK+h-.02,DK+h+.02,IRON);for(let a=0;a<=F.L;a+=LO?1.2:.4)bx('metal',F,a-.012,a+.012,1.085,1.115,DK,DK+1,IRON);for(let a=.7;a<F.L;a+=1.6){const p=AT(F,a,1.2,0);if(!LO)LEAFY.push(['bush',p[0],DK-.12,p[2],.55,.42,.4,a,[0x5f8f3a,0x7a9a45][a*3&1]])}}
 // ---- east gable of the long house: our own painting of a sky with a balloon over the hills
 {const F=side(N7.F2,1);sign(F,.12,F.L-.12,Y2+.2,N7.ye-.05,.03,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2d7fc0');g.addColorStop(1,'#a9dbee');k.fillStyle=g;k.fillRect(0,0,w,h);k.fillStyle='#fff';for(const[x,y,r]of[[.16,.3,.09],[.24,.26,.12],[.33,.32,.08],[.72,.2,.08],[.8,.17,.1],[.88,.22,.07]]){k.beginPath();k.arc(x*w,y*h,r*h*1.3,0,7);k.fill()}
   k.fillStyle='#4f9a56';k.beginPath();k.moveTo(0,h);k.lineTo(0,h*.78);k.quadraticCurveTo(w*.25,h*.56,w*.5,h*.8);k.quadraticCurveTo(w*.78,h*.6,w,h*.74);k.lineTo(w,h);k.fill();const x=w*.55,y=h*.36,r=h*.23;['#d9483b','#f2c14e','#d9483b','#f4efe2','#d9483b'].forEach((c,i)=>{k.fillStyle=c;k.beginPath();k.ellipse(x,y,r*(1-i*.22),r*1.1,0,0,7);k.fill()});k.strokeStyle='#5a3a28';k.lineWidth=h*.008;for(const s of[-1,1]){k.beginPath();k.moveTo(x+s*r*.7,y+r*.8);k.lineTo(x+s*h*.035,h*.7);k.stroke()}k.fillStyle='#8a5a30';k.fillRect(x-h*.045,h*.7,h*.09,h*.07);k.fillStyle='#b5503c';for(const[a,b]of[[.08,.82],[.2,.8],[.85,.8]]){k.fillStyle='#ead9a8';k.fillRect(a*w,b*h,w*.07,h*.1);k.fillStyle='#b5503c';k.beginPath();k.moveTo(a*w-w*.01,b*h);k.lineTo(a*w+w*.035,b*h-h*.07);k.lineTo(a*w+w*.08,b*h);k.fill()}},70)}
 // ==== shop signs at the map pins: board over the front, awning on every second one
 {const seen=[];for(const[x,z,n,up]of WSHEN.shops){let B=null;for(const w of walls){const dx=x-w.G.o[0],dz=z-w.G.o[1],a=dx*w.G.u[0]+dz*w.G.u[1],b=dx*w.G.n[0]+dz*w.G.n[1],t=Math.max(1.4,Math.min(w.L-1.4,a)),d=Math.hypot(t-a,b)+(w.k===9?0:0);const m=AT(w.G,t,2.2,0),l=fLoc(WF,m[0],m[2]);if(w.k!==9&&(l[1]>10.5||l[1]>-15.3&&l[1]<-13.3))continue;if(seen.some(q=>Math.hypot(q[0]-m[0],q[1]-m[2])<3.3))continue;if(!B||d<B.d)B={d,w,t,m}}
   if(!B||B.d>9)continue;seen.push([B.m[0],B.m[2]]);const G=B.w.G,i=seen.length,wd=Math.min(2.6,.42*[...n].length*(/[a-z]/.test(n)?.62:1)+.5),bg=['#f3eee0','#3a2a20','#e9e4d6','#27443a','#8d2f28','#f6f3ea'][i%6],fg=['#3a2a20','#f3e6c8','#7a3a24','#e8efe4','#fff4e4','#24355a'][i%6];
   bx('plain',G,B.t-wd/2-.05,B.t+wd/2+.05,.04,.1,2.42,2.86,TB2);sign(G,B.t-wd/2,B.t+wd/2,2.46,2.82,.11,text(n,{bg,fg,sz:/[a-z]/.test(n)?.6:.72}),110);
   if(i%2){const c=i%4===1?PALE:hx([0xb23a2c,0x2f6a5a][i>>2&1]);put('plain',AT(G,B.t-1.5,.12,2.4),AT(G,B.t+1.5,.12,2.4),AT(G,B.t+1.5,1.25,2.12),AT(G,B.t-1.5,1.25,2.12),MKUV,c,AT(G,B.t,0,0));put('plain',AT(G,B.t-1.5,.12,2.39),AT(G,B.t+1.5,.12,2.39),AT(G,B.t+1.5,1.25,2.11),AT(G,B.t-1.5,1.25,2.11),MKUV,c.map(v=>v*.7),AT(G,B.t,0,9));bx('plain',G,B.t-1.5,B.t+1.5,1.22,1.26,1.98,2.12,c)}
   // a bench or pots under the window
   if(!LO){bx('plain',G,B.t-1.9,B.t-.9,.3,.62,.52,.57,OAK);for(const e of[-1.8,-1])bx('plain',G,B.t+e-.03,B.t+e+.03,.34,.58,.13,.52,OAK)}for(let q=0;q<2;q++){const p=AT(G,B.t+1.15+q*.55,.45,0);lathe('plain',G,B.t+1.15+q*.55,.45,[[.13,.13],[.19,.45],[.15,.45],[0,.4]],7,q?hx(0xa5583a):DADO);LEAFY.push(['bush',p[0],.42,p[2],.42+.1*(i&1),.5+.2*q,.42,i+q,[0x4f7f34,0x6b9440,0x3f6f3a][(i+q)%3]])}}}
 // notice of the village at 民生路 and at 中興街
 for(const[a,b,r]of[[4.2,25,0],[56.2,4.6,1]]){const G=r?{o:P(a,b),u:[-W.n[0],-W.n[1]],n:W.u}:sub(W,a,b);bx('plain',G,-1.1,1.1,-.12,0,.1,2.1,TB2);sign(G,-1,1,.3,2,.012,(k,w,h)=>{k.fillStyle='#efe3c2';k.fillRect(0,0,w,h);k.fillStyle='#4a2f20';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.22}px ${K.SERIF}`;k.fillText('審計新村',w/2,h*.3);k.font=`${h*.09}px sans-serif`;k.fillText('SHEN JI NEW VILLAGE',w/2,h*.52,w*.9);k.fillText('民生路 368 巷',w/2,h*.7)},110);ocol(K.wf(G),-1.1,1.1,-.14,.02,0,2.1)}
 // ==== market: umbrellas, tables, strings of bulbs, people
 {const CL=[PALE,hx(0xe9dcc4),hx(0x23344f),hx(0xb9c9b2),hx(0x6e2f2c)];let n=0;const stall=(a,b,s)=>{const i=n++,h=zh(i,3,164);lathe('metal',W,a,b-s*.25,[[.03,.14],[.03,2.7]],6,[.5,.5,.48]);{const R=1.5,m=10,g=[a,b-s*.25];for(let k=0;k<m;k++){const t=k*Math.PI/5,e=t+Math.PI/5,A=(q,r,y)=>AT(W,g[0]+Math.cos(q)*r,g[1]+Math.sin(q)*r,y);put('plain',A(t,R,2.18),A(e,R,2.18),A(e,.02,2.75),A(t,.02,2.75),MKUV,h>.8?hx(0x2f7a6c):[.86,.76,.58],A(t,0,0));put('plainL',A(t,R,2.17),A(e,R,2.17),A(e,.02,2.74),A(t,.02,2.74),MKUV,[.72,.62,.46],A(t,0,9));put('plain',A(t,R,2.1),A(e,R,2.1),A(e,R,2.18),A(t,R,2.18),MKUV,[.78,.72,.58],A(t,0,2.1))}}
   {const c=CL[i%5],T=[[a-.95,b-.38],[a+.95,b-.38],[a+.95,b+.38],[a-.95,b+.38]],N=[[a-1.02,b-.46],[a+1.02,b-.46],[a+1.02,b+.46],[a-1.02,b+.46]];for(let k=0;k<4;k++){const p=T[k],q=T[(k+1)%4],u=N[k],v=N[(k+1)%4];put('plain',AT(W,...u,.17),AT(W,...v,.17),AT(W,...q,.8),AT(W,...p,.8),MKUV,c.map(v=>v*(k%2?.8:.95)),AT(W,a,b,.4))}box('plain',a-.95,a+.95,b-.38,b+.38,.78,.8,c)}
   // goods: a slanted tray, jars, folded cloth, a price card
   {const G={o:P(a,b),u:s<0?[-W.u[0],-W.u[1]]:W.u,n:s<0?[-W.n[0],-W.n[1]]:W.n},col=q=>hx([0xb8683a,0xd9c79c,0x55786a,0x9a3c46,0x4a6488,0xc79a3c,0x7a5a48,0xe4ddcf][q*8|0]);bx('plain',G,-.85,-.1,-.3,.25,.8,.86,OAK);for(let k=0;k<(LO?4:12);k++){const u=-.78+k%4*.19,v=-.24+(k/4|0)*.17,q=zh(i,k,166);bx('plain',G,u,u+.13,v,v+.11,.86,.88+q*.05,col(q))}for(let k=0;k<(LO?2:6);k++){const q=zh(i,k,167),u=.05+k%3*.16,v=-.2+(k/3|0)*.2;lathe('gold',G,u,v,[[.045,.8],[.05,.92],[.025,.97],[.03,1+q*.03],[0,1+q*.03]],6,col(q))}for(let k=0;k<3;k++)bx('plain',G,.56,.86,-.16,.2,.8+k*.05,.845+k*.05,col(zh(i,k,168)));bx('plain',G,.6,.8,.26,.28,.8,.95,PALE)}
   hit(a-.95,a+.95,b-.4,b+.4,0,.9);{const u=a-1.35,v=b-s*.75,c=i%3?RED:hx(0x3a5f86);box('plain',u-.15,u+.15,v-.15,v+.15,.56,.6,c);for(const e of[-.13,.13])for(const f of[-.13,.13])rod('plain',AT(W,u+e*1.25,v+f*1.25,.13),AT(W,u+e*.9,v+f*.9,.57),.022,c,4)}};
  for(const a of[6,9.6,13.2,16.8,27,30.6,34.4,45.4,49,52.6]){if(a!==16.8)stall(a,-1.75,-1);if(a>7&&a!==34.4)stall(a+.9,1.75,1)}for(const[a,b]of[[19.3,-9.5],[23.2,-12.2]])stall(a,b,1);for(const b of[-19.5,-15.8])stall(1.9,b,1);
  // bulbs between the eaves
  const cord=(p,q)=>{const m=LO?5:9;let o=null;for(let i=0;i<=m;i++){const t=i/m,y=p[2]*(1-t)+q[2]*t-Math.sin(t*Math.PI)*.45,c=AT(W,p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t,y);if(o)rod('metal',o,c,.012,[.04,.04,.04],3);if(i&&i<m)box('lamp',...[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t].flatMap(v=>[v-.038,v+.038]),y-.13,y-.03,[1,.72,.34]);o=c}};
  for(let a=8;a<54;a+=2.1){if(a>36.6&&a<42.6)continue;cord([a,-5.4,4.9],[a+1.2,2,4.9])}for(let b=-14;b<-6;b+=2)cord([17.3,b,5],[25.1,b+1,5]);
  // lamps of the lanes
  if(LMT.lamp)for(const[a,b]of[[4.4,-3.2],[-14,3],[-34,-3],[20.8,3.2],[56,-3.2],[-3,24.5],[41,-25.2],[20,-25.2]])parkLamp(K,...P(a,b))}
 // ---- trees and hedges
 for(const[a,b,s,t]of[[-33,5,.62,'camphor'],[-33.5,17,.58,'luan'],[-22.5,5,.5,'camphor'],[-33.6,-8.6,.4,'luan'],[-14.6,-13,.45,'camphor'],[4.6,-17.6,.3,'luan'],[-15,-24,.6,'banyan'],[54.6,17.5,.4,'terminalia']])TREES.push([...P(a,b),s,t]);
 for(let a=21;a<52;a+=1.1)if(!(a>34.8&&a<37.2)){const p=P(a,22.6+.3*Math.sin(a*2));LEAFY.push(['bush',p[0],.05,p[1],.75,.7,.6,a,[0x4f7a34,0x5f8a3c,0x7d9a45][a*3%3|0]])}for(let b=-23;b<9;b+=1.2)if(Math.abs(b)>3.2){const p=P(56,b);LEAFY.push(['bush',p[0],.05,p[1],.5,.55,.55,b,0x54803a])}
 for(const[p,q]of[[[7,.2],[55,.2]],[[0,-20],[0,24]],[[-34,.4],[-4,.4]],[[9,-28.2],[54,-28.2]]]){const s=P(...p),e=P(...q);NMPATHS.push([s[0],s[1],e[0],e[1],.14])}
 {const s=P(39.6,-3.8),e=P(39.6,1.2);NMPATHS.push([s[0],s[1],e[0],e[1],DK])}{const p=P(30,-2),q=P(20,8);HZP.push(['審計新村','1969 年蓋的臺灣省政府審計處宿舍，2013 年起活化成文創聚落。米黃色牆、灰色腰帶、紅瓦屋頂，二樓用木棧橋連起來；巷子裡每天有暮暮市集，走樓梯可以上到橋上往下看。',[p[0],4,p[1]],[38,30,46],46])}
 K.done(.3)}
