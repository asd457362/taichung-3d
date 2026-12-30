// ---------- 捷運北屯總站 (103a), the last stop, on the ground beside 敦富東街 ----------
// Known: outlines (OpenStreetMap, 國土測繪中心) and roofs (aerial photo, looked at only); platforms on the 1st floor, a crossover with lifts on the 2nd, exits 1 (north) and 2 (south) on 敦富東街, exit 3 on the side of the depot with stairs and a lift from the 2nd floor;
// information desk and ticket machines near exit 2, toilets near exit 1 (the operator's station page); from street views of 2024–2025: a few steps up to each exit, green name boards under a glass canopy, granite walls with dark arcs, louvres on the 2nd floor,
// arched silver roof on slanting struts that comes down to the north, long concrete wings with pinkish railings and climbing plants.
// Estimated: heights, gates, rooms, stairs, everything inside. Frame F as in metro_kit.js: a along the line away from 舊社, b to the right (east, depot); the street lies at b < -25
if(MRT&&MSTA[14].far)MFAR(MSTA[14]);else if(MRT){const st=MSTA[14],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx}=K,F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:130},T=MSTT(K,F),{wall,cross,floor}=T,S0=STNK(K,F),
 {LO,WF,A,xz,nav,WH,GY,PY,CY,AL,DK,CC1,SS,PALE,STL,GL,FL,hit,lid,rail,glaze,so,no,at,bk,m,free,slats,room,post,gates,tick,booth,pillar}=MHLL(K,F,st,{CY:20.4+st.d}),Y4=PY+5.6,PK=[.42,.3,.27],GRA=[.44,.45,.45],GJ=[.36,.37,.37],CON=[.5,.5,.48],W0=-23,A0=-41.5,A1=34.5,A2=47,
 RY=a=>16.4-3.9*Math.pow((Math.max(-43,a)+43)/100,2);// upper side of the arched roof
 MTRP.level(K,F,st);
 // ==== plinth, floor of the hall between street and platform 2
 floor([A0,A2,W0,-12.6],PY,[],PY-.05);for(const s of[-1,1]){lid([-41.4,-34,...(s>0?[3.7,12.6]:[-12.6,-3.7])],PY,'floorL',FL,2.4)}
 for(const[r,y]of[[[A0,A1,-12.6,-4.4],0],[[A0,A1,4.4,12.7],0]]){bx('plain',F,r[0],r[1],r[2]<0?-4.5:4.4,r[2]<0?-4.4:4.5,0,PY-1,CC1)}
 // ==== rooms of the hall
 const Z=-16.6,CL=PY+4.1;room(A0+.4,-16,Z,-12.7,PY,CL);room(-3,A2-.4,Z,-12.7,PY,CL);
 {const H=no(0,Z);bx('plain',H,16,A0*-1-.4,0,.02,PY+2.55,PY+2.95,hx(0x6fa03a));bx('plain',H,-A2+.4,3,0,.02,PY+2.55,PY+2.95,hx(0x6fa03a));
  for(const[a,t,c]of[[27,'男','#2566ad'],[30,'女','#c23a55'],[33,'無障礙','#2f7a5a']]){bx('plain',H,-a-.55,-a+.55,0,.03,PY,PY+2.2,DK);sign(H,-a-.4,-a+.4,PY+2.32,PY+2.76,.05,text(t,{bg:c,sz:.7}),70)}
  for(const a of[-36,8,14])bx('plain',H,-a-.5,-a+.5,0,.03,PY,PY+2.15,[.42,.42,.4]);m.fire(4,Z,PY,'b')}
 slats(A0+.3,A2-.3,W0+.4,-12.8,CL-.25);for(let a=A0+4;a<A2-2;a+=8.8){bx('plainL',F,a-.35,a+.35,-19.9,-19.2,PY,CL,[.62,.63,.62]);hit(a-.4,a+.4,-19.95,-19.15,PY,CL)}
 gates(6,-14.6,-14.9,-15.9,-6.6,['出口 1・2','敦富東街'],['月台','2 往高鐵臺中站・1 請上 2 樓']);booth(-6.5,-3.1,-16.4,-13.4);tick(no(-24,Z),4,[-27.4,-20.6,Z-.9,Z]);
 m.board(-31.5,-20.6,PY,'a');m.clock(-10,-18.4,PY+2.6,PY+3.3);for(let i=0;i<3;i++)m.cab(['w1','w2'][i%2],10+i*5,Z-.02,PY+.95,3,1.45,'B',.1,DK,.05);
 m.tact(-36,41,-21.4,-20.8,PY+.013);m.tact(-12.3,-11.7,-20.8,-13,PY+.013);m.tact(-36.3,-35.7,W0+.2,-20.8,PY+.013);m.tact(40.7,41.3,W0+.2,-20.8,PY+.013);
 // ==== front on 敦富東街. x runs from the north end (a = A2) to the south
 const W=no(A2,W0),L=A2-A0,X=a=>A2-a,EX=[[36,45.4,1],[-40,-30.6,2]],Y1=PY+4.7,Y2=PY+9.2;
 {const H=EX.map(([p,q])=>[X(q),X(p)]),bays=[];for(let i=0;i<9;i++){const x=X(23)+1+i*4.35;bays.push([x,x+3.7,PY+.35,PY+3.75])}
  K.wall('plain',W,0,L,GY-.13,Y1,0,[...H.map(([p,q])=>[[p,GY-.13],[q,GY-.13],[q,PY+3.8],[p,PY+3.8]]),...bays.map(([p,q,r,s])=>[[p,r],[q,r],[q,s],[p,s]])],GRA);
  if(!LO){for(let x=1.5;x<L;x+=1.5)if(![...H,...bays].some(h=>x>h[0]&&x<h[1]))bx('plain',W,x-.015,x+.015,-.01,.035,0,Y1,[.36,.37,.37]);for(let y=1.6;y<Y1;y+=1.2){let p=0;for(const h of[...H,...bays].sort((a,b)=>a[0]-b[0]).concat([[L,L]])){if(h[0]-p>.2)bx("plain",W,p,h[0],-.01,.035,y-.015,y+.015,[.36,.37,.37]);p=h[1]}}}
  // dark arcs on the granite between the exits and the windows
  for(const[x0,x1,d]of[[X(35.4),X(23),1],[X(-17.5),X(-30),-1]]){const w=x1-x0,P=[],Q=[],n=12;for(let i=0;i<=n;i++){const t=i/n;P.push([d>0?x0+t*w*.97:x1-t*w*.97,GY+(Y1-GY-.6)*Math.sqrt(1-t*t*.97)]);Q.push([d>0?x0+t*w*.72:x1-t*w*.72,GY+(Y1-GY-1.9)*Math.sqrt(1-t*t*.98)])}K.poly('plain',W,[...P,...Q.reverse()],.02,[.12,.125,.13],1)}
  // windows with glass set back and pinkish bars
  for(const[p,q,r,s]of bays){put('glz',AT(W,p,-.35,r),AT(W,q,-.35,r),AT(W,q,-.35,s),AT(W,p,-.35,s),MKUV,GL,AT(W,p,9,r));for(let x=p+.1;x<q;x+=LO?.6:.3)bx('metal',W,x-.03,x+.03,-.2,-.12,r,r+1.75,PK);bx('metal',W,p,q,-.22,-.1,r+1.75,r+1.85,PK);K.rim('plain',W,[[p,r],[q,r],[q,s],[p,s]],-.4,0,GRA,-1)}
  for(const[a0,a1]of[[A0,-40],[-30.6,36],[45.4,A2]])hit(a0,a1,W0-.15,W0+.15,0,PY+3);
  // 2nd floor: white posts, louvres; bays by exit 1 are open
  bx('alu',W,-.2,L+.2,-.3,.35,Y1,Y1+.9,WH);bx('alu',W,-.2,L+.2,-.3,.35,Y2-.8,Y2+.7,WH);const n=20,w=L/n;for(let i=0;i<=n;i++)bx('alu',W,i*w-.42,i*w+.42,-.5,.3,Y1,Y2+.2,WH);bx('plain',W,0,L,-.95,-.9,Y1,Y2,[.2,.205,.21]);
  for(let i=0;i<n;i++)if(i>2){for(let y=Y1+.95;y<Y2-.8;y+=LO?.5:.22)bx('plain',W,i*w+.42,(i+1)*w-.42,-.42,-.24,y,y+(LO?.3:.13),[.42,.43,.44])}else rod('metal',AT(W,i*w+.4,-.2,Y1+1.6),AT(W,(i+1)*w-.4,-.2,Y1+1.6),.05,SS,5);
  // gallery under the roof: columns, slanting struts
  for(let i=0;i<=10;i++){const x=i*L/10,a=A2-x;rod('plain',AT(W,x,-1,Y2),AT(W,x,-1,RY(a)-1.2),.28,WH,LO?6:10);for(const d of[-1.5,1.5])rod('plain',AT(W,x,-1,Y2+.6),AT(W,x+d,1.6,RY(a)-1.3),.11,WH,6)}
  put('plain',AT(W,0,-3,Y2+.7),AT(W,L,-3,Y2+.7),AT(W,L,-3,RY(A0)-1.3),AT(W,0,-3,RY(A2)-1.3),MKUV,[.33,.34,.34],AT(W,L/2,9,Y2));
  // exits: steps, posts, canopy of glass with the name
  for(const[p,q,nr]of EX){const h=X(q),e=X(p),G={o:xz((p+q)/2,W0-2.5),u:F.n,n:F.u.map(v=>-v)},H2=(q-p)/2,R=7;for(let i=0;i<R;i++)bx('ashlar',G,i*2.5/R,2.52,-H2-.5,H2+.5,GY+(PY-GY)*i/R-(i?.0:.1),GY+(PY-GY)*(i+1)/R,[.4,.33,.29]);walkStair(K.wf(G),0,2.5,-H2-.5,H2+.5,GY,PY);
   for(const z of[-H2-.45,-H2/3,H2/3,H2+.45]){for(const f of[0,.55]){rod('metal',AT(G,-.1,z,GY+.95-f),AT(G,2.4,z,PY+.95-f),.03,SS,5)}for(const x of[-.1,1.1,2.4])rod('metal',AT(G,x,z,GY+(PY-GY)*Math.max(0,x)/2.5),AT(G,x,z,GY+(PY-GY)*Math.max(0,x)/2.5+.95),.028,SS,5);const c=AT(G,0,z,0);ocol({cx:c[0],cz:c[2],ax:G.u[0],az:G.u[1]},0,2.4,-.05,.05,0,PY+1)}
   bx('alu',W,h-.8,e+.8,.1,3.5,PY+4,PY+4.12,WH);for(const z of[[h-.8,h-.3],[e+.3,e+.8]])bx('alu',W,...z,.1,3.6,PY+3.75,PY+4.6,WH);bx('alu',W,h-.8,e+.8,3,3.6,PY+3.75,PY+4.6,WH);for(let x=h+.6;x<e;x+=1.5)bx('metal',W,x-.05,x+.05,.1,3,PY+3.85,PY+4,SS);put('glz',AT(W,h-.3,.1,PY+3.9),AT(W,e+.3,.1,PY+3.9),AT(W,e+.3,3,PY+3.9),AT(W,h-.3,3,PY+3.9),MKUV,GL,AT(W,h,1,-9));
   bx('plain',W,(h+e)/2-3.1,(h+e)/2+3.1,2.6,2.8,PY+3,PY+3.72,DK);sign(W,(h+e)/2-3,(h+e)/2+3,PY+3.04,PY+3.68,2.81,(k,w,H)=>{k.fillStyle='#4f8a2c';k.fillRect(0,0,w,H);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${H*.62}px sans-serif`;k.fillText('北屯總站',w*.3,H*.54);k.font=`${H*.34}px sans-serif`;k.fillText('Beitun Main Station',w*.64,H*.54);k.fillStyle='#ffd21f';k.fillRect(w-H,0,H,H);k.fillStyle='#222';k.font=`bold ${H*.7}px sans-serif`;k.fillText(nr,w-H/2,H*.55)},90);
   for(const z of[h-.35,e+.35])bx('plain',W,z-.45,z+.45,-.6,.25,0,PY+4,[.6,.61,.6]);const f=so((p+q)/2,W0+.35);bx('metal',f,-2.6,2.6,-.1,0,PY+2.75,PY+3.3,DK);sign(f,-2.5,2.5,PY+2.78,PY+3.27,.01,nav('出口 '+nr,'敦富東街 Dunfu E. St.'),60)}}
 // ==== other walls of the hall and of the station. x of `so` = a, of `at` = -b, of `bk` = b
 const NE=at(A2,W0);wall({...NE,o:xz(A2,-12.6)},-12.6-W0,0,Y2,[],false,GRA,GJ);hit(A2-.15,A2+.15,W0,-12.6,0,PY+3);wall(so(A1,-12.6),A2-A1,0,Y2,[],false,GRA,GJ);hit(A1,A2,-12.75,-12.45,0,PY+3);
 for(const[f,q]of[[at(A1,0),1],[bk(A0,0),-1]])for(const[b0,b1]of[[-12.6,-4.8],[4.8,12.6]].concat(q<0?[[W0,-12.6]]:[])){const x=q>0?[-b1,-b0]:[b0,b1];wall({...f,o:xz(q>0?A1:A0,q>0?b1:b0)},x[1]-x[0],0,Y2+.7,[],false,GRA,GJ);hit(...(q>0?[A1-.12,A1+.12]:[A0-.12,A0+.12]),b0,b1,0,PY+3)}
 for(const e of[A0,A1]){bx('alu',F,e-.3,e+.3,-4.9,4.9,PY+4.6,Y2+.7,WH);for(const s of[-1,1])bx('alu',F,e-.35,e+.35,s*4.9-.3,s*4.9+.3,0,PY+4.7,WH)}
 const EA=so(A0,12.65);{const LE=A1-A0,br=[[45,52.6,Y4+.2,Y4+3]];wall(EA,LE,0,Y2+.7,[[2,16,PY+.4,PY+3.6],[18,32,PY+.4,PY+3.6],[56,70,PY+.4,PY+3.6],[4,16,Y4+.6,Y4+2.6],[18,30,Y4+.6,Y4+2.6],[56,70,Y4+.6,Y4+2.6]],false,GRA,GJ);hit(A0,A1,12.5,12.85,0,PY+3)}
 // ==== roofs: silver arch in three strips, dark solar panels on it, a strip of glass over the tracks, raised boxes over the crossover
 {const n=LO?10:20,strip=(b0,b1,a0,a1,g)=>{for(let i=0;i<n;i++){const p=a0+(a1-a0)*i/n,q=a0+(a1-a0)*(i+1)/n,y=RY(p),z=RY(q);put('alu',A(p,b0,y),A(q,b0,z),A(q,b1,z),A(p,b1,y),[0,0,(q-p)/2,(b1-b0)/2],[.66,.68,.69],A(p,b0,99));put('plainL',A(p,b0,y-1.25),A(q,b0,z-1.25),A(q,b1,z-1.25),A(p,b1,y-1.25),[0,0,2,8],[.4,.41,.41],A(p,b0,-99));
   for(const[b,s]of[[b0,-1],[b1,1]])put('alu',A(p,b,y-1.25),A(q,b,z-1.25),A(q,b,z),A(p,b,y),[0,0,(q-p)/2,.6],WH,A(p,b+s*50,y));
   if(g&&!LO)for(let b=b0+1.6;b+2.1<b1-1;b+=2.3)put('plain',A(p+.12,b,y+.16),A(q-.12,b,z+.16),A(q-.12,b+2.1,z+.16),A(p+.12,b+2.1,y+.16),MKUV,[.03,.045,.09],A(p,b,99))}for(const a of[a0,a1])put('alu',A(a,b0,RY(a)-1.25),A(a,b1,RY(a)-1.25),A(a,b1,RY(a)),A(a,b0,RY(a)),[0,0,(b1-b0)/2,.6],WH,A(a+(a===a0?-50:50),b0,9))};
  strip(-26,-4.6,-43.5,57,true);strip(4.6,14.2,-43.5,A1+1,true);
  for(let i=0;i<n;i++){const p=A0+(A1-A0)*i/n,q=A0+(A1-A0)*(i+1)/n,y=RY(p)-.9,z=RY(q)-.9;for(const u of[99,-99])put('glz',A(p,-4.6,y),A(q,-4.6,z),A(q,4.6,z),A(p,4.6,y),MKUV,[.45,.62,.68],A(p,0,u));rod('plain',A(p,-4.6,y-.1),A(p,4.6,y-.1),.12,WH,5)}
  for(const s of[-1,1])bx('alu',F,1,17,...(s<0?[-15,-5]:[5,13]),RY(9)-.3,RY(9)+1.6,WH);
  for(const s of[-1,1])for(const a of[-32,-20,-8,20,32])rod('plain',A(a,s*12.1,PY+3.2),A(a,s*12.1,RY(a)-1.2),.24,WH,LO?6:10);for(const a of[51,56.4])rod('plain',A(a,-21,3),A(a,-21,RY(a)-1.2),.28,WH,8)}
 // upper floor beside the open middle: slab over the ceiling of the platforms, white band towards the tracks
 for(const s of[-1,1])for(const[a0,a1]of[[A0+.2,2],[28.5,A1-.2]]){const q=s>0?[6.1,12.5]:[-12.5,-6.1];lid([a0,a1,...q],Y4,'plain',[.4,.4,.39],2);bx('alu',F,a0,a1,...(s>0?[5.9,6.1]:[-6.1,-5.9]),PY+3.5,Y4+1.1,WH)}
 // ==== crossover on the 2nd floor, exit 3 on the far side of the depot track
 const T0=2,T1=16,LFT=[-1,1].map(s=>s>0?[T1-4.6,T1-2,9,11.6]:[T1-4.6,T1-2,-11.6,-9]);floor([T0,T1,-12.6,12.6],Y4,LFT,.7);slats(T0,T1,-12.6,12.6,Y4+3.9);cross(T0,-12.6,12.6,Y4,Y4+3.9,2.2);cross(T1,-6.6,6.6,Y4,Y4+3.9,2.2);
 for(const s of[-1,1]){rail([T1,s*8],[T1,s*8.4],Y4);rail([T1,s*11.4],[T1,s*12.6],Y4)}for(const y of[Y4+3.9])bx('alu',F,T0-.2,T1+.2,-12.6,12.6,y+.3,y+.5,WH);
 bx('plainL',F,T0,T1,-12.6,-12.45,Y4,Y4+3.9,[.6,.61,.6]);hit(T0,T1,-12.7,-12.4,Y4,Y4+3);for(const[p,q]of[[T0,3.6],[11,T1]]){glaze(p,q,12.55,Y4,Y4+3.9,1,2.2,[Y4+1.1])}
 {const N=nav('月台 1','往 北屯總站 Beitun Main'),M=nav('月台 2','往 高鐵臺中站 HSR Taichung');for(const[b,d]of[[7.6,N],[-7.6,M]]){bx('metal',F,T1-1.6,T1-1.3,b-1.9,b+1.9,Y4+2.6,Y4+3.15,DK);sign(bk(T1-1.61,b),-1.85,1.85,Y4+2.62,Y4+3.12,.01,d,60);for(const e of[-1.6,1.6])rod('metal',A(T1-1.45,b+e,Y4+3.15),A(T1-1.45,b+e,Y4+3.9),.025,STL,4)}
  const g=no(7.3,12.2);bx('metal',F,4.4,10.2,12.2,12.5,Y4+2.5,Y4+3.05,DK);sign(g,-2.8,2.8,Y4+2.53,Y4+3.02,.01,nav('出口 3','旱溪西路四段'),60);m.board(8,-11.6,Y4,'B');m.tact(7,7.6,-10,12.4,Y4+.013)}
 {const G=[3.6,11],B2=23.6;floor([G[0],G[1],12.5,B2],Y4,[],.8);for(const a of G){if(a===G[1]){glaze2(a,12.6,19.6)}else glaze2(a,12.6,B2)}
  function glaze2(a,b0,b1){cross(a,b0,b1,Y4,Y4+2.9,2.1,true);bx('alu',F,a-.15,a+.15,b0,b1,Y4-.9,Y4+.1,WH)}
  bx('alu',F,G[0]-.3,G[1]+.3,12.7,19.4,Y4+2.9,Y4+3.3,WH);slats(G[0]+.2,G[1]-.2,12.8,19.4,Y4+2.7);
  const g=MHLL(K,F,st,{CY:Y4});g.gates(4,5.2,16,G[0]+.1,G[1]-.1,['月台','1 往北屯總站・2 往高鐵臺中站'],['出口 3','旱溪西路四段']);
  // stairs down to the north, lift, long flat roof on white columns
  S0.flight(24,G[1],20,23.2,GY,Y4,[.4,.4,.39],WH);rail([G[0],B2-.05],[G[1],B2-.05],Y4);rail([G[1],19.6],[G[1],20],Y4);rail([G[1],23.2],[G[1],B2],Y4);const SH=[4.2,6.8,20.7,23.3];S0.shaft(...SH,[GY,Y4],1,Y4+2.9);
  bx('alu',F,-15,27,19,24.2,Y4+3.4,Y4+3.95,WH);lid([-15,27,19,24.2],Y4+3.38,'plainL',[.5,.51,.5],2,-1);for(let a=-13.5;a<27;a+=7.9)for(const b of[19.3,23.9]){rod('plain',A(a,b,GY),A(a,b,Y4+3.4),.2,WH,LO?6:10);hit(a-.25,a+.25,b-.25,b+.25,0,Y4-1.2)}for(let a=-12;a<26;a+=5)bx('lamp',F,a-1,a+1,21.5,21.7,Y4+3.3,Y4+3.37,[1,.97,.9]);
  for(let a=-16;a<32;a+=3)for(let b=17.4;b<29;b+=3)lid([a,a+3,b,b+3],GY,'pavr',zh(a,b,745)<.14?[.44,.42,.39]:[.38,.37,.355],1.6);for(const a of[-10,-3]){bx('plain',F,a-1.1,a+1.1,25.6,26.1,GY+.4,GY+.48,hx(0x9a7448));for(const e of[-.9,.9])bx('plain',F,a+e-.08,a+e+.08,25.65,26.05,GY,GY+.4,CC1);hit(a-1.1,a+1.1,25.5,26.2,0,.8)}
  // railing round the square: the yard of the depot is closed
  for(const[p,q]of[[[-16,29],[32,29]],[[-16,16.4],[-16,29]],[[32,16.4],[32,29]],[[-16,16.4],[32,16.4]]])rail(p,q,GY,GY,1.7,false);
  sign(so(20,24.22),-4,4,Y4+3.42,Y4+3.93,.02,nav('捷運北屯總站','出口 3'),60);bx('metal',F,24.4,24.7,20.1,23.1,GY+3,GY+3.55,DK);sign(at(24.71,21.6),-1.4,1.4,GY+3.03,GY+3.52,.01,nav('出口 3','↑ 月台'),60);m.tact(24.6,25,20.2,23,GY+.02)}
 // ==== concrete wings along the street: two storeys in the south, one that comes down in the north; pinkish railings, wire nets with climbers
 {const wing=(p,q,b0,b1,H,rows,net)=>{const f=no(q,b0),l=q-p,hs=[];for(const[y0,y1]of rows)for(let x=1.2;x+4.6<=l;x+=5.6)if(Math.min(H(q-x),H(q-x-4.6))>y1+.8)hs.push([x,x+4.6,y0,y1]);const N=8,top=[];for(let i=0;i<=N;i++)top.push([l*(1-i/N),H(q-l*(1-i/N))]);
   K.poly('plain',f,[[0,0],[l,0],...top],0,CON,1,hs.map(([x,z,y,w])=>[[x,y],[z,y],[z,w],[x,w]]));const g=so(p,b1);K.poly('plain',g,[[0,0],[l,0],...top.map((_,i)=>[l*(1-i/N),H(p+l*(1-i/N))])],0,CON,1);
   for(let i=0;i<N;i++){const u=p+l*i/N,v=p+l*(i+1)/N;put('plain',A(u,b0,H(u)),A(v,b0,H(v)),A(v,b1,H(v)),A(u,b1,H(u)),MKUV,[.42,.42,.4],A(u,b0,99))}for(const[a,s]of[[p,-1],[q,1]]){const e=s<0?bk(a,b0):at(a,b1);K.wall('plain',e,0,b1-b0,0,H(a),0,[],CON)}
   for(const[x,z,y,w]of hs){bx('plain',f,x,z,-3,-2.9,y,w,[.13,.135,.14]);for(let k=x+.1;k<z;k+=LO?.7:.36)bx('metal',f,k-.035,k+.035,-.16,-.08,y,y+1.05,PK);for(const t of[.12,.6,1.05])bx('metal',f,x,z,-.17,-.07,y+t-.04,y+t+.04,PK);bx('metal',f,(x+z)/2-.07,(x+z)/2+.07,-.2,-.05,y,w,PK);K.rim('plain',f,[[x,y],[z,y],[z,w],[x,w]],-.5,0,CON,-1)}
   if(!LO)for(let x=2.8;x<l;x+=2.8)bx('plain',f,x-.012,x+.012,-.01,.012,0,Math.min(H(q-x),H(q-x+1))-.05,[.42,.42,.4]);
   for(const[c,wd,ht,sd]of net){const n=LO?70:230;for(let i=0;i<n;i++){const t=zh(i,1,sd),u=zh(i,2,sd),y=.5+u*ht,x=c+(t-.5)*wd*(1-.55*u);if(y>H(q-x)-.4||x<.3||x>l-.3)continue;const r=.18+.24*zh(i,3,sd);bx('plain',f,x-r,x+r,.02,.14+.16*zh(i,4,sd),y-r*.6,y+r*.6,hx([0x3c5a26,0x4d7030,0x33501f,0x62803a,0x7a4a34][i%5]))}}
   if(!LO)for(let x=.6;x<l-1;x+=.9)rod('metal',AT(f,x,.35,.7),AT(f,x,.1,H(q-x)-.2),.012,[.5,.51,.5],3);
   hit(p,q,b0-.1,b1+.1,0,H(q));treeBlock([[p,b0-1],[q,b0-1],[q,b1+1],[p,b1+1]].map(v=>xz(...v)));
   bx('ashlar',F,p,q,b0-1.6,b0-1.2,0,.62,[.45,.41,.38]);hit(p,q,b0-1.65,b0-1.15,0,1);lid([p,q,b0-1.2,b0],.4,'plain',[.12,.09,.06]);for(let a=p+.4,i=0;a<q-.4;a+=LO?1.4:.55,i++)bx('plain',F,a-.33,a+.33,b0-1.05,b0-.25,.35,.75+.35*zh(i,5,746),hx([0x3f6a2c,0x567f36,0x4a7230][i%3]))};
  wing(-85,A0-.1,-15.7,-5.3,a=>9.2,[[1.5,3.7],[5.4,8]],[[12,8,6.5,747],[32,7,7.5,748]]);wing(A2+.1,110,-18.8,-7.8,a=>9-3.9*Math.pow((a-47)/63,1.3),[[1.5,3.6]],[[30,9,5,749],[52,8,4,750]]);
  // machines on the roof of the south wing
  for(let a=-80;a<-46;a+=7)for(const b of[-13.4,-9.6])bx('alu',F,a,a+4.6,b,b+2.6,9.2,11,[.55,.56,.55])}
 // ==== pavement, hedge under the granite walls, lamps, pillars, trees by the kerb
 for(let a=-93;a<112;a+=3)for(let b=-30.4;b<(a<A0||a>A2?-17.4:W0);b+=3){const e=Math.min(b+3,a<A0?-17.4:a>A2?-20.5:W0);if(e<=b||[[0,b],[3,b],[0,e],[3,e]].some(([p,q])=>roadsAt(...xz(a+p,q),.4)))continue;lid([a,a+3,b,e],GY+.02,'pavr',a%12===3?[.5,.49,.46]:zh(a,b,751)<.1?[.4,.39,.38]:[.33,.325,.31],1.6)}
 for(const[p,q]of[[-29.8,35.2]]){bx('ashlar',F,p,q,W0-1.7,W0-1.3,0,.62,[.45,.41,.38]);hit(p,q,W0-1.75,W0,0,1);lid([p,q,W0-1.3,W0],.4,'plain',[.12,.09,.06]);for(let a=p+.4,i=0;a<q-.3;a+=LO?1.2:.5,i++)bx('plain',F,a-.31,a+.31,W0-1.2,W0-.25,.35,.85+.2*zh(i,6,746),hx([0x3f6a2c,0x567f36,0x4a7230][i%3]))}
 // building site across the street (2025–2026): hoarding, steel frame. ESTIMATED: floors and spacing
 {const f=so(0,-37.2),B=[-96,-50];if(free(-34,-38,.4)&&free(26,-38,.4)){for(let a=-38;a<30;a+=2)bx('rib',f,a,a+1.97,-.05,.05,0,2.5,(a+38)%16<2?[.72,.72,.7]:[.45,.17,.07]);bx('alu',f,-38,30,-.08,.08,2.5,2.62,WH);hit(-38,30,-37.4,-37,0,3);const RS=[.46,.13,.07];for(let a=-34;a<27;a+=10)for(let b=B[0];b<=B[1];b+=11.5){if(!free(a,b,.4))continue;bx('plain',F,a-.22,a+.22,b-.22,b+.22,0,(a+b)%3?18:13.6,RS);for(const y of[4.5,9,13.4]){if(a<25)bx('plain',F,a,Math.min(26,a+10),b-.12,b+.12,y-.5,y,RS);if(b<B[1])bx('plain',F,a-.12,a+.12,b,b+11.5,y-.5,y,RS)}}
  for(const y of[4.5,9])lid([-34,16,B[0],B[1]],y+.02,'plain',[.5,.5,.48],3);{const c=[-28,-106];rod('metal',A(...c,0),A(...c,44),.7,[.75,.5,.06],4);rod('metal',A(c[0]-12,c[1],42),A(c[0]+36,c[1]+10,46),.4,[.75,.5,.06],4);rod('metal',A(c[0],c[1],50),A(c[0]+30,c[1]+8.4,45.5),.06,SS,3);rod('metal',A(c[0],c[1],44),A(c[0],c[1],50),.3,[.75,.5,.06],4)}treeBlock([[-38,-108],[30,-108],[30,-37.5],[-38,-37.5]].map(p=>xz(...p)))}}
 pillar(-43.5,-26.8);pillar(33.6,-26.8);for(const a of[-70,-20,10,60,90])if(free(a,-27.6,.3))LAMPS.push([...xz(a,-27.6),Math.atan2(F.n[1],-F.n[0]),.7]);
 for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(-28,s*12.4,PY,I,2);m.help(-2,s*12.45,PY,I);m.fire(-32,s*12.45,PY,I);m.clock(2,s*7.8,PY+2.4,PY+3.1);m.tact(-32,32,s*4.75,s*5.05,PY+.013)}
 treeBlock([[A0-1,W0-2],[A2+10,W0-2],[A2+10,30],[A0-1,30]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-36,-21.6,41,-21.6,PY);n(8,-10,8,15,Y4);n(0,26,28,26,GY)}
 HZP.push(['捷運北屯總站','臺中捷運綠線的終點，也是全線少數在地面的車站。一樓就是月台，兩個月台之間走二樓的穿越層。一號、二號出口在敦富東街，三號出口在機廠那一側。可以從這裡一路搭到高鐵臺中站，全線十八站。',[xz(-10,-14)[0],6,xz(-10,-14)[1]],[-58,14,30],70]);K.done(.35)}
