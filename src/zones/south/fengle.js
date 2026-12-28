// ---------- 捷運豐樂公園站 (green line, code 114) in the middle of 文心南路, with its entrance building in 南苑公園 ----------
// Known: outlines of the station, of the bridge and of the entrance building, whose roof is 29.3 m high (OpenStreetMap, 國土測繪中心); from street views of 2024–2025 and films of 2021–2025: the building on columns, blue panels, a band of glass, on top a green box with a
// leaf cut out of it, the glazed bridge at its south end, the round glass hall over the tracks, single columns on the planted strip. One exit; ticket hall and platforms on the 3rd floor, the way to the other platform on the 4th (the operator's station page).
// Estimated: heights of the floors, where stairs, lifts and rooms are. Frame F as in metro_kit.js: a north along the line, b east. Platform 1 (to 北屯總站) is on the side of the entrance
if(MRT){const st=MRT.ST[MRT.ST.length-1],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx,ext,flat}=K,LO=QN==='low',F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:66},WF=K.wf(F),A=(a,b,y)=>AT(F,a,b,y),xz=(a,b)=>{const p=A(a,b,0);return[p[0],p[2]]},{nav}=MTRP,
 GY=.13,PY=20.4+st.d,Y2=6.5,Y4=PY+5.6,AL=[.6,.62,.62],DK=[.13,.14,.15],CC1=[.42,.415,.395],SS=[.48,.5,.51],WH=[.8,.81,.8],PALE=[.66,.665,.65],STL=[.16,.18,.19],GL=[.8,.93,.93],FL=[.2,.205,.21],BLU=hx(0x1f5fa8),BLD_=hx(0x0f3a70),GRN=hx(0x7dbb4a),GRJ=hx(0x6aa53c),
 {hit,cells,lid,rail,glaze,flight,escal,shaft}=STNK(K,F),so=(a,b)=>({o:xz(a,b),u:F.u,n:F.n}),no=(a,b)=>({o:xz(a,b),u:F.u.map(v=>-v),n:F.n.map(v=>-v)}),at=(a,b)=>({o:xz(a,b),u:F.n.map(v=>-v),n:F.u}),bk=(a,b)=>({o:xz(a,b),u:F.n,n:F.u.map(v=>-v)}),
 // upright glass across the frame, at a
 cross=(a,b0,b1,y0,y1,step=2)=>{const n=Math.max(1,Math.round((b1-b0)/step));put('glz',A(a,b0,y0),A(a,b1,y0),A(a,b1,y1),A(a,b0,y1),MKUV,GL,A(a-9,b0,y0));for(let i=0;i<=n;i++){const b=b0+(b1-b0)*i/n;bx('metal',F,a-.06,a+.06,b-.04,b+.04,y0,y1,STL)}for(const y of[y0+.06,(y0+y1)/2,y1-.06])bx('metal',F,a-.05,a+.05,b0,b1,y-.05,y+.05,STL);hit(a-.12,a+.12,b0,b1,y0,y1)},
 floor=(r,y,H=[],t=.85,c=FL)=>{for(const q of cells(...r,H)){lid(q,y,'floorL',c,2.4);lid(q,y-t,'plain',[.42,.43,.43],3,-1)}walkFloor(WF,...r,y,H)},
 // slatted ceiling with rows of lamps
 slats=(a0,a1,b0,b1,y,c=[.42,.43,.43])=>{lid([a0,a1,b0,b1],y+.2,'plainL',[.2,.205,.21],2,-1);for(let a=a0+.2;a<a1;a+=LO?1.4:.45)bx('plainL',F,a,Math.min(a1,a+.16),b0,b1,y,y+.1,c);for(let b=b0+1.8;b<b1;b+=4)for(let a=a0+2;a<a1-1;a+=5)bx('lamp',F,a-1.1,a+1.1,b-.07,b+.07,y-.05,y,[1,.97,.9])};
 MTRP.level(K,F,st);
 // ==== under the station: single columns on the planted strip with wide heads, grey fascia
 for(const a of[-28,-9.5,9.5,28]){lathe('plain',F,a,0,[[1.6,0],[1.6,.3],[1.3,.34],[1.3,PY-5.2],[1.9,PY-3.9]],LO?10:18,CC1);ext('plain',at(a,0),[[-2,PY-4.8],[2,PY-4.8],[11.6,PY-3],[11.6,PY-2.3],[-11.6,PY-2.3],[-11.6,PY-3]],-1.2,1.2,CC1);hit(a-1.35,a+1.35,-1.35,1.35,0,PY-5)}
 bx('plain',F,-34.6,34.4,-12.8,12.8,PY-2.35,PY-1.6,CC1);for(const s of[-1,1]){const p=s>0?[12.6,13.1]:[-13.1,-12.6];for(const[y0,y1]of[[PY-2.4,PY-1.25],[PY-1.2,PY]])bx('alu',F,-34.8,34.6,...p,y0,y1,AL);if(!LO)for(let a=-32;a<34;a+=3.3)bx('plain',F,a-.012,a+.012,...(s>0?[13.08,13.115]:[-13.115,-13.08]),PY-2.4,PY,[.3,.31,.31])}
 for(const a of[-34.8,34.4])for(const s of[-1,1])bx('alu',F,a,a+.2,...(s>0?[4.6,13]:[-13,-4.6]),PY-2.4,PY,AL);
 // rooms clad in steel at the north end of both platforms, seen from the street as a silver box
 for(const s of[-1,1]){const p=s>0?[8.6,12.5]:[-12.5,-8.6],f=s>0?no(30,8.6):so(30,-8.6);bx('metal',F,27.2,32.9,...p,PY,PY+3.15,[.5,.485,.45]);hit(27.1,33,...p,PY,PY+3.2);for(const d of[-1.4,.9]){bx('plain',f,d-.5,d+.5,0,.03,PY,PY+2.15,[.42,.42,.4]);bx('metal',f,d+.32,d+.38,.03,.07,PY+.95,PY+1.15,DK)}bx('alu',F,33,36.4,...(s>0?[7.6,13]:[-13,-7.6]),PY-2.4,PY+5.4,AL);const v=so(34.7,s*13.02);bx('plain',s>0?v:no(34.7,-13.02),-.6,.6,0,.05,PY+2.4,PY+3.7,[.3,.32,.32])}

 // ==== the bridge from the entrance building, with the ticket gates
 const B0=-26.6,B1=-12.4;floor([B0,B1,12.6,26],PY,[],1);for(const a of[B0,B1]){const e=a===B0?-.15:.15,p=[Math.min(a,a+e),Math.max(a,a+e)];bx('alu',F,...p,12.6,26,PY-1.5,PY+.9,AL);bx('alu',F,...p,12.6,26,PY+3.5,PY+4.6,AL);cross(a,12.7,25.9,PY+.9,PY+3.5,2.2);hit(a-.12,a+.12,12.6,26,PY,PY+3);const n=3;for(let i=0;i<n;i++){const b=12.7+13.2*i/n,c=b+13.2/n;rod('metal',A(a,b,i%2?PY+3.5:PY+.9),A(a,c,i%2?PY+.9:PY+3.5),.07,SS,6)}}
 bx('alu',F,B0-.2,B1+.2,12.6,26,PY+4.4,PY+4.7,AL);slats(B0+.1,B1-.1,12.6,26,PY+3.4);
 {const Gb=20.5,gate=a=>{const g=so(a,Gb);bx('metal',g,-.13,.13,-.8,.8,PY,PY+1,SS);bx('plain',g,-.14,.14,-.8,.8,PY+1,PY+1.1,DK);for(const s of[-1,1])put('plain',AT(g,s*.15,0,PY+.35),AT(g,s*.46,0,PY+.55),AT(g,s*.46,0,PY+.85),AT(g,s*.15,0,PY+.95),MKUV,hx(0xc21f2c),AT(g,0,-5,PY+.5));for(const d of[-.81,.81])bx('lamp',g,-.09,.09,d-.01,d+.01,PY+.45,PY+.65,hx(0x3fd06a));hit(a-.17,a+.17,Gb-.82,Gb+.82,PY,PY+1.3)};
  for(let i=0;i<6;i++)gate(-25.6+i*1.05);bx('metal',F,B0,-25.7,Gb-.05,Gb+.05,PY,PY+1.1,SS);hit(B0,-25.75,Gb-.1,Gb+.1,PY,PY+1.3);bx('metal',F,-20.2,B1,Gb-.05,Gb+.05,PY+1,PY+1.1,SS);put('glz',A(-20.2,Gb,PY+.1),A(B1,Gb,PY+.1),A(B1,Gb,PY+1),A(-20.2,Gb,PY+1),MKUV,GL,A(-16,0,PY));hit(-20.2,B1,Gb-.1,Gb+.1,PY,PY+1.3);
  bx('metal',F,-23.8,-16.2,Gb-.35,Gb+.35,PY+2.42,PY+3.03,DK);sign(so(-20,Gb+.36),-3.6,3.6,PY+2.45,PY+3,.01,nav('月台','1 往北屯總站　2 往高鐵臺中站'),60);sign(no(-20,Gb-.36),-3.6,3.6,PY+2.45,PY+3,.01,nav('出口 1','文心南五路一段・南苑公園'),60);
  // where the bridge meets the platform: 2nd platform is up the stairs
  bx('metal',F,-23.2,-17.2,12.2,12.5,PY+2.6,PY+3.1,DK);sign(so(-20.2,12.51),-2.9,2.9,PY+2.62,PY+3.08,.01,nav('月台 1・2','2 月台請上 4 樓穿越層'),60)}

 // ==== 4th floor: glass hall over the tracks, round towards the south
 const T0=-34,T1=-16,OUT=[[T1,13.2],[-24,13.9],[-29,13.4],[-33,11.2],[-35.6,7.4],[-36.7,2.5],[-36.7,-2.5],[-35.6,-7.4],[-33,-11.2],[-29,-13.4],[-24,-13.9],[T1,-13.2]],LFT=[-1,1].map(s=>s>0?[-20.6,-18,9,11.6]:[-20.6,-18,-11.6,-9]);
 floor([T0,T1,-12.6,12.6],Y4,LFT,.7);walkFloor(WF,-36.7,T0+.05,-10.4,10.4,Y4);for(const s of[-1,1])walkFloor(WF,T0,T1,...(s>0?[12.55,13.9]:[-13.9,-12.55]),Y4);
 for(let i=1;i<OUT.length;i++){const p=OUT[i-1],q=OUT[i],cl=v=>[Math.max(T0,Math.min(T1,v[0])),Math.max(-12.6,Math.min(12.6,v[1]))],P=[p,q,cl(q),cl(p)].map(v=>xz(...v)),L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/1.7)),M=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  if(Math.abs(p[0]-cl(p)[0])+Math.abs(p[1]-cl(p)[1])+Math.abs(q[0]-cl(q)[0])+Math.abs(q[1]-cl(q)[1])>.1){flat('floorL',P,Y4,2.4,FL,1);flat('plain',P,Y4-.7,3,[.42,.43,.43],-1)}
  put('alu',A(...p,Y4-.9),A(...q,Y4-.9),A(...q,Y4+.25),A(...p,Y4+.25),[0,0,L/2,.5],AL,A(-25,0,Y4));put('alu',A(...p,Y4),A(...q,Y4),A(...q,Y4+.25),A(...p,Y4+.25),[0,0,L/2,.1],AL,A((p[0]+q[0])*2+75,(p[1]+q[1])*2,Y4));
  put('glz',A(...p,Y4+.25),A(...q,Y4+.25),A(...q,Y4+4.4),A(...p,Y4+4.4),MKUV,[.62,.88,.86],A(-25,0,Y4+2));for(let k=0;k<n;k++)rod('metal',A(...M(k/n),Y4+.2),A(...M(k/n),Y4+4.5),k?.035:.09,k?SS:WH,k?4:8);for(let y=Y4+1.3;y<Y4+4.3;y+=1.05)rod('metal',A(...p,y),A(...q,y),.035,SS,4);
  const a=xz(...p),b=xz(...q);ocol({cx:a[0],cz:a[1],ax:(b[0]-a[0])/L,az:(b[1]-a[1])/L},0,L,-.12,.12,Y4,Y4+4)}
 // over the tracks and beside the stairs
 rail([T1,-6.8],[T1,6.8],Y4);for(const s of[-1,1]){rail([T1,s*8],[T1,s*8.4],Y4);rail([T1,s*11.4],[T1,s*13.2],Y4)}cross(T1,-6.6,6.6,Y4+1.2,Y4+4.4,2.2);
 // roof in two steps with white ribs over the edge, carried by the white columns
 {const big=(k,d,e)=>{const p=OUT.map(([a,b])=>[-24+(a+24)*k-d,b*k]);return[...p.map(([a,b],i)=>[i===0||i===p.length-1?e:a,b])]},R1=big(1.13,.5,-8.6),R2=big(.82,0,-10);for(const[R,y0,y1]of[[R1,Y4+4.4,Y4+4.75],[R2,Y4+5.7,Y4+6]]){const P=R.map(p=>xz(...p));flat('rib',P,y1,2,[.55,.57,.57],1);flat('plainL',P,y0,2,[.5,.51,.51],-1);for(let i=0;i<R.length;i++){const p=R[i],q=R[(i+1)%R.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);put('alu',A(...p,y0),A(...q,y0),A(...q,y1),A(...p,y1),[0,0,L/2,.2],WH,A(-22,0,y0))}}
  for(let i=0;i<R2.length;i++){const p=R2[i],q=R2[(i+1)%R2.length];put('glz',A(...p,Y4+4.75),A(...q,Y4+4.75),A(...q,Y4+5.7),A(...p,Y4+5.7),MKUV,GL,A(-22,0,Y4+5));rod('metal',A(...p,Y4+4.75),A(...p,Y4+5.7),.06,WH,5)}
  if(!LO)for(let i=1;i<R1.length;i++){const p=R1[i-1],q=R1[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/2.4));for(let k=0;k<n;k++){const a=p[0]+(q[0]-p[0])*k/n,b=p[1]+(q[1]-p[1])*k/n;rod('plain',A(-24+(a+24)*.86,b*.86,Y4+4.9),A(a,b,Y4+4.85),.07,WH,4)}}
  for(let b=-10.5;b<11;b+=4.2)for(let a=-33;a<-11;a+=5.5)bx('lamp',F,a-1.1,a+1.1,b-.07,b+.07,Y4+4.33,Y4+4.4,[1,.97,.9])}
 for(const s of[-1,1])for(const a of[-33,-26.4,-22.2,-13.2]){rod('plain',A(a,s*11.95,PY),A(a,s*11.95,Y4+4.4),.24,WH,LO?6:10);hit(a-.25,a+.25,...(s>0?[11.7,12.2]:[-12.2,-11.7]),PY,PY+3);if(a>-30&&a<T1)hit(a-.25,a+.25,...(s>0?[11.7,12.2]:[-12.2,-11.7]),Y4,Y4+3)}
 for(const s of[-1,1]){for(const b of[3.4,13.4]){const y=PY+(b<5?7.1:4);put('glz',A(-9.9,s*b,y),A(-9.9,s*(b<5?8.4:8.4),y),A(-9.9,s*8.4,Y4+4.4),A(-9.9,s*b,Y4+4.4),MKUV,GL,A(-20,s*b,y))}}
 {const N=nav('月台 1','往 北屯總站 Beitun Main'),M=nav('月台 2','往 高鐵臺中站 HSR Taichung');for(const[b,d]of[[7.4,N],[-7.4,M]]){bx('metal',F,-17.6,-17.3,b-1.9,b+1.9,Y4+2.7,Y4+3.25,DK);sign(bk(-17.61,b),-1.85,1.85,Y4+2.72,Y4+3.22,.01,d,60);for(const e of[-1.6,1.6])rod('metal',A(-17.45,b+e,Y4+3.25),A(-17.45,b+e,Y4+4.4),.025,STL,4)}
  const f=at(-28,0);sign(f,-3,3,Y4+3,Y4+3.5,0,nav('豐樂公園','穿越層　Crossover'),60);for(const e of[-2.6,2.6])rod('metal',A(-28,e,Y4+3.5),A(-28,e,Y4+4.4),.025,STL,4)}

 // ==== entrance building, on columns: a -27…10, b 26…49
 const E0=-27,E1=10,W0=26,W1=49,BOT=4.4,TOPG=PY+3.7;for(const a of[E0+.6,-14.5,-2,E1-.6])for(const b of[W0+.6,37.4,W1-.6]){bx('plain',F,a-.5,a+.5,b-.5,b+.5,0,PY-.8,[.5,.5,.48]);hit(a-.55,a+.55,b-.55,b+.55,0,Y2)}
 // skin: blue panels south and east, grey towards the road and north; joints between the panels
 const skin=(f,L,y0,y1,c,j,H=[])=>{// H: openings [x0, x1, y0, y1]
   K.wall('plain',f,0,L,y0,y1,0,H.map(([p,q,r,s])=>[[p,r],[q,r],[q,s],[p,s]]),c);if(!LO){for(let x=1.55;x<L;x+=1.55)if(!H.some(h=>x>h[0]&&x<h[1]))bx('plain',f,x-.03,x+.03,-.01,.03,y0,y1,j);for(let y=y0+3;y<y1-.5;y+=3)if(!H.some(h=>y>h[2]&&y<h[3]))bx('plain',f,0,L,-.01,.03,y-.03,y+.03,j)}},
  S=bk(E0,W0),EA=no(E1,W1),RO=so(E0,W0),NO=at(E1,W1),ES={o:xz(E0,W1),u:F.u,n:F.n},RW={o:xz(E1,W0),u:F.u.map(v=>-v),n:F.n.map(v=>-v)};
 skin(S,W1-W0,BOT,PY-.1,BLU,BLD_);skin(ES,E1-E0,BOT,PY-.1,BLU,BLD_);skin(RW,E1-E0,BOT,PY-.1,PALE,[.45,.46,.45],[[12,33,7,11.2]]);skin(NO,W1-W0,BOT,PY-.1,PALE,[.45,.46,.45]);
 put('glz',A(E1-12,W0,7),A(E1-33,W0,7),A(E1-33,W0,11.2),A(E1-12,W0,11.2),MKUV,GL,A(-9,40,9));for(let i=0;i<=8;i++)bx('metal',F,E1-33+i*2.625-.05,E1-33+i*2.625+.05,W0-.02,W0+.12,7,11.2,STL);bx('metal',F,E1-33,E1-12,W0-.01,W0+.1,9,9.1,STL);
 // glass band of the 3rd floor
 bx('alu',F,E0-.05,E1+.05,W0-.05,W1+.05,PY-.95,PY-.1,AL);cross(E0,W0+.1,W0+9.4,PY,TOPG,1.55);cross(E0,W0+10.4,W1-.1,PY,TOPG,3.1);bx('plain',F,E0-.05,E0+.3,W0+9.4,W0+10.4,PY-.1,TOPG,PALE);glaze(E0,E1,W1,PY,TOPG,1,3.1,[PY+1.1]);glaze(B1,E1,W0,PY,TOPG,-1,3.1,[PY+1.1]);bx('alu',F,E1-.2,E1,W0,W1,PY,TOPG,AL);hit(E1-.25,E1,W0,W1,PY,TOPG);bx('alu',F,E0,B0,W0-.05,W0+.2,PY,TOPG,AL);
 // green box on top: its south face rises towards the park
 const y0=TOPG,yL=25.4,yR=29.3,TL=[[0,y0],[W1-W0,y0],[W1-W0,yR],[0,yL]],HO=[[[3,19.6],[7,19.6],[7,22.6],[3,22.6]],[[8.2,20.3],[10,20.3],[10,23.1],[8.2,23.1]]],
  leaf=(cx,cy,l,w,t,n=9)=>{const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([l*(u-.5),w*Math.sin(Math.PI*Math.pow(u,.8))*.5])}for(let i=n-1;i>0;i--){const u=i/n;P.push([l*(u-.5),-w*Math.sin(Math.PI*Math.pow(u,1.25))*.5])}const c=Math.cos(t),s=Math.sin(t);return P.map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c])},LF=leaf(18.4,23.4,8.6,4.2,.95);
 K.poly('plain',S,TL,0,GRN,1,[...HO,LF]);for(const h of[...HO,LF])K.rim('plain',S,h,-.8,0,GRJ,-1);for(const h of HO){const X=h.map(p=>p[0]),Y=h.map(p=>p[1]);K.poly('plain',S,h,-.8,[.07,.075,.08],1);bx('metal',S,X[0],X[1],-.5,-.45,Y[0]+1,Y[0]+1.06,SS);if(X[0]>5)for(const x of[X[0]+.6,X[0]+1.2])bx('metal',S,x-.03,x+.03,-.5,-.45,Y[0],Y[2],SS)}
 // planted wall behind the leaf
 K.poly('plain',S,LF,-.75,[.075,.062,.04],1);if(!LO)for(let i=0,n=0;i<900&&n<230;i++){const x=14+9*zh(i,1,611),y=19+9*zh(i,2,611);if(!inPoly(x,y,LF))continue;n++;const r=.12+.16*zh(i,3,611),c=hx([0x39471f,0x4a3a1f,0x2c3a1a,0x5a4322][n%4]);bx('plain',S,x-r,x+r,-.76,-.5-.2*zh(i,4,611),y-r*.6,y+r*.6,c)}
 for(const[x,y,l,w,t]of[[11.6,24.6,3.6,1.9,-.75],[12.3,20.9,4.4,1.7,-.12]])K.poly('plain',S,leaf(x,y,l,w,t),.02,[.5,.57,.44]);
 {const side=(f,L,h)=>{K.wall('plain',f,0,L,y0,h,0,[],GRN);if(!LO)for(let x=3.1;x<L;x+=3.1)bx('plain',f,x-.02,x+.02,-.01,.012,y0,h,GRJ)};side(ES,E1-E0,yR);side(RW,E1-E0,yL);K.poly('plain',NO,[[0,y0],[W1-W0,y0],[W1-W0,yL],[0,yR]],0,GRN,1);
  put('rib',A(E0,W0,yL-.7),A(E1,W0,yL-.7),A(E1,W1,yR-.7),A(E0,W1,yR-.7),[0,0,18,12],[.5,.52,.51],A(-9,37,0));for(const[f,p]of[[S,TL]])for(const[i,j]of[[2,3]])rod('metal',AT(f,p[i][0],-.1,p[i][1]),AT(f,p[j][0],-.1,p[j][1]),.12,WH,5);
  for(let i=0;i<=8;i++){const b=W0+10+i*1.5,h=yL+(yR-yL)*(b-W0)/(W1-W0);rod('metal',A(E0+.3,b,h),A(E0+.3,b,h+1),.03,SS,4)}rod('metal',A(E0+.3,W0+10,yL+(yR-yL)*10/23+1),A(E0+.3,W0+22,yL+(yR-yL)*22/23+1),.035,SS,4)}
 bx('plain',F,E0,E1,W0,W1,TOPG-.02,TOPG+.25,WH);
 // ---- inside. ground: open between the columns, closed rooms behind and beside the stairs
 {const r=[-60,E1+2,17.4,W1+1.4],PV=[.3,.295,.28],PR=hx(0x8a5a50);for(let a=r[0];a<r[1];a+=3)for(let b=r[2];b<r[3];b+=3)if(![[0,0],[3,0],[0,3],[3,3],[1.5,1.5]].some(([p,q])=>roadsAt(...xz(a+p,b+q),.5)))lid([a,a+3,b,b+3],GY,'pavr',zh(a,b,612)<.12?[.4,.395,.38]:PV,1.6)}
 lid([E0,E1,W0,W1],GY+.006,'floorL',[.26,.26,.255],2.4);
 const room=(a0,a1,b0,b1,y0,y1)=>{bx('plain',F,a0,a1,b0,b1,y0,y1,PALE);hit(a0,a1,b0,b1,y0,y1)};room(-20.5,E1-.1,37,W1-.1,GY,Y2-.7);room(-7.2,E1-.1,W0+.1,37,GY,Y2-.7);
 {const w=no(-14,37);for(const[x,l,c]of[[-3.5,.9,PALE],[-1.6,.9,PALE],[2.5,1.2,hx(0xa8201c)],[4.6,.9,PALE]]){bx('plain',w,x-l/2-.06,x+l/2+.06,0,.03,GY,GY+2.25,[.42,.43,.42]);bx('plain',w,x-l/2,x+l/2,.03,.05,GY,GY+2.18,c.map(v=>v*1.04))}bx('plain',F,-20.6,-7,36.9,37.02,GY,GY+.2,DK)}
 // up to the landing on the 2nd floor and, turning round, to the ticket hall
 escal(-19,-8,28,29.2,GY,Y2);escal(-19,-8,29.7,30.9,GY,Y2);flight(-19,-8,31.4,34.6,GY,Y2,[.38,.38,.37],AL);
 {const m=STDT(K,F);m.tact(-26.5,-19.6,33,33.6,GY+.02);m.tact(-19.6,-19.2,31.5,34.5,GY+.02);m.tact(-8+.5,-8+.9,31.5,34.5,Y2+.013);
  floor([-8,-1,27.4,45],Y2,[],.6);walkFloor(WF,-9,-7.95,37.6,45,Y2);for(const b of[27.95,34.65])rail([-8,b<30?27.4:34.65],[-8,b<30?27.95:37.6],Y2);
  bx('plain',F,-8,-1,27.2,27.4,Y2,PY-.95,PALE);hit(-8,-1,27.1,27.45,Y2,PY-1);bx('plain',F,-1,-.8,27.2,45.2,Y2,PY-.95,PALE);hit(-1.05,-.8,27,45.2,Y2,PY-1);bx('plain',F,-19,-.8,45,45.2,Y2-.7,PY+1.1,PALE);hit(-19,-.8,44.95,45.2,Y2-.7,PY+1.1);
  bx('plain',F,E0+.2,-8,37,37.5,Y2-.8,PY-.95,PALE);hit(E0+.2,-8,37,37.5,Y2-.8,PY-1);bx('plain',F,E0+.2,-20.5,37,37.5,BOT,Y2-.7,PALE);bx('plain',F,E0+.2,E0+.35,W0,37,BOT,PY-.95,PALE);bx('plain',F,E0+.2,-8,W0+.15,W0+.3,BOT,7,PALE);bx('plain',F,E0+.2,-8,W0+.15,W0+.3,11.2,PY-.95,PALE);
  slats(-26.6,-1,27.4,37,PY-1.25);slats(-7.2,-1,37.5,45,PY-1.25);
  escal(-7.6,-18,38.4,39.6,Y2,PY);escal(-7.6,-18,40,41.2,Y2,PY);flight(-7.6,-18,41.7,44.6,Y2,PY,[.38,.38,.37],AL);bx('plain',F,-18.2,-7.4,37.6,45,Y2-.72,Y2-.6,PALE);
  bx('metal',F,-19.45,-19.15,29.2,35.2,GY+3.3,GY+3.85,DK);for(const b of[29.5,34.9])rod('metal',A(-19.3,b,GY+3.85),A(-19.3,b,PY-1.2),.03,STL,4);sign(bk(-19.46,32.2),-2.9,2.9,GY+3.32,GY+3.83,.01,(k,w,h)=>{k.fillStyle='#2b2d2c';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.62}px sans-serif`;k.fillText('↑　月台',w*.44,h*.48);k.font=`${h*.26}px sans-serif`;k.fillText('PLATFORM',w*.72,h*.55)},70);
  // ---- 3rd floor: ticket hall
  const HO3=[-18,-7,37.8,45],LG=[-25.7,-23.1,44.9,47.5];floor([E0,E1,W0,W1],PY,[HO3,LG],.85);rail([-18.2,37.8],[-7,37.8],PY);rail([-7,37.8],[-7,45],PY);rail([-18.2,45],[-7,45],PY);rail([-18.2,37.8],[-18.2,38.4],PY);
  slats(E0+.2,-3.4,W0+.1,W1-.2,TOPG-.35);shaft(...LG,[GY,PY],1,TOPG-.2);
  bx('metal',F,-3.4,E1-.3,W0+.2,W1-.2,PY,TOPG,[.47,.465,.45]);hit(-3.5,E1,W0,W1,PY,TOPG);for(let b=W0+1.4;b<W1;b+=1.4)bx('plain',F,-3.42,-3.39,b-.01,b+.01,PY,TOPG,[.25,.25,.24]);
  {const f=bk(-3.4,W0);for(const[x,t,c]of[[3,'男','#2566ad'],[6,'女','#c23a55'],[9,'無障礙','#2f7a5a']]){bx('plain',f,x-.55,x+.55,0,.03,PY,PY+2.2,DK);sign(f,x-.4,x+.4,PY+2.35,PY+2.8,.03,text(t,{bg:c,sz:.7}),70)}m.vend(-3.45,W0+14.5,PY,'A',3);m.board(-14,34.5,PY,'b');m.fire(-3.45,W0+18.5,PY,'A')}
  // ticket machines along the park side, inquiry desk by the gates
  {const f=no(-10,W1-.3);bx('plain',f,-3.4,7,0,.5,PY,PY+.05,DK);bx('lamp',f,-2.6,3.4,0,.12,PY+2.35,PY+2.8,[.75,1,.92]);sign(f,-2.5,3.3,PY+2.38,PY+2.77,.125,text('售票・加值  Tickets',{bg:'#e6f4ee',fg:'#1f6b52',sz:.6}),70);for(let i=0;i<4;i++){const x=-2+i*1.6;bx('plain',f,x-.55,x+.55,0,.5,PY,PY+2,DK);hit(-10-x-.6,-10-x+.6,W1-.85,W1-.2,PY,PY+2);sign(f,x-.48,x+.48,PY+.2,PY+1.95,.51,(k,w,h)=>{k.fillStyle='#e8ebe8';k.fillRect(0,0,w,h);k.fillStyle='#6fa03a';k.fillRect(0,0,w,h*.13);k.fillStyle='#1d3f5a';k.fillRect(w*.12,h*.2,w*.76,h*.3);k.fillStyle='#2a2d30';k.fillRect(w*.15,h*.58,w*.3,h*.05);k.fillRect(w*.2,h*.78,w*.6,h*.1);k.fillStyle='#fff';k.font=`bold ${h*.075}px sans-serif`;k.textAlign='center';k.fillText('售票加值機',w/2,h*.09)},80)}
   lathe('plainL',F,-14.6,28.6,[[1.7,PY],[1.7,PY+1.05],[1.85,PY+1.05],[1.85,PY+1.12],[0,PY+1.12]],LO?12:24,WH);hit(-16.4,-12.8,26.8,30.4,PY,PY+1.4);sign(so(-14.6,30.5),-1.1,1.1,PY+2.45,PY+2.9,.02,text('詢問處 Information',{bg:'#4a4d4a',sz:.6}),70);sign(no(-14.6,30.45),-1.1,1.1,PY+2.45,PY+2.9,.02,text('詢問處 Information',{bg:'#4a4d4a',sz:.6}),70)}
  bx('metal',F,-24.6,-18.6,W0-.2,W0+.1,PY+2.6,PY+3.12,DK);sign(so(-21.6,W0+.11),-2.9,2.9,PY+2.62,PY+3.1,.01,nav('月台','Platforms　剪票口'),60);
  bx('metal',F,-19,-18.7,38.2,44.8,PY+2.5,PY+3.02,DK);sign(bk(-19.01,41.5),-3.1,3.1,PY+2.52,PY+3,.01,nav('出口 1','文心南五路一段・南苑公園'),60);
  m.tact(-25,-24.4,21.6,41.5,PY+.013);m.tact(-24.4,-18.5,41,41.6,PY+.013);m.clock(-20,24.2,PY+2.7,PY+3.4);m.help(-26.3,36,PY,'a');
  // platforms: posters, extinguishers, vending machines against the glass
  for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(14,s*12.4,PY,I,2);m.fire(21.4,s*12.45,PY,I);m.help(2,s*12.45,PY,I);m.clock(8,s*7.8,PY+2.6,PY+3.3);m.tact(-26,32,s*4.75,s*5.05,PY+.013)}
 }
 // ==== the corner square: round planters with small trees, bollards, green pillar of the station, name over the way in
 const pot=(a,b,ra,rb,n)=>{const P=[],m=LO?12:20;for(let i=0;i<m;i++){const t=i/m*Math.PI*2;P.push([a+Math.cos(t)*ra,b+Math.sin(t)*rb])}const I=P.map(([x,y])=>[a+(x-a)*.86,b+(y-b)*.86]);for(let i=0;i<m;i++){const j=(i+1)%m;put('ashlar',A(...P[i],GY),A(...P[j],GY),A(...P[j],GY+.48),A(...P[i],GY+.48),[0,0,.6,.24],[.5,.49,.46],A(a,b,.3));put('plain',A(...P[i],GY+.48),A(...P[j],GY+.48),A(...I[j],GY+.48),A(...I[i],GY+.48),MKUV,[.5,.49,.46],A(a,b,-9))}flat('plain',I.map(p=>xz(...p)),GY+.42,1,[.11,.15,.05],1);hit(a-ra*.8,a+ra*.8,b-rb*.8,b+rb*.8,0,GY+.6);
   for(let i=0;i<(LO?6:16);i++){const t=zh(i,a,613)*6.3,r=.75*Math.sqrt(zh(i,b,614)),x=a+Math.cos(t)*ra*r,y=b+Math.sin(t)*rb*r;K.ball('plain',F,x,y,GY+.55,.22+.12*zh(i,3,615),hx(i%3?0x4f7a34:0x6d9444),.8,6)}for(let i=0;i<n;i++){const t=[...xz(a+(i-(n-1)/2)*ra*.9,b),.5+.1*zh(i,a,616)];TREES.push(t);XTREE.add(t)}};
 const free=(a,b,r)=>[[0,0],[r,r],[r,-r],[-r,r],[-r,-r]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),.6));
 for(const[a,b,ra,rb,n]of[[-36,24.6,2.6,1.7,1],[-43.5,30,3.2,2,2],[-37,39,3.2,2,1],[-46,42,3.4,2,2],[-36,47.6,2.8,1.6,1]])if(free(a,b,3.2))pot(a,b,ra,rb,n);
 {const a=-51,b=35;if(free(a,b,.6)){const f=bk(a,b);bx('plain',f,-.55,.55,-.13,.13,GY,GY+4.4,GRN);bx('plain',f,-.6,.6,-.18,.18,GY,GY+.2,DK);hit(a-.3,a+.3,b-.6,b+.6,0,4.4);for(const[g,z]of[[f,.135],[at(a,b),.135]]){sign(g,-.42,.42,GY+3.35,GY+4.2,z,(k,w,h)=>{k.fillStyle='#fff';k.fillRect(0,0,w,h);k.strokeStyle='#1f7a45';k.lineWidth=w*.13;k.beginPath();k.arc(w*.42,h*.5,w*.24,.9,5.4);k.stroke();k.strokeStyle='#79b52c';k.beginPath();k.arc(w*.58,h*.5,w*.24,4,8.6);k.stroke()},90);sign(g,-.3,.3,GY+.7,GY+3.1,z,text('豐樂公園站',{v:true,sz:.8}),90)}}}
 for(let i=0;i<9;i++){const a=-55.5+i*.9,b=20.5-i*.15;if(free(a,b,.4)){lathe('plain',F,a,b,[[.13,GY],[.13,GY+.8],[.09,GY+.88],[0,GY+.9]],8,[.45,.43,.4]);hit(a-.13,a+.13,b-.13,b+.13,0,1)}}
 {const f=bk(E0-.06,34);sign(f,-3.6,3.6,BOT+.5,BOT+1.4,.02,nav('出口 1','捷運豐樂公園站 Feng-le Park'),70);sign(f,-7,-4.6,BOT+.5,BOT+1.4,.02,(k,w,h)=>{k.fillStyle='#1f5fa8';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.font=`bold ${h*.62}px sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText('捷運',w/2,h*.54)},70)}
 for(const[a,b,r]of[[-41,34,0],[-31.5,43,1.6],[-50,27,-1.6],[-40,46,.8],[-31,22,2.4]])if(free(a,b,.4))LAMPS.push([...xz(a,b),r,.62]);// post lamps of the square
 // 南苑公園 is a grove of old trees
 if(MWX&&!LO)for(const{p}of MWX.parks)for(let i=0,n=0;i<400&&n<55;i++){const x=-3790+200*zh(i,1,617),z=-1270+180*zh(i,2,617);if(!inPoly(x,z,p)||roadsAt(x,z,2.5)||TREES.some(t=>Math.hypot(t[0]-x,t[1]-z)<5.5))continue;n++;const t=[x,z,.95+.3*zh(i,3,617)];TREES.push(t);XTREE.add(t)}
 // nothing taller than the hedge grows under the viaduct
 for(let i=1;i<MRT.P.length;i++){const p=MRT.P[i-1],q=MRT.P[i],n=MRT.N[i];if(q[1]<-560)treeBlock([[p[0]-n[1]*4.6,p[1]+n[0]*4.6],[q[0]-n[1]*4.6,q[1]+n[0]*4.6],[q[0]+n[1]*4.6,q[1]-n[0]*4.6],[p[0]+n[1]*4.6,p[1]-n[0]*4.6]])}
 // no street trees or houses through the building, the square and the station
 for(const r of[[-37,37,-15,15],[-28,11,25,50],[B0,B1,12,26]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-24,30,-20,40,PY);n(-54,28,-30,34,GY)}
 HZP.push(['捷運豐樂公園站','臺中捷運綠線在文心南路上的車站，出口大樓蓋在南苑公園旁邊，藍色的牆上面是一個綠色大盒子，牆上挖出一片葉子。月台在三樓，要到對面月台得先上四樓的圓弧玻璃大廳。可以從這裡搭車回大慶站。',(p=>[p[0],13,p[1]])(xz(-18,28)),[-34,12,-58],46]);K.done(.35)}
