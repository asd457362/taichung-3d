// ---------- 臺中捷運綠線 over a median: what the stations 南屯 … 四維國小 share ----------
// Known: outlines of stations, bridges and entrance buildings (OpenStreetMap, 國土測繪中心); ticket hall and platforms on the 3rd floor, the way to the other platform on the 4th, lifts (the operator's station pages); two looks, from street views and visitors' photos of 2020–2025:
// a long box with a frame at both ends (MSTN with o.frame), or arched roofs with a round glass hall over the stairs at one end and steel boxes at the other (up.arch, as at 豐樂公園). Estimated: heights of the floors, where stairs, lifts, gates and rooms are, the backs of the buildings.
// Frame F of a station as in metro_kit.js: a along the line towards 北屯總站, b right of it (up.rev: both the other way round). R = 1 where the side b > 0 is platform 1. An entrance has a frame of its own that looks towards its side of the road
const MSTT=(K,F)=>{const{AT,bx,put,rod,flat}=K,LO=QN==='low',WF=K.wf(F),A=(a,b,y)=>AT(F,a,b,y),xz=(a,b)=>{const p=A(a,b,0);return[p[0],p[2]]},GL=[.8,.93,.93],STL=[.16,.18,.19],FL=[.2,.205,.21],PALE=[.66,.665,.65],T=STNK(K,F),{hit,cells,lid}=T;
 return{...T,...K,F,K,LO,WF,A,xz,so:(a,b)=>({o:xz(a,b),u:F.u,n:F.n}),no:(a,b)=>({o:xz(a,b),u:F.u.map(v=>-v),n:F.n.map(v=>-v)}),at:(a,b)=>({o:xz(a,b),u:F.n.map(v=>-v),n:F.u}),bk:(a,b)=>({o:xz(a,b),u:F.n,n:F.u.map(v=>-v)}),
 free:(a,b,r,m=.5)=>[[0,0],[r,r],[r,-r],[-r,r],[-r,-r]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),m)),
 // upright glass across the frame, at a
 cross:(a,b0,b1,y0,y1,step=2,solid=true)=>{const n=Math.max(1,Math.round((b1-b0)/step));put('glz',A(a,b0,y0),A(a,b1,y0),A(a,b1,y1),A(a,b0,y1),MKUV,GL,A(a-9,b0,y0));for(let i=0;i<=n;i++){const b=b0+(b1-b0)*i/n;bx('metal',F,a-.06,a+.06,b-.04,b+.04,y0,y1,STL)}for(const y of[y0+.06,(y0+y1)/2,y1-.06])bx('metal',F,a-.05,a+.05,b0,b1,y-.05,y+.05,STL);if(solid)hit(a-.12,a+.12,b0,b1,y0,y1)},
 floor:(r,y,H=[],t=.85,c=FL)=>{for(const q of cells(...r,H)){lid(q,y,'floorL',c,2.4);lid(q,y-t,'plain',[.42,.43,.43],3,-1)}walkFloor(WF,...r,y,H)},
 // slatted ceiling with rows of lamps
 slats:(a0,a1,b0,b1,y,c=[.42,.43,.43])=>{lid([a0,a1,b0,b1],y+.2,'plainL',[.2,.205,.21],2,-1);for(let a=a0+.2;a<a1;a+=LO?1.4:.45)bx('plainL',F,a,Math.min(a1,a+.16),b0,b1,y,y+.1,c);for(let b=b0+1.8;b<b1;b+=4)for(let a=a0+2;a<a1-1;a+=5)bx('lamp',F,a-1.1,a+1.1,b-.07,b+.07,y-.05,y,[1,.97,.9])},
 room:(a0,a1,b0,b1,y0,y1,c=PALE)=>{bx('plain',F,a0,a1,b0,b1,y0,y1,c);hit(a0,a1,b0,b1,y0,y1)},
 // wall with joints; H: openings [x0, x1, y0, y1], glazed when above the ground, dark behind the glass when shut
 wall:(f,L,y0,y1,H=[],shut,c=PALE,j=[.45,.46,.45])=>{K.wall('plain',f,0,L,y0,y1,0,H.map(([p,q,r,s])=>[[p,r],[q,r],[q,s],[p,s]]),c);if(!LO){for(let x=1.6;x<L-.2;x+=1.6)if(!H.some(h=>x>h[0]&&x<h[1]))bx('plain',f,x-.02,x+.02,-.01,.035,y0,y1,j);for(let y=Math.ceil(y0/1.55)*1.55;y<y1;y+=1.55)if(!H.some(h=>y>h[2]&&y<h[3]))bx("plain",f,0,L,-.01,.035,y-.02,y+.02,j)}for(const[p,q,r,s]of H)if(r>0){if(shut)bx('plain',f,p,q,.005,.02,r,s,[.06,.075,.085]);put('glz',AT(f,p,-.1,r),AT(f,q,-.1,r),AT(f,q,-.1,s),AT(f,p,-.1,s),MKUV,GL,AT(f,p,9,r));const n=Math.max(1,Math.round((q-p)/1.6));for(let i=0;i<=n;i++){const x=p+(q-p)*i/n;bx('metal',f,x-.04,x+.04,-.16,.02,r,s,STL)}bx('metal',f,p,q,-.16,.02,(r+s)/2-.04,(r+s)/2+.04,STL)}}}};
const MGY=.13,MCOL={AL:[.6,.62,.62],DK:[.13,.14,.15],CC1:[.42,.415,.395],SS:[.48,.5,.51],WH:[.8,.81,.8],PALE:[.66,.665,.65],STL:[.16,.18,.19],GL:[.8,.93,.93],FL:[.2,.205,.21]};
// 4th floor of the arched stations: glass hall over the tracks from up.top backwards, round at its end
const MHALL=(T,st,R)=>{const{K,F,LO,WF,A,xz,at,bk,cross,floor,hit,rail,put,rod,bx,flat,sign}=T,{AL,DK,SS,WH,STL,GL,FL}=MCOL,{nav}=MTRP,PY=20.4+st.d,Y4=PY+5.6;
 const T1=st.up.top??-16,T0=T1-18,OUT=[[0,13.2],[-8,13.9],[-13,13.4],[-17,11.2],[-19.6,7.4],[-20.7,2.5],[-20.7,-2.5],[-19.6,-7.4],[-17,-11.2],[-13,-13.4],[-8,-13.9],[0,-13.2]].map(p=>[T1+p[0],p[1]]),LFT=[-1,1].map(s=>s>0?[T1-4.6,T1-2,9,11.6]:[T1-4.6,T1-2,-11.6,-9]);
 floor([T0,T1,-12.6,12.6],Y4,LFT,.7);walkFloor(WF,T1-20.7,T0+.05,-10.4,10.4,Y4);for(const s of[-1,1])walkFloor(WF,T0,T1,...(s>0?[12.55,13.9]:[-13.9,-12.55]),Y4);
 for(let i=1;i<OUT.length;i++){const p=OUT[i-1],q=OUT[i],cl=v=>[Math.max(T0,Math.min(T1,v[0])),Math.max(-12.6,Math.min(12.6,v[1]))],P=[p,q,cl(q),cl(p)].map(v=>xz(...v)),L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/1.7)),M=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  if(Math.abs(p[0]-cl(p)[0])+Math.abs(p[1]-cl(p)[1])+Math.abs(q[0]-cl(q)[0])+Math.abs(q[1]-cl(q)[1])>.1){flat('floorL',P,Y4,2.4,FL,1);flat('plain',P,Y4-.7,3,[.42,.43,.43],-1)}
  put('alu',A(...p,Y4-.9),A(...q,Y4-.9),A(...q,Y4+.25),A(...p,Y4+.25),[0,0,L/2,.5],AL,A(T1-9,0,Y4));put('alu',A(...p,Y4),A(...q,Y4),A(...q,Y4+.25),A(...p,Y4+.25),[0,0,L/2,.1],AL,A((p[0]+q[0])*2-3*T1+27,(p[1]+q[1])*2,Y4));
  put('glz',A(...p,Y4+.25),A(...q,Y4+.25),A(...q,Y4+4.4),A(...p,Y4+4.4),MKUV,[.62,.88,.86],A(T1-9,0,Y4+2));for(let k=0;k<n;k++)rod('metal',A(...M(k/n),Y4+.2),A(...M(k/n),Y4+4.5),k?.035:.09,k?SS:WH,k?4:8);for(let y=Y4+1.3;y<Y4+4.3;y+=1.05)rod('metal',A(...p,y),A(...q,y),.035,SS,4);
  const a=xz(...p),b=xz(...q);ocol({cx:a[0],cz:a[1],ax:(b[0]-a[0])/L,az:(b[1]-a[1])/L},0,L,-.12,.12,Y4,Y4+4)}
 // over the tracks and beside the stairs
 rail([T1,-6.8],[T1,6.8],Y4);for(const s of[-1,1]){rail([T1,s*8],[T1,s*8.4],Y4);rail([T1,s*11.4],[T1,s*13.2],Y4)}cross(T1,-6.6,6.6,Y4+1.2,Y4+4.4,2.2);
 // roof in two steps with white ribs over the edge, carried by the white columns
 {const big=(k,d,e)=>{const p=OUT.map(([a,b])=>[T1-8+(a-T1+8)*k-d,b*k]);return[...p.map(([a,b],i)=>[i===0||i===p.length-1?e:a,b])]},R1=big(1.13,.5,T1+7.4),R2=big(.82,0,T1+6);for(const[R,y0,y1]of[[R1,Y4+4.4,Y4+4.75],[R2,Y4+5.7,Y4+6]]){const P=R.map(p=>xz(...p));flat('rib',P,y1,2,[.55,.57,.57],1);flat('plainL',P,y0,2,[.5,.51,.51],-1);for(let i=0;i<R.length;i++){const p=R[i],q=R[(i+1)%R.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);put('alu',A(...p,y0),A(...q,y0),A(...q,y1),A(...p,y1),[0,0,L/2,.2],WH,A(T1-6,0,y0))}}
  for(let i=0;i<R2.length;i++){const p=R2[i],q=R2[(i+1)%R2.length];put('glz',A(...p,Y4+4.75),A(...q,Y4+4.75),A(...q,Y4+5.7),A(...p,Y4+5.7),MKUV,GL,A(T1-6,0,Y4+5));rod('metal',A(...p,Y4+4.75),A(...p,Y4+5.7),.06,WH,5)}
  if(!LO)for(let i=1;i<R1.length;i++){const p=R1[i-1],q=R1[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/2.4));for(let k=0;k<n;k++){const a=p[0]+(q[0]-p[0])*k/n,b=p[1]+(q[1]-p[1])*k/n;rod('plain',A(T1-8+(a-T1+8)*.86,b*.86,Y4+4.9),A(a,b,Y4+4.85),.07,WH,4)}}
  for(let b=-10.5;b<11;b+=4.2)for(let a=T1-17;a<T1+5;a+=5.5)bx('lamp',F,a-1.1,a+1.1,b-.07,b+.07,Y4+4.33,Y4+4.4,[1,.97,.9])}
 for(const s of[-1,1])for(const a of[T1-17,T1-10.4,T1-6.2,T1+2.8]){rod('plain',A(a,s*11.95,PY),A(a,s*11.95,Y4+4.4),.24,WH,LO?6:10);hit(a-.25,a+.25,...(s>0?[11.7,12.2]:[-12.2,-11.7]),PY,PY+3);if(a>T1-14&&a<T1)hit(a-.25,a+.25,...(s>0?[11.7,12.2]:[-12.2,-11.7]),Y4,Y4+3)}
 for(const s of[-1,1]){for(const b of[3.4,13.4]){const y=PY+(b<5?7.1:4);put('glz',A(T1+6.1,s*b,y),A(T1+6.1,s*(b<5?8.4:8.4),y),A(T1+6.1,s*8.4,Y4+4.4),A(T1+6.1,s*b,Y4+4.4),MKUV,GL,A(T1-4,s*b,y))}}
 {const N=nav('月台 1','往 北屯總站 Beitun Main'),M=nav('月台 2','往 高鐵臺中站 HSR Taichung');for(const[b,d]of[[7.4*R,N],[-7.4*R,M]]){bx('metal',F,T1-1.6,T1-1.3,b-1.9,b+1.9,Y4+2.7,Y4+3.25,DK);sign(bk(T1-1.61,b),-1.85,1.85,Y4+2.72,Y4+3.22,.01,d,60);for(const e of[-1.6,1.6])rod('metal',A(T1-1.45,b+e,Y4+3.25),A(T1-1.45,b+e,Y4+4.4),.025,STL,4)}
  const f=at(T1-12,0);sign(f,-3,3,Y4+3,Y4+3.5,0,nav(st.n,'穿越層　Crossover'),60);for(const e of[-2.6,2.6])rod('metal',A(T1-12,e,Y4+3.5),A(T1-12,e,Y4+4.4),.025,STL,4)}};
// a stop that is out of reach: platforms, what holds them up, nothing else
const MFAR=st=>{const K=landmarkKit(),F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:110},{bx,at,hit,free,ext,lathe,LO}=MSTT(K,F),A0=st.up&&st.up.A||33,PY=20.4+(st.d||0),C=MCOL.CC1;MTRP.level(K,F,st);bx('plain',F,-A0-.8,A0+.8,-12.9,12.9,PY-2.3,PY-1.6,[.3,.3,.295]);for(const s of[-1,1])bx('alu',F,-A0-.8,A0+.8,...(s>0?[12.9,13.3]:[-13.3,-12.9]),PY-2.45,PY+.2,MCOL.AL);
 for(let a=-A0+5,last=-99;a<A0-3;a++){if(a-last<15.5||!free(a,0,1,.25))continue;last=a;lathe('plain',F,a,0,[[1.35,0],[1.08,.34],[1.08,PY-4.3],[1.35,PY-3.5]],10,C);ext('plain',at(a,0),[[-3,PY-3.7],[3,PY-3.7],[12,PY-2.9],[12,PY-2.3],[-12,PY-2.3],[-12,PY-2.9]],-1,1,C);hit(a-1.1,a+1.1,-1.1,1.1,0,PY-4)}K.done(.35)};
// o: ents: entrances {side, e0, e1, b0, S, back, foot, top, d, exit, skin …}; frame, round, louvre: look of the box; fas: colour of the fascia
const MSTN=(st,o)=>{if(st.far)return MFAR(st);const K=landmarkKit(),up=st.up,fr=v=>({o:st.o,u:v>0?st.u:st.u.map(q=>-q),n:v>0?[-st.u[1],st.u[0]]:[st.u[1],-st.u[0]],L:110}),R=up.rev?-1:1,F=fr(R),T=MSTT(K,F),{LO,A,xz,so,no,at,bk,free,cross,floor,slats,room,hit,lid,rail,glaze,bx,put,rod,lathe,sign,text,hx,ext,sub}=T,{nav}=MTRP,{AL,DK,CC1,SS,WH,PALE,STL,GL,FL}=MCOL,
 GY=MGY,PY=20.4+st.d,Y4=PY+5.6,TOP=PY+10.2,A0=up.A,T1=up.top,T0=T1-18,FC=o.fas||AL,m=STDT(K,F);
 MTRP.level(K,F,st);
 // ==== under the station: round columns on the median, cross beams, open soffit with pipes, ribbed fascia
 {let last=-99;for(let a=-A0+5;a<A0-3;a+=1){if(a-last<15.5)continue;const b=[-1.6,-2,-1.2,-2.4,-.8,-2.8,-.4,0,-3.2,.5].find(b=>free(a,b,.95,.25));if(b===undefined)continue;last=a;lathe('plain',F,a,b,[[1.35,0],[1.35,.3],[1.08,.34],[1.08,PY-4.3],[1.35,PY-3.5]],LO?10:18,WH.map(v=>v*.8));ext('plain',at(a,0),[[-3,PY-3.7],[3,PY-3.7],[12,PY-2.9],[12,PY-2.3],[-12,PY-2.3],[-12,PY-2.9]],-1,1,CC1);hit(a-1.1,a+1.1,b-1.1,b+1.1,0,PY-4)}}
 bx('plain',F,-A0-.8,A0+.8,-12.9,12.9,PY-2.3,PY-1.6,[.3,.3,.295]);for(const[p,q]of[[-12.6,-8.2],[8.2,12.6],[-3.4,-.4],[.4,3.4]])bx('alu',F,-A0,A0,p,q,PY-2.42,PY-2.28,AL.map(v=>v*.8));if(!LO)for(const[b,c,r]of[[5.4,hx(0xb0271f),.07],[-5.4,hx(0xb0271f),.07],[6.4,SS,.1],[-6.6,SS,.1]])rod('plain',A(-A0+1,b,PY-2.5),A(A0-1,b,PY-2.5),r,c,6);
 for(const s of[-1,1]){const p=s>0?[12.9,13.3]:[-13.3,-12.9];for(let k=0;k<(LO?1:9);k++){const y=PY-2.45+k*.29;bx('alu',F,-A0-.8,A0+.8,...(k%2?p:s>0?[12.9,13.22]:[-13.22,-12.9]),y,LO?PY+.2:y+.29,k%2?FC:FC.map(v=>v*.82))}}
 for(const e of[-1,1])for(const s of[-1,1])for(let k=0;k<(LO?1:9);k++){const y=PY-2.45+k*.29,x=e*(A0+.8);bx('alu',F,Math.min(x,x+e*(k%2?.24:.16)),Math.max(x,x+e*(k%2?.24:.16)),...(s>0?[4.8,13.3]:[-13.3,-4.8]),y,LO?PY+.2:y+.29,k%2?FC:FC.map(v=>v*.82))}
 if(up.arch){MHALL(T,st,R);
  // rooms clad in steel at the far end of both platforms, seen from the street as a silver box; plain rooms under the hall
  for(const s of[-1,1]){const q=(p,r)=>s>0?[p,r]:[-r,-p],a=A0-3,f=s>0?no(a,8.6):so(a,-8.6);bx('metal',F,A0-5.8,A0-.1,...q(8.6,12.5),PY,PY+3.15,[.5,.485,.45]);hit(A0-5.9,A0,...q(8.6,12.5),PY,PY+3.2);for(const d of[-1.4,.9]){bx('plain',f,d-.5,d+.5,0,.03,PY,PY+2.15,[.42,.42,.4]);bx('metal',f,d+.32,d+.38,.03,.07,PY+.95,PY+1.15,DK)}
   bx('alu',F,A0,A0+3.4,...q(7.6,13.1),PY-2.4,PY+5.4,AL);if(!LO)for(let b=8;b<13;b+=.55)bx('alu',F,A0+3.4,A0+3.46,...q(b,b+.3),PY-2.2,PY+5.3,AL.map(v=>v*.88));const v=s>0?so(A0+1.7,13.12):no(A0+1.7,-13.12);bx('plain',v,-.6,.6,0,.05,PY+2.4,PY+3.7,[.3,.32,.32]);bx('plain',at(A0+3.42,s*10.3),-.7,.7,0,.08,PY+1.9,PY+3.6,[.24,.27,.28])}}
 else{
 // ==== the box: walls over the glass of the platforms, roof with a strip of light, frames at the ends
 {const W0=PY+3.3,n=Math.round(A0*2/6.6),w=A0*2/n;for(const s of[-1,1]){const f=s>0?so(0,13.1):no(0,-13.1),bb=(m,a0,a1,p,q,y0,y1,c)=>bx(m,F,a0,a1,...(s>0?[13.1+p,13.1+q]:[-13.1-q,-13.1-p]),y0,y1,c);
   bb('alu',-A0-.6,A0+.6,-.5,.1,W0-.1,W0+.55,WH);bb('alu',-A0-.6,A0+.6,-.5,.15,TOP-.9,TOP,WH);
   for(let i=0;i<n;i++){const a0=-A0+i*w,a1=a0+w,lv=o.louvre&&(i+(s>0?0:1))%3!==1;bb('alu',a0-.16,a0+.16,-.45,.3,PY,TOP-.2,WH);
    if(lv){bb('plain',a0+.16,a1-.16,-.3,-.2,W0+.5,TOP-.9,o.louvre.map(v=>v*.6));for(let y=W0+.6;y<TOP-1;y+=LO?.7:.32)bb('plain',a0+.16,a1-.16,-.2,.06,y,y+(LO?.4:.17),o.louvre);if(i%3===0)bb('plain',a0+.3,a0+2,.02,.1,PY+.05,W0,o.louvre)}
    else{put('glz',A(a0+.1,s*13,W0+.5),A(a1-.1,s*13,W0+.5),A(a1-.1,s*13,TOP-.9),A(a0+.1,s*13,TOP-.9),MKUV,GL,A(a0,s*30,PY));for(let k=1;k<4;k++)bb('metal',a0+w*k/4-.03,a0+w*k/4+.03,-.14,-.04,W0+.5,TOP-.9,SS);for(const y of[W0+2.2,W0+3.9])bb('metal',a0+.1,a1-.1,-.14,-.04,y-.03,y+.03,SS)}}
   bb('alu',A0-.16,A0+.16,-.45,.3,PY,TOP-.2,WH)}
  for(const[b0,b1]of[[-13.2,-1.8],[1.8,13.2]]){lid([-A0-.6,A0+.6,b0,b1],TOP,'rib',[.5,.52,.52],2);lid([-A0-.6,A0+.6,b0,b1],TOP-.35,'plainL',[.5,.51,.51],2,-1)}lid([-A0-.6,A0+.6,-1.8,1.8],TOP+.02,'glz',GL,2);for(let i=0;i<=n;i++)bx('alu',F,-A0+i*w-.14,-A0+i*w+.14,-13,13,TOP-.75,TOP-.3,WH);
  // glazed gable over the tracks, set back behind the frame
  for(const e of[-1,1]){const a=e*(A0-.3);for(let i=0;i<=8;i++)bx('metal',F,a-.06,a+.06,-12.8+i*3.2-.05,-12.8+i*3.2+.05,PY+7.3,TOP-.3,SS);put('glz',A(a,-12.8,PY+7.3),A(a,12.8,PY+7.3),A(a,12.8,TOP-.3),A(a,-12.8,TOP-.3),MKUV,GL,A(a+e*9,0,PY));bx('alu',F,a-.15,a+.15,-13,13,PY+7,PY+7.4,WH)}
  // frame: rounded corners, thin outside, white reveal
  const ring=(hw,y0,y1,r,k=LO?3:6)=>{const P=[];for(const[cx,cy,t]of[[hw-r,y1-r,0],[-hw+r,y1-r,1],[-hw+r,y0+r,2],[hw-r,y0+r,3]])for(let i=0;i<=k;i++){const q=(t+i/k)*Math.PI/2;P.push([cx+Math.cos(q)*r,cy+Math.sin(q)*r])}return P},O=ring(13.7,PY-2.75,TOP+.45,o.round),I=ring(13.05,PY-.1,TOP-.35,Math.max(.1,o.round-.7));
  for(const e of[-1,1]){const x0=e*(A0-1.2),x1=e*(A0+1.9),L=O.length;for(let i=0;i<L;i++){const j=(i+1)%L,[p,q,u,v]=[O[i],O[j],I[i],I[j]],low=p[1]<PY&&q[1]<PY,c=o.frame;
    {const cap=(p,q,v,u)=>put('plain',A(x1,...p),A(x1,...q),A(x1,...v),A(x1,...u),MKUV,c,A(x1+e*9,0,PY+4));if(low&&Math.abs(p[0]-q[0])>15){/* the sill: low between the tracks' walls */const W=[...[p,q].sort((a,b)=>a[0]-b[0])],y=W[0][1],z=Math.max(u[1],v[1]),D=PY-1.53;cap([W[0][0],y],[-4.75,y],[-4.75,z],[Math.min(u[0],v[0]),z]);cap([4.75,y],[W[1][0],y],[Math.max(u[0],v[0]),z],[4.75,z]);cap([-4.75,y],[4.75,y],[4.75,D],[-4.75,D])}else cap(p,q,v,u)}if(p[0]!==q[0]||p[1]!==q[1]){put('plain',A(x0,...p),A(x1,...p),A(x1,...q),A(x0,...q),MKUV,c.map(v=>v*.92),A((x0+x1)/2,p[0]*3,PY+4+(p[1]-PY-4)*3));if(!low)put('plain',A(x0,...u),A(x1,...u),A(x1,...v),A(x0,...v),MKUV,WH,A((x0+x1)/2,0,PY+4))}}
   // open way for the tracks through the sill of the frame
   for(const b of[-4.75,4.75])bx('metal',F,Math.min(x1,x1-e*.2),Math.max(x1,x1-e*.2),b-.08,b+.08,PY-.1,PY+1.1,SS);for(const s of[-1,1])put('glz',A(x1-e*.1,s*4.8,PY),A(x1-e*.1,s*12.9,PY),A(x1-e*.1,s*12.9,PY+1.1),A(x1-e*.1,s*4.8,PY+1.1),MKUV,GL,A(x1+e*9,0,PY));MTRP.gate(bx,'plain',F,Math.min(x1,x0),Math.max(x1,x0),-13,13,PY-.35,PY-.05,CC1,PY-1.5)}}
 // rooms clad in steel at the ends of both platforms
 for(const e of[-1,1])for(const s of[-1,1]){const p=s>0?[8.6,12.5]:[-12.5,-8.6],[a0,a1]=e>0?[A0-7,A0-.3]:[-A0+.3,-A0+7],f=s>0?no((a0+a1)/2,8.6):so((a0+a1)/2,-8.6);bx('metal',F,a0,a1,...p,PY,PY+3.15,[.5,.485,.45]);hit(a0-.1,a1+.1,...p,PY,PY+3.2);for(const d of[-1.6,1.2]){bx('plain',f,d-.5,d+.5,0,.03,PY,PY+2.15,[.42,.42,.4]);bx('metal',f,d+.32,d+.38,.03,.07,PY+.95,PY+1.15,DK)}}
 // ==== 4th floor: hall over the tracks
 const LFT=[-1,1].map(s=>s>0?[T1-4.6,T1-2,9,11.6]:[T1-4.6,T1-2,-11.6,-9]);floor([T0,T1,-12.6,12.6],Y4,LFT,.7);slats(T0,T1,-12.7,12.7,TOP-1.2);
 for(const s of[-1,1]){glaze(T0,T1,s*12.6,Y4,Y4+1.3,s,3.3);for(const a of[T0+.6,T0+6.6,T1-7]){rod('plain',A(a,s*11.95,PY),A(a,s*11.95,TOP-1),.24,WH,LO?6:10);for(const y of[PY,Y4])hit(a-.25,a+.25,...(s>0?[11.7,12.2]:[-12.2,-11.7]),y,y+3)}rail([T1,s*8],[T1,s*8.4],Y4);rail([T1,s*11.4],[T1,s*12.6],Y4)}
 rail([T1,-6.8],[T1,6.8],Y4);cross(T1,-6.6,6.6,Y4+1.3,TOP-1.2,2.2);bx('alu',F,T0-.3,T0,-12.8,12.8,Y4-.8,TOP-1,AL);hit(T0-.35,T0+.05,-12.7,12.7,Y4,Y4+3);bx('alu',F,T1-.1,T1+.1,-6.7,6.7,Y4-.8,Y4,AL);
 {const N=nav('月台 1','往 北屯總站 Beitun Main'),M=nav('月台 2','往 高鐵臺中站 HSR Taichung');for(const[b,d]of[[7.4*R,N],[-7.4*R,M]]){bx('metal',F,T1-1.6,T1-1.3,b-1.9,b+1.9,Y4+2.4,Y4+2.95,DK);sign(bk(T1-1.61,b),-1.85,1.85,Y4+2.42,Y4+2.92,.01,d,60);for(const e of[-1.6,1.6])rod('metal',A(T1-1.45,b+e,Y4+2.95),A(T1-1.45,b+e,TOP-1.2),.025,STL,4)}
  sign(at(T0+.01,0),-3,3,Y4+2,Y4+2.6,.02,nav(st.n,'穿越層　Crossover'),60);m.board(T0+9,0,Y4,'b')}
 }
 for(const E of o.ents)MENT(K,fr(E.side),st,E);
 // names on the box
 for(const e of[-1,1]){const f=e>0?at(A0+(up.arch?3.5:1.95),0):bk(-A0-1.95,0);if(!up.arch||e>0)sign(f,8.3,12.6,PY+.15,PY+1,up.arch?.03:-.05,nav('捷運',st.n),60)}
 for(const s of[-1,1]){const I=s>0?'B':'b',v=up.arch?up.foot+14:-A0+24;m.vend(v,s*12.4,PY,I,2);m.fire(A0-9,s*12.45,PY,I);m.help(up.foot+9,s*12.45,PY,I);m.clock(up.foot+3,s*7.8,PY+2.6,PY+3.3)}
 // no street trees or houses through it
 treeBlock([[-A0-3,-14.5],[A0+3,-14.5],[A0+3,14.5],[-A0-3,14.5]].map(p=>xz(...p)));
 const e=fr(o.ents[0].side),q=[20,18];HZP.push(['捷運'+st.n+'站',o.text,[e.o[0]+q[0]*e.u[0]+q[1]*e.n[0],PY+1,e.o[1]+q[0]*e.u[1]+q[1]*e.n[1]],o.cam,62]);K.done(.35)};
// bridge with the ticket gates, and the entrance building. e0…e1, b0…back: what is built here; S: near edge of the stairs, foot, top: their ends as if one came in at e1; d = -1: the way in is at e0 instead; rm: closed rooms behind the front at the other end
const MENT=(K,F,st,E)=>{const T=MSTT(K,F),{LO,AT,A,xz,so,no,at,bk,free,cross,floor,slats,room,wall,hit,lid,rail,glaze,flight,escal,shaft,bx,put,rod,sign,text,hx}=T,{nav}=MTRP,{AL,DK,CC1,SS,WH,PALE,STL,GL}=MCOL,GY=MGY,PY=20.4+st.d,m=STDT(K,F),
 rel=st.up.rev?-1:1,g=E.side===rel?st.up.gap:st.up.gapB.map(v=>-v).reverse(),{e0,e1,b0,S:SB,back,foot,top:tp,d=1,rm=6}=E,[G0,G1]=g,RB=SB+7.5,B1=b0,TOPG=PY+3.7,Z=a=>d>0?a:e0+e1-a,J=(p,q)=>d>0?[p,q]:[Z(q),Z(p)];
 floor([G0,G1,12.6,B1],PY,[],1);for(const a of[G0,G1]){const e=a===G0?-.15:.15,p=[Math.min(a,a+e),Math.max(a,a+e)];bx('alu',F,...p,12.9,B1,PY-1.6,PY+.9,AL);bx('alu',F,...p,12.9,B1,PY+3.4,PY+4.5,AL);cross(a,12.7,B1,PY+.9,PY+3.5,2.2);hit(a-.12,a+.12,12.6,B1,PY,PY+3)}
 bx('alu',F,G0-.2,G1+.2,12.6,B1+.2,PY+4.3,PY+4.6,AL);slats(G0+.1,G1-.1,12.6,B1,PY+3.4);
 if(E.trim)for(const a of[G0-.32,G1+.22]){bx('plain',F,a,a+.1,13.4,B1,PY-1.75,PY-1.35,E.trim)}
 {const Gb=(12.6+B1)/2+.4,g0=G0+1.6,gate=a=>{const g=so(a,Gb);bx('metal',g,-.13,.13,-.8,.8,PY,PY+1,SS);bx('plain',g,-.14,.14,-.8,.8,PY+1,PY+1.1,DK);for(const s of[-1,1])put('plain',AT(g,s*.15,0,PY+.35),AT(g,s*.46,0,PY+.55),AT(g,s*.46,0,PY+.85),AT(g,s*.15,0,PY+.95),MKUV,hx(0xc21f2c),AT(g,0,-5,PY+.5));for(const d of[-.81,.81])bx('lamp',g,-.09,.09,d-.01,d+.01,PY+.45,PY+.65,hx(0x3fd06a));hit(a-.17,a+.17,Gb-.82,Gb+.82,PY,PY+1.3)};
  for(let i=0;i<7;i++)gate(g0+i*1.05);bx('metal',F,G0,g0-.1,Gb-.05,Gb+.05,PY,PY+1.1,SS);hit(G0,g0-.15,Gb-.1,Gb+.1,PY,PY+1.3);const p=g0+6.45;bx('metal',F,p,G1,Gb-.05,Gb+.05,PY+1,PY+1.1,SS);put('glz',A(p,Gb,PY+.1),A(G1,Gb,PY+.1),A(G1,Gb,PY+1),A(p,Gb,PY+1),MKUV,GL,A(p,0,PY));hit(p,G1,Gb-.1,Gb+.1,PY,PY+1.3);
  // glass booth of the information desk beside the gates
  {const q=G1-3.4;for(const b of[Gb-1.5,Gb+1.5])put('glz',A(q,b,PY+1),A(G1-.4,b,PY+1),A(G1-.4,b,PY+2.5),A(q,b,PY+2.5),MKUV,GL,A(q,b*3,PY));bx('plainL',F,q,G1-.4,Gb-1.5,Gb+1.5,PY,PY+1,WH);bx('alu',F,q-.05,G1-.3,Gb-1.55,Gb+1.55,PY+2.5,PY+2.9,AL);hit(q-.1,G1,Gb-1.6,Gb+1.6,PY,PY+2.6);sign(so((q+G1)/2,Gb+1.56),-1.3,1.3,PY+2.53,PY+2.87,.02,text('詢問處 Information',{bg:'#4a4d4a',sz:.7}),70)}
  const mid=g0+3.4;bx('metal',F,mid-3.8,mid+3.8,Gb-.35,Gb+.35,PY+2.42,PY+3.03,DK);sign(so(mid,Gb+.36),-3.6,3.6,PY+2.45,PY+3,.01,nav('月台','1 往北屯總站　2 往高鐵臺中站'),60);sign(no(mid,Gb-.36),-3.6,3.6,PY+2.45,PY+3,.01,nav(E.no||'出口 1',E.exit),60);
  const g=(G0+G1)/2;bx('metal',F,g-3,g+3,12.2,12.5,PY+2.6,PY+3.1,DK);sign(so(g,12.51),-2.9,2.9,PY+2.62,PY+3.08,.01,nav('月台 1・2','2 月台請上 4 樓穿越層'),60);m.tact(g0+2.9,g0+3.5,12.8,SB-.6,PY+.013)}
 if(E.truss)for(const a of[G0,G1]){const n=Math.max(2,Math.round((B1-12.7)/3.6));for(let i=0;i<n;i++){const b=12.7+(B1-12.7)*i/n,c=b+(B1-12.7)/n;rod('metal',A(a,b,i%2?PY+3.5:PY+.9),A(a,c,i%2?PY+.9:PY+3.5),.09,SS,6)}}
 // ==== entrance building. 3rd floor: hall towards the bridge, behind it the stairs
 const HO=[...J(tp,foot+1.4),SB,RB],LG=[...J(e1-4.2,e1-1.6),SB-3.4,SB-.8];floor([e0,e1,b0,RB],PY,[HO,LG],.85);
 rail([Z(tp),SB],[Z(foot+1.4),SB],PY);rail([Z(foot+1.4),SB],[Z(foot+1.4),RB],PY);shaft(...LG,[GY,PY],-d,TOPG-.2);
 escal(Z(foot),Z(tp),SB+.4,SB+1.6,GY,PY);escal(Z(foot),Z(tp),SB+2.1,SB+3.3,GY,PY);flight(Z(foot),Z(tp),SB+3.9,SB+7.1,GY,PY,[.38,.38,.37],AL);
 slats(e0+.2,e1-.2,b0+.1,RB-.1,TOPG-.35);for(const r of E.rooms||[])room(...r,PY,TOPG);
 room(e0+.1,e1-.1,RB,back-.1,GY,TOPG);room(...J(e0+.1,tp+7),SB,RB,GY,3.9);room(...J(e0+.1,e0+rm),b0+1.2,SB,GY,PY-1);
 {const w=no(0,RB-.01);for(const[a,t,c]of[[-Z(tp-3.2),'男','#2566ad'],[-Z(tp-1.4),'女','#c23a55']]){/* doors beside the landing */bx('plain',w,a-.5,a+.5,0,.03,PY,PY+2.2,DK);sign(w,a-.35,a+.35,PY+2.35,PY+2.75,.03,text(t,{bg:c,sz:.7}),70)}
  // ticket machines on the end wall of the hall
  const f=E.tix!=null?so(E.tix,b0+.4):(d>0?bk:at)(Z(e1-.35),(b0+SB-3.4)/2-.2);bx('plain',f,-2.4,2.4,0,.4,PY,PY+.05,DK);bx('lamp',f,-2.4,2.4,0,.12,PY+2.35,PY+2.8,[.75,1,.92]);sign(f,-2.3,2.3,PY+2.38,PY+2.77,.125,text('售票・加值  Tickets',{bg:'#e6f4ee',fg:'#1f6b52',sz:.6}),70);for(let i=0;i<3;i++){const x=-1.6+i*1.6;bx('plain',f,x-.55,x+.55,0,.5,PY,PY+2,DK);sign(f,x-.48,x+.48,PY+.2,PY+1.95,.51,(k,w,h)=>{k.fillStyle='#e8ebe8';k.fillRect(0,0,w,h);k.fillStyle='#6fa03a';k.fillRect(0,0,w,h*.13);k.fillStyle='#1d3f5a';k.fillRect(w*.12,h*.2,w*.76,h*.3);k.fillStyle='#2a2d30';k.fillRect(w*.15,h*.58,w*.3,h*.05);k.fillRect(w*.2,h*.78,w*.6,h*.1);k.fillStyle='#fff';k.font=`bold ${h*.075}px sans-serif`;k.textAlign='center';k.fillText('售票加值機',w/2,h*.09)},80)}if(E.tix!=null)hit(E.tix-2.5,E.tix+2.5,b0,b0+1,PY,PY+2);else hit(...J(e1-.95,e1),b0,SB-3.6,PY,PY+2);
  const x=Z(tp-.4);bx('metal',F,x-.15,x+.15,SB+.3,RB-.2,PY+2.5,PY+3.02,DK);sign((d>0?bk:at)(x-.16*d,(SB+RB)/2),-3.1,3.1,PY+2.52,PY+3,.01,nav(E.no||'出口 1',E.exit),60);m.clock(Z((e0+tp)/2+1),SB-1,PY+2.6,PY+3.3);m.tact(...J(tp-1,tp-.6),SB-1.4,RB-.4,PY+.013);
  // ground: sign over the way up, tactile strip
  bx('metal',F,...J(foot+.9,foot+1.2),SB+.2,RB-.2,GY+3.3,GY+3.85,DK);for(const b of[SB+.5,RB-.5])rod('metal',A(Z(foot+1.05),b,GY+3.85),A(Z(foot+1.05),b,PY-1),.03,STL,4);sign((d>0?at:bk)(Z(foot+1.21),(SB+RB)/2),-2.9,2.9,GY+3.32,GY+3.83,.01,(k,w,h)=>{k.fillStyle='#2b2d2c';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.62}px sans-serif`;k.fillText('↑　月台',w*.44,h*.48);k.font=`${h*.26}px sans-serif`;k.fillText('PLATFORM',w*.72,h*.55)},70);m.tact(...J(foot+.7,foot+1.1),SB+.4,RB-.4,GY+.02);m.tact(...J(foot+.7,foot+1.1),b0-1,SB+.4,GY+.02)}
 // what stands in the hall (ESTIMATED): lit pictures on the wall beside the toilets, benches and plants under the windows, a map, columns off the way between bridge and stairs
 {const q0=[(G0+G1)/2-3,b0],q1=[Z(tp-1),SB-1],far=(a,b)=>{const dx=q1[0]-q0[0],dz=q1[1]-q0[1],t=Math.max(0,Math.min(1,((a-q0[0])*dx+(b-q0[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(a-q0[0]-dx*t,b-q0[1]-dz*t)},clear=(a,b,r)=>a>e0+r&&a<e1-r&&!(E.rooms||[]).some(q=>a>q[0]-r&&a<q[1]+r&&b>q[2]-r&&b<q[3]+r)&&!(a>LG[0]-r-1.6&&a<LG[1]+r+1.6&&b>LG[2]-r-1&&b<SB);
  for(let i=0,a=tp-6.2;i<6&&a>e0+2.4;i++,a-=4.6)if(clear(Z(a),RB-.3,1.9))m.cab(['w1','w2'][i%2],Z(a),RB-.12,PY+.95,3,1.45,'B',.1,DK,.05);
  for(let i=0,a=e0+2.2;a<e1-1.5;a+=3.1,i++){if(a>G0-1.4&&a<G1+1.4||!clear(a,b0+.9,1.2)||E.tix!=null&&Math.abs(a-E.tix)<4.2||Math.abs(a-Z(e1))<2)continue;if(i%3===2){bx('plain',F,a-.7,a+.7,b0+.45,b0+1,PY,PY+.55,[.5,.49,.46]);for(let j=0;j<(LO?3:9);j++){const x=a-.55+1.1*zh(i,j,51),z=b0+.55+.35*zh(i,j,52),h=.3+.45*zh(i,j,53);bx('plain',F,x-.14,x+.14,z-.12,z+.12,PY+.5,PY+.5+h,hx([0x2f5a2a,0x47702f,0x5d8438][j%3]))}}
    else{bx('plain',F,a-1,a+1,b0+.5,b0+.95,PY+.4,PY+.46,hx(0x9a7448));for(const e of[-.8,.8])bx('metal',F,a+e-.04,a+e+.04,b0+.55,b0+.9,PY,PY+.4,SS)}hit(a-1,a+1,b0+.4,b0+1,PY,PY+.6)}
  const bm=(b0+SB)/2;if(SB-b0>7.5){for(let a=Math.ceil((e0+3)/9)*9;a<e1-3;a+=9)for(const b of SB-b0>18?[b0+(SB-b0)/3,b0+(SB-b0)*2/3]:[bm])if(clear(a,b,.8)&&far(a,b)>2){bx('plainL',F,a-.4,a+.4,b-.4,b+.4,PY,TOPG-.3,[.6,.61,.6]);bx('metal',F,a-.42,a+.42,b-.42,b+.42,PY,PY+.12,DK);hit(a-.45,a+.45,b-.45,b+.45,PY,PY+3)}
   const x=Z(e1-9);if(clear(x,bm,1.5)&&far(x,bm)>2)m.board(x,bm,PY,'a')}}
 // ground of the lobby and columns; the walls outside
 lid([e0,e1,b0,RB],GY+.006,'floorL',[.3,.3,.295],2.4);for(const a of E.cols)for(const b of[b0+.5]){bx('plain',F,a-.4,a+.4,b-.4,b+.4,0,PY-.8,PALE);hit(a-.45,a+.45,b-.45,b+.45,0,4)}
 E.skin({...T,wall,PY,GY,TOPG,b0,e0,e1,SB,RB,back,foot,tp,d,Z,J,PALE,WH,DK,AL,SS,GL,STL,CC1,G0,G1,E,st,XB:(p,r)=>d>0?[back-r,back-p]:[p-b0,r-b0]});
 // green pillar of the station
 {const[a,b]=E.pillar,f=bk(a,b);if(free(a,b,.5)){bx('plain',f,-.55,.55,-.13,.13,GY,GY+4.4,hx(0x7dbb4a));bx('plain',f,-.6,.6,-.18,.18,GY,GY+.2,DK);hit(a-.3,a+.3,b-.6,b+.6,0,4.4);for(const g of[f,at(a,b)]){sign(g,-.42,.42,GY+3.35,GY+4.2,.135,(k,w,h)=>{k.fillStyle='#fff';k.fillRect(0,0,w,h);k.strokeStyle='#1f7a45';k.lineWidth=w*.13;k.beginPath();k.arc(w*.42,h*.5,w*.24,.9,5.4);k.stroke();k.strokeStyle='#79b52c';k.beginPath();k.arc(w*.58,h*.5,w*.24,4,8.6);k.stroke()},90);sign(g,-.3,.3,GY+.7,GY+3.1,.135,text(st.n+'站',{v:true,sz:.8}),90)}}}
 for(const r of[[G0,G1,14,B1],[e0-.5,e1+.5,b0-.5,back]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(G0+3,B1+1,Z(e1-6),SB-2,PY);n(Z(e1+3),b0+2,Z(foot+2),SB+3,GY)}};

// ---- outside of an entrance building: panels with joints, a band of windows round the hall on the 3rd floor, open at the ground where one walks in. q: what MENT hands to skin(); H1: roof; c, j: colours; mid, top: windows in the front below and above the hall [x0, x1, y0, y1]
// (x from e1 back to e0), end, far, back: windows of the other walls (x from the left as seen from outside); lo: colour of the lower part. Returns the frames of the walls
const MSHL=(q,o)=>{const{wall,xz,no,so,at,bk,lid,bx,hit,PY,GY,b0,e0,e1,SB,RB,back,rm=6,d,G0,G1,WH,F,E}=q,{H1,c=q.PALE,j=[.45,.46,.45],lo=c,mid=[],top=[],end=[],far=[],back:bw=[]}=o,L=e1-e0,M=back-b0,fr=no(e1,b0),ea={o:xz(e1,back),u:at(0,0).u,n:at(0,0).n},we=bk(e0,b0),ba=so(e0,back),IN=d>0?ea:we,FA=d>0?we:ea,XB=(p,r)=>d>0?[back-r,back-p]:[p-b0,r-b0],jn=[e1-G1,e1-G0],R=E.rm||rm,
  up=(f,l,y0,y1,H,s,a=c)=>wall(f,l,y0,y1,H,s,a,j);
 up(fr,L,4.5,PY-1,mid,true,lo);const W3=l=>l>2.6?[[.5,l-.5,PY+.9,PY+3]]:[];if(jn[0]>.05)up(fr,jn[0],PY-1,PY+3.4,W3(jn[0]));if(L-jn[1]>.05)up({...fr,o:xz(e1-jn[1],b0)},L-jn[1],PY-1,PY+3.4,W3(L-jn[1]));if(H1>PY+3.5)up(fr,L,PY+3.4,H1,top,true);hit(G1,e1,b0-.1,b0+.15,PY,PY+3);hit(e0,G0,b0-.1,b0+.15,PY,PY+3);
 up(IN,M,4.5,PY-1,[],true,lo);up(IN,M,PY-1,H1,[[...XB(b0+.6,SB-.4),PY+.9,PY+3],...end]);{const[x0,x1]=XB(RB,back);up({...IN,o:[IN.o[0]+IN.u[0]*x0,IN.o[1]+IN.u[1]*x0]},x1-x0,GY,4.5,[],false,lo);const X=d>0?e1:e0;hit(X-.15,X+.15,b0,RB,PY,PY+3);hit(X-.15,X+.15,RB,back,0,4)}
 up(FA,M,GY,H1,far,true);{const X=d>0?e0:e1;hit(X-.1,X+.1,b0,back,0,PY+4)}up(ba,L,GY,H1,bw,true);up({...fr,o:xz(d>0?e0+R:e1,b0+1.2)},R,GY,PY-1,[],false,lo);bx('plain',F,...(d>0?[e0+R-.1,e0+R]:[e1-R,e1-R+.1]),b0+1.2,SB,GY,PY-1,lo);
 lid([e0,e1,b0,back],H1-.6,'rib',[.5,.52,.51],2);if(!o.flat)for(const[f,l]of[[fr,L],[ea,M],[we,M],[ba,L]])bx('alu',f,0,l,-.35,.12,H1-.1,H1+.25,WH);
 return{fr,ea,we,ba,IN,FA,XB,L,M,c}},
// sign over the way in
MSGN=(q,f,x,y,no,t,w=3.4)=>{const{sign,bx,DK}=q;sign(f,x-w,x+w,y,y+.95,.12,MTRP.nav(no,t),70);bx('metal',f,x-w-.1,x+w+.1,-.05,.1,y-.08,y+1.03,DK)},
// paving between the road and the building
MPAV=(q,a0,a1,b0,b1,c=[.4,.395,.38],s=3)=>{const{lid,xz,GY}=q;for(let a=a0;a<a1;a+=s)for(let b=b0;b<b1;b+=s){const e=Math.min(b+s,b1),f=Math.min(a+s,a1);if(![[a,b],[f,b],[a,e],[f,e]].some(p=>roadsAt(...xz(...p),.5)))lid([a,f,b,e],GY,'pavr',zh(a,b,736)<.15?c.map(v=>v*1.13):c,1.6)}},
// planted wall on f, outline P; rc: colour of the ring round it
MPLT=(q,f,P,rc,n=260,col=[0x39471f,0x4a5a22,0x2c3a1a,0x5a7a2c,0x6a4a3a])=>{const{K,bx,hx,LO,rod,AT}=q,X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);K.poly('plain',f,P,.06,[.1,.13,.05],1);if(rc)P.forEach((p,i)=>{const e=P[(i+1)%P.length];rod('plain',AT(f,p[0],.16,p[1]),AT(f,e[0],.16,e[1]),.2,rc,5)});for(let i=0,k=0,N=LO?n*.3:n;i<N*4&&k<N;i++){const x=x0+(x1-x0)*zh(i,1,611),y=y0+(y1-y0)*zh(i,2,611);if(!inPoly(x,y,P))continue;k++;const r=.16+.28*zh(i,3,611);bx('plain',f,x-r,x+r,.05,.16+.22*zh(i,4,611),y-r*.55,y+r*.55,hx(col[i%5]))}},
MRING=(x,y,rx,ry=rx,n=20)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*rx,y+Math.sin(i/n*Math.PI*2)*ry]),
// upright fins on a wall
MFIN=(q,f,x0,x1,y0,y1,st,c,d=.35,w=.07)=>{for(let x=x0;x<=x1+.01;x+=st*(q.LO?2:1))q.bx('plain',f,x-w,x+w,0,d,y0,y1,c)};

// ==== the viaduct of the whole line, and nothing taller than a hedge below it on 文心路 and 北屯路
// one kit for every 500 m, so that what is behind the camera or far away is not drawn
if(MRT){const L=[landmarkKit()],K={...L[0]},{P,N}=MLIN;let cur=L[0],len=0;const D=P.map((p,i)=>len+=i?Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0);for(const f of['put','rod','ext','bx','lathe'])K[f]=(...a)=>cur[f](...a);K.at=i=>{const j=Math.floor(D[i]/500);cur=L[j]||(L[j]=landmarkKit())};
 MTRP.viaduct(K,MLIN);for(const k of L)if(k)k.done(.35);for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],n=N[i];if(q[1]<-1600||q[0]<-5230)treeBlock([[p[0]-n[1]*5,p[1]+n[0]*5],[q[0]-n[1]*5,q[1]+n[0]*5],[q[0]+n[1]*5,q[1]-n[0]*5],[p[0]+n[1]*5,p[1]-n[0]*5]])}if(MLIN.skip)console.log('metro: no room for piers near',JSON.stringify(MLIN.skip))}
