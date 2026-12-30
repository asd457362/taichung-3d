// ---------- 捷運大慶站 (green line, G13, opened April 2021), and the ring sculpture by the exit ----------
// Known: outline of the three parts of the station and of the void between them, stop positions, line over 文心南路 (Overture, OpenStreetMap; the wall map in the station for the curve west of the hospital's car park); the floor plan in the station: concourse on 2F with exit 1 (north),
// exit 2 (south, stair, escalator and lift in its corner) and exit 3 by a corridor of its own to platform 2 of the railway station, platforms on 3F (metro_kit.js); grey panelled walls, mullioned glass.
// Estimated: all heights (the concourse is set level with the railway platform), piers, sizes of rooms, the sculpture's exact place.
// frame: a east along the station, b south; origin in the middle of the tracks
if(MRT&&MSTA[1].far)MFAR(MSTA[1]);else if(MRT){const K=landmarkKit(),{AT,bx,put,rod,lathe,sub,sign,text,hx,ext}=K,LO=QN==='low',F={o:MSTA[1].o,u:WDQ.u,n:[-WDQ.u[1],WDQ.u[0]],L:66},WF=K.wf(F),A=(a,b,y)=>AT(F,a,b,y),xz=(a,b)=>{const p=A(a,b,0);return[p[0],p[2]]},W=[1,1,1],
 CY=15.3,DY=18.9,GY=.13,AL=[.6,.62,.62],DK=[.13,.14,.15],WH=[.8,.81,.8],CC1=[.42,.415,.395],SS=[.48,.5,.51],GRN=hx(0x8fb548),GRD=hx(0x3f7a4a),STL=[.16,.18,.19],GL=[.8,.93,.93],PUR=hx(0x8a5a9c),FL=[.34,.345,.345],
 {hit,both,box,cells,lid,rail,glaze,flight,escal,shaft}=STNK(K,F),
 at=(a,b)=>({o:xz(a,b),u:F.n.map(v=>-v),n:F.u}),bk=(a,b)=>({o:xz(a,b),u:F.n,n:F.u.map(v=>-v)}),so=(a,b)=>({o:xz(a,b),u:F.u,n:F.n}),no=(a,b)=>({o:xz(a,b),u:F.u.map(v=>-v),n:F.n.map(v=>-v)}),
 cross=(b,a0,a1,y0,y1,step=2)=>{// glazed front across the frame, at a = b
  const n=Math.max(1,Math.round((a1-a0)/step));put('glz',A(b,a0,y0),A(b,a1,y0),A(b,a1,y1),A(b,a0,y1),MKUV,GL,A(b-9,a0,y0));for(let i=0;i<=n;i++){const q=a0+(a1-a0)*i/n;bx('metal',F,b-.07,b+.07,q-.04,q+.04,y0,y1,STL)}for(const y of[y0+.06,(y0+y1)/2,y1-.06])bx('metal',F,b-.05,b+.05,a0,a1,y-.05,y+.05,STL);hit(b-.12,b+.12,a0,a1,y0,y1)};
 // ==== platforms' and concourse's holes
 const PH=MTRP.holes;
 // ==== portal frames: legs on the pavements, deep beams across the road
 const ok=(a,b,r=1.3)=>[[0,0],[r,r],[r,-r],[-r,r],[-r,-r]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),.3));
 for(const a0 of[-31,-11,9,30]){const L=[-1,1].map(s=>{for(let d=0;d<9;d+=.5)for(const e of[0,2,-2,4,-4])if(ok(a0+e,s*(12.5+d)))return[a0+e,s*(12.5+d)];return null});for(const q of L)if(q){bx('plain',F,q[0]-1.1,q[0]+1.1,q[1]-1.1,q[1]+1.1,0,13.4,CC1);bx('plain',F,q[0]-1.25,q[0]+1.25,q[1]-1.25,q[1]+1.25,0,.4,DK);hit(q[0]-1.15,q[0]+1.15,q[1]-1.15,q[1]+1.15,0,13)}
  const b0=L[0]?L[0][1]-1.1:-15,b1=L[1]?L[1][1]+1.1:15;bx('plain',F,a0-1,a0+1,Math.min(b0,-15),Math.max(b1,13),13,14.8,CC1)}
 for(const[a,b]of[[-32,-36],[-2,-36],[-32,-21.5],[-33.5,24],[22,21.2],[34,21.2]])if(ok(a,b,.8)){bx('plain',F,a-.6,a+.6,b-.6,b+.6,0,14.8,CC1);hit(a-.65,a+.65,b-.65,b+.65,0,14)}
 // ==== concourse
 const slab=(r,holes=[])=>{for(const q of cells(...r,holes)){lid(q,CY,'floorL',FL,2.4);lid(q,14.7,'plain',[.3,.31,.31],3,-1)}walkFloor(WF,...r,CY,holes)};
 const WN=[-34,9.6,-38,-20],EH=[-20,9.6,-26.9,-21.7],EL=[-20,-17.4,-30.4,-27.8],XL=[-34.6,-32,22.8,25.4];
 slab([-35,34,-15,13]);slab([-34,-22,-20,-15]);slab(WN,[EH,EL]);slab([-35,-30.3,13,25.6],[XL]);slab([20,33,13,17.8]);slab([20,42.3,17.8,24.4]);
 // light grey panels round the edges, storey bands
 const band=(a0,a1,b0,b1,y0=14.5,y1=15.5,c=AL)=>bx('alu',F,Math.min(a0,a1),Math.max(a0,a1),Math.min(b0,b1),Math.max(b0,b1),y0,y1,c);
 for(const[y0,y1]of[[14.5,15.4],[18.7,20.7]]){band(-35.2,34.2,-15.25,-14.95,y0,y1);band(-35.2,34.2,12.95,13.25,y0,y1);for(const[p,q]of[[-35.25,-34.95],[33.95,34.25]])MTRP.gate(bx,'alu',F,p,q,-15,13,y0,y1,AL,18.9)}
 // glass sides of the concourse, purple panes near the exits as in the photos
 glaze(-22,34,-15,CY,18.8,-1);glaze(-30.8,20,13,CY,18.8,1);cross(-35,-15,25.6,CY,18.8);cross(34,-15,13,CY,18.8);glaze(33,34,13,CY,18.8,1,1);
 // ceiling: dark slats and light rows
 for(const q of cells(-35,34,-15,13,[-1,1].flatMap(s=>PH(s))))lid(q,DY-.12,'plainL',[.14,.145,.15],2,-1);for(let a=-34;a<33;a+=LO?3:1.5)bx('plainL',F,a,a+.12,-14.8,12.8,DY-.42,DY-.3,(a>-34&&a<-24)?PUR:[.3,.31,.32]);for(const b of[-13,-2.5,2.5,11.9])for(let a=-32;a<33;a+=6)bx('lamp',F,a-1.4,a+1.4,b-.07,b+.07,DY-.5,DY-.43,[1,.97,.9]);
 // steel-clad columns between the tracks
 for(let a=-28;a<30;a+=11.2){lathe('metal',F,a,0,[[.55,CY],[.55,DY]],LO?10:16,AL);hit(a-.5,a+.5,-.5,.5,CY,DY)}
 // gates towards exits 1 and 2, and towards exit 3
 const gate=(G,x)=>{bx('metal',G,x-.13,x+.13,-.8,.8,CY,CY+1,SS);ext('plain',sub(G,x-.14,0,1),[[-.8,CY+1],[.8,CY+1],[.55,CY+1.12],[-.55,CY+1.12]],-.02,.28,DK);for(const s of[-1,1])put('plain',AT(G,x+s*.15,0,CY+.35),AT(G,x+s*.48,0,CY+.55),AT(G,x+s*.48,0,CY+.85),AT(G,x+s*.15,0,CY+.95),MKUV,hx(0xc21f2c),AT(G,x,-5,CY+.5));bx('lamp',G,x-.09,x+.09,.8,.815,CY+.45,CY+.65,hx(0x3fd06a));ocol(K.wf(G),x-.17,x+.17,-.82,.82,CY,CY+1.3)};
 {const G=at(-21,0);for(let i=0;i<7;i++)gate(G,-3+i*1.05);for(const[b0,b1]of[[-15,-3.3],[3.3,13]]){bx('metal',F,-21.05,-20.95,b0,b1,CY+1.02,CY+1.1,SS);put('glz',A(-21,b0,CY+.1),A(-21,b1,CY+.1),A(-21,b1,CY+1),A(-21,b0,CY+1),MKUV,GL,A(0,0,CY));hit(-21.1,-20.9,b0,b1,CY,CY+1.3)}
  // information counter beside the gates
  lathe('plainL',F,-22.6,-7.4,[[1.7,CY],[1.7,CY+1.05],[1.85,CY+1.05],[1.85,CY+1.12],[0,CY+1.12]],LO?12:24,WH);bx('metal',F,-22.62,-22.58,-9.2,-5.6,CY+1.12,CY+2.3,SS);hit(-24.4,-20.8,-9.2,-5.6,CY,CY+1.4);sign(bk(-24.4,-7.4),-1.1,1.1,CY+2.5,CY+2.95,.02,text('詢問處 Information',{bg:'#4a4d4a',sz:.6}),70);
  const H=so(26.5,13);for(let i=0;i<4;i++)gate(H,-5+i*1.05);bx('metal',F,25.3,33,12.95,13.05,CY,CY+1.1,SS);hit(25.3,33,12.9,13.1,CY,CY+1.3);bx('metal',F,20,21.2,12.95,13.05,CY,CY+1.1,SS);hit(20,21.2,12.9,13.1,CY,CY+1.3)}
 const nav=(l,r)=>(k,w,h)=>{k.fillStyle='#3b3d3a';k.fillRect(0,0,w,h);k.fillStyle='#ffd21f';k.textBaseline='middle';k.textAlign='left';k.font=`bold ${h*.52}px sans-serif`;k.fillText(l,w*.03,h*.53,w*.3);k.fillStyle='#fff';k.font=`bold ${h*.4}px sans-serif`;k.fillText(r,w*.34,h*.53,w*.63)};
 for(const[G,l,r]of[[at(-21.4,0),'出口 1・2','中山醫學大學・大慶街二段'],[bk(-21.5,0),'月台','往北屯總站・高鐵臺中站'],[no(26,13.1),'出口 3','臺鐵大慶站月台'],[so(26,13.2),'捷運','大慶站 Daqing']])sign(G,-3,3,CY+2.5,CY+3.05,.03,nav(l,r),60);
 // ticket machines along the west side
 for(let i=0;i<4;i++){const b=1.2+i*1.5;bx('plain',F,-34.8,-34,b-.55,b+.55,CY,CY+2,DK);sign(at(-34,b),-.5,.5,CY+.15,CY+1.95,.01,(k,w,h)=>{k.fillStyle='#e8ebe8';k.fillRect(0,0,w,h);k.fillStyle='#6fa03a';k.fillRect(0,0,w,h*.13);k.fillStyle='#1d3f5a';k.fillRect(w*.12,h*.2,w*.76,h*.3);k.fillStyle='#2a2d30';k.fillRect(w*.15,h*.58,w*.3,h*.05);k.fillRect(w*.2,h*.78,w*.6,h*.1);k.fillStyle='#fff';k.font=`bold ${h*.075}px sans-serif`;k.textAlign='center';k.fillText('售票加值機',w/2,h*.09)},80);hit(-34.9,-33.9,b-.6,b+.6,CY,CY+2)}
 // link over the void and north wing with exit 1
 glaze(-35,-34,-15,CY,18.8,-1);for(const a of[-34,-22])cross(a,-20,-15,CY,18.8);cross(WN[0],-38,-20,CY,18.8);glaze(WN[0],WN[1],-38,CY,18.8,-1);glaze(-22,WN[1],-20,CY,18.8,1);
 for(const[p,q]of[[-34.2,9.8]]){band(p,q,-38.25,-37.95);band(-22,q,-20.05,-19.75);band(p,p+.3,-38,-15);band(q-.3,q,-38,-20);band(p,q,-38.3,-19.7,18.7,19.3);band(p,-22,-20,-15,18.7,19.3)}
 bx('alu',F,-14,WN[1]-.3,-37.8,-31,CY,18.7,AL);hit(-14,WN[1],-38,-30.9,CY,18.7);{const G=so(-14,-31);for(const[a,t,c]of[[2,'男','#2566ad'],[7,'女','#c23a55'],[12,'無障礙','#2f7a5a']]){bx('plain',G,a-.55,a+.55,0,.03,CY,CY+2.2,DK);sign(G,a-.4,a+.4,CY+2.35,CY+2.85,.03,text(t,{bg:c,sz:.7}),70)}}
 // fittings of the north wing and of the way to exit 2: ceiling slats, light rows, signs, tactile paving, seats, posters (places ESTIMATED)
 {const D=STDT(K,F);for(let a=WN[0]+.6;a<WN[1]-.4;a+=LO?3:1.5)bx('plainL',F,a,a+.12,-37.8,a<-22?-15.2:-20.2,18.5,18.62,a<-26?PUR:[.3,.31,.32]);for(const b of[-35.5,-29.4,-23.2])for(let a=-31;a<8;a+=6)if(b>-31||a<-16)bx('lamp',F,a-1.4,a+1.4,b-.07,b+.07,18.42,18.49,[1,.97,.9]);bx('lamp',F,-29.4,-26.6,-17.6,-17.46,18.42,18.49,[1,.97,.9]);for(const b of[16,21])bx('lamp',F,-33.6,-31.6,b-.07,b+.07,18.4,18.47,[1,.97,.9]);
  for(const[G,w,l,r]of[[so(-28,-15.2),2.6,'出口 1','大慶街二段・中山醫學大學'],[no(-28,-15.3),2.6,'月台','售票・詢問處'],[no(-32.9,12.9),1.9,'出口 2','建國路'],[so(-32.9,13.3),1.9,'月台','售票・詢問處'],[bk(-20.3,-24.3),2.4,'出口 1','往街上']])sign(G,-w,w,CY+2.5,CY+3.02,.03,nav(l,r),60);bx('metal',F,-20.27,-20.23,-26.7,-21.9,CY+2.5,CY+3.02,DK);
  D.tact(-22,-28,-.16,.16,CY+.012);D.tact(-28.16,-27.84,-.16,-24.4,CY+.012);D.tact(-28,-20.8,-24.56,-24.24,CY+.012);D.tact(-32.96,-32.64,.16,18,CY+.012);D.tact(-28,-32.8,-.16,.16,CY+.012);
  for(const[a,n]of[[-6,'p1'],[-1.4,'p2'],[4.6,'p3']])D.cab(n,a,-30.95,CY+.7,1.25,1.8,'B',.07,SS,.04);D.board(-30.5,-31,CY,'B');D.vend(-32,-37.6,CY,'B',2);D.help(-14.6,-30.6,CY,'B');
  for(const a of[-26,-20])for(let i=0;i<4;i++){const x=a+(i-1.5)*.62,b=-36.9,w=xz(x,b);bx('metal',F,x-.27,x+.27,b-.22,b+.22,CY+.42,CY+.46,SS);put('metal',A(x-.27,b-.24,CY+.5),A(x+.27,b-.24,CY+.5),A(x+.27,b-.36,CY+.95),A(x-.27,b-.36,CY+.95),MKUV,SS,A(x,b+5,CY+.6));if(i%3===0)bx('metal',F,x-.04,x+.04,b-.2,b+.2,CY,CY+.42,STL);SITP.push({x:w[0],y:CY,z:w[1],yaw:Math.atan2(-F.n[0],-F.n[1]),sh:.46});if(!i)hit(a-1.25,a+1.25,b-.4,b+.3,CY,CY+.8)}
  const p=xz(-28,-17),q=xz(-22,-29);NMPATHS.push([p[0],p[1],q[0],q[1],CY])}
 // stairs, escalators and lifts to the streets
 escal(9.2,-20,-26.6,-25.4,GY,CY);flight(9.2,-20,-24.6,-22,GY,CY,[.38,.38,.37],AL);shaft(...EL,[0,CY],-1,18.7);
 rail([EH[0]+.05,-26.9],[EH[1],-26.9],CY);rail([EH[0],-21.75],[EH[1],-21.75],CY);
 escal(-1,-30.4,17.6,18.8,GY,CY);flight(-1,-30.4,19.7,22.3,GY,CY,[.38,.38,.37],AL);shaft(...XL,[0,CY],1,18.7);
 cross(-35,13.4,25.6,CY,18.8);
 for(const b of[13.4,25.6]){if(b>20)glaze(-35,-30.8,b,CY,18.8,1);/* open towards the concourse */const s=b<20?-1:1,B=b<20?16.7:23.2;for(let i=0;i<7;i++){const a0=-30.8+i*4.3,a1=a0+4.3,y=t=>Math.max(3.4,CY+.2-(t+30.4)*.52);put('glz',A(a0,B,y(a0)),A(a1,B,y(a1)),A(a1,B,18.8-i*1.9-1.9),A(a0,B,18.8-i*1.9),MKUV,b<20?[.9,.72,.98]:GL,A(a0,B-s*9,9));rod('metal',A(a0,B,y(a0)),A(a0,B,18.8-i*1.9),.06,STL,5);rod('metal',A(a0,B,18.8-i*1.9),A(a1,B,16.9-i*1.9),.09,STL,5);rod('metal',A(a0,B,y(a0)),A(a1,B,y(a1)),.07,STL,5)}}
 for(let i=0;i<7;i++){const a0=-30.8+i*4.3;put('rib',A(a0,16.4,18.95-i*1.9),A(a0+4.3,16.4,17.05-i*1.9),A(a0+4.3,23.5,17.05-i*1.9),A(a0,23.5,18.95-i*1.9),[0,0,2,3],AL,A(a0,20,-9));put('plainL',A(a0,16.4,18.85-i*1.9),A(a0+4.3,16.4,16.95-i*1.9),A(a0+4.3,23.5,16.95-i*1.9),A(a0,23.5,18.85-i*1.9),[0,0,2,3],WH.map(v=>v*.7),A(a0,20,60))}
 bx('alu',F,-35.2,-30.6,12.9,25.8,18.7,19.1,AL);
 // name of the exits over the foot of the stairs
 sign(at(-.6,20),-3.4,3.4,4.6,5.7,.05,nav('出口 2','捷運大慶站 Daqing'),60);bx('metal',F,-.75,-.6,16.5,23.5,4.5,5.8,DK);for(const b of[16.7,23.3]){rod('metal',A(-.68,b,0),A(-.68,b,5.7),.11,STL,8);hit(-.85,-.5,b-.15,b+.15,0,4)}
 sign(at(9.9,-24.2),-3.2,3.2,4.6,5.7,.05,nav('出口 1','捷運大慶站 Daqing'),60);bx('metal',F,9.75,9.9,-27.5,-20.9,4.5,5.8,DK);for(const b of[-27.3,-21.1]){rod('metal',A(9.82,b,0),A(9.82,b,14.6),.11,STL,8);hit(9.65,10,b-.15,b+.15,0,4)}
 // corridor to platform 2 of the railway station
 glaze(20,38.1,24.4,CY,18.6,1,2.1);bx('metal',F,38.1,42.2,24.35,24.45,18.1,18.6,STL);hit(37.95,38.15,24.3,25,CY,18);glaze(33,42.2,17.8,CY,18.6,-1,2.1);cross(20,13,24.4,CY,18.6);cross(33,13,17.8,CY,18.6);bx('rib',F,19.7,42.5,17.5,24.7,18.6,18.85,AL);bx('plainL',F,20,42.3,17.8,24.4,18.52,18.6,WH.map(v=>v*.7));bx('rib',F,19.7,33.3,13.2,17.5,18.6,18.85,AL);band(19.8,42.4,24.4,24.6);band(33,42.4,17.6,17.8);for(let a=22;a<42;a+=5)bx('lamp',F,a-1,a+1,21,21.12,18.44,18.51,[1,.97,.9]);bx('plain',F,19.9,42.3,20,22,13.2,14.7,CC1);
 bx('plain',F,37.6,42.3,24.3,25,14.7,CY-.02,CC1);lid([38.1,42.3,24.3,24.95],CY,'floorL',FL);walkFloor(WF,38.1,42.3,24.2,25,CY);
 hit(42.2,42.45,17.8,24.4,CY,18);put('glz',A(42.2,17.8,CY),A(42.2,24.4,CY),A(42.2,24.4,18.6),A(42.2,17.8,18.6),MKUV,GL,A(0,20,CY));
 // ==== platforms, and the viaduct
 MTRP.level(K,F,MSTA[1]);
 {const a=xz(-33,-11),b=xz(-24,10);NMPATHS.push([a[0],a[1],b[0],b[1],CY]);const c=xz(22,20),d=xz(41,22);NMPATHS.push([c[0],c[1],d[0],d[1],CY])}
 // ==== ground: paving under the station, bicycle racks, ring sculpture on its lawn
 {const PV=[.28,.272,.255];for(let a=-35;a<35;a+=4)for(const[b0,b1]of[[13,30],[-40,-13.5]])for(let b=b0;b<b1-1;b+=4){const e=Math.min(b1,b+4);if([[0,0],[4,0],[0,e-b],[4,e-b],[2,(e-b)/2]].some(([p,q])=>{const w=xz(a+p,b+q);return roadsAt(w[0],w[1],2)}))continue;lid([a,a+4,b,e],.137,'pavr',PV,1.6)}
  const a=9,b=19.6;if([[-4,-3],[4,-3],[-4,3],[4,3]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),1))){const R=Array.from({length:20},(_,i)=>xz(a+Math.cos(i*.3142)*4.4,b+Math.sin(i*.3142)*3));fillPoly(R,.16,'grass');treeBlock(R);const ring=(c,z,y,r,t,col)=>{const n=LO?16:30;for(let i=0;i<n;i++){const u=i/n*6.2832,v=u+6.2832/n;rod('metal',A(c+Math.cos(u)*r,b+z,y+Math.sin(u)*r),A(c+Math.cos(v)*r,b+z,y+Math.sin(v)*r),t,col,6)}};
   ring(a-1,0,1.75,1.55,.13,hx(0x8a4a2c));ring(a-1,.25,1.75,1.25,.05,SS);for(let i=0;i<12;i++){const t=i*.5236;rod('metal',A(a-1+Math.cos(t)*1.5,b,1.75+Math.sin(t)*1.5),A(a-1+Math.cos(t+.35)*1.25,b+.25,1.75+Math.sin(t+.35)*1.25),.035,SS,4)}
   for(const[k,c]of[[0,hx(0xb8552f)],[.28,hx(0x3f6f9a)],[.56,SS]]){let p=null;for(let i=0;i<=12;i++){const t=i/12,q=A(a+.6+k+Math.sin(t*2.4)*1.25,b-.1,.2+t*(6.2-k*1.4));if(p)rod('metal',p,q,.11*(1-t*.55),c,5);p=q}}
   bx('plain',F,a-2.2,a+2.4,b-.5,b+.6,.12,.32,CC1);hit(a-2.6,a+2.2,b-.4,b+.5,0,3)}
  for(let a=-20;a<-2;a+=.8){const b=28;if(roadsAt(...xz(a,b),1.4))continue;const p=(z,y)=>A(a,b+z,y+.14);rod('metal',p(-.8,0),p(-.8,.55),.02,SS,4);if(zh(a*4|0,3,158)<.3||LO)continue;const c=hx([0x23262a,0x8a2f2a,0x2f4f7a,0xb8bcbe][zh(a*4|0,4,159)*4|0]);for(const z of[-.52,.52])for(let q=0;q<10;q++){const t=q*.628,e=t+.628;rod('metal',p(z+Math.cos(t)*.33,.34+Math.sin(t)*.33),p(z+Math.cos(e)*.33,.34+Math.sin(e)*.33),.018,[.03,.03,.03],3)}for(const[u,v]of[[[-.52,.34],[-.1,.32]],[[-.1,.32],[.36,.72]],[[-.24,.8],[.38,.8]],[[.52,.34],[.36,.98]],[[-.52,.34],[-.22,.72]]])rod('metal',p(...u),p(...v),.02,c,4)}}
 for(const r of[[-36,35,-16,14],[-35,11,-39,-20],[-36,0,13,27],[19,43,13,26]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 HZP.push(['捷運大慶站','臺中捷運綠線的高架車站，2021 年通車。大廳在建國路上方，三號出口有專用天橋，直接走到臺鐵大慶站的第二月台；再上一層是兩座側式月台，可以從第二月台搭車去九張犁站，車程大約一分鐘。',[F.o[0],18,F.o[1]],[52,18,60],42]);
 K.done(.35)}
