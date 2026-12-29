// ---------- 臺中捷運綠線 in 南屯區: 南屯站, 文心森林公園站, 水安宮站 (kit: zones/south/metro_median.js) ----------
// Known: outlines (OpenStreetMap, 國土測繪中心), which side the way in is on, colours and shapes of the fronts (street views of 2020–2025). Estimated: heights, windows, everything at the back and inside
if(MRT){
 MSTN(MSTA[3],{cam:[-86,17,46],text:'臺中捷運綠線的車站，在五權西路口。灰色的大樓貼著一片片白色直條，中間一道黃色。月台在三樓，要到對面月台得先上四樓的圓形玻璃廳。',
  ents:[{side:1,truss:true,d:-1,exit:'文心路一段・五權西路二段',e0:-51,e1:-14.8,b0:24,S:60,back:77,foot:-16.9,top:-34.9,rm:9,cols:[-50.4,-41,-32],pillar:[-54,22],rooms:[[-26.5,-15.2,24.6,56]],
  skin(q){const{xz,bx,rod,AT,hx,PY,GY,b0,e0,e1,SB,RB,back,WH,GL,put,STL,lid,LO}=q,H1=PY+8.6,GR=[.36,.37,.385],YE=hx(0xe0b32a),w=MSHL(q,{H1,c:GR,j:[.25,.255,.265],lo:[.6,.6,.59],top:[[2,34,PY+5,PY+7]],end:[[q.RB-b0+1,back-b0-1.5,PY+1,PY+3]],far:[[3,49,PY+1,PY+3],[3,49,PY+5,PY+7]],back:[[3,33,PY+1,PY+3]]}),{fr,IN,FA,L,M}=w;
   MFIN(q,fr,.4,L-.4,PY+3.9,H1+.7,.9,WH,.4);MFIN(q,FA,.4,M-.4,PY+3.9,H1+.7,1.2,WH,.4);MFIN(q,IN,.4,SB-b0-2,PY+3.9,H1+.7,.9,WH,.4);
   for(const[f,l]of[[fr,L],[IN,M],[FA,M]])bx('plain',f,-.1,l+.1,0,.5,PY+3.35,PY+3.95,YE);
   // glass tower of the stairs at 五權西路
   for(const[f,a0,a1]of[[IN,SB-b0-1,RB-b0+.6]]){bx('glz',f,a0,a1,.05,.3,4.6,H1+1.2,GL);for(let x=a0;x<=a1+.1;x+=1.52)bx('metal',f,x-.05,x+.05,.3,.42,4.6,H1+1.2,STL);for(let y=4.6;y<H1+1.3;y+=1.6)bx('metal',f,a0,a1,.3,.4,y-.05,y+.05,STL);bx('alu',f,a0-.2,a1+.2,-2,.5,H1+1.2,H1+1.6,WH)}
   // planted wall at the foot, towards 文心路
   MPLT(q,fr,[[.6,.5],[L-10,.5],[L-10,4],[.6,4]],null,300);
   MSGN(q,IN,(SB+RB)/2-b0,4.65,'出口 1','南屯站 Nantun');MSGN(q,fr,L-5,4.9,'出口 1','南屯站 Nantun');MPAV(q,-58,-12,15,24);MPAV(q,-57,-51,24,78)}}]});
 const LG=[.45,.62,.2],BG=[.16,.42,.38];
 MSTN(MSTA[4],{cam:[-80,17,-52],text:'臺中捷運綠線的車站，旁邊就是文心森林公園和圓滿戶外劇場。草綠色的大樓畫著波浪，牆上兩個大圓洞種滿了植物。月台在三樓，要到對面月台得先上四樓。',
  ents:[{side:-1,exit:'文心路一段・文心森林公園',e0:12.5,e1:52,b0:22.5,S:31,back:47.7,foot:49.9,top:31.9,cols:[51.4,42,33.5],rm:9,pillar:[55,20.5],
  skin(q){const{bx,hx,PY,GY,b0,SB,RB,back,WH,LO,rod,AT,K}=q,H1=PY+7.6,w=MSHL(q,{H1,c:LG,j:[.38,.54,.17],lo:[.62,.63,.6],far:[[2,23,PY+1,PY+3]],back:[[4,35,PY+1,PY+3]]}),{fr,IN,FA,L,M}=w;
   // waves in blue-green, one over the other, and a pale one between
   const wave=(f,l,y,a,k,h,c,o)=>{const n=LO?14:36,P=[];for(let i=0;i<=n;i++)P.push([l*i/n,y+a*Math.sin(i/n*l/k)]);for(let i=n;i>=0;i--)P.push([l*i/n,y+h+a*Math.sin(i/n*l/k+.7)]);for(let i=0;i<n;i++)K.poly('plain',f,[P[i],P[i+1],P[2*n-i],P[2*n+1-i]],o,c,1)};
   for(const[f,l]of[[fr,L],[FA,M],[IN,M]]){wave(f,l,PY+4.2,.5,4.6,1.1,BG,.05);wave(f,l,PY+5.6,.45,5.4,.45,[.72,.8,.5],.07);wave(f,l,PY-.9,.12,5,.55,BG,.05)}
   MPLT(q,fr,MRING(6.6,PY+5.3,1.75),WH,120);MPLT(q,FA,MRING(12.6,6.4,3.1),WH,240);MPLT(q,fr,MRING(L-6,7,1.8),WH,130);
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 1','文心森林公園站');MSGN(q,fr,5.6,4.7,'出口 1','文心森林公園站');MPAV(q,10,60,15,22.5);MPAV(q,52,60,22.5,48)}}]});
 MSTN(MSTA[5],{cam:[-72,17,52],text:'臺中捷運綠線的車站，名字來自路口的水安宮。大樓像一片葉子，黃綠兩色一層層起伏，中間的葉形大洞種著植物。月台在三樓，要到對面月台得先上四樓。',
  ents:[{side:-1,d:-1,exit:'文心路一段・大業路',e0:-29.6,e1:-4,b0:28.2,S:49,back:65.7,foot:-6.1,top:-24.1,cols:[-29,-17,-4.6],rm:5,pillar:[-32,25.5],
  skin(q){const{bx,PY,b0,SB,RB,back,WH,LO,K}=q,H1=PY+8.4,G=[.36,.52,.18],Y=[.72,.66,.2],w=MSHL(q,{H1,c:G,j:[.3,.44,.15],lo:[.66,.665,.65],end:[],far:[[3,34,PY+1,PY+3]],back:[[3,22,PY+1,PY+3]]}),{fr,IN,FA,L,M}=w;
   const wave=(f,l,y,a,k,h,c,o,p=0)=>{const n=LO?12:32,P=[];for(let i=0;i<=n;i++)P.push([l*i/n,y+a*Math.sin(i/n*l/k+p)]);for(let i=n;i>=0;i--)P.push([l*i/n,y+h+a*Math.sin(i/n*l/k+p+.9)]);for(let i=0;i<n;i++)K.poly('plain',f,[P[i],P[i+1],P[2*n-i],P[2*n+1-i]],o,c,1)};
   for(const[f,l]of[[fr,L],[FA,M],[IN,M]]){wave(f,l,PY+3.9,.35,5,.9,Y,.05);wave(f,l,PY+5.5,.5,5,.7,Y,.05,1);wave(f,l,PY+7,.4,5,.5,Y,.05,2);wave(f,l,PY-.95,.1,4,.5,Y,.05)}
   {const leaf=(f,x,y,rx,ry)=>{const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([x-rx+2*rx*t,y-ry*Math.sin(t*Math.PI)])}for(let i=9;i>0;i--){const t=i/10;P.push([x-rx+2*rx*t,y+ry*Math.sin(t*Math.PI)])}return P};MPLT(q,FA,leaf(FA,M/2,7.6,9.5,2.6),WH,320);MPLT(q,fr,leaf(fr,L/2,PY+6,5.5,1.5),WH,150)}
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 1','水安宮站 Shui-an Temple');MSGN(q,fr,L-4.6,4.75,'出口 1','水安宮站 Shui-an Temple');MPAV(q,-35,0,15,28.2);MPAV(q,-34.5,-29.6,28.2,66)}}]});
}
