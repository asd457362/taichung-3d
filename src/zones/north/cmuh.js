// ---------- 中國醫藥大學 and its hospital: 立夫教學大樓 at the corner of 英才路 and 學士路, the hospital blocks on 學士路 and 育德路, 急重症中心 and 癌症中心 on 五權路 ----------
// Known: outlines and heights (3D building model of the land survey), roofs, helipad, courts, gardens (aerial view of 2024); red granite base, dark canopy with the name, white fins, bridges over 英才路 and 育德路, the frame with the great opening on 五權路 (street view of 2022-2025).
// Estimated: heights of 眼耳鼻喉科, 第一醫療 and 基礎醫學, storeys, backs and yard sides, planting. No interiors.
if(NSITE&&NSITE.cmu&&AREA.site('zones/north/cmuh.js')){const LO=QN==='low',K=landmarkKit(),N=NCHK(K),Y=YKIT(K,N),G=GKIT(K,N),{AT,put,bx,rod,lathe,flat,sign,text,hx,wf}=K,{under,rect,xz,quad,win,edges,block,plain}=N,
 WH=hx(0xe4e3de),GB=hx(0xbab5aa),GD=hx(0x8f8a80),RG=hx(0x8e5a4d),MV=hx(0x9a6f69),BRN=hx(0x9c8878),DKG=[.13,.13,.14],GLS=[.55,.66,.7],SERIF=K.SERIF;
 const S=NSITE.cmu,[done,take]=NTAKE('cmu');for(const k of['cmu','cma','cmb','cme','cmf','cmg'])if(NSITE[k])G.clear(NSITE[k],'pave');
 // tower of n storeys on a base of another stone. o: nb, hb, base, w, h, style
 const tower=(P,o,k)=>{const{nb=3,hb=4,base=RG,n,h=3.6,w=GB,...r}=o,H=nb*hb;solidBlock(P,H+n*h);treeBlock(P);under(P);Y.stack(P,0,nb,hb,{w:base,t:base.map(v=>v*.8),style:'win',bay:3.4,ww:1.25,top:.1},k);Y.stack(P,H,n,h,{w,style:'win',bay:3.1,ww:.85,top:1.4,...r},k+300);N.crown(P,H+n*h+1.1,w,k);return H+n*h};
 // ==== 立夫教學大樓: 16 storeys on red granite, the narrow end with the canopy looks at the crossing
 {const P=take(471,-2117),H=tower(P,{n:16,h:3.85,w:GB},80000),X=K.face([514,-2104],[495,-2091],cen(P)),L=X.L;
  for(const a of[.2,L-1.8])bx('plain',X,a,a+1.6,0,.7,12,H-6,GB);bx('plain',X,2.6,L-2.6,0,.5,H-7.5,H-6.4,GD);bx('plain',X,1.4,L-1.4,0,1.1,14.4,15.4,GD);for(let i=0;i<3;i++)bx('plain',X,3+i,L-3-i,0,.35,H-5.6+i*1.6,H-4.8+i*1.6,GD);
  bx('metal',X,-1.5,L+1.5,0,8,7.2,9.8,DKG);sign(X,1,L-1,7.7,9.3,8.06,text('中國醫藥大學',{fg:'#d9b45c',f:SERIF,sz:.8}),46);for(const a of[0,L])for(const b of[6.8]){bx('ashlar',X,a-.7,a+.7,b-.7,b+.7,0,7.2,[.42,.4,.38]);ocol(wf(X),a-.7,a+.7,b-.7,b+.7,0,5)}quad('glass',X,3,L-3,.1,5,.08,GLS);for(let a=3;a<=L-3;a+=2)bx('metal',X,a-.05,a+.05,.05,.14,.1,5,[.3,.3,.3]);flat('ashlar',rect(X,-2,L+2,0,9),.13,1.5,[.52,.36,.32])}
 // ==== hospital along 學士路: 復健醫療大樓 goes on in the same grey, then the white wall of the children's hospital with slanted fins
 tower(take(510,-2142),{n:15,h:3.85,w:GB,nb:3},80600);
 {const P=take(525,-2204),H=42.6,E=edges(P);solidBlock(P,H);treeBlock(P);under(P);const n=11,h=H/n;E.forEach((X,j)=>{const L=X.L;quad('plain',X,0,L,0,H+1.2,0,WH);bx('plain',X,-.05,L+.05,-.3,.1,H+1,H+1.3,GB);if(L<6)return;if(L<40){plain(X,{n,h,wall:WH,trim:GB,k:80900+j*50,top:.2,bay:3.6});return}
    const m=Math.round(L/8.2),v=L/m;for(let i=0;i<m;i++){const a=v*i;for(let f=0;f<n;f++){const y=f*h;if(f<5){bx('plain',X,a+1.7,a+v-.3,0,.06,y+.1,y+h-.1,BRN);quad('glass',X,a+1.9,a+v-.5,y+1.1,y+h-.7,.09,GLS,[.02,0,.98,1])}else for(const c of[.36,.62,.86])win(X,a+v*c-.8,a+v*c+.8,y+1.1,y+h-.9,81000+i*7+f*3,0,[.5,.52,.53])}
     // fin: wide at the foot, thin at the top
     K.ext('plain',K.sub(X,a+.75,0,1),[[0,0],[3,0],[.7,H*.78],[.7,H],[0,H]],-.7,.7,WH)}
    // glazed link and the coloured name beside it
    const e=xz(X,2,0),s=Math.hypot(e[0]-513,e[1]+2164)<Math.hypot(e[0]-513,e[1]+2242)?L-4.6:.6;for(const[t,c,i]of[['中國醫藥大學','#4a64a8',0],['兒童醫院','#d8752e',1]])sign(X,s+.2,s+3.8,H*(i?.5:.66),H*(i?.64:.92),1.3,text(t,{fg:c,v:true,f:'sans-serif',sz:.8}),24);bx('plain',X,s,s+4,0,1.25,0,H,WH);
    const c=L/2;bx('plain',X,c-9,c+9,0,6,4.4,5.4,hx(0x8f4a3c));for(const a of[c-8.4,c+8.4])bx('plain',X,a-.5,a+.5,5,5.8,0,4.4,WH);sign(X,c-8,c+8,4.45,5.35,6.05,text('中國醫藥大學附設醫院',{fg:'#fff',f:SERIF,sz:.8}),50);quad('glass',X,c-6,c+6,.1,4.2,.12,GLS)});flat('plain',P,H+.3,3,[.42,.42,.4])}
 // ==== 立夫醫療大樓: white tower on a mauve base, the highest block
 {const P=take(480,-2243);tower(P,{n:17,h:4,nb:5,hb:4,base:MV,w:WH,style:'win',bay:2.9,ww:.9},81400)}
 // ==== campus: laboratories, 互助大樓, 基礎醫學, small houses
 block(take(478,-2199),{n:4,h:3.7,h0:4.2,w:WH,style:'win',shade:.6,ac:.2,door:[480,-2190],name:'實驗大樓'},81900);block(take(365,-2165),{n:10,h:3.85,h0:4.8,w:GB,style:'win',ac:.25,shade:.4,door:[368,-2150],name:'互助大樓'},82000);block(take(422,-2241),{n:7,h:3.5,h0:4,w:WH,style:'band',door:[412,-2226],name:'基礎醫學大樓'},82200);block(take(352,-2219),{n:5,h:3.7,w:WH,ac:.3},82300);
 Y.rest('cmu',WH,GB,done,82400);
 // sports court between the blocks, garden round the laboratories
 {const g=[[380,-2222],[372,-2196],[424,-2172],[434,-2200],[418,-2212],[402,-2215]];if(g.every(p=>inPoly(...p,S)))fillPoly(g,.055,'plain',C(0x4f9a68))}
 for(const g of[[[446,-2190],[500,-2176],[497,-2164],[438,-2168]],[[440,-2166],[488,-2150],[484,-2132],[436,-2152]]])if(g.every(p=>inPoly(...p,S)))fillPoly(g,.055,'grass');
 // ==== footbridge over 英才路, with a sloping side and strip windows
 {const p=[480.5,-2094.5],q=[493,-2065.5],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],F={o:p,u,n:[-u[1],u[0]],L:l};bx('plain',F,0,l,-1.9,1.9,5.3,6,GB);for(const b of[-1.9,1.7])bx('plain',F,0,l,b,b+.2,6,7.2,GB);bx('plain',F,0,l,-2.1,2.1,8.9,9.3,GB);for(let i=0;i<=8;i++)for(const b of[-1.9,1.6])bx('plain',F,l*i/8-.25,l*i/8+.25,b,b+.3,7.2,8.9,GB);for(const b of[-1.75,1.75])put('glass',AT(F,0,b,7.2),AT(F,l,b,7.2),AT(F,l,b,8.9),AT(F,0,b,8.9),[0,0,4,1],[.5,.58,.62],AT(F,l/2,-b*9,8));
  // stair and pier on the south side; the north end rests on the building
  const X=K.sub(F,l-1.4,0),pr=xz(F,l-1.2,0);if(!roadsAt(...pr,.4)){bx('plain',F,l-2,l-.4,-1.3,1.3,0,5.3,GD);ocol(wf(F),l-2,l-.4,-1.3,1.3,0,5)}}
 // ==== 第一醫療大樓 and its side house
 if(NSITE.cmf){const[dn,tk]=NTAKE('cmf');block(tk(531,-2301),{n:9,h:3.7,h0:4.6,w:WH,style:'band',led:.7,door:[524,-2288],name:'第一醫療大樓'},82600);block(tk(493,-2311),{n:8,h:3.7,h0:4.6,w:WH,style:'win',ac:.2},82700);Y.rest('cmf',WH,GB,dn,82750)}
 // panelled bridge under a white arch over 育德路
 {const p=[531.5,-2240],q=[529.5,-2285],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],F={o:p,u,n:[-u[1],u[0]],L:l},m=LO?6:12,ar=t=>12+Math.sin(Math.PI*t)*3.4;bx('plain',F,0,l,-2.4,2.4,7.6,12,WH);bx('metal',F,0,l,-1.9,1.9,6.9,7.6,[.25,.26,.27]);for(const s of[1,-1]){const X=s>0?K.sub(F,0,2.4):K.sub(F,l,-2.4,2);for(let i=0;i<7;i++)quad('glass',X,l*(i+.32)/7,l*(i+.68)/7,8.2,11.3,.05,[.36,.3,.26],[.02,0,.98,1]);if(!LO)for(let i=1;i<14;i++)bx('metal',X,l*i/14-.02,l*i/14+.02,0,.03,7.6,12,[.6,.6,.58])}
  for(const b of[-2.1,2.1]){for(let i=0;i<m;i++){const a=i/m,c=(i+1)/m;rod('metal',AT(F,l*a,b,ar(a)),AT(F,l*c,b,ar(c)),.18,WH,6);rod('metal',AT(F,l*a,b,ar(a)),AT(F,l*c,b,12),.09,WH,4);if(i<m-1)rod('metal',AT(F,l*c,b,12),AT(F,l*c,b,ar(c)),.09,WH,4)}}for(let i=1;i<m;i++)rod('metal',AT(F,l*i/m,-2.1,ar(i/m)),AT(F,l*i/m,2.1,ar(i/m)),.08,WH,4)}
 // ==== 眼耳鼻喉科醫學中心, 美德醫療大樓
 if(NSITE.cme){const[dn,tk]=NTAKE('cme');block(tk(365,-2266),{n:9,h:3.7,h0:4.6,w:WH,style:'band',led:.5,pier:.35,pc:WH,door:[352,-2272],name:'眼耳鼻喉科醫學中心'},82800);block(tk(387,-2232),{n:6,h:3.7,w:GB},82900);Y.rest('cme',WH,GB,dn,82950)}
 if(NSITE.cmg){const[dn,tk]=NTAKE('cmg');block(tk(659,-2306),{n:9,h:3.7,h0:4.6,w:WH,style:'band',led:.5,door:[646,-2310],name:'美德醫療大樓'},83000)}
 // ==== 急重症中心: grey bands, a white tower with the name, and in the east a frame round a great opening above the roof garden
 if(NSITE.cma){const[dn,tk]=NTAKE('cma');tk(619,-1802);const T=NSITE.cma,F={o:[545,-1787],u:[1,0],n:[0,1],L:143},C0=[616,-1802],h=4.4,H=52.8,W=hx(0xd9d7d0),SH=hx(0xa9a7a1),x=a=>a-545,z=b=>b+1787;
  const base=[[545,-1787],[688,-1787],[688,-1816],[620,-1817],[600,-1824],[580,-1813],[545,-1810]];solidBlock(base,18);treeBlock(base);under(base);
  // three lower storeys over the whole length, then the ward block west of x 640
  Y.stack(base,0,3,4.6,{w:SH,style:'band',bay:3.6,top:.6},83100);
  const wb=[[545,-1788],[640,-1788],[640,-1815.6],[620,-1816.4],[600,-1823],[580,-1812.4],[545,-1809.4]];solidBlock(wb,H);Y.stack(wb,13.8,9,4.33,{w:W,t:SH,style:'band',bay:3.8,top:1.4},83200);
  for(const X of edges(wb))if(X.L>20)for(let f=1;f<9;f++)bx('plain',X,0,X.L,0,.9,13.8+f*4.33-.3,13.8+f*4.33+.75,W);
  // frame: end block, beam, lattice roof
  const box=(a0,a1,b0,b1,y0,y1,c,m='plain')=>bx(m,{o:[0,0],u:[1,0],n:[0,1]},a0,a1,b0,b1,y0,y1,c);box(680,688,-1816,-1787,13.8,H,W);solidBlock([[680,-1816],[688,-1816],[688,-1787],[680,-1787]],H);box(640,688,-1789.5,-1786.6,H-6.5,H+1.4,W);box(640,688,-1816.4,-1813.5,H-6.5,H+1.4,W);box(640,680,-1815,-1788,13.8,14.4,[.35,.42,.26]);
  for(const X of[{o:[679.94,-1788],u:[0,-1],n:[-1,0],L:27},{o:[640.06,-1815],u:[0,1],n:[1,0],L:27},{o:[688.05,-1816],u:[0,1],n:[1,0],L:29}]){const m=Math.round(X.L/3.4);for(let f=0;f<9;f++)for(let i=0;i<m;i++){const y=14.6+f*3.6;quad('glass',X,X.L*i/m+.12,X.L*(i+1)/m-.12,y+.5,y+3.2,.05,GLS,[.02,0,.98,1])}}
  const RD=hx(0x9a5f4c),g=LO?6:3;for(let a=642;a<680;a+=g)box(a,a+.35,-1813.6,-1789.4,H-1.2,H-.5,RD);for(let b=-1812;b<-1789;b+=g)box(640,680,b,b+.35,H-1.9,H-1.2,RD);for(const[a,b]of[[650,-1795],[660,-1808],[670,-1796],[655,-1804],[672,-1808]])LEAFY.push(['bush',a,14.4,b,1.6,1.5,1.6,a|0,0x4f7a3a]);
  // tower of the name on 五權路
  box(572,580,-1788,-1783.6,0,64,W);box(573,579,-1806,-1788,H,64,SH);solidBlock([[572,-1788],[580,-1788],[580,-1783.6],[572,-1783.6]],60);{const X={o:[572,-1783.5],u:[1,0],n:[0,1],L:8};sign(X,2.4,5.6,24,58,.1,text('中國醫藥大學附設醫院',{fg:'#3b3f4a',v:true,f:SERIF,sz:.86}),20);const Q={o:[579,-1806.05],u:[-1,0],n:[0,-1],L:6};sign(Q,.6,5.4,56,63,.05,text('急診',{fg:'#c8342c',v:true,sz:.8}),20)}
  // helipad on a flared ring
  const O={o:[608,-1805],u:[1,0],n:[0,1]},q=LO?16:32;lathe('metal',O,0,0,[[9,H+1],[9,H+4],[15.4,H+5.6],[15.4,H+6.2],[0,H+6.25]],q,[.36,.38,.38]);fillPoly(G.disc(608,-1805,14.6,q),H+6.3,'plain',C(0x3f8f70));fillPoly(G.disc(608,-1805,8.4,q),H+6.36,'plain',C(0xf0f0ea));fillPoly(G.disc(608,-1805,7.6,q),H+6.42,'plain',C(0x3f8f70));for(const[a0,a1,b0,b1]of[[-2.6,-1.6,-3.4,3.4],[1.6,2.6,-3.4,3.4],[-1.6,1.6,-.5,.5]])box(608+a0,608+a1,-1805+b0,-1805+b1,H+6.42,H+6.5,[.95,.95,.92]);
  // entrance on 五權路
  {const X={o:[590,-1787],u:[1,0],n:[0,1],L:40};bx('plain',X,0,34,0,7,4.9,5.7,W);for(const a of[1,11,22,33])bx('plain',X,a-.4,a+.4,6,6.8,0,4.9,W);quad('glass',X,5,29,.1,4.4,.15,GLS);sign(X,6,28,4.95,5.65,7.05,text('中國醫藥大學附設醫院　急重症中心大樓',{fg:'#3b3f4a',f:SERIF,sz:.85}),44)}}
 // ==== 癌症中心大樓: grey bands with long shadows
 if(NSITE.cmb){const[dn,tk]=NTAKE('cmb'),P=tk(568,-1875),h=4.6;Y.stack(P,0,9,h,{w:GB,style:'band',bay:3.8,top:2.6},83600);solidBlock(P,9*h);treeBlock(P);under(P);for(const X of edges(P))for(let f=0;f<9;f++)bx('plain',X,-.9,X.L+.9,0,.9,f*h+3.9,f*h+5.4,GB);N.crown(P,9*h+2.2,GB,83700);const X=edges(P).filter(X=>X.n[0]<-.8)[0];if(X)sign(X,X.L/2-7,X.L/2+7,h*8+3.95,h*8+5.3,.95,text('癌症中心大樓',{fg:'#3b3f4a',f:SERIF,sz:.8}),44)}
 // ==== planting along the streets and in the garden
 {const no=NSITE.b.filter(b=>/^cm/.test(b.k)).map(b=>b.p),add=N.fence(S,[],no,9,['camphor','banyan']);let k=1700;for(const[x,z]of[[450,-2182],[462,-2180],[474,-2176],[488,-2172],[446,-2160],[456,-2156],[468,-2150],[478,-2142]])add(x,z,k++,.8+.3*zh(k,3,831))}
 HZP.push(['中國醫藥大學','紅色花崗石基座上的十九層教學大樓，隔著英才路有天橋。學士路上是附設醫院，一整排斜斜的白色扶壁，育德路上還有白色拱形桁架的天橋。大樓背面是推估的。',[505,14,-2098],[34,20,46],110]);
 HZP.push(['中醫大附醫急重症中心','五權路上的急重症大樓，東側是一個空心的大方框，框底是空中花園，屋頂有圓形停機坪。',[640,26,-1787],[-24,22,82],130]);
 K.done(.25)}
