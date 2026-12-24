// ---------- street-house generator (track B) ----------
// Ordinary OSM buildings are built as Taichung typologies with real geometry instead of photo facades:
//  shop   騎樓透天店屋 2–5F: arcade with columns per unit, per-unit tile colour, pilasters, 鐵窗 / enclosed balconies, signs, 頂樓鐵皮加蓋
//  apt    老公寓 4–5F: mosaic / 二丁掛 tiles, aluminium windows with 鐵窗 or 雨遮, floor ledges, roof sheds + tanks
//  tower  華廈／大樓 6F+: ribbon windows, stacked balconies with tiled parapets, arcade + shops, roof machine room
//  office 辦公／商場: curtain wall, vertical fins, spandrel ledges
//  inst   學校／機關: open corridors (slab + parapet) on the long side, ribbon windows
//  low    平房／2F 透天: residential street fronts (doors, shutters, gates), canopies; large ones are 鐵皮 workshops with gable roofs
// Type comes from OSM building tag (src/gen/bld_tags.js), storeys, footprint area and road frontage.
// Storeys that OSM doesn't map are re-estimated per tag/area (the old random 3–12 made the old town look like a CBD).
// Merged geometry for the new materials goes to ZG (meshes built in streethouse_mesh.js, after core/materials.js);
// 鐵窗 cages and 雨遮 hoods are instanced and only drawn near the camera; existing materials (shop/sign/plain/roof) use core quad().
let ZDET=false;const ZG={},ZTS={ztile:2.4,zmos:1.2,zpaint:4,zmetal:2,zfront:4},ZCAGE=[],ZHOOD=[],ZFR=[],ZPARK=[];
const zh=(x,z,k=0)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s)};
// detail parts (ledges, balconies, coping, pilasters, fins) go to 300 m cells that streethouse_mesh.js hides beyond a few hundred metres
function zgr(n,x,z){const cs=ZDET?300:GT,k=n+(ZDET?'#':'|')+Math.floor(x/cs)+','+Math.floor(z/cs);return ZG[k]||(ZG[k]={nm:n,p:[],n:[],u:[],c:[],i:[]})}
// near-detail boxes are not built as triangles: ZBOX[cell key] = flat list of 11 numbers per box (centre x, foot y, centre z, direction ux uz, length, height, depth, r, g, b),
// drawn by streethouse_mesh.js with one shared unit box (44 bytes instead of ~600 per ledge, column, sill …)
const ZBOX={};
// one quad; ctr (optional) = a point behind the face, used to make the face point away from it
function zq(n,a,b,c,d,uv,col,ctr){let nm=nrm(a,b,d);
 if(ctr){const m=[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2];if(nm[0]*(m[0]-ctr[0])+nm[1]*(m[1]-ctr[1])+nm[2]*(m[2]-ctr[2])<0){[a,b]=[b,a];[c,d]=[d,c];nm=nrm(a,b,d);uv=[uv[2],uv[1],uv[0],uv[3]]}}
 if(!n.startsWith('z')){quad(n,a,b,c,d,uv,col);return}
 const g=zgr(n,a[0],a[2]),o=g.p.length/3;for(const v of[a,b,c,d]){const s=v[1]<.05&&n!=='zwin'?.72:1;g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r*s,col.g*s,col.b*s)}const[u0,v0,u1,v1]=uv;g.u.push(u0,v0,u1,v0,u1,v1,u0,v1);g.i.push(o,o+1,o+2);if(d!==c)g.i.push(o,o+2,o+3)}// darker at the foot: contact shade
// edge frame: t along the edge (0..L), o outward from the wall, y up
const EFr=e=>({ax:e.a[0],az:e.a[1],ux:(e.b[0]-e.a[0])/e.L,uz:(e.b[1]-e.a[1])/e.L,nx:e.nx,nz:e.nz,L:e.L});
const EP=(f,t,o,y)=>[f.ax+f.ux*t+f.nx*o,y,f.az+f.uz*t+f.nz*o];
// vertical face at offset o, facing out; u0 lets textures run on around corners
function zface(n,f,t0,t1,o,y0,y1,col,u0=0,uv){const s=ZTS[n]||1;zq(n,EP(f,t0,o,y0),EP(f,t1,o,y0),EP(f,t1,o,y1),EP(f,t0,o,y1),uv||[(u0+t0)/s,y0/s,(u0+t1)/s,y1/s],col,EP(f,(t0+t1)/2,o-1,(y0+y1)/2))}
// box in the edge frame (no back face: it sits on the wall). sk: 'e' skip ends, 'b' skip bottom, 't' skip top; det=false keeps it in the far LOD
function ebox(n,f,t0,t1,o0,o1,y0,y1,col,sk='',det=true){
 if(det&&n[0]==='z'){const t=(t0+t1)/2,o=(o0+o1)/2,x=f.ax+f.ux*t+f.nx*o,z=f.az+f.uz*t+f.nz*o,k=n+'#'+Math.floor(x/300)+','+Math.floor(z/300);(ZBOX[k]||(ZBOX[k]=[])).push(x,y0,z,f.ux,f.uz,t1-t0,y1-y0,o1-o0,col.r,col.g,col.b);return}
 const s=ZTS[n]||1,c=EP(f,(t0+t1)/2,(o0+o1)/2,(y0+y1)/2),pd=ZDET;ZDET=det;
 zq(n,EP(f,t0,o1,y0),EP(f,t1,o1,y0),EP(f,t1,o1,y1),EP(f,t0,o1,y1),[t0/s,y0/s,t1/s,y1/s],col,c);
 if(!sk.includes('t'))zq(n,EP(f,t0,o0,y1),EP(f,t1,o0,y1),EP(f,t1,o1,y1),EP(f,t0,o1,y1),[t0/s,o0/s,t1/s,o1/s],col,c);
 if(!sk.includes('b'))zq(n,EP(f,t0,o0,y0),EP(f,t1,o0,y0),EP(f,t1,o1,y0),EP(f,t0,o1,y0),[t0/s,o0/s,t1/s,o1/s],col.clone().multiplyScalar(.8),c);
 if(!sk.includes('e'))for(const t of[t0,t1])zq(n,EP(f,t,o0,y0),EP(f,t,o1,y0),EP(f,t,o1,y1),EP(f,t,o0,y1),[o0/s,y0/s,o1/s,y1/s],col.clone().multiplyScalar(.92),c);ZDET=pd}
// footprint grid of all OSM buildings → party-wall test (row houses have no windows where they touch the neighbour)
const ZBG=new Map(),ZBX=new Map();WORLD.buildings.forEach(b=>{if(b.s)return;const xs=b.p.map(q=>q[0]),zs=b.p.map(q=>q[1]);for(let gx=Math.floor(Math.min(...xs)/30);gx<=Math.floor(Math.max(...xs)/30);gx++)for(let gz=Math.floor(Math.min(...zs)/30);gz<=Math.floor(Math.max(...zs)/30);gz++){const k=gx+','+gz;if(!ZBG.has(k))ZBG.set(k,[]);ZBG.get(k).push(b.p);if(b.x){if(!ZBX.has(k))ZBX.set(k,[]);ZBX.get(k).push(b)}}});
function zParty(e,self){const x=e.mx+e.nx*.9,z=e.mz+e.nz*.9,L=ZBG.get(Math.floor(x/30)+','+Math.floor(z/30));return!!L&&L.some(p=>p!==self&&inPoly(x,z,p))}
// plots of one row (scripts/zone_infill.py) that touch along the whole edge: the wall behind an equally tall neighbour is never seen, so it is not built
function zHidden(e,b){if(!b.x)return false;return[.08,.5,.92].every(t=>{const x=e.a[0]+(e.b[0]-e.a[0])*t+e.nx*.35,z=e.a[1]+(e.b[1]-e.a[1])*t+e.nz*.35,L=ZBX.get(Math.floor(x/30)+','+Math.floor(z/30));return!!L&&L.some(q=>q!==b&&q.lv>=b.lv&&q.lv<6&&b.lv<6&&inPoly(x,z,q.p))})}
// lanes that OSM lacks (world.json lots 'lane'): a wall is a street front when a lane at least ~5 m wide runs along it
const ZLG=new Map();(WORLD.lots||[]).forEach(l=>{if(l.t!=='lane')return;const xs=l.p.map(q=>q[0]),zs=l.p.map(q=>q[1]),o={p:l.p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};for(let gx=Math.floor(o.x0/60);gx<=Math.floor(o.x1/60);gx++)for(let gz=Math.floor(o.z0/60);gz<=Math.floor(o.z1/60);gz++){const k=gx+','+gz;(ZLG.get(k)||ZLG.set(k,[]).get(k)).push(o)}});
function laneAt(x,z){return(ZLG.get(Math.floor(x/60)+','+Math.floor(z/60))||[]).some(o=>x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1&&inPoly(x,z,o.p))}
const laneFacing=e=>laneAt(e.mx+e.nx*2.5,e.mz+e.nz*2.5)&&laneAt(e.mx+e.nx*5.5,e.mz+e.nz*5.5);
// facade palettes seen in 中區 / 柳川 photos (refs/gen): beige & salmon 二丁掛, cream / grey / pale-green mosaic, white or grey render
const ZPAL={ztile:[0xe9dcc6,0xe7cdb9,0xdcc3a4,0xd8b59c,0xcfc3b4,0xe6e0d3,0xc9a68b,0xbfb2a2],zmos:[0xeeeae0,0xdfe3df,0xe6e1cf,0xd5dad8,0xe8d9c9,0xcfd8cf,0xd9cdb8],zpaint:[0xefece5,0xe3e1dc,0xd8d6d0,0xe9e1cf,0xd4d8da,0xc9c6bf]};
const ZCAGEC=[0xe8e8e4,0xd9dcd8,0x5f7f6a,0x9aa3a8,0x6c6f72,0xb8b3a6];
const zcol=(m,r)=>C(ZPAL[m][Math.floor(r*ZPAL[m].length)]);
function zLevels(tag,A,r1,r2){const F=(a,n)=>a+Math.floor(r1*n);
 if(['house','terrace','semidetached_house','detached','bungalow'].includes(tag))return F(2,3);
 if(['school','kindergarten','public','government','hospital','civic','college','university'].includes(tag))return A>1500?F(4,3):F(3,3);
 if(['office','commercial','hotel','retail'].includes(tag))return A>600?(r2<.5?F(8,8):F(5,4)):F(3,4);
 if(['industrial','warehouse','service','garage','garages','roof','shed','construction','parking','toilets'].includes(tag))return F(1,2);
 if(['apartments','residential'].includes(tag))return A<150?F(3,3):A<500?(r2<.6?F(4,2):F(6,6)):(r2<.35?F(5,2):F(7,8));
 if(A<40)return F(1,2);if(A<180)return F(3,3);if(A<600)return r2<.7?F(3,3):F(6,6);return r2<.5?F(4,3):F(7,8)}
const ZINST=new Set(['school','kindergarten','public','government','hospital','civic','college','university']),ZOFF=new Set(['office','commercial','hotel','retail']);

// roof of a big shed: parallel low gables, one every 9 m or so, hidden at the ends by the parapet. The outline is cut into strips and every strip is a flat slope
function zRidges(p,H,col){const i=longest(p),e=edgeOut(p,i),ux=(e.b[0]-e.a[0])/e.L,uz=(e.b[1]-e.a[1])/e.L,T=q=>(q[0]-e.a[0])*-e.nx+(q[1]-e.a[1])*-e.nz,ts=p.map(T),t0=Math.min(...ts),t1=Math.max(...ts),n=Math.max(1,Math.round((t1-t0)/9)),w=(t1-t0)/n/2;
 const cut=(P,t,s)=>{const o=[];for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length],da=(T(a)-t)*s,db=(T(b)-t)*s;if(da>=0)o.push(a);if(da*db<0){const q=da/(da-db);o.push([a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q])}}return o};
 for(let k=0;k<n*2;k++){const a=t0+k*w,P=cut(cut(p,a,1),a+w,-1);if(P.length<3)continue;const y=q=>{const f=(T(q)-a)/w;return H+.05+.85*Math.max(0,Math.min(1,k%2?1-f:f))},c=k%2?col.clone().multiplyScalar(.95):col;let tr;try{tr=THREE.ShapeUtils.triangulateShape(P.map(q=>new THREE.Vector2(q[0],q[1])),[])}catch(x){continue}
  for(const t of tr){const v=t.map(j=>P[j]),A=Math.abs((v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[1][1]-v[0][1])*(v[2][0]-v[0][0]));if(A<.02)continue;const g=zgr('zmetal',v[0][0],v[0][1]),o=g.p.length/3,sl=.85/w*(k%2?-1:1),l=Math.hypot(1,sl);
   const up=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[1][1]-v[0][1])*(v[2][0]-v[0][0])<0?v:[v[0],v[2],v[1]];for(const q of up){g.p.push(q[0],y(q),q[1]);g.n.push(e.nx*sl/l,1/l,e.nz*sl/l);g.c.push(c.r,c.g,c.b);g.u.push(((q[0]-e.a[0])*ux+(q[1]-e.a[1])*uz)/2,T(q)/2)}g.i.push(o,o+1,o+2)}}}
// closed block standing on the roof in an edge frame: t0..t1 along, from o=-s0 back to o=-s1; shrinks until it fits the footprint
function zBlock(n,f,p,t0,t1,s0,s1,y,h,col){for(let k=0;;k++){const pts=[[t0,-s0],[t1,-s0],[t1,-s1],[t0,-s1]].map(([t,o])=>EP(f,t,o,0));if(pts.every(q=>inPoly(q[0],q[2],p)))break;s1=s0+(s1-s0)*.7;if(k>5||s1-s0<1.5)return false}
 ebox(n,f,t0,t1,-s1,-s0,y,y+h,col,'b',false);
 const bk=EFr({a:[f.ax+f.ux*t1-f.nx*s1,f.az+f.uz*t1-f.nz*s1],b:[f.ax+f.ux*t0-f.nx*s1,f.az+f.uz*t0-f.nz*s1],L:t1-t0,nx:-f.nx,nz:-f.nz});zface(n,bk,0,t1-t0,0,y,y+h,col);return[s0,s1]}
// 頂樓鐵皮加蓋: corrugated sheet box with a roof sheet overhanging the street side
function zShed(f,p,t0,t1,s0,s1,y,h,col){const r=zBlock('zmetal',f,p,t0,t1,s0,s1,y,h,col);if(!r)return;
 ebox('zmetal',f,t0-.15,t1+.15,-r[1]-.1,-r[0]+.35,y+h,y+h+.12,C(0xb9bdbf).lerp(col,.3),'',false)}

// 東區 carries real shop names only (zones/east/shop_signs.js): no invented name boards there
const inEast=(x,z)=>(WORLD.real||WORLD.east||[]).some(p=>inPoly(x,z,p));
// street-front atlas (scripts/zone_gentex_front.py): 8 x 2 cells of 4 x 3.6 m; row 0 = shops, row 1 = homes and workshops
const frontUV=(row,c)=>[c/8+.002,row?.001:.501,c/8+.123,row?.499:.999];
const ZSHOPC=[0,0,1,2,3,4,5,6,7],ZHOMEC=[0,1,2,3,4,5,1,2];// how often each cell is used
// inner outline of an arcade building: every arcade front moves in by D, neighbouring walls stay where they are, corners are mitred
function zInset(p,E,D){const n=p.length,out=p.map(q=>q.slice()),ok=i=>E[i]&&E[i].front;for(let k=0;k<n;k++){let i=(k-1+n)%n,j=k;for(let s=0;s<n&&!E[i];s++)i=(i-1+n)%n;for(let s=0;s<n&&!E[j];s++)j=(j+1)%n;const a=E[i],b=E[j];if(!a||!b||!(ok(i)||ok(j)))continue;
  const da=ok(i)?D:0,db=ok(j)?D:0,det=a.nx*b.nz-a.nz*b.nx;let x,z;if(Math.abs(det)>.3){x=(-da*b.nz+db*a.nz)/det;z=(-db*a.nx+da*b.nx)/det}else{const q=ok(i)?a:b;x=-q.nx*D;z=-q.nz*D}
  const l=Math.hypot(x,z);if(l>D*2.2){x*=D*2.2/l;z*=D*2.2/l}out[k]=[p[k][0]+x,p[k][1]+z]}return out}
function streetHouse(b,p0,A){
 const[cx,cz]=cen(p0),east=inEast(cx,cz),tg0=b.tg||BTAG.get(b.f||b.p[0][0]+','+b.p[0][1])||b.tgs||'',known=tg0.endsWith('*')||!!b.h||!!b.x,tag=tg0.replace('*',''),R=k=>zh(cx,cz,k);let zs=60;const pick=a=>a[Math.floor(zh(cx,cz,zs++)*a.length)];// own random choices: never touches the shared rnd() sequence
 const lv=known||b.lvk?b.lv:zLevels(tag,A,R(1),R(2));
 const E=[];for(let i=0;i<p0.length;i++){const e=edgeOut(p0,i);if(e.L<.2){E.push(null);continue}e.f=EFr(e);e.party=e.L>=2&&zParty(e,b.p);e.front=!e.party&&e.L>=3&&(roadFacing(e)||(!!b.x&&laneFacing(e)));e.hid=e.party&&zHidden(e,b);E.push(e)}
 const nFront=E.filter(e=>e&&e.front).length;
 let ty;if(lv<=2||A<45)ty='low';else if(ZINST.has(tag))ty='inst';else if((tag==='office'&&lv>=5)||(ZOFF.has(tag)&&lv>=10&&R(3)<.4)||(lv>=16&&A>1500&&R(3)<.3))ty='office';
 else if(lv<=5)ty=nFront&&!(tag==='apartments'&&R(4)<.6)?'shop':'apt';else ty='tower';
 const FH0=ty==='shop'||ty==='tower'||ty==='office'?3.6:3.3,FF=b.h&&lv>1?Math.max(2.8,(b.h-FH0)/(lv-1)):ty==='office'||ty==='inst'?3.6:ty==='tower'?3.05:3.1,H=lv>1?FH0+(lv-1)*FF:Math.max(3.2,b.h||3.4);
 const wm=ty==='office'?'zpaint':ty==='inst'||ty==='low'?'zpaint':ty==='apt'?(R(5)<.55?'zmos':'ztile'):ty==='tower'?(R(5)<.75?'ztile':'zmos'):(R(5)<.5?'ztile':R(5)<.8?'zmos':'zpaint');
 const wc=ty==='office'?C(pick([0xcfd3d6,0xb8bec2,0xe4e2dc])):zcol(wm,R(6)),sideC=zcol('zpaint',R(7)).multiplyScalar(.95);
 let arc=(ty==='shop'||(ty==='apt'&&R(8)<.6)||(ty==='tower'&&R(8)<.75))&&nFront>0&&A<5000,D=ty==='tower'?3:2.6;
 // the arcade must leave a real ground floor behind it
 let IV=p0;if(arc)for(const d of[D,1.9,0]){if(!d){arc=false;IV=p0;break}IV=zInset(p0,E,d);const a=pArea(IV);if(a*pArea(p0)>0&&Math.abs(a)>A*.35&&E.every((e,i)=>{if(!e||!e.front)return true;const q=IV[i],r=IV[(i+1)%p0.length];return(r[0]-q[0])*e.f.ux+(r[1]-q[1])*e.f.uz>.8})){D=d;break}}
 b.arc=arc;const work=ty==='low'&&A>220,wmC=C(pick([0xc9ccc9,0xb7bab7,0xd2cfc4,0xa3aaa8,0xafb3a2,0xd8d5cb,0x9fb0b4]));let cum=0;
 const winStyle=e=>ty==='office'?3:ty==='inst'?2:ty==='tower'?(e.front?2:0):ty==='shop'?(e.front?1:0):0;
 // street-level units without an arcade: doors, shutters and shop windows, a step, piers between units, a sheet-metal canopy over most of them
 const zUnits=(f,L,h,i,home)=>{const n=Math.max(1,Math.round(L/4.3)),w=L/n;for(let k=0;k<n;k++){const t0=k*w,t1=t0+w,hr=zh(cx+k,cz+i,9),hm=zh(cx+k,cz+i,8)<home,g=zh(cx+k,cz+i,26);
  zface('zfront',f,t0,t1,0,0,h,hm?wc.clone().lerp(WHITE,.55):WHITE,0,frontUV(hm?1:0,hm?ZHOMEC[Math.floor(hr*8)]:ZSHOPC[Math.floor(hr*9)]));
  if(k>0)ebox(wm,f,t0-.13,t0+.13,0,.1,0,h,wc.clone().multiplyScalar(.93),'tb');
  if(g<.7)ebox('zmetal',f,t0+.15,t1-.15,0,.75+g*.6,h-.2,h-.13,C([0xb9bdbf,0x6f97ab,0x7d9a86,0xc9c6bb][Math.floor(g/.7*4)]),'');
  ebox('zpaint',f,t0,t1,0,.25,0,.12,C(0x9d9b95),'e')}};
 E.forEach((e,i)=>{if(!e)return;const f=e.f,L=e.L,u0=cum;cum+=L;if(e.hid)return;const wl=work?'zmetal':wm,wlc=work?wmC:wc;
  // ---------- ground floor ----------
  if(arc&&e.front){const nu=Math.max(1,Math.round(L/4)),uw=L/nu,i0=IV[i],i1=IV[(i+1)%p0.length],iL=Math.hypot(i1[0]-i0[0],i1[1]-i0[1]),inF={...f,ax:i0[0],az:i0[1],ux:(i1[0]-i0[0])/iL,uz:(i1[1]-i0[1])/iL,L:iL},iu=iL/nu;
   quad('plain',EP(f,0,0,FH0-.01),EP(f,L,0,FH0-.01),EP(inF,iL,0,FH0-.01),EP(inF,0,0,FH0-.01),[0,0,1,1],C(0xe2ded6));
   for(let k=0;k<nu;k++){const t0=k*iu,t1=t0+iu,hr=zh(cx+k,cz,9),hm=zh(cx+k,cz,8)<.42;
    zface('zfront',inF,t0,t1,0,0,FH0,WHITE,0,frontUV(hm?1:0,hm?ZHOMEC[Math.floor(hr*8)]:ZSHOPC[Math.floor(hr*9)]));
    // shopfront depth: roller-shutter box over the opening, step at the threshold, divider piers between units
    {const g=zh(cx+k,cz,21);ebox('zpaint',inF,t0+.08,t1-.08,0,.3,FH0-.52,FH0-.02,C(g<.5?0xc9cbc8:0x8f9497),'et');
     ebox('zpaint',inF,t0,t1,0,.4,0,.24,C(0x9d9b95),'e');if(k>0)ebox(wm,inF,t0-.18,t0+.18,0,.24,0,FH0-.02,wc.clone().multiplyScalar(.9),'tb');
     // fluorescent tube on the arcade ceiling (lit material glows at night)
     const lc=EP(inF,(t0+t1)/2,D*.5,FH0-.04),ux=f.ux*.6,uz=f.uz*.6,nx2=f.nx*.06,nz2=f.nz*.06;quad('lit',[lc[0]-ux-nx2,lc[1],lc[2]-uz-nz2],[lc[0]+ux-nx2,lc[1],lc[2]+uz-nz2],[lc[0]+ux+nx2,lc[1],lc[2]+uz+nz2],[lc[0]-ux+nx2,lc[1],lc[2]-uz+nz2],[0,0,1,1],C(0xf4f6ff));
     // scooters parked nose-in under the arcade, as on every Taichung shop street
     if(g<.75){const n=1+Math.floor(zh(cx,cz+k,22)*3);for(let j=0;j<n;j++){const t=t0+iu*(j+.7)/(n+.4),q=EP(inF,t,D*.58,0);ZPARK.push([q[0],q[2],Math.atan2(f.nx,f.nz)+(zh(t,cz,23)-.5)*.35+(zh(t,cx,24)<.3?Math.PI:0),Math.floor(zh(cz,t,25)*9)])}}}}
   // arcade floor in 'side' pavers (as before), beam over the columns, columns on unit lines
   quadOut('side',[EP(f,0,0,.175),EP(f,L,0,.175),EP(inF,iL,0,.175),EP(inF,0,0,.175)],EP(f,L/2,-D/2,-5),[0,0,L/2,D/2],WHITE);
   ebox(wm,f,0,L,-.32,.02,FH0-.5,FH0,wc,'et',!!b.x);zq(wm,EP(f,0,-.32,FH0-.5),EP(f,L,-.32,FH0-.5),EP(f,L,-.32,FH0),EP(f,0,-.32,FH0),[0,0,L/2.4,.2],wc.clone().multiplyScalar(.8),EP(f,L/2,0,FH0-.25));
   const pv=E[(i-1+E.length)%E.length],nx=E[(i+1)%E.length],cv=q=>q&&q.front&&Math.abs(q.nx*f.nx+q.nz*f.nz)<.8;// a corner column belongs to one of the two fronts
   for(let k=cv(pv)?1:0;k<=nu;k++){const t=Math.min(L-.3,Math.max(.3,k*uw)),q=EP(f,t,-.3,0),cc=wc.clone().multiplyScalar(.93);ebox(wm,f,t-.27,t+.27,-.57,-.03,0,FH0-.5,cc,'tb',!!b.x);ebox(wm,{...f,ax:f.ax-f.nx*.6,az:f.az-f.nz*.6,nx:-f.nx,nz:-f.nz},t-.27,t+.27,-.06,-.03,0,FH0-.5,cc,'tbe',!!b.x);col(q[0]-.29,q[0]+.29,q[2]-.29,q[2]+.29,0,FH0)}
   for(const[t,ti,s,nb]of[[0,0,1,pv],[L,iL,-1,nx]])if(!(nb&&nb.front)){const a=EP(f,t,0,0),d=EP(inF,ti,0,0);zq('zpaint',a,d,[d[0],FH0,d[2]],[a[0],FH0,a[2]],[0,0,D/4,FH0/4],sideC,[(a[0]+d[0])/2-f.ux*s,FH0/2,(a[2]+d[2])/2-f.uz*s])}}
  else if(e.front&&ty!=='inst'&&ty!=='low'){const r=Math.floor(zh(cx,cz+i,9)*8)/8;
   if(ty==='office')zface('zwin',f,0,L,.02,0,FH0,WHITE,0,[0,0,L/3.6*.25,.25]);else zUnits(f,L,FH0,i,.35)}
  else if(e.front&&ty==='low'&&!work)zUnits(f,L,FH0,i,.88);
  else{zface(ty==='low'?wl:'zpaint',f,0,L,0,0,FH0,ty==='low'?wlc:sideC,u0);
   if(work&&e.front){const n=Math.max(1,Math.round(L/11));for(let k=0;k<n;k++){const tc=(k+.5)*L/n,w=Math.min(4,L/n-.6);zface('zfront',f,tc-w/2,tc+w/2,.03,0,FH0,WHITE,0,frontUV(1,6+(zh(cx+k,cz,27)<.3?1:0)));ebox('zmetal',f,tc-w/2-.3,tc+w/2+.3,0,1.1,FH0,FH0+.07,wmC.clone().multiplyScalar(.9))}}
   if(!e.party&&L>3&&lv>=2&&(ty==='apt'||ty==='inst'||ty==='tower'||(ty==='low'&&!work))){const nb=Math.max(1,Math.round(L/3.4)),u=Math.floor(R(i+50)*4),s2=ty==='inst'?2:0;zface('zwin',f,0,L,.02,0,FH0,WHITE,0,[u,.75-s2*.25,u+nb*.25,1-s2*.25])}}
  // ---------- upper storeys ----------
  if(lv<2){if(!e.party&&!e.front&&L>2.5&&!work){const nb=Math.max(1,Math.round(L/3.6));zface('zwin',f,0,L,.02,0,FH0,WHITE,0,[R(i)*4|0,.75,(R(i)*4|0)+nb*.25,1])}return}
  const shopUnits=ty==='shop'&&e.front,nu=shopUnits?Math.max(1,Math.round(L/4.2)):1,uw=L/nu;
  for(let k=0;k<nu;k++){const t0=k*uw,t1=t0+uw,ur=zh(cx+k*3.1,cz+i,11),m=shopUnits?(ur<.45?'ztile':ur<.8?'zmos':'zpaint'):e.party?'zpaint':wm,
    c=work?wmC:shopUnits?zcol(m,zh(cx+k,cz+i,12)):e.party?sideC:wc;
   zface(work?'zmetal':m,f,t0,t1,0,FH0,H,c,u0);
   if(e.party||(!e.front&&ty==='shop'&&L<3))continue;
   const sty=winStyle(e),bayW=sty===3?3.6:sty===1?uw:3.4,nb=Math.max(1,Math.round((t1-t0)/bayW)),bw=(t1-t0)/nb,back=!e.front&&ty==='shop';
   for(let fl=1;fl<lv;fl++){const y=FH0+(fl-1)*FF;
    if(back&&zh(cx+fl,cz+k,13)<.5)continue;
    zface('zwin',f,t0,t1,.02,y,y+FF,WHITE,0,[Math.floor(zh(cx+fl,cz+k+i,14)*4),.75-sty*.25,Math.floor(zh(cx+fl,cz+k+i,14)*4)+nb*.25,1-sty*.25]);
    // ledge at the floor line (cast shadow + edge for the eye)
    if(sty!==3&&(e.front||ty==='apt'||ty==='inst'))ebox(m,f,t0,t1,0,sty===2?.12:.08,y-.1,y+.05,c.clone().multiplyScalar(.97),'eb');
    if(sty===3){ebox('zpaint',f,t0,t1,0,.06,y-.08,y+.04,C(0xa7adb2),'eb');continue}
    for(let w=0;w<nb;w++){const tc=t0+(w+.5)*bw,r=zh(tc+cx,y+cz,15),sc=FF/3.2,[ww,wy0,wy1]=sty===1?[bw*.72,.9*sc,2.55*sc]:sty===2?[bw*.92,.95,2.45]:[bw*.5,.95*sc,2.3*sc],q=EP(f,tc,0,0),ry=Math.atan2(e.nx,e.nz);
     if(sty===2)continue;
     // window surround: jambs, head and a deep sill standing proud of the wall, so the glass reads as set into the facade
     if(e.front||ty==='apt'){const fc=c.clone().lerp(WHITE,.3),y0=y+wy0,y1=y+wy1;
      // instanced boxes (centre x,z, base y, rot, size along, size up, depth, colour): merged geometry here cost ~700 MB of heap city-wide
      // one instance per window (centre x,z, sill-line y, rot, width, height, colour); the frame mesh scales with the opening
      const q=EP(f,tc,0,0);ZFR.push([q[0],q[2],y0,ry,ww,y1-y0,fc.getHex()])}
     if((ty==='shop'&&e.front&&r<.55)||(ty==='apt'&&r<.6)||(sty===0&&r<.35))ZCAGE.push([q[0],q[2],y+(wy0+wy1)/2,ry,ww+.12,wy1-wy0+.12,.32+(r*7%1)*.12,ZCAGEC[Math.floor(zh(cx,cz,16+k)*ZCAGEC.length)]]);
     else ZHOOD.push([q[0],q[2],y+wy1+.1,ry,ww+.35,c.getHex()]);
     if(r>.62&&(fl<8||ty!=='tower')){const tA=tc+(r>.8?1:-1)*(ww/2+.45);if(tA>t0+.3&&tA<t1-.3){const qa=EP(f,tA,.2,0);ACU.push([qa[0],qa[2],y+.35,ry])}}}}
   // pilasters between shop units + top cornice per unit
   if(shopUnits){if(k>0)ebox(m,f,t0-.14,t0+.14,0,.14,FH0,H+.6,c.clone().multiplyScalar(.95),'b');ebox(m,f,t0,t1,0,.2,H-.25,H,c.clone().multiplyScalar(.9),'eb')}
   // rain pipe down side and back walls
   else if(!e.front&&!work&&L>5){const t=L*(.2+.6*zh(cx,cz+i,28));ebox('zpaint',f,t-.05,t+.05,0,.11,.3,H,C(zh(cx,cz,29)<.5?0x8d9296:0xbfb9ab),'tb')}}
  // tower: stacked balconies on the street sides; inst: open corridor on the long sides
  if((ty==='tower'&&e.front&&L>6)||(ty==='inst'&&L>12&&(e.front||L>25))){const nb=Math.max(1,Math.round(L/3.4)),bw=L/nb,dep=ty==='inst'?1.9:1.05;let s=-1;
   const on=w=>ty==='inst'||zh(cx+w,cz+i,17)<.6;
   for(let w=0;w<=nb;w++){if(w<nb&&on(w)){if(s<0)s=w;continue}if(s<0)continue;const t0=s*bw+.05,t1=w*bw-.05;s=-1;
    for(let fl=1;fl<lv;fl++){const y=FH0+(fl-1)*FF;ebox(wm,f,t0,t1,0,dep,y-.16,y,wc.clone().multiplyScalar(.95),'e');ebox(wm,f,t0,t1,dep-.12,dep,y,y+1.05,wc,'eb');ZDET=true;for(const[t,sg]of[[t0,-1],[t1,1]])zq(wm,EP(f,t,0,y),EP(f,t,dep,y),EP(f,t,dep,y+1.05),EP(f,t,0,y+1.05),[0,y/2.4,dep/2.4,(y+1.05)/2.4],wc.clone().multiplyScalar(.9),EP(f,t-sg,dep/2,y+.5));ZDET=false}
    if(ty==='inst')for(let t=t0;t<=t1+.01;t+=Math.max(3,(t1-t0)/Math.max(1,Math.round((t1-t0)/4)))){const q=EP(f,Math.min(t,t1-.2),dep-.2,0);box(q[0]-.2,q[0]+.2,0,FH0,q[2]-.2,q[2]+.2,wc,'plain')}}}
  // office: vertical aluminium fins
  if(ty==='office'&&e.front){const n=Math.max(1,Math.round(L/7.2));for(let w=0;w<=n;w++){const t=Math.min(L-.1,Math.max(.1,w*L/n));ebox('zpaint',f,t-.1,t+.1,0,.4,FH0,H,C(0xc9ced2),'b')}}
  // horizontal signs on the arcade beam, vertical blade signs on shop units
  if(e.front&&(ty==='shop'||ty==='apt'||(ty==='tower'&&arc))){const nu2=Math.max(1,Math.round(L/4.2)),uw2=L/nu2;for(let k=0;k<nu2;k++){const r=zh(cx+k*1.7,cz-i,18);if(r<.15)continue;const ii=Math.floor(r*997)%16,cc=ii%2,rr=Math.floor(ii/2),v1=1-(512+rr*64)/1024;
    if(!east)quadOut('sign',[EP(f,k*uw2+.15,.26,FH0+.12),EP(f,(k+1)*uw2-.15,.26,FH0+.12),EP(f,(k+1)*uw2-.15,.26,FH0+1.25),EP(f,k*uw2+.15,.26,FH0+1.25)],EP(f,k*uw2+uw2/2,-1,FH0),[cc*.5,v1-.0625,cc*.5+.5,v1],WHITE);
    if(!east&&lv>=2&&r>.25){const t=k*uw2+(r>.6?.35:uw2-.35),sx=EP(f,t,.2,0),kk=Math.floor(r*31)%16,top=Math.min(H-.5,FH0+FF*(r>.9?3:2)+.2),uv=[kk/16,.5,(kk+1)/16,1];if(top>FH0+3){const p0q=[sx[0],FH0+1.5,sx[2]],p1q=[sx[0]+e.nx*1.2,FH0+1.5,sx[2]+e.nz*1.2],p2q=[p1q[0],top,p1q[2]],p3q=[sx[0],top,sx[2]];quad('sign',p0q,p1q,p2q,p3q,uv,WHITE);quad('sign',p1q,p0q,p3q,p2q,uv,WHITE)}}}}
 });
 // ---------- roof: parapet with coping, roof slab, sheds, tanks, machine rooms ----------
 // workshops with a plain four-sided plan get a low gable roof of coloured sheet
 let gab=false;if(work&&lv<=2){const q=p0.filter((v,k)=>{const a=p0[(k-1+p0.length)%p0.length],c=p0[(k+1)%p0.length],l1=Math.hypot(v[0]-a[0],v[1]-a[1])||1,l2=Math.hypot(c[0]-v[0],c[1]-v[1])||1;return l1>.2&&Math.abs((v[0]-a[0])*(c[1]-v[1])-(v[1]-a[1])*(c[0]-v[0]))/(l1*l2)>.12});
  if(q.length===4&&Math.abs(Math.abs(pArea(q))-A)<A*.03){const ln=k=>Math.hypot(q[(k+1)%4][0]-q[k][0],q[(k+1)%4][1]-q[k][1]),o=ln(0)+ln(2)>=ln(1)+ln(3)?0:1,Q=[0,1,2,3].map(k=>q[(k+o)%4]),wd=(Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1])+Math.hypot(Q[0][0]-Q[3][0],Q[0][1]-Q[3][1]))/2,hR=H+Math.min(4,wd*.13),md=(a,c)=>[(a[0]+c[0])/2,hR,(a[1]+c[1])/2],P3=v=>[v[0],H,v[1]],r0=md(Q[0],Q[3]),r1=md(Q[1],Q[2]),lo=[cx,H-9,cz],rc=C(pick([0x7fa3bb,0x8fa99a,0xd5d8d6,0x9c6f5e,0x6f8fae])),l=Math.hypot(r1[0]-r0[0],r1[2]-r0[2]);
   if(wd<45){gab=true;zq('zmetal',P3(Q[0]),P3(Q[1]),r1,r0,[0,0,l/2,wd/4],rc,lo);zq('zmetal',P3(Q[2]),P3(Q[3]),r0,r1,[0,0,l/2,wd/4],rc.clone().multiplyScalar(.96),lo);
    for(const[a,c,r]of[[Q[1],Q[2],r1],[Q[3],Q[0],r0]]){const t=r;zq('zmetal',P3(a),P3(c),t,t,[0,0,wd/2,1],wmC,[cx,H,cz])}}}}
 ZDET=!!b.x;const pc=ty==='office'?C(0xb8bcbf):wc.clone().multiplyScalar(.93),ph=ty==='office'?1.3:1.05;
 if(!gab)E.forEach(e=>{if(!e)return;zface(ty==='office'?'zpaint':wm,e.f,0,e.L,0,H,H+ph,pc);ebox(ty==='office'?'zpaint':wm,e.f,-.05,e.L+.05,-.18,.06,H+ph,H+ph+.08,pc.clone().multiplyScalar(1.04),'eb');
  // inner face of the parapet
  if(e.L>.6)zq('zpaint',EP(e.f,.1,-.17,H),EP(e.f,e.L-.1,-.17,H),EP(e.f,e.L-.1,-.17,H+ph),EP(e.f,.1,-.17,H+ph),[0,0,e.L/4,ph/4],pc.clone().multiplyScalar(.85),EP(e.f,e.L/2,0,H+ph/2))});
 ZDET=false;if(!gab){if(work)zRidges(p0,H,C(pick([0x7fa3bb,0x8fa99a,0xd5d8d6,0x9c6f5e,0xb9bfc0])));
  // waterproofing: green or grey PU paint, bare cement, tiles
  else fillPoly(p0,H,'roof',C(pick([0x86a892,0x7d9f8c,0xb4b3ad,0xa8a69f,0xc2bdb1,0xa98f80])))}
 const li=longest(p0),eL=E[li];
 if(eL&&!gab){const f=eL.f,dep=Math.min(14,Math.sqrt(A)*.9);
  if(ty==='shop'){const fe=E.filter(e=>e&&e.front);for(const e of(fe.length?fe:[eL])){const nu=Math.max(1,Math.round(e.L/4.2)),uw=e.L/nu;for(let k=0;k<nu;k++){const r=zh(cx+k*2.3,cz+e.L,19);if(r<.45){// stair head (樓梯間) with a little sheet roof on the other units
     if(r<.3&&lv>=3&&A>45){const d=Math.min(dep*.5,4),q=zBlock(wm,e.f,p0,k*uw+.3,k*uw+Math.min(uw-.3,3),d,d+3.4,H,2.6,wc.clone().multiplyScalar(.95));if(q)ebox('zpaint',e.f,k*uw+.15,k*uw+Math.min(uw-.15,3.15),-q[1]-.1,-q[0]+.35,H+2.6,H+2.72,C(0xb5b2aa),'',false)}continue}
    zShed(e.f,p0,k*uw+.12,(k+1)*uw-.12,.6+r*1.2,.6+r*1.2+Math.min(7,dep*.6),H,2.5+r*.4,C(pick([0xc9ced1,0x8fa6b6,0x5b84a8,0xd2d4cf,0xa8b0a0])))}}}
  else if(ty==='apt'||ty==='low'){if(A>60){const n=A>300?2:1;for(let k=0;k<n;k++){const r=zh(cx,cz,20+k);if(r<.35)continue;const t0=eL.L*(k/n)+.6,t1=eL.L*((k+1)/n)-.6;if(t1-t0>2.5)zShed(f,p0,t0,t1,.8,.8+Math.min(8,dep*.5),H,2.5,C(pick([0xc9ced1,0x8fa6b6,0x5b84a8,0xd2d4cf])))}}}
  else{// machine room / stair housing, set back from the longest edge
   const t0=eL.L*.3,t1=eL.L*.7;if(t1-t0>3)zBlock(ty==='office'?'zpaint':wm,f,p0,t0,t1,dep*.25,dep*.55,H,3.3,pc)}}
 if(A>40&&!gab){const n=A>300?2:1;for(let k=0;k<n;k++){const x=cx+(zh(cx,cz,30+k)-.5)*Math.min(6,Math.sqrt(A)*.4),z=cz+(zh(cx,cz,40+k)-.5)*Math.min(6,Math.sqrt(A)*.4);if(inPoly(x,z,p0))WTANK.push([x,z,H,zh(x,z,1)<.3?1:0])}}
 const p=arc?IV:p0;
 return{p,H,ty,lv}}
