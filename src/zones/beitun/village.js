// ---------- by 天祥街 and 江興街: 臺中市眷村文物館, 北京里風車公園, 北屯眷戀山光好宅 and the two building sites of 臺灣體大 ----------
// Known: outlines (OpenStreetMap), roofs, paths and roof gardens (aerial view of 2024), houses of the old village, housing blocks, steel frame and site offices (street view of December 2025), 220 flats and two blocks (city government), teaching hall still under construction in 2026 (news).
// Estimated: backs and yards of the old houses, planting, floors and fronts between the blocks, layout inside the hoardings. No interiors.
if(NSITE&&NSITE.sht&&AREA.site('zones/beitun/village.js')){const LO=QN==='low',
 site=(key,m,f)=>{if(!NSITE[key])return;const K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),G=GKIT(K,N),S=NSITE[key];G.clear(S,m);f({...K,...N,K,N,Y,G,B:BKIT(K,N,G),S});K.done(.25)},
 // edge of P next to a street
 front=(N,P,l=4)=>N.edges(P).filter(X=>X.L>l).map(X=>{let d=0;while(d<30&&!roadsAt(...N.xz(X,X.L/2,d),.5))d+=1;return[d,X]}).sort((a,b)=>a[0]-b[0])[0][1];
 // ==== three single-storey houses of the old village under grey tiles, fences, big trees
 site('jcm','pave',({K,N,Y,G,B,S,AT,put,bx,rod,lathe,sign,text,hx,wf,poly,quad,win,edges,xz,under})=>{const WL=hx(0xd9cfbe),WD=hx(0x5a3a28),TL=[1.2,1.12,1.02],GN=hx(0x4f9a7a),BK=hx(0x2c2a28);fillPoly(S,.06,'brick',C(0xc9a08c));
  const HS=[[[2051,-2056.9],[2069.2,-2044.3],[2063.8,-2035.9],[2045.5,-2046.1]],[[2040.2,-2046.8],[2052.4,-2038.8],[2047.4,-2031.2],[2035.4,-2038.4]],[[2034.6,-2054],[2041.6,-2049.2],[2038.4,-2044.6],[2031.6,-2049.6]]];
  HS.forEach((P,j)=>{solidBlock(P,4.6);treeBlock(P);under(P);const h=j<2?3:2.7,E=edges(P),fr=front(N,P,5);
   for(const X of E){const L=X.L,m=Math.max(1,Math.round(L/2.6)),gab=L<Y.long(P).L*.8;quad('plain',X,0,L,0,h,0,WL);bx('ashlar',X,-.03,L+.03,0,.06,0,.5,[.58,.56,.52]);
    if(X===fr&&j===0){bx('plain',X,.3,L-.3,0,.12,h-.55,h,GN);const n=Math.round((L-1)/1.5);for(let i=0;i<n;i++){const a=.5+(L-1)*i/n;quad('glass',X,a+.05,a+(L-1)/n-.05,.8,h-.6,.05,[.55,.62,.62],[(i%4)/4+.02,0,(i%4)/4+.23,1]);bx('plain',X,a-.04,a+.04,0,.1,.1,h-.5,hx(0xe8e6df))}continue}
    for(let i=0;i<m;i++){const c=L*(i+.5)/m;if(X===fr&&i===(m>>1)){bx('plain',X,c-.6,c+.6,0,.07,0,2.2,WD);for(const s of[-1,1])bx('plain',X,c+s*.28-.22,c+s*.28+.22,.07,.09,.2,2,hx(0x7a5238))}else if(!gab||i%2===0){bx('plain',X,c-.72,c+.72,0,.06,.95,2.2,WD);win(X,c-.62,c+.62,1.03,2.12,136000+j*60+i,.07,WD);if(!LO)for(let q=-.5;q<.6;q+=.2)bx('metal',X,c+q-.012,c+q+.012,.13,.15,.95,2.2,BK)}}
    // gables below the ridge
   }
   const[F,a0,a1,b0,b1]=Y.box(P),q=(b0+b1)/2,r=j<2?1.9:1.5;for(const b of[b0,b1]){const e=b+(b<q?-.6:.6),V=(a,c,y)=>AT(F,a,c,y),y=h-.1,t=h+r+.2;put('slate',V(a0-.55,e,y),V(a1+.55,e,y),V(a1+.55,q,t),V(a0-.55,q,t),[0,0,(a1-a0+1.1)/2,(b1-b0)/4+.5],TL,V((a0+a1)/2,q,-20));put('plain',V(a0-.55,e,y-.12),V(a1+.55,e,y-.12),V(a1+.55,q,t-.12),V(a0-.55,q,t-.12),MKUV,WD,V((a0+a1)/2,q,40));bx('plain',F,a0-.55,a1+.55,Math.min(e,e+(b<q?.08:-.08)),Math.max(e,e+(b<q?.08:-.08)),y-.16,y+.02,WD)}for(const[a,s]of[[a0,-1],[a1,1]])for(const d of[1,-1])poly('plain',K.sub(F,0,0,1),[[b0,h],[b1,h],[q,h+r]],-a-s*.02+d*.02,WL,d);bx('plain',F,a0-.55,a1+.55,q-.13,q+.13,h+r+.12,h+r+.36,hx(0x6a645c))});
  // sign board of the museum on two posts, picket fence with small flags towards the street
  {const near=edges(S).filter(X=>X.L>4).map(X=>[X,roadsAt(...xz(X,X.L/2,5),3)?0:1]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);let done=0;near.forEach((X,j)=>{const m=Math.floor(X.L/2.2);for(let i=0;i<m;i++){const a=X.L*(i+.04)/m,b=X.L*(i+.96)/m,c=xz(X,(a+b)/2,-.5);if(HS.some(P=>inPoly(...c,P)||P.some((p,k)=>lineDist(...c,[p,P[(k+1)%4]])<1.2))||roadsAt(...c,.2)||i%6===3)continue;
     const k=LO?4:12;for(let q=0;q<=k;q++)bx('plain',X,a+(b-a)*q/k-.04,a+(b-a)*q/k+.04,-.53,-.47,0,1.05+.08*(q%2),hx(0xb09468));for(const y of[.35,.8])bx('plain',X,a,b,-.57,-.53,y,y+.08,hx(0x8f764f));ocol(wf(X),a,b,-.6,-.4,0,1.2);
     if(i%3===0){rod('metal',AT(X,a,-.5,1),AT(X,a,-.5,1.75),.015,BK,4);bx('plain',X,a,a+.42,-.51,-.49,1.45,1.73,hx(0xc8302a));bx('plain',X,a,a+.2,-.515,-.485,1.6,1.73,hx(0x26418c))}
     for(const s of[0,1])LEAFY.push(['bush',...(v=>[v[0],.05,v[2]])(AT(X,a+(b-a)*(s+.5)/2,-1.1,0)),.5,.6,.45,i,i%4?0x5a8a3a:0xb04a7a])}
    if(!done&&X.L>9){done=1;const a=X.L*(3.5/Math.floor(X.L/2.2)),t=K.sub(X,a,-1.6,0),c=xz(X,a,-1.6);if(!HS.some(P=>inPoly(...c,P))){for(const s of[-1.5,1.5])rod('plain',AT(t,s,0,0),AT(t,s,0,2.5),.09,WD,6);bx('plain',t,-1.7,1.7,-.06,.06,1.5,2.4,hx(0x6a4630));sign(t,-1.6,1.6,1.58,2.32,.07,text('臺中市眷村文物館',{fg:'#f2e6c8',f:K.SERIF,sz:.62}),70);ocol(wf(t),-1.6,1.6,-.1,.1,0,2.4)}}})}
  for(const[x,z,s,k]of[[2055,-2037.5,.95,'banyan'],[2042.6,-2051.6,.9,'banyan'],[2058,-2028.6,.9,'camphor'],[2068,-2050,.85,'camphor'],[2032.6,-2042.4,.8,'camphor']])B.tree(S,x,z,s,k,{gap:4});
  B.table(B.at(2044.4,-2043.8),0,0,[.55,.42,.32]);
  HZP.push(['臺中市眷村文物館','北屯新村留下來的三間平房，1960 年代蓋的，灰瓦屋頂、大樹和木籬笆，現在用來保存眷村的老東西。外觀照 2024、2025 年街景和空拍，後院是推估的，沒有做室內。',[2053,2.4,-2043],[-22,4,-16],45])});
 // ==== 北京里風車公園: long lawn framed by paving, wind wheels
 site('bjp','grass',({K,N,G,B,S,AT,bx,rod,lathe,hx,wf,poly,edges,xz})=>{const a=[2087,-2059],b=[2136,-2025];B.walk([[2084,-2066],[2110,-2049],[2139,-2030]],2.4,0xc4ab8c,'pave');B.walk([[2080.6,-2053],[2106,-2035],[2130,-2018.4]],2.4,0xc4ab8c,'pave');B.walk([[2090,-2068],[2080.6,-2053]],2.4,0xc4ab8c,'pave');fillPoly([[2121,-2040],[2141,-2034],[2130.4,-2016.4],[2112,-2029]],.1,'pave',C(0xb98a72));
  const no=(x,z)=>inPoly(x,z,[[2119,-2042],[2144,-2036],[2130,-2014],[2109,-2028]]),L=[[[2090,-2067],[2110,-2053],[2136,-2036.4]],[[2084,-2051],[2106,-2036],[2126,-2021]]];
  for(const l of L)for(let i=1;i<l.length;i++)for(let t=.1;t<1;t+=.24)B.tree(S,l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t,.62,'luan',{gap:4,no});
  // wind wheels with eight blades on slim posts
  [[2093,-2056],[2101,-2050.6],[2109,-2045.4],[2124,-2034],[2131,-2029]].forEach(([x,z],i)=>{const F=B.at(x,z,.97+i*.1),h=2.7+.5*(i%3),R=.75;rod('metal',AT(F,0,0,0),AT(F,0,0,h),.05,hx(0xe6e6e2),6);for(let q=0;q<8;q++){const t=q*.7854,e=t+.5;for(const d of[1,-1])poly('plain',F,[[0,h],[Math.cos(t)*R,h+Math.sin(t)*R],[Math.cos(e)*R*.72,h+Math.sin(e)*R*.72]],.1+d*.004,hx([0xd9483a,0xf0b83a,0x3f8fc0,0x5aa85a][q%4]),d)}K.ball('plain',F,0,.12,h,.09,hx(0xf4f2ea),1,8);ocol(wf(F),-.1,.1,-.1,.1,0,3)});
  parkBench(K,2118,-2030.6,-.6);parkBench(K,2127,-2024.6,-.6);parkLamp(K,2113,-2044.6);parkLamp(K,2097,-2044);
  HZP.push(['北京里風車公園','眷村文物館東邊的長條形小公園，中間是草坪，兩邊有步道和小樹。形狀照地圖和空拍，風車的樣子和位置是推估的。',[2112,2,-2042],[-18,4,14],45])});
 // ==== 北屯眷戀山光好宅: two white blocks with a waist, rounded corners and roof gardens
 site('sht','pave',({K,N,Y,G,B,S,AT,put,bx,rod,lathe,sign,text,hx,wf,quad,win,edges,xz,flat,under})=>{const WH=hx(0xeeeee8),GR=hx(0xd3dba6),GY=hx(0x8f9391),DK=hx(0x3c4145),PU=hx(0x6d5a62),h=3.15,y0=4.6,n=9,H=y0+n*h,sft=[-4.9,2.2],
   T=[[[2251.7,-2183.9],[2252.7,-2184.3],[2281,-2169.5],[2281.5,-2167.5],[2272.8,-2157.9],[2269.6,-2146.1],[2268.2,-2145.3],[2240.3,-2160.5],[2239.8,-2162.1],[2247.9,-2171.4]],[[2293.9,-2160.8],[2295.3,-2161.2],[2323.3,-2146.3],[2323.8,-2144.4],[2315.5,-2134.9],[2312.2,-2122.8],[2310.5,-2122.1],[2282.7,-2137.4],[2282.2,-2139],[2290.5,-2148.4]]].map(P=>P.map(p=>[p[0]+sft[0],p[1]+sft[1]])),
   CORE=[[[2258.6,-2171.2],[2274.8,-2162.8],[2270.4,-2154.3],[2254,-2162.8]],[[2293.7,-2152.1],[2309.8,-2143.4],[2305.1,-2134.9],[2288.9,-2143.5]]].map(P=>P.map(p=>[p[0]+sft[0],p[1]+sft[1]]));
  // the roofs lean by about 5 m in the aerial view, sft moves them onto the mapped outlines
  // lawns round the blocks
  fillPoly(S.map(p=>[p[0]*.985+2286*.015,p[1]*.985-2152*.015]),.07,'grass');
  B.walk([[2284,-2178],[2277,-2161],[2275,-2143],[2272,-2132]],7,0xc9c4ba,'pave',.09);B.walk([[2236,-2168],[2243,-2152],[2262,-2141],[2276,-2132],[2300,-2119],[2318,-2110]],3.2,0xc9c4ba,'pave',.095);B.walk([[2250,-2190],[2270,-2182],[2286,-2174],[2306,-2163],[2322,-2154]],2.6,0xc9c4ba,'pave',.095);
  T.forEach((P,j)=>{solidBlock(P,H);treeBlock(P);under(P);const E=edges(P);E.forEach((X,e)=>{const L=X.L;
    // dark glazed ground floor behind piers
    quad('ashlar',X,0,L,0,y0,-.02,[.3,.31,.32]);const g=Math.max(1,Math.round(L/3.6));for(let i=0;i<g&&L>4;i++){quad('glass',X,L*i/g+.25,L*(i+1)/g-.25,.15,y0-.9,.03,[.5,.57,.58],[(i%4)/4+.02,0,(i%4)/4+.23,1]);bx('plain',X,L*i/g-.12,L*i/g+.12,0,.16,0,y0,WH)}
    bx('plain',X,-.05,L+.05,-.2,.35,y0-.45,y0,WH);
    quad('plain',X,0,L,y0,H+1.3,0,WH);bx('plain',X,-.04,L+.04,-.4,.1,H+1.05,H+1.35,WH);if(L<4)return;
    const long=L>25,m=long?9:3,w=L/m;
    for(let f=0;f<n;f++){const y=y0+f*h;for(let i=0;i<m;i++){const c=w*(i+.5),balc=long?(i%3===1):i===1,k=137000+j*4000+e*400+f*13+i;
      if(balc){// recessed balcony in a grey box with a solid lower rail
       quad('plain',X,c-w*.42,c+w*.42,y+.15,y+h-.15,.02,GY.map(v=>v*.62));win(X,c-w*.36,c+w*.1,y+.2,y+2.4,k,.04,DK);bx('plain',X,c-w*.46,c+w*.46,0,1.15,y-.1,y+.1,WH);bx('plain',X,c-w*.46,c+w*.46,1.03,1.15,y+.1,y+1,f%3===2?GR:GY);for(const s of[-1,1])bx('plain',X,c+s*w*.46-.07,c+s*w*.46+.07,0,1.15,y-.1,y+h-.1,WH);if(!LO){for(let q=0;q<4;q++)bx('metal',X,c+w*(.14+q*.08)-.03,c+w*(.14+q*.08)+.03,.95,1,y+1,y+h-.2,GY)}}
      else{const s=(i+f+e)%2?.18:-.18;if(((i>>1)+(f/3|0)+e)%3===0)quad('plain',X,c-w*.47,c+w*.47,y,y+h,.015,GR);win(X,c+s*w-.62,c+s*w+.62,y+.95,y+2.45,k,.03,DK);if((f+i)%2)win(X,c-s*w-.32,c-s*w+.32,y+1.2,y+2.3,k+7,.03,DK)}}
     if(!long)bx('plain',X,0,L,0,.07,y-.06,y+.06,GR.map(v=>v*.92))}});
   flat('plain',P,H+.1,3,hx(0x6a5c60));
   // roof: machine house, solar trellis, two lawns with a curved edge
   const Q=CORE[j];for(const X of edges(Q)){quad('plain',X,0,X.L,H,H+3.6,0,WH);bx('plain',X,-.05,X.L+.05,-.1,.1,H+3.4,H+3.7,WH)}flat('plain',Q,H+3.5,3,hx(0xc9cbc8));
   const c=P.reduce((r,p)=>[r[0]+p[0]/P.length,r[1]+p[1]/P.length],[0,0]),A=j?[[3,4],[2,3],[4,5]]:[[9,0],[8,9],[7,8]],W=j?[2314.2,-2131.4]:[2250.4,-2167.6];for(const d of[0,1]){const O=j?(d?[2319.6,-2143]:[2311.4,-2125.4]):(d?[2253.4,-2180.6]:[2243.6,-2162]),R=5,q=Array.from({length:14},(_,i)=>[O[0]+Math.cos(i/14*6.283)*R,O[1]+Math.sin(i/14*6.283)*R]).map(p=>[p[0]+sft[0],p[1]+sft[1]]).filter(p=>inPoly(p[0]+(p[0]-c[0])*.04,p[1]+(p[1]-c[1])*.04,P)&&!inPoly(...p,Q));if(q.length>2)flat('grass'in LMT?'grass':'plain',q,H+.35,3,hx(0x7f9a4a))}
   Y.solar(B.at(...(j?[2297,-2134]:[2272,-2167]).map((v,i)=>v+sft[i]),-.488),-5,5,-2.6,2.6,H+2.4,.5);
   const X=E.filter(X=>X.L<16&&X.L>8).sort((a,b)=>{const p=xz(a,a.L/2,0),q=xz(b,b.L/2,0);return Math.hypot(p[0]-2277,p[1]+2151)-Math.hypot(q[0]-2277,q[1]+2151)})[0];N.entry(X,X.L/2,{w:5,h:3.2,d:1.4,col:WH})});
  // purple-brown slatted roof over the passage, on slim posts
  {const F=B.at(2276.9,-2151.3,-.488),y=4.2;for(const s of[-1,1])for(const b of[-6.4,0,6.4]){rod('plain',AT(F,s*5,b,0),AT(F,s*5,b,y),.13,PU,7);ocol(wf(F),s*5-.15,s*5+.15,b-.15,b+.15,0,4)}for(const b of[-7.6,-2.6,2.6,7.6])bx('plain',F,-7.2,7.2,b-.12,b+.12,y,y+.3,PU);const m=LO?16:44;for(let i=0;i<=m;i++){const a=-7.2+14.4*i/m;bx('plain',F,a-.07,a+.07,-7.8,7.8,y+.3,y+.42,PU)}treeBlock(N.rect(F,-7.4,7.4,-8,8));lathe('ashlar',F,0,0,[[1.6,.08],[1.6,.5],[0,.52]],LO?10:20,[.62,.6,.57]);ocol(wf(F),-1.3,1.3,-1.3,1.3,0,.8)}
  // name wall towards 江興街
  {const X=edges(S).sort((a,b)=>b.L-a.L).find(X=>X.n[1]<-.5),t=K.sub(X,X.L*.72,-1.6,0);bx('ashlar',t,-3.6,3.6,-.25,.25,0,1.25,[.62,.61,.58]);sign(t,-3.2,3.2,.35,1.02,.27,text('北屯眷戀山光好宅',{fg:'#4a5a3a',f:'sans-serif',sz:.7}),64);ocol(wf(t),-3.6,3.6,-.25,.25,0,1.4)}
  for(const[x,z]of[[2231.4,-2161.4],[2241.6,-2146.6],[2314.6,-2160.4],[2325.6,-2151],[2325,-2133],[2324.6,-2125],[2323.6,-2116.4],[2256.6,-2190],[2266,-2186],[2291.6,-2175],[2243.6,-2184.4],[2239.6,-2176.4],[2302,-2169.4],[2234,-2169],[2266,-2137.4]])B.tree(S,x,z,.8,(x|0)%3?'camphor':'luan',{gap:5,d:1});
  for(const[p,q]of[[[2246,-2147.6],[2262,-2138.6]],[[2290,-2123.4],[2308,-2113.6]],[[2294,-2170.6],[2312,-2160.6]]]){const X=K.face(p,q,[2280,-2100]);for(let a=0;a<X.L;a+=LO?1.4:.7)LEAFY.push(['bush',...(v=>[v[0],.05,v[2]])(AT(X,a,0,0)),.6,.6,.5,a|0,0x5f8f3a])}
  HZP.push(['北屯眷戀山光好宅','臺中市政府蓋的社會住宅，220 戶，兩棟白色大樓中間收腰、轉角是圓的，屋頂有花園，中間用紫褐色的格柵棚連起來。外形照 2024 年空拍和 2025 年底街景，樓下和背面是推估的。',[2281,14,-2150],[-24,16,-52],115])});
 // ==== teaching hall of 臺灣體大: rust-red steel frame behind a white hoarding
 site('tyt','plain',({K,N,G,B,S,AT,put,bx,rod,hx,wf,rect,edges,xz,flat,under})=>{const RD=hx(0x8f4a34),CC=[.6,.59,.56];fillPoly(S,.1,'plain',C(0xa89a86));SITEK.hoard(K,N,S,'臺灣體大長安學區教學館新建工程');under(S);treeBlock(S);solidBlock(S,1);
  const F=K.face([2147.4,-2208.2],[2177.4,-2189.4],[2170,-2220]),q=(a,b)=>inPoly(...xz(F,a,b),S)&&edges(S).every(X=>lineDist(...xz(F,a,b),[X.o,xz(X,X.L,0)])>2.4),h=4.4,n=5,ax=[],bz=[];for(let a=1;a<=F.L+14;a+=7)ax.push(a);for(let b=-3;b>-46;b-=7)bz.push(b);
  const A=ax.flatMap((a,i)=>bz.map((b,j)=>[a,b,i,j])).filter(p=>q(p[0],p[1])),has=(i,j)=>A.some(p=>p[2]===i&&p[3]===j),top=j=>n*h+1.2+j*.9;
  for(const[a,b,i,j]of A){bx('metal',F,a-.22,a+.22,b-.22,b+.22,.1,top(j),RD);for(let f=1;f<=n;f++){const y=f*h;if(has(i+1,j))bx('metal',F,a,a+7,b-.13,b+.13,y-.6,y,RD);if(has(i,j+1))bx('metal',F,a-.13,a+.13,b-7,b,y-.6,y,RD);if(f<4&&has(i+1,j)&&has(i,j+1)&&has(i+1,j+1))flat('ashlar',rect(F,a,a+7,b-7,b),y+.06,3,CC)}
   // sloping beams of the roof
   if(has(i,j+1))rod('metal',AT(F,a,b,top(j)),AT(F,a,b-7,top(j+1)),.26,RD,4);if(has(i+1,j))bx('metal',F,a,a+7,b-.11,b+.11,top(j)-.45,top(j),RD);
   // diagonal braces in some bays
   if((i+j)%4===0&&has(i+1,j))for(let f=0;f<n;f++)rod('metal',AT(F,a,b,f*h+.1),AT(F,a+7,b,(f+1)*h-.6),.09,RD,4)}
  // safety nets on the outer bays, blue below, grey above
  for(const[a,b,i,j]of A)for(const d of[-1,1])if(!has(i,j+d)&&has(i+1,j)&&!has(i+1,j+d)){const e=b-d*.4;bx('plain',F,a,a+7,e-.02,e+.02,h*.6,h*2.1,hx(0x3f78b0));if((i+j)%2)bx('plain',F,a,a+7,e-.02,e+.02,h*2.4,h*3.3,hx(0x9aa0a2));if(!LO)for(let y=h;y<n*h;y+=h)rod('metal',AT(F,a,e,y+1),AT(F,a+7,e,y+1),.03,[.7,.68,.6],3)}
  SITEK.dig(K,[2184,-2228],2.2,SITEK.YL,.1);
  HZP.push(['臺灣體大長安學區教學館','臺灣體育運動大學正在蓋的教學館，2025 年底已經搭起五層的鐵紅色鋼構，2026 年還在施工。鋼構照街景，工地裡面的配置是推估的。',[2165,9,-2215],[-28,6,28],70])});
 // ==== plot of the dormitory: hoarding, site offices, foundations
 site('tyb','plain',({K,N,G,B,S,AT,bx,rod,lathe,hx,wf,rect,edges,xz,flat,under,quad})=>{fillPoly(S,.1,'plain',C(0xa08a70));SITEK.hoard(K,N,S,'臺灣體大長安學區宿舍BOT案');under(S);treeBlock(S);solidBlock(S,1);
  const F=K.face([2185,-2185],[2212,-2168],[2205,-2195]),CC=[.6,.59,.56],WH=hx(0xe6e8e8),BL=hx(0x3f6a9a),GN=hx(0x5fae4a);
  // two-storey offices in white and blue, green containers in front
  {const X=K.face([2237,-2203],[2206,-2220.6],[2210,-2194]),L=X.L;for(const X1 of edges(rect(X,4,L-8,-9,-4))){for(let f=0;f<2;f++){quad('rib',X1,0,X1.L,f*2.7,f*2.7+1,0,BL);quad('rib',X1,0,X1.L,f*2.7+1,f*2.7+2.7,0,WH);for(let a=1.6;a<X1.L-1.4;a+=3.4)quad('glass',X1,a-.7,a+.7,f*2.7+1.05,f*2.7+2,.03,[.4,.46,.48],[.02,0,.24,1])}for(let a=0;a<=X1.L;a+=3.4)bx('metal',X1,a-.05,a+.05,0,.08,0,5.5,BL)}flat('rib',rect(X,3.7,L-7.7,-9.3,-3.7),5.6,3,BL);for(const a of[5,12,19]){bx('rib',X,a,a+6,-3.4,-1,.1,2.7,GN);bx('plain',X,a+2.4,a+3.4,-1,-.96,.2,2.3,[.75,.76,.76]);for(const s of[.6,4.2])quad('glass',X,a+s,a+s+1.2,1.1,2,-.97,[.4,.46,.48],[.02,0,.24,1])}}
  // foundation slab with starter bars
  {const P=rect(F,4,F.L-2,-18,-3);if(P.every(p=>inPoly(...p,S)))flat('ashlar',P,.5,3,CC);for(const X of edges(P))quad('ashlar',X,0,X.L,0,.5,0,CC);for(let a=6;a<F.L-3;a+=5)for(let b=-16;b<-3;b+=5.5){bx('ashlar',F,a-.35,a+.35,b-.35,b+.35,.5,1.1,CC);if(!LO)for(const s of[-.25,.25])for(const t of[-.25,.25])rod('metal',AT(F,a+s,b+t,1.1),AT(F,a+s,b+t,2.6),.03,[.42,.26,.18],3)}}
  SITEK.dig(K,[2224,-2190],2.6,hx(0xd8702c),.1)})}
