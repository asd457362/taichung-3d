// ---------- real map (OpenStreetMap © contributors, ODbL) ----------
const ROADY={primary:.09,trunk:.09,secondary:.085,tertiary:.08,unclassified:.075,residential:.075,living_street:.075,service:.07,pedestrian:.06,footway:.055,path:.055,cycleway:.055};
const CARROAD=new Set(['trunk','primary','secondary','tertiary','unclassified','residential','living_street']);
const segLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
function ribbon(p,w,y,g,col=WHITE,off=0){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<.05)continue;const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,e=Math.min(w/2,L*.5)*(off?0:1);
 const ax=x0-ux*e+nx*(off+w/2),az=z0-uz*e+nz*(off+w/2),bx=x0-ux*e+nx*(off-w/2),bz=z0-uz*e+nz*(off-w/2),cx=x1+ux*e+nx*(off-w/2),cz=z1+uz*e+nz*(off-w/2),dx2=x1+ux*e+nx*(off+w/2),dz2=z1+uz*e+nz*(off+w/2);
 triW(g,[ax,y,az],[bx,y,bz],[cx,y,cz],col);triW(g,[ax,y,az],[cx,y,cz],[dx2,y,dz2],col)}}
function fillPoly(poly,y,g,col=WHITE){if(poly.length<3)return;const v=poly.map(p=>new THREE.Vector2(p[0],p[1]));let tris;try{tris=THREE.ShapeUtils.triangulateShape(v,[])}catch(e){return}tris.forEach(t=>triW(g,[poly[t[0]][0],y,poly[t[0]][1]],[poly[t[1]][0],y,poly[t[1]][1]],[poly[t[2]][0],y,poly[t[2]][1]],col))}
const inPoly=(x,z,poly)=>{let c=false;const n=poly.length;if(!n)return c;let q=poly[n-1];for(let i=0;i<n;i++){const p=poly[i],zi=p[1],zj=q[1];if(zi>z!==zj>z&&x<(q[0]-p[0])*(z-zi)/(zj-zi)+p[0])c=!c;q=p}return c};// asked millions of times while the city is built
// squares of s metres over a list that only grows: ask(x, z, f) = does f hold for any entry whose box [x0, x1, z0, z1] covers the point; entries added since the last question are taken in first
const growGrid=(L,box,s)=>{const G=new Map(),big=[];let n=0;return(x,z,f)=>{for(;n<L.length;n++){const e=L[n],q=box(e),i0=Math.floor(q[0]/s),i1=Math.floor(q[1]/s),j0=Math.floor(q[2]/s),j1=Math.floor(q[3]/s);if((i1-i0+1)*(j1-j0+1)>2500){big.push(e);continue}for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*8192+j,c=G.get(k);if(c)c.push(e);else G.set(k,[e])}}
 const c=G.get(Math.floor(x/s)*8192+Math.floor(z/s));return!!c&&c.some(f)||big.some(f)}};
const cen=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
const pArea=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j][0]*p[i][1]-p[i][0]*p[j][1]);return a/2};
// areas skipped because they are modelled by hand (station complex, old station + plaza)
const HAND=[[90,212,-22,78],[-560,705,13,75],[-66,60,-44,10]];
const inHand=(x,z)=>HAND.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);
// ground layers
WORLD.railarea.forEach(p=>fillPoly(p,.03,'gravel'));
WORLD.plazas.forEach(p=>fillPoly(p,.08,'plaza'));
// some mapped parks run on across a street (the old railway strip, 柳川); their lawn lies under the asphalt (.055 and up) instead of over it
const LAWNY=p=>{const x=p.map(q=>q[0]),z=p.map(q=>q[1]),B=[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)];return WORLD.roads.some(r=>{for(let i=1;i<r.p.length;i++){const[a,b]=[r.p[i-1],r.p[i]];if(Math.max(a[0],b[0])<B[0]||Math.min(a[0],b[0])>B[1]||Math.max(a[1],b[1])<B[2]||Math.min(a[1],b[1])>B[3])continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*r.w*.4,nz=(b[0]-a[0])/L*r.w*.4,n=Math.ceil(L/2);for(let k=0;k<=n;k++)for(const o of[-1,-.75,0,.75,1])if(inPoly(a[0]+(b[0]-a[0])*k/n+nx*o,a[1]+(b[1]-a[1])*k/n+nz*o,p))return true}return false})?.05:.1};
const LSP=lateSeed();WORLD.parks.forEach((p,pi)=>{LSP.at(p);const off=(WORLD.pskip||[]).includes(pi);if(!off){const y=LAWNY(p);for(const q of WORLD.riv&&WORLD.riv.parks[pi]||[p])fillPoly(q,y,'grass')}const a=Math.abs(pArea(p)),n=Math.min(60,Math.floor(a/220));let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mnz=Math.min(...zs),mxz=Math.max(...zs);for(let i=0,t=0;i<n&&t<n*6;t++){const x=mnx+rnd()*(mxx-mnx),z=mnz+rnd()*(mxz-mnz);if(inPoly(x,z,p)){const k=.9+rnd()*.5;if(!off)TREES.push([x,z,k]);i++}}});LSP.end();// pskip: paved over since OSM was drawn (scripts/zone_infill.py)
// water
const waterM=new THREE.MeshPhongMaterial({color:0x3f7f86,shininess:90,specular:0x99bbcc});
{const W=G;const tmp={};WORLD.waterways.forEach(w=>{if(w.c)return;if(w.n==='旱溪'&&WORLD.riv){/* the detailed stretch: zones/east/river.js; upstream and downstream of it a flat bed */for(const p of WORLD.riv.line){ribbon(p,42,.04,'gravel',C(0xc9c2ad),1e-6);ribbon(p,16,.055,'plain',C(0x5d7a74),5)}return}if(w.n==='旱溪'){/* the 95-120 m channel between the river roads: zones/east/ground.js ('river' lots); here the gravel bed and the stream */ribbon(w.p,42,.04,'gravel',C(0xc9c2ad),1e-6);ribbon(w.p,19,.05,'plain',C(0x7d8a70),5);ribbon(w.p,16,.055,'plain',C(0x5d7a74),5);return}
  if(WORLD.riv){/* open channel: river.js; only the grass verge here */for(const o of[-1,1])ribbon(w.p,2,.02,'grass',WHITE,o*(w.w/2+1.4));return}
  ribbon(w.p,w.w,.04,'water');ribbon(w.p,1.2,.25,'plain',C(0x9a958a),w.w/2+.6);ribbon(w.p,1.2,.25,'plain',C(0x9a958a),-w.w/2-.6);ribbon(w.p,w.w+5,.02,'grass',WHITE)});
 const HANR=(WORLD.waterways.find(w=>w.n==='旱溪')||{p:[]}).p;WORLD.water.forEach(p=>{if(inPoly(600,200,p))return;if(HANR.filter(q=>inPoly(q[0],q[1],p)).length>3){for(const q of WORLD.riv?WORLD.riv.wet:[p])fillPoly(q,.02,'grass',C(0xb9c09a));return}fillPoly(p,.18,'water');ribbon([...p,p[0]],1,.22,'plain',C(0xcfc8b8))})}
