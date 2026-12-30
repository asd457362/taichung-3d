// ---------- 捷運九張犁站 (green line, code 116): the stop after 大慶, among fields west of 環中路 ----------
// Known: outlines of the platform building and of the wing with the way down to the north (Overture, OpenStreetMap); from films of 2022–2026: half-open concourse with barred railings, slatted grey ceiling, a pair of escalators in the middle,
// steel-clad walls with the ticket machines, farmland all round. Estimated: heights (as at 大慶), where rooms and stairs are, piers, what grows in the fields.
// A second way out on the south side has been under construction since 2026 and is left out. frame as in metro_kit.js
if(MRT&&MSTA[0].far)MFAR(MSTA[0]);else if(MRT){const st=MSTA[0],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx,ext,sub}=K,LO=QN==='low',F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:66},WF=K.wf(F),A=(a,b,y)=>AT(F,a,b,y),xz=(a,b)=>{const p=A(a,b,0);return[p[0],p[2]]},{nav}=MTRP,
 CY=15.3,DY=18.9,GY=.13,AL=[.6,.62,.62],DK=[.13,.14,.15],CC1=[.42,.415,.395],SS=[.48,.5,.51],WH=[.8,.81,.8],STL=[.16,.18,.19],GL=[.8,.93,.93],FL=[.34,.345,.345],
 {hit,cells,lid,rail}=STNK(K,F),so=(a,b)=>({o:xz(a,b),u:F.u,n:F.n}),no=(a,b)=>({o:xz(a,b),u:F.u.map(v=>-v),n:F.n.map(v=>-v)}),at=(a,b)=>({o:xz(a,b),u:F.n.map(v=>-v),n:F.u}),
 // wing: G runs north from the concourse (a = metres north of its edge, b = metres east of the west wall)
 G={o:xz(-34,-15),u:F.n.map(v=>-v),n:F.u},W=STNK(K,G),GF=K.wf(G),WL=[8,10.6,12.6,15.2],TOP=13,FOOT=42;
 MTRP.level(K,F,st);
 // ==== portal frames
 const ok=(a,b,r=1.2)=>[[0,0],[r,r],[r,-r],[-r,r],[-r,-r]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),.3));
 for(const a0 of[-31,-11,9,30]){const L=[-1,1].map(s=>{for(let d=0;d<9;d+=.5)for(const e of[0,2,-2])if(ok(a0+e,s*(11+d)))return[a0+e,s*(11+d)];return null});for(const q of L)if(q){bx('plain',F,q[0]-1.1,q[0]+1.1,q[1]-1.1,q[1]+1.1,0,13.4,CC1);hit(q[0]-1.15,q[0]+1.15,q[1]-1.15,q[1]+1.15,0,13)}bx('plain',F,a0-1,a0+1,Math.min(L[0]?L[0][1]-1.1:-15,-15),Math.max(L[1]?L[1][1]+1.1:13,13),13,14.8,CC1)}
 for(const[a,b]of[[-32,-27],[-19,-27]]){bx('plain',F,a-.6,a+.6,b-.6,b+.6,0,14.8,CC1);hit(a-.65,a+.65,b-.65,b+.65,0,14)}
 // ==== concourse, open at the sides behind barred railings
 const slab=(r,H=[])=>{for(const q of cells(...r,H)){lid(q,CY,'floorL',FL,2.4);lid(q,14.7,'plain',[.3,.31,.31],3,-1)}walkFloor(WF,...r,CY,H)},band=(a0,a1,b0,b1,y0,y1)=>bx('alu',F,a0,a1,b0,b1,y0,y1,AL);
 slab([-35,34,-15,13]);slab([-34,-17,-28,-15],[[-34+WL[2],-34+WL[3],-15-WL[1],-15-WL[0]]]);
 for(const[y0,y1]of[[14.5,15.4],[18.7,20.7]]){band(-35.2,34.2,-15.25,-14.95,y0,y1);band(-35.2,34.2,12.95,13.25,y0,y1);for(const[p,q]of[[-35.25,-34.95],[33.95,34.25]])MTRP.gate(bx,'alu',F,p,q,-15,13,y0,y1,AL,18.9)}
 const bars=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(L/(LO?.5:.16)),P=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],V=(t,y)=>A(...P(t),CY+y),e=xz(...p),f=xz(...q);for(let i=0;i<=n;i++)rod('metal',V(i/n,.1),V(i/n,1.25),i%10?.011:.03,SS,i%10?3:4);for(const y of[.1,1.25])rod('metal',V(0,y),V(1,y),.028,SS,4);ocol({cx:e[0],cz:e[1],ax:(f[0]-e[0])/L,az:(f[1]-e[1])/L},0,L,-.08,.08,CY,CY+3)},
  posts=(p,q,n)=>{for(let i=0;i<=n;i++){const a=p[0]+(q[0]-p[0])*i/n,b=p[1]+(q[1]-p[1])*i/n;bx('plain',F,a-.2,a+.2,b-.2,b+.2,CY,DY,WH);hit(a-.25,a+.25,b-.25,b+.25,CY,DY)}};
 for(const[p,q,n]of[[[-17,-14.9],[34,-14.9],8],[[-35,12.9],[34,12.9],11],[[-34.9,-15],[-34.9,12.9],5],[[33.9,-15],[33.9,12.9],5],[[-33.9,-15],[-33.9,-28],2],[[-17.1,-15],[-17.1,-28],2]]){bars(p,q);posts(p,q,n)}
 for(const q of cells(-35,34,-15,13,[-1,1].flatMap(s=>MTRP.holes(s))))lid(q,DY-.12,'plainL',[.2,.205,.21],2,-1);for(let a=-34.8;a<34;a+=LO?1.6:.5)bx('plainL',F,a,a+.16,-14.8,12.8,DY-.34,DY-.24,[.42,.44,.45]);for(const b of[-12,-3,3,10.5])for(let a=-32;a<33;a+=6)bx('lamp',F,a-1.2,a+1.2,b-.07,b+.07,DY-.4,DY-.34,[1,.97,.9]);
 for(let a=-28;a<30;a+=11.2){lathe('metal',F,a,0,[[.55,CY],[.55,DY]],LO?10:16,AL);hit(a-.5,a+.5,-.5,.5,CY,DY)}
 // steel-clad rooms: ticket machines in their niche, toilets
 bx('alu',F,4,30,-14.6,-9.4,CY,DY-.35,[.36,.375,.385]);hit(4,30,-14.7,-9.3,CY,DY);for(let a=5.3;a<30;a+=1.3)bx('metal',F,a-.006,a+.006,-9.41,-9.39,CY,DY-.4,[.2,.21,.22]);
 {const H=so(0,-9.4);for(const[a,t,c]of[[13,'男','#2566ad'],[17,'女','#c23a55'],[21,'無障礙','#2f7a5a']]){bx('plain',H,a-.55,a+.55,0,.03,CY,CY+2.2,DK);sign(H,a-.4,a+.4,CY+2.35,CY+2.8,.03,text(t,{bg:c,sz:.7}),70)}
  bx('lamp',H,5,10,0,.12,CY+2.3,CY+2.75,[.75,1,.92]);sign(H,5.1,9.9,CY+2.33,CY+2.72,.125,text('售票・加值  Tickets',{bg:'#e6f4ee',fg:'#1f6b52',sz:.6}),70);for(let i=0;i<3;i++){const a=6+i*1.6;bx('plain',H,a-.55,a+.55,0,.12,CY+.1,CY+2,DK);sign(H,a-.48,a+.48,CY+.2,CY+1.95,.13,(k,w,h)=>{k.fillStyle='#e8ebe8';k.fillRect(0,0,w,h);k.fillStyle='#6fa03a';k.fillRect(0,0,w,h*.13);k.fillStyle='#1d3f5a';k.fillRect(w*.12,h*.2,w*.76,h*.3);k.fillStyle='#2a2d30';k.fillRect(w*.15,h*.58,w*.3,h*.05);k.fillRect(w*.2,h*.78,w*.6,h*.1);k.fillStyle='#fff';k.font=`bold ${h*.075}px sans-serif`;k.textAlign='center';k.fillText('售票加值機',w/2,h*.09)},80)}}
 // gates between the concourse and the wing
 const gate=x=>{const g=so(x,-16.6);bx('metal',g,-.13,.13,-.8,.8,CY,CY+1,SS);bx('plain',g,-.14,.14,-.8,.8,CY+1,CY+1.1,DK);for(const s of[-1,1])put('plain',AT(g,s*.15,0,CY+.35),AT(g,s*.46,0,CY+.55),AT(g,s*.46,0,CY+.85),AT(g,s*.15,0,CY+.95),MKUV,hx(0xc21f2c),AT(g,0,-5,CY+.5));for(const d of[-.81,.81])bx('lamp',g,-.09,.09,d-.01,d+.01,CY+.45,CY+.65,hx(0x3fd06a));hit(x-.17,x+.17,-17.42,-15.78,CY,CY+1.3)};
 for(let i=0;i<5;i++)gate(-31.6+i*1.05);bx('metal',F,-34,-31.8,-16.65,-16.55,CY,CY+1.1,SS);hit(-34,-31.8,-16.7,-16.5,CY,CY+1.3);bx('metal',F,-27.2,-17,-16.65,-16.55,CY+1,CY+1.1,SS);put('glz',A(-27.2,-16.6,CY+.1),A(-17,-16.6,CY+.1),A(-17,-16.6,CY+1),A(-27.2,-16.6,CY+1),MKUV,GL,A(-22,0,CY));hit(-27.2,-17,-16.7,-16.5,CY,CY+1.3);
 for(const[H,l,r]of[[so(-29.5,-15.3),'月台','往北屯總站・高鐵臺中站'],[no(-29.5,-14.6),'出口 1','建國路']])sign(H,-2.6,2.6,CY+2.45,CY+3,.03,nav(l,r),60);bx('metal',F,-32.2,-26.8,-15.28,-14.62,CY+2.42,CY+3.03,DK);
 // way down to the north: two escalators, stair, lift
 W.escal(FOOT,TOP,1,2.2,GY,CY);W.escal(FOOT,TOP,2.6,3.8,GY,CY);W.flight(FOOT,TOP,5,8,GY,CY,[.38,.38,.37],AL);W.shaft(...WL,[0,CY],-1,18.7);W.rail([TOP,8.1],[TOP,16.9],CY);W.rail([TOP,3.9],[TOP,4.9],CY);W.rail([TOP,.1],[TOP,.9],CY);
 bx('alu',F,-34.3,-16.7,-28.3,-15,18.7,19.1,AL);
 for(let i=0;i<7;i++){const a0=TOP+i*4.2,a1=a0+4.2,h=18.9-i*1.9,B=(a,b,y)=>AT(G,a,b,y);put('rib',B(a0,.1,h),B(a1,.1,h-1.9),B(a1,8.9,h-1.9),B(a0,8.9,h),[0,0,2,3],AL,B(a0,4,-9));put('plainL',B(a0,.1,h-.1),B(a1,.1,h-2),B(a1,8.9,h-2),B(a0,8.9,h-.1),[0,0,2,3],WH.map(v=>v*.7),B(a0,4,60));for(const b of[.2,8.8]){const y=t=>Math.max(3.2,CY+.2-(t-TOP)*.52);put('glz',B(a0,b,y(a0)),B(a1,b,y(a1)),B(a1,b,h-2),B(a0,b,h-.1),MKUV,GL,B(a0,b<4?9:-9,9));rod('metal',B(a0,b,y(a0)),B(a0,b,h),.06,STL,5);rod('metal',B(a0,b,h),B(a1,b,h-1.9),.09,STL,5);rod('metal',B(a0,b,y(a0)),B(a1,b,y(a1)),.07,STL,5)}}
 {const H={o:(p=>[p[0],p[2]])(AT(G,FOOT+.9,4.5,0)),u:F.u.map(v=>-v),n:G.u};sign(H,-3.6,3.6,4.6,5.7,.05,nav('出口 1','捷運九張犁站 Jiuzhangli'),60);bx('metal',H,-3.8,3.8,-.12,.02,4.5,5.8,DK);for(const b of[-3.7,3.7]){rod('metal',AT(H,b,-.05,0),AT(H,b,-.05,5.7),.11,STL,8);ocol(K.wf(H),b-.15,b+.15,-.2,.1,0,4)}}
 // ==== ground: paving, bicycles, fields
 const PV=[.28,.272,.255],pave=(a0,a1,b0,b1)=>{for(let a=a0;a<a1;a+=3)for(let b=b0;b<b1;b+=3)if(![[0,0],[3,0],[0,3],[3,3]].some(([p,q])=>roadsAt(...xz(a+p,b+q),.6)))lid([a,a+3,b,b+3],.137,'pavr',PV,1.6)};
 pave(-38,-14,-66,-12);pave(-38,34,-15,-9);
 {const L=[];for(let a=-190;a<190;a+=34)for(let b=-150;b<-12;b+=22){const c=[[a+.8,b+.6],[a+33,b+.6],[a+33,b+21.2],[a+.8,b+21.2]].map(p=>xz(...p));if(a+34>-39&&a<-13&&b+22>-67||b+22>-15)continue;const M=[];for(let i=0;i<4;i++)for(let k=0;k<6;k++)M.push([c[i][0]+(c[(i+1)%4][0]-c[i][0])*k/6,c[i][1]+(c[(i+1)%4][1]-c[i][1])*k/6]);if(M.some(p=>roadsAt(p[0],p[1],2.2)||inPlan(p[0],p[1]))||inPlan(...xz(a+17,b+11)))continue;L.push([c,zh(a,b,171)])}
  // the open land round the station and north of the railway: grass under everything else; core/materials.js leaves the paved ground out there
  for(let x=-7000;x<-4500;x+=80)for(let z=-3480;z<3480;z+=80){if(x>=-5000&&z>200||MWR&&x<-5480&&z>=-2080&&z<2400/* zones/wuri/ground.js */)continue;const x1=Math.min(x+80,-4500);fillPoly([[x,z],[x1,z],[x1,z+80],[x,z+80]],.012,'grass',C([0xe6e2bc,0xd4d6a4,0xf0eed0,0xc6cb98][zh(Math.floor(x/160),Math.floor(z/160),172)*4|0]))}
  fillPoly([[-5000,200],[-4500,200],[-4500,230],[-5000,309]],.03,'grass',C(0xe6e2bc));
  for(const[c,r]of L){fillPoly(c,.1,r<.72?'grass':'plain',r<.25?C(0xb9c47a):r<.72?C(0xffffff):C(0x6e5a42));treeBlock(c)}
  // rows of vegetables on some of the plots
  if(!LO)for(const[c,r]of L)if(r>.8)for(let i=1;i<12;i++){const t=i/12,p=c[0].map((v,k)=>v+(c[3][k]-v)*t),q=c[1].map((v,k)=>v+(c[2][k]-v)*t),l=Math.hypot(q[0]-p[0],q[1]-p[1]),R={o:p,u:[(q[0]-p[0])/l,(q[1]-p[1])/l]};bx('plain',R,1,l-1,-.32,.32,.1,.38,hx(i%4?0x5f7f3a:0x7c9a4a))}}
 for(const r of[[-36,35,-16,14],[-36,-15,-68,-14]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const a=xz(-32,-4),b=xz(31,-4);NMPATHS.push([a[0],a[1],b[0],b[1],CY])}
 HZP.push(['捷運九張犁站','臺中捷運綠線在大慶站西邊的下一站，四周都是農田，曾經是全線最少人搭的車站。半開放的大廳吹得到風，第一月台往大慶、北屯總站，第二月台往九德、烏日、高鐵臺中站。',[...((p)=>[p[0],14,p[1]])(xz(-20,-8))],[-46,14,-74],46]);K.done(.35)}
