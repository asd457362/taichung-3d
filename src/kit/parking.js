// ---------- parking bays along the kerb (路邊停車格), and a last look at every parked car ----------
// PCAR: [x, z, heading, type, 1 = paint a box round it]. The heading is where the bonnet points: Math.atan2(dx, dz), the same as for moving traffic (the models face +z).
// Taiwan paints a white box of about 2 x 5.5 m at the kerb. Known here: width and direction of the streets. ESTIMATED: which streets have bays, on which side, and how many are taken.
// r.pk tells traffic.js which kerb is taken (1 = right of the drawing direction, 2 = left), so moving cars drive past the bays and not through them.
const BAYL=5.7,BAYW=2.1,BAYG=.5;// length and width of a bay, its distance from the kerb (the covered drain stays free)
{const own=new Set(),name=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%99991;return h},JNEAR=growGrid([...JN.values()].filter(j=>j.n>=2),j=>{const m=j.w/2+14;return[j.p[0]-m,j.p[0]+m,j.p[1]-m,j.p[1]+m]},30),
 ZNEAR=growGrid(ZEBRA,q=>[q[0]-10,q[0]+10,q[1]-10,q[1]+10],20),SNEAR=growGrid(STOPS,q=>[q[0]-16,q[0]+16,q[1]-16,q[1]+16],40);
 await LOAD.each(RD,r=>{if(!CARROAD.has(r.t)||['primary','trunk','secondary'].includes(r.t)||r.br||r.w<(r.o?5.6:7))return;
  // small streets with a yellow edge line (kit/roads.js) allow no parking
  const h0=kh(r.p[0][0],r.p[0][1]);if(!MAJOR.has(r.t)&&h0>=.45&&h0<.72)return;
  const h=kh(r.n?name(r.n):h0*991,3.7);if(h>(r.t==='tertiary'?.62:.36))return;
  const sides=!r.o&&r.w>=9.5?[1,-1]:[(h*53)%1<.5?1:-1],y=(ROADY[r.t]||.07)+.012;
  for(const q of trimmed(r.p))for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<BAYL*2+1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,hd=Math.atan2(ux,uz);
   // beside a parallel carriageway the island takes one side: the bays go to the other
   let med=0;if(r.n){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,P=partnerAP(r,mx,mz,ux,uz);if(P&&P.d>2.5&&P.d-r.w/2-P.w/2<40)med=((P.px-mx)*nx+(P.pz-mz)*nz)>0?1:-1}
   for(const sd of med?[-med]:sides){const o=sd*(r.w/2-BAYG-BAYW/2),at=(s,v)=>[a[0]+ux*s+nx*v,a[1]+uz*s+nz*v];
    const fits=s=>{const c=at(s+BAYL/2,o);if(inHand(...c)||BUSY(...c)||onBusPl(...c)||JNEAR(...c,j=>Math.hypot(j.p[0]-c[0],j.p[1]-c[1])<j.w/2+11+BAYL/2)||ZNEAR(...c,z=>Math.hypot(z[0]-c[0],z[1]-c[1])<10)||SNEAR(...c,z=>Math.hypot(z[0]-c[0],z[1]-c[1])<16)||GREENR&&(GREENR.inside(...c,2)||GREENR.onPath(...c,2)))return false;
     for(const t of[.1,BAYL/2,BAYL-.1])for(const v of[o-BAYW/2,o+BAYW/2]){const p=at(s+t,v);if(onOther(...p,[r],.3)||inPlan(...p))return false}
     const k=at(s+BAYL/2,sd*(r.w/2+.8));return!onOther(...k,[r],.2)};// no kerb where the other carriageway follows
    let run=[];const paint=()=>{const n=run.length;if(n>1){r.pk=(r.pk||0)|(sd>0?1:2);const s0=run[0],s1=run[n-1]+BAYL;for(const v of[o-BAYW/2,o+BAYW/2])DASH.push([...at((s0+s1)/2,v),.1,s1-s0+.1,hd,0,y]);for(let k=0;k<=n;k++)DASH.push([...at(s0+k*BAYL,o),BAYW,.1,hd,0,y]);
      for(const s of run){const[x,z]=at(s+BAYL/2,o),t=kh(x,z);if(t>.62)continue;const back=!r.o&&sd<0,p=[x+nx*(t-.34)*.3,z+nz*(t-.34)*.3,hd+(back?Math.PI:0)+(kh(z,x)-.5)*.035];own.add(p);PCAR.push(p)}}run=[]};
    // groups of two to six bays with room for a gate or a lane between them
    const m=2+Math.floor(kh(a[0]+sd,b[1])*5);for(let s=1+kh(b[0],a[1]+sd)*4;s+BAYL<L-.5;){if(fits(s)){run.push(s);s+=BAYL;if(run.length>=m){paint();s+=9+kh(s,a[0])*30}}else{paint();s+=2}}paint()}}});
 // cars in car parks and yards: none on a carriageway, none in a wall, none inside another
 const G=new Map(),gk=(x,z)=>Math.floor(x/6)*8192+Math.floor(z/6),keep=PCAR.filter(p=>{const[x,z,a,t]=p,s=Math.sin(a),c=Math.cos(a),pts=[-2.2,-1.1,0,1.1,2.2].map(d=>[x+s*d,z+c*d]);
  if(t!=='taxi'&&!own.has(p)&&(segsNear(x,z).some(g=>{if(CARROAD.has(g.r.t))return false;const dx=g.b[0]-g.a[0],dz=g.b[1]-g.a[1],k=Math.max(0,Math.min(1,((x-g.a[0])*dx+(z-g.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-g.a[0]-dx*k,z-g.a[1]-dz*k)<g.w/2-.8})||pts.some(q=>inPlan(...q))||pts.some(q=>segsNear(...q).some(g=>{if(!CARROAD.has(g.r.t))return false;const dx=g.b[0]-g.a[0],dz=g.b[1]-g.a[1],k=Math.max(0,Math.min(1,((q[0]-g.a[0])*dx+(q[1]-g.a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(q[0]-g.a[0]-dx*k,q[1]-g.a[1]-dz*k)<g.w/2+.2}))))return false;
  if(t!=='taxi')for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of G.get(gk(x+i*6,z+j*6))||[])if(pts.some(q=>o.some(v=>Math.hypot(q[0]-v[0],q[1]-v[1])<1.45)))return false;
  const k=gk(x,z);(G.get(k)||G.set(k,[]).get(k)).push(pts);return true});
 PCAR.length=0;for(const p of keep){PCAR.push(p);if(!p[4])continue;// a yard car whose zone paints no bays (fifth entry = 1) brings its own box
  const w=p[3]==='truck'?3.1:2.6,l=p[3]==='truck'?6:5.3,s=Math.sin(p[2]),c=Math.cos(p[2]);for(const d of[-1,1])DASH.push([p[0]+c*w/2*d,p[1]-s*w/2*d,.1,l,p[2],0,.085]);DASH.push([p[0]-s*l/2,p[1]-c*l/2,w+.1,.1,p[2],0,.085])}}
