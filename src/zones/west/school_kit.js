// ---------- parts shared by the school buildings of 南區: outlines, windows, corridor fronts, plain fronts, trees along a fence ----------
const SCHK=K=>{const{AT,bx,put,rod,lathe,face,sub,hx}=K,LO=QN==='low',AL=[.5,.52,.53],DK=[.05,.053,.056],
 quad=(m,F,a0,a1,y0,y1,b,c,uv)=>put(m,AT(F,a0,b,y0),AT(F,a1,b,y0),AT(F,a1,b,y1),AT(F,a0,b,y1),uv||[a0/2,y0/2,a1/2,y1/2],c,AT(F,(a0+a1)/2,b-9,y0)),
 lid=(m,F,a0,a1,b0,b1,y,c,up)=>put(m,AT(F,a0,b0,y),AT(F,a1,b0,y),AT(F,a1,b1,y),AT(F,a0,b1,y),[a0/2,b0/2,a1/2,b1/2],c,AT(F,(a0+a1)/2,(b0+b1)/2,y+(up?-9:9))),
 xz=(F,a,b)=>{const p=AT(F,a,b,0);return[p[0],p[2]]},rect=(F,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>xz(F,...q)),
 edges=P=>P.map((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.25)return null;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=[(q[1]-p[1])/l,(p[0]-q[0])/l],s=inPoly(m[0]+n[0]*.12,m[1]+n[1]*.12,P)?1:-1;return face(p,q,[m[0]+n[0]*s,m[1]+n[1]*s])}).filter(Boolean),
 under=q=>fillPoly(q,.115,'plain',C(0x8a8a86)),
 win=(F,a0,a1,y0,y1,k,b=0,fc=AL)=>{const c=zh(k,7,341)*3|0;quad('metal',F,a0-.05,a1+.05,y0-.05,y1+.05,b+.02,fc,MKUV);quad('glass',F,a0,a1,y0,y1,b+.035,[1,1,1],[c/4,0,(c+1)/4,1]);if(!LO){const n=Math.max(1,Math.round((a1-a0)/1.1));for(let i=1;i<n;i++){const m=a0+(a1-a0)*i/n;quad('metal',F,m-.03,m+.03,y0,y1,b+.05,fc,MKUV)}}},
 bars=(F,a0,a1,b,y,h=1.05,c=DK)=>{if(a1-a0<.2)return;bx('metal',F,a0,a1,b-.03,b+.03,y+h-.06,y+h,c);bx('metal',F,a0,a1,b-.02,b+.02,y+.1,y+.15,c);const n=Math.round((a1-a0)/(LO?.9:.3));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;quad('metal',F,a-.018,a+.018,y+.12,y+h-.05,b+.005,c,MKUV);quad('metal',F,a+.018,a-.018,y+.12,y+h-.05,b-.005,c,MKUV)}},
 // rooms behind an open corridor: o = {n storeys, h storey height, d depth, wall, room, slab, rail 'bar'|'band'|'solid', col half width or 0, round, from first storey, k seed, bay}
 gallery=(F,o)=>{const{n,h,d=2.1,wall,room=wall,slab=[.4,.4,.38],rail='band',col=.22,round=false,from=0,k=0,bay=4.4,fc=DK,a0=0,a1=F.L,doors=[0x5f7f8f,0x7a6a55,0x6f7f6a]}=o,N=Math.max(1,Math.round((a1-a0)/bay)),w=(a1-a0)/N;
  for(let f=from;f<n;f++){const y=f*h,e=y+h;quad('plain',F,a0,a1,y,e,-d,room);lid('plain',F,a0,a1,-d,0,e-.28,wall.map(v=>v*.9),0);lid('plain',F,a0,a1,-d,0,y+.13,slab,1);bx('plain',F,a0,a1,-.16,.06,e-.45,e+.13,wall);
   if(f&&rail==='bar')bars(F,a0,a1,-.04,y+.13);else if(f)bx('plain',F,a0,a1,-.14,.05,y+.12,y+1.05,wall);
   if(rail==='band'&&!LO&&f){const m=Math.round((a1-a0)/2.6);for(let i=0;i<m;i++){const c=a0+(a1-a0)*(i+.5)/m;quad('plain',F,c-.5,c+.5,y+.78,y+.95,.07,DK,MKUV)}}
   for(let i=0;i<N;i++){const a=a0+w*i,q=k+i*5+f*17;win(F,a+.4,a+w*.64,y+1.05,y+h-.75,q,-d,fc);quad('plain',F,a+w*.7,a+w*.9,y+.13,y+2.35,-d+.03,hx(doors[q%3]))}}
  if(col)for(let i=0;i<=N;i++){const a=Math.min(a1-col,Math.max(a0+col,a0+w*i));if(round)lathe('plain',F,a,-.3,[[col,from*h],[col,n*h-.3]],LO?6:10,wall);else bx('plain',F,a-col,a+col,-.34,.03,from*h,n*h,wall);if(!from)ocol(K.wf(F),a-col,a+col,-.4,.05,0,3)}},
 // plain wall with rows of windows
 plain=(F,o)=>{const{n,h,wall,trim=wall.map(v=>v*.85),k=0,bay=3.8,top=1,from=0,fins=0,ww=1.35,fc=AL,b=0}=o,L=F.L,H=n*h;quad('plain',F,0,L,0,H+top,b,wall);bx('plain',F,-.05,L+.05,-.25,b+.12,H+top-.12,H+top+.03,trim);if(L<2.6)return;if(!LO)for(let f=1;f<n;f++)bx('plain',F,0,L,b,b+.05,f*h-.2,f*h,trim);
  const N=Math.max(1,Math.round((L-.8)/bay)),w=(L-.8)/N;for(let i=0;i<N;i++)for(let f=from;f<n;f++){const c=.4+w*(i+.5),r=Math.min(ww,w/2-.4);if(r>.3)win(F,c-r,c+r,f*h+1.05,f*h+h-.8,k+i+f*13,b,fc)}
  if(fins)for(let i=0,m=Math.round(L/fins);i<=m;i++){const a=Math.min(L-.08,Math.max(.08,L*i/m));bx('plain',F,a-.07,a+.07,b,b+.45,h*.98,H,wall)}},
 roof=(Q,y,c=[.4,.4,.38])=>K.flat('plain',Q,y,3,c),
 // trees along the fence of a campus and at given points, off courts, tracks, roads and houses
 fence=(S,T,no,step=7.5,kinds=['banyan','luan','camphor','banyan'])=>{const mine=[],X=S.map(p=>p[0]),Z=S.map(p=>p[1]),bb=[Math.min(...X)-5,Math.max(...X)+5,Math.min(...Z)-5,Math.max(...Z)+5];
  // trees that stand here already: only those near this outline are kept for the check
  let near=[],seen=0;const old=(x,z)=>{if(TREES.length<seen){near=[];seen=0}for(;seen<TREES.length;seen++){const q=TREES[seen];if(q[0]>bb[0]&&q[0]<bb[1]&&q[1]>bb[2]&&q[1]<bb[3])near.push(q)}return near.some(q=>Math.abs(q[0]-x)<4.5&&Math.hypot(q[0]-x,q[1]-z)<4.5)};
  const bad=(x,z)=>{for(const t of T){const a=(x-t.c[0])*t.u[0]+(z-t.c[1])*t.u[1],b=-(x-t.c[0])*t.u[1]+(z-t.c[1])*t.u[0];if(Math.hypot(Math.max(0,Math.abs(a)-t.s),b)<t.r+2.2||t.ch.some(([a0,a1,b0,b1])=>a>a0-1.6&&a<a1+1.6&&b>b0-1.6&&b<b1+1.6))return true}return WMAP.courts.some(c=>inPoly(x,z,c.p)||lineDist(x,z,[...c.p,c.p[0]])<2)||no.some(q=>inPoly(x,z,q)||lineDist(x,z,[...q,q[0]])<1.5)},
  add=(x,z,k,s=.62+.4*zh(k,3,344))=>{const r=s*5.2;if(!inPoly(x,z,S)||bad(x,z)||roadsAt(x,z,1)||mine.some(q=>Math.hypot(q[0]-x,q[1]-z)<5)||old(x,z)||[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]].some(o=>inPlan(x+o[0],z+o[1])))return;mine.push([x,z]);TREES.push([x,z,s,kinds[k%kinds.length]])};
  let k=0;for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];for(let s=4;s<l;s+=step)for(const d of[3.2,-3.2])add(a[0]+(b[0]-a[0])*s/l+n[0]*d,a[1]+(b[1]-a[1])*s/l+n[1]*d,k++)}return add};
 return{LO,AL,DK,quad,lid,xz,rect,edges,under,win,bars,gallery,plain,roof,fence}};
