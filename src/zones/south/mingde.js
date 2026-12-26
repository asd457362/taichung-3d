// ---------- 明德高中 (明德街 84 號, here since 1958) with its primary school beside it ----------
// Known: outlines, names and storeys: 明樓 11, 意樓 真樓 慈樓 科學館 資訊館 5, 行政大樓 涵樓 4; gardens 晴園 明園 涵園 意園, 青春廣場, volleyball court (OpenStreetMap); girls' school until 2014, primary school since 2020 (Wikipedia).
// Estimated: colours, windows, roofs, the gate, planting of the gardens.
if(WSE&&WSE.of('ming','明樓')){const K=landmarkKit(),N=NCHK(K),{AT,bx,put,rod,lathe,ball,sign,text,flat,hx}=K,{LO,quad,edges,under,win,gallery,xz,rect,fence,roof}=N,P=(n,k='ming')=>WSE.of(k,n),CR=hx(0xeae3d2),BK=hx(0xb0604a),GY=[.47,.46,.43],YD=[-965,1590],camp=WMAP.camp.find(c=>c.n.includes('明德'));
 const wing=(Q,n,k,name,door,yard=YD)=>{const h=3.5,H=n*h,E=edges(Q),D=N.near(E,door);solidBlock(Q,H);treeBlock(Q);under(Q);E.forEach((F,j)=>{const L=F.L,m=xz(F,L/2,0),inn=L>18&&(yard[0]-m[0])*F.n[0]+(yard[1]-m[1])*F.n[1]>0;
   if(inn){gallery(F,{n,h,d:2,wall:CR,room:[.62,.57,.5],rail:'bar',col:.2,k:k+j*40,bay:4.4,from:0});for(const s of[0,1])quad('brick',{o:xz(F,s?L:0,0),u:[-F.n[0],-F.n[1]],n:F.u.map(v=>v*(s?1:-1)),L:2},0,2,0,H,.01,[.95,.8,.72])}
   else{quad('brick',F,0,L,0,H,0,[.98,.82,.74]);quad('ashlar',F,0,L,0,.8,.03,GY);if(L>3){const q=Math.max(1,Math.round(L/4.2)),w=L/q;for(let f=0;f<n;f++){bx('plain',F,0,L,0,.12,f*h+h-.42,f*h+h-.05,CR);for(let i=0;i<q;i++)win(F,w*i+.55,w*(i+1)-.55,f*h+1.05,f*h+h-.72,k+i+f*9+j*30)}}}
   bx('plain',F,-.05,L+.05,-.25,.1,H,H+1.1,CR);bx('plain',F,-.1,L+.1,-.28,.16,H+.9,H+1.12,BK)});roof(Q,H+.25);N.crown(Q,H+.25,CR,k);if(name)sign(D,D.L/2-1.5,D.L/2+1.5,H-.02,H+.86,.13,text(name,{fg:'#5a2418',f:K.SERIF,sz:.86}),50);return E};
 [['意樓',5,[-1055,1555]],['真樓',5,[-965,1560]],['慈樓',5,[-895,1560]],['科學館',5,[-895,1585]],['涵樓',4,[-950,1625]],['資訊館',5,[-985,1625]]].forEach(([n,s,d],i)=>P(n)&&wing(P(n),s,23000+i*300,n,d));
 WSE.b.filter(b=>b.k==='ming'&&!b.n).forEach((b,i)=>N.block(b.p,{n:4,h:3.5,h0:3.5,w:CR,t:BK,bay:3},24900+i*40));
 // administration: long white front with brick piers and the portal
 {const{E,D,H}=N.block(P('行政大樓'),{n:4,h:3.6,h0:4.3,w:CR,t:BK,style:'band',led:.6,pier:.5,pc:BK,bay:4.6,door:[-890,1625],name:null},25100);if(D)sign(D,D.L/2-8,D.L/2+8,H-.05,H+1.05,.16,text('明德高級中學',{fg:'#5a2418',f:K.SERIF,sz:.88}),40)}
 // 明樓: eleven storeys over a square plan
 {const{E,H}=N.block(P('明樓'),{n:11,h:3.6,h0:4.5,w:CR,t:BK,pier:.45,pc:BK,bay:4.6,ww:1.6,shade:.4,ac:.12,door:[-985,1610],name:'明樓',fg:'#5a2418'},25400),F=N.near(E,[-1040,1610]);if(F)sign(F,F.L/2-7,F.L/2+7,H-.1,H+1.05,.18,text('明德中學',{fg:'#5a2418',f:K.SERIF,sz:.9}),30)}
 {const Q=WSE.b.filter(b=>b.k==='xiao').map(b=>b.p);fillPoly(WSE.g.xiao,.03,'yard');Q.forEach((q,i)=>{wing(q,4,26000+i*200,'明德雙語小學',[-835,1600],[-840,1600])})}
 // ==== gardens: lawn with a clipped hedge and a round bed; trees; court lines come with the map
 const beds=[[[-880,1572],[-925,1553],[-935,1566],[-915,1590],[-893,1580]],[[-938,1580],[-962,1569],[-972,1590],[-950,1601]],[[-948,1610],[-962,1604],[-967,1613],[-953,1620]],[[-1015,1545],[-1052,1560],[-1040,1585],[-1005,1568]]].filter(q=>q.every(p=>!inPlan(...p)));
 beds.forEach((q,i)=>{fillPoly(q,.13,'grass');treeBlock(q);const c=cen(q);if(!LO)N.edges(q).forEach((F,j)=>{for(let a=.8;a<F.L-.5;a+=1.3){if(Math.abs(a-F.L/2)<1.4)continue;const p=xz(F,a,-.7);LEAFY.push(['bush',p[0],.1,p[1],.75,.6,.6,i*40+j*9+(a|0),0x4c7a34])}});if(!inPlan(...c)){lathe('ashlar',{o:c,u:[1,0],n:[0,1]},0,0,[[2.1,.1],[2.1,.5],[1.8,.5],[1.8,.35],[0,.35]],LO?12:24,[.55,.52,.47]);for(let k=0;k<7;k++)LEAFY.push(['bush',c[0]+Math.cos(k*.9)*1.1,.3,c[1]+Math.sin(k*.9)*1.1,.6,.5,.6,k+i*7,[0xb0486a,0xd9a03a,0x4f7f32][k%3]]);ocol({cx:c[0],cz:c[1],ax:1,az:0},-2,2,-2,2,0,1)}});
 fillPoly(WSE.g.ming,.028,'yard');
 // ==== gate on 明德街
 if(camp){const E=edges(camp.p),F=N.near(E,[-884,1625]),a=F.L*.55;for(const s of[-1,1]){bx('brick',F,a+s*5-.6,a+s*5+.6,-1.3,-.2,0,3.4,[1,.8,.7]);bx('plain',F,a+s*5-.75,a+s*5+.75,-1.45,-.05,3.4,3.7,CR);ocol(K.wf(F),a+s*5-.6,a+s*5+.6,-1.3,-.2,0,3)}
  bx('ashlar',F,a+5.6,a+13,-1,-.4,0,1.9,GY);sign(F,a+5.9,a+12.7,.6,1.6,-.38,text('臺中市明德高級中學',{fg:'#e8c25a',f:K.SERIF,sz:.72}),60);ocol(K.wf(F),a+5.6,a+13,-1,-.4,0,2);
  for(let i=TREES.length;i--;){const p=[TREES[i][0]-F.o[0],TREES[i][1]-F.o[1]],e=p[0]*F.u[0]+p[1]*F.u[1],d=p[0]*F.n[0]+p[1]*F.n[1];if(e>a-6&&e<a+14&&Math.abs(d)<4)TREES.splice(i,1)}
  const add=fence(camp.p,[],[rect(F,a-6,a+14,-14,6)],7.2);let k=40;for(const[x,z]of[[-900,1572],[-915,1574],[-948,1586],[-960,1580],[-1022,1556],[-1040,1566],[-1030,1575],[-1012,1580],[-1062,1625],[-1045,1625],[-1050,1640]])add(x,z,k++)}
 HZP.push(['明德高中','明德街上的明德高級中學，民國 47 年搬到這裡，原本是女校，103 年起也收男生。校舍外觀依平面圖和樓層推估。',[-945,10,1600],[46,40,40],80]);K.done(.25)}
