// ---------- kit：路口轉角人行道（圓角路緣、連續鋪面、石球） ----------
// roads.js 的人行道在路口前就停住；這裡把相鄰兩條路的人行道接起來。參考：refs/kit_road_taiwanblvd.jpg
// 不抽 rnd()，只用座標雜湊 kh()。
const STONEB=[];
JN.forEach(j=>{if(j.n<1||!j.ways.some(r=>MAJOR.has(r.t))||inHand(j.p[0],j.p[1]))return;const R=jR(j.p);if(!R)return;
 const arms=[];j.ways.forEach(r=>{const i=r.p.findIndex(p=>jk(p)===jk(j.p));for(const k of[i-1,i+1]){const q=r.p[k];if(!q)continue;const dx=q[0]-j.p[0],dz=q[1]-j.p[1],L=Math.hypot(dx,dz);if(L<1)continue;arms.push({r,u:[dx/L,dz/L],n:[-dz/L,dx/L],w:r.w,maj:MAJOR.has(r.t),L,a:Math.atan2(dz,dx),svc:!CARROAD.has(r.t)})}});
 if(arms.length<2)return;arms.sort((a,b)=>a.a-b.a);const P0=j.p,RC=C(0xc8302a);
 arms.forEach((A,i)=>{const B=arms[(i+1)%arms.length];if(!A.maj&&!B.maj)return;if(A.L<R||B.L<R)return;let th=B.a-A.a;if(th<=0)th+=Math.PI*2;if(th<.45||th>5.2)return;
  const at=(X,d,o)=>[P0[0]+X.u[0]*d+X.n[0]*o,P0[1]+X.u[1]*d+X.n[1]*o],s=Math.sin(th),hA=A.w/2,hB=B.w/2;
  // where the two kerb lines (offsets hA, hB) meet, as distances along each arm
  const meet=(a,b)=>[(b+a*Math.cos(th))/s,(a+b*Math.cos(th))/s],bend=th<2.7;let kerb,poly;const balls=[];
  if(!bend&&th<3.6){if(!A.maj||!B.maj||A.r.n==='榮德路'&&B.r.n==='榮德路'&&A.w===10/* the channel lies there */)return;kerb=[at(A,R,hA),at(B,R,-hB)];poly=[...kerb,at(B,R,-hB-SW_W),at(A,R,hA+SW_W)]}
  else if(!bend){if(!A.maj||!B.maj)return;const[x]=meet(hA,hB),[y]=meet(hA+SW_W,hB+SW_W);if(Math.abs(x)>25||Math.abs(y)>30)return;kerb=[at(A,R,hA),at(A,x,hA),at(B,R,-hB)];poly=[...kerb,at(B,R,-hB-SW_W),at(A,y,hA+SW_W),at(A,R,hA+SW_W)]}
  else{const[dA,dB]=meet(hA,hB),gA=R-dA,gB=R-dB,rad=Math.min(3.2,gA,gB);if(rad<.4)return;const c=at(A,dA,hA),ta=at(A,dA+rad,hA),tb=at(B,dB+rad,-hB),arc=[];for(let k=0;k<=6;k++){const t=k/6,m=1-t;arc.push([m*m*ta[0]+2*m*t*c[0]+t*t*tb[0],m*m*ta[1]+2*m*t*c[1]+t*t*tb[1]])}
   const wa=A.maj?SW_W:0,wb=B.maj?SW_W:0,[yA,yB]=meet(hA+wa,hB+wb);
   if(A.maj&&B.maj){kerb=[at(A,R,hA),...arc,at(B,R,-hB)];poly=[...kerb,at(B,Math.max(R,yB),-hB-SW_W),at(A,yA,hA+SW_W),at(A,Math.max(R,yA),hA+SW_W)]}
   else if(A.maj){const e=Math.max(yB,dB+rad);kerb=[at(A,R,hA),...arc,at(B,e,-hB)];poly=[...kerb,at(A,yA,hA+SW_W),at(A,Math.max(R,yA),hA+SW_W)]}
   else{const e=Math.max(yA,dA+rad);kerb=[at(A,e,hA),...arc,at(B,R,-hB)];poly=[...kerb,at(B,Math.max(R,yB),-hB-SW_W),at(B,yB,-hB-SW_W)]}
   if(A.maj&&B.maj&&kh(c[0],c[1])<.45)for(const k of[1,3,5]){const p=arc[k],q=at(A,yA,hA+SW_W),L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=p[0]+(q[0]-p[0])/L*.75,z=p[1]+(q[1]-p[1])/L*.75;balls.push([x,z])}}
  // leave out corners that would lie on another carriageway (dual roads and junctions close together)
  {const pts=[...poly,...poly.map((p,k)=>{const q=poly[(k+1)%poly.length];return[(p[0]+q[0])/2,(p[1]+q[1])/2]})],c=pts.reduce((m,p)=>[m[0]+p[0]/pts.length,m[1]+p[1]/pts.length],[0,0]);if([c,...pts.map(p=>[p[0]*.75+c[0]*.25,p[1]*.75+c[1]*.25])].some(p=>onOther(p[0],p[1],[A.r,B.r])))return}
  // drop repeated points, then paving, kerb face and kerb top
  const uniq=L=>L.filter((p,k)=>!k||Math.hypot(p[0]-L[k-1][0],p[1]-L[k-1][1])>.05);kerb=uniq(kerb);poly=uniq(poly);if(kerb.length<2)return;
  balls.forEach(([x,z])=>{STONEB.push([x,z]);col(x-.22,x+.22,z-.22,z+.22,0,.6)});fillPoly(poly,SWH,'side',paveOf((A.maj?A:B).r));curbStones(kerb,0,1,KTOP,RC)})});
