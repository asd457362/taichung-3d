// ---------- 太原車站 (elevated since October 2016), between 南京東路 and 東光路: four tracks, two side platforms, hall above a row of shops, wide steps from the plaza in the south ----------
// Known: outline of roof and platforms, tracks, streets (OpenStreetMap); from street views and visitors' photos of 2016 to 2026: grey-blue ribbed roof with a row of oval skylights that ends in a wave, struts from the edge of the deck,
// folded rust-orange screens along the roof, white parapets with glass, narrow canopies north of the roof on columns like trees, granite floor, rust-red stairs, the wide steps under the viaduct, shops below, figures in silver and gold.
// Estimated: heights, bays, place of gates, rooms, stairs and lifts, which shop stands where
if(NRX){const OR=[.44,.115,.045],T=TRAK(TYS,{HY:3.8,CC:7.35,H0:-54,H1:20,HB:12.6,DW:16.5,legs:[4.6,13.6],reach:16.1,piers:[-84,-69.5,-52,-36.5,-22.5,-11.8,17.5,30,42,51,69,86],steel:OR,floor:[.36,.365,.36],hall:[.25,.255,.26],can:[.3,.33,.35],fence:1.3,
  floorHoles:[[-53.2,-50.6,-12.2,-9.6]],props:{vend:[-44,24],board:[-55,18.6],fire:[-37.5,46],help:[-65,60],post:[['p1',-72],['p4',-50],['p3',32],['p2',68]],clock:[-35,38]},seats:[-69,-60,-40.5,22,28,41,54,64,74],names:[-47,36,70],nums:[-76,-42,20,50],hang:(a,b)=>a<18?RY(a,b)-.1:14.8,
  prev:'精武 Jingwu',next:'松竹 Songzhu',south:'南下 Southbound　臺中・彰化',north:'北上 Northbound　松竹・豐原'}),
 {K,F,A,xz,PY,LO,W,CC1,CC2,STL,GRY,SS,WH,GL,D,hit,both,box,lid,rail,glaze}=T,{AT,bx,put,rod,sub,sign,text,hx,ext,lathe}=K,HY=3.8,CC=7.35;
 // ==== roof
 function RY(a,b){return 19.15-1.55*Math.pow(Math.abs(b)/16,2)+1.5*MSM((a-1)/17)+1.1*MSM((-68-a)/18)}
 const RA0=-86,RA1=18,NB=11,BAY=(RA1-RA0)/NB,OG=[.6,.42,.24],V=T.vault({RA0,RA1,NB,RB:16,SKY:3.2,hole:[3.7,2.35],RY,ring:[.2,.25,.32],has:i=>i>0&&i<NB-1});
 for(const s of[-1,1]){// struts from the edge of the deck
  for(let i=0;i<NB;i++){const c=RA0+(i+.5)*BAY;for(const e of[-1,1])rod('metal',A(c+e*.3,s*16.35,PY),A(c+e*3.9,s*15.8,RY(c+e*3.9,16)-.05),.2,GRY,8);box('plain',c-.75,c+.75,16.05,16.6,s,PY,PY+.16,STL)}
  // edge girder that follows the wave and runs out into a tip at both ends
  const G=sub(F,0,s>0?16.1:-16.75),n=LO?14:40,P=[],Q=[];for(let i=0;i<=n;i++){const a=RA0+(RA1-RA0)*i/n;P.push([a,RY(a,16)+.62]);Q.push([a,RY(a,16)-.42])}ext('plain',G,[...Q,[RA1+4.4,RY(RA1,16)+.95],...P.reverse(),[RA0-3.6,RY(RA0,16)+.75]],0,.65,OG);
  // folded screens: triangles that lean out and back, two rows, with a thin rail along the fold
  const m=LO?22:44,d=(RA1-RA0)/m,top=a=>RY(a,16)-.42,bot=a=>PY+2.5+.5*MSM((a+4)/22),tri=(p,q,r,c)=>{const N=A((p[0]+q[0]+r[0])/3,0,(p[2]+q[2]+r[2])/3),M=A((p[0]+q[0]+r[0])/3,s*40,(p[2]+q[2]+r[2])/3),a=A(...p),b=A(...q),e=A(...r);put('rib',a,b,e,e,[0,0,.5,.5],c,N);put('rib',a,b,e,e,[0,0,.5,.5],c.map(v=>v*.55),M)};
  for(let i=0;i<m;i++){const a=RA0+i*d,z=a+d,c=a+d/2,y0=bot(c),y1=top(c),ym=(y0+y1)/2,u=[.52,.17,.05],v=[.4,.105,.035],w=[.6,.23,.08],I=s*16.45,O=s*17.05;tri([a,I,top(a)],[z,I,top(z)],[c,O,ym],i%2?u:w);tri([a,I,bot(a)],[z,I,bot(z)],[c,O,ym],v);tri([a,I,bot(a)],[a,I,top(a)],[c,O,ym],i%2?v:u);tri([z,I,bot(z)],[z,I,top(z)],[c,O,ym],i%2?w:u);
   rod('metal',A(a,I,bot(a)),A(z,I,bot(z)),.05,GRY,4)}
  // solar panels
  for(let i=1;i<NB-1;i++){if(s<0&&i%4===2)continue;const a0=RA0+i*BAY+.7,a1=a0+BAY-1.4,R=(a,b)=>A(a,s*b,RY(a,b)+.36);for(const[p,q]of[[5,8.6],[9,12.6]]){put('glass',R(a0,p),R(a1,p),R(a1,q),R(a0,q),[.02,.1,.2,.9],[.1,.15,.26],A(a0,s*p,0));if(!LO)for(let k=0;k<=5;k++)rod('metal',R(a0+(a1-a0)*k/5,p),R(a0+(a1-a0)*k/5,q),.025,[.6,.62,.63],3)}}
  T.canopy(20,83,s);box('plain',RA0+2,RA1-2,B(5),B(5)+.4,s,PY+4.3,PY+4.5,[.4,.42,.42]);for(let a=RA0+5;a<RA1-4;a+=6){box('lamp',a-1.4,a+1.4,B(5)+.1,B(5)+.28,s,PY+4.24,PY+4.3,[1,.95,.85]);if(a%12<6)rod('metal',A(a,s*(B(5)+.2),PY+4.5),A(a,s*(B(5)+.2),RY(a,5)-.1),.03,STL,4)}}
 function B(v){return v}
 // the wires hang from the roof; north of it from a beam across the deck
 for(const t of[-81,-36,9])for(const s of[-1,1])rod('metal',A(t,s*.25,19),A(t,s*.25,RY(t,0)-.1),.09,SS,5);{const t=54;for(const s of[-1,1]){box('metal',t-.13,t+.13,16.05,16.31,s,PY-.3,19.6,SS);}for(const e of[-.2,.2])for(const y of[18.95,19.55])rod('metal',A(t+e,-16.2,y),A(t+e,16.2,y),.05,SS,5);for(let b=-16;b<16;b+=1.3)for(const e of[-.2,.2])rod('metal',A(t+e,b,18.95),A(t+e,b+.65,19.55),.03,SS,3),rod('metal',A(t+e,b+.65,19.55),A(t+e,b+1.3,18.95),.03,SS,3)}
 // ==== hall: open sides behind glass rails, gates, counter, machines, washrooms at the north end
 T.gates(-40.5,1,'出口 Exit　南京東路・東光路');T.counter(-52,-43,1);T.tvm(-48.5,-1,4);T.wc(14.6,19.6,4.2,[.3,.31,.32]);
 for(const s of[-1,1]){rail([-54,s*12.45],[20,s*12.45],HY);rail([-53.9,s*7.4],[-53.9,s*12.45],HY);box('glz',-40,20,12.5,12.54,s,HY+2.6,CC,GL);box('metal',-40,20,12.46,12.58,s,HY+2.54,HY+2.62,STL);for(let a=-40;a<=20;a+=5)box('metal',a-.04,a+.04,12.46,12.58,s,HY,CC,STL);
  D.vend(8.5,s*3.1,HY,s>0?'b':'B',2);D.cab('p'+(s>0?1:3),19.7,s*6.4,HY+.8,1.25,1.8,'A',.07,SS,.04);D.cab(s>0?'w1':'w2',19.7,s*9.7,HY+1.2,3.6,1.15,'A',.07,SS,.04);for(const a of[-24,-17.5])T.seat(a,s*2.2,s,6);D.tact(-49.8,-32.1,s*.0+.5*s,s*.82,HY+.012)}
 bx('ashlar',F,19.8,20.1,-12.5,12.5,HY,CC+.4,[.33,.34,.35]);hit(19.7,20.2,-12.6,12.6,HY,CC);D.board(-33.6,0,HY,'a');D.clock(-36,0,CC-.7,CC-.2);D.fire(14.5,0,HY,'A');D.help(-45.5,-7.9,HY,'a');
 // clouds of coloured discs under the ceiling
 for(const[a,b,c]of[[-47,-3.4,0xe8a13a],[-46,2.6,0x5aa7c9],[-30,.6,0xd9657a],[-9.5,-1.2,0x74b06a],[-4,1.6,0xe8a13a],[6,-.4,0x8d79c4]]){const k=hx(c);for(const[x,z,r]of[[0,0,.46],[.5,.12,.34],[-.5,-.1,.36],[.12,.42,.3],[.1,-.42,.28]])lathe('plain',F,a+x,b+z,[[.02,CC-.78],[r,CC-.72],[r,CC-.62],[.02,CC-.56]],LO?8:14,k);rod('metal',A(a,b,CC-.56),A(a,b,CC),.012,STL,3)}
 {const p=xz(-50,3.3),q=xz(-34,3.3),r=xz(-30,-3),t=xz(12,-3);NMPATHS.push([p[0],p[1],q[0],q[1],HY],[r[0],r[1],t[0],t[1],HY])}
 // ==== wide steps from the plaza, lift beside them, shops below the hall
 T.stairs(-66,-54,7,[.45,.445,.43]);T.shaft(-53.2,-50.6,-12.2,-9.6,[.14,HY],1,CC-.3);T.rail([-53.3,-9.5],[-50.6,-9.5],HY);
 const shop=(t,bg,fg='#fff')=>text(t,{bg,fg,sz:.62}),S7=(k,w,h)=>{k.fillStyle='#f4f4f0';k.fillRect(0,0,w,h);for(const[c,y]of[['#ee7420',.0],['#1f7f4c',.34],['#d23a2e',.68]]){k.fillStyle=c;k.fillRect(0,h*(y+.03),w,h*.25)}k.fillStyle='#f4f4f0';k.fillRect(w*.28,0,w*.44,h);k.fillStyle='#1f7f4c';k.font=`bold ${h*.66}px sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText('7-ELEVEN',w/2,h*.54,w*.4)},OK1=(k,w,h)=>{k.fillStyle='#c8202c';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.font=`bold ${h*.7}px sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText('OK mart',w/2,h*.54,w*.9)};
 T.under([-49,18,-7.4,11.6],HY-.55,[[0,0,OK1,OK1,shop('早午餐','#5a3d28'),0,shop('手搖飲','#2c7a6a'),0,0,0,0],[0],[0,0,0,0,shop('站前自助洗衣','#2f6fae'),0,shop('便當','#a8341f'),0,S7,S7,0],[shop('自行車停車區','#4f7a3c'),0,0]],[.42,.415,.4]);
 for(let a=-47;a<18;a+=6)bx('lamp',F,a-.6,a+.6,-10.1,-9.9,HY-.62,HY-.56,[1,.93,.8]);for(let a=-83;a<-56;a+=4.5)for(const b of[-3,-1.2,1.2,3]){const y=Math.abs(b)<2.4?7.58:8.6;bx('lamp',F,a-.12,a+.12,b-.12,b+.12,y-.04,y,[1,.95,.85])}
 // name of the station: over the steps, on both edges of the deck, on a pillar in the plaza
 {const nm=(k,w,h)=>{k.fillStyle='#fafaf7';k.fillRect(0,0,w,h);k.fillStyle='#1d3f6e';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.6}px "Noto Serif TC",serif`;k.fillText('太原車站',w*.33,h*.52);k.font=`bold ${h*.3}px sans-serif`;k.fillText('Taiyuan Station',w*.76,h*.54,w*.4)};
  bx('metal',F,-54.3,-54.1,-5.2,5.2,CC+.1,CC+1.35,STL);sign(T.up(-54.3,0),-5,5,CC+.15,CC+1.3,.03,nm,80);for(const[G,b]of[[T.we(-30,16.5),1],[T.ea(-30,-16.5),-1]]){bx('plain',G,-6.1,6.1,0,.12,9,10.65,WH);sign(G,-6,6,9.05,10.6,.14,nm,70)}
  const f=T.up(-88,9.5);bx('plain',f,-.7,.7,-.2,.2,.14,5.2,WH);bx('plain',f,-.8,.8,-.3,.3,.14,.5,CC2);for(const g of[f,T.dn(-88,9.5)])sign(g,-.55,.55,.9,4.9,.21,text('太原車站',{v:true,fg:'#1d3f6e',sz:.86,f:'"Noto Serif TC",serif'}),80);hit(-88.3,-87.7,8.7,10.3,0,5)}
 // ==== plaza: paving, planters, the group of silver and gold figures, scooters, bus stop side
 T.pave(-112,56,-27,15,[.33,.325,.31],(a,b)=>a>-49&&a<18&&b>-7.4&&b<11.6);
 {const fig=(a,b,h,c,t)=>{const k=h/1.7,P=(x,z,y)=>A(a+x*k,b+z*k,.75+y*k);lathe('gold',F,a,b,[[.1*k,.75],[.2*k,.75+.5*k],[.13*k,.75+.95*k],[.24*k,.75+1.3*k],[.08*k,.75+1.48*k],[.15*k,.75+1.62*k],[.14*k,.75+1.75*k],[.02,.75+1.86*k]],LO?8:14,c);for(const e of[-1,1]){rod('gold',P(e*.2*Math.cos(t),e*.2*Math.sin(t),1.28),P(e*.52*Math.cos(t),e*.52*Math.sin(t),1.1+e*.35),.06*k,c,6)}},SV=[.72,.74,.76],GD=[.72,.5,.16];
  lathe('ashlar',F,-79,0,[[2.6,.14],[2.6,.75],[.01,.75]],LO?14:28,CC2);hit(-81.4,-76.6,-2.4,2.4,0,1.2);fig(-79.6,-.7,2.3,SV,.4);fig(-78.5,.6,1.9,GD,2);fig(-79.3,1.2,1.3,SV,1);fig(-78.2,-.9,1.1,GD,2.8)}
 for(const s of[-1,1])for(const[p,q]of[[-104,-92],[-90,-78],[-76,-68]]){const b=s>0?12.4:-15.4;box('ashlar',p,q,Math.abs(b)-.8,Math.abs(b)+.8,s,.1,.5,CC2);hit(p,q,b-.8,b+.8,0,.9);T.bush([p+.6,b],[q-.6,b],.6)}
 for(let a=-108;a<54;a+=9)T.tree(a,-24.2,.62+.1*Math.abs(Math.sin(a)),'luan');T.bush([-64,-20.5],[52,-20.5],.5);T.park([-62,-17.4],[50,-17.4],Math.PI/2);T.park([22,-10],[50,-10],Math.PI/2);T.park([22,10],[50,10],Math.PI/2);
 for(const[a,b,r]of[[-100,-13,1],[-100,10.5,-1],[-84,-13,1],[-74,10.8,-1],[-62,-16,1],[30,-14.6,1],[46,-14.6,1],[-36,-15.5,1],[-10,-15.5,1],[12,-15.5,1]])LAMPS.push([...xz(a,b),Math.atan2(-F.n[0]*r,-F.n[1]*r)+Math.PI,.62]);
 treeBlock([[-60,-17],[90,-17],[90,15],[-60,15]].map(p=>xz(...p)));treeBlock([[-88,-17],[-60,-17],[-60,17],[-88,17]].map(p=>xz(...p)));
 HZP.push(['臺鐵太原站','2016 年啟用的高架車站，在南京東路和東光路之間。從南邊廣場的大階梯走上大廳，月台上有深灰色的波浪屋頂、一排橢圓形天窗和橘紅色的三角折板。可以搭區間車往南到精武、臺中，往北到松竹。外形照街景和旅客照片，高度、閘門和樓梯位置是推估的。',[TYS.cx,9,TYS.cz],[-70,16,46],62]);K.done(.35)}
