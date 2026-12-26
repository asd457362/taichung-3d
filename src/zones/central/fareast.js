// ---------- the former 遠東百貨 at 自由路 × 臺灣大道 (white panels, red bands, cut corner) and the 綜合大樓 beside it ----------
// After news photos of 2017 and 2024 (docs/quality/refs/SOURCES.md): empty upstairs, a few shops at street level. Outlines from OSM. Estimated: heights, exact places of the window strips, the two walls away from the streets, most of 綜合大樓.
if(LMSITE.feb){const P=LMSITE.feb,K=landmarkKit(),U=CDUL,sign=CSGN.sign,{AT,bx,wall,text,lathe,face,poly,rim,rod,put,flat,hx,wf}=K,lo=QN==='low',Z=(a,b,c=0)=>zh(a+5,b+9,c+733);
 // white square panels in a dark grid with old runs of dirt: 4 × 4 panels in 5 m
 LMT.wpan=MKSTD({map:ctex(256,256,k=>{k.fillStyle='#5f6366';k.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=236+Z(i,j)*18|0;k.fillStyle=`rgb(${v},${v},${v-3})`;k.fillRect(i*64+2,j*64+2,61,61);const g=k.createLinearGradient(0,j*64,0,j*64+64);g.addColorStop(0,'rgba(90,86,78,0)');g.addColorStop(1,`rgba(90,86,78,${.08+.14*Z(i,j,1)})`);k.fillStyle=g;k.fillRect(i*64+2,j*64+2,61,61)}}),roughness:.5});
 if(!LMT.dull)LMT.dull=LMT.glass.clone();// windows of empty floors; U: shutters and bleached boards that do not glow at night
 const TOP=31.2,YG=4.4,YP=6,MID=17.4,AR=3.4,W1=[.86,.87,.87],RED=[.42,.045,.03],BLU=[.05,.09,.25],ST=[.5,.4,.27],SD=[.3,.24,.16],DK=[.035,.032,.03],FC=[.2,.21,.22],CON=[.4,.39,.36],mid=P.reduce((s,q)=>[s[0]+q[0]/5,s[1]+q[1]/5],[0,0]),
  A=face(P[0],P[1],mid),C=face(P[1],P[2],mid),B=face(P[2],P[3],mid),S1=face(P[3],P[4],mid),S2=face(P[4],P[0],mid);
 // outline moved in by the arcade on the three street sides
 const line=(F,b)=>{const p=AT(F,0,b,0);return[p[0],p[2],F.u[0],F.u[1]]},cut=(g,h)=>{const d=g[2]*h[3]-g[3]*h[2],t=((h[0]-g[0])*h[3]-(h[1]-g[1])*h[2])/d;return[g[0]+g[2]*t,g[1]+g[3]*t]},I=[cut(line(S2,0),line(A,-AR)),cut(line(A,-AR),line(C,-AR+.6)),cut(line(C,-AR+.6),line(B,-AR)),cut(line(B,-AR),line(S1,0)),P[4]];
 const strip=(F,c,w,y,h,s,H,tone=[.5,.56,.6])=>{const q=[[c-w/2,y],[c+w/2,y],[c+w/2,y+h],[c-w/2,y+h]],n=Math.max(2,Math.round(w/1.05));H.push(q);if(!lo)rim('plain',F,q,-.16,0,FC,-1);for(let i=0;i<n;i++){const a=c-w/2+w*i/n,b=a+w/n,r=Z(s,i,2),k=r<.6?0:r<.85?2:1;put('dull',AT(F,a,-.16,y),AT(F,b,-.16,y),AT(F,b,-.16,y+h),AT(F,a,-.16,y+h),[(k+.04)/4,.2,(k+.96)/4,.8],r>.93?[.07,.07,.07]:tone,AT(F,c,-5,y));if(i&&!lo)bx('metal',F,a-.03,a+.03,-.16,-.1,y,y+h,FC)}};
 // ---- two long fronts
 const SHOP=(name,bg,fg,serif)=>(k,w,h)=>{k.fillStyle='#17130f';k.fillRect(0,0,w,h);k.save();k.beginPath();k.rect(0,0,w,h*.2);k.clip();text(name,{bg,fg,sz:.52,f:serif?K.SERIF:'sans-serif'})(k,w,h*.2);k.restore();const g=k.createLinearGradient(0,h*.2,0,h);g.addColorStop(0,'#f3e2b8');g.addColorStop(1,'#6e5a3e');k.fillStyle=g;k.fillRect(w*.02,h*.23,w*.96,h*.77);for(let r=0;r<3;r++){k.fillStyle='#4a3826';k.fillRect(w*.05,h*(.5+r*.16),w*.9,3);for(let i=0;i<16;i++){k.fillStyle=`hsl(${20+Z(i,r,5)*40|0},${40+Z(i,r,6)*35|0}%,${35+Z(i,r,7)*35|0}%)`;k.fillRect(w*(.06+i*.055),h*(.43+r*.16),w*.04,h*.07)}}k.fillStyle='#241d17';for(let i=0;i<=4;i++)k.fillRect(w*(.02+.24*i)-2,h*.2,4,h*.8)},
  SHUT=(k,w,h)=>{k.fillStyle='#8f9391';k.fillRect(0,0,w,h);k.fillStyle='rgba(20,22,22,.26)';for(let y=0;y<h;y+=5)k.fillRect(0,y,w,2);k.fillStyle='rgba(70,60,46,.25)';k.fillRect(0,h*.86,w,h*.14)};SHUT.key='shut';
 const long=(F,k,shops)=>{const L=F.L,H=[];let s=k*40;for(let f=0;f<7;f++){const y=YP+1.5+f*3.35;for(let i=0;i<3;i++){s++;if(Z(s,1,3)<.22)continue;strip(F,L*(i+.5)/3+(Z(s,2,3)-.5)*7,4.2+Z(s,3,3)*3,y,.85,s,H)}}
  // the bands stand in front of the panels: keep the strips out of them by moving nothing, they sit between the rows
  poly('wpan',F,[[0,YP],[L,YP],[L,TOP],[0,TOP]],0,W1,1,H,5);bx('plain',F,0,L,0,.12,TOP-1.1,TOP+.35,RED);bx('plain',F,0,L,0,.07,MID-.75,MID+.05,RED);bx('plain',F,0,L,0,.07,MID+.12,MID+.42,BLU);
  const n=Math.round(L/6),w=L/n;wall('rib',F,0,L,YG,YP,.05,[],[.16,.25,.34]);
  for(let i=0;i<n;i++){const q=shops[i],a0=w*i+.4,a1=w*(i+1)-.4;(q?CSGN:U).sign(F,a0,a1,.15,3.7,-AR+.04,q?SHOP(...q):SHUT,q?44:30);if(q)sign(F,a0,a1,YG+.15,YP-.15,.1,text(q[0],{bg:q[1],fg:q[2],sz:.6,f:q[3]?K.SERIF:'sans-serif'}),36);if(!lo)bx('metal',F,(a0+a1)/2-.6,(a0+a1)/2+.6,-2,-1.8,YG-.08,YG-.02,q?[.95,.9,.8]:[.1,.1,.1])}
  for(let i=0;i<=n;i++){const a=Math.min(L-.45,Math.max(.45,w*i));bx('ashlar',F,a-.45,a+.45,-.9,.06,0,YG,ST);ocol(wf(F),a-.47,a+.47,-.92,.08,0,YG)}bx('plain',F,0,L,-.3,.1,YG-.5,YG,SD);
  // bleached renewal banner, floodlights along the roof
  U.sign(F,k?L*.12:L*.3,k?L*.62:L*.86,TOP-7.1,TOP-5.3,.1,text('臺中市中區  都市更新單元',{bg:'#d9a7a2',fg:'#efdcd6',sz:.6}),26);
  if(!lo)for(let i=0;i<8;i++){const a=2+i*(L-4)/7;rod('metal',AT(F,a,.1,TOP+.2),AT(F,a,1.5,TOP+.9),.03,FC,4);bx('metal',F,a-.2,a+.2,1.4,1.7,TOP+.8,TOP+.98,FC)}};
 const NS=['九個太陽 NineSuns','#2b1d14','#e8d3a0',1];
 // a runs to the viewer's right: on 自由路 the corner is on the right, on 臺灣大道 on the left (checked against the outline)
 const nearC=F=>{const p=AT(F,0,0,0);return Math.hypot(p[0]-(P[1][0]+P[2][0])/2,p[2]-(P[1][1]+P[2][1])/2)<8},row=(F,q)=>{const n=Math.round(F.L/6),r=Array(n).fill(null);for(const i in q)r[nearC(F)?+i:n-1-i]=q[i];return r};
 long(A,0,row(A,{0:NS,1:NS}));long(B,1,row(B,{0:NS,2:['寶島眼鏡','#16306e','#f4d21f'],5:['采虹手創材料館','#e8e2d4','#8a2f5a']}));
 // ---- cut corner: panels up into the sign tower, bleached poster, stone portal over the entrance
 {const L=C.L,m=L/2;poly('wpan',C,[[0,YP],[L,YP],[L,TOP],[0,TOP]],0,W1,1,[],5);for(const[a,b]of[[0,1.3],[L-1.3,L]])bx('plain',C,a,b,0,.12,TOP-1.1,TOP+.35,RED);bx('plain',C,0,L,0,.07,MID-.75,MID+.05,RED);bx('plain',C,0,L,0,.07,MID+.12,MID+.42,BLU);
  bx('wpan',C,1.3,L-1.3,-3.2,.35,TOP-1.4,TOP+4.6,W1);const G=(k,w,h)=>{k.fillStyle='#e9eae8';k.fillRect(0,0,w,h);k.fillStyle='#5f6366';for(let i=0;i<=5;i++)k.fillRect(w*i/5-1,0,2,h);for(let i=0;i<=5;i++)k.fillRect(0,h*i/5-1,w,2)};U.sign(C,1.3,L-1.3,TOP-1.4,TOP+4.6,.38,G,24);
  U.sign(C,1.4,L-1.4,TOP-8,TOP-1.6,.3,(k,w,h)=>{k.fillStyle='#d2a59a';k.fillRect(0,0,w,h);['綜合大樓','自由路遠東百貨','成功商圈','都市更新單元'].forEach((t,i)=>{k.save();k.translate(0,h*(.1+i*.19));text(t,{fg:'#f3e6df',sz:.72})(k,w,h*.18);k.restore()});k.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<14;i++)k.fillRect(Z(i,1,20)*w,0,4,h)},40);bx('metal',C,1.3,L-1.3,0,.28,TOP-8.1,TOP-1.5,FC);
  // empty lower frame
  for(const a of[1.4,L-1.4])bx('metal',C,a-.05,a+.05,.02,.3,MID+.6,TOP-8.1,FC);bx('metal',C,1.4,L-1.4,.02,.3,MID+.7,MID+.8,FC);
  // portal: cornice, frame with the picture, base over the doorway
  const y0=YG+.9,y1=13.6;bx('ashlar',C,.5,L-.5,.02,.7,y0,y1,ST);for(const[g,h0,h1,q]of[[.25,y1,y1+.35,1],[0,y1+.35,y1+.75,1.35],[.35,y1+.75,y1+.95,1.1]])bx('plain',C,g,L-g,.02,q,h0,h1,ST);bx('plain',C,.1,L-.1,.02,1.15,y0-.35,y0+.5,ST);bx('plain',C,.3,L-.3,.02,.95,y0+.5,y0+.95,SD);
  bx('plain',C,1.6,L-1.6,.7,.8,y0+2,y1-1.1,SD);sign(C,1.85,L-1.85,y0+2.25,y1-1.35,.83,(k,w,h)=>{k.fillStyle='#e9b93a';k.fillRect(0,0,w,h);k.fillStyle='#7fc0cf';k.beginPath();k.moveTo(0,h);k.lineTo(w*.4,0);k.lineTo(w,0);k.lineTo(w*.55,h);k.fill();for(let i=0;i<6;i++){k.fillStyle='#f3dca4';k.beginPath();k.arc(w*(.14+i*.145),h*(.35+.35*(i%2)),h*.13,0,6.3);k.fill();k.fillStyle='#c98a3a';k.beginPath();k.arc(w*(.14+i*.145),h*(.35+.35*(i%2)),h*.07,0,6.3);k.fill()}},48);
  for(const a of[1.8,L/2,L-1.8]){rod('metal',AT(C,a,.6,y1+.9),AT(C,a,1.6,y1+1.7),.03,DK,4);bx('metal',C,a-.22,a+.22,1.45,1.75,y1+1.6,y1+1.85,DK)}
  // doorway
  for(const a of[.5,L-.5]){bx('ashlar',C,a-.5,a+.5,-.9,.5,0,y0-.3,ST);bx('plain',C,a-.6,a+.6,-.95,.6,0,.6,SD);ocol(wf(C),a-.6,a+.6,-.95,.6,0,YG)}sign(C,1,L-1,.15,3.6,-AR+.66,SHOP(...NS),56);sign(C,1.1,L-1.1,3.5,y0-.35,.12,text('九個太陽  NineSuns',{bg:'#241811',fg:'#e2c98f',f:K.SERIF,sz:.55}),44);bx('plain',C,1,L-1,-.3,.1,3.4,y0-.3,DK);
  for(const[F,a]of[[A,nearC(A)?1.1:A.L-1.1],[B,nearC(B)?1.1:B.L-1.1]]){bx('metal',F,a-.75,a+.75,.12,.3,7.2,13.8,hx(0x5e1016));sign(F,a-.7,a+.7,7.25,13.75,.33,text('九個太陽',{v:true,bg:'#8f1a22',fg:'#f3e3c4',f:K.SERIF,sz:.78}),36)}}
 // ---- walls away from the streets, arcade, roof
 for(const[F,k]of[[S1,0],[S2,1]]){const H=[];for(let f=0;f<7;f++)for(let i=0;i<5;i++)if(Z(i,f,30+k)<.45)strip(F,F.L*(i+.5)/5,2.2,5.6+f*3.35,1.1,200+f*7+i+k*50,H);poly('plain',F,[[0,0],[F.L,0],[F.L,TOP],[0,TOP]],0,CON,1,H);bx('plain',F,0,F.L,-.3,.05,TOP,TOP+.35,CON);if(!lo&&!k)for(let i=0;i<4;i++)rod('metal',AT(F,4+i*13,.15,0),AT(F,4+i*13,.15,TOP),.07,[.5,.5,.47],5)}
 for(const[a,b,F]of[[0,1,A],[1,2,C],[2,3,B]]){const p=I[a],q=I[b];put('plain',[p[0],0,p[1]],[q[0],0,q[1]],[q[0],YG,q[1]],[p[0],YG,p[1]],[0,0,4,2],DK,[mid[0],2,mid[1]])}
 {const R=[P[0],P[1],P[2],P[3],I[3],I[2],I[1],I[0]];flat('ashlar',R,.17,1.6,[.36,.33,.3]);flat('plain',R,YG,2,[.42,.41,.38],-1)}
 for(const[F,e]of[[A,nearC(A)?A.L-.15:.15],[B,nearC(B)?B.L-.15:.15]])bx('plain',F,e-.15,e+.15,-AR,-.9,0,YG,CON);
 flat('plain',P,TOP-.1,2,[.27,.26,.24]);const R=(a,b,w,d,h,c)=>bx('plain',A,a-w/2,a+w/2,b-d/2,b+d/2,TOP-.1,TOP+h,c);R(12,-20,9,7,4.2,CON);R(28,-30,6,6,3.4,[.48,.43,.3]);R(34,-14,5,3,1.8,[.5,.51,.5]);if(!lo){for(const[a,b]of[[10,-19],[13.5,-19]])lathe('metal',A,a,b,[[1.1,TOP+4.2],[1.1,TOP+6],[0,TOP+6.4]],12,[.62,.64,.65]);for(let i=0;i<4;i++)lathe('metal',A,20+i*2.6,-36,[[.9,TOP],[1,TOP+1.5],[.7,TOP+2]],10,[.44,.5,.5])}
 solidBlock(I,TOP);
 // ---- 綜合大樓: blue-grey glass between pale piers, old billboard frames on the roof
 if(LMSITE.zhb){const Q=LMSITE.zhb,m=[(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2],F=face(Q[2],Q[3],m),L=F.L,H=29,AZ=3.2,n=4,w=L/n,PI=[.62,.64,.65];
  for(let i=0;i<n;i++){const a0=w*i+.55,a1=w*(i+1)-.55;for(let f=0;f<7;f++){const y=5.6+f*3.3,h=2.5,k=3;for(let j=0;j<k;j++){const x0=a0+(a1-a0)*j/k,x1=a0+(a1-a0)*(j+1)/k,r=Z(i*3+j,f,40),c=r<.6?0:r<.8?2:1;put('glass',AT(F,x0,-.25,y),AT(F,x1,-.25,y),AT(F,x1,-.25,y+h),AT(F,x0,-.25,y+h),[(c+.04)/4,0,(c+.96)/4,1],[.55,.68,.78],AT(F,a0,-6,y));if(!lo)bx('metal',F,x0-.04,x0+.04,-.25,-.12,y,y+h,PI)}bx('plain',F,a0,a1,-.3,-.06,y+h,y+3.3,[.24,.31,.38])}
   (i===1?CSGN:U).sign(F,a0,a1,.15,3.7,-AZ+.04,i===1?SHOP('服飾','#e8e4da','#3a3430'):SHUT,34)}
  for(let i=0;i<=n;i++){const a=Math.min(L-.5,Math.max(.5,w*i));bx('plain',F,a-.55,a+.55,-.35,.12,YG,H+.6,PI);bx('plain',F,a-.4,a+.4,-.8,.05,0,YG,[.5,.49,.46]);ocol(wf(F),a-.42,a+.42,-.82,.07,0,YG)}bx('plain',F,0,L,-.35,.1,YG-.4,5.6,[.5,.52,.54]);bx('plain',F,0,L,-.35,.1,H-.6,H+.4,PI);
  for(const[a,b]of[[0,1],[1,2],[3,0]]){const G=face(Q[a],Q[b],m),h=[];for(let f=0;f<7;f++)for(let i=0;i<5;i++)if(Z(i,f,45+a)<.5)strip(G,G.L*(i+.5)/5,1.9,5.4+f*3.3,1.2,400+a*60+f*7+i,h);poly('plain',G,[[0,0],[G.L,0],[G.L,H],[0,H]],0,[.44,.42,.38],1,h);bx('plain',G,0,G.L,-.3,.05,H,H+.4,CON)}
  const p=(a,b)=>{const q=AT(F,a,b,0);return[q[0],q[2]]},R=[p(0,0),p(L,0),p(L,-AZ),p(0,-AZ)];wall('plain',F,0,L,0,YG,-AZ,[],DK);flat('ashlar',R,.17,1.6,[.34,.31,.28]);flat('plain',R,YG,2,[.4,.39,.36],-1);flat('plain',Q,H-.1,2,[.26,.25,.23]);
  bx('plain',F,3,9,-14,-8,H,H+4,[.46,.42,.32]);if(!lo){for(let i=0;i<=6;i++)bx('metal',F,11+i*1.8-.05,11+i*1.8+.05,-1.2,-1.1,H,H+5,FC);for(let j=0;j<=3;j++)bx('metal',F,11,21.8,-1.2,-1.1,H+.8+j*1.35,H+.9+j*1.35,FC)}
  solidBlock([p(0,-AZ),p(L,-AZ),Q[0],Q[1]],H)}
 K.done()}
CSGN.done();CDUL.done(1e-6);
