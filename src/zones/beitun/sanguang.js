// ---------- 三光國中 between 三光街 and 三光一街 ----------
// Known: outlines and storeys (OpenStreetMap), track, courts, yard, solar panels and roof of the hall (aerial view of 2024), gate with its grey stone pillar, guard house, wing with square windows and the trees along the street (street view of December 2025).
// Estimated: yard sides, colours of the wings that no street passes, front of the hall, planting. No interiors.
if(NSITE&&NSITE.sgj&&AREA.site('zones/beitun/sanguang.js')){const LO=QN==='low',K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),G=GKIT(K,N),S=NSITE.sgj,[done,take]=NTAKE('sgj'),{AT,put,bx,rod,lathe,sign,text,hx,wf,poly,flat}=K,{xz,edges,rect,quad,win,under}=N,WH=hx(0xe8e5de),PK=hx(0xd9c3b4),GY=hx(0x9a9894),h=3.8,SERIF=K.SERIF;
 G.clear(S,'pave');
 // open bar: galleries towards `mid`, windows on the other sides
 const bar=(P,n,mid,wall,k,o={})=>{if(!P)return;const H=n*h;solidBlock(P,H);treeBlock(P);under(P);edges(P).forEach((X,j)=>{const p=xz(X,X.L/2,0),inn=mid.some(m=>(m[0]-p[0])*X.n[0]+(m[1]-p[1])*X.n[1]>0&&Math.hypot(m[0]-p[0],m[1]-p[1])<45);if(X.L>14&&inn)N.gallery(X,{n,h,d:2.2,wall,room:WH,rail:'solid',col:.22,k:k+j*40,bay:4.5});else N.plain(X,{n,h,wall,k:k+500+j*30,top:.9})});flat('plain',P,H+.1,3,[.55,.55,.52])},
  MID=[[2597,-2556],[2628,-2580]],A=take(2610,-2587),B1=take(2595,-2539),C1=take(2638,-2561),D=take(2622,-2555),hall=take(2562,-2513),kit=take(2541,-2549);
 bar(A,5,MID,PK,140000);bar(B1,5,[[2596,-2558],[2608,-2520]],WH,140300);bar(C1,5,MID,WH,140600);bar(D,5,[[2606,-2575],[2632,-2535]],PK,140800);
 for(const[P,m]of[[A,1],[B1,1],[D,1]])if(P){const[F,a0,a1,b0,b1]=Y.box(P,-1.6);const L=P===A?null:P;if(L&&P===B1)Y.solarRoof(P,5*h+.6,2,2.4)}
 {const F=K.face([2556,-2561],[2630,-2611],[2600,-2570]);for(let a=14;a<76;a+=6)Y.solar(F,a,a+4.6,-8.6,-1.6,5*h+.5,.6)}
 {const F=K.face([2629,-2529.5],[2606,-2564],[2650,-2560]);for(const b of[-3.6,-7.4]){const q=rect(F,3,F.L-3,b-1.6,b+1.6);if(D&&q.every(p=>inPoly(...p,D)))Y.solar(F,3,F.L-3,b-1.6,b+1.6,5*h+.5,.4)}}
 // hall: tall blank upper walls, windows below the eaves, red-brown roof with solar panels
 if(hall){const H=13.6;solidBlock(hall,H);treeBlock(hall);under(hall);edges(hall).forEach((X,j)=>{const L=X.L,m=Math.max(1,Math.round(L/5));quad('plain',X,0,L,0,H,0,WH);bx('ashlar',X,-.03,L+.03,0,.1,0,1,[.6,.58,.55]);for(const y of[4.3,H-.5])bx('plain',X,-.04,L+.04,0,.22,y,y+.4,PK);if(L<8)return;for(let i=0;i<=m;i++){const a=Math.min(L-.35,Math.max(.35,L*i/m));bx('plain',X,a-.35,a+.35,0,.45,0,H,PK)}for(let i=0;i<m;i++){const c=L*(i+.5)/m;win(X,c-1.7,c+1.7,1.3,3.6,141000+j*20+i,.03,GY);win(X,c-1.7,c+1.7,H-2.9,H-1,141200+j*20+i,.03,GY)}});
  const Q=[[2572.5,-2519.6],[2542.4,-2524.6],[2564.8,-2491.8],[2583.6,-2502.6]],M=[[2570.6,-2520.4],[2546.6,-2526],[2566.6,-2490.6],[2584,-2502.2]];flat('plain',hall,H+.05,3,hx(0x9a5a4a));const F=K.face([2566,-2489],[2584.6,-2502],[2556,-2525]),D0=rect(F,1.2,F.L-1.2,-37,-1.4);if(D0.every(p=>inPoly(...p,hall)))Y.ridge(D0,H+.1,2.2,hx(0xa85a48),.2,0,'corr');for(const b of[2,F.L/2+1.4])for(let c=-34;c<-4;c+=7.6)Y.solar(F,b,b+F.L/2-3.6,c,c+6.8,H+1.5,.3)}
 if(kit){N.block(kit,{n:2,h:3.6,w:WH,t:GY,bay:4,top:.6},141400)}
 // gate on 三光一街: tall square pillar of grey stone with a wide top, low guard house, sliding fence
 {take(2615.6,-2518.8);/* second outline of the same house in the map data, not in the aerial view */const g=take(2618.6,-2513),X=G.at(S,2619,-2514)[0],a=g?Math.min(...g.map(p=>(p[0]-X.o[0])*X.u[0]+(p[1]-X.o[1])*X.u[1])):20,SG=[.52,.52,.51];if(g){solidBlock(g,3);treeBlock(g);under(g);for(const E of edges(g)){quad('plain',E,0,E.L,0,2.9,0,WH);if(E.L>3)quad('glass',E,.5,E.L-.5,1,2.3,.04,[.42,.5,.53],[.02,0,.24,1]);bx('plain',E,-.4,E.L+.4,-.4,.5,2.9,3.2,WH)}flat('plain',g,3.2,3,WH)}
  const s=a-8.6;bx('ashlar',X,s-.8,s+.8,-2,-.4,0,5.2,SG);bx('ashlar',X,s-1.5,s+1.5,-2.7,.0,5.2,6,SG);bx('plain',X,s-1.2,s+1.2,-2.4,-.2,6,6.2,GY);sign(X,s-.6,s+.6,.9,4.9,-.37,text('三光國中',{fg:'#d9b45a',v:true,f:SERIF,sz:.84}),60);ocol(wf(X),s-.8,s+.8,-2,-.4,0,5);treeBlock(rect(X,s-1.6,s+1.6,-3,.2));
  G.slide(X,a-3.4,a-.4,hx(0xb4b8b8));
  // chequered low wall with a hedge towards the right
  const m=8;for(let i=0;i<m;i++){const q=s-1.6-i*1.5;if(q<2)break;for(let y=0;y<2;y++)bx('plain',X,q-1.5,q,-.5,-.2,y*.55,(y+1)*.55,(i+y)%2?hx(0xc9c4b8):hx(0x8a8f8a));bx('ashlar',X,q-1.5,q,-.56,-.14,1.1,1.2,SG);ocol(wf(X),q-1.5,q,-.56,-.14,0,1.4);LEAFY.push(['bush',...(v=>[v[0],.4,v[2]])(AT(X,q-.75,-1.2,0)),.7,1,.55,i,0x4f8a3a])}
  sign(X,s-9.6,s-3,.28,.96,-.17,text('臺中市立三光國民中學',{fg:'#3a3a38',bg:'#d6d2c6',f:SERIF,sz:.72}),50)}
 // green courts at the northern end, yard with parked cars' bays, garden beds between the wings
 {fillPoly([[2606,-2647],[2633,-2608],[2601.4,-2604.4],[2596,-2612],[2588,-2618],[2582,-2620],[2579.4,-2628]],.09,'plain',C(0x7f9a72));}
 for(const[x,z,r]of[[2597,-2560,5],[2611,-2578,4.6],[2606,-2570,3.4]]){const q=G.disc(x,z,r,16);if(q.every(p=>!inPlan(...p)))fillPoly(q,.09,'grass')}
 {const Q=[[2600,-2530],[2614,-2514]],X=K.face(...Q,[2590,-2515]);for(let i=0;i<7;i++){const p=xz(X,2+i*2.6,-2),q=xz(X,2+i*2.6,-6.6);if(!inPlan(...p)&&!inPlan(...q))G.stripe(p,q,.1,.08,C(0xe8e8e2))}}
 G.rim(S,[[2616,-2510,13]],{hw:.8,h:1.9,wall:hx(0xb0ada6)});
 Y.rest('sgj',WH,GY,done,141600);
 // two rows of trees along the streets, big ones at the south-western corner
 {const add=N.fence(S,WMAP.tracks.filter(t=>inPoly(...t.c,S)),[[2616,-2510,9]],8,['camphor','luan','banyan']);let k=2950;for(const[x,z,s]of[[2607.4,-2656.6,1],[2613.5,-2648],[2621.2,-2638.6],[2628.9,-2629.4],[2637.5,-2619.4],[2644.7,-2609],[2652.5,-2597.4],[2659.7,-2587],[2664.6,-2560,1.1],[2667,-2551,1],[2656,-2540,1.1],[2650,-2547,1.1],[2641,-2528.6],[2600,-2503.6,1],[2587,-2491,1],[2576.6,-2480,1.1],[2566,-2483.6,1],[2589.6,-2650.6],[2580,-2643.4],[2571,-2636.4],[2561,-2628.6],[2551,-2622.4],[2540,-2615],[2529.2,-2608.4],[2519.6,-2602],[2510.7,-2595],[2504.6,-2587],[2508.4,-2575,1.15],[2516.6,-2566,1.15],[2524.4,-2557,1.1],[2529,-2547.4],[2640,-2580],[2627,-2571]])add(x,z,k++,s||.9)}
 // rows of big trees behind the fence
 {const B=BKIT(K,N,G),T=WMAP.tracks.filter(t=>inPoly(...t.c,S)),no=(x,z)=>Math.hypot(x-2616,z+2512)<13||inPoly(x,z,[[2606,-2647],[2633,-2608],[2601.4,-2604.4],[2582,-2620],[2579.4,-2628]])||T.some(t=>Math.abs((x-t.c[0])*t.u[1]-(z-t.c[1])*t.u[0])<t.r+2&&Math.abs((x-t.c[0])*t.u[0]+(z-t.c[1])*t.u[1])<t.s+t.r+2);let k=0;for(const X of edges(S))for(let a=3;a<X.L;a+=6.4)B.tree(S,...xz(X,a,-3.6),.85+.3*zh(++k,1,1111),['camphor','luan','camphor','banyan'][k%4],{gap:5,no})}
 K.done(.25);
 HZP.push(['三光國中','三光一街上的國中，校門旁立著一根灰色石柱，屋頂鋪滿太陽能板，操場四周種滿大樹。校門照 2025 年底街景，樓層照地圖；校舍內側和活動中心正面是推估的。',[2617,6,-2524],[26,2,14],75])}
