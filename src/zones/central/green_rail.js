await LOAD.step(.58,'蓋綠空鐵道');
// ---------- 綠空鐵道1908, south section (國光路 → 互助街): the old railway embankment as a raised garden, with bridges over 民生路, 綠川 and 台中路 ----------
// After photos of June 2023 (Wikimedia Commons, 臺中綠空鐵道1908 Taichung Overpass 01–12) and written accounts: three greys of plank paving, one track kept in ballast and one in lawn, brown timber decks with
// the riveted girders of the old bridges standing on them, bar tables along glass railings, black planters, weathering-steel frames over the track, station-style totems, the grey perforated lift tower and the white
// tunnel through the bank. The line, the streets under it and the end points are mapped (OSM). Estimated: the height (GR.Y), and where along the line the hut, tunnel, pavilion, frames and side stairs stand.
if(GREENR){const GR=GREENR,Y=GR.Y,LO=QN==='low',hx=MKHX,W=[1,1,1],F={o:[0,0],u:[1,0],n:[0,1]},FR={cx:0,cz:0,ax:1,az:0},S=GR.S,zN=GR.N,BR=GR.bridges,X0=GR.x0,X1=GR.x1;
 const T1=17.9,T2=21.9,GA=.56,CONC=hx(0xb3b0a8),DK=hx(0x23272a),COR=hx(0x7a4128),TIM=hx(0xffffff),STA=hx(0xb9bfc2),WHT=hx(0xeef0ef),h=(a,b)=>zh(a,b,61);
 LMX();{const T=(w,f)=>ctex(w,w,f),spk=(k,w,n,a,s)=>{for(let i=0;i<n;i++){k.fillStyle=h(i,s)<.5?`rgba(30,28,24,${a})`:`rgba(255,253,246,${a})`;k.fillRect(zh(i,s,1)*w,zh(i,s,2)*w,1.6,1.6)}};
  LMT.gpave=MKSTD({map:T(512,k=>{for(let j=0;j<16;j++){let x=-zh(j,1,3)*90;for(let i=0;x<512;i++){const w=64+zh(i,j,4)*64,v=zh(i,j,5),c=v<.13?[118,113,105]:v<.32?[160,157,150]:[196+v*18,194+v*18,188+v*17];k.fillStyle=`rgb(${c.map(q=>q*.84|0)})`;k.fillRect(x,j*32,w,32);k.fillStyle='rgba(70,66,60,.55)';k.fillRect(x,j*32,1.5,32);x+=w}k.fillStyle='rgba(70,66,60,.55)';k.fillRect(0,j*32,512,1.5)}spk(k,512,5000,.1,6)}),roughness:.85});
  LMT.gtimb=MKSTD({map:T(256,k=>{for(let j=0;j<14;j++){const v=.9+zh(j,7,1)*.2,y=j*256/14;k.fillStyle=`rgb(${118*v|0},${88*v|0},${74*v|0})`;k.fillRect(0,y,256,19);k.fillStyle='rgba(30,18,12,.8)';k.fillRect(0,y,256,2);for(let i=0;i<30;i++){k.fillStyle=`rgba(40,24,16,${zh(i,j,3)*.2})`;k.fillRect(zh(i,j,4)*256,y+2+zh(i,j,5)*15,30+zh(i,j,6)*70,1)}}}),roughness:.8});
  LMT.gbal=MKSTD({map:T(256,k=>{k.fillStyle='#57524a';k.fillRect(0,0,256,256);const C=['#8d8579','#a39a8c','#776d60','#94806c','#b0a899'];for(let i=0;i<900;i++){const x=zh(i,8,1)*256,y=zh(i,8,2)*256;k.fillStyle=C[i%5];k.beginPath();k.ellipse(x,y,4+zh(i,8,3)*5,3+zh(i,8,4)*4,zh(i,8,5)*3,0,6.3);k.fill()}}),roughness:1});
  LMT.gwall=MKSTD({map:T(512,k=>{k.fillStyle='#b9b6ad';k.fillRect(0,0,512,512);spk(k,512,6000,.09,9);for(let i=0;i<46;i++){const x=zh(i,10,1)*512,l=90+zh(i,10,2)*330,g=k.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(58,55,46,.32)');g.addColorStop(1,'rgba(58,55,46,0)');k.fillStyle=g;k.fillRect(x,0,3+zh(i,10,3)*16,l)}k.fillStyle='rgba(60,57,50,.6)';k.fillRect(0,0,2.5,512);k.fillRect(256,0,2.5,512);k.fillRect(0,340,512,2)}),roughness:.95});
  LMT.griv=MKSTD({map:T(256,k=>{k.fillStyle='#c4c6c2';k.fillRect(0,0,256,256);for(let i=0;i<60;i++){k.fillStyle=`rgba(122,66,30,${.08+zh(i,11,1)*.25})`;k.fillRect(zh(i,11,2)*256,zh(i,11,3)*256,3+zh(i,11,4)*24,2+zh(i,11,5)*12)}for(let i=0;i<16;i++)for(const y of[22,48,208,234]){k.fillStyle='rgba(60,40,26,.55)';k.beginPath();k.arc(i*16+9,y+1.5,5,0,7);k.fill();k.fillStyle='#d6d6d0';k.beginPath();k.arc(i*16+8,y,4,0,7);k.fill()}}),roughness:.6,metalness:.25});
  LMT.givy=MKSTD({map:ctex(512,512,k=>{for(let i=0;i<5200;i++){const u=zh(i,14,1),v=zh(i,14,2),top=.12+.3*Math.abs(Math.sin(u*9+1))+.25*Math.abs(Math.sin(u*23));if(v<top*(.55+.6*zh(i,14,3))||v<.9&&zh(i,14,6)>.35+v)continue;const edge=Math.min(u,1-u)*9;if(zh(i,14,7)>edge+v*.5)continue;const c=zh(i,14,4);k.fillStyle=`rgb(${52+c*52|0},${84+c*56|0},${34+c*26|0})`;k.beginPath();k.ellipse(u*512,v*512,5+zh(i,14,5)*5,4+zh(i,14,8)*3,zh(i,14,9)*3,0,7);k.fill()}}),alphaTest:.5,roughness:.9});
  LMT.gperf=MKSTD({map:T(128,k=>{k.fillStyle='#8f9598';k.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const r=2.6+3.4*zh(i,j,12);k.fillStyle='#1d2124';k.beginPath();k.arc(i*16+(j%2?12:4),j*16+8,r,0,7);k.fill()}k.fillStyle='#6c7275';k.fillRect(0,0,128,3);k.fillRect(0,0,3,128)}),roughness:.5,metalness:.4});}
 // one kit per 120 m, so what is out of sight is not drawn
 const KS=new Map(),K=x=>{const i=Math.floor((x-X0)/120);return KS.get(i)||KS.set(i,landmarkKit()).get(i)};
 const top=(m,x0,x1,z0,z1,y,s=2,col=W)=>{for(let a=x0;a<x1-.01;){const b=Math.min(x1,(Math.floor((a-X0)/120+1e-6)+1)*120+X0);K((a+b)/2).put(m,[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1],[a/s,z0/s,b/s,z1/s],col,[(a+b)/2,y-9,(z0+z1)/2]);a=b}};
 const bx=(m,x0,x1,z0,z1,y0,y1,col=W)=>{for(let a=x0;a<x1-.001;){const b=Math.min(x1,(Math.floor((a-X0)/120+1e-6)+1)*120+X0);K((a+b)/2).bx(m,F,a,b,z0,z1,y0,y1,col);a=b}};
 const solid=(x0,x1,z0,z1,y0,y1)=>{for(let a=x0;a<x1-.01;a+=60)col(a,Math.min(x1,a+60),z0,z1,y0,y1)};
 const vface=(m,x0,x1,z,dir,y0,y1,s=4,cl=W)=>{for(let a=x0;a<x1-.01;){const b=Math.min(x1,(Math.floor((a-X0)/120+1e-6)+1)*120+X0);K((a+b)/2).put(m,[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z],[a/s,y0/s,b/s,y1/s],cl,[(a+b)/2,(y0+y1)/2,z-dir]);a=b}};
 const xface=(m,x,z0,z1,dir,y0,y1,s=4,cl=W)=>K(x+(dir<0?.1:-.1)).put(m,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],[z0/s,y0/s,z1/s,y1/s],cl,[x-dir,(y0+y1)/2,(z0+z1)/2]);
 // ---- openings in the paving: end stairs, the two side stairs, lift
 const ST=GR.stairs,LF=GR.lift,TN=GR.tunnel,holes=[...ST.map(s=>[s.x0,s.x1,s.z0,s.z1]),[LF[0],LF[1],LF[2],LF[3]]],onB=x=>BR.find(b=>x>b.x0&&x<b.x1);
 {const w=GR.floor;for(const[a,b,n]of w)walkFloor(FR,a,b,n,S,Y,holes)}
 // ---- bank: concrete retaining walls, bridge abutments
 for(const[a,b,n]of GR.bank){
  // walls, broken where a side stair or the tunnel cuts in
  const cuts=ST.filter(s=>s.side&&s.x0>=a-.1&&s.x1<=b+.1).map(s=>[s.x0,s.x1,s]);const parts=[];let p=a;const mouth=TN[0]>a&&TN[1]<b?TN:null;for(const c of[...cuts,...(mouth?[[TN[0],TN[1],null]]:[])].sort((q,r)=>q[0]-r[0])){if(c[0]>p+.01)parts.push([p,c[0]]);p=c[1]}if(b>p+.01)parts.push([p,b]);
  for(const[q,r]of parts){vface('gwall',q,r,n,-1,0,Y+.35);bx('gwall',q,r,n,n+.28,Y,Y+.35,CONC)}
  for(const c of cuts)vface('gwall',c[0],c[1],c[2].z1,-1,0,Y);
  if(mouth)bx('gwall',TN[0],TN[1],n,n+.28,Y,Y+.35,CONC);
  if(mouth){vface('gwall',a,TN[0],S,1,0,Y+.35);vface('gwall',TN[1],b,S,1,0,Y+.35)}else vface('gwall',a,b,S,1,0,Y+.35);bx('gwall',a,b,S-.28,S,Y,Y+.35,CONC);
  for(const[x,d]of[[a,-1],[b,1]]){if(ST.some(s=>!s.side&&Math.abs((d<0?s.x1:s.x0)-x)<.1))continue;const z0=cuts.some(c=>Math.abs((d<0?c[0]:c[1])-x)<.1)?cuts.find(c=>Math.abs((d<0?c[0]:c[1])-x)<.1)[2].z1:n;
   if(d<0&&Math.abs(LF[0]-x)<.1){xface('gwall',x,z0,LF[2],d,0,Y);xface('gwall',x,LF[3],S,d,0,Y)}else xface('gwall',x,z0,S,d,0,Y)}
  // colliders: the solid bank without stairs, lift and tunnel
  const zs=[...new Set([n,S,...cuts.map(c=>c[2].z1),...(LF[0]>=a-.1&&LF[1]<=b?[LF[2],LF[3]]:[])])].sort((q,r)=>q-r);
  for(let i=1;i<zs.length;i++){const z=(zs[i-1]+zs[i])/2,cx=[...cuts.filter(c=>z<c[2].z1).map(c=>[c[0],c[1]]),...(mouth?[[TN[0],TN[1]]]:[]),...(z>LF[2]&&z<LF[3]&&LF[0]>=a-.1&&LF[1]<=b?[[LF[0],LF[1]]]:[])].sort((q,r)=>q[0]-r[0]);let u=a;for(const c of cx){if(c[0]>u+.01)solid(u,c[0],zs[i-1],zs[i],0,Y-.1);u=c[1]}if(b>u+.01)solid(u,b,zs[i-1],zs[i],0,Y-.1)}
  // climbing fig in patches on the outer walls, thick at the foot and ragged at the top
  for(const[z,d]of[[n,-1],[S,1]])for(let x=a+1;x<b-7;x+=6){const t=h(x,z);if(h(Math.floor(x/19),z)<.5||cuts.some(c=>d<0&&x+6>c[0]-.3&&x<c[1]+.3)||mouth&&x+6>TN[0]-.6&&x<TN[1]+.6)continue;const y1=2.6+t*2.7,m=t<.5;K(x+3).put('givy',[x,0,z+d*.05],[x+6,0,z+d*.05],[x+6,y1,z+d*.05],[x,y1,z+d*.05],m?[1,0,0,1]:[0,0,1,1],W,[x+3,2,z-d])}}
 // ---- bridges
 for(const b of BR){const n=b.n,m=(b.x0+b.x1)/2;
  for(const z of[n,S-.3]){bx('griv',b.x0-.4,b.x1+.4,z,z+.3,Y-.95,Y-.02,hx(0x7f8a86));bx('metal',b.x0-.4,b.x1+.4,z-.1,z+.4,Y-.98,Y-.92,hx(0x59625f));if(!LO)for(let x=b.x0+.6;x<b.x1;x+=1.5)bx('metal',x-.04,x+.04,z-.09,z+.39,Y-.92,Y-.05,hx(0x6c7672))}
  K(m).put('plain',[b.x0,Y-.3,n],[b.x1,Y-.3,n],[b.x1,Y-.3,S],[b.x0,Y-.3,S],MKUV,hx(0x6d6f6c),[m,Y+5,18]);for(let z=n+2;z<S-1;z+=2.6)bx('metal',b.x0,b.x1,z-.12,z+.12,Y-.85,Y-.3,hx(0x5f6865));solid(b.x0,b.x1,n,S,Y-.95,Y-.1);
  top('gtimb',b.x0-2,b.x1+2,n+.3,S-.3,Y+.04,2);
  // the old riveted girders stand on the deck, black glass between them where the track ran
  const g0=b.x0-1.2,g1=b.x1+1.2,H=.95;for(const z of[T1-1.15,T1+.85]){const P=[[g0,0],[g1,0],[g1,.32],[g1-.7,.74],[g1-1.8,H],[g0+1.8,H],[g0+.7,.74],[g0,.32]].map(q=>[q[0],Y+.02+q[1]]);K(m).ext('griv',F,P,z,z+.3)}
  bx('glass',g0+1.2,g1-1.2,T1-.85,T1+.85,Y+.3,Y+.62,hx(0x2a3136));bx('griv',g0,g0+.5,T1-.85,T1+.85,Y,Y+.32);bx('griv',g1-.5,g1,T1-.85,T1+.85,Y,Y+.32);solid(g0,g1,T1-1.2,T1+1.2,Y,Y+1.1);
  // bar tables on both sides with stools, glass railings
  for(const[z,d]of[[n+.62,1],[S-.62,-1]]){bx('metal',b.x0+1,b.x1-1,Math.min(z-d*.2,z+d*.2),Math.max(z-d*.2,z+d*.2),Y+1.06,Y+1.12,DK);for(let x=b.x0+1.4;x<b.x1-1;x+=2.4)K(m).bx('metal',F,x-.03,x+.03,z-.16,z+.16,Y+.02,Y+1.06,DK,[[x-.03,z-.2],[x+.03,z-.2],[x+.03,z+.05],[x-.03,z+.05]]);
   for(let x=b.x0+2.2;x<b.x1-1.4;x+=1.25){const s=z+d*.62;K(m).lathe('metal',F,x,s,[[.17,Y+.02],[.17,Y+.05],[.035,Y+.06],[.035,Y+.72],[.17,Y+.73],[.17,Y+.79],[0,Y+.8]],LO?6:10,DK);SITP.push({x,y:Y,z:s,yaw:d>0?0:Math.PI,sh:.78})}}
  for(const z of[n+.12,S-.12]){bx('glz',b.x0-.6,b.x1+.6,z-.012,z+.012,Y+.1,Y+1.14);bx('metal',b.x0-.6,b.x1+.6,z-.03,z+.03,Y+1.14,Y+1.19,STA);bx('metal',b.x0-.6,b.x1+.6,z-.04,z+.04,Y,Y+.1,DK);for(let x=b.x0-.5;x<b.x1+.6;x+=1.6)bx('metal',x-.025,x+.025,z-.03,z+.03,Y,Y+1.15,STA)}
  // paving under the bridge beside the kerbs
  if(b.road)for(const[p,q]of[[b.x0,b.road[0]],[b.road[1],b.x1]])for(let z=n;z<S;z+=8)top('gpave',p,q,z,Math.min(S,z+8),.11,3,hx(0xc9c6bf))}
 // ---- surface of the bank: planks, ballast track, lawn track, beds
 const lawn=(x0,x1,z0,z1,y=Y+.05)=>{for(let a=x0;a<x1-.01;a+=20){const b=Math.min(x1,a+20);quadOut('grass',[[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1]],[(a+b)/2,y-9,(z0+z1)/2],[a/4,z0/4,b/4,z1/4],WHITE)}};
 // cut a strip along x round the holes
 const strip=(a,b,z0,z1,f)=>{const H=holes.filter(q=>q[2]<z1-.05&&q[3]>z0+.05&&q[1]>a&&q[0]<b).sort((p,q)=>p[0]-q[0]);let p=a;for(const q of H){if(q[0]>p+.05)f(p,q[0],z0,z1);if(q[2]>z0+.05)f(Math.max(p,q[0]),Math.min(b,q[1]),z0,q[2]);if(q[3]<z1-.05)f(Math.max(p,q[0]),Math.min(b,q[1]),q[3],z1);p=Math.max(p,q[1])}if(b>p+.05)f(p,b,z0,z1)};
 const kerb=(a,b,z0,z1,y1=Y+.22,c=hx(0x8f8c85))=>{for(const z of[z0,z1])bx('plain',a,b,z-.05,z+.05,Y-.02,y1,c);for(const x of[a,b])bx('plain',x-.05,x+.05,z0,z1,Y-.02,y1,c)};
 const COLR=[0x5d7c39,0x6c8b42,0x4f6e35,0x86a04a],tree=(x,z,s,sp)=>{TREES.push([x,z,s,sp,Y]);XTREE.add(TREES[TREES.length-1]);col(x-.18,x+.18,z-.18,z+.18,Y,Y+3)};
 for(const[a,b,n]of GR.bank){const e0=ST.find(s=>!s.side&&Math.abs(s.x1-a)<.1)?a+3:a+2,e1=ST.find(s=>!s.side&&Math.abs(s.x0-b)<.1)?b-3:b-2,wide=n<12;
  strip(a,b,n+.28,T1-1,(p,q,z0,z1)=>top('gpave',p,q,z0,z1,Y+.02,4));strip(a,b,T1+1,T2-.95,(p,q,z0,z1)=>top('gpave',p,q,z0,z1,Y+.02,4));strip(a,b,T2+.95,S-.28,(p,q,z0,z1)=>top('gpave',p,q,z0,z1,Y+.02,4));
  // track 1 in ballast on timber sleepers, track 2 in lawn; planks where people cross
  for(const[z,m]of[[T1,'gbal'],[T2,'lawn']]){const zz=[z-(z===T1?1:.95),z+(z===T1?1:.95)];let p=e0;const X=[];for(let x=a+22;x<b-16;x+=38)X.push(x);top('gpave',a,e0,zz[0],zz[1],Y+.02,4);top('gpave',e1,b,zz[0],zz[1],Y+.02,4);
   for(const c of[...X,e1]){const q=c===e1?e1:c-1.4;if(q>p+.3){if(m==='gbal'){top(m,p,q,...zz,Y+.07,1.6);bx('plain',p,q,zz[0]-.05,zz[0]+.05,Y,Y+.1,hx(0x7f7c75));bx('plain',p,q,zz[1]-.05,zz[1]+.05,Y,Y+.1,hx(0x7f7c75));if(!LO)for(let x=p+.3;x<q-.1;x+=.62)bx('plain',x-.11,x+.11,z-.92,z+.92,Y+.06,Y+.13,hx(0x66554a).map(v=>v*(.8+.4*h(x,z))))}else lawn(p,q,...zz)}if(c!==e1)top('gpave',c-1.4,c+1.4,...zz,Y+.02,4);p=c+1.4}
   for(const s of[-1,1])bx('metal',e0,e1,z+s*GA-.035,z+s*GA+.035,Y+.02,Y+(m==='gbal'?.24:.1),hx(m==='gbal'?0x6b4a38:0x7a6353));
   if(m==='gbal')for(const s of[-1,1])top('metal',e0,e1,z+s*GA-.03,z+s*GA+.03,Y+.243,2,hx(0x9a9c9b))}
  // beds: hedge in black planters along the south edge; lawn with trees, shrubs and benches along the north edge where the bank is wide
  for(let x=a+5;x<b-9;x+=14){const k=h(x,1);const L=Math.min(b-4,x+(k<.35?7:11));kerb(x,L,S-2.05,S-.45,Y+(k<.5?.55:.2),k<.5?DK:undefined);if(k<.5)solid(x,L,S-2.05,S-.45,Y,Y+.9);top('plain',x+.05,L-.05,S-2,S-.5,Y+(k<.5?.5:.12),2,hx(0x4a3a2c));
   for(let q=x+.5;q<L-.3;q+=LO?1.5:.8)for(const o of k<.5?[1.25]:[.9,1.6]){const t=h(q,o);LEAFY.push(['bush',q,Y+(k<.5?.42:.08),S-o,.52+t*.12,(k<.5?.75:.35)+t*.3,.5+t*.1,t*6,COLR[(k*13|0)%4]])}
   if(k>=.5&&L-x>8)tree(x+4.5,S-1.25,.42+k*.12,k>.75?'luan':'terminalia')}
  if(wide)for(let x=a+4;x<b-10;x+=17){const k=h(x,2),L=Math.min(b-3.5,x+13),busy=[...holes,[TN[0]-1,TN[1]+1,n,n+4],...GR.spots.map(s=>[s.x-s.r,s.x+s.r,n,16])].some(q=>q[2]<n+3.4&&q[1]>x-1&&q[0]<L+1);if(busy||L-x<6)continue;
   kerb(x,L,n+.45,n+3.1);lawn(x+.05,L-.05,n+.5,n+3.05,Y+.17);
   tree(x+3,n+1.8,.58+k*.18,['luan','camphor','terminalia'][k*3|0]);if(L-x>10)tree(x+9.5,n+1.6,.5+k*.2,k>.5?'luan':'camphor');
   for(let i=0;i<(LO?3:9);i++){const q=x+.7+h(x,i+5)*(L-x-1.4),t=h(q,3);LEAFY.push(['bush',q,Y+.12,n+.9+h(i,x)*1.7,.35+t*.35,.4+t*.5,.35+t*.35,t*6,COLR[(i+x|0)&3]])}
   // stone bench on the path side
   {const c=(x+L)/2;bx('plain',c-1.4,c+1.4,n+3.25,n+3.75,Y+.02,Y+.45,hx(0xc9c6bd));bx('gtimb',c-1.3,c+1.3,n+3.27,n+3.73,Y+.45,Y+.5);solid(c-1.4,c+1.4,n+3.25,n+3.75,Y,Y+.5);for(const o of[-.8,0,.8])SITP.push({x:c+o,y:Y,z:n+3.5,yaw:0,sh:.5})}}
  // railing: dark upright bars between posts (photo), and the wall that keeps people on the bank
  for(const z of[n+.14,S-.14]){const cut=z<16?ST.filter(s=>s.side&&s.x0>=a-.1&&s.x1<=b+.1):[];let p=a+.3;for(const c of[...cut.map(s=>[s.x0,s.x1]),[b-.3,b]]){const q=Math.min(b-.3,c[0]);if(q>p+.2){bx('metal',p,q,z-.03,z+.03,Y+1.3,Y+1.36,DK);bx('metal',p,q,z-.025,z+.025,Y+.42,Y+.47,DK);const d=LO?.6:.14;for(let x=p;x<=q;x+=d)bx('metal',x-.011,x+.011,z-.03,z+.03,Y+.36,Y+1.32,DK)}p=c[1]}}}
 // edges you cannot walk over
 for(const[a,b,n]of[...GR.bank,...BR.map(b=>[b.x0,b.x1,b.n])]){const cut=ST.filter(s=>s.side&&s.x0>=a-.1&&s.x1<=b+.1);let p=a;for(const s of cut){solid(p,s.x0,n,n+.2,Y,Y+1.4);p=s.x1}if(b>p)solid(p,b,n,n+.2,Y,Y+1.4);solid(a,b,S-.2,S,Y,Y+1.4)}
 for(const[x,z0,z1]of GR.ends)col(x-.1,x+.1,z0,z1,Y,Y+1.4),bx('gwall',x-.14,x+.14,z0,z1,0,Y+.35),bx('metal',x-.03,x+.03,z0,z1,Y+1.3,Y+1.36,DK),(()=>{for(let z=z0;z<z1;z+=.14)bx('metal',x-.02,x+.02,z-.011,z+.011,Y+.3,Y+1.3,DK)})();
 // ---- stairs: up = direction in x that climbs
 for(const s of ST){const N=Math.round(Y/.169),L=s.x1-s.x0,d=L/N,G={o:[s.up>0?s.x0:s.x1,0],u:[s.up,0]};
  for(let i=0;i<N;i++){const a=s.up>0?s.x0+i*d:s.x1-(i+1)*d,y=Y*(i+1)/N;bx('plain',a,a+d,s.z0,s.z1,i&&!LO?y-.4:0,y,hx(0xb7b5ae));bx(TODS_LIT(i)?'lamp':'plain',s.up>0?a-.005:a+d-.03,s.up>0?a+.03:a+d+.005,s.z0+.15,s.z1-.15,y-.05,y+.004,TODS_LIT(i)?hx(0xe8d9a8):hx(0x8d8a83))}
  walkStair({cx:G.o[0],cz:0,ax:s.up,az:0},0,L,s.up>0?s.z0:-s.z1,s.up>0?s.z1:-s.z0,0,Y);
  const side=s.side?[s.z0+.06]:[s.z0+.06,s.z1-.06],rail=s.side?[s.z0+.12,s.z1-.12]:[s.z0+.35,(s.z0+s.z1)/2,s.z1-.35],xa=s.up>0?s.x0:s.x1,xb=s.up>0?s.x1:s.x0,k=K((s.x0+s.x1)/2);
  for(const z of side){k.ext('gwall',F,[[xa,0],[xb,0],[xb,Y+.35],[xa,.35]],z-.14,z+.14,CONC);for(let i=0;i<8;i++){const q=s.x0+L*i/8,r=s.x0+L*(i+1)/8,y=Y*(s.up>0?i:7-i)/8;col(q,r,z-.14,z+.14,Math.max(0,y-.6),y+1.9)}}
  for(const z of rail){k.rod('metal',[xa,1,z],[xb,Y+1,z],.028,STA,8);for(let i=0;i<=5;i++){const t=i/5,x=xa+(xb-xa)*t;k.rod('metal',[x,Y*t,z],[x,Y*t+1,z],.022,STA,6)}}}
 // paved forecourts at the foot of the two end stairs
 for(const[a,b,z0,z1]of GR.court)for(let z=z0;z<z1;z+=6)top('gpave',a,b,z,Math.min(z1,z+6),.125,4);
 // ---- lift tower: grey perforated steel that leans in toward the top
 {const[a,b,z0,z1]=LF,cx=(a+b)/2,cz=(z0+z1)/2,H=Y+4.1,k=K(cx),G2={o:[0,0],u:[0,1],n:[-1,0]};lift({cx,cz,ax:1,az:0},(b-a)/2,(z1-z0)/2,[{y:0,v:.12,side:-1},{y:Y,v:.03,side:1}]);
  for(const[z,d]of[[z0,-1],[z1,1]])k.put('gperf',[a,0,z],[b,0,z],[b,H,z],[a,H+.9,z],[0,0,1.6,5],W,[cx,3,z-d]);
  const pan=(x,d,y,yt)=>{const o=x+d*.01;for(const[p,q,r,t]of[[z0,cz-LDW,0,yt],[cz+LDW,z1,0,yt],[cz-LDW,cz+LDW,0,y],[cz-LDW,cz+LDW,y+LDH+.1,yt]])if(t>r+.02)k.put('gperf',[o,r,p],[o,r,q],[o,t,q],[o,t,p],[p/1.6,r/1.6,q/1.6,t/1.6],W,[x-d,3,cz])};pan(a,-1,0,H+.9);pan(b,1,Y,H);k.put('metal',[a,H+.9,z0],[b,H,z0],[b,H,z1],[a,H+.9,z1],MKUV,hx(0x6c7275),[cx,0,cz]);
  for(const x of[a,b])for(const z of[z0,z1])k.rod('metal',[x,0,z],[x,H+(x===a?.9:0),z],.06,DK,6);for(const[x,y,d]of[[a,0,-1],[b,Y,1]]){for(const s of[-1,1])bx('metal',x+Math.min(0,d*.09),x+Math.max(0,d*.09),cz+s*(LDW+.06)-.06,cz+s*(LDW+.06)+.06,y,y+LDH+.16,STA);bx('metal',x+Math.min(0,d*.09),x+Math.max(0,d*.09),cz-LDW,cz+LDW,y+LDH+.04,y+LDH+.16,STA)}
  const f=k.face([a,z0],[a,z1],[b,cz]);k.sign(f,.35,2.5,Y+1.2,Y+2.5,.03,(c,w,q)=>{c.fillStyle='#f2f3f1';c.font=`bold ${q*.3}px sans-serif`;c.textAlign='left';c.textBaseline='middle';c.fillText('TAIWAN',w*.06,q*.22);c.fillText('CONNECTION',w*.06,q*.52,w*.9);c.fillText('1908',w*.06,q*.82)});k.sign(f,.35,.9,1.1,1.7,.02,k.text('▲▼',{bg:'#23272a'}))}
 // ---- tunnel through the bank: white arched lining with information panels
 {const[a,b]=TN,n=zN(a),c=(a+b)/2,w=(b-a)/2,sy=1.75,k=K(c),N=LO?8:14,A=[[a,0],[a,sy]];for(let i=1;i<N;i++){const t=Math.PI*(1-i/N);A.push([c+Math.cos(t)*w,sy+Math.sin(t)*w*.92])}A.push([b,sy],[b,0]);
  for(let i=1;i<A.length;i++){const p=A[i-1],q=A[i],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];k.put('plain',[p[0],p[1],n],[q[0],q[1],n],[q[0],q[1],S],[p[0],p[1],S],MKUV,WHT,[2*m[0]-c,2*m[1]-1.4,(n+S)/2])}
  // wall round the mouth
  for(const[z,d]of[[n,-1],[S,1]]){for(let i=2;i<A.length-1;i++){const p=A[i-1],q=A[i];k.put('gwall',[p[0],p[1],z],[q[0],q[1],z],[q[0],Y+.35,z],[p[0],Y+.35,z],[p[0]/4,p[1]/4,q[0]/4,(Y+.35)/4],W,[c,2,z-d])}k.put('gwall',[a,sy,z],[a,sy,z],[a,Y,z],[a,Y,z],MKUV,W,[c,2,z-d]);
   for(let i=1;i<A.length;i++)k.rod('plain',[A[i-1][0],A[i-1][1],z+d*.03],[A[i][0],A[i][1],z+d*.03],.09,WHT,5);k.sign(z===n?k.face([a,z],[b,z],[c,18]):k.face([a,z],[b,z],[c,18]),-.6,b-a+.6,3.65,4.15,.03,k.text('TAIWAN CONNECTION 1908',{fg:'#2a2e30',sz:.62}))}
  for(let z=n;z<S;z+=4)k.put('plain',[a,.1,z],[b,.1,z],[b,.1,Math.min(S,z+4)],[a,.1,Math.min(S,z+4)],MKUV,hx(0x8f938a),[c,-3,z]);
  for(let z=n+1.5;z<S-1;z+=3)k.bx('lamp',F,c-.12,c+.12,z-.6,z+.6,sy+w*.92-.1,sy+w*.92-.05,hx(0xfff4dc));
  for(const[x,d]of[[a,1],[b,-1]]){const f=k.face([x,n],[x,S],[x-d,18]);for(let i=0;i<3;i++)k.sign(f,1+i*5,4.6+i*5,1,1.8,.05,(q,W2,H2)=>{q.fillStyle=i%2?'#3a2a26':'#ece8dd';q.fillRect(0,0,W2,H2);q.fillStyle=i%2?'#e9dccb':'#4b3a30';q.font=`bold ${H2*.2}px sans-serif`;q.textBaseline='middle';q.fillText(['綠空鐵道 1908','舊鐵道的故事','臺中驛'][i],H2*.15,H2*.2);for(let j=0;j<5;j++)q.fillRect(H2*.15,H2*(.4+j*.11),W2*(.3+.5*zh(j,i,3)),H2*.03);q.strokeStyle=q.fillStyle;q.lineWidth=3;q.beginPath();q.moveTo(W2*.55,H2*.75);q.lineTo(W2*.95,H2*.3);q.stroke()})}
  solid(a-.02,a+.12,n,S,0,3);solid(b-.12,b+.02,n,S,0,3)}
 // ---- things on the way
 const totem=(x,z,t,en)=>{const k=K(x);k.bx('plain',F,x-.55,x+.55,z-.09,z+.09,Y,Y+2.35,hx(0x7b6a5d));for(const f of[k.face([x-.55,z-.09],[x+.55,z-.09],[x,z+1]),k.face([x-.55,z+.09],[x+.55,z+.09],[x,z-1])])k.sign(f,.03,1.07,Y+.1,Y+2.3,.012,(c,w,q)=>{c.fillStyle='#7b6a5d';c.fillRect(0,0,w,q);c.fillStyle='#f0ebe2';c.textAlign='center';c.font=`bold ${w*.17}px sans-serif`;c.fillText(t,w/2,q*.17);c.font=`${w*.07}px sans-serif`;c.fillText(en,w/2,q*.21);c.strokeStyle='#f0ebe2';c.lineWidth=1.5;c.strokeRect(w*.3,q*.05,w*.4,q*.05);c.strokeStyle='#e8762c';c.lineWidth=w*.05;c.beginPath();c.moveTo(w*.5,q*.32);c.lineTo(w*.5,q*.95);c.stroke();c.lineWidth=2;for(let i=0;i<12;i++){const y=q*(.35+i*.05);c.beginPath();c.moveTo(w*.5,y);c.lineTo(w*(i%2?.72:.28),y);c.stroke()}});col(x-.55,x+.55,z-.12,z+.12,Y,Y+2.4)};
 const frame=x=>{for(const s of[-1,1]){const z=T1+s*1.55;bx('plain',x-1.1,x+1.1,z-.09,z+.09,Y,Y+2.7,COR);col(x-1.1,x+1.1,z-.1,z+.1,Y,Y+2.7)}bx('plain',x-1.3,x+1.3,T1-1.75,T1+1.75,Y+2.7,Y+2.88,COR)};
 const post=(x,z)=>{const k=K(x);k.bx('plain',F,x-.06,x+.06,z-.06,z+.06,Y,Y+3.5,WHT);k.bx('plain',F,x-.55,x+.55,z-.07,z+.07,Y+3.3,Y+3.42,WHT);k.bx('lamp',F,x-.5,x+.5,z-.05,z+.05,Y+3.27,Y+3.3,hx(0xfff0d2));GR.glow.push([x,Y+3.2,z,Y+.05]);col(x-.1,x+.1,z-.1,z+.1,Y,Y+3)};
 // old catenary portal kept over both tracks, with a hanging name board
 const portal=(x,t)=>{const k=K(x),z0=15.7,z1=24,y=Y+6;for(const z of[z0,z1]){for(const q of[-.16,.16])for(const r of[-.16,.16])k.rod('metal',[x+q,Y,z+r],[x+q,y+.5,z+r],.03,hx(0x4d5753),4);if(!LO)for(let i=0;i<10;i++)k.rod('metal',[x-.16,Y+i*.62,z-.16],[x+.16,Y+(i+1)*.62,z-.16],.016,hx(0x4d5753),4);col(x-.25,x+.25,z-.25,z+.25,Y,Y+4)}for(const q of[0,.5])for(const r of[-.16,.16])k.rod('metal',[x+r,y+q,z0],[x+r,y+q,z1],.03,hx(0x4d5753),4);if(!LO)for(let i=0;i<12;i++)k.rod('metal',[x-.16,y+(i%2)*.5,z0+i*(z1-z0)/12],[x-.16,y+((i+1)%2)*.5,z0+(i+1)*(z1-z0)/12],.018,hx(0x4d5753),4);
  k.bx('metal',F,x-.04,x+.04,18.6,21.2,y-.75,y-.1,DK);for(const f of[k.face([x-.04,18.6],[x-.04,21.2],[x+1,20]),k.face([x+.04,18.6],[x+.04,21.2],[x-1,20])])k.sign(f,.05,2.55,y-.72,y-.13,.012,k.text(t,{bg:'#23272a',sz:.5}))};
 for(const[a,b,n]of GR.bank){for(let x=a+8;x<b-5;x+=16)if(!GR.spots.some(s=>Math.abs(s.x-x)<s.r+.5)&&!holes.some(q=>x>q[0]-1&&x<q[1]+1))post(x,T1-1.35-(n<12?.25:0));for(let x=a+31;x<b-20;x+=76){frame(x)}for(let x=a+58;x<b-20;x+=92)portal(x,'綠空鐵道 1908')}
 for(const s of GR.spots){const x=s.x,n=zN(x),k=K(x);
  if(s.k==='totem')totem(x,s.z,s.t,s.en);
  else if(s.k==='hut'){// signal hut: grey concrete over pale blue, steel roof on posts above it, the enamel name plate
   const z0=n+.7,z1=n+3.5,x0=x-3.6,x1=x+3.6;top('gtimb',x-6.5,x+6.5,n+.3,T1-1,Y+.045,2);k.bx('gwall',F,x0,x1,z0,z1,Y+.15,Y+1.85,hx(0xb9cde0));k.bx('gwall',F,x0,x1,z0,z1,Y+1.85,Y+2.95,hx(0x9a9080));k.bx('plain',F,x0-.45,x1+.45,z0-.4,z1+.5,Y+2.95,Y+3.1,hx(0x6f6a5f));for(const q of[x0+.3,x,x1-.3])for(const z of[z0+.2,z1-.2])k.bx('metal',F,q-.05,q+.05,z-.05,z+.05,Y+3.1,Y+3.65,DK);
   k.bx('metal',F,x0-.8,x1+.8,z0-.8,z1+.9,Y+3.65,Y+3.8,hx(0x3f4446));const f=k.face([x0,z1],[x1,z1],[x,z0]);k.sign(f,3.35,3.95,Y+1.3,Y+2.75,.03,(c,w,q)=>{c.fillStyle='#eef0ee';c.fillRect(0,0,w,q);c.fillStyle='#1f4fa3';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${w*.62}px sans-serif`;c.fillText('台',w/2,q*.26);c.fillText('中',w/2,q*.62);c.fillStyle='rgba(150,80,40,.6)';for(let i=0;i<14;i++)c.fillRect(zh(i,3)*w,zh(i,4)*q,w*.08,w*.05)});for(const q of[x0+1,x1-1])k.bx('lamp',F,q-.06,q+.06,z1,z1+.12,Y+2.6,Y+2.68,hx(0xfff0d2));col(x0,x1,z0,z1,Y,Y+4)}
  else if(s.k==='tea'){// 老松茶亭: dark steel shelter with a slatted roof beside a big old tree
   const z0=n+.8,z1=n+4.2;top('gtimb',x-5,x+5,n+.3,z1+.4,Y+.045,2);for(const q of[-4,0,4])for(const z of[z0,z1]){k.bx('metal',F,x+q-.07,x+q+.07,z-.07,z+.07,Y,Y+2.9,DK);col(x+q-.1,x+q+.1,z-.1,z+.1,Y,Y+3)}for(const z of[z0,z1])k.bx('metal',F,x-4.4,x+4.4,z-.07,z+.07,Y+2.9,Y+3.08,DK);for(let q=-4.3;q<4.35;q+=LO?.6:.3)k.bx('gtimb',F,x+q-.05,x+q+.05,z0-.5,z1+.5,Y+3.08,Y+3.2);
   for(const q of[-2,2]){k.bx('gtimb',F,x+q-1.1,x+q+1.1,z0+.2,z0+.65,Y+.42,Y+.5);k.bx('plain',F,x+q-.9,x+q+.9,z0+.3,z0+.55,Y,Y+.42,hx(0xbdb9ae));col(x+q-1.1,x+q+1.1,z0+.2,z0+.65,Y,Y+.5);for(const o of[-.5,.5])SITP.push({x:x+q+o,y:Y,z:z0+.42,yaw:0,sh:.5})}
   const f=k.face([x-4.4,z1+.07],[x+4.4,z1+.07],[x,z0]);k.sign(f,3.2,5.6,Y+2.55,Y+2.88,.02,k.text('老松茶亭',{bg:'#23272a'}));kerb(x+6,x+9.5,n+.5,n+3.8);lawn(x+6.05,x+9.45,n+.55,n+3.75,Y+.17);tree(x+7.8,n+2.1,.95,'banyan')}
  else if(s.k==='poem'){// folded stainless sheets with cut-out lines of verse
   for(let i=0;i<5;i++){const q=x-3+i*1.5,b=n+1+.5*(i%2);k.bx('metal',F,q-.55,q+.55,b,b+.03,Y,Y+1.7+.35*h(i,x),hx(0xd3d8da));col(q-.55,q+.55,b-.03,b+.06,Y,Y+2)}}}
 for(const k of KS.values())k.done();
 HZP.push(['綠空鐵道1908（空中花園）','1908 年通車的縱貫線舊路基，鐵路高架化後改成空中步道：從國光路到互助街，跨過民生路、綠川和台中路，保留舊鐵軌和鉚釘鋼樑。兩端和路口有樓梯，台中路口有電梯。',[-328,Y+1,18],[-26,17,-34],16]);const P=HZP[HZP.length-1];GR.poi=P}
