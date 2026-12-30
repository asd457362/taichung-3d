// ---------- 臺中捷運綠線 in 西屯區 and 北屯區: 市政府站, 文心櫻花站, 文華高中站, 文心中清站 (kit: zones/south/metro_median.js) ----------
// Known: outlines (OpenStreetMap, 國土測繪中心), which side the way in is on, colours and shapes of the fronts (street views of 2020–2025). Estimated: heights, windows, everything at the back and inside
if(MRT){
 const LGR=[.63,.64,.635],GG=[.5,.72,.62];
 MSTN(MSTA[6],{frame:[.68,.69,.69],round:.6,cam:[92,18,66],text:'臺中捷運綠線最熱鬧的車站，在臺灣大道口，旁邊是臺中市政府、新光三越和大遠百。兩座天橋分別通往臺灣大道和市政府。月台在三樓，要到對面月台得先上四樓。',ents:[
  {side:1,no:'出口 2',exit:'臺灣大道',e0:7.4,e1:93,b0:29.5,S:45,back:62,foot:90.9,top:72.9,cols:[92,82,72,60,48],rm:24,pillar:[95.5,26],rooms:[[8,12.6,30.4,44.8]],
  skin(q){const{bx,rod,AT,lid,PY,b0,SB,RB,back,WH,LO,GL,STL,sign,text,e0,e1}=q,H1=PY+6,w=MSHL(q,{H1,c:LGR,mid:[],top:[[2,40,PY+3.9,PY+5.4]],far:[[3,29,PY+1,PY+3]],back:[[4,80,PY+1,PY+3]]}),{fr,IN,L,M}=w;
   // white steel beams that lean over the roof, green glass at the end towards 臺灣大道
   for(let x=1;x<L*.55;x+=LO?6:3){rod('alu',AT(fr,x,-6,H1),AT(fr,x+2.4,1.7,H1+3.1),.16,WH,5);rod('alu',AT(fr,x+2.4,1.7,H1+3.1),AT(fr,x+1.4,.2,PY+3.6),.12,WH,5)}for(const[o,y]of[[-6,H1],[1.7,H1+3.1]])rod('alu',AT(fr,o<0?1:3.4,o,y),AT(fr,L*.55+(o<0?0:2),o,y),.13,WH,5);
   {const[x0,x1]=q.XB(b0+.3,RB+4);bx('plain',IN,x0,x1,.06,.2,PY-.9,H1-.2,GG);for(let x=x0;x<=x1+.1;x+=1.6)bx('metal',IN,x-.05,x+.05,.2,.3,PY-.9,H1-.2,STL);for(let y=PY-.9;y<H1;y+=1.75)bx('metal',IN,x0,x1,.2,.28,y-.04,y+.04,STL)}
   sign(fr,3,12,PY+3.75,PY+5.35,.2,text('市政府站 2',{bg:'#2f8f4e',sz:.72}),60);
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 2','市政府站 Taichung City Hall');MSGN(q,fr,6.5,4.65,'出口 2','市政府站 Taichung City Hall');MPAV(q,0,99,15.6,29.5);MPAV(q,93,96.4,29.5,62)}},
  {side:-1,exit:'市政府',e0:-78.6,e1:5.6,b0:34,S:52,back:70,foot:3.5,top:-14.5,cols:[4.8,-6,-16,-30],rm:26,pillar:[9,30],rooms:[[-78,-50,34.6,51.8]],
  skin(q){const{bx,rod,AT,PY,b0,SB,RB,WH,LO,sign,text,GL,STL}=q,H1=PY+6,w=MSHL(q,{H1,c:LGR,top:[[3,50,PY+3.9,PY+5.4]],mid:[[56,82,5.2,8.6]],far:[[3,33,PY+1,PY+3],[3,33,5.2,8.4]],back:[[4,80,PY+1,PY+3],[4,80,5.2,8.4]]}),{fr,IN,L,M}=w;
   for(let x=1;x<L*.5;x+=LO?6:3){rod('alu',AT(fr,x,-6,H1),AT(fr,x+2.4,1.7,H1+3.1),.16,WH,5);rod('alu',AT(fr,x+2.4,1.7,H1+3.1),AT(fr,x+1.4,.2,PY+3.6),.12,WH,5)}for(const[o,y]of[[-6,H1],[1.7,H1+3.1]])rod('alu',AT(fr,o<0?1:3.4,o,y),AT(fr,L*.5+(o<0?0:2),o,y),.13,WH,5);
   {const[x0,x1]=q.XB(b0+.3,RB+3);bx('plain',IN,x0,x1,.06,.2,PY-.9,H1-.2,GG);for(let x=x0;x<=x1+.1;x+=1.6)bx('metal',IN,x-.05,x+.05,.2,.3,PY-.9,H1-.2,STL)}
   sign(fr,3,12,PY+3.75,PY+5.35,.2,text('市政府站 1',{bg:'#2f8f4e',sz:.72}),60);
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 1','市政府站 Taichung City Hall');MSGN(q,fr,6.5,4.65,'出口 1','市政府站 Taichung City Hall');MPAV(q,-80,14,15.6,34);MPAV(q,5.6,12,34,70)}}]});
 MSTN(MSTA[7],{frame:[.66,.665,.655],round:.5,cam:[78,17,-44],text:'臺中捷運綠線的車站，在櫻花路口，灰白色的出口大樓前面有花台。月台在三樓，要到對面月台得先上四樓。',
  ents:[{side:-1,d:-1,exit:'文心路三段・櫻花路',e0:-49,e1:-10.7,b0:25,S:36,back:56,foot:-12.8,top:-30.8,cols:[-48.4,-38,-29],rm:9,pillar:[-52,22.5],
  skin(q){const{bx,PY,GY,b0,SB,RB,back,WH,LO,hx,DK}=q,H1=PY+8.6,BE=hx(0xc9b48a),w=MSHL(q,{H1,c:[.74,.745,.73],top:[[1.5,36.5,PY+5,PY+7]],end:[[...q.XB(26.5,54.5),PY+5,PY+7]],far:[[2,29,PY+1,PY+3],[2,29,PY+5,PY+7]],back:[[2,36,PY+1,PY+3],[2,36,PY+5,PY+7]]}),{fr,IN,FA,L,M}=w;
   // upper floors stand out; beige stripes
   for(const[f,l]of[[fr,L],[IN,M],[FA,M]]){for(const y of[PY+3.6,PY+4.5,PY+7.3])bx('plain',f,-.35,l+.35,0,.45,y,y+.28,BE);bx('plain',f,-.35,l+.35,0,.4,PY+3.88,PY+4.5,[.55,.56,.55]);bx('plain',f,-.35,l+.35,0,.4,PY+7.58,H1+.3,[.55,.56,.55])}
   // planter and ramp in front
   {const a0=8,a1=L-13;bx('plain',fr,a0,a1,1.1,2.7,GY,GY+.55,[.5,.49,.47]);if(!LO)for(let x=a0+.3;x<a1;x+=.55)bx('plain',fr,x,x+.5,1.25,2.55,GY+.55,GY+.95+.3*zh(x*9|0,3,41),hx([0x3f5a26,0x4d6a2c,0x35501f][zh(x*9|0,4,41)*3|0]));q.hit(q.e1-a1,q.e1-a0,b0-2.7,b0-1.1,0,1)}
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 1','文心櫻花站 Wenxin Yinghua');MSGN(q,fr,L-5.4,4.65,'出口 1','文心櫻花站 Wenxin Yinghua');MPAV(q,-54,-6,15.4,25);MPAV(q,-53,-49,25,56)}}]});
 const GRN=[.33,.52,.2],ST2=[.24,.245,.255];
 MSTN(MSTA[8],{frame:GRN,round:3,fas:[.27,.28,.29],cam:[74,17,-52],text:'臺中捷運綠線的車站，兩頭是綠色圓角的大方框。出入口就在二十八層大樓的樓下，學生可以走去文華高中。月台在三樓，要到對面月台得先上四樓。',
  ents:[{side:-1,d:-1,trim:GRN,exit:'文心路三段・河南路二段',e0:-42,e1:-14.2,b0:17.5,S:26,back:36,foot:-16.3,top:-34.3,cols:[-41.4,-31,-22],rm:5,pillar:[-45,15.4],
  skin(q){const{bx,xz,wall,so,no,at,bk,lid,PY,GY,b0,e0,e1,SB,RB,back,WH,LO,hit,rod,A,DK}=q,H1=PY+4.6,w=MSHL(q,{H1,flat:true,c:ST2,j:[.17,.175,.18]}),{fr,IN,L}=w;
   MSGN(q,fr,L-5,4.7,'出口 1','文華高中站 Wenhua Senior High School',4);bx('plain',fr,L-9.6,L-.4,0,2,4.45,4.65,DK);
   // the tower the entrance belongs to: base of three floors, 28 storeys of flats set back from the road
   const a0=-83,b1=53,T0=27,TH=96,CL=[.62,.6,.565],J2=[.46,.45,.43],win=(l,y0,y1,g=3.6)=>{const H=[];for(let y=y0;y+2<y1;y+=3.2)for(let x=1.1;x+2.3<l;x+=g)H.push([x,x+2.3,y,y+2]);return H};
   {const f=no(e0,b0+.6),l=e0-a0;wall(f,l,GY,4.6,Array.from({length:7},(_,i)=>[1+i*5.7,5.7+i*5.7,.5,3.9]),true,ST2,[.17,.175,.18]);wall(f,l,4.6,H1,[],true,ST2,[.17,.175,.18]);const e=bk(a0,b0+.6);wall(e,b1-b0-.6,GY,H1,[[3,16,.5,3.9],[19,32,.5,3.9]],true,ST2,[.17,.175,.18]);wall(so(a0,b1),e1-a0,GY,H1,[],true,ST2,[.17,.175,.18]);wall({o:xz(e1,b1),u:at(0,0).u,n:at(0,0).n},b1-back,GY,H1,[],true,ST2,[.17,.175,.18]);
    lid([a0,e1,b0,b1],H1,'plain',[.45,.45,.44],3);hit(a0,e0,b0+.6,b1,0,H1);hit(a0,e1,back,b1,0,H1);
    // steps along the way in
    for(let i=0;i<2;i++)bx('plain',q.F,e0+.2,e0+9,b0-1.3+i*.45,b0,GY-.13,GY+.02+i*.03,[.4,.4,.39])}
   const t0=a0+5,t1=e1-5,FL=[[no(t1,T0),t1-t0],[so(t0,b1-2),t1-t0],[bk(t0,T0),b1-2-T0],[{o:xz(t1,b1-2),u:at(0,0).u,n:at(0,0).n},b1-2-T0]];
   for(const[f,l]of FL){wall(f,l,H1,TH,LO?[]:win(l,H1+1,TH-1),true,CL,J2);for(let x=0;x<=l+.1;x+=l/Math.round(l/10.8))bx('plain',f,x-.4,x+.4,0,.7,H1,TH+1.2,[.5,.48,.45]);if(LO)for(let y=H1+1;y<TH-2;y+=3.2)bx('plain',f,1,l-1,.02,.06,y,y+1.7,[.12,.14,.16]);for(let y=H1+3.2;y<TH;y+=3.2)bx('plain',f,0,l,0,.32,y-.28,y,[.7,.69,.66])}
   lid([t0,t1,T0,b1-2],TH,'plain',[.5,.5,.49],3);bx('plain',q.F,t0+16,t1-16,T0+6,b1-8,TH,TH+6.5,[.55,.53,.5]);treeBlock([[a0,b0],[e1,b0],[e1,b1],[a0,b1]].map(p=>xz(...p)));
   MPAV(q,-84,-10,14.6,b0)}}]});
 MSTN(MSTA[9],{frame:[.66,.68,.69],round:2.4,louvre:[.8,.81,.81],cam:[76,17,42],text:'臺中捷運綠線的車站，在中清路口。兩頭是銀色圓角的大方框，裡面一條條白色橫百葉。月台在三樓，要到對面月台得先上四樓。',
  ents:[{side:1,exit:'文心路三段・中清路',e0:-36.6,e1:37.6,b0:25,S:30,back:39,foot:35.5,top:17.5,cols:[37,28,19],rm:15,pillar:[41,22.5],tix:9,
  skin(q){const{bx,PY,GY,b0,SB,RB,back,WH,LO,wall,lid,xz,DK,sign,text}=q,H1=PY+5.2,DG=[.2,.21,.225],w=MSHL(q,{H1,c:DG,j:[.13,.135,.145],lo:[.26,.27,.28],top:[],far:[[2,12,PY+1,PY+3]],back:[[4,30,PY+1,PY+3]]}),{fr,IN,L,M}=w;
   // lighter box that stands out from the front
   bx('alu',fr,2,21,0,1.5,PY-.6,PY+4.4,[.62,.64,.65]);bx('glz',fr,3.4,19.6,1.5,1.56,PY+.6,PY+3.2,[.5,.6,.62]);for(let x=3.4;x<19.8;x+=2.7)bx('metal',fr,x-.05,x+.05,1.5,1.64,PY+.6,PY+3.2,WH);
   sign(fr,22.5,31,PY+3.6,PY+4.8,.1,text('文心中清站',{bg:'#2f8f4e',sz:.72}),60);
   MSGN(q,IN,q.XB(SB,RB).reduce((a,b)=>a+b)/2,4.65,'出口 1','文心中清站 Wenxin Zhongqing');MSGN(q,fr,5.6,4.65,'出口 1','文心中清站 Wenxin Zhongqing');
   MPAV(q,-38,46,15.4,25);MPAV(q,37.6,46,25,39)}}]});
}
