// ---------- 捷運烏日站 (118) between 建國路 and the railway, exits at 建國路 (2) and at 平等路 (1) ----------
// Known: outlines of the platform box, of both exit buildings and of the two footbridges (OpenStreetMap, 國土測繪中心); platforms on the 2nd floor, ticket hall with toilets on the 3rd above them (the operator's station page);
// from street views of 2023–2025: exit 2 is a cube of silver-grey perforated metal, five storeys high with a jagged upper edge, a wide band of glass, an orange-red patch and a hedge; exit 1 has white panels, a long sloping stair hall on Y-shaped legs and a tall glass lift tower; ends of the station in ribbed silver metal; truss bridge over the railway.
// Estimated: heights, gates, rooms, stairs, lifts, the backs. Frame F as in metro_kit.js: a along the line towards 北屯總站, b to the south-east; 建國路 lies at b < -14, the railway at b 20 to 34
if(MRT&&MSTA[16].far)MFAR(MSTA[16]);else if(MRT){const st=MSTA[16],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx,ext}=K,F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:110},Y4=20.4+st.d+5.6,F2={o:F.o,u:F.n,n:F.u.map(v=>-v),L:90},T=MSTT(K,F),{cross,floor,flight}=T,{LO,WF,A,xz,nav,WH,GY,PY,CY,AL,DK,CC1,SS,STL,GL,hit,lid,rail,glaze,so,no,at,bk,m,free,slats,room,pillar}=MHLL(K,F,st,{CY:Y4}),{gates,booth,tick}=MHLL(K,F2,st,{CY:Y4}),W=WKIT(K,F,st),SV=[.62,.64,.65],RB=[.5,.52,.53],GRN=hx(0x79b52c),PLT=[0x3c5a26,0x4d7030,0x33501f,0x62803a];
 MTRP.level(K,F,st);
 // ==== portal piers: a round leg on each side, beams, soffit
 for(const a0 of[-31,-16,-1,14,29]){const L=[-1,1].map(s=>{for(const e of[0,1.5,-1.5,3,-3])for(const b of[8,9,7,10,11,6,12,5,4])if(free(a0+e,s*b,1,.2))return[a0+e,s*b];return null}).filter(Boolean);if(!L.length)continue;for(const[a,b]of L){lathe('plain',F,a,b,[[1.2,0],[1.2,.35],[1,.4],[1,PY-3.8]],LO?10:18,WH.map(v=>v*.82));hit(a-1,a+1,b-1,b+1,0,PY-3)}bx('plain',F,a0-1.1,a0+1.1,-12.8,12.8,PY-3.9,PY-2.4,CC1)}
 bx('plain',F,-36.8,36.8,-13,13,PY-2.4,PY-1.6,[.3,.3,.295]);
 for(const s of[-1,1]){const q=(p,r)=>s>0?[p,r]:[-r,-p];for(let k=0;k<(LO?1:9);k++){const y=PY-2.45+k*.29;bx('alu',F,-36.8,36.8,...q(12.9,k%2?13.3:13.22),y,LO?PY+.2:y+.29,k%2?SV:SV.map(v=>v*.82))}
  for(let i=0;i<=11;i++){const a=-36+i*72/11;bx('alu',F,a-.2,a+.2,...q(12.7,13.35),PY,Y4+4.9,WH)}
  // band between the floors, windows of the hall above it
  for(const[c,d,t]of[[-36.8,24,.9],[24,33.5,-.95],[33.5,36.8,.9]]){bx('alu',F,c,d,...q(13,13.5),PY+3.2,Y4+t,SV);if(!LO)for(let k=0;k<(t>0?12:5);k++)bx('alu',F,c,d,...q(13.5,13.56),PY+3.3+k*.27,PY+3.42+k*.27,SV.map(v=>v*.8))}}
 // ribbed metal boxes round both ends, open for the tracks; roof with a raised strip of glass
 const TOP=Y4+5;for(const e of[-1,1]){const x0=e*36.2,x1=e*39.4,p=[Math.min(x0,x1),Math.max(x0,x1)],f=e>0?at(x1,0):bk(x1,0);bx('alu',F,...p,-14,-5,PY-2.6,TOP+.5,SV);bx('alu',F,...p,5,14,PY-2.6,TOP+.5,SV);bx('alu',F,...p,-5,5,PY+5.6,TOP+.5,SV);bx('plain',F,...p,-5,5,PY-1.75,PY-1.55,CC1);if(!LO)for(let y=PY-2.5;y<TOP+.4;y+=.34){for(const[b0,b1]of y<PY+5.6?[[-14,-5],[5,14]]:[[-14,14]])bx('alu',f,b0,b1,0,.07,y,y+.17,RB);for(const s of[-1,1])bx('alu',F,...p,...(s>0?[14,14.07]:[-14.07,-14]),y,y+.17,RB)}
  hit(...p,-14,-4.9,PY,PY+3);hit(...p,4.9,14,PY,PY+3);sign(f,6.2,13,PY+7.2,PY+8.2,.09,nav('捷運','烏日站 Wuri'),60)}
 for(const[p,q]of[[-13.6,-2.2],[2.2,13.6]]){lid([-36.3,36.3,p,q],TOP,'rib',[.5,.52,.52],2);lid([-36.3,36.3,p,q],TOP-.35,'plainL',[.5,.51,.51],2,-1)}lid([-36.3,36.3,-2.2,2.2],TOP+.5,'glz',GL,2);for(const s of[-1,1]){bx('alu',F,-36.3,36.3,...(s>0?[13,13.6]:[-13.6,-13]),TOP-.5,TOP+.5,WH);bx('alu',F,-36.3,36.3,...(s>0?[2.1,2.3]:[-2.3,-2.1]),TOP-.4,TOP+.5,WH)}
 // ==== ticket hall over the platforms: stairs come up at a = -2 on both sides; gates at a = 17, bridges at a 24 to 33.5
 const T0=-22,T1=36,G=[24,33.5],HS=[-1,1].map(s=>[-2,10.5,...(s>0?[6.5,11.7]:[-11.7,-6.5])]),LF=[-1,1].map(s=>[-6.6,-4,...(s>0?[9,11.6]:[-11.6,-9])]);floor([T0,T1,-13,13],Y4,[...HS,...LF],.7);slats(T0,T1,-12.9,12.9,TOP-1.1);
 for(const h of HS){const s=Math.sign(h[2]);rail([-2,s*6.5],[10.5,s*6.5],Y4);rail([-2,s*11.7],[10.5,s*11.7],Y4);rail([10.5,s*6.5],[10.5,s*11.7],Y4)}
 for(const s of[-1,1])for(const[p,q]of[[T0,G[0]],[G[1],T1]])glaze(p,q,s*12.95,Y4,TOP-1,s,3.3,[Y4+1.1,Y4+2.6]);cross(T1,-12.9,12.9,Y4,TOP-1,3.2);
 room(-35.9,T0,-12.9,-5.5,Y4-1,TOP-.6,[.6,.61,.61]);room(-35.9,T0,5.5,12.9,Y4-1,TOP-.6,[.6,.61,.61]);bx('plain',F,T0-.2,T0,-5.6,5.6,Y4-.7,TOP-.6,[.66,.67,.66]);hit(T0-.3,T0,-5.6,5.6,Y4,Y4+3);
 {const H=at(T0,0);for(const[b,n,c]of[[-3.6,'男','#2566ad'],[-1.2,'女','#c23a55'],[1.2,'無障礙','#2f7a5a'],[3.6,'哺集乳室','#b8763a']]){bx('plain',H,b-.55,b+.55,0,.03,Y4,Y4+2.2,DK);sign(H,b-.5,b+.5,Y4+2.35,Y4+2.8,.03,text(n,{bg:c,sz:.7}),70)}}
 // hall ceilings carried by columns between the stairs
 for(const a of[-14,4,20.8])for(const b of[-4.4,4.4]){rod('plain',A(a,b,Y4),A(a,b,TOP-1),.26,WH,LO?6:12);hit(a-.3,a+.3,b-.3,b+.3,Y4,Y4+3)}
 gates(7,-3.2,-17,-12.8,12.8,['出口 1・2','1 平等路　2 建國路'],['月台','1 往北屯總站・2 往高鐵臺中站']);booth(8.6,12,-18.6,-15.4);tick(bk(T1-.4,0),4,[-1.6,1.6,-36,-35.2].map((v,i)=>i<2?v*2:v));
 {const N=nav('月台 1','往 北屯總站 Beitun Main'),M=nav('月台 2','往 高鐵臺中站 HSR Taichung');for(const[b,d]of[[9.1,N],[-9.1,M]]){bx('metal',F,-2.9,-2.6,b-1.9,b+1.9,Y4+2.5,Y4+3.05,DK);sign(bk(-2.91,b),-1.85,1.85,Y4+2.52,Y4+3.02,.01,d,60);for(const e of[-1.6,1.6])rod('metal',A(-2.75,b+e,Y4+3.05),A(-2.75,b+e,TOP-1),.025,STL,4);sign(at(12.4,b),-1.85,1.85,Y4+2.52,Y4+3.02,.01,d,60);bx('metal',F,12.1,12.39,b-1.9,b+1.9,Y4+2.5,Y4+3.05,DK)}}
 m.board(21.2,-6.8,Y4,'a');m.clock(-10,0,Y4+2.6,Y4+3.3);m.tact(-3.6,28.6,-.3,.3,Y4+.013);m.tact(28.3,28.9,-12.9,12.9,Y4+.013);m.tact(-3.6,-3,-10,10,Y4+.013);for(const b of[-9,9]){bx('plain',F,-20,-19.5,b-1.2,b+1.2,Y4+.4,Y4+.47,hx(0x9a7448));for(const e of[-1,1])bx('metal',F,-19.95,-19.55,b+e-.04,b+e+.04,Y4,Y4+.4,SS);hit(-20.1,-19.4,b-1.2,b+1.2,Y4,Y4+.7)}
 for(const s of[-1,1])for(const[p,q]of[[-17,-10],[14,20]]){const f=s>0?no((p+q)/2,12.7):so((p+q)/2,-12.7);for(let i=0;i<2;i++)m.cab(['w1','w2'][i],p+1.6+i*3.6,s*12.7,Y4+1,3,1.45,s>0?'B':'b',.1,DK,.05)}
 // ==== exit 2: silver cube over 建國路. Its stairs run across the line, so it has a frame of its own: a from the station outwards, b along the line
 const FN={o:xz(0,0),u:F.n.map(v=>-v),n:F.u,L:90},FS={o:xz(0,0),u:F.n,n:F.u.map(v=>-v),L:90};/* FN: a = -b, b = a. FS: a = b, b = -a */
 {const KN=WKIT(K,FN,st),E=[20.2,51,15.9,38.9],tp=Y4+5.4;W.bridge(...G,-20.2,-12.9,Y4,{H:4});
  KN.exit({r:E,Y:Y4,TP:tp,foot:47,top:27.4,sb:16.4,lift:[30,32.6,35.4,38,-1],ys:[GY,Y4],LT:Y4+3.6,c:SV,j:RB,jx:.6,nr:'2',to:'建國路・光日路',g:{a1:[[17,24],[27,37]],b1:[[36,49]]},u:{a0:[G]},
   win:(k,L)=>k==='a1'||k==='b1'?[[1.6,L-1.6,Y4-7,Y4-3.4]]:k==='b0'?[[4,L-4,6,8.4],[4,L-4,Y4+1,Y4+3.2]]:[]});
  // perforated sheets before the walls: rows of small dark holes; jagged upper edge
  const sheet=(k,w,h)=>{k.fillStyle='#b4bbbe';k.fillRect(0,0,w,h);const s=h/22;for(let y=0;y<22;y++)for(let x=0;x*s<w;x++){const t=Math.sin(x*.21+y*.35)*Math.cos(y*.24-x*.13);k.fillStyle=t>.1?'#707a7f':'#929b9f';const r=s*(t>.1?.31:.2);k.beginPath();k.arc((x+.5)*s,(y+.5)*s,r,0,7);k.fill()}};
  const f4=[[KN.T.at(E[1],E[3]),E[3]-E[2],1],[KN.T.so(E[0],E[3]),E[1]-E[0],1],[KN.T.no(E[1],E[2]),E[1]-E[0],0]];for(const[f,L,big]of f4){const n=Math.round(L/3.9),w=L/n;for(let i=0;i<n;i++){const h=tp+.6+1.9*zh(i,L|0,771),x0=i*w+.05,x1=(i+1)*w-.05;for(const[y0,y1]of big?[[4.6,Y4-7.3],[Y4-3.1,h]]:[[Y4+3.5,h]]){bx('alu',f,x0,x1,.22,.32,y0,y1,SV);sign(f,x0,x1,y0,y1,.33,sheet,LO?10:20)}for(const y of[5,Y4-2.6,Y4+2])bx('metal',f,(x0+x1)/2-.05,(x0+x1)/2+.05,0,.22,y,y+.1,SS)}
   if(big){bx('alu',f,0,L,.02,.36,4.1,4.6,WH);bx('alu',f,0,L,.02,.36,Y4-7.3,Y4-7,WH);bx('alu',f,0,L,.02,.36,Y4-3.4,Y4-3.1,WH)}}
  const g=f4[0][0],L=f4[0][1];bx('plain',g,.1,5.4,.34,.42,Y4-3,Y4+3.4,hx(0xe8622a));sign(g,.4,5.1,Y4-1,Y4+1.2,.44,text('捷運烏日站',{fg:'#fff',sz:.7}),50);KN.name(g,8,9,4.3,'2',2.6);
  for(const[a,b]of[[50.6,25.5],[50.6,38.4],[35,38.4]]){const v=KN.T;v.bx('plain',FN,a-.5,a+.3,b-.5,b+.3,0,4.4,WH);v.hit(a-.5,a+.3,b-.5,b+.3,0,4)}
  KN.pave([18,60,6,50],undefined,q=>q[1]<=E[0]||q[0]>=E[1]||q[3]<=E[2]||q[2]>=E[3]);pillar(12,-53.5);
  // hedge along the pavement
  const hb=(a0,a1,b0,b1,sd)=>{if(![[a0,b0],[a1,b0],[a0,b1],[a1,b1]].every(p=>free(...p,.2)))return;bx('ashlar',F,a0,a1,b0,b1,GY,GY+.4,[.45,.44,.42]);hit(a0,a1,b0,b1,0,1);for(let i=0;i<(LO?20:90);i++){const x=a0+.25+(a1-a0-.5)*zh(i,1,sd),z=b0+.25+(b1-b0-.5)*zh(i,2,sd),r=.22+.2*zh(i,3,sd);bx('plain',F,x-r,x+r,z-r,z+r,GY+.3,GY+.75+.4*zh(i,4,sd),hx(PLT[i%4]))}};hb(12.4,14,-48,-24,772);hb(41,42.4,-34,-22,773);hb(15,32,87.6,88.8,774);hb(-34,-6,-16.2,-15,775)}
 // ==== footbridge over the railway to exit 1 at 平等路
 W.bridge(...G,12.9,69.4,Y4,{truss:true,H:3.8});for(const b of[17,46,66]){for(const a of G)if(free(a,b,.6,.1)){rod('plain',A(a,b,0),A(a,b,Y4-1.4),.5,WH,LO?6:12);hit(a-.5,a+.5,b-.5,b+.5,0,4)}bx('plain',F,G[0]-.7,G[1]+.7,b-.6,b+.6,Y4-2.4,Y4-1.1,CC1)}
 {const E=[.5,41.8,69.4,79.4],tp=Y4+4.8;W.exit({r:E,Y:Y4,TP:tp,foot:5.4,top:23.4,sb:71.4,lift:[37,39.6,75.6,78.2,-1],ys:[GY,Y4],LT:Y4+3.6,c:WH,nr:'1',to:'平等路',slope:true,louv:[.7,.72,.72],g:{a0:[[71.6,78.8]],b1:[[28,41]]},u:{b0:[G]},
   win:(k,L)=>k==='b0'||k==='b1'?[...Array.from({length:7},(_,i)=>{const x=1.6+i*3.2,y=2+Math.max(0,i-1)*2.3;return[k==='b1'?x:L-x-2.6,k==='b1'?x+2.6:L-x,y,y+1.9]}),...[0,1,2].map(i=>{const x=24.4+i*5.6;return[k==='b1'?x:L-x-4.8,k==='b1'?x+4.8:L-x,Y4+1,Y4+3]}),...[5,9.4].map(y=>[k==='b1'?24.4:L-40.4,k==='b1'?40.4:L-24.4,y,y+1.7])]:k==='a1'?[[1.4,L-1.4,Y4+1,Y4+3],[1.4,L-1.4,5,6.7],[1.4,L-1.4,9.4,11.1]]:[]});
  // Y-shaped legs before the sloping wall, lift tower of glass
  for(const x of[9,17]){const y=2.6+(x-5)*.8;rod('plain',A(x,80.4,0),A(x,80.4,y*.5),.3,WH,8);for(const e of[-1.6,1.6])rod('plain',A(x,80.4,y*.5),A(x+e,79.6,y+1.4),.2,WH,6);hit(x-.35,x+.35,80.1,80.7,0,3)}
  const f=[36.2,41.4,74.6,79.2],T9=Y4+10;for(const a of[f[0],f[1]])for(const b of[f[2],f[3]])bx('alu',F,a-.22,a+.22,b-.22,b+.22,tp,T9,WH);for(let h=tp+1.6;h<T9;h+=1.6)for(const[p,q,r,s]of[[f[0],f[1],f[2],f[2]],[f[0],f[1],f[3],f[3]],[f[0],f[0],f[2],f[3]],[f[1],f[1],f[2],f[3]]])rod('metal',A(p,r,h),A(q,s,h),.05,SS,4);
  for(const[p,q,c]of[[[f[0],f[2]],[f[1],f[2]],[0,-50]],[[f[0],f[3]],[f[1],f[3]],[0,50]],[[f[0],f[2]],[f[0],f[3]],[-50,0]],[[f[1],f[2]],[f[1],f[3]],[50,0]]])put('glz',A(...p,tp),A(...q,tp),A(...q,T9),A(...p,T9),MKUV,GL,A(p[0]-c[0],p[1]-c[1],tp));bx('alu',F,f[0]-.5,f[1]+.5,f[2]-.5,f[3]+.5,T9,T9+.35,WH);
  W.name(so(E[0],E[3]),34,8.6,4.2,'1',2);W.name(bk(E[0],E[2]),5.8,7,3.8,'1',2);sign(so(E[0],E[3]),24.6,34.6,Y4+3.3,Y4+4.5,.04,text('捷運烏日站',{fg:'#3c4a44',sz:.8}),50);
  W.pave([-10,48,66,92],undefined,q=>q[3]<=E[2]||q[2]>=E[3]||q[1]<=E[0]||q[0]>=E[1]);pillar(44,83);for(const[a,b]of[[-6,82],[22,84.5]])if(free(a,b,.4))LAMPS.push([...xz(a,b),1.6,.62]);
  // rows of scooters stand here: painted bays on the ground
  for(let a=2;a<26;a+=1.05)if(free(a,86,.8,.2))bx('plain',F,a,a+.06,84.8,87,GY+.02,GY+.035,[.75,.75,.72])}
 if(free(8,-30,.4))LAMPS.push([...xz(8,-30),0,.62]);
 for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(-20,s*12.4,PY,I,2);m.help(16,s*12.45,PY,I);m.fire(29,s*12.45,PY,I);m.clock(14,s*7.8,PY+2.6,PY+3.3);m.tact(-33,33,s*4.75,s*5.05,PY+.013)}
 for(const r of[[-40,40,-15,15],[G[0]-1,G[1]+1,-21,70]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-16,0,32,0,Y4);n(2,82,40,82,GY)}
 HZP.push(['捷運烏日站','臺中捷運綠線在烏日的車站。月台在二樓，大廳反而在三樓，從月台要往上走才出得去。二號出口是建國路邊的銀色方塊，一號出口要走長長的天橋跨過臺鐵鐵軌，到平等路。',[xz(20,-30)[0],12,xz(20,-30)[1]],[64,20,-44],64]);K.done(.35)}
