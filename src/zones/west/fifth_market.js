// ---------- 第五市場 (1938; two-storey corner block at 樂群街 and 自立街, steel sheds behind) ----------
// After video stills of 2025: chamfered corner with the yellow name band, ribbon windows, corrugated top, upright shop signs, green awnings, red-brown lanes with round lamps, red slatted entrance sign.
// Outline from the land-use map. Aisle grid, stall widths, shed roofs, depth of the block and which stall sells what are estimated. Shop names are real ones registered at the market; stalls inside carry only the kind of goods.
// Same frame W as literature.js: a along 樂群街, b away from it into the market.
if(WLIT){const K=landmarkKit(),{AT,bx,wall,face,hx,put,rod,sign,text,sub,ball}=K,LO=QN==='low',W={o:[-1072.7,-768.8],u:[.9273,-.3743],n:[.3743,.9273]},WF=K.wf(W),P=(a,b)=>{const p=AT(W,a,b,0);return[p[0],p[2]]};
 const Y0=.14,GT=[.44,.45,.44],BEI=hx(0xb9ad8c),BRN=hx(0x4b2c24),TEAL=hx(0x2c6f78),YEL='#e8b04a',CONC=[.36,.35,.32],STEEL=hx(0x6c7680),DK=[.05,.05,.055];
 const wh=k=>(k.fillStyle='#ffffff',k.fillRect(0,0,128,128),k);
 // ribs 25 cm apart, roller-shutter slats 9 cm apart, crazy paving 2.4 m
 LMT.terra||(LMT.terra=MKSTD({map:ctex(512,512,k=>{k.fillStyle='#4d352a';k.fillRect(0,0,512,512);const n=7,V=(i,j)=>[(i+.76*zh((i+n)%n,(j+n)%n,82))*512/n,(j+.76*zh((i+n)%n,(j+n)%n,83))*512/n];for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){const v=.82+.34*zh((i+n)%n,(j+n)%n,84),q=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)],c=[0,1].map(d=>q.reduce((s,p)=>s+p[d],0)/4);k.fillStyle=`rgb(${148*v|0},${86*v|0},${62*v|0})`;k.beginPath();q.forEach((p,m)=>k[m?'lineTo':'moveTo'](c[0]+(p[0]-c[0])*.93,c[1]+(p[1]-c[1])*.93));k.fill()}for(let i=0;i<260;i++){k.fillStyle=`rgba(24,16,12,${.16*zh(i,1,85)})`;k.beginPath();k.arc(zh(i,2,85)*512,zh(i,3,85)*512,2+zh(i,4,85)*14,0,7);k.fill()}}),roughness:.45}));
 LMT.fib||(LMT.fib=MKSTD({color:0xdfe6dc,map:LMT.corr.map,transparent:true,opacity:.8,roughness:.6,depthWrite:false}));
 // ---- floor
 K.flat('terra',WMK5,Y0,2.4,[.95,.95,.95]);fillPoly(WMK5,.115,'plain',C(0x8a8a86));
 const solid=(a0,a1,b0,b1,h)=>ocol(WF,a0,a1,b0,b1,0,h);
 // ---- street block: F3 = faces on 樂群街, the cut corner and 自立街; the inner line is the shop wall behind the arcade
 const M=P(-50,45),FN=face(P(-85,10.2),P(-39.8,10.2),M),FC=face(P(-39.8,10.2),P(-33,16.5),M),FE=face(P(-33,16.5),P(-33,32),M),T=(F,a,b)=>{const p=P(a,b);return(p[0]-F.o[0])*F.u[0]+(p[1]-F.o[1])*F.u[1]};
 const RING=[P(-85,10.2),P(-39.8,10.2),P(-33,16.5),P(-33,32),P(-42,32),P(-42,19),P(-85,19)],G0=3.55,B1=4.75,W1=7.3,TOP=8.7;
 K.flat('plain',RING,G0,1,[.5,.49,.46],-1);K.flat('corr',RING,TOP-.1,2,hx(0x7a6a5a));
 for(const F of[FN,FC,FE]){const L=F.L,m=F===FC?1:Math.round(L/8.8);
  // upper floor of grey tiles, one long window per bay with dark bars, corrugated top, brown eaves
  const h=[];for(let i=0;i<m;i++){const c=L*(i+.5)/m,w=F===FC?6.4:Math.min(6.6,L/m-1.9);h.push(K.open(F,{c,w,y0:5.15,h:1.75,cols:Math.round(w/.8),rows:2,fc:[.05,.05,.055],rev:[.2,.2,.2],d:.16,bar:.045,cell:i&3}));if(!LO)for(let t=-w/2+.13;t<w/2;t+=.2)bx('metal',F,c+t-.01,c+t+.01,.04,.06,5.15,6.05,[.35,.36,.37])}
  wall('ashlar',F,0,L,B1-.1,W1,0,h,GT);wall('corr',F,-.02,L+.02,W1,TOP,.04,[],BEI);bx('plain',F,-.1,L+.1,-.05,.3,TOP-.08,TOP+.16,BRN);bx('plain',F,0,L,0,.08,W1-.08,W1+.06,BRN);rod('metal',AT(F,.25,.1,B1),AT(F,.25,.1,TOP),.05,[.3,.28,.24],6);
  // yellow name band round the corner
  bx('plain',F,-.12,L+.12,-.2,.42,G0-.05,B1,hx(0xd89c3c));bx('plain',F,0,L,-.2,.1,3.3,G0,CONC);
  // blue-green columns of the arcade
  const n=Math.max(1,Math.round(L/4.4));for(let i=0;i<=n;i++){const a=Math.min(L-.2,Math.max(.2,L*i/n));if(F!==FN&&i===0)continue;bx('plain',F,a-.17,a+.17,-.4,-.06,0,3.5,TEAL);bx('plain',F,a-.19,a+.19,-.42,-.04,0,.3,CONC);ocol(K.wf(F),a-.18,a+.18,-.42,-.05,0,3.4)}}
 const name=(k,w,h)=>{k.fillStyle=YEL;k.fillRect(0,0,w,h);k.fillStyle='#4a2c18';k.textBaseline='middle';k.textAlign='left';k.font=`bold ${h*.42}px ${K.SERIF}`;k.fillText('臺中市第五公有零售市場',w*.13,h*.4,w*.6);k.font=`${h*.16}px serif`;k.fillText('TAICHUNG FIFTH PUBLIC RETAIL MARKET',w*.132,h*.74,w*.5);k.lineWidth=h*.05;k.strokeStyle='#4a2c18';k.beginPath();k.moveTo(w*.03,h*.22);k.lineTo(w*.105,h*.22);k.moveTo(w*.03,h*.8);k.lineTo(w*.105,h*.8);k.moveTo(w*.055,h*.22);k.lineTo(w*.048,h*.78);k.moveTo(w*.046,h*.5);k.lineTo(w*.088,h*.5);k.lineTo(w*.086,h*.8);k.stroke()};
 sign(FC,.2,FC.L-.2,G0,B1-.05,.44,name,90);sign(FE,1,10,G0+.05,B1-.1,.44,name,60);
 // drawn figures of the band along 樂群街: vegetables, fish, bowls
 for(let i=0;i<4;i++)sign(FN,1+i*11.3,10.6+i*11.3,G0+.05,B1-.1,.44,i===3?name:(k,w,h)=>{k.fillStyle=YEL;k.fillRect(0,0,w,h);for(let j=0;j<11;j++){const x=w*(j+.6)/11.2,y=h*(.5+.14*(zh(i,j,86)-.5)),r=h*(.2+.1*zh(i,j,87));k.fillStyle=['#c8472f','#4c7b3a','#5a86a8','#e4dcc8','#8a4a2a','#d9782c'][zh(i,j,88)*6|0];k.beginPath();if(j%3===0){k.ellipse(x,y,r*1.6,r*.7,0,0,7);k.moveTo(x+r*1.4,y);k.lineTo(x+r*2.2,y-r*.7);k.lineTo(x+r*2.2,y+r*.7)}else if(j%3===1)k.arc(x,y-r*.3,r,0,Math.PI);else k.ellipse(x,y,r*.6,r*1.2,.5,0,7);k.fill()}},56);
 // upright shop signs on brackets, white with red letters (佳莉服飾 from the still, the others are the shops registered here)
 {const N=[['佳莉服飾',-41.6],['阿彬爌肉飯',-46.6],['樂群早餐店',-56.4],['文彬青果行',-65],['加加麵線糊',-70],['樂群手工麵線',-78.6]];
  for(const[t,a]of N){const F=sub(FN,T(FN,a,10),0,1);bx('plain',F,.55,1.75,-.12,.12,4.95,8.5,[.62,.62,.6]);for(const s of[-1,1])sign(F,.6,1.7,5,8.45,s*.13,text(t,{bg:'#f1efe9',fg:'#c22a22',f:K.SERIF,v:true,sz:.62}),64,s);for(let y=5.1;y<8.5;y+=.55)bx('metal',F,0,.56,-.1,.1,y,y+.07,BRN)}}
 // awnings over the arcade front: sloping sheet with a scalloped edge on struts
 const awn=(F,a0,a1,col,y=3.25,out=2.1)=>{const o0=.45,q=(a,b,yy)=>AT(F,a,b,yy);put('corr',q(a0,out,y-.62),q(a1,out,y-.62),q(a1,o0,y),q(a0,o0,y),[0,0,(a1-a0)/2,1],col,q((a0+a1)/2,1,0));const n=Math.max(2,Math.round((a1-a0)/.4));for(let i=0;i<n;i++){const s=a0+(a1-a0)*i/n,e=a0+(a1-a0)*(i+1)/n;put('plain',q(s,out,y-.62),q(e,out,y-.62),q(e-(e-s)*.25,out+.01,y-.86),q(s+(e-s)*.25,out+.01,y-.86),MKUV,col,q(s,-9,y))}for(const a of[a0+.1,a1-.1])rod('metal',q(a,.45,y-.7),q(a,out,y-.62),.02,[.4,.41,.42],4)};
 const GRN=hx(0x1f7d62),BLU=hx(0x2f6f9e),RED=hx(0xb04a44),STR=hx(0x8fa79a);
 awn(FC,.3,6.4,GRN);awn(FC,6.5,8.9,BLU,3.4,2);for(let i=0;i<9;i++){const a=.4+i*4.95;if(i===4)continue;awn(FN,a,a+4.5,[GRN,STR,GRN,BLU,GRN][(i*3)%5],3.2+.1*(i%2),1.5+.35*(i%2))}awn(FE,1,7.4,BLU,3.3,1.6);awn(FE,8,14.6,GRN,3.25,1.7);
 // ---- shop wall behind the arcade: shutters and open shops with shelves
 const shelf=(F,a0,a1,b,k)=>{bx('plain',F,a0,a1,b-.05,b,Y0,3,[.55,.53,.47]);const pal=[[0xb8302a,0xe0a020,0xe8e2d4],[0x2e6b3a,0xc98a3c,0xe8e2d4],[0x2f6fb0,0xe8e2d4,0xd8453a],[0x8a4a1e,0xd9b98a,0x7a3b1c]][k&3].map(hx);for(let r=0;r<4;r++){const y=.55+r*.52;bx('plain',F,a0+.05,a1-.05,b,b+.34,y-.03,y,[.42,.43,.42]);if(!LO)for(let a=a0+.12;a<a1-.2;a+=.2){const q=zh(a*40|0,r+k,89);if(q>.12)bx('plain',F,a,a+.16,b+.06,b+.28,y,y+.14+q*.24,pal[q*37%3|0])}}};
 const SL={},stall=(F,a,b,kd,s=1)=>{const p=AT(F,a,b,0);(SL[kd]||(SL[kd]=[])).push([p[0],Y0,p[2],Math.atan2(F.n[0],F.n[1]),s])};
 let ci=0;const shop=(F,a0,a1,D,kd,o={})=>{const g=face(AT(F,a0,0,0).filter((_,i)=>i!==1),AT(F,a1,0,0).filter((_,i)=>i!==1),AT(F,(a0+a1)/2,-5,0).filter((_,i)=>i!==1)),L=g.L,H=o.h||3.5;ci++;for(const s of[0,L])bx('plain',g,s-.08,s+.08,-D,0,0,H,CONC);bx('plain',g,0,L,-.1,.02,2.75,H,o.top||[.42,.41,.38]);
   if(!kd){put('shut',AT(g,.1,-.06,Y0),AT(g,L-.1,-.06,Y0),AT(g,L-.1,-.06,2.75),AT(g,.1,-.06,2.75),[0,0,1,2.1],hx([0x8f9a9c,0x9aa79c,0xa8a69c,0x7d8c96][ci&3]),AT(g,L/2,-9,1));ocol(K.wf(g),0,L,-.3,0,0,3)}
   else{shelf(g,.1,L-.1,-D,ci);bx('lamp',g,L/2-.6,L/2+.6,-1.2,-1.12,2.62,2.68,[1,.98,.92]);stall(g,L/2,-1,kd,Math.min(1,(L-.3)/2.6));ocol(K.wf(g),0,L,-D,-.05,0,3)}
   if(o.t)sign(g,.15,L-.15,2.8,H-.12,.05,text(o.t,{bg:o.bg||'#f4f1e6',fg:o.fg||'#a32018',sz:.7}),72)};
 const inn=[P(-85,13.4),P(-41.06,13.4),P(-36.2,17.9),P(-36.2,32)],IN=face(inn[0],inn[1],M),IC=face(inn[1],inn[2],M),IE=face(inn[2],inn[3],M);
 // passage from 樂群街 into the sheds at a = -63.5 … -60.3
 {const L=[[-85,-81],[-81,-76.6,'soup','樂群手工麵線'],[-76.6,-72.2],[-72.2,-67.8,'soup','加加麵線糊','#c0392b','#fff'],[-67.8,-63.5,'fruit','文彬青果行','#2e7d5b','#fff'],[-60.3,-56,'fry','樂群早餐店','#f2c230','#7a2010'],[-56,-51.2,'grill','東東愛呷肉蛋吐司','#f4f1e6','#a34a1e'],[-51.2,-46.6],[-46.6,-41.2,'deli','阿彬爌肉飯']];
  for(const[a,b,kd,t,bg,fg]of L)shop(IN,...[T(IN,a,13.4),T(IN,b,13.4)].sort((x,y)=>x-y),3.2,kd,{t,bg,fg});shop(IC,.1,IC.L-.1,2.2,'cloth',{t:'佳莉服飾',bg:'#f1efe9',fg:'#c22a22'});for(let i=0;i<3;i++)shop(IE,.1+i*4.65,4.7+i*4.65,3.2,['drink',null,'dry'][i],{t:i?null:'太空紅茶冰',bg:'#7a2018',fg:'#ffe9b0'});}
 for(const a of[-63.5,-60.3])bx('plain',W,a-.1,a+.1,13.4,19,0,G0,CONC);solid(-85,-63.5,16.8,19,8);solid(-60.3,-42,16.8,19,8);solid(-42,-39.6,19,32,8);solid(-63.6,-63.4,13.4,19,3.5);solid(-60.4,-60.2,13.4,19,3.5);
 for(const s of[-1,1]){const F=face(P(-61.9+s*1.5,13.4),P(-61.9+s*1.5,19),P(-61.9+s*3,16));bx('plain',F,0,F.L,0,.03,Y0,1.25,hx(0x7f9a8c));bx('plain',F,0,F.L,0,.045,1.25,1.31,TEAL);bx('metal',F,.7,3.1,.01,.05,1.5,2.7,[.1,.1,.11]);sign(F,.75,3.05,1.55,2.65,.06,(k,w,h)=>{k.fillStyle='#e9e2cf';k.fillRect(0,0,w,h);k.fillStyle='#8a2f22';k.fillRect(0,0,w,h*.2);k.fillStyle='#fff';k.font=`bold ${h*.13}px sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText('第五市場 攤位配置圖',w/2,h*.1);for(let i=0;i<5;i++)for(let j=0;j<9;j++){k.fillStyle=['#7fa36a','#d99a4a','#b8605a','#6f93b0','#c9b27a'][(i*2+j)%5];k.fillRect(w*(.06+j*.1),h*(.27+i*.14),w*.085,h*(i%2?.07:.1))}},90);for(let i=0;i<3;i++){const c=['#f2c230','#e9e2cf','#c0392b'][i];sign(F,3.4+i*.65,3.95+i*.65,1.6,2.4,.05,(k,w,h)=>{k.fillStyle=c;k.fillRect(0,0,w,h);k.fillStyle='rgba(40,20,10,.7)';for(let j=0;j<6;j++)k.fillRect(w*.12,h*(.12+j*.14),w*(.3+.45*zh(i,j,97)),h*.06)},60)}}
 for(const b of[14.6,17.4])bx('lamp',W,-62.5,-61.3,b-.05,b+.05,G0-.12,G0-.05,[1,.98,.92]);
 // racks of clothes and a few cars' worth of open arcade at the corner, stalls under umbrellas along the kerb side
 stall(FC,2.2,-1.2,'cloth');stall(FC,6.8,-1.2,'cloth');for(const[a,kd]of[[-80,'veg'],[-70.4,'dry'],[-57.6,'fruit'],[-48.8,'ware'],[-44.4,'cloth']]){stall(FN,T(FN,a,10),-1.25,kd);ocol(K.wf(FN),T(FN,a,10)-1.2,T(FN,a,10)+1.2,-2.1,-.4,0,1)}for(const a of[2.2,6.8])ocol(K.wf(FC),a-1.2,a+1.2,-2.1,-.4,0,1);
 // back of the block above the sheds
 for(const[p,q]of[[P(-85,19),P(-42,19)],[P(-42,19),P(-42,32)],[P(-42,32),P(-33,32)],[P(-85,10.2),P(-85,19)]]){const F=face(p,q,P(-60,14.5));if(q[0]===P(-42,32)[0]||p[0]===P(-42,19)[0]){const G=face(p,q,P(-37,25));wall('plain',G,0,G.L,0,TOP,0,[],[.42,.41,.38])}else if(p[0]===P(-42,32)[0]){const G=face(p,q,P(-37,25));wall('plain',G,0,G.L,0,TOP,0,[],[.42,.41,.38])}else wall('plain',F,0,F.L,p[0]===P(-85,19)[0]?G0:0,TOP,0,[],[.42,.41,.38])}
 // the passage opening shows below G0; close the rest of the rear wall
 {const F=face(P(-85,19),P(-42,19),P(-60,14.5));for(const[a,b]of[[-85,-63.5],[-60.3,-42]]){const[s,e]=[T(F,a,19),T(F,b,19)].sort((x,y)=>x-y);wall('plain',F,s,e,0,G0,0,[],[.5,.49,.45])}}
 // ---- steel sheds: three gables along b, light strips in the sheets, trusses
 const EV=4.3,RG=6.3,B0=19,BE=84,TIN=[.33,.38,.4],SPAN=[[-85,-67.7],[-67.7,-50.4],[-50.4,-33]];
 SPAN.forEach(([a0,a1],i)=>{const m=(a0+a1)/2,east=i===2,b0=B0;for(const s of[-1,1]){const e=s<0?a0:a1,st=east&&s>0?32:b0,cut=east&&s>0,N=6;// sheets; every sixth strip is clear
    if(cut)put('corr',AT(W,m,b0,RG),AT(W,-42,b0,RG-.02),AT(W,-42,32,RG-.02),AT(W,m,32,RG),[0,0,1,6],TIN,AT(W,m,25,0));
    const end=cut?77:BE,n=Math.round((end-st)/4.3);for(let j=0;j<n;j++){const u=st+(end-st)*j/n,v=st+(end-st)*(j+1)/n,clear=j%3===1,tail=cut&&j===n-1;const mb=clear?.72:0;const q=(w0,w1,mat,c)=>put(mat,AT(W,e+(m-e)*w0,u,EV+(RG-EV)*w0),AT(W,e+(m-e)*w0,v,EV+(RG-EV)*w0),AT(W,e+(m-e)*w1,tail?v+7*w1:v,EV+(RG-EV)*w1),AT(W,e+(m-e)*w1,u,EV+(RG-EV)*w1),[0,w0*4,(v-u)/2,w1*4],c,AT(W,m,(u+v)/2,-9));if(clear){q(0,.3,'corr',TIN);q(.3,.75,'fib',[1.2,1.25,1.2]);q(.75,1,'corr',TIN)}else q(0,1,'corr',TIN.map(c=>c*(.88+.24*zh(i*7+j,s+2,90))))}}
  rod('plain',AT(W,m,b0,RG+.05),AT(W,m,BE,RG+.05),.12,[.22,.25,.27],5);
  for(let b=b0+3;b<BE;b+=LO?14:7){const r=east&&b<33?-42.2:a1;bx('metal',W,a0,r,b-.05,b+.05,EV-.12,EV,STEEL);if(r===a1){rod('metal',AT(W,a0,b,EV),AT(W,m,b,RG-.08),.05,STEEL,4);rod('metal',AT(W,a1,b,EV),AT(W,m,b,RG-.08),.05,STEEL,4)}if(!LO)for(const t of[.25,.5,.75])if(a0+(a1-a0)*t<r)rod('metal',AT(W,a0+(a1-a0)*t,b,EV),AT(W,a0+(a1-a0)*(t===.5?.5:t<.5?.32:.68),b,t===.5?RG-.1:EV+1.2),.03,STEEL,4)}
  // gutter beams on the row of posts between two spans
  if(i)bx('metal',W,a0-.12,a0+.12,b0,BE,EV-.25,EV+.05,STEEL)});
 // ---- the lanes: five along b, three across; stalls and closed units on both sides
 const AX=[-79.5,-70.7,-61.9,-53.1,-44.3],RUN=[[22.7,43.9],[48.1,65.3],[69.5,83.7]],CAT={veg:['蔬菜','#2f7d3a'],fruit:['水果','#e08a1c'],meat:['豬肉','#b0302a'],fish:['鮮魚','#2a62a0'],deli:['熟食','#a34a1e'],dry:['南北雜貨','#7a4a1e'],ware:['五金百貨','#4a5a66'],cloth:['服飾','#8a3a6a'],soup:['小吃','#c0392b']},KEY=Object.keys(CAT),TX={};for(const c of KEY)(TX[c]=text(CAT[c][0],{bg:CAT[c][1],fg:'#fff',sz:.66})).key='mk5'+c;
 const xz2=p=>[p[0],p[2]],TXB=(k,w,h)=>{k.fillStyle='#4a5a50';k.fillRect(0,0,w,h);for(let i=0;i<7;i++){k.fillStyle=['#f4f0e4','#f2d36a','#e9b8a0','#dfe9ee'][i%4];k.fillRect(w*(.05+(i%4)*.235),h*(i<4?.08:.54),w*.2,h*.38);k.fillStyle='rgba(30,30,30,.55)';for(let j=0;j<5;j++)k.fillRect(w*(.07+(i%4)*.235),h*((i<4?.13:.59)+j*.06),w*(.08+.08*zh(i,j,98)),h*.02)}};TXB.key='mk5b';
 AX.forEach((ax,ai)=>RUN.forEach(([b0,b1],ri)=>{for(const s of[-1,1]){// east side of the first run stops at the street block
    let s0=b0;if(ai===4&&s>0&&ri===0)s0=32.4;let e0=b1;if(ai===4&&s>0&&ri===2)e0=80.2;const n=Math.floor((e0-s0)/2.75),w=(e0-s0)/n,X=ax+s*1.6,back=ax+s*4.35,F=face(P(X,s0),P(X,e0),P(X+s*3,(s0+e0)/2)),wf=K.wf(F);
    bx('plain',F,0,F.L,-2.75,-2.68,0,2.7,[[.4,.42,.42],hx(0x2c4a86),[.5,.49,.45],hx(0x3a6a5a)][(ai*2+ri+(s>0))&3]);ocol(wf,0,F.L,-2.8,-2.6,0,3);
    for(let j=0;j<n;j++){const z=zh(ai*3+(s>0),ri*20+j,91),c=w*(j+.5),kd=KEY[(ai*2+(s>0)*3+ri*2+(j/3|0)*(zh(ai,j,92)>.6?2:1))%7+(z>.9?1:0)],shut=zh(j+ai*9,ri*3+s+1,93)<.27;
     if(shut){for(const q of[c-w/2,c+w/2])bx('plain',F,q-.04,q+.04,-2.7,0,0,2.9,[.4,.4,.38]);put('shut',AT(F,c-w/2+.05,-.05,Y0),AT(F,c+w/2-.05,-.05,Y0),AT(F,c+w/2-.05,-.05,2.5),AT(F,c-w/2+.05,-.05,2.5),[0,0,1,1.9],hx([0x9aa3a4,0x8a9a94,0xa8a294,0x9c8a80][j&3]),AT(F,c,-9,1));bx('plain',F,c-w/2,c+w/2,-.35,.02,2.5,2.95,[.34,.35,.35]);K.poly('plain',F,[[c-w/2,2.9],[c+w/2,2.9],[c+w/2,2.94],[c-w/2,2.94]],0,CONC);put('plain',AT(F,c-w/2,-2.7,2.9),AT(F,c+w/2,-2.7,2.9),AT(F,c+w/2,0,2.9),AT(F,c-w/2,0,2.9),MKUV,[.4,.4,.38],AT(F,c,-1,0));ocol(wf,c-w/2,c+w/2,-2.7,0,0,3)}
     else{stall(F,c,-1.15,kd,.98);ocol(wf,c-1.22,c+1.22,-1.55,-.12,0,1);bx('lamp',F,c-.6,c+.6,-.95,-.88,2.78,2.84,[1,.98,.94]);if(!LO)for(const t of[-.55,.55])rod('metal',AT(F,c+t,-.92,2.84),AT(F,c+t,-.92,EV-.1),.008,DK,3);if(j%2===0||z>.6){bx('metal',F,c-1.15,c+1.15,-.3,-.25,2.45,2.95,[.12,.12,.13]);sign(F,c-1.12,c+1.12,2.47,2.93,-.24,TX[kd],48)}}
     if(j%3===0){bx('metal',F,c-w/2-.05,c-w/2+.05,-.12,-.02,0,EV,STEEL)}}
    // end walls of the row
    for(const q of[0,F.L]){bx('plain',F,q-.04,q+.04,-2.72,0,0,2.7,[.42,.41,.38]);if(!LO){const g=face(xz2(AT(F,q,-2.72,0)),xz2(AT(F,q,0,0)),xz2(AT(F,F.L/2,-1.3,0)));bx('plain',g,0,g.L,.04,.06,0,1.1,[hx(0x7f9a8c),hx(0x9a8a6a),hx(0x6f8794)][(ai+ri)%3]);sign(g,.3,1.5,1.3,2.45,.07,TXB,56);bx('metal',g,1.75,2.4,.04,.12,1.3,1.8,hx(0xb03028))}}}
   // round lamps with the goods painted on, two by two over the lane
   if(!LO)for(let b=b0+1.5;b<b1;b+=4.6)for(const s of[-1,1]){const p=AT(W,ax+s*.42,b,3.35),G={o:[p[0],p[2]],u:W.u,n:W.n};for(const d of[-1,1]){const c=[],q=[],m=14;for(let i=0;i<m;i++){const t=i/m*Math.PI*2;c.push([Math.cos(t)*.34,3.35+Math.sin(t)*.34]);q.push([Math.cos(t)*.25,3.35+Math.sin(t)*.25])}K.poly('lamp',G,c,d*.04,hx(0x2a4fa0),d);K.poly('lamp',G,q,d*.05,hx(0xe8b844),d)}rod('metal',[p[0],3.69,p[2]],[p[0],EV,p[2]],.01,DK,3)}}));
 // ---- outer walls of the sheds
 {const FW=face(P(-85,19),P(-85,84),M);wall('corr',FW,0,FW.L,0,EV,0,[],[.4,.42,.42]);solid(-85.1,-84.9,10,84,8);bx('plain',FW,0,FW.L,-.1,.06,0,.9,CONC);
  const gable=(F,spans,Yc)=>{for(const[a0,a1]of spans){const m=(a0+a1)/2;K.poly('corr',F,[[a0,Yc],[a1,Yc],[a1,EV],[m,RG],[a0,EV]],0,[.42,.46,.46])}};
  // 大明街 side: shutters between the three lane mouths
  const S0=face(P(-85,84),P(-40.1,84),M),mouths=[AX[0],AX[2],AX[4]].map(a=>T(S0,a,84)).sort((x,y)=>x-y),t=a=>T(S0,a,84);
  gable(S0,SPAN.slice(0,2).map(([a,b])=>[t(a),t(b)].sort((x,y)=>x-y)),3.3);{const q=[t(-50.4),t(-40.1)].sort((x,y)=>x-y),pk=t(-41.7);K.poly('corr',S0,q[0]===t(-50.4)?[[q[0],3.3],[q[1],3.3],[q[1],RG-.4],[pk,RG],[q[0],EV]]:[[q[0],3.3],[q[1],3.3],[q[1],EV],[pk,RG],[q[0],RG-.4]],0,[.42,.46,.46])}
  let p=0;for(const c of[...mouths,null]){const e=c==null?S0.L:c-1.6;const L=e-p,n=Math.max(1,Math.round(L/3.4));if(L>.3){for(let i=0;i<n;i++)shop(S0,p+L*i/n,p+L*(i+1)/n,.4,null,{h:3.3,top:[.36,.4,.4]});awn(S0,p+.1,e-.1,[GRN,BLU,STR][n%3],3.2,1.3);ocol(K.wf(S0),p,e,-.4,0,0,4)}if(c!=null){bx('plain',S0,c-1.6,c+1.6,-.1,.12,2.85,3.35,hx(0xd89c3c));sign(S0,c-1.5,c+1.5,2.9,3.3,.14,text('第五市場',{bg:YEL,fg:'#4a2c18',f:K.SERIF,sz:.8}),80);p=c+1.6}}
  // cut corner to 自立街
  const SE=face(P(-40.1,83.9),P(-33,77),M);wall('corr',SE,0,SE.L,0,EV+.1,0,[],[.42,.46,.46]);K.poly('corr',SE,T(SE,-33,77)<1?[[0,EV],[SE.L,EV],[SE.L,RG]]:[[0,RG],[0,EV],[SE.L,EV]],0,[.42,.46,.46]);ocol(K.wf(SE),0,SE.L,-.3,0,0,4);bx('plain',SE,0,SE.L,0,.05,0,.8,CONC);
  // 自立街 side: small shops facing the street, entrance with the red slatted sign at the cross lane
  const E=face(P(-33,32),P(-33,77),M),e=b=>T(E,-33,b),[m0,m1]=[e(44.2),e(47.8)].sort((x,y)=>x-y),seg=[[e(32),e(44.2)],[e(47.8),e(77)]].map(q=>q.sort((x,y)=>x-y)),E2=sub(E,0,-1.2);E2.L=E.L;E2.n=E.n;
  bx('plain',E,0,E.L,-.15,.12,3.45,EV+.1,[.4,.43,.43]);seg.forEach(([s,f],q)=>{const n=Math.round((f-s)/3.6);for(let i=0;i<n;i++){const a=s+(f-s)*i/n,b=s+(f-s)*(i+1)/n;shop(E2,a,b,2.6,[['cloth','soup',null],['veg','drink',null,'grill','fruit','dry',null,'ware']][q][i%8]||null,{h:3.45});bx('metal',E,a-.06,a+.06,-.2,-.06,0,3.45,STEEL);if(i%3!==2)awn(E,a+.1,b-.1,[GRN,RED,BLU,STR][(i+q)%4],3.2+(i%2)*.1,1.4+(i%2)*.4)}});
  bx('plain',E,m0-.4,m1+.4,.1,.2,3.2,5.6,hx(0x7a1a10));for(let a=m0-.35;a<m1+.35;a+=.2)bx('plain',E,a,a+.13,.2,.27,3.25,5.55,hx(0xc23a22));
  bx('lamp',E,m0,m1,-.4,-.32,3.3,3.36,[1,.98,.92]);sign(E,m0-.2,m1+.2,3.5,5.2,.29,(k,w,h)=>{k.fillStyle='#f4ece0';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.36}px ${K.SERIF}`;k.fillText('第五市場',w*.5,h*.36,w*.9);k.font=`bold ${h*.17}px serif`;k.fillText('THE FIFTH MARKET',w*.5,h*.72,w*.9)},110);
  for(const a of[m0,m1]){bx('metal',E,a-.12,a+.12,-.12,.12,0,3.45,TEAL)}
  // side walls of the cross lane mouth, back wall of the street shops
  bx('plain',W,-37.0,-36.86,32,44.2,0,3.4,CONC);bx('plain',W,-37.0,-36.86,47.8,77,0,3.4,CONC);solid(-37.1,-36.8,32,44.2,4);solid(-37.1,-36.8,47.8,79,4)}
 // ---- umbrellas and stalls out on the pavement along 自立街 and the corner
 for(const[a,b,c]of[[-41.8,8.7,0xa8455a],[-31.6,22,0x5a4a8a],[-31.6,27.4,0xb03a3a],[-31.6,52,0x2f6f9e],[-31.6,60.6,0xb03a3a]]){const p=AT(W,a,b,0),n=8,col=hx(c);rod('metal',[p[0],0,p[2]],[p[0],2.75,p[2]],.03,[.5,.51,.52],5);for(let i=0;i<n;i++){const t=i/n*Math.PI*2+.4,u=(i+1)/n*Math.PI*2+.4,r=1.5,q=t=>[p[0]+Math.cos(t)*r,2.3,p[2]+Math.sin(t)*r],A=q(t),B=q(u),top=[p[0],2.85,p[2]];put('plain',A,B,top,top,MKUV,i%2?col:col.map(v=>v*.85),[p[0],0,p[2]]);put('plain',[A[0],2.12,A[2]],[B[0],2.12,B[2]],B,A,MKUV,col,[p[0],2.2,p[2]])}bx('plain',W,a-.3,a+.3,b-.3,b+.3,0,.14,CONC);ocol(WF,a-.15,a+.15,b-.15,b+.15,0,2)}
 for(const k in SL)ekInst(STALL[k],SL[k],false,40);
 K.done()}
