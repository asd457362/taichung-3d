// ---------- 頭家厝車站 (臺鐵, 潭子區, elevated since October 2018): two tracks, two side platforms, hall under the tracks, folded grey metal along both long sides, wide steps from 頭張東路 ----------
// Known: outline of roof and platforms, tracks, streets and lanes (OpenStreetMap); from street views of 2025 and visitors' photos of 2018 to 2026: grey ribbed vault with a row of oval skylights that narrows at both ends, leaning steel columns
// with cross struts, corrugated grey panels folded into triangles, orange-red girders, glass walls round the hall, white ceiling panels, pale floor with dark bands, granite block with the washrooms and a water dispenser, low steps and then a wide
// stair under the viaduct, pillars with red and white waves, the orange upright name, a second stair on the west side, scooters below the hall. Estimated: heights, bays, gates, counter, position of stairs and lifts, rooms below the hall
if(NRX){const OR=[.5,.13,.045],HY=4.4,CC=7.35,RA0=-70,RA1=78,E0=-87,E1=94,RB=11,RY=(a,b)=>18.9-1.9*Math.pow(b/RB,2)+.8*MSM((-62-a)/24)+.8*MSM((a-70)/24),
 T=TRAK(TJS,{HY,CC,H0:-52,H1:46,HB:10.6,DW:6,legs:[4.6],reach:10.3,piers:[-92,-79,-50,-34,-22.5,-11.8,18,31,43,56,70,84],steel:OR,floor:[.42,.425,.415],hall:[.47,.475,.465],can:[.42,.44,.45],fence:1.25,
  floorHoles:[[-51.6,-49,7.9,10.4]],props:{vend:[-44,24],board:[-55,18.6],fire:[-37.5,46],help:[-65,60],post:[['p3',-72],['p1',-50],['p4',32],['p2',68]],clock:[-35,38]},seats:[-79,-69,-60,-40.5,22,28,41,54,64,76],names:[-47,36,70],nums:[-76,-42,20,50],hang:(a,b)=>RY(a,b)-.1,
  prev:'松竹 Songzhu',next:'潭子 Tanzi',south:'南下 Southbound　松竹・臺中',north:'北上 Northbound　潭子・豐原'}),
 {K,F,WF,A,xz,PY,LO,W,CC1,CC2,STL,GRY,SS,WH,GL,D,hit,both,box,lid,rail,glaze,flight}=T,{bx,put,rod,sub,sign,text,hx,ext,lathe}=K,ZN=[.5,.52,.53],ZD=[.27,.285,.295];
 // ==== roof: vault with skylights, then a tapering end on both sides
 const NB=16,BAY=(RA1-RA0)/NB;T.vault({RA0,RA1,NB,RB,SKY:2.4,hole:[2.7,1.55],RY,col:[.36,.38,.39],under:[.2,.215,.225],ring:[.62,.63,.63]});
 for(const[p,q]of[[RA0,E0],[RA1,E1]]){const n=LO?3:6,m=LO?6:12,w=t=>RB-4.6*t,P=(t,v,d=0)=>{const a=p+(q-p)*t,b=v*w(t);return A(a,b,RY(a,b)+d)};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t=i/n,u=(i+1)/n,v=j/m*2-1,x=(j+1)/m*2-1,uv=[t*8,v*5.5,u*8,x*5.5],c=P(t,v,0);put('rib',P(t,v,.24),P(u,v,.24),P(u,x,.24),P(t,x,.24),uv,[.36,.38,.39],[c[0],0,c[2]]);put('ribL',P(t,v),P(u,v),P(u,x),P(t,x),uv,[.2,.215,.225],[c[0],60,c[2]])}
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++)rod('metal',P(i/n,j/m*2-1,-.16),P(i/n,(j+1)/m*2-1,-.16),i===n?.2:.13,i===n?ZN:STL,5);for(const s of[-1,1])for(let i=0;i<n;i++)rod('metal',P(i/n,s,.1),P((i+1)/n,s,.1),.2,GRY,6)}
 // ==== folded metal along both sides: big triangles that lean out and in, struts behind them
 for(const s of[-1,1]){const m=LO?16:32,d=(RA1-RA0)/m,top=a=>RY(a,RB)-.05,bot=PY+2.35,I=s*(RB-.05),O=s*(RB+.85),tri=(p,q,r,c)=>{const x=(p[0]+q[0]+r[0])/3,z=(p[2]+q[2]+r[2])/3,a=A(...p),b=A(...q),e=A(...r),uv=[0,0,1.2,1.2];put('rib',a,b,e,e,uv,c,A(x,0,z));put('rib',a,b,e,e,uv,ZD,A(x,s*40,z))};
  for(let i=0;i<m;i++){const a=RA0+i*d,z=a+d,c=a+d/2,ym=bot+(top(c)-bot)*(i%2?.36:.66),g=v=>ZN.map(x=>x*v);tri([a,I,top(a)],[z,I,top(z)],[c,O,ym],g(i%2?.94:1.12));tri([a,I,bot],[z,I,bot],[c,O,ym],g(.66));tri([a,I,bot],[a,I,top(a)],[c,O,ym],g(i%2?.78:.9));tri([z,I,bot],[z,I,top(z)],[c,O,ym],g(i%2?1.02:.84));rod('metal',A(a,I,bot),A(z,I,bot),.09,GRY,5)}
  // leaning columns on the edge of the deck, two of them crossed by a pair of struts
  for(let i=0;i<=NB;i+=2){const c=RA0+i*BAY,e=i%4?1:-1,Y=RY(c+e*2.2,RB-.5)-.1;rod('metal',A(c,s*10.05,PY),A(c+e*2.2,s*(RB-.6),Y),.24,GRY,8);bx('plain',F,c-.5,c+.5,...both(9.7,10.45,s),PY-.1,PY+.14,STL);if(i<NB){const n=c+2*BAY,f=-e,V=RY(n+f*2.2,RB-.5)-.1;if(!LO){rod('metal',A(c+e*1.1,s*(10.05+(RB-10.65)*.5),PY+(Y-PY)*.5),A(n+f*2.2,s*(RB-.6),V),.07,GRY,5);rod('metal',A(n+f*1.1,s*(10.05+(RB-10.65)*.5),PY+(V-PY)*.5),A(c+e*2.2,s*(RB-.6),Y),.07,GRY,5)}}}
  for(const t of[-81,-36,9,54])rod('metal',A(t,s*.4,t<-72?17.8:19),A(t,s*.4,Math.max(RY(t,0)-.1,t<-72?17.9:19.05)),.09,SS,5);
  box('plain',RA0+2,RA1-2,4.7,5.1,s,PY+4.3,PY+4.5,[.4,.42,.42]);for(let a=RA0+5;a<RA1-4;a+=6){box('lamp',a-1.4,a+1.4,4.8,4.98,s,PY+4.24,PY+4.3,[1,.95,.85]);if(a%12<6)rod('metal',A(a,s*4.9,PY+4.5),A(a,s*4.9,RY(a,5)-.1),.03,STL,4)}
  // glass round the hall, orange beam over it
  box('plain',-52,46,10.6,10.95,s,CC+.35,CC+.85,OR)}
 // red panel with the name at the south end of platform 1
 {const G=T.we(-88,6.9);bx('plain',G,-1.3,1.3,-.06,.06,PY,PY+2.3,[.55,.04,.05]);for(const g of[G,T.ea(-88,6.9)])sign(g,-1.2,1.2,PY+.25,PY+2.15,.07,text('頭家厝',{bg:'#b3141c',fg:'#fff',sz:.42,f:'"Noto Serif TC",serif'}),90);hit(-89.3,-86.7,6.8,7,PY,PY+2)}
 // ==== hall
 T.gates(-37.4,1,'出口 1 Exit　頭張東路');T.gates(24.5,-1,'出口 2 Exit　中山路一段');T.counter(-47.6,-39.6,-1,2.8);T.tvm(-45.4,1,3);T.tvm(28.5,1,2);T.wc(-21.5,-14.6,2.7,[.33,.325,.315]);
 {const q=T.up(-21.6,0);bx('metal',q,-.42,.42,0,.4,HY,HY+1.25,SS);bx('plain',q,-.36,.36,.4,.42,HY+.75,HY+1.15,STL);sign(q,-.42,.42,HY+1.4,HY+1.7,.03,text('飲水機',{bg:'#2566ad',sz:.7}),70);hit(-22.05,-21.5,-.45,.45,HY,HY+1.3)}
 for(const a of[-44,-33.2,-24.4,0,16,33])lid([a,a+.9,-10.5,-5.2],HY+.006,'floorL',[.17,.175,.18],2.4),lid([a,a+.9,-5.2,5.2],HY+.006,'floorL',[.17,.175,.18],2.4),a<-49||lid([a,a+.9,5.2,10.5],HY+.006,'floorL',[.17,.175,.18],2.4);
 const WD=[37,39.4];for(const s of[-1,1])for(const[p,q]of s<0?[[-52,WD[0]],[WD[1],46]]:[[-52,46]])glaze(p,q,s*10.55,HY,CC+.3,s,2.4,[HY+1.1]);bx('glz',F,46,46.04,-10.5,10.5,HY,CC+.3,GL);for(let b=-10.5;b<=10.5;b+=2.1)bx('metal',F,45.95,46.09,b-.04,b+.04,HY,CC+.3,STL);bx('metal',F,45.95,46.09,-10.5,10.5,HY+1.06,HY+1.14,STL);hit(45.9,46.1,-10.6,10.6,HY,CC);
 for(const s of[-1,1]){rail([-51.9,s*5.9],[-51.9,s*10.5],HY);D.cab('p'+(s>0?1:3),45.9,s*7.6,HY+.8,1.25,1.8,'A',.07,SS,.04);for(const a of[2,8])T.seat(a,s*1.9,s,6);D.vend(-11.5,s*2.6,HY,s>0?'b':'B',2);D.tact(-51.8,-31.6,.5*s,.82*s,HY+.012)}
 D.board(-31.2,0,HY,'a');D.clock(-33,0,CC-.7,CC-.2);D.fire(-14.5,0,HY,'A');D.help(-41,8.9,HY,'a');D.cab('w1',45.9,0,HY+.9,4,1.28,'A',.09,SS,.05);D.tact(30,38.2,-3.2,-3.52,HY+.012);
 {const p=xz(-50,2.8),q=xz(-32,2.8),r=xz(-30.5,-3.9),t=xz(20,-3.9),v=xz(28,-5),w=xz(42,-5);NMPATHS.push([p[0],p[1],q[0],q[1],HY],[r[0],r[1],t[0],t[1],HY],[v[0],v[1],w[0],w[1],HY])}
 // ==== the way up from 頭張東路: five low steps to a raised floor, then the wide stair; lift on the east side
 const PL=.78,S0=-79.4,S1=-77.4,SX=-66.6;T.stairs(SX,-52,5.5,[.35,.345,.325]);T.shaft(-51.6,-49,7.9,10.4,[.14,HY],1,CC-.3);rail([-51.7,7.8],[-49,7.8],HY);
 {const e=SX+(PL-.13)/(HY-.13)*14.6;for(let i=0;i<4;i++)bx('ashlar',F,S0+i*.5,S0+(i+1)*.5+.02,-7.4,7.4,0,.13+(i+1)*(PL-.13)/5,CC1);bx('ashlar',F,S1,e,-7.4,7.4,0,PL-.012,CC1);lid([S1,e,-7.4,7.4],PL,'pavr',[.45,.445,.425],1.6);walkStair(WF,S0,S1,-7.4,7.4,.13,PL);walkFloor(WF,S1-.05,e+.05,-7.4,7.4,PL);
  for(const s of[-1,1]){rail([S1,s*7.3],[e,s*7.3],PL,PL,1.05);rail([e,s*5.9],[e,s*7.3],PL,PL,1.05);rail([S0,s*7.3],[S1,s*7.3],.13,PL,.95,false);hit(S0,S1,...both(7.25,7.4,s),0,1.6)}}
 for(const b of[-1.8,1.8])rail([S0,b],[S1,b],.13,PL,.95,false);
 // two rows of lights on the soffit
 for(let a=-90;a<-54;a+=3)for(const b of[-1.5,1.5])bx('lamp',F,a-.3,a+.3,b-.3,b+.3,7.53,7.58,[1,.95,.85]);
 // pillars in white and grey with red waves; name in orange letters, name in Latin letters, two boards with maps
 {const wave=(k,w,h)=>{k.fillStyle='#e4e5e2';k.fillRect(0,0,w,h);k.fillStyle='#c9cbc8';for(let y=0;y<h;y+=h/26)k.fillRect(0,y,w,1);for(let x=0;x<w;x+=w/7)k.fillRect(x,0,1,h);for(const[c,o,g]of[['#b9202a',.24,.05],['#ffffff',.3,.03],['#b9202a',.35,.025]]){k.strokeStyle=c;k.lineWidth=h*g;k.beginPath();for(let i=0;i<=20;i++)k.lineTo(w*i/20,h*(o+.06*Math.sin(i/20*6.283)));k.stroke()}};
  for(const a of[-79,-92])for(const s of[-1,1])for(const G of[T.up(a-.86,s*4.6),T.dn(a+.86,s*4.6),T.we(a,s*4.6-.86),T.ea(a,s*4.6+.86)])sign(G,-.84,.84,.36,5.4,.03,wave,64);
  const f=T.up(-80.2,-8.7);bx('plain',f,-.5,.5,-.2,.2,.14,6.2,STL);for(const g of[f,T.dn(-80.2,-8.7)]){sign(g,-.42,.42,1.3,5.95,.22,text('頭家厝車站',{v:true,bg:'#1d1f21',fg:'#ff9a2e',sz:.84}),90);bx('lamp',g,-.3,.3,.2,.23,1.1,1.16,[1,.6,.2])}hit(-80.5,-79.9,-9.3,-8.1,0,6);
  bx('metal',F,-52.3,-52.1,-5.4,5.4,CC+.05,CC+1.5,STL);sign(T.up(-52.3,0),-5.2,5.2,CC+.12,CC+1.42,.03,(k,w,h)=>{k.fillStyle='#fafaf7';k.fillRect(0,0,w,h);k.fillStyle='#22282c';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.6}px "Noto Sans TC",sans-serif`;k.fillText('頭家厝車站',w*.35,h*.52);k.font=`bold ${h*.32}px sans-serif`;k.fillText('Toujiacuo Station',w*.8,h*.54,w*.34)},80);
  for(const G of[T.we(-2,-11.02),T.ea(-2,11.02)]){bx('plain',G,-4.6,4.6,0,.1,8.75,9.95,WH);sign(G,-4.5,4.5,8.8,9.9,.12,(k,w,h)=>{k.fillStyle='#f5f5f1';k.fillRect(0,0,w,h);k.fillStyle='#22282c';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.62}px sans-serif`;k.fillText('頭家厝車站 Toujiacuo',w/2,h*.54,w*.94)},70)}
  D.cab('w2',-69,6.9,PL+.7,2.2,1.5,'A',.08,STL,.05);D.cab('p2',-69,-6.9,PL+.7,1.3,1.8,'A',.08,STL,.05)}
 // ==== second stair on the west side, up to a door in the glass
 flight(21.6,36,-13.5,-11.2,.14,HY,[.4,.4,.39],[.33,.35,.36]);bx('plain',F,35.9,40.4,-13.6,-10.5,HY-.4,HY-.012,CC1);lid([35.9,40.4,-13.6,-10.5],HY+.004,'ashlar',[.42,.42,.41],2);walkFloor(WF,35.8,40.4,-13.5,-10.4,HY);rail([36,-13.5],[40.3,-13.5],HY);rail([40.3,-13.5],[40.3,-10.7],HY);
 for(const b of[-13.62,-11.08])put('rib',A(22,b,.3),A(36,b,HY),A(36,b,HY+1.1),A(22,b,1.4),[0,0,7,.6],[.42,.44,.45],A(29,b+(b<-12?9:-9),2));for(const b of[-13.2,-11.4])bx('plain',F,39.4,39.7,b-.15,b+.15,0,HY-.4,GRY);hit(39.2,39.9,-13.5,-11.1,0,HY-.5);
 bx('metal',F,36.8,39.6,-10.7,-10.6,CC-.8,CC-.15,STL);sign(T.we(38.2,-10.72),-1.35,1.35,CC-.75,CC-.2,.03,text('頭家厝車站 出口 2',{bg:'#1b1d1f',sz:.6}),70);
 // ==== below the hall: scooters in the south, closed rooms in the north; hedges and trees along the lanes
 T.under([7,44,-7,7.4],HY-.55,[[0,0,0,0,0,0],[0],[0,0,0,0,0,0],[text('機房',{bg:'#51575b'}),0,0]],[.45,.445,.43]);for(let a=-46;a<46;a+=6)for(const s of[-1,1])bx('lamp',F,a-.6,a+.6,...both(8.6,8.8,s),HY-.62,HY-.56,[1,.93,.8]);
 T.pave(-100,98,-14,9.2,[.35,.35,.335],(a,b)=>a>7&&a<44&&b>-7&&b<7.4);
 for(const b of[-8.2,-2.2,2.2,7.2])T.park([-45,b],[3,b],Math.PI/2);for(const b of[-7.6,-1.6,1.6,6.8])T.park([49,b],[92,b],Math.PI/2);
 for(const[a,b,t]of[[-47.4,-6,'機車停車場'],[47.2,5,'機車停車場'],[-47.4,3.2,'自行車停車場']]){const G=T.up(a,b),Y=[.78,.5,.03];bx('plain',G,-.2,.2,-.18,.18,.14,1.2,Y);rod('plain',K.AT(G,0,.1,1.02),K.AT(G,2.6,.1,1.02),.05,WH,6);for(const x of[.6,1.4,2.2])bx('plain',G,x-.15,x+.15,.04,.16,.96,1.08,[.6,.03,.03]);bx('metal',G,-1.1,-1.04,-.03,.03,.14,2.9,SS);sign(G,-1.9,-.3,2.1,2.85,.05,text(t,{bg:'#1f5fa8',sz:.62}),64);hit(a-.25,a+.25,b-.25,b+.25,0,1.3)}
 for(const[p,q]of[[-74,-50],[-44,-12],[-6,18],[44,92]])for(const b of[-13.4]){bx('ashlar',F,p,q,b-.5,b+.5,.1,.36,CC2);hit(p,q,b-.5,b+.5,0,.9);T.bush([p+.5,b],[q-.5,b],.5)}for(const[p,q]of[[-44,-30],[-26,2],[50,92]]){bx('ashlar',F,p,q,8.35,8.95,.1,.34,CC2);hit(p,q,8.35,8.95,0,.9);T.bush([p+.4,8.65],[q-.4,8.65],.42)}
 for(const a of[-90,-68,-56,-40,-28,-16,-2,10,50,62,74,86])T.tree(a,-12.6,.5+.1*Math.abs(Math.sin(a)),'luan');
 for(const[a,b,r]of[[-88,-11.8,1],[-88,8.6,-1],[-62,-11.8,1],[-30,-12.4,1],[4,-12.4,1],[56,-12.4,1],[84,-12.4,1],[-28,8.9,-1],[4,8.9,-1],[47,8.9,-1],[80,8.9,-1]])LAMPS.push([...xz(a,b),Math.atan2(-F.n[0]*r,-F.n[1]*r)+Math.PI,.55]);
 BIKES.push([...xz(-84,6.4),Math.atan2(F.u[1],F.u[0]),'臺鐵頭家厝站']);
 for(const r of[[-82,46,-14,10],[46,96,-11,9]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 HZP.push(['臺鐵頭家厝站','2018 年啟用的高架車站，在潭子區頭張東路旁，是遊戲裡鐵路目前最北的一站。月台兩側的外牆是摺成三角形的灰色金屬浪板，屋頂有一排橢圓天窗。從南邊的大階梯或西側樓梯上二樓大廳，再上月台搭區間車往南到松竹、太原和臺中。外形照街景和旅客照片，高度、閘門和房間位置是推估的。',[TJS.cx,9,TJS.cz],[-52,14,46],64]);K.done(.35)}
