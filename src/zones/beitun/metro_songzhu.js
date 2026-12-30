// ---------- 捷運松竹站 (104) over 北屯路, between 舊社公園 and the railway ----------
// Known: outlines of the platform box and of both exit buildings (OpenStreetMap, 國土測繪中心); ticket hall on the 3rd floor, platforms on the 4th, exits 1 (park) and 2 (railway side) with stairs, escalators and lift, exit 3 as a passage to the railway station
// (the operator's station page); from street views and visitors' photos of 2021–2025: white panelled parapets that lean outwards, light roof on slanting struts, round columns, the wing of the ticket hall that covers the way in of exit 1, slatted grey ceilings, five-storey exit 2.
// Estimated: heights, where gates, rooms, stairs and lifts are. Exit 3 lies half way up in the building of exit 2 and leads over the footbridge (songzhu_tra.js) to 臺鐵松竹站. Frame F as in metro_kit.js: a along the line towards 北屯總站 (north-east), b towards the railway
if(MRT&&MSTA[12].far)MFAR(MSTA[12]);else if(MRT){const st=MSTA[12],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx}=K,F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:90},S0=STNK(K,F),{LO,WF,A,xz,nav,WH,GY,PY,CY,DY,RT,AL,DK,CC1,SS,PALE,STL,GL,FL,hit,cells,lid,rail,glaze,so,no,at,bk,m,free,slab,slats,room,post,panel,gates,side,tick,booth,legs,roof,pillar}=MHLL(K,F,st);
 MTRP.level(K,F,st);
 // ==== round columns: on both pavements and on the median, cross beams between them
 legs([-31,-11,10,31],[[-13,-13.5,-14,-14.5,-15,-16,-17],[2.2,1.8,2.6,1.4,3],[17,17.5,18,18.5,19.5,20.5]]);
 // ==== ticket hall: open at the sides behind glass railings, white posts
 const C0=-38,C1=38;slab([C0,C1,-15,13]);const W1=[-35,-4,-37.6,-15],H1=[-34.4,-15,-37,-28.4],L1=[-13.4,-10.8,-37.2,-34.6];slab(W1,[H1,L1]);slab([-22.5,-12.5,13,22.6]);
 bx('plain',F,C0,C1,-15,13,CY-.85,CY-.7,[.5,.505,.5]);
 side([-4,-14.9],[C1-.1,-14.9],6);side([C0+.1,-14.9],[-35,-14.9],1);side([C0+.1,12.9],[-22.5,12.9],2);side([-12.5,12.9],[C1-.1,12.9],7);for(const a of[C0+.1,C1-.1])side([a,-14.9],[a,12.9],5);
 side([-34.9,-15],[-34.9,-37.5],4,true);side([-34.9,-37.5],[-4.1,-37.5],6,true);side([-4.1,-37.5],[-4.1,-15],4,true);for(const a of[-22.4,-12.6])side([a,13],[a,22.5],2,true);
 for(const[a0,a1,b,s]of[[C0-.1,C1+.1,13.05,1],[-4,C1+.1,-15.05,-1],[C0-.1,-35,-15.05,-1],[-35.1,-3.9,-37.65,-1]]){panel(a0,a1,[b,CY-.85],[b+s*.5,CY+.25]);panel(a0,a1,[b,DY-.45],[b+s*1.3,PY+(b<-20?.4:1.5)])}
 for(const[a,s,b0,b1]of[[C0-.1,-1,-15,13],[C1+.1,1,-15,13],[-35.1,-1,-37.6,-15],[-3.9,1,-37.6,-15],[-22.6,-1,13,22.6],[-12.4,1,13,22.6]])for(const[y0,y1]of[[CY-.85,CY+.2],[DY-.45,PY+(b0<-20||b1>20?.4:1.1)]])b0===-15?MTRP.gate(bx,'alu',F,Math.min(a,a+s*.25),Math.max(a,a+s*.25),b0,b1,y0,y1,WH,DY):bx('alu',F,Math.min(a,a+s*.25),Math.max(a,a+s*.25),b0,b1,y0,y1,WH);
 // ceilings and roofs over hall, wing and bridge
 for(const q of cells(C0,C1,-15,13,[-1,1].flatMap(s=>MTRP.holes(s))))lid(q,DY-.12,'plainL',[.2,.205,.21],2,-1);slats(C0,C1,-14.8,12.8,DY-.36);for(const r of[W1,[-22.5,-12.5,13,22.6]]){lid(r,DY+.45,'rib',[.5,.52,.52],2);lid(r,DY-.12,'plainL',[.2,.205,.21],2,-1);slats(r[0],r[1],r[2]+.1,r[3]-.1,DY-.36)}
 for(const e of[-1,1]){for(const b of[[-15,-4.75],[4.75,13]])lid([...(e<0?[C0,-33.2]:[33.2,C1]),...b],PY-.02,'plain',CC1,3);for(const s of[-1,1])bx('alu',F,...(e<0?[C0+.3,-33.4]:[33.4,C1-.3]),...(s>0?[6.4,12.6]:[-12.6,-6.4]),PY,PY+2.6,[.55,.56,.55])}
 // ==== light roof on slanting struts, wider than the platforms
 roof();
 // ==== inside the hall
 room(5,33,-14.7,-9.95,CY,DY-.4,[.5,.505,.5]);for(let a=6.4;a<33;a+=1.4)bx('metal',F,a-.006,a+.006,-9.95,-9.93,CY,DY-.4,[.3,.31,.32]);
 {const H=so(0,-9.95);for(const[a,t,c]of[[26,'男','#2566ad'],[28.5,'女','#c23a55'],[31,'無障礙','#2f7a5a']]){bx('plain',H,a-.55,a+.55,0,.03,CY,CY+2.2,DK);sign(H,a-.4,a+.4,CY+2.35,CY+2.8,.03,text(t,{bg:c,sz:.7}),70)}m.fire(6.5,-9.95,CY,'B')}
 for(let a=-29;a<30;a+=11.6){lathe('metal',F,a,1.5,[[.55,CY],[.55,DY]],LO?10:16,AL);hit(a-.5,a+.5,1,2,CY,DY)}
 gates(6,-31.6,-17.4,-35,-4.1,['月台','往北屯總站・高鐵臺中站'],['出口 1','舊社公園']);gates(5,-20.4,15.6,-22.4,-12.6,['出口 2・3','北屯路・臺鐵松竹站'],['月台','往北屯總站・高鐵臺中站']);
 bx('alu',F,-4.5,-4.2,-33.6,-26,CY,DY-.4,AL);tick(bk(-4.5,-30),4,[-5.1,-4.2,-33.6,-26]);
 booth(-7.6,-4.2,-23.4,-20.4);
 m.board(-28,-22,CY,'b');m.clock(-24,-20,CY+2.6,CY+3.3);m.tact(-29.6,-29,-27,8,CY+.013);m.tact(-29,-14,-27.6,-27,CY+.013);m.tact(-18.3,-17.7,2,29,CY+.013);
 // ==== exit 1: under the wing, up from the pavement by the park
 {const E=S0,f=-33,t=-15;E.escal(f,t,-36.6,-35.4,GY,CY);E.escal(f,t,-34.9,-33.7,GY,CY);E.flight(f,t,-33,-28.8,GY,CY,[.38,.38,.37],AL);rail([t,-28.4],[H1[0],-28.4],CY);rail([H1[0],-37],[H1[0],-28.4],CY);E.shaft(...L1,[GY,CY],1,DY-.3);
  for(const[a,b]of[[-34.4,-27],[-34.4,-37.2],[-19,-27],[-5,-27],[-5,-37],[-19,-37.3]])if(free(a,b,.5)){lathe('plain',F,a,b,[[.5,0],[.5,CY-.8]],LO?8:14,WH);hit(a-.5,a+.5,b-.5,b+.5,0,CY-1)}
  room(-14.4,-13.9,-33.6,-28.4,GY,4);room(-24,-14.5,-37,-28.4,GY,2.4,CC1);
  // canopy with the name
  bx('alu',F,-39.5,-30,-37.9,-27.6,4.3,5,AL.map(v=>v*.7));lid([-39.5,-30,-37.9,-27.6],4.3,'plainL',WH,2,-1);for(const b of[-37.5,-28])post(-39,b,GY,4.3,.16);sign(bk(-39.55,-32.7),-3.4,3.4,4.36,4.96,.02,(k,w,h)=>{k.fillStyle='#4f8a2c';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.66}px sans-serif`;k.fillText('捷運松竹站',w*.36,h*.54);k.font=`${h*.36}px sans-serif`;k.fillText('出口 1　Songzhu',w*.76,h*.54)},80);
  m.tact(-34.4,-34,-36.6,-28.8,GY+.02);const x=t+.6;bx('metal',F,x-.15,x+.15,-36.8,-28.6,CY+2.5,CY+3.02,DK);sign(at(x+.16,-32.7),-3.6,3.6,CY+2.52,CY+3,.01,nav('出口 1','舊社公園・北屯路'),60)}
 // ==== exit 2: building of five storeys on the railway side. G: a away from the line, b back along it
 {const G={o:xz(-2.7,22.6),u:F.n,n:F.u.map(v=>-v),L:30},T=STNK(K,G),B=(a,b,y)=>AT(G,a,b,y),LX=27.3,LY=20,f=3.4,t=21.4,HO=[f-1.4,t,.6,9.2],LG=[21.6,24.2,16.8,19.4],TP=CY+13.4,MZ=4.6,HM=[6,19.6,10.8,15.6],OR=[.5,.13,.045];// MZ: floor of exit 3, as high as the hall of the railway station; HM: way up from there
  for(const q of T.cells(0,LX,0,LY,[HO,HM,LG])){T.lid(q,CY,'floorL',FL,2.4);T.lid(q,CY-.7,'plainL',[.5,.505,.5],2,-1)}walkFloor(K.wf(G),0,LX,0,LY,CY,[HO,HM,LG]);T.lid([0,LX,0,LY],DY-.2,'plainL',[.42,.43,.43],2,-1);for(let b=11;b<19;b+=4)for(let a=2;a<26;a+=5)bx('lamp',G,a,a+2.2,b-.07,b+.07,DY-.28,DY-.2,[1,.97,.9]);
  T.escal(f,t,1,2.2,GY,CY);T.escal(f,t,2.7,3.9,GY,CY);T.flight(f,t,4.5,8.7,GY,CY,[.38,.38,.37],AL);T.rail([f-1.4,9.2],[t,9.2],CY);T.rail([f-1.4,.6],[f-1.4,9.2],CY);T.shaft(...LG,[GY,MZ,CY],-1,DY-.3);T.lid([0,LX,0,LY],GY,'floorL',[.32,.315,.3],2.4);
  for(const[a,b]of[[.6,9.8],[.6,19.4],[13,9.8],[13,19.4],[26.7,9.8],[26.7,19.4],[.6,.5]]){bx('plain',G,a-.4,a+.4,b-.4,b+.4,GY,CY-.7,WH);T.hit(a-.4,a+.4,b-.4,b+.4,0,CY-1)}
  bx('plain',G,.2,LX,0,.35,GY,CY,PALE);T.hit(.2,LX,0,.35,0,DY);bx('plain',G,12,LX-.2,.4,9,GY,3,PALE);T.hit(12,LX,.4,9,0,3);bx('plain',G,LX-.3,LX,0,9.6,GY,CY,PALE);T.hit(LX-.3,LX,0,9.6,0,CY);
  // skin: glass band of the hall, white panels above with strips of windows
  const FA=[[{o:xz(-2.7,22.6),u:F.u.map(v=>-v),n:F.n.map(v=>-v)},LY],[{o:xz(-2.7-LY,22.6),u:F.n,n:F.u.map(v=>-v)},LX],[{o:xz(-2.7-LY,22.6+LX),u:F.u,n:F.n},LY],[{o:xz(-2.7,22.6+LX),u:F.n.map(v=>-v),n:F.u},LX]];
  FA.forEach(([f,L],i)=>{bx('alu',f,0,L,-.2,.05,CY-1.2,CY+.15,WH);
   for(const[p,q]of i===0?[[0,9.6],[19.9,LY]]:[[0,L]])if(q-p>.2){put('glz',AT(f,p,0,CY),AT(f,q,0,CY),AT(f,q,0,DY),AT(f,p,0,DY),MKUV,GL,AT(f,p,9,CY));const n=Math.max(1,Math.round((q-p)/2));for(let k=0;k<=n;k++)bx('metal',f,p+(q-p)*k/n-.04,p+(q-p)*k/n+.04,-.07,.07,CY,DY,STL);bx('metal',f,p,q,-.05,.05,CY+1.1,CY+1.18,STL);ocol(K.wf(f),p,q,-.12,.12,CY,DY)}
   const H=[];for(const y of[DY+2,DY+6.1])for(let x=1.4;x+3<L;x+=4.2)H.push([[x,y],[x+3,y],[x+3,y+1.9],[x,y+1.9]]);K.wall('alu',f,0,L,DY-.2,TP,0,H,WH);for(const h of H){K.poly('plain',f,h,-.3,[.07,.085,.1],1);put('glz',AT(f,h[0][0],-.05,h[0][1]),AT(f,h[1][0],-.05,h[1][1]),AT(f,h[2][0],-.05,h[2][1]),AT(f,h[3][0],-.05,h[3][1]),MKUV,GL,AT(f,0,9,9));K.rim('plain',f,h,-.3,0,[.5,.51,.5],-1);if(!LO)bx('metal',f,h[0][0]+1.47,h[0][0]+1.53,-.08,0,h[0][1],h[2][1],STL)}
   if(!LO)for(let y=DY+1.2;y<TP;y+=2.05)bx('plain',f,0,L,-.01,.015,y-.015,y+.015,[.45,.46,.46]);bx('alu',f,-.15,L+.15,-.3,.2,TP,TP+.3,WH)});
  T.lid([0,LX,0,LY],TP-.2,'plain',[.45,.45,.44],3);bx('plain',G,4,12,4,12,TP-.2,TP+2.6,PALE);
  // exit 3: a floor half way up behind glass, stair and escalator to the hall, door to the footbridge
  {const M=[18.4,LX,9.7,LY],dr=[10,13.6];for(const q of T.cells(...M,[LG])){T.lid(q,MZ,'floorL',FL,2.4);T.lid(q,MZ-.4,'plainL',[.5,.505,.5],2,-1)}walkFloor(K.wf(G),...M,MZ,[LG]);bx('plain',G,M[0]-.12,M[0],M[2],M[3],MZ-.4,MZ+.03,CC1);for(const e of[-1,1])bx('plain',G,...M.slice(0,2),e<0?M[2]-.12:LY-.02,e<0?M[2]:LY+.1,MZ-.4,MZ+.03,CC1);
   T.flight(19.6,6,13,15.4,MZ,CY,[.38,.38,.37],AL);T.escal(19.6,6,11.1,12.3,MZ,CY);T.rail([19.65,10.8],[19.65,15.6],CY);for(const b of[10.8,15.6])T.rail([6,b],[19.6,b],CY);T.rail([18.45,15.6],[18.45,LY],MZ);T.rail([18.45,9.75],[18.45,11],MZ);T.rail([18.45,9.75],[LX,9.75],MZ);
   T.glaze(18.4,LX,LY-.05,MZ,CY-1.2,1,2.2,[MZ+1.1]);const f=no(-2.7-LY,22.6+LX);/* its a runs along the far front */
   for(const[p,q]of[[9.75,dr[0]],[dr[1],LY]])if(q-p>.3){put('glz',B(LX,p,MZ),B(LX,q,MZ),B(LX,q,CY-1.2),B(LX,p,CY-1.2),MKUV,GL,B(0,p,MZ));const n=Math.max(1,Math.round((q-p)/2));for(let k=0;k<=n;k++)bx('metal',G,LX-.07,LX+.07,p+(q-p)*k/n-.04,p+(q-p)*k/n+.04,MZ,CY-1.2,STL);bx('metal',G,LX-.05,LX+.05,p,q,MZ+1.06,MZ+1.14,STL);T.hit(LX-.1,LX+.1,p,q,MZ,CY-1.2)}
   bx('metal',G,LX-.08,LX+.08,...dr,MZ+2.5,MZ+3.1,DK);const c=-2.7-(dr[0]+dr[1])/2;sign(so(c,22.6+LX+.08),-1.75,1.75,MZ+2.53,MZ+3.07,.02,nav('捷運松竹站','出口 3'),80);sign(no(c,22.6+LX-.08),-1.75,1.75,MZ+2.53,MZ+3.07,.02,nav('出口 3','臺鐵松竹站'),80);for(const a of[20,24.5])bx('lamp',G,a,a+1.6,11,11.14,MZ+3.4,MZ+3.46,[1,.97,.9]);
   // landing outside, where the bridge comes in at a slant
   const V=22.6+LX;bx('plain',F,-17.5,-11.5,V+.05,V+3.6,MZ-.4,MZ-.012,CC1);lid([-17.5,-11.5,V,V+3.6],MZ+.002,'ashlar',FL,2);walkFloor(WF,-17.5,-11.5,V-.2,V+3.6,MZ);rail([-14.1,V+3.55],[-11.5,V+3.55],MZ);rail([-11.55,V+.1],[-11.55,V+3.55],MZ);rail([-17.45,V+.1],[-17.45,V+1.95],MZ);for(const a of[-17,-12])if(free(a,V+3,.5)){lathe('plain',F,a,V+3,[[.28,0],[.28,MZ-.4]],LO?8:12,WH);hit(a-.3,a+.3,V+2.7,V+3.3,0,MZ)}
   bx('metal',G,5.85,5.95,10.9,15.5,CY+2.45,CY+3,DK);sign({o:[B(5.85,13.2,0)[0],B(5.85,13.2,0)[2]],u:G.n,n:G.u.map(v=>-v)},-2.2,2.2,CY+2.48,CY+2.97,.02,nav('出口 3','臺鐵松竹站'),60);sign({o:[B(19.7,13.2,0)[0],B(19.7,13.2,0)[2]],u:G.n.map(v=>-v),n:G.u},-2.2,2.2,MZ+2.7,MZ+3.2,.02,nav('捷運大廳','往月台'),60)}
  sign({o:xz(-2.7-14.5,22.6),u:F.u.map(v=>-v),n:F.n.map(v=>-v)},-4,4,CY-3,CY-2,.1,nav('出口 2','捷運松竹站 Songzhu'),70);bx('metal',{o:xz(-2.7-14.5,22.6),u:F.u.map(v=>-v),n:F.n.map(v=>-v)},-4.1,4.1,-.1,.08,CY-3.1,CY-1.9,DK);
  T.lid([-3,0,0,LY],GY-.01,'pavr',[.4,.39,.37],1.6)}
 // ==== pavement round the exits, pillar of the station
 const PV=[.37,.36,.34];for(let a=-46;a<2;a+=3)for(let b=-39;b<-15;b+=3)if(![[0,0],[3,0],[0,3],[3,3]].some(([p,q])=>roadsAt(...xz(a+p,b+q),.4)))lid([a,a+3,b,b+3],GY+.02,'pavr',zh(a,b,741)<.12?[.42,.38,.35]:PV,1.6);for(let a=-30;a<4;a+=3)for(let b=16;b<54;b+=3)if(![[0,0],[3,0],[0,3],[3,3]].some(([p,q])=>roadsAt(...xz(a+p,b+q),.4))&&!(a>-24&&a<-3&&b>21&&b<49))lid([a,a+3,b,b+3],GY+.02,'pavr',zh(a,b,742)<.12?[.42,.38,.35]:PV,1.6);
 pillar(-43,-25);pillar(-27,20.5);
 for(const[a,b,r]of[[-42,-30,0],[-1,-24,2],[-27,30,1.6]])if(free(a,b,.4))LAMPS.push([...xz(a,b),r,.62]);
 for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(-24,s*12.4,PY,I,2);m.help(5,s*12.45,PY,I);m.fire(29,s*12.45,PY,I);m.clock(2,s*7.8,PY+2.6,PY+3.3)}
 for(const r of[[C0-3,C1+3,-17,16.5],[-41,-3,-38.5,-14],[-25,-1,14,51]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-34,-6,34,-6,CY);n(-30,-26,-8,-24,CY);n(-17.5,18,-17.5,44,CY);n(-40,-32,-34,-32,GY);n(-17,26,-17,45,GY)}
 HZP.push(['捷運松竹站','臺中捷運綠線跨在北屯路上的車站，三樓是大廳，四樓是月台。一號出口在舊社公園旁邊，二號出口靠臺鐵這一側。可以從這裡搭車沿著文心路到四維國小站和文心崇德站，往東到舊社站和北屯總站。',[xz(-30,-24)[0],CY+1,xz(-30,-24)[1]],[-52,8,34],62]);K.done(.35)}
