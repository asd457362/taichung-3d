// ---------- parts shared by the buildings of 北區: ridge roofs, solar panels, storeys stacked on a podium, rows of arches ----------
const YKIT=(K,N)=>{const{AT,put,bx,hx}=K,{quad,win,edges}=N,LO=QN==='low',GL=[.72,.82,.84],AL=[.5,.52,.53],
 long=P=>edges(P).sort((a,b)=>b.L-a.L)[0],
 near=(E,x,z,l=6)=>E.reduce((r,X)=>{const p=N.xz(X,X.L/2,0),d=Math.hypot(p[0]-x,p[1]-z);return X.L>l&&d<r[0]?[d,X]:r},[1e9,null])[1],
 // box round P in the frame of its longest edge: [frame, a0, a1, b0, b1]
 box=(P,o=0)=>{const F=long(P),A=P.map(p=>[(p[0]-F.o[0])*F.u[0]+(p[1]-F.o[1])*F.u[1],(p[0]-F.o[0])*F.n[0]+(p[1]-F.o[1])*F.n[1]]),a=A.map(q=>q[0]),b=A.map(q=>q[1]);return[F,Math.min(...a)-o,Math.max(...a)+o,Math.min(...b)-o,Math.max(...b)+o]},
 // ridge roof over a bar, hipped by `hip`
 ridge=(P,y,r,c,o=.8,hip=3,m='rib')=>{const[F,a0,a1,b0,b1]=box(P,o),q=(b0+b1)/2,G=(a,b,e)=>AT(F,a,b,e),c0=G((a0+a1)/2,q,y-9);
  for(const b of[b0,b1])put(m,G(a0,b,y),G(a1,b,y),G(a1-hip,q,y+r),G(a0+hip,q,y+r),[0,0,(a1-a0)/4,(b1-b0)/8],c,c0);for(const[a,s]of[[a0,1],[a1,-1]])put(hip?m:'plain',G(a,b0,y),G(a,b1,y),G(a+s*hip,q,y+r),G(a+s*hip,q,y+r),[0,0,(b1-b0)/4,1],c,c0);bx('plain',F,a0,a1,b0,b1,y-.22,y-.02,c.map(v=>v*.8))},
 // solar panels lying on a roof slope or a flat roof
 solar=(F,a0,a1,b0,b1,y,t=.5)=>{const lo=AT(F,(a0+a1)/2,(b0+b1)/2,-30);put('plain',AT(F,a0,b1,y),AT(F,a1,b1,y),AT(F,a1,b0,y+t),AT(F,a0,b0,y+t),MKUV,[.05,.075,.15],lo);if(!LO)for(let a=a0+2;a<a1;a+=2)put('plain',AT(F,a,b1,y+.02),AT(F,a+.05,b1,y+.02),AT(F,a+.05,b0,y+t+.02),AT(F,a,b0,y+t+.02),MKUV,[.5,.55,.62],lo)},
 // rows of panels over the whole roof of a bar, m strips
 solarRoof=(P,y,m=2,e=1.5)=>{const[F,a0,a1,b0,b1]=box(P,-e),w=(b1-b0)/m;for(let i=0;i<m;i++)solar(F,a0,a1,b0+w*i+.4,b0+w*(i+1)-.5,y+.35,.45)},
 // storeys of a tower from height y0 up; style 'win' | 'band' | 'bay' (glazed bays between piers)
 stack=(P,y0,n,h,o,k)=>{const{w,t=w.map(v=>v*.8),m='plain',style='win',bay=3.6,ww=1.3,ac=0,g=GL,top=1.2,roof=[.42,.42,.4],skip}=o,H=y0+n*h;edges(P).forEach((X,j)=>{const L=X.L;quad(m,X,0,L,y0,H+top,0,w);bx('plain',X,-.05,L+.05,-.3,.12,H+top-.2,H+top,t);if(L<2||skip&&skip(X))return;const M=Math.max(1,Math.round((L-.4)/bay)),v=(L-.4)/M;
   for(let f=0;f<n;f++){const y=y0+f*h;for(let i=0;i<M;i++){const a=.2+v*i,c=a+v/2;if(style==='win'){const r=Math.min(ww,v/2-.3);if(r<.3)continue;win(X,c-r,c+r,y+.95,y+h-.65,k+i+f*13+j*7,0,AL);if(ac&&zh(k+i*3+f,j,463)<ac)bx('plain',X,c-.4,c+.4,.1,.4,y+.3,y+.85,[.6,.6,.58])}
     else{const q=zh(k+i,f+j,462)*4|0,s=style==='bay'?.45:.06;quad('glass',X,a+s,a+v-s,y+(style==='bay'?.5:.9),y+h-.35,.04,g,[(q+.02)/4,0,(q+.98)/4,1]);if(!LO)bx('metal',X,c-.03,c+.03,.02,.08,y+.9,y+h-.35,AL)}}if(style!=='win'||!LO)bx('plain',X,0,L,0,.1,y-.12,y+.12,t)}
   if(style==='bay')for(let i=0;i<=M;i++){const a=Math.min(L-.3,Math.max(.3,.2+v*i));bx(m,X,a-.28,a+.28,0,.35,y0,H,w)}});K.flat('plain',P,H+.1,3,roof)},
 // wall strip with m arched openings between y0 and y1, `d` deep
 arches=(X,a0,a1,m,y0,y1,col,o={})=>{const{d=.5,mat='plain',b=.12,pier=.42}=o,w=(a1-a0)/m,r=w/2-pier,y=y1-.45-r,g=LO?6:12;for(let i=0;i<m;i++){const c=a0+w*(i+.5),A=[];for(let q=0;q<=g;q++){const t=Math.PI*q/g;A.push([c+Math.cos(t)*r,y+Math.sin(t)*r])}K.poly(mat,X,[...A,[c-r,y1],[c+r,y1]],b,col);for(let q=0;q<g;q++)put('plain',AT(X,A[q][0],b,A[q][1]),AT(X,A[q+1][0],b,A[q+1][1]),AT(X,A[q+1][0],b-d,A[q+1][1]),AT(X,A[q][0],b-d,A[q][1]),MKUV,col,AT(X,c+(A[q][0]-c)*3,0,y+(A[q][1]-y)*3))}
  for(let i=0;i<=m;i++){const a=a0+w*i,l=Math.max(a0,a-pier),q=Math.min(a1,a+pier);bx(mat,X,l,q,b-d,b,y0,y1,col);if(y0<1)ocol(K.wf(X),l,q,b-d,b,0,3)}},
 // small buildings of a site without a name
 rest=(k,w,t,done,seed)=>{for(const b of NSITE.b)if(b.k===k&&!done.has(b)){const a=Math.abs(pArea(b.p));done.add(b);if(a<12)continue;N.block(b.p,{n:1,h0:a>150?4:3.1,w,t,top:.4,bay:3.4},seed++)}};
 return{long,near,box,ridge,solar,solarRoof,stack,arches,rest}};
// building of site k at a point, taken off the list of what is left
const NTAKE=k=>{const done=new Set();return[done,(x,z)=>{const b=NSITE.b.find(b=>b.k===k&&!done.has(b)&&inPoly(x,z,b.p));if(b)done.add(b);else console.warn('north: no outline',k,x,z);return b&&b.p}]};
