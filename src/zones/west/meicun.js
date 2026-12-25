// ---------- 美村綜合服務園區 (opened 3 September 2026 on the ground of the 聯勤招待所 of 1962) ----------
// Known: outline and four storeys (OpenStreetMap, city reports); from a press photo of the opening day the copied white gate wall with the old name, its thin canopy and the double door, the very wide dark grey eave above it,
// dark grey cladding, a white tower behind, light paving, and an old wall of hollow blocks with a concrete coping beside a timber deck with mesh railings. More than 80 trees stand on the ground.
// Estimated: which side the gate faces (taken: 美村路), heights, set-backs of the upper storeys, all windows, place of the old wall and deck, planting. It cannot be entered.
if(WMEC){const K=landmarkKit(),{AT,bx,put,rod,face,sub,sign,text,open,wall,ext,lathe}=K,LO=QN==='low',Q=WMEC.b,F=face([-1901.3,-1696.7],[-1875.6,-1752.9],[-1900,-1730]),L=F.L,
 DG=[.1,.105,.115],DG2=[.15,.155,.165],WH=[.78,.78,.75],FR=[.05,.055,.06],WD=K.hx(0x9a5f3a),xz=(a,b)=>{const p=AT(F,a,b,0);return[p[0],p[2]]},under=q=>fillPoly(q,.115,'plain',C(0x8a8a86)),H1=8.6,H2=16.6;
 const ab=q=>{const x=q[0]-F.o[0],z=q[1]-F.o[1];return[x*F.u[0]+z*F.u[1],x*F.n[0]+z*F.n[1]]},P=Q.map(ab),A0=Math.min(...P.map(p=>p[0]));
 const flip=ab([-1901.3,-1696.7])[0]>30,ax=a=>flip?L-a:a;// a counted from the north end
 // walls of one volume: panels, window bands per storey
 const block=(R,y0,y1,fl,col,skip)=>{const W=R.map(([a,b])=>xz(ax(a),b)),c=[W.reduce((s,q)=>s+q[0],0)/W.length,W.reduce((s,q)=>s+q[1],0)/W.length];
  W.forEach((p,i)=>{const q=W[(i+1)%W.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.5)return;let G=face(p,q,c);const m=[(p[0]+q[0])/2+G.n[0]*.4,(p[1]+q[1])/2+G.n[1]*.4];if(inPoly(m[0],m[1],W))G=face(p,q,[m[0]+G.n[0]*3,m[1]+G.n[1]*3]);
   const h=[],n=Math.floor((l-1)/4.4),w=(l-1)/Math.max(1,n),fh=(y1-y0)/fl;if(l>5)for(let f=0;f<fl;f++)for(let k=0;k<n;k++){const u=.5+w*(k+.5);if(skip&&skip(G,u,f)||zh(k+f*7,i,301)<.14)continue;const tall=f===0&&y0<1;h.push(open(G,{c:u,w:w-1.1,y0:y0+f*fh+(tall?.5:1),h:tall?2.7:fh-1.7,cols:LO?1:3,rows:tall?2:1,fc:FR,d:.28,rev:DG2}))}
   wall('ashlar',G,0,l,y0,y1,0,h,col);if(!LO)for(let f=1;f<=fl;f++)bx('plain',G,0,l,0,.05,y0+f*fh-.22,y0+f*fh-.12,DG);
   bx('plain',G,-.1,l+.1,-.35,.12,y1,y1+.9,DG2)});K.flat('plain',W,y1+.05,3,[.4,.4,.38])};
 const gate=(G,u,f)=>Math.abs(G.n[0]-F.n[0])<.05&&Math.abs(G.n[1]-F.n[1])<.05&&f===0&&(()=>{const p=AT(G,u,0,0),a=ax(ab([p[0],p[2]])[0]);return a>18&&a<36})();
 block(P.map(([a,b])=>[ax(a),b]),0,H1,2,DG,gate);
 block([[8,-6],[L-.4,-6],[L-.4,-26],[26.5,-26],[26.5,-21.5],[8,-21.5]],H1+.05,H2,2,[.36,.365,.37]);
 solidBlock(Q,H1);treeBlock(Q);under(Q);
 // the white tower and the stair head
 const X=(a0,a1)=>[Math.min(ax(a0),ax(a1)),Math.max(ax(a0),ax(a1))];{const[a,b]=X(12,18.5);bx('ashlar',F,a,b,-12,-4.5,H1,20.4,WH);bx('plain',F,a-.1,b+.1,-12.1,-4.4,20.4,20.7,DG2);if(!LO)for(let y=H1+1.6;y<19;y+=1.5)bx('plain',F,a-.01,b+.01,-12.01,-4.49,y,y+.04,[.55,.55,.53])}{const[a,b]=X(44,53);bx('rib',F,a,b,-18,-11,H2,H2+3,[.5,.51,.52])}
 // the wide eave: a slab whose underside rises outwards, on two wall slices
 {const[a0,a1]=X(12,46),G=sub(F,0,0,1),prof=[[-2,7.1],[6.2,8.5],[6.2,9.2],[-2,9.2]];ext('plain',G,prof,-a1,-a0,DG2);for(const a of[13,45]){const[e,f]=X(a,a+.6);bx('ashlar',F,e,f,-.05,4.2,0,7.9,DG);ocol(K.wf(F),e,f,0,4.2,0,7)}if(!LO)for(let i=0;i<8;i++){const a=X(15+i*4.1,15.2+i*4.1);put('lamp',AT(F,a[0],2.6,7.84),AT(F,a[1],2.6,7.84),AT(F,a[1],2.9,7.89),AT(F,a[0],2.9,7.89),MKUV,[1,.94,.8],AT(F,a[0],2.6,12))}}
 // copy of the old gate: white wall with coping, name, thin canopy, double door, two plaques
 {const[a0,a1]=X(20.5,34),m=(a0+a1)/2-1.6,b=1.3,GY=[.42,.43,.42];const h=[open(F,{c:m,w:2.5,y0:.1,h:2.55,b,d:.5,cols:2,rows:1,fc:FR,rev:WH})];wall('ashlar',F,a0,a1,0,5.3,b,h,WH);bx('ashlar',F,a0,a0+.4,0,b,0,5.3,WH);bx('ashlar',F,a1-.4,a1,0,b,0,5.3,WH);bx('ashlar',F,a0-.18,a1+.18,-.2,b+.2,5.3,5.62,WH);bx('plain',F,a0+.3,a1-.3,b,b+.06,4.95,5.02,GY);
  bx('ashlar',F,m-3.4,m+3.4,b,b+2.7,3.1,3.42,WH);bx('plain',F,m-3.3,m+3.3,b+.1,b+2.6,3.04,3.1,[.7,.7,.68]);for(const s of[-1,1]){bx('ashlar',F,m+s*1.9-.22,m+s*1.9+.22,b,b+.5,0,3.1,WH);bx('gold',F,m+s*2.75-.35,m+s*2.75+.35,b,b+.05,1.3,1.8,s<0?K.hx(0x9a7430):[.2,.2,.2])}
  sign(F,a0+1.5,a1-1.5,3.85,4.75,b+.03,text('聯勤台中招待所',{fg:'#6d7371',f:K.SERIF,sz:.8,wt:'normal'}),70);ocol(K.wf(F),a0,a1,0,b+.1,0,5)}
 {const[a,b]=X(37,43.5);sign(F,a,b,5.6,6.6,.06,text('美村綜合服務園區',{fg:'#e8e6de',sz:.8}),80)}
 // paved forecourt with joints, path to 美村路
 {const f=(a0,a1,b0,b1)=>{const[a,b]=X(a0,a1),q=[[a,b0],[b,b0],[b,b1],[a,b1]].map(p=>xz(...p)).filter(Boolean);K.flat('ashlar',q,.135,1.6,[.27,.27,.26]);under(q)};f(12,46,0,13);f(22,34,13,24);f(0,12,0,3);f(46,L,0,3)}
 // old wall of hollow blocks with a coping, timber deck and mesh railing on the south side of the forecourt
 {const[a0,a1]=X(47.5,60.5),b=6.5,GB=[.36,.35,.32];bx('ashlar',F,a0,a1,b,b+.3,0,2.9,GB);bx('plain',F,a0-.1,a1+.1,b-.1,b+.4,2.9,3.2,[.3,.295,.27]);ocol(K.wf(F),a0,a1,b,b+.3,0,3);if(!LO)for(let i=0;i<(a1-a0)/.5-1;i++)for(const y of[1.1,2.2])for(const s of[-.012,.302])bx('plain',F,a0+.15+i*.5,a0+.33+i*.5,b+s,b+s+.01,y,y+.14,[.07,.07,.065]);
  bx('plain',F,a0,a1,b-2.1,b-.2,.12,.2,WD);for(let i=0;!LO&&i<13;i++)bx('plain',F,a0+i*(a1-a0)/13,a0+i*(a1-a0)/13+.02,b-2.1,b-.2,.2,.204,[.12,.07,.04]);for(let i=0;i<=8;i++)bx('metal',F,a0+i*(a1-a0)/8-.03,a0+i*(a1-a0)/8+.03,b-2.16,b-2.1,.12,1.3,[.16,.11,.1]);bx('alu',F,a0,a1,b-2.15,b-2.11,.35,1.2,[.5,.51,.52]);bx('metal',F,a0,a1,b-2.18,b-2.08,1.25,1.31,[.16,.11,.1]);ocol(K.wf(F),a0,a1,b-2.2,b-2.05,0,1.3)}
 // name stone at the street, benches, lamps
 {const[a]=X(20,20),b=20;bx('ashlar',F,a-2,a+2,b-.3,b+.3,0,1.15,[.2,.2,.21]);sign(F,a-1.8,a+1.8,.35,.95,b+.32,text('美村綜合服務園區',{fg:'#f2efe6',sz:.8}),90);ocol(K.wf(F),a-2,a+2,b-.3,b+.3,0,1.2);for(const u of[14,42]){const p=xz(ax(u),9);parkBench(K,p[0],p[1],Math.atan2(F.u[1],F.u[0]))}for(const u of[21,35]){const p=xz(ax(u),16);parkLamp(K,...p)}}
 // trees: old ones along the edge, young ones by the forecourt
 {const S=WMEC.p,inn=(x,z,m)=>inPoly(x,z,S)&&lineDist(x,z,[...S,S[0]])>m,mine=[];for(let i=TREES.length;i--;)if(inPoly(TREES[i][0],TREES[i][1],S))TREES.splice(i,1);const X0=Math.min(...S.map(p=>p[0])),X1=Math.max(...S.map(p=>p[0])),Z0=Math.min(...S.map(p=>p[1])),Z1=Math.max(...S.map(p=>p[1]));
  for(let i=0;i<900&&mine.length<62;i++){const x=X0+(X1-X0)*zh(i,1,302),z=Z0+(Z1-Z0)*zh(i,2,302),[a,b]=ab([x,z]),u=ax(a);if(!inn(x,z,2.2)||u>10&&u<47&&b>-1&&b<17||u>19&&u<37&&b>0||u>45&&u<63&&b>0&&b<9.5||roadsAt(x,z,1.2)||mine.some(q=>Math.hypot(q[0]-x,q[1]-z)<4.6))continue;const s=.6+.35*zh(i,3,302),r=s*5;if([[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]].some(o=>inPlan(x+o[0],z+o[1])))continue;mine.push([x,z]);TREES.push([x,z,s,['camphor','banyan','luan'][zh(i,4,302)*3|0]])}}
 K.done(.3);
 HZP.push(['美村綜合服務園區','1962 年的聯勤台中招待所，曾是美軍俱樂部。2026 年 9 月改成親子館、托嬰中心和運動館，門口照原樣重做了舊招待所的白色門牆。',AT(F,ax(28),2,3),[F.n[0]*34+F.u[0]*14,13,F.n[1]*34+F.u[1]*14],46])}
