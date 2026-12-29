// ---------- 捷運文心崇德站 (106) and 捷運四維國小站 (105) over the median of 文心路四段: two stations of one kind ----------
// Known: outlines of the stations, the bridges and the entrance buildings (OpenStreetMap, 國土測繪中心); one exit each, ticket hall and platforms on the 3rd floor, the way to the other platform on the 4th, lifts (the operator's station pages);
// from street views and visitors' photos of 2021–2026: the long box with a frame at both ends (white at 文心崇德, orange with round corners at 四維國小), ribbed grey fascia, round columns on the median, glazed bridge to the south side,
// brick-red louvres and the yellow fin at 文心崇德, the chequered corner square; the entrance of 四維國小 in the foot of the new office tower (zones/beitun/blocks.js builds the tower on top of it).
// Estimated: heights of the floors, where stairs, lifts, gates and rooms are, the backs of the buildings.
// Frame F as in metro_kit.js: a along the line towards 北屯總站, b south. Platform 1 (to 北屯總站) is on the side of the entrance
if(MRT){
 const SC=MSTA[10],SW=MSTA[11],hx=c=>MKHX(c),RED=hx(0x8a3f33);
 // ---- 文心崇德: pale building with slanting strips of brick-red louvres and a yellow fin by the way in; chequered square on the corner of 崇德路
 MSTN(SC,{frame:[.78,.79,.78],round:.9,louvre:RED,cam:[70,16,42],ents:[{side:1,exit:'崇德路二段・文心路四段',pillar:[47,24.5],cols:[20,27.5,37.8],rm:7.3,e0:15.6,e1:38.5,b0:21.6,S:31,back:48,foot:36.4,top:18.4,
  skin(q){const{K,wall,so,no,at,bk,xz,A,hit,lid,free,PY,GY,TOPG,LO,b0,e0,e1,SB,RB,back,PALE,WH,DK,G0,G1}=q,{bx,put,hx,sign,flat,ext}=K,{nav}=MTRP,H1=PY+6.4,Y=hx(0xd9a322),LV=(f,x0,x1,y0,y1)=>{bx('plain',f,x0,x1,0,.05,y0,y1,RED.map(v=>v*.6));for(let y=y0;y<y1;y+=LO?.6:.3)bx('plain',f,x0,x1,.05,.2,y,y+(LO?.35:.16),RED)};
   const fr=no(e1,b0),L=e1-e0,ea={o:xz(e1,back),u:at(0,0).u,n:at(0,0).n},M=back-b0,we=bk(e0,b0),ba=so(e0,back),jn=[e1-G1,e1-G0];
   // front to the road: the bridge comes in at jn
   wall(fr,L,4.5,PY-1,[]);wall(fr,jn[0],PY-1,H1,[[.8,jn[0]-.5,PY+.9,PY+3]]);wall({...fr,o:xz(e1-jn[1],b0)},L-jn[1],PY-1,H1);wall({...fr,o:xz(e1-jn[0],b0)},jn[1]-jn[0],PY+3.4,H1);hit(G1,e1,b0-.1,b0+.15,PY,PY+3);hit(e0,G0,b0-.1,b0+.15,PY,PY+3);
   // east end, over the way in
   wall(ea,M,4.5,H1,[[back-SB+.4,M-.6,PY+.9,PY+3]]);hit(e1-.15,e1+.1,b0,RB,PY,PY+3);wall({...ea},back-RB,GY,4.5);hit(e1-.15,e1+.1,RB,back,0,4);
   LV(ea,1.2,3.4,5,H1-.4);LV(ea,5.2,6.6,5,H1-1.6);LV(fr,1,2.2,5,PY-1.4);LV(fr,3.2,3.9,5.4,PY-1.4);
   bx('plain',ea,back-RB-.35,back-RB+.35,0,1.1,GY,H1+.8,Y);bx('plain',ea,back-RB-.35,M+.2,.05,1.3,4.2,4.75,Y);
   wall(we,M,GY,H1);hit(e0-.1,e0+.1,b0,back,0,PY+4);wall(ba,L,GY,H1);wall({...fr,o:xz(G0+5,b0+1.2)},G0+5-e0,GY,PY-1);
   lid([e0,e1,b0,back],H1-.6,'rib',[.5,.52,.51],2);for(const[f,l]of[[fr,L],[ea,M],[we,M],[ba,L]])bx('alu',f,0,l,-.35,.12,H1-.1,H1+.25,WH);
   {const u=xz(e0+4,back-7);bx('plain',{o:u,u:so(0,0).u,n:so(0,0).n},0,9,0,5,H1-.6,H1+2.2,PALE)}
   sign(ea,M-9,M-2.4,3.2,4.05,.9,nav('出口 1','捷運文心崇德站 Wenxin Chongde'),70);bx('metal',ea,M-9.1,M-2.3,.5,.88,3.12,4.13,DK);
   // the square: red, grey and white stones, planters with small trees, bollards
   const S=[[38.6,21.8],[55.4,23.2],[63.9,29.8],[63.3,63.2],[15.7,61.5],[15.7,48.1],[38.6,48.1]],C3=[hx(0x8d4a44),[.42,.41,.39],[.56,.555,.53],[.3,.29,.28]],d=LO?3:1.5;
   for(let a=15.7;a<63.5;a+=d)for(let b=21.8;b<63;b+=d){if(![[.1,.1],[d,.1],[.1,d],[d,d]].every(([p,r])=>inPoly(a+p,b+r,S)&&!roadsAt(...xz(a+p,b+r),.5)))continue;const i=Math.round(a/d),j=Math.round(b/d);lid([a,a+d,b,b+d],GY,'ashlar',C3[zh(i,j,731)<.12?3:(i+j)%2?(zh(i,j,732)<.45?0:1):2],1.5)}
   for(const[a,b,w,l]of[[45,34,1.4,3.4],[52,40,1.4,3.4],[45,46,1.4,3.4],[56,32,1.2,2.6],[55,52,1.6,3.6],[40,55,1.4,3.4],[27,55,1.4,3.4]]){if(!free(a,b,l,1))continue;bx('ashlar',q.F,a-w,a+w,b-l,b+l,GY,GY+.5,[.46,.45,.43]);bx('plain',q.F,a-w+.2,a+w-.2,b-l+.2,b+l-.2,GY+.5,GY+.52,[.1,.14,.05]);hit(a-w,a+w,b-l,b+l,0,GY+.6);for(let i=0;i<(LO?4:12);i++)K.ball('plain',q.F,a+(zh(i,a,733)-.5)*w*1.4,b+(zh(i,b,734)-.5)*l*1.6,GY+.62,.24,hx(i%3?0x4f7a34:0x9a4a3a),.8,6);for(const t of[-1,1]){const p=[...xz(a,b+t*l*.55),.5+.08*zh(a,t,735)];TREES.push(p);XTREE.add(p)}}
   for(let i=0;i<8;i++){const a=42+i*1.9,b=23.4+i*.1;if(!free(a,b,.3))continue;K.lathe('plain',q.F,a,b,[[.13,GY],[.13,GY+.75],[.09,GY+.84],[0,GY+.86]],8,[.4,.39,.37]);hit(a-.14,a+.14,b-.14,b+.14,0,1)}
   for(const[a,b,r]of[[42,27,0],[50,46,2],[46,56,1]])if(free(a,b,.4))LAMPS.push([...xz(a,b),r,.62])}}],
  text:'臺中捷運綠線蓋在文心路中間的車站，像一個長長的盒子，月台在三樓，要到對面月台得先上四樓。走過空橋是出口大樓，外面有磚紅色的百葉和鋪著格子地磚的小廣場。可以從這裡搭車到四維國小站和松竹站。'});
 // ---- 四維國小: lobby in the foot of the office tower, with an orange line that runs round the corner of the building
 const OR=hx(0xd98a1f);MSTN(SW,{frame:OR,round:3.2,cam:[74,15,-46],ents:[{side:1,trim:OR,exit:'文心路四段・天津路四段',pillar:[50,23.6],cols:[25,33,45.2],rm:4.6,e0:13.4,e1:45.7,b0:25.4,S:35,back:55,foot:41.5,top:22.6,
  skin(q){const{K,F,wall,so,no,at,bk,xz,A,hit,lid,room,PY,GY,TOPG,LO,b0,e0,e1,SB,RB,back,PALE,WH,DK,G0,G1}=q,{bx,rod,sign,hx}=K,{nav}=MTRP,H1=15.3,fr=no(e1,b0),L=e1-e0,ea={o:xz(e1,28),u:at(0,0).u,n:at(0,0).n},jn=[e1-G1,e1-G0];
   wall(fr,L,4.6,PY-1,[[1.4,9.8,6,8.6]],true);wall(fr,jn[0],PY-1,H1,[[1.4,jn[0]-1,PY+.9,PY+3]]);wall({...fr,o:xz(G1,b0)},jn[1]-jn[0],PY+3.4,H1);hit(G1,e1,b0-.1,b0+.15,PY,PY+3);wall({...ea},2.6,4.6,H1);hit(e1-.15,e1+.1,b0,RB,PY,PY+3);
   // the rest of the tower's foot, closed: shops to come behind grey panels
   room(e1+.05,60.1,28,back,GY,H1);wall(no(60.1,28),60.1-e1,GY,H1,[[1,6,.6,3.6],[7.4,13,.6,3.6]],true);wall({o:xz(60.1,back),u:at(0,0).u,n:at(0,0).n},back-28,GY,H1,[[2,9,.6,3.6],[12,20,.6,3.6]],true);wall(so(e0,back),60.1-e0,GY,H1,[[3,12,6,9],[16,30,6,9]],true);wall(bk(e0,b0),back-b0,GY,H1,[[14,26,PY+.6,PY+3]],true);hit(e0-.1,e0+.1,b0,back,0,H1);wall(no(G0+5,b0+1.2),G0+5-e0,GY,PY-1);
   lid([e0,60.1,b0,back],H1,'plain',[.5,.5,.49],3);
   // orange line: along the edge of the bridge, down the front and round the way in
   {const P=[[e1+.1,PY-.7],[37.5,PY-.7],[36.6,PY-1.4],[36.6,6.2],[35.9,5.3],[31.5,5.3]];for(let i=1;i<P.length;i++)rod('plain',A(P[i-1][0],b0-.12,P[i-1][1]),A(P[i][0],b0-.12,P[i][1]),.16,OR,6);bx('plain',F,e1+.02,60.2,27.85,28,PY-.85,PY-.55,OR);bx('plain',F,60.05,60.25,28,back,PY-.85,PY-.55,OR);bx('plain',F,e0,60.2,back-.02,back+.15,PY-.85,PY-.55,OR)}
   sign(no(33.4,b0),-3.4,3.4,3.6,4.5,.12,nav('出口 1','四維國小站 Sihwei Elementary School'),70);bx('metal',no(33.4,b0),-3.5,3.5,-.05,.1,3.52,4.58,DK);
   for(let a=30.5;a<60;a+=3)for(let b=15.6;b<27.9;b+=3)if((a>e1||b<b0-.1)&&![[0,0],[3,0],[0,3],[3,3]].some(([p,r])=>roadsAt(...xz(a+p,b+r),.5)))lid([a,a+3,b,Math.min(b+3,a>e1?27.9:b0)],GY,'pavr',zh(a,b,736)<.15?[.4,.36,.33]:[.35,.345,.33],1.6)}}],
  text:'臺中捷運綠線蓋在文心路中間的車站，兩頭是橘色圓角的大方框，很好認。月台在三樓，要到對面月台得先上四樓。走過空橋就是出口大廳，樓上是 2026 年完工的辦公大樓。可以從這裡搭車到松竹站和文心崇德站。'});}
