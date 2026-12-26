// ---------- 忠明地下道: 忠明南路 runs under the campus of 國立中興大學 between 興大路 and 國光路 ----------
// Known: the covered stretch, the four carriageways and the turning lanes for scooters over both mouths (OpenStreetMap); courts and parking lie on top (中興大學 news).
// Estimated: depth, slope of the ramps, widths, walls, lights and signs. I found no photo I could open.
if(WUND){const K=landmarkKit(),{AT,bx,sign,text}=K,{LO,quad,lid,rect}=SCHK(K),F=WUND.F,[s0,s1,s2,s3]=WUND.s,[e0,e1]=WUND.edge,Y=WUND.y,CC=[.5,.49,.46],CD=[.36,.355,.34],WT=[.62,.63,.6],H=4.55,TOP=-.02;
 // carriageways: asphalt in short lengths on the ramps, long ones inside
 const cuts=[];for(let i=0;i<=16;i++)cuts.push(s0+(s1-s0)*i/16);for(let i=1;i<=6;i++)cuts.push(s1+(s2-s1)*i/6);for(let i=1;i<=16;i++)cuts.push(s2+(s3-s2)*i/16);
 const P=(s,o,y)=>AT(F,s,o,y),strip=(a,b,o0,o1,up,g,c)=>{const[t,v]=TILE[g];globalQuad(g,[P(a,o0,Y(a)+up),P(b,o0,Y(b)+up),P(b,o1,Y(b)+up),P(a,o1,Y(a)+up)],[a/t,o0/v,b/t,o1/v],c)},
  globalQuad=(g,p,uv,c)=>quadOut(g,p,[(p[0][0]+p[2][0])/2,-30,(p[0][2]+p[2][2])/2],uv,c);
 for(let i=1;i<cuts.length;i++)strip(cuts[i-1],cuts[i],e0,e1,0,'asph',WHITE);
 // markings: edge lines, dashes between the two lanes, lane arrows left out
 const W=[.78,.78,.75],mark=(a,b,o,w)=>{const p=[P(a,o-w,Y(a)+.014),P(b,o-w,Y(b)+.014),P(b,o+w,Y(b)+.014),P(a,o+w,Y(a)+.014)];K.put('plain',...p,MKUV,W,[p[0][0],-30,p[0][2]])};
 for(const[c,w]of WUND.lanes){for(let i=1;i<cuts.length;i++)for(const o of[c-w/2+.22,c+w/2-.22])mark(cuts[i-1],cuts[i],o,.06);if(w>6)for(let s=s0+3;s<s3-4;s+=10)mark(s,s+4,c,.06)}
 // walls: two sides and three between the carriageways; under the campus up to the slab, on the ramps the outer ones up to a parapet
 const L=WUND.lanes,walls=[[e0-.45,L[0][0]-L[0][1]/2,1],...[0,1,2].map(i=>[L[i][0]+L[i][1]/2,L[i+1][0]-L[i+1][1]/2,0]),[L[3][0]+L[3][1]/2,e1+.45,1]],wf=K.wf(F);
 const wall=(a,b,o0,o1,top0,top1,c,out)=>{const ya=Y(a)-.05,yb=Y(b)-.05;for(const[o,s]of[[o0,-1],[o1,1]]){const lo=out===s?[-.1,-.1]:[ya,yb];K.put('ashlar',P(a,o,lo[0]),P(b,o,lo[1]),P(b,o,top1),P(a,o,top0),[a/2,lo[0]/2,b/2,top0/2],c,P((a+b)/2,(o0+o1)/2,0))}K.put('plain',P(a,o0,top0),P(b,o0,top1),P(b,o1,top1),P(a,o1,top0),MKUV,CC,P((a+b)/2,(o0+o1)/2,-20))};
 for(const[o0,o1,out]of walls){const sd=out?(o0<0?-1:1):0;for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],m=(a+b)/2,in_=m>s1&&m<s2;if(in_){const t=Y(a)+H+.1;wall(a,b,o0,o1,t,t,WT,0);continue}
   if(out)wall(a,b,o0,o1,.95,.95,CC,sd);else wall(a,b,o0,o1,Y(a)+.85,Y(b)+.85,CC,0);
   ocol(wf,a,b,o0,o1,Math.min(Y(a),Y(b))-.3,out?.95:Math.max(Y(a),Y(b))+.85)}
  ocol(wf,s1,s2,o0,o1,Y(0)-.3,-1)}
 // coloured band along the walls inside, lit strips on the ceiling
 const yb=Y(0);lid('plain',F,s1,s2,e0,e1,yb+H,CD,0);
 for(const[o0,o1,out]of walls){if(o0>e0-.4)K.put('plain',P(s1,o0-.01,yb+1.1),P(s2,o0-.01,yb+1.1),P(s2,o0-.01,yb+1.5),P(s1,o0-.01,yb+1.5),MKUV,[.08,.25,.36],P(0,o0+3,yb+1));if(o1<e1+.4)K.put('plain',P(s1,o1+.01,yb+1.1),P(s2,o1+.01,yb+1.1),P(s2,o1+.01,yb+1.5),P(s1,o1+.01,yb+1.5),MKUV,[.08,.25,.36],P(0,o1-3,yb+1))}
 for(const[c,w]of L)for(let s=s1+2;s<s2-2;s+=LO?12:6)quadOut('lit',[P(s,c-w*.3-.1,yb+H-.03),P(s+2.6,c-w*.3-.1,yb+H-.03),P(s+2.6,c-w*.3+.12,yb+H-.03),P(s,c-w*.3+.12,yb+H-.03)],P(s,c,yb+20),[0,0,1,1],WHITE);
 // the two mouths: beam with the name and the clearance, parapet above
 for(const[s,d]of[[s1,-1],[s2,1]]){const G={o:[P(s,0,0)[0],P(s,0,0)[2]],u:d<0?F.n:[-F.n[0],-F.n[1]],n:[F.u[0]*d,F.u[1]*d]},a0=d<0?e0-.45:-e1-.45,a1=d<0?e1+.45:-e0+.45;
  bx('ashlar',G,a0,a1,-.5,.06,yb+H,1.05,CC);bx('plain',G,a0-.05,a1+.05,-.56,.12,1.05,1.15,WT);ocol(K.wf(G),a0,a1,-.5,.06,-1,1.1);
  const c=(a0+a1)/2;sign(G,c-4.2,c+4.2,-.1,.86,.08,text('忠明地下道',{fg:'#f4f4ee',bg:'#1f6b3a',sz:.72}),56);for(const[l,w]of L){const m=d<0?l:-l;sign(G,m-.5,m+.5,-.86,-.2,.09,(k,w,h)=>{k.fillStyle='#f3c623';k.fillRect(0,0,w,h);k.fillStyle='#111';k.font=`bold ${h*.52}px sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText('4.2M',w/2,h*.54,w*.9)},70)}
  bx('plain',G,a0,a1,.07,.075,yb+H,yb+H+.22,[.75,.6,.08])}
 // noses at the top of the ramps: striped ends of the dividing walls
 for(const[o0,o1,out]of walls)for(const[s,d]of[[s0,-1],[s3,1]])bx('plain',F,s-(d<0?.3:0),s+(d>0?.3:0),o0-.04,o1+.04,0,out?1:.95,[.72,.56,.05]);
 K.done(.3);{const q=AT(F,s1,3,-2);HZP.push(['忠明地下道','忠明南路在這裡鑽進中興大學校園底下，四股車道走地下，上面是籃球場、溜冰場和學生停車場。',[q[0],-1,q[2]],[-44,13,-20],60])}}
