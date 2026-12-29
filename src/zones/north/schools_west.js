// ---------- 臺中二中, 五權國中 and 篤行國小 ----------
// Known: outlines, solar roofs, tracks, courts, gardens (aerial view of 2024), heights of 二中 and 五權國中 (3D building model of the land survey); hall and steel gate of 二中 on 梅川東路, brick pillar and ivy hall of 五權國中, gate, guard house and badge tower of 篤行國小 (street view of 2024-2025).
// Estimated: heights of 篤行國小, storeys, yard sides, planting.
if(NSITE&&NSITE.wuq&&AREA.site('zones/north/schools_west.js')){const LO=QN==='low',K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),G=GKIT(K,N),{AT,put,bx,rod,lathe,flat,sign,text,hx,wf}=K,{under,rect,xz,quad,win,edges,block}=N,SERIF=K.SERIF,
 WH=hx(0xdedbd0),GY=hx(0xa9a69c),BG=hx(0xc9b98f),CR=hx(0xd8ccb4),IVY=hx(0x5b6b42),PO=[.62,.62,.6],DK=[.12,.13,.14],
 solar=(P,y,m=2)=>Y.solarRoof(P,y,m),plant=(S,L,no,seed,kinds=['banyan','camphor','luan'])=>{const add=N.fence(S,L.map(g=>0)&&[],no,8,kinds);let k=seed;for(const[x,z,s]of L)add(x,z,k++,s||.8)};
 // ==== 臺中二中: main campus
 if(NSITE.er){const S=NSITE.er,[done,take]=NTAKE('er');G.clear(S,'pave');
  // hall without windows on the street, name in stone letters
  {const P=take(-173,-2136),H=23.6;block(P,{n:1,h0:H,w:BG,t:hx(0xb3a47c),style:'fin',pier:.5,pc:BG,bay:5.5,ww:.01,top:1.2},85000);const X=edges(P).filter(X=>X.L<18).reduce((r,X)=>{const p=xz(X,X.L/2,0);return p[0]<r[0]?[p[0],X]:r},[1e9])[1],B=Y.near(edges(P),-180,-2150,20);bx('plain',B,1,7,0,.7,0,H,BG);sign(B,2.4,5.6,9,20,.75,text('台中二中',{fg:'#f3eee0',v:true,f:SERIF,sz:.8}),24)}
  block(take(-227,-2161),{n:6,h:3.6,h0:4,w:GY,style:'win',ac:.3,shade:.6,pier:.35},85050);
  {const P=take(-271,-2027);block(P,{n:7,h:3.35,h0:3.7,w:WH,t:GY,style:'win',shade:.8,bay:3.6,door:[-262,-2040],name:'志清樓'},85100);solar(P,25.2)}
  {const P=take(-250,-2094);block(P,{n:7,h:3.4,h0:3.8,w:CR,t:WH,style:'win',shade:.9,bay:3.6,door:[-246,-2080],name:'忠孝樓'},85200);solar(P,25.8)}
  {const P=take(-180,-2080);block(P,{n:3,h:5.4,h0:6,w:WH,t:GY,style:'band',pier:.5,door:[-200,-2088],name:'中正堂'},85300);solar(P,18.4,4)}
  block(take(-293,-2144),{n:6,h:3.5,w:CR,style:'win',shade:.6,ac:.2,door:[-284,-2140],name:'明智館'},85400);block(take(-309,-2082),{n:8,h:3.6,h0:4,w:WH,t:GY,style:'win',shade:.7,ac:.1,door:[-300,-2078],name:'萃英樓'},85500);block(take(-205,-1997),{n:6,h:3.5,w:CR,ac:.2},85600);block(take(-275,-2183),{n:5,h:3.8,w:GY,style:'win',ac:.2},85650);
  Y.rest('er',WH,GY,done,85700);
  // garden court, green yard with parked cars, red walk to the side gate
  {const g=[[-271,-2137],[-215,-2110],[-207,-2128],[-262,-2154]];if(g.every(p=>inPoly(...p,S)))fillPoly(g,.055,'grass')}
  {const g=[[-281,-2074],[-207,-2040],[-222,-2013],[-296,-2049]];if(g.every(p=>inPoly(...p,S))){fillPoly(g,.055,'plain',C(0x5f8f6a));const u=[.909,.417],n=[-.417,.909];for(const b of[4,21])for(let i=0;i<(LO?8:17);i++){const a=6+i*(LO?8:4),p=[-281+u[0]*a+n[0]*b,-2074+u[1]*a+n[1]*b];if(inPoly(...p,g)&&zh(i,b,851)>.25)PCAR.push([...p,Math.atan2(n[0],n[1]),['sedan','suv','hatch'][i%3],1])}}}
  // steel gate between tiled posts on 梅川東路
  {const[X,a]=G.at(S,-206,-2158);for(const s of[-3.6,3.6]){bx('ashlar',X,a+s-.6,a+s+.6,-.9,.1,0,2.7,[.82,.84,.86]);ocol(wf(X),a+s-.6,a+s+.6,-.9,.1,0,3)}bx('metal',X,a-3,a+3,-.5,-.42,.15,1.9,[.68,.69,.7]);ocol(wf(X),a-3,a+3,-.5,-.4,0,2);const[Z,b]=G.at(S,-164,-2076);G.slide(Z,b-7,b-4.5);G.rim(S,[[-206,-2158,3.2],[-164,-2076,5]],{hw:1.1,h:1.9,wall:hx(0xd9d5c8)})}
  plant(S,[[-262,-2140],[-250,-2134],[-238,-2129],[-226,-2122],[-246,-2142],[-232,-2116],[-256,-2128],[-221,-2130]],[],2000);
  HZP.push(['臺中二中','1922 年創校的高中。梅川東路上的米黃色大樓沒有窗戶，直寫著台中二中，裡面有樹很密的中庭，屋頂幾乎都鋪了太陽能板。校園裡看不到的牆面是推估的。',[-206,6,-2158],[8,12,-32],85])}
 // sports side across 英士路
 if(NSITE.erz){const S=NSITE.erz,[done,take]=NTAKE('erz');G.clear(S,'pave');{const P=take(-97,-2080);block(P,{n:3,h:5.4,h0:6,w:WH,t:GY,style:'band',pier:.6,bay:4.6,door:[-125,-2092],name:'體育館'},85800);solar(P,18.6,5)}
  {const g=[[-119,-2046],[-85,-2030],[-100,-1996],[-135,-2012]];const T=WMAP.tracks.find(t=>Math.hypot(t.c[0]+109.3,t.c[1]+2013.6)<8);if(T){const u=T.u,n=[-u[1],u[0]],at=(a,b)=>[T.c[0]+u[0]*a+n[0]*b,T.c[1]+u[1]*a+n[1]*b];for(const a of[-13.5,13.5]){const c=at(a,0);G.court(...c,25,13.6,at(a,-5),at(a,5),0,{pad:0x4f9a72})}}}
  Y.rest('erz',WH,GY,done,85900);G.rim(S,[[-150,-2050,4]],{hw:.8,h:2,wall:hx(0xd9d5c8)});plant(S,[[-62,-2050],[-54,-2058],[-70,-2044]],[],2050,['luan','banyan'])}
 // ==== 五權國中
 {const S=NSITE.wuq,[done,take]=NTAKE('wuq');G.clear(S,'pave');
  {const P=take(264,-2072)||done&&null,Q=P||NSITE.b.find(b=>b.k==='wuq'&&Math.abs(pArea(b.p))>6000)?.p;if(Q){block(Q,{n:5,h:3.45,h0:3.8,w:WH,t:GY,style:'win',shade:.9,bay:3.6,ac:.08,door:[290,-2090],name:'五權國中'},86000);
    // solar panels, bar by bar
    for(const[p,q,w]of[[[190,-2041],[232,-2131],9],[[236,-2100],[262,-2140],9],[[270,-2087],[330,-2060],11],[[334,-2064],[350,-2099],10],[[216,-2059],[276,-2031],9]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],F={o:p,u,n:[-u[1],u[0]]};for(const b of[-w/2,.2])if(rect(F,2,l-2,b,b+w/2-.5).every(v=>inPoly(...v,Q)))Y.solar(F,2,l-2,b,b+w/2-.5,18.9,.45)}}}
  // hall under ivy
  {const P=take(201,-2161);block(P,{n:2,h:8,h0:9.6,w:hx(0x6d7a52),t:GY,style:'fin',pier:.6,pc:hx(0x7f8a66),bay:6,ww:1},86200);for(const X of edges(P))if(X.L>9&&!LO)for(let i=0;i<X.L*5;i++){const a=.6+(X.L-1.2)*zh(i,1,852),y=16.4*Math.pow(zh(i,2,852),1.2),p=AT(X,a,.25,y);LEAFY.push(['bush',p[0],y+.2,p[2],.95,.75,.95,i,0x4f6a34])}bx('plain',edges(P)[0],0,1,0,.02,0,1,IVY)}
  block(take(377,-2063),{n:2,h:4.2,h0:4.8,w:CR,style:'win',shade:.7},86300);Y.rest('wuq',WH,GY,done,86320);
  // blue courts beside the track
  for(const[x,z]of[[165.2,-2133],[154.3,-2109.5],[135.5,-2068.4]])G.court(x,z,25,13.6,[x+4.16,z-9.09],[x-4.16,z+9.09],0,{pad:0x3f86b8});
  // round lawn before the main block, inner gardens
  fillPoly(G.disc(306,-2112,15.5,24),.055,'grass');fillPoly([[288,-2076],[322,-2061],[317,-2049],[282,-2064]],.055,'grass');fillPoly([[254,-2040],[242,-2032],[250,-2026],[262,-2028]],.055,'grass');
  // gate on 英才路: brick pillar with a small roof, white posts, notice wall
  {const[X,a]=G.at(S,309,-2140),RB=[1,1,1];for(const s of[-6.4,6.4]){bx('plain',X,a+s-.7,a+s+.7,-1.4,0,0,3.1,WH);bx('plain',X,a+s-.85,a+s+.85,-1.55,.15,3.1,3.35,GY);ocol(wf(X),a+s-.7,a+s+.7,-1.4,0,0,3)}G.slide(X,a+3.6,a+5.6);
   const s=xz(X,a-10.4,0),e=xz(X,a+10.4,0),q=Math.hypot(s[0]-285,s[1]+2150)<Math.hypot(e[0]-285,e[1]+2150)?-10.4:10.4,W=K.sub(X,a+q,-2.2);bx('brick',W,-1.5,1.5,-1.5,1.5,0,8.4,RB);solidBlock(rect(W,-1.5,1.5,-1.5,1.5),8);treeBlock(rect(W,-3,3,-3,3));for(let i=0;i<4;i++){const v=[[-2.3,-2.3],[2.3,-2.3],[2.3,2.3],[-2.3,2.3]];put('slate',AT(W,...v[i],8.3),AT(W,...v[(i+1)%4],8.3),AT(W,0,0,9.9),AT(W,0,0,9.9),[0,0,2,1],[1,1,1],AT(W,0,0,-20))}sign(K.sub(W,0,1.5),-.75,.75,2.6,7.8,.06,text('五權國中',{fg:'#e8c66a',v:true,f:SERIF,sz:.8}),40);
   G.rim(S,[[309,-2140,7],[252,-2016,4]],{hw:.8,h:2,wall:hx(0xb9a58c)})}
  {const T=WMAP.tracks.filter(t=>Math.hypot(t.c[0]-176,t.c[1]+2085)<10);for(const t of T)for(const X of new Set([SCHOOLG,WMAP]))if(X)for(const q of X.tracks)if(Math.hypot(q.c[0]-176,q.c[1]+2085)<10)q.ch=[]}
  plant(S,[[300,-2120],[306,-2124],[314,-2118],[296,-2110],[318,-2108],[290,-2130],[268,-2154],[256,-2160],[330,-2126],[344,-2120],[362,-2112],[372,-2106],[300,-2066],[290,-2070],[310,-2058]],[],2100);
  HZP.push(['五權國中','英才路上的國中，校門旁立著紅磚柱，頂著小屋頂，活動中心整面牆爬滿藤蔓。校舍圍成兩個中庭，屋頂鋪滿太陽能板。中庭裡的牆面是推估的。',[309,5,-2140],[8,12,-34],80])}
 // ==== 篤行國小
 if(NSITE.dux){const S=NSITE.dux,[done,take]=NTAKE('dux');G.clear(S,'pave');const h=3.5;
  {const P=take(-277,-2319),X=(block(P,{n:5,h,h0:3.8,w:CR,t:GY,style:'win',shade:.9,bay:3.6,door:[-262,-2322]},86500),Y.near(edges(P),-256,-2312,5));if(X){bx('plain',X,X.L*.5-1.9,X.L*.5+1.9,0,1.5,0,22.6,hx(0x8c9683));const F=K.sub(X,X.L*.5,1.5);for(const y of[8,11.4,14.8])bx('plain',F,-1.9,1.9,0,.1,y,y+.5,hx(0x6f8a5a));sign(F,-1.35,1.35,18.6,21.3,.08,(k,w,q)=>{k.fillStyle='#f4f1e8';k.beginPath();k.arc(w/2,q/2,w*.48,0,7);k.fill();k.strokeStyle='#b03a34';k.lineWidth=w*.07;k.beginPath();k.arc(w/2,q/2,w*.42,0,7);k.stroke();k.fillStyle='#b03a34';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${q*.42}px serif`;k.fillText('篤',w/2,q*.53)},60)}}
  for(const[x,z,n,w,st]of[[-367,-2418,3,GY,'band'],[-417,-2324,2,CR,'win'],[-322,-2275,4,CR,'win'],[-323,-2401,4,WH,'win'],[-384,-2273,4,WH,'win'],[-396,-2259,4,CR,'win'],[-337,-2384,2,WH,'band']]){const P=take(x,z);if(P)block(P,{n,h:x===-367?4.6:h,w,t:GY,style:st,shade:.7},86600-x)}
  Y.rest('dux',WH,GY,done,86900);
  // concrete gate with a long beam, round guard house, wall with the name
  {const[X,a]=G.at(S,-251,-2314),GC=hx(0x9c9a8e),W=wf(X);for(const s of[-7,3])bx('plain',X,a+s-.7,a+s+.7,-3,-.4,0,4.6,GC),ocol(W,a+s-.7,a+s+.7,-3,-.4,0,4);bx('plain',X,a-8.6,a+8.4,-3.2,-.2,4.6,5.7,GC);const c=xz(X,a+7,-2.6),F={o:c,u:X.u,n:X.n};lathe('plain',F,0,0,[[2.3,0],[2.3,1.1]],LO?12:20,GC);lathe('glass',F,0,0,[[2.15,1.1],[2.15,2.9]],LO?12:20,[.6,.68,.7]);lathe('plain',F,0,0,[[2.8,2.9],[2.8,3.7],[0,3.75]],LO?12:20,GC);solidBlock(G.disc(...c,2.4,10),3);treeBlock(G.disc(...c,3,10));bx('plain',X,a-19,a-8.8,-1,-.4,0,2.3,GC);ocol(W,a-19,a-8.8,-1,-.4,0,3);sign(X,a-18,a-9.8,.9,1.9,-.36,text('臺中市北區篤行國民小學',{fg:'#54503f',f:SERIF,sz:.76}),50);G.slide(X,a+3.8,a+4.6);G.rim(S,[[-251,-2314,10],[...xz(X,a-14,0),5.2]],{hw:.9,h:1.9,wall:hx(0xc9c4b4)});
   const no=[rect(X,a-10,a+10,-9,2)],add=N.fence(S,[],no,99,['palm']);for(let i=0;i<8;i++){const p=xz(X,a-22-(i>>1)*5,-3.4-(i%2)*4.5);if(!inPlan(...p)&&!roadsAt(...p,1))TREES.push([...p,1.05,'palm'])}}
  plant(S,[[-300,-2352],[-292,-2362],[-346,-2374],[-336,-2369],[-362,-2380],[-420,-2354],[-412,-2362],[-425,-2346],[-400,-2292],[-384,-2288],[-368,-2281],[-352,-2274],[-268,-2378],[-258,-2370],[-250,-2352],[-300,-2262],[-290,-2272]],[],2200);
  HZP.push(['篤行國小','篤行路上的小學，灰色清水混凝土校門旁有一間圓形警衛室，校舍中間的高塔掛著圓形校徽。樓高和校園裡面是推估的。',[-251,5,-2314],[26,10,2],75])}
 K.done(.25)}
