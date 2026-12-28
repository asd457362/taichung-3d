// ---------- parts shared by the parks and schools of 北屯區: footpaths, planting, play equipment, round benches ----------
const BKIT=(K,N,G)=>{const{AT,put,bx,rod,lathe,hx,wf}=K,{rect}=N,LO=QN==='low',
 at=(x,z,r=0)=>({o:[x,z],u:[Math.cos(r),Math.sin(r)],n:[-Math.sin(r),Math.cos(r)]}),
 // footpath along L, w wide; `no` keeps it out of what is built
 walk=(L,w,c=0xffffff,m='pave',y=.08,no)=>{const col=C(c);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],q=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let j=0;j<q;j++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(no&&no(p((j+.5)/q)))continue;G.stripe(p(j/q),p((j+1)/q),w,y+.004*(i%2),col,m)}if(i<L.length-1&&!(no&&no(b)))fillPoly(G.disc(...b,w/2,LO?8:14),y-.002,m,col)}},
 off=(x,z,L,d)=>L.every(l=>lineDist(x,z,l)>d),
 // tree inside S, off the paths, the streets and the buildings
 tree=(S,x,z,s,k,{paths=[],d=2.2,gap=5,no}={})=>{if(!inPoly(x,z,S)||!off(x,z,paths,d)||roadsAt(x,z,1.5)||inPlan(x,z)||no&&no(x,z)||TREES.some(t=>Math.hypot(t[0]-x,t[1]-z)<gap))return false;TREES.push([x,z,s,k]);return true},
 // grove: a grid with some scatter over S
 grove=(S,step,seed,kinds,size,o={})=>{const X=S.map(p=>p[0]),Z=S.map(p=>p[1]);let k=0;for(let x=Math.min(...X);x<Math.max(...X);x+=step)for(let z=Math.min(...Z);z<Math.max(...Z);z+=step){k++;if(zh(k,1,seed)<(o.thin||0))continue;tree(S,x+(zh(k,2,seed)-.5)*step*.7,z+(zh(k,3,seed)-.5)*step*.7,size[0]+(size[1]-size[0])*zh(k,4,seed),kinds[k%kinds.length],o)}},
 // lamps and benches beside a path
 along=(S,L,w,step,no)=>{let r=step*.6,k=0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(;r<l;r+=step){const s=k++%2?1:-1,x=a[0]+u[0]*r-u[1]*(w/2+.7)*s,z=a[1]+u[1]*r+u[0]*(w/2+.7)*s;if(!inPoly(x,z,S)||inPlan(x,z)||roadsAt(x,z,.8)||no&&no([x,z]))continue;k%3?parkLamp(K,x,z):parkBench(K,x,z,Math.atan2(u[1],u[0])+(s>0?0:3.1416))}r-=l}},
 // swing frame of bent blue tubes, n seats
 swings=(F,a0,a1,n,c=hx(0x2456a8),st=hx(0xc23a34),h=2.6)=>{const m=Math.max(1,Math.round(n/2));for(let i=0;i<=m;i++){const a=a0+(a1-a0)*i/m,g=LO?4:8;let p=null;for(let j=0;j<=g;j++){const t=-1+2*j/g,q=AT(F,a,t*1.15,h*(1-Math.pow(Math.abs(t),4)));if(p)rod('metal',p,q,.075,c,LO?5:8);p=q}ocol(wf(F),a-.1,a+.1,-1.2,-.9,0,2);ocol(wf(F),a-.1,a+.1,.9,1.2,0,2)}rod('metal',AT(F,a0,0,h),AT(F,a1,0,h),.075,c,LO?5:8);
  for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;for(const s of[-.24,.24])rod('metal',AT(F,a+s,0,h-.05),AT(F,a+s,0,.55),.012,[.35,.35,.36],3);bx('plain',F,a-.26,a+.26,-.12,.12,.48,.55,st);ocol(wf(F),a-.26,a+.26,-.12,.12,.4,.7)}},
 // play tower: deck on four posts under a pointed roof, a slide and a ladder
 tower=(F,o={})=>{const{h=1.4,w=1.1,roof=hx(0x2f78b8),post=hx(0xc9a03a),deck=hx(0x3f8f8a),chute=hx(0xd9543f),len=3}=o;for(const a of[-w,w])for(const b of[-w,w])rod('metal',AT(F,a,b,0),AT(F,a,b,h+2),.07,post,LO?5:7);bx('plain',F,-w,w,-w,w,h-.1,h,deck);for(const s of[-1,1])bx('plain',F,s*w-.03,s*w+.03,-w,w,h+.1,h+.85,deck);lathe('plain',F,0,0,[[w*1.75,h+1.95],[w*.9,h+2.5],[0,h+3.2]],4,roof);
  const G2=[[w,h],[w+len*.3,h*.75],[w+len*.75,.35],[w+len,.28]];for(let i=1;i<G2.length;i++){const[p,q]=[G2[i-1],G2[i]];for(const[y,e,k]of[[0,-20,1],[-.05,20,.8]])put('plain',AT(F,-.42,p[0],p[1]+y),AT(F,.42,p[0],p[1]+y),AT(F,.42,q[0],q[1]+y),AT(F,-.42,q[0],q[1]+y),MKUV,chute.map(v=>v*k),AT(F,0,w+1,e));for(const s of[-.45,.45])rod('plain',AT(F,s,p[0],p[1]+.16),AT(F,s,q[0],q[1]+.16),.05,chute,5)}
  for(let i=0;i<4;i++)bx('metal',F,-.45,.45,-w-.75+i*.22,-w-.6+i*.22,h*(i+.6)/4,h*(i+.6)/4+.05,post);ocol(wf(F),-w,w,-w-.7,w,0,h+2);ocol(wf(F),-.5,.5,w,w+len,0,1.2)},
 // seat on a round or oval base, table with stools
 table=(F,a,b,c=[.62,.6,.56])=>{lathe('ashlar',F,a,b,[[.18,0],[.14,.66],[.62,.68],[.62,.76],[0,.77]],LO?8:14,c);for(let i=0;i<4;i++){const t=i*1.571+.5;lathe('ashlar',F,a+Math.cos(t)*1.05,b+Math.sin(t)*1.05,[[.2,0],[.24,.2],[.2,.42],[0,.43]],LO?6:10,c)}ocol(wf(F),a-1.2,a+1.2,b-1.2,b+1.2,0,.9)};
 return{at,walk,off,tree,grove,along,swings,tower,table}};
