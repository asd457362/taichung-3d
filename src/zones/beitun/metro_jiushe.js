// ---------- 捷運舊社站 (103) over 松竹路一段 at 敦富路 ----------
// Known: outlines of the platform box and of the entrance building on the north side (OpenStreetMap, 國土測繪中心), one exit (松竹路一段1250號), ticket hall on the 3rd floor, platforms on the 4th with a lift each (the operator's station page);
// from street views of 2024–2025: grey panels, sloping roof on slanting struts, columns on the median and on the north side, entrance building of five storeys with white bands, open at the street, white screens with a leaf pattern in front of its 2nd floor.
// Estimated: heights, where gates, rooms, stairs and lifts are, the back of the building. Frame F as in metro_kit.js: a along the line towards 北屯總站 (east), b to the south; the entrance building lies at b < -15
if(MRT&&MSTA[13].far)MFAR(MSTA[13]);else if(MRT){const st=MSTA[13],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx}=K,F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:90},S0=STNK(K,F),{LO,WF,A,xz,nav,WH,GY,PY,CY,DY,RT,AL,DK,CC1,PALE,STL,GL,FL,hit,cells,lid,rail,so,no,at,bk,m,free,slab,slats,room,post,panel,gates,side,tick,booth,legs,roof,pillar}=MHLL(K,F,st,{WH:[.47,.5,.53]}),{wall}=MSTT(K,F),W1=[.8,.81,.8],GR=[.35,.37,.38];
 MTRP.level(K,F,st);
 legs([-31,-11,10,31],[[-9.6,-10,-10.5,-11,-11.5,-12,-13],[3,2.6,3.5,4,4.5,5,6],[18.6,19,19.5,20,21,22]]);
 // ==== ticket hall over the road, open towards the entrance building
 const C0=-38,C1=38,E0=-14,E1=38,B0=-71,B1=-15.4,V=-43,f=30,t=12,HO=[t,f+1.4,-41.6,-32.4],LG=[32.6,35.2,-26,-23.4];slab([C0,C1,-15.4,13]);slab([E0,E1,V,-15.4],[HO,LG]);bx('plain',F,C0,C1,-15,13,CY-.85,CY-.7,[.5,.505,.5]);
 side([C0+.1,12.9],[C1-.1,12.9],10,true);side([C0+.1,-14.9],[E0,-14.9],3,true);for(const a of[C0+.1,C1-.1])side([a,-14.9],[a,12.9],5,true);
 panel(C0-.1,C1+.1,[13.05,CY-.85],[13.55,CY+.25]);panel(C0-.1,C1+.1,[13.05,DY-.45],[14.35,PY+1.5]);panel(C0-.1,E0,[-15.05,CY-.85],[-15.55,CY+.25]);panel(C0-.1,C1+.1,[-15.05,DY-.45],[-15.3,PY+1.5]);
 for(const[a,s]of[[C0-.1,-1],[C1+.1,1]])for(const[y0,y1]of[[CY-.85,CY+.2],[DY-.45,PY+1.1]])MTRP.gate(bx,'alu',F,Math.min(a,a+s*.25),Math.max(a,a+s*.25),-15,13,y0,y1,WH,DY);
 for(const q of cells(C0,C1,-15,13,[-1,1].flatMap(s=>MTRP.holes(s))))lid(q,DY-.12,'plainL',[.2,.205,.21],2,-1);slats(C0,C1,-14.8,12.8,DY-.36);lid([E0,E1,V,-15],DY-.02,'plainL',[.2,.205,.21],2,-1);slats(E0,E1,V,-15.1,DY-.36);
 for(const e of[-1,1]){for(const b of[[-15,-4.75],[4.75,13]])lid([...(e<0?[C0,-33.2]:[33.2,C1]),...b],PY-.02,'plain',CC1,3);for(const s of[-1,1])bx('alu',F,...(e<0?[C0+.3,-33.4]:[33.4,C1-.3]),...(s>0?[6.4,12.6]:[-12.6,-6.4]),PY,PY+2.6,[.45,.47,.48])}
 roof();
 // rooms at both ends, toilets, columns
 for(const[a,b]of[[C0+.2,-27.5],[29,C1-.2]])room(a,b,4,12.7,CY,DY-.4,[.5,.505,.5]);{const H=bk(29,0);for(const[b,n,c]of[[6,'男','#2566ad'],[8.4,'女','#c23a55'],[10.8,'無障礙','#2f7a5a']]){bx('plain',H,b-.55,b+.55,0,.03,CY,CY+2.2,DK);sign(H,b-.4,b+.4,CY+2.35,CY+2.8,.03,text(n,{bg:c,sz:.7}),70)}}
 for(let a=-23;a<28;a+=11.6){lathe('metal',F,a,1.5,[[.55,CY],[.55,DY]],LO?10:16,AL);hit(a-.5,a+.5,1,2,CY,DY)}
 // gates between hall and building, machines, desk
 gates(6,2.4,-15.9,E0+.2,E1-.2,['出口 1','松竹路・敦富路'],['月台','往北屯總站・高鐵臺中站']);tick(at(E0+.35,-27),4,[E0,E0+1,-30.6,-23.4]);booth(16,19.4,-22.6,-19.6);
 m.board(4,-22.5,CY,'b');m.clock(6,-21,CY+2.6,CY+3.3);m.tact(4.6,5.2,-31,-18,CY+.013);m.tact(4.6,5.2,-14,1.6,CY+.013);m.tact(5.2,t-.6,-37.6,-37,CY+.013);m.tact(-18.4,20,3.2,3.8,CY+.013);
 for(const a of[-6,2,10,20])if(Math.abs(a-4)>1){bx('plainL',F,a-.35,a+.35,-29.7,-29,CY,DY-.3,W1);hit(a-.4,a+.4,-29.75,-28.95,CY,DY)}
 for(let i=0;i<3;i++)m.cab(['w1','w2'][i%2],-9+i*4.8,V+.12,CY+.95,3,1.45,'B',.1,DK,.05);
 // ==== up from the open ground floor
 S0.escal(f,t,-41.2,-40,GY,CY);S0.escal(f,t,-39.4,-38.2,GY,CY);S0.flight(f,t,-37.4,-33,GY,CY,[.38,.38,.37],AL);rail([t,-32.4],[HO[1],-32.4],CY);rail([HO[1],-41.6],[HO[1],-32.4],CY);S0.shaft(...LG,[GY,CY],-1,DY-.3);
 room(t-1,f-7,-41.6,-32.7,GY,2.5,GR);bx('metal',F,t-.75,t-.45,-41.4,-32.6,CY+2.5,CY+3.02,DK);sign(bk(t-.76,-37),-3.6,3.6,CY+2.52,CY+3,.01,nav('出口 1','松竹路・敦富路'),60);bx('metal',F,f+.9,f+1.2,-41.4,-32.6,GY+3.3,GY+3.85,DK);for(const b of[-41,-33])rod('metal',A(f+1.05,b,GY+3.85),A(f+1.05,b,CY-1),.03,STL,4);sign(at(f+1.21,-37),-2.9,2.9,GY+3.32,GY+3.83,.01,nav('捷運舊社站','↑ 月台　Platform'),70);m.tact(f+.7,f+1.1,-41,-32.8,GY+.02);
 // ground of the open part, columns, closed part behind it
 lid([E0,E1,V,-15.6],GY+.006,'ashlar',[.4,.39,.37],2.4);for(const a of[E0+.6,-4,5,15,25,E1-.6])for(const b of[-16.2,-30]){if(b<-20&&a>10&&a<E1-1)continue;bx('plain',F,a-.45,a+.45,b-.45,b+.45,0,CY-.8,W1);hit(a-.5,a+.5,b-.5,b+.5,0,CY-1)}bx('plain',F,E1-1,E1-.1,V,V+.9,0,CY-.8,W1);hit(E1-1,E1,V,V+.9,0,CY);
 room(E0+.1,t-2,V,-31,GY,CY-.8,PALE);{const w=so(0,-31);for(const a of[-9,-3])bx('glz',w,a-1.6,a+1.6,.02,.06,GY,GY+2.8,GL);bx('plain',w,-12.6,8,0,.05,GY+3.1,GY+3.7,GR)}
 // ==== walls: storeys above the hall all round, whole height round the closed part at the back
 const TP=24.6,L=E1-E0,M=B1-B0,Mv=V-B0,row=(l,y,p=[])=>{const o=[];for(let x=1.2;x+3.4<=l;x+=4.4)if(!p.some(q=>x+3.4>q[0]&&x<q[1]))o.push([x,x+3.4,y,y+1.9]);return o},J=[.62,.63,.62],hi=l=>[16.2,20.4].flatMap(y=>row(l,y));
 const fr=so(E0,B1),ea=at(E1,B1),we=bk(E0,B0),ba=no(E1,B0);wall(fr,L,DY+2.4,TP,hi(L).map(h=>[h[0],h[1],Math.max(h[2],DY+2.8),h[3]]),true,W1,J);
 for(const[w,x0,x1]of[[ea,0,M],[we,0,M]]){wall(w,M,DY,TP,hi(M),true,W1,J)}
 // hall behind glass at both sides, closed part below and behind it
 for(const a of[E0,E1]){S0.hit(a-.12,a+.12,V,B1,CY,DY);put('glz',A(a,V,CY),A(a,B1,CY),A(a,B1,DY),A(a,V,DY),MKUV,GL,A(a*3,V,CY));for(let b=V;b<=B1+.1;b+=2.3)bx('metal',F,a-.06,a+.06,b-.04,b+.04,CY,DY,STL);bx('metal',F,a-.05,a+.05,V,B1,CY+1.05,CY+1.13,STL);bx('alu',F,a-.2,a+.2,V,B1,CY-1,CY+.1,W1)}
 for(const[w,x]of[[{...ea,o:xz(E1,V)},Mv],[we,Mv]])wall(w,x,0,DY,[5,9.2].flatMap(y=>row(x,y)).concat(row(x,12.8).map(h=>[h[0],h[1],12.4,14.2])),true,W1,J);
 wall(ba,L,0,TP,[5,8.4,12.4,16.2,20.4].flatMap(y=>row(L,y)),true,W1,J);wall(so(E0,V),L,GY,CY-1,[],false,PALE,J);bx('alu',F,E0,E1,V-.15,V,CY,DY,PALE);hit(E0,E1,B0,V,0,DY);
 for(const y of[15.3,19.6,TP-.4])for(const[w,l]of[[fr,L],[ea,M],[we,M],[ba,L]])if(y>15.4||w!==fr)bx('alu',w,-.5,l+.5,0,.7,y,y+.45,W1);lid([E0,E1,B0,B1],TP-.3,'rib',[.45,.46,.46],2);bx('plain',F,0,14,-60,-48,TP-.3,TP+2.8,PALE);
 // green railings of the balconies at the front
 for(const y of[15.75,20.05])for(const[w,l]of[[ea,M]]){bx('glz',w,.2,l-.2,.6,.64,y,y+1,GL);bx('metal',w,.2,l-.2,.58,.66,y+1,y+1.06,STL)}
 // white screens with leaves before the 2nd floor
 const leaf=(k,w,h)=>{k.fillStyle='#eceee9';k.fillRect(0,0,w,h);const s=h/2.6;for(let i=0;i*s*.62<w+s;i++)for(let j=0;j<3;j++){k.save();k.translate(i*s*.62,(j+(i%2?.5:0))*s);k.rotate((i+j)%2?.62:-.62);k.fillStyle=(i*3+j)%5===0?'#9fb87a':(i+j)%3?'#8b918f':'#b9beba';k.beginPath();k.ellipse(0,0,s*.17,s*.44,0,0,7);k.fill();k.strokeStyle='#eceee9';k.lineWidth=s*.04;k.beginPath();k.moveTo(0,-s*.42);k.lineTo(0,s*.42);k.stroke();k.restore()}};
 for(const[w,x0,x1]of[[fr,L-24,L-.1],[ea,.1,M-Mv]]){const n=Math.round((x1-x0)/8);for(let i=0;i<n;i++){const p=x0+(x1-x0)*i/n+.08,q=x0+(x1-x0)*(i+1)/n-.08;bx('plain',w,p,q,.1,.24,5.4,CY-1,W1);sign(w,p,q,5.4,CY-1,.25,leaf,22);sign(w,p,q,5.4,CY-1,.09,leaf,14,-1)}}
 // the corner leg cut out like a leaf, name over the way in
 {const p=[[-1.6,0],[-.5,0],[-1,1.6],[-.1,2.6],[-.9,3.6],[0,5],[-1,5.4],[-2,5.4]];K.poly('plain',{...ea,o:xz(E1+.12,B1)},p.map(([x,y])=>[x+2,y]),.05,W1,1);K.poly('plain',{...ea,o:xz(E1+.12,B1)},p.map(([x,y])=>[x+2,y]),.04,W1,-1)}
 bx('alu',fr,L-26,L-14,.1,2.4,4.5,5.3,AL);sign(fr,L-25,L-15,4.55,5.25,2.42,(k,w,h)=>{k.fillStyle='#4f8a2c';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.66}px sans-serif`;k.fillText('捷運舊社站',w*.36,h*.54);k.font=`${h*.36}px sans-serif`;k.fillText('出口 1　Jiushe',w*.76,h*.54)},80);
 sign(so(0,13.6),-4,4,CY-.75,CY+.15,.1,nav('捷運','舊社站 Jiushe'),70);sign(ea,M-12,M-4,TP-3,TP-1.6,.02,text('捷運舊社站',{fg:'#3c4a44',sz:.8}),50);
 // ==== square in front: paving, planted beds, bicycles, pillar
 const PV=[.38,.37,.355];for(let a=-24;a<54;a+=3)for(let b=-46;b<-6;b+=3)if(!(a>E0-1&&a<E1-2&&b<-16&&b>-46)&&![[0,0],[3,0],[0,3],[3,3]].some(([p,q])=>roadsAt(...xz(a+p,b+q),.4)))lid([a,a+3,b,b+3],GY+.02,'pavr',zh(a,b,743)<.14?[.44,.42,.39]:PV,1.6);
 for(const[a0,a1,b0,b1]of[[42,52,-44,-41.4],[42,52,-30,-27.6]]){if(![[a0,b0],[a1,b0],[a0,b1],[a1,b1]].every(p=>free(...p,.3)))continue;bx('ashlar',F,a0,a1,b0,b1,GY,GY+.45,[.45,.44,.42]);hit(a0,a1,b0,b1,0,.9);for(let i=0;i<(LO?14:60);i++){const x=a0+.3+(a1-a0-.6)*zh(i,1,744),z=b0+.3+(b1-b0-.6)*zh(i,2,744),r=.25+.2*zh(i,3,744);bx('plain',F,x-r,x+r,z-r,z+r,GY+.4,GY+.75+.4*zh(i,4,744),hx([0x3f6a2c,0x567f36,0x35582a][i%3]))}}
 pillar(41,-19);for(const[a,b,r]of[[-20,-10,0],[42,-24,1.6],[42,-36,1.6]])if(free(a,b,.4))LAMPS.push([...xz(a,b),r,.62]);
 for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(-24,s*12.4,PY,I,2);m.help(5,s*12.45,PY,I);m.fire(29,s*12.45,PY,I);m.clock(2,s*7.8,PY+2.6,PY+3.3)}
 for(const r of[[C0-3,C1+3,-15.5,16.5],[E0-1,E1+1,B0-1,-15]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-26,1,26,1,CY);n(-8,-24,28,-24,CY);n(20,-24,36,-24,GY)}
 HZP.push(['捷運舊社站','臺中捷運綠線跨在松竹路一段上的車站，三樓是大廳，四樓是月台。只有一個出口，在敦富路口的五層大樓裡，從一樓的開放空間搭電扶梯上去。往東一站就是終點北屯總站。',[xz(44,-20)[0],8,xz(44,-20)[1]],[46,6,-30],62]);K.done(.35)}
