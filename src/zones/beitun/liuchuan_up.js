// ---------- open channels in 北屯區: 柳川 between 柳陽東街 and 柳陽西街, 梅川 between 梅川東路 and 梅川西路, 麻園頭溪 north of 文心路 ----------
// Known: line (OpenStreetMap), width (aerial view of 2024), sloping stone banks, pale bed, teal railing with orange-brown posts, brown railing and stone posts at the bridges (street view of July and December 2025); the same railing along 梅川 (June 2024), grey railing on concrete posts along 榮德路 (October 2025), cobbled walls along 麻園頭溪 (October 2025).
// Estimated: depth, width of the water, spots of the trees along the edge. The ground is cut round it (core/materials.js).
if(NMAP&&NMAP.lch&&NMAP.lch.length){const K=landmarkKit(),N=NCHK(K),{put,bx,rod,lathe,AT,flat,wf,hx}=K,LO=QN==='low',D=3,TL=hx(0x3f9a8a),OR=hx(0xb8662f),BR=hx(0x4a3428),ST=[.3,.29,.25],CO=[.36,.35,.31];
 const LCS=[TL,OR,BR];for(const P of NMAP.lch){if(!AREA.near(P))continue;const gr=P[0][1]<-5490&&P[0][0]>1000/* 榮德路: grey railing on concrete posts */,[TL,OR,BR]=gr?[hx(0x9fb0b8),hx(0xa8a8a0),hx(0x8f999c)]:LCS;for(const T of[TREES,LAMPS])for(let i=T.length;i--;)if(inPoly(T[i][0],T[i][1],P))T.splice(i,1);
  const m=P.length,W=P.map((a,k)=>{const b=P[(k+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l];let n=[-u[1],u[0]];const q=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!inPoly(q[0]+n[0]*.15,q[1]+n[1]*.15,P))n=[-n[0],-n[1]];return{a,b,l,u,n}}),
   ax=(()=>{let s=0,t=0;for(const e of W){const w=Math.atan2(e.u[1],e.u[0])*2;s+=Math.sin(w)*e.l;t+=Math.cos(w)*e.l}const w=Math.atan2(s,t)/2;return[Math.cos(w),Math.sin(w)]})();
  // ends under the bridges are upright, the long sides slope
  for(const e of W)e.end=Math.abs(e.u[0]*ax[0]+e.u[1]*ax[1])<.72&&e.l>2.5;
  const inset=t=>W.map((e,k)=>{const p=W[(k+m-1)%m],d=e.end?.12:t,g=p.end?.12:t,x=p.u[0]*e.u[1]-p.u[1]*e.u[0],o=[p.a[0]+p.n[0]*g,p.a[1]+p.n[1]*g],q=[e.a[0]+e.n[0]*d,e.a[1]+e.n[1]*d];if(Math.abs(x)<.12)return[(e.a[0]+(p.n[0]*g+e.n[0]*d)/2),(e.a[1]+(p.n[1]*g+e.n[1]*d)/2)];const s=((q[0]-o[0])*e.u[1]-(q[1]-o[1])*e.u[0])/x;return[o[0]+p.u[0]*s,o[1]+p.u[1]*s]}),
   ok=I=>I.every((p,k)=>inPoly(...p,P)&&Math.hypot(p[0]-P[k][0],p[1]-P[k][1])<6);
  let I=null;for(const t of[2.4,1.7,1,.4])if(ok(I=inset(t)))break;else I=null;if(!I)I=P;flat('plain',I,-D,3,CO);let J=null;for(const t of[4,3.2,2.6])if(ok(J=inset(t)))break;else J=null;if(J)flat('plain',J,-D+.05,3,[.2,.27,.24]);
  W.forEach((e,k)=>{const j=(k+1)%m,lo=I[k],hi=I[j],mid=[(e.a[0]+e.b[0])/2+e.n[0]*9,9,(e.a[1]+e.b[1])/2+e.n[1]*9];
   if(e.end)put('plain',[lo[0],-D,lo[1]],[hi[0],-D,hi[1]],[e.b[0],-.9,e.b[1]],[e.a[0],-.9,e.a[1]],MKUV,[.09,.09,.09],mid);
   put('ashlar',e.end?[lo[0],-.9,lo[1]]:[lo[0],-D,lo[1]],e.end?[hi[0],-.9,hi[1]]:[hi[0],-D,hi[1]],[e.b[0],.03,e.b[1]],[e.a[0],.03,e.a[1]],[0,0,e.l/3,1],e.end?CO:ST,mid);
   if(e.l<.4)return;const X={o:e.a,u:e.u,n:[-e.n[0],-e.n[1]],L:e.l},L=e.l;bx('ashlar',X,-.05,L+.05,0,.28,0,.18,CO);
   if(e.end){const q=Math.max(1,Math.round(L/2.2));for(const a of[.1,L-.1])lathe('ashlar',X,a,.14,[[.2,0],[.2,1.05],[.24,1.1],[.24,1.25],[.12,1.4],[0,1.42]],LO?6:12,[.62,.6,.55]);for(let i=1;i<q;i++)bx('plain',X,L*i/q-.06,L*i/q+.06,.08,.2,.15,1.15,BR);bx('plain',X,0,L,.06,.22,1.08,1.2,BR);bx('plain',X,0,L,.1,.18,.3,.38,BR);if(!LO)for(let a=.2;a<L;a+=.24)bx('plain',X,a-.02,a+.02,.12,.16,.38,1.08,BR)}
   else{const q=Math.max(1,Math.round(L/2.2));for(let i=0;i<=q;i++)bx('plain',X,Math.max(0,L*i/q-.06),Math.min(L,L*i/q+.06),.08,.2,.15,1.12,OR);for(const y of LO?[1]:[.4,1])bx('metal',X,0,L,.11,.17,y,y+.06,TL);if(!LO)for(let a=.25;a<L;a+=.32)bx('metal',X,a-.018,a+.018,.125,.155,.46,1,TL)}
   ocol(wf(X),0,L,-.1,.35,0,2);
   // trees on the pavement strip
   if(!e.end)for(let a=4;a<L-2;a+=8.5){const x=X.o[0]+X.u[0]*a+X.n[0]*1.5,z=X.o[1]+X.u[1]*a+X.n[1]*1.5;if(!roadsAt(x,z,.5)&&!inPlan(x,z)&&!inPlan(x+X.n[0]*4,z+X.n[1]*4)&&TREES.every(t=>Math.hypot(t[0]-x,t[1]-z)>6))TREES.push([x,z,.75+.3*zh(a|0,x|0,1637),['camphor','banyan','luan'][(a/8.5|0)%3]])}})}
 K.done(.25);HZP.push(['柳川上游','柳川穿過北屯區的一段，夾在柳陽東街和柳陽西街中間，兩邊是石砌斜坡、大樹和藍綠色欄杆。河道照地圖和空拍，欄杆照 2025 年街景，深度是推估的。',[2330,0,-3384],[-16,8,26],70],['梅川西路四段的梅川','梅川在崇德路西邊露出來的一段，兩旁是停車格、成排大樹和藍綠色欄杆。河道照地圖和空拍，欄杆照 2024 年街景，深度是推估的。',[1330,0,-4095],[-14,8,26],60],['麻園頭溪上游','文心路北邊的麻園頭溪，兩岸是石砌護岸和大樹，旁邊就是中興網球場。河道照地圖和空拍，護岸照 2025 年街景，深度是推估的。',[800,0,-4366],[-22,9,24],70])}
