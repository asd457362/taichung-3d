// ---------- 中友百貨 (三民路三段): three towers A, B, C with the stair galleries between them, its car park, 春水堂人文茶館 ----------
// Known: outlines (OpenStreetMap), heights of every part (3D building model of the land survey), look after street photos of 2024 and 2025: pale metal panels with thin salmon lines, blue glass bands on the upper floors, red granite arcade, name on tower B, blue banners at the corners, open stair galleries between the towers.
// Estimated: height of the single storeys, backs of the towers, plant on the roofs, fronts of the car park.
if(NSITE&&NSITE.chung&&AREA.site('zones/north/chungyo.js')){const K=landmarkKit(),N=NCHK(K),{AT,put,bx,rod,lathe,ball,flat,sign,text,hx}=K,{quad,win,edges,under,rect,xz}=N,LO=QN==='low';
 // metal panels 2 m by 1 m, two rows of joints and now and then a short louvre
 if(!LMT.panel)LMT.panel=MKSTD({map:ctex(256,256,k=>{k.fillStyle='#e9e6df';k.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=226+zh(i,j,771)*20|0;k.fillStyle=`rgb(${v},${v-2},${v-7})`;k.fillRect(i*128+1,j*64+1,126,62)}k.fillStyle='rgba(70,64,58,.55)';for(let j=0;j<4;j++)k.fillRect(0,j*64,256,2);for(let i=0;i<2;i++)k.fillRect(i*128,0,2,256)}),roughness:.55,metalness:.15});
 const PN=[.9,.86,.79],SA=hx(0xcfa195),GR=hx(0x7d5148),GD=hx(0x5a3a34),BL=[.42,.66,.86],DK=[.06,.065,.07],AL=[.62,.65,.67],W=NSITE,H0=4.7,H1=9.4,FH=4.3;
 for(const L of[TREES,LAMPS])for(let i=L.length;i--;)if(inPoly(L[i][0],L[i][1],W.chung))L.splice(i,1);
 const shrink=(P,d)=>{const c=cen(P);return P.map(q=>{const x=q[0]-c[0],z=q[1]-c[1],l=Math.hypot(x,z);return[c[0]+x*(1-d/l),c[1]+z*(1-d/l)]})};
 // plaza paving under the arcades up to the pavement
 fillPoly(W.chung,.05,'yard');flat('ashlar',W.chung,.13,1.6,[.66,.6,.54]);under(W.chung);
 const SG={A:[],B:[],C:[]},tower=(P,H,key,k)=>{const E=edges(P),I=shrink(P,3.6),FN=Math.round((H-H1)/FH),h=(H-H1)/FN;solidBlock(I,H);treeBlock(P);
  // ground floor set back behind the columns
  for(const F of edges(I)){quad('plain',F,0,F.L,.13,H0,0,GD);const m=Math.max(1,Math.round(F.L/4.4));if(F.L>4)for(let i=0;i<m;i++){const a=F.L*i/m+.35,b=F.L*(i+1)/m-.35,t=zh(i,k,772);quad('glass',F,a,b,.35,3.7,.05,[1,1,1],[(t*4|0)/4,0,((t*4|0)+1)/4,1]);quad('lamp',F,a+.2,b-.2,.6,3.3,.03,t<.6?[.5,.42,.3]:[.36,.4,.42],MKUV);for(const c of[a,b,(a+b)/2])bx('metal',F,c-.04,c+.04,.04,.1,.35,3.7,AL)}}
  flat('plain',P,H0,3,[.72,.7,.66],-1);
  E.forEach((F,j)=>{const L=F.L,q=(a,b,y0,y1,o,c,m='plain')=>quad(m,F,a,b,y0,y1,o,c),back=!W.front(F),m=Math.max(1,Math.round(L/7.2));
   for(let i=0;i<=m;i++){const a=Math.min(L-.55,Math.max(.55,L*i/m));bx('ashlar',F,a-.55,a+.55,-1.2,-.02,.1,H0,GR);ocol(K.wf(F),a-.55,a+.55,-1.2,0,0,H0)}
   // granite storey with show windows
   bx('ashlar',F,0,L,-.6,.04,H0,H1,GR);bx('plain',F,-.05,L+.05,-.3,.2,H1-.25,H1,GD);bx('plain',F,-.05,L+.05,-.3,.16,H0-.12,H0+.1,GD);if(L>4)for(let i=0;i<m;i++){const a=L*i/m+.7,b=L*(i+1)/m-.7;q(a,b,H0+1.1,H1-.9,.06,[.62,.8,.84],'glass');for(const c of[a,b])bx('metal',F,c-.05,c+.05,.05,.12,H0+1.1,H1-.9,AL)}
   // panels, one salmon line per half storey, louvres
   quad('panel',F,0,L,H1,H,0,PN,[0,H1/4,L/4,H/4]);const up=Math.round(FN*.55);
   for(let f=0;f<FN;f++){const y=H1+f*h;if(f<up||L<4){for(const e of LO?[0]:[0,h/2])bx('plain',F,0,L,-.02,.05,y+e+.02,y+e+.2,SA);if(!LO&&L>8)for(let i=0;i<L/7;i++)if(zh(i+j*7,f,773)>.55)q(i*7+2,i*7+3.4,y+h*.62,y+h*.62+.34,.03,DK)}
    else{// blue glass band, white framed windows on the flank
     bx('plain',F,0,L,-.02,.05,y+.02,y+.16,SA);const w=!back||(f+j)%2,n=Math.max(1,Math.round(L/2.2));if(w){quad('glass',F,.1,L-.1,y+h*.42,y+h*.96,.05,BL,[0,0,L/9,1]);if(!LO)for(let i=0;i<=n;i++){const a=Math.min(L-.14,Math.max(.14,L*i/n));bx('metal',F,a-.03,a+.03,.05,.1,y+h*.42,y+h*.96,AL)}bx('metal',F,.1,L-.1,.05,.12,y+h*.42-.06,y+h*.42,AL)}else for(let i=0;i<n;i++)win(F,L*(i+.12)/n,L*(i+.88)/n,y+h*.45,y+h*.9,k+i+f*9,.02,[.8,.82,.82])}}
   bx('panel',F,-.05,L+.05,-.4,.1,H,H+1.2,PN);bx('plain',F,-.08,L+.08,-.45,.14,H+1.2,H+1.36,SA)});
  flat('plain',P,H+.25,3,[.5,.5,.48]);return E};
 // which edges look onto a street: 三民路 to the south-east, 育才北路 and 錦平街 at the ends
 W.front=F=>F.n[0]+F.n[1]>.2||F.L<11;
 const P=n=>W.of('chung',`中友百貨${n}棟`),up=(Q,y0,y1)=>{for(const F of edges(Q)){quad('panel',F,0,F.L,y0,y1,0,PN,[0,0,F.L/4,(y1-y0)/4]);bx('plain',F,0,F.L,-.3,.06,y1-.2,y1+.1,SA);if(!LO)for(let i=0;i<F.L/3-1;i++)quad('plain',F,i*3+1,i*3+3,y0+1.2,y1-1.6,.03,DK)}flat('plain',Q,y1,3,[.46,.46,.44])};
 const TA=tower(P('A'),69.6,'A',61000),TB=tower(P('B'),67.8,'B',61300),TC=tower(P('C'),67.2,'C',61600);
 up([[701.7,-1625.2],[715.3,-1611.7],[687.6,-1584.6],[678.3,-1596.2]],69.7,76.8);up([[667.6,-1587],[673.2,-1581.2],[661.6,-1570],[656.2,-1575.6]],68,76.2);up([[624.6,-1541.6],[634,-1533],[629.6,-1527],[626.6,-1534.6]],67.4,77.6);
 // name, emblem and banners
 {const pick=(E,x,z)=>E.reduce((r,F)=>{const p=xz(F,F.L/2,0),d=Math.hypot(p[0]-x,p[1]-z);return d<r[0]?[d,F]:r},[1e9])[1],LET='#4a4e55',serif=K.SERIF;
  const B=pick(TB,679,-1554),L=B.L;sign(B,L/2-10,L/2+10,24.5,28.7,.35,text('中友百貨公司',{fg:LET,f:serif,sz:.86}),46);sign(B,L/2-6.2,L/2+6.2,20.7,23.2,.32,text('CHUNG YO',{fg:'#6d7076',sz:.8}),46);
  const em=(k,w,h)=>{k.strokeStyle='#4c4a52';k.lineWidth=w*.08;k.beginPath();k.arc(w/2,h/2,w*.42,0,7);k.stroke();k.fillStyle='#4c4a52';for(let i=0;i<12;i++){k.save();k.translate(w/2,h/2);k.rotate(i*Math.PI/6);k.beginPath();k.ellipse(0,-w*.22,w*.05,w*.13,0,0,7);k.fill();k.restore()}};sign(B,L/2-2.4,L/2+2.4,34,38.8,.3,em,40);
  const ban=(F,a,y0,y1)=>{bx('plain',F,a-.12,a+.12,.1,2.5,y0,y1,hx(0x2f5fa8));const G={o:xz(F,a,0),u:F.n,n:[-F.n[1],F.n[0]],L:3},V={o:xz(F,a,2.6),u:F.n.map(v=>-v),n:[F.n[1],-F.n[0]],L:3};const d=text('中友百貨 CHUNG YO',{fg:'#eef2f8',v:true,sz:.62});sign(G,.3,2.4,y0+.6,y1-.6,.14,d,40);sign(V,.2,2.3,y0+.6,y1-.6,.14,d,40)};
  const A=pick(TA,713,-1587),C=pick(TC,644,-1519);ban(A,A.L-1.2,12,34);ban(C,1.6,12,34);sign(A,A.L/2-3,A.L/2+3,H0+1.3,H1-1,.16,text('H&M',{fg:'#cc2a36',sz:.95,wt:'italic bold'}),60);sign(C,C.L/2-6,C.L/2+6,H0+1.35,H1-1.05,.16,text('Bershka',{fg:'#f2f2ee',sz:.9}),50);const A2=pick(TA,714,-1613);sign(A2,A2.L/2-3,A2.L/2+3,H0+1.3,H1-1,.16,text('H&M',{fg:'#cc2a36',sz:.95,wt:'italic bold'}),60)}
 // stair galleries: open decks with solid parapets, drive through below
 for(const[a,b,c,d]of[[[692.1,-1581],[685.6,-1574.7],[670.7,-1590.2],[677,-1596.4]],[[658.6,-1547.4],[652.5,-1541.3],[637.2,-1556.5],[643.3,-1562.6]]]){const F=K.face(a,b,cen([a,b,c,d])),D=Math.hypot(b[0]-c[0],b[1]-c[1]),L=F.L,T=66;treeBlock([a,b,c,d]);
  for(let f=0,y=H1-1;y<T;f++,y+=FH){bx('plain',F,0,L,-D,.1,y-.35,y,[.78,.75,.7]);for(const o of[0,-D]){bx('panel',F,0,L,o-.12,o+.1,y,y+1.25,PN);if(!LO)for(let i=0;i<3;i++)bx('plain',F,L*(i+.15)/3,L*(i+.85)/3,o+.08,o+.14,y+.3,y+.95,[.7,.68,.64])}quad('plain',F,.2,L-.2,y,y+FH-.35,-D/2,[.3,.24,.27]);if(!LO)put('plain',AT(F,1,-3,y),AT(F,2.4,-3,y),AT(F,2.4,-8,y+FH/2),AT(F,1,-8,y+FH/2),MKUV,[.5,.48,.46],AT(F,1.7,-5,-9))}bx('panel',F,0,L,-D,.1,T,T+.5,PN)}
 // potted pines along the arcade, clipped cones as in the photos
 {const E=[TA,TB,TC].map(E=>E.filter(F=>F.L>15&&F.n[0]+F.n[1]>1)[0]).filter(Boolean);let k=0;for(const F of E)for(let a=3.6;a<F.L-2;a+=7.2){const q=xz(F,a,1.3);if(roadsAt(...q,1))continue;lathe('plain',{o:q,u:F.u,n:F.n},0,0,[[.4,.13],[.55,.75],[.5,.8]],LO?7:12,[.8,.78,.74]);LEAFY.push(['bush',q[0],.8,q[1],1.1,1.9,1.1,k++,0x3f6a35]);ocol(K.wf(F),a-.55,a+.55,.75,1.85,0,2)}}
 HZP.push(['中友百貨','三民路上的百貨公司，A、B、C 三棟大樓中間用樓梯連起來。淺色金屬板、紅色花崗石騎樓，高樓層是藍色玻璃。背面和屋頂機房是推估的。',[672,30,-1572],[62,14,60],95]);
 K.done(.3)}
// ==== car park of the store, 春水堂人文茶館
if(NSITE&&NSITE.park&&AREA.site('zones/north/chungyo.js')){const K=landmarkKit(),N=NCHK(K),{AT,bx,rod,flat,sign,text,hx}=K,{quad,win,edges,under,xz,lid}=N,LO=QN==='low',CC=[.62,.61,.58],DK=[.07,.075,.08];
 {const P=NSITE.of('park','中友百貨停車場'),E=edges(P),n=6,h=3.45;solidBlock(P,n*h);treeBlock(P);under(P);const D=E.reduce((r,F)=>{const p=xz(F,F.L/2,0),d=Math.hypot(p[0]-645,p[1]+1700);return d<r[0]?[d,F]:r},[1e9])[1];
  for(const F of E){const L=F.L,m=Math.round(L/6);quad('plain',F,0,L,0,n*h,-1.6,DK);for(let f=0;f<=n;f++){const y=f*h;if(f){bx('plain',F,0,L,-1.7,0,y-.3,y,CC);bx('rib',F,0,L,-.12,.12,y-.3,y+1.05,[.86,.87,.86])}if(f<n&&!LO)for(let i=0;i<m;i++)if(zh(i,f,775)>.4)quad('lamp',F,L*(i+.3)/m,L*(i+.7)/m,y+h-.55,y+h-.48,-1.5,[.8,.82,.78],MKUV)}for(let i=0;i<=m;i++){const a=Math.min(L-.3,Math.max(.3,L*i/m));bx('plain',F,a-.3,a+.3,-.6,-.02,0,n*h,CC)}
   if(F===D){sign(F,L/2-5,L/2+5,h*4+.1,h*4+1,.15,text('中友百貨停車場',{fg:'#24508c',sz:.84}),50);bx('metal',F,L/2-4,L/2+4,.02,.1,.2,2.6,[.12,.12,.13]);sign(F,L/2-1,L/2+1,2.75,3.1,.13,text('P 入口',{fg:'#fff',bg:'#24508c'}),50)}}
  flat('plain',P,n*h+.02,3,[.3,.45,.36]);{const F=E.slice().sort((a,b)=>b.L-a.L)[0],D=Math.abs(pArea(P))/F.L;bx('plain',F,2,9,-9,-2,n*h,n*h+3,CC);if(!LO)for(let i=0;i<9;i++)for(const b of[-6,-D+6])if(i>3||b<-9)bx('plain',F,2+i*3,2.1+i*3,b-2.4,b+2.4,n*h+.02,n*h+.04,[.9,.9,.88])}}
 if(NSITE.chun){const P=NSITE.of('chun','春水堂人文茶館'),n=3,h=4,w=hx(0x6d6a66),E=edges(P);solidBlock(P,n*h);treeBlock(P);under(P);const D=E.filter(F=>F.L>12).reduce((r,F)=>{const p=xz(F,F.L/2,0),d=Math.hypot(p[0]-657,p[1]+1668);return d<r[0]?[d,F]:r},[1e9])[1];
  E.forEach((F,j)=>{const L=F.L;quad('plain',F,0,L,0,n*h+.9,0,w);bx('plain',F,-.05,L+.05,-.3,.12,n*h+.8,n*h+1,w.map(v=>v*.7));if(L<6)return;const m=Math.round(L/3.2);for(let f=0;f<n;f++)for(let i=0;i<m;i++)if(f||F!==D||i!==1)win(F,L*(i+.14)/m,L*(i+.86)/m,f*h+(f?.9:.4),f*h+h-.8,61900+i+f*7+j*13,.02,DK);bx('plain',F,0,L,0,.12,h-.4,h-.1,w.map(v=>v*.8))});
  if(D){const L=D.L;N.entry(D,L*.375,{w:3.6,h:2.9,d:1.6,col:[.2,.19,.18]});sign(D,L*.375-2.6,L*.375+2.6,3.62,4.3,1.66,text('春水堂人文茶館',{fg:'#e9f2ea',bg:'#3f6a58',f:K.SERIF,sz:.8}),60);bx('plain',D,L-1.6,L-1.4,.05,1.5,5,11.4,hx(0x4a2f22));const G={o:xz(D,L-1.6,1.5),u:D.n.map(v=>-v),n:[D.n[1],-D.n[0]].map(v=>v),L:2},G2={o:xz(D,L-1.4,0),u:D.n,n:[-D.n[1],D.n[0]],L:2};for(const g of[G,G2])sign(g,.15,1.3,5.3,11.1,.04,text('春水堂',{fg:'#e8dcc0',v:true,f:K.SERIF,sz:.8}),50)}
  flat('plain',P,n*h+.2,3,[.4,.4,.38]);N.crown(P,n*h+.2,w,61990)}
 K.done(.25)}
