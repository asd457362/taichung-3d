// ---------- street-house generator (track B) ----------
// Ordinary OSM buildings are built as Taichung typologies with real geometry instead of photo facades:
//  shop   騎樓透天店屋 2–5F: arcade with columns per unit, per-unit tile colour, one of five upper fronts per unit (zUpper), 鐵窗, signs, 頂樓鐵皮加蓋
//  apt    老公寓 4–5F: mosaic / 二丁掛 tiles, aluminium windows with 鐵窗 or 雨遮, floor ledges, roof sheds + tanks
//  tower  華廈／大樓 6F+: ribbon windows, stacked balconies with tiled parapets, arcade + shops, roof machine room
//  office 辦公／商場: curtain wall, vertical fins, spandrel ledges
//  inst   學校／機關: open corridors (slab + parapet) on the long side, ribbon windows
//  low    平房／2F 透天: residential street fronts (doors, shutters, gates), canopies; large ones are 鐵皮 workshops with gable roofs
// Type comes from OSM building tag (src/gen/bld_tags.js), storeys, footprint area and road frontage.
// Storeys that OSM doesn't map are re-estimated per tag/area (the old random 3–12 made the old town look like a CBD).
// Merged geometry for the new materials goes to ZG (meshes built in streethouse_mesh.js, after core/materials.js);
// 鐵窗 cages and 雨遮 hoods are instanced and only drawn near the camera; existing materials (shop/sign/plain/roof) use core quad().
let ZDET=false;const ZFU=[];// ZFU: street-front units [left corner x, z, foot y, normal x, z, width, height, kind 0–23, wall colour r, g, b, room depth 0–1, arcade depth in metres (0 = none, negative = scooters stand in it)], drawn as real geometry near the camera by gen/shopfronts.js
const ZG={},ZTS={ztile:2.4,zmos:1.2,zpaint:4,zmetal:2,zfront:4},ZCAGE=[],ZHOOD=[],ZFR=[],ZPARK=[];
const zh=(x,z,k=0)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s)};
// detail parts (ledges, balconies, coping, pilasters, fins) go to 300 m cells that streethouse_mesh.js hides beyond a few hundred metres
function zgr(n,x,z){const cs=ZDET?300:GT,k=n+(ZDET?'#':'|')+Math.floor(x/cs)+','+Math.floor(z/cs);return ZG[k]||(ZG[k]=gBufs8(n))}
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
 if(det&&n[0]==='z'){const t=(t0+t1)/2,o=(o0+o1)/2,x=f.ax+f.ux*t+f.nx*o,z=f.az+f.uz*t+f.nz*o,k=n+'#'+Math.floor(x/300)+','+Math.floor(z/300);(ZBOX[k]||(ZBOX[k]=new GBuf())).push(x,y0,z,f.ux,f.uz,t1-t0,y1-y0,o1-o0,col.r,col.g,col.b);return}
 const s=ZTS[n]||1,c=EP(f,(t0+t1)/2,(o0+o1)/2,(y0+y1)/2),pd=ZDET;ZDET=det;
 zq(n,EP(f,t0,o1,y0),EP(f,t1,o1,y0),EP(f,t1,o1,y1),EP(f,t0,o1,y1),[t0/s,y0/s,t1/s,y1/s],col,c);
 if(!sk.includes('t'))zq(n,EP(f,t0,o0,y1),EP(f,t1,o0,y1),EP(f,t1,o1,y1),EP(f,t0,o1,y1),[t0/s,o0/s,t1/s,o1/s],col,c);
 if(!sk.includes('b'))zq(n,EP(f,t0,o0,y0),EP(f,t1,o0,y0),EP(f,t1,o1,y0),EP(f,t0,o1,y0),[t0/s,o0/s,t1/s,o1/s],col.clone().multiplyScalar(.8),c);
 if(!sk.includes('e'))for(const t of[t0,t1])zq(n,EP(f,t,o0,y0),EP(f,t,o1,y0),EP(f,t,o1,y1),EP(f,t,o0,y1),[o0/s,y0/s,o1/s,y1/s],col.clone().multiplyScalar(.92),c);ZDET=pd}
// footprint grid of all OSM buildings → party-wall test (row houses have no windows where they touch the neighbour)
const ZBG=new Map(),ZBX=new Map(),ZBOF=new Map();WORLD.buildings.forEach(b=>{if(b.s)return;ZBOF.set(b.p,b);const xs=b.p.map(q=>q[0]),zs=b.p.map(q=>q[1]);for(let gx=Math.floor(Math.min(...xs)/30);gx<=Math.floor(Math.max(...xs)/30);gx++)for(let gz=Math.floor(Math.min(...zs)/30);gz<=Math.floor(Math.max(...zs)/30);gz++){const k=gx+','+gz;if(!ZBG.has(k))ZBG.set(k,[]);ZBG.get(k).push(b.p);if(b.x){if(!ZBX.has(k))ZBX.set(k,[]);ZBX.get(k).push(b)}}});
function zParty(e,self){const x=e.mx+e.nx*.9,z=e.mz+e.nz*.9,L=ZBG.get(Math.floor(x/30)+','+Math.floor(z/30));return!!L&&L.some(p=>p!==self&&inPoly(x,z,p))}
// plots of one row (scripts/zone_infill.py) that touch along the whole edge: the wall behind an equally tall neighbour is never seen, so it is not built
// height of a roof: measured (b.h, scripts/zone_heights.py) or guessed from the storeys
const zTop=b=>b.h||3.6+(b.lv-1)*3.1,
// what rises out of a lower base: a tower on its podium. u = where it starts
 zUps=b=>(b.up||[]).map(([p,h,lv])=>({p,h,lv,u:zTop(b),k:'house',n:'',x:4}));
function zHidden(e,b){if(!b.x)return false;return[.08,.5,.92].every(t=>{const x=e.a[0]+(e.b[0]-e.a[0])*t+e.nx*.35,z=e.a[1]+(e.b[1]-e.a[1])*t+e.nz*.35,L=ZBX.get(Math.floor(x/30)+','+Math.floor(z/30));return!!L&&L.some(q=>q!==b&&zTop(q)>=zTop(b)-.9/* the parapet covers that much */&&q.lv<6&&b.lv<6&&inPoly(x,z,q.p))})}
// lanes that OSM lacks (world.json lots 'lane'): a wall is a street front when a lane at least ~5 m wide runs along it
const ZLG=new Map(),laneAdd=l=>{if(l.t!=='lane')return;const xs=l.p.map(q=>q[0]),zs=l.p.map(q=>q[1]),o={p:l.p,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};for(let gx=Math.floor(o.x0/60);gx<=Math.floor(o.x1/60);gx++)for(let gz=Math.floor(o.z0/60);gz<=Math.floor(o.z1/60);gz++){const k=gx+','+gz;(ZLG.get(k)||ZLG.set(k,[]).get(k)).push(o)}};[...(WORLD.lots||[]),...NLANE].forEach(laneAdd);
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
// street-front atlas (scripts/zone_front_render.mjs): 8 x 3 cells of 4 x 3.6 m; kinds 0–15 = shops, 16–23 = homes and workshops (gen/shopfront_models.js)
const frontUV=q=>[q%8/8+.0008,1-(Math.floor(q/8)+1)/3+.001,q%8/8+.1242,1-Math.floor(q/8)/3-.001];
const ZSHOPC=[0,0,0,1,2,3,4,5,6,7,8,9,10,11,12,12,13,14,15],ZHOMEC=[16,17,18,19,20,21,17,18];
const zShop=r=>ZSHOPC[Math.floor(r*ZSHOPC.length)],zHome=r=>ZHOMEC[Math.floor(r*8)];
// one street-front unit: the picture for the distance (material zfront) and a row in ZFU for the real one. dk = how deep the room behind may be
function zFront(b,f,t0,t1,h,q,col,p,corner){const la=b.fu&&b.fu[b.fu.length-1];if(la&&la.row[7]===q&&q>1&&q<16&&q!==12)q=[0,3,12,9,0,13,8,1][Math.floor(q/2)];/* no two of the same shop side by side */const u=frontUV(q),right=f.ux*f.nz-f.uz*f.nx>0,uv=right?u:[u[2],u[1],u[0],u[3]],g0=zgr('zfront',f.ax+f.ux*t0,f.az+f.uz*t0),o=g0.u.length;zface('zfront',f,t0,t1,0,0,h,col,0,uv);
 let dk=corner?.3:1;for(;dk>.12;dk-=.18){const a=EP(f,t0+.2,-3.1*dk,0),c=EP(f,t1-.2,-3.1*dk,0);if(inPoly(a[0],a[2],p)&&inPoly(c[0],c[2],p))break}
 const L=EP(f,right?t0:t1,0,0),row=[L[0],L[2],0,f.nx,f.nz,t1-t0,h,q,col.r,col.g,col.b,Math.max(.1,dk),0];ZFU.push(row);(b.fu||(b.fu=[])).push({row,u:g0.u,o,f,tc:(t0+t1)/2})}
// a mapped shop moves into a unit that was drawn as something else
function zRefit(b,f,tc,q){let m=null;for(const w of b.fu||[])if(w.f.nx*f.nx+w.f.nz*f.nz>.99&&Math.hypot(w.f.ax-f.ax,w.f.az-f.az)<7){const d=Math.abs(w.tc/w.f.L-tc/f.L);if(!m||d<m.d)m={d,w}}if(!m)return false;const{row,u,o}=m.w,A=frontUV(row[7]),B=frontUV(q);row[7]=q;for(let i=0;i<8;i+=2){u[o+i]+=B[0]-A[0];u[o+i+1]+=B[1]-A[1]}return m.w}
// how often each cell is used
// inner outline of an arcade building: every arcade front moves in by D, neighbouring walls stay where they are, corners are mitred
function zInset(p,E,D){const n=p.length,out=p.map(q=>q.slice()),ok=i=>E[i]&&E[i].front;for(let k=0;k<n;k++){let i=(k-1+n)%n,j=k;for(let s=0;s<n&&!E[i];s++)i=(i-1+n)%n;for(let s=0;s<n&&!E[j];s++)j=(j+1)%n;const a=E[i],b=E[j];if(!a||!b||!(ok(i)||ok(j)))continue;
  const da=ok(i)?D:0,db=ok(j)?D:0,det=a.nx*b.nz-a.nz*b.nx;let x,z;if(Math.abs(det)>.3){x=(-da*b.nz+db*a.nz)/det;z=(-db*a.nx+da*b.nx)/det}else{const q=ok(i)?a:b;x=-q.nx*D;z=-q.nz*D}
  const l=Math.hypot(x,z);if(l>D*2.2){x*=D*2.2/l;z*=D*2.2/l}out[k]=[p[k][0]+x,p[k][1]+z]}return out}
// one window cut out of the atlas (row 0): half a sash window for narrow openings, a whole one for wide. col 0-3 = which curtain
function zwinQ(f,t0,t1,y0,y1,k,half){const u=(k%4+.25+(half&&k&4?.25:0))/4;zface('zwin',f,t0,t1,.02,y0,y1,WHITE,0,[u+.002,.75+.25*.299,u+(half?.0625:.125)-.002,.75+.25*.717])}
// how the upper floors of shop houses look, after photos of 成功路 / 繼光街 (中區) and the streets round 柳川. All sizes in metres, one unit t0..t1 wide.
//  pier : brick piers with three tall windows, iron railing, stepped cornice, panelled parapet (1930s-50s, two or three storeys)
//  rib  : slender vertical ribs with a narrow window between each pair, small railings (1960s)
//  fin  : white front with horizontal sun-shades and a mullion (1970s)
//  balc : balconies from the third storey up, parapet or railing, many closed in with 鐵窗 or a sheet awning
//  slat : refurbished front, a white frame with upright timber-coloured slats before the glass (seen along 市政路 / 中清路)
//  box  : refurbished front, every floor a window in a deep projecting frame, the wall between them dark
//  arch : red-brick rows of the 1920s-30s: arches over the arcade, round-headed windows, pillars on the parapet (臺灣大道一段, two or three storeys)
//  clad : the old front hidden behind corrugated sheet, one small window left
//  board: the old front wrapped in a smooth new panel, a few small windows, striped lower part, lamps on arms at the top
//  wide : one broad window per floor
// How often each comes up: counted in street views of 中區 (2025), and of the main streets of 東區, 西區 and 南區, where rows with one balcony per floor are the commonest.
const ZMIX=[[['arch',.1,2,3],['pier',.07,2,3],['clad',.08,2,4],['board',.11,2,5],['balc',.15,3,5],['rib',.06,3,5],['fin',.03,3,5],['slat',.03,3,5],['box',.03,3,5]],
 [['pier',.02,2,3],['clad',.06,2,4],['board',.05,2,5],['balc',.46,3,5],['rib',.03,3,5],['fin',.03,3,5],['slat',.02,3,5],['box',.03,3,5]]];
const ZSTY=(r,lv,old)=>{for(const[n,w,a,b]of ZMIX[old?0:1]){if(lv<a||lv>b)continue;if(r<w)return n;r-=w}return'wide'};
// wall colours in the same views: weathered greys and beiges, few clean whites, now and then red-brown or dark grey
const ZLOOKC=[[0xc3bfb8,0xb0aea6,0xa9a6a2,0xd6d0c0,0xb9b4a9,0xc9bfa6,0xe6e4de,0xa19c94,0xb39a80,0x9a9b97,0xe4dcc0,0xb3aa9c,0xc4b48f,0xb9b0a4,0xcfcbc0,0x6b6e70],
 [0xcbc3b0,0xc9c5ad,0xb4b3a4,0xaaa29b,0xbfb39b,0xdedee0,0xe6e6e8,0xc3c2ba,0xa7aa98,0xb7ab96,0xb99a98,0xcfcdc6,0xa39f96,0xb8805a,0x9a6258,0xe3e4e4]];
// is this the old town (中區)? its two-storey shops have arcades too
const zOld=b=>{if(b.old===undefined)b.old=!!(CENTRAL&&CENTRAL.district&&inPoly(b.p[0][0],b.p[0][1],CENTRAL.district));return b.old};
// the look of a house: b.v = seen from the street (data/street_look.txt), b.w = number of the row it was built in (scripts/zone_look.py): houses of one row look alike
// the wall textures darken what they cover: colours judged by eye are made lighter by as much
const zEye=(h,k=1.42)=>{const c=C(h),m=(c.r+c.g+c.b)/3;if(k>1.2&&Math.max(c.r,c.g,c.b)>m*1.45){k=1.15;c.lerp(new THREE.Color(m,m,m),.18)}return c.multiplyScalar(Math.min(k,.93/Math.max(c.r,c.g,c.b)))};
function zLook(b,cx,cz){if(b.v){const[st,c]=b.v.split(' ');return{st,c:zEye(parseInt(c,16),st==='arch'?1.15:1.42),seen:true}}
 const R=k=>b.w?zh(b.w*.731,b.w*.377,k):zh(cx,cz,k),old=zOld(b),P=ZLOOKC[old?0:1];return{st:ZSTY(R(41),b.lv,old),c:zEye(P[Math.floor(R(6)*P.length)])}}
const ZSTYC={arch:[0x9a5a48,0xa2553f,0x8d5a48,0x95604c],clad:[0xaeb7b6,0x9aa3ad,0x7f9a92,0xe2e6e4,0xa4abb0],board:[0xefefec,0xe6e2d8,0x5e6266,0xc9b8a4,0x8a9a78],pier:[0xb9b1a3,0xc9c2b4,0xa9a294],rib:[0xa3937a,0xc4b49a,0xb9b4a8,0xd3c8b4],fin:[0xeeece6,0xe2e2de,0xd9dcdc],slat:[0xf0eee8,0xdcdcd8,0x8b8f90],box:[0x8d8a84,0x77797a,0xa39a8c]},ZWOOD=[0x8a6f58,0x6e5747,0xa08a70],ZBRICK=[0xb99f78,0xa67f6c,0xb08d74],ZAWN=[0x4f86b4,0x5d9a78,0xb9c4c8,0x7fa3bb];
// what is left of a wall above a round arch from t0 to t1 that springs at y0: strips between the curve and y1
function zArch(m,f,t0,t1,o,y0,y1,c,back){const n=back?8:6,r=(t1-t0)/2,H=Math.min(y1-y0-.02,r),Y=t=>y0+H*Math.sqrt(Math.max(0,1-((t-t0)/r-1)**2)),s=ZTS[m]||1;for(let i=0;i<n;i++){const a=t0+(t1-t0)*i/n,b=t0+(t1-t0)*(i+1)/n,A=EP(f,a,o,Y(a)),B=EP(f,b,o,Y(b)),uv=[a/s,y0/s,b/s,y1/s];
 zq(m,A,B,EP(f,b,o,y1),EP(f,a,o,y1),uv,c,EP(f,(a+b)/2,o-1,y0));if(back){const A2=EP(f,a,o-back,Y(a)),B2=EP(f,b,o-back,Y(b));zq(m,A2,B2,EP(f,b,o-back,y1),EP(f,a,o-back,y1),uv,c.clone().multiplyScalar(.8),EP(f,(a+b)/2,o+1,y0));zq(m,A,B,B2,A2,uv,c.clone().multiplyScalar(.7),EP(f,(a+b)/2,o-back/2,y1))}}}
function zUpper(st,f,t0,t1,y,FF,H,fl,lv,c,m,cx,cz){const W=t1-t0,ry=Math.atan2(f.nx,f.nz),h=(t,k)=>zh(t+cx,y+cz,k),Fr=(t,w,y0,y1,col)=>{const q=EP(f,t,0,0);ZFR.push([q[0],q[2],y0,ry,w,y1-y0,col])},cage=(t,w,y0,y1,d,o,col)=>{const q=EP(f,t,o,0);ZCAGE.push([q[0],q[2],(y0+y1)/2,ry,w,y1-y0,d,col])},D=c.clone().multiplyScalar(.9);
 if(st==='pier'){const br=C(ZBRICK[Math.floor(zh(cx+t0,cz,43)*3)]),n=W>5?4:3,a=t0+.5,w=(t1-.5-a)/n,ww=w*.66,y0=y+.5,y1=y+FF-.45;for(const t of[t0+.24,t1-.24])ebox('ztile',f,t-.24,t+.24,0,.13,y+.1,y+FF-.2,br,'b');
  for(let i=0;i<n;i++){const t=a+(i+.5)*w;zwinQ(f,t-ww/2,t+ww/2,y0,y1,Math.floor(h(t,44)*8),true);Fr(t,ww,y0,y1,c.getHex())}
  ebox(m,f,t0,t1,0,.24,y-.12,y+.02,c,'');ebox(m,f,t0,t1,0,.14,y+.02,y+.12,D,'');cage(t0+W/2,W-1.02,y+.12,y+.98,.2,.02,0x6a4a3a);
  if(fl===lv-1){ebox(m,f,t0,t1,0,.3,H-.12,H+.02,c,'');ebox(m,f,t0,t1,0,.42,H+.02,H+.12,D,'');for(let i=0;i<3;i++){const p=t0+.35+(W-.7)*i/3,q=t0+.35+(W-.7)*(i+1)/3;ebox('zpaint',f,p+.1,q-.1,.0,.05,H+.36,H+.86,br.clone().lerp(c,.35),'')}for(const t of[t0+.17,t1-.17])ebox(m,f,t-.17,t+.17,-.02,.14,H+.1,H+1.36,c,'')}return}
 if(st==='arch'){const n=W>5.2?4:3,a=t0+.42,w=(t1-.42-a)/n,ww=w*.6,y0=y+.6,y1=y+FF-.75,lt=C(0xc9bca6);
  for(let i=0;i<n;i++){const t=a+(i+.5)*w;zwinQ(f,t-ww/2,t+ww/2,y0,y1,Math.floor(h(t,44)*8),true);zArch(m,f,t-ww/2,t+ww/2,.03,y1-ww/2,y1+.02,c);ebox('zpaint',f,t-ww/2-.08,t+ww/2+.08,0,.14,y0-.12,y0,lt,'')}
  for(const t of[t0+.17,t1-.17])ebox(m,f,t-.17,t+.17,0,.16,y,H+(fl===lv-1?1.55:0),c,'b');ebox('zpaint',f,t0,t1,0,.2,y-.1,y+.06,lt,'');
  if(fl===lv-1){ebox('zpaint',f,t0,t1,0,.26,H-.2,H-.02,lt,'');ebox('zpaint',f,t0,t1,-.05,.2,H+1.05,H+1.2,lt,'');for(const t of[t0+.17,t1-.17])ebox('zpaint',f,t-.24,t+.24,-.1,.24,H+1.55,H+1.68,lt,'')}return}
 if(st==='clad'){const wn=W*.42,t=t0+W*(.35+.3*h(t0,53));zface('zmetal',f,t0+.05,t1-.05,.16,y,fl===lv-1?H+1.1:y+FF,c);for(const q of[t0+.05,t1-.05])ebox('zmetal',f,q-.04,q+.04,0,.19,y,fl===lv-1?H+1.14:y+FF,D,'');
  if(h(t0,54)<.75){zface('zwin',f,t-wn/2,t+wn/2,.18,y+1,y+2.1,WHITE,0,[.02,.78,.12,.92]);Fr(t,wn,y+1,y+2.1,0xd8dadb);ZFR[ZFR.length-1][0]+=f.nx*.17;ZFR[ZFR.length-1][1]+=f.nz*.17}return}
 if(st==='board'){const top=fl===lv-1?H+1.15:y+FF,dk=c.r+c.g+c.b<1?C(0xb9b4a9):C(0x4c4f52);zface('zpaint',f,t0+.06,t1-.06,.3,y,top,c);for(const q of[t0+.06,t1-.06])ebox('zpaint',f,q-.05,q+.05,0,.34,y,top,D,'');
  if(fl===1&&h(t0,55)<.5){const n=Math.max(6,Math.round(W/.42));for(let i=0;i<n;i++){const t=t0+.12+(W-.24)*(i+.25)/n;ebox('zpaint',f,t,t+(W-.24)*.5/n,.3,.36,y+1.3,y+FF-.05,dk,'')}}
  else for(const q of[.3,.7]){const t=t0+W*q,wn=W*.24;zface('zwin',f,t-wn/2,t+wn/2,.32,y+1.15,y+2.45,WHITE,0,[.02,.78,.12,.92]);for(const s of[t-wn/2-.05,t+wn/2])ebox('zpaint',f,s,s+.05,.3,.38,y+1.1,y+2.5,dk,'');ebox('zpaint',f,t-wn/2-.05,t+wn/2+.05,.3,.42,y+1.08,y+1.15,dk,'')}
  if(fl===lv-1){ebox('zpaint',f,t0,t1,0,.38,H+1.15,H+1.23,D,'');for(const q of[.25,.75]){const t=t0+W*q;ebox('zpaint',f,t-.03,t+.03,.3,1.05,H+1.3,H+1.35,C(0x55585a),'');ebox('zpaint',f,t-.14,t+.14,.95,1.15,H+1.22,H+1.34,C(0x55585a),'')}}return}
 if(st==='rib'){const n=Math.max(3,Math.round(W/.86)),w=W/n;for(let i=0;i<n;i++){const t=t0+(i+.5)*w,ww=w-.3;zwinQ(f,t-ww/2,t+ww/2,y+.75,y+FF-.5,Math.floor(h(t,44)*8),true);Fr(t,ww,y+.75,y+FF-.5,D.getHex());if(fl>0)cage(t,ww+.1,y+.72,y+1.4,.2,.0,0x34322f)}
  if(fl===1)for(let i=0;i<=n;i++){const t=Math.min(t1-.08,Math.max(t0+.08,t0+i*w));ebox(m,f,t-.08,t+.08,0,.24,y+.1,H+.75,c,'')}ebox(m,f,t0,t1,0,.1,y-.12,y+.1,D,'');return}
 if(st==='fin'){zface('zwin',f,t0+.2,t1-.2,.02,y,y+FF,WHITE,0,[Math.floor(h(t0,14)*4)/4,.25,Math.floor(h(t0,14)*4)/4+.25*Math.max(1,Math.round(W/3.4)),.5]);const n=Math.round(FF/.46);for(let i=fl===1?3:0;i<n;i++){/* the lowest ones leave room for the shop sign */const v=y+i*FF/n;ebox('zpaint',f,t0+.2,t1-.2,.0,.46,v,v+.07,c,'')}
  if(fl===1){for(const t of[t0+.11,t1-.11])ebox('zpaint',f,t-.11,t+.11,0,.52,y,H+.12,c,'');ebox('zpaint',f,t0+W/2-.06,t0+W/2+.06,0,.4,y,H,D,'')}return}
 if(st==='slat'){const wd=C(ZWOOD[Math.floor(zh(cx+t0,cz,52)*3)]),a=t0+.32,e=t1-.32;zface('zwin',f,a,e,.02,y+.25,y+FF-.2,WHITE,0,[Math.floor(h(t0,14)*4)/4,.075,Math.floor(h(t0,14)*4)/4+.25*(e-a)/3.6,.25]);ebox('zpaint',f,t0,t1,0,.3,y-.14,y+.16,c,'');
  if(fl===1){for(const t of[t0+.16,t1-.16])ebox('zpaint',f,t-.16,t+.16,0,.42,y,H+.3,c,'');ebox('zpaint',f,t0,t1,0,.42,H-.25,H+.3,c,'');const part=h(t0,53),b0=part<.4?a:part<.7?a+(e-a)*.4:a,b1=part<.7?e:a+(e-a)*.6,n=Math.max(4,Math.round((b1-b0)/.3));for(let i=0;i<n;i++){const t=b0+(i+.5)*(b1-b0)/n;ebox('zpaint',f,t-.035,t+.035,.2,.36,y+.3,H-.3,wd,'')}}return}
 if(st==='box'){const wh=C([0xf1efe9,0xe4e2dc,0x5b5e60][Math.floor(zh(cx+t0,cz,54)*3)]),sh=(h(t0,55)-.5)*W*.12,a=t0+W*.14+sh,e=t1-W*.14+sh,y0=y+.55,y1=y+FF-.35;zface('zwin',f,a,e,.02,y0,y1,WHITE,0,[Math.floor(h(t0,14)*4)/4,.08,Math.floor(h(t0,14)*4)/4+.25*Math.min(1,(e-a)/3.6),.245]);
  for(const[p,q,u,v]of[[a-.14,e+.14,y0-.14,y0],[a-.14,e+.14,y1,y1+.14],[a-.14,a,y0,y1],[e,e+.14,y0,y1]])ebox('zpaint',f,p,q,0,.55,u,v,wh,'');if(fl===lv-1)ebox('zpaint',f,t0,t1,0,.12,H-.05,H+.22,wh,'');return}
 // balc
 const sol=zh(cx+t0,cz,45)<.6,dp=.95,a=t0+.12,e=t1-.12,cl=h(t0,46),ww=W*.72,t=t0+W/2;zface('zwin',f,t0,t1,.02,y,y+FF,WHITE,0,[Math.floor(cl*37)%4/4,.5,Math.floor(cl*37)%4/4+.25,.75]);Fr(t,ww,y+.9*FF/3.2,y+2.55*FF/3.2,D.getHex());
 ebox(m,f,a,e,0,dp,y-.14,y+.02,c,'');if(sol){ebox(m,f,a,e,dp-.1,dp,y+.02,y+.95,c,'');for(const s of[a,e-.1])ebox(m,f,s,s+.1,0,dp-.1,y+.02,y+.95,D,'');ebox('zpaint',f,a-.03,e+.03,dp-.14,dp+.04,y+.95,y+1.02,C(0xd9d5ca),'')}else cage(t,e-a,y,y+1.0,.92,.02,[0xd9dcd8,0x5a5e60,0x5f7f6a][Math.floor(cl*61)%3]);
 if(cl<.38){cage(t,e-a,y+(sol?1.0:.02),y+FF-.16,dp-.03,.02,ZCAGEC[Math.floor(cl*97)%6]);if(cl<.2)ebox('zmetal',f,a-.1,e+.1,0,dp+.35,y+FF-.24,y+FF-.17,C(ZAWN[Math.floor(cl*211)%4]),'')}
 else if(cl<.6){ebox('zmetal',f,a-.05,e+.05,0,dp+.3,y+FF-.32,y+FF-.26,C(ZAWN[Math.floor(cl*211)%4]),'');const q=EP(f,t1-.55,.2,0);ACU.push([q[0],q[2],y+.2,ry])}}
// how a tower (6 storeys up) is dressed, after street views of 中清路, 五權路 and 臺灣大道. Colours: wall, trim, base (the lowest two storeys)
//  tile  : beige or brown 二丁掛, groups of solid balconies (1980s-90s)
//  band  : pale bands running round every floor, darker wall between the windows (1970s-80s)
//  brick : red-brown tiles, strong upright piers and a cornice every few floors, bay windows (1990s)
//  grid  : white or grey frame in front of a dark wall, two storeys to a field (2000s on)
//  glass : pale stone with balconies behind glass, dark recesses, an open frame on the roof (2010s on)
const ZSEENT={band:'band',rib:'band',grid:'grid',slat:'grid'};
function zTower(R,lv,wc,b){if(b&&b.v){const L=zLook(b,0,0),st=ZSEENT[L.st]||'tile';return{st,m:st==='band'?'zmos':st==='grid'?'zpaint':'ztile',wall:L.c,trim:C(st==='grid'?0xe9e5dc:0xd9d5ca),base:L.c.clone().multiplyScalar(.8)}}const r=R(52),k=Math.floor(R(53)*4),P=(w,t,b,o)=>({wall:C(w[k%w.length]),trim:C(t[k%t.length]),base:C(b[k%b.length]),...o});
 if(r<.26)return{st:'tile',wall:wc.clone(),trim:C(0xe0dcd0),base:wc.clone().multiplyScalar(.86)};
 if(r<.44)return P([0x9d9184,0x8f959a,0xa88f78,0x9aa39b],[0xf0ede4,0xe6e6e2,0xefe4d2],[0x8b857c,0x7f8488],{st:'band',m:'zmos'});
 if(r<.6)return P([0xb0806a,0xa67a66,0xbd9070,0x9c7c6a],[0xe8dcc6,0xd9cfbd],[0x8b8178,0x6f665f],{st:'brick',m:'ztile'});
 if(r<(lv>=12?.8:.76))return P([0x6d7175,0x7c746b,0x8c8f90,0x5f666c],[0xf2f1ec,0xe9e5dc,0xd9dcde],[0x5a5d5f,0x6b655e],{st:'grid',m:'zpaint'});
 return P([0xe7e2d8,0xdcdcd9,0xd3cabd,0xeceae5],[0xf4f3ef,0xc9c2b6,0x5e6265],[0x74706a,0x8d857a,0x55585a],{st:'glass',m:'zpaint'})}
// offices: six in ten have stone piers and bands with ribbon windows between, the rest are glass from pavement to roof
function zOffice(R){const k=Math.floor(R(53)*4),g=R(54)<.6;return{of:1,st:g?'grid':'band',m:g?'zpaint':'zmos',wall:C([0x6d7175,0x7f7a72,0x8d9396,0x6a625a][k]),trim:C([0xd9d5cb,0xe9e7e1,0xc4b8a6,0xb9bfc3][k]),base:C([0x5d5f61,0x7b7268,0x6a6d6f,0x83786b][k])}}
const ZGLASS=[0xffffff,0xd8f2ea,0xf2ddc2,0xc9d6ea];
// glass offices: stone base with piers, posts at the corners and a closed band at the top, so the curtain wall has an edge
function zGlassDress(f,L,y0,FF,H,cx,cz){const st=C([0x8b8780,0x6c6f72,0xa89c8c][Math.floor(zh(cx,cz,55)*3)]),al=C(0xc9ced2),n=Math.max(1,Math.round(L/7.2)),y1=y0+FF;for(let w=0;w<=n;w++){const t=Math.min(L-.35,Math.max(.35,w*L/n));ebox('zpaint',f,t-.35,t+.35,0,.55,0,y1,st,'')}
 ebox('zpaint',f,0,L,0,.7,y1-.15,y1+.55,st,'');for(const t of[.25,L-.25])ebox('zpaint',f,t-.25,t+.25,0,.45,y1,H+1.3,al,'');ebox('zpaint',f,0,L,0,.34,H-.5,H+1.35,al,'');for(let y=y1+FF*4;y<H-FF*2;y+=FF*4)ebox('zpaint',f,0,L,0,.3,y-.35,y+.1,al,'')}
// things on big flat roofs: solar panels on a steel frame, plant with ducts, pipes. fr = edge frame, all tests against the outline
function zRoof(f,L,p,H,A,ty,cx,cz){const ins=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].every(([t,s])=>{const q=EP(f,t,-s,0);return inPoly(q[0],q[2],p)}),R=k=>zh(cx+k*3.1,cz,61);
 for(let k=0;k<Math.min(3,Math.floor(A/260)+1);k++){const w=Math.min(9,L*.4),t=1+(L-w-2)*R(k),s=1.6+R(k+9)*Math.min(12,A/L*.45);if(ty!=='office'&&R(k+4)<.4&&ins(t,t+w,s,s+3.6)){const c=C(0x26364d);for(let r=0;r<2;r++)ebox('zpaint',f,t,t+w,-s-r*1.85-1.75,-s-r*1.85,H+2.2+r*.22,H+2.28+r*.22,c,'');for(const a of[t+.3,t+w/2,t+w-.3])for(const o of[s+.2,s+3.3])ebox('zpaint',f,a-.05,a+.05,-o-.1,-o,H,H+2.3,C(0xb4b8ba),'')}
  else if((ty==='office'||ty==='tower'||ty==='inst')&&ins(t,t+5,s,s+3)){const c=C([0xbfc4c6,0xa9aeb0,0xd3d2cb][Math.floor(R(k+20)*3)]);ebox('zpaint',f,t,t+2.2,-s-1.8,-s,H+.25,H+1.9,c,'');ebox('zpaint',f,t+2.6,t+4.8,-s-1.8,-s,H+.25,H+1.7,c,'');ebox('zmetal',f,t+.6,t+4.9,-s-2.8,-s-2.2,H+.5,H+1.05,C(0xc6cbcd),'')}
  else if(ins(t,t+w,s,s+.4)){for(const o of[0,.22])ebox('zpaint',f,t,t+w,-s-o-.1,-s-o,H+.12,H+.22,C(0xc9cbc8),'')}}}
// wall colour of a plot seen from far away (core/chunks.js), so that a tower does not change colour when its real walls appear
function zFarCol(b,cx,cz){const K=!b.u&&b.r?zLook(b,cx,cz):null;if(b.lv<6)return K&&b.lv>1?K.c.multiplyScalar(.78):null;const R=k=>zh(cx,cz,k),T=zTower(R,b.lv,zcol(R(5)<.75?'ztile':'zmos',R(6)),b);return T.wall.lerp(T.trim,T.st==='tile'?.05:T.st==='brick'?.15:.42)}
// the parts of a tower that stand out from one street wall. y0 = floor of the second storey
function zDress(T,b,f,L,y0,FF,H,lv,wm,cx,cz,i){const n=Math.max(1,Math.round(L/3.4)),bw=L/n,h=(a,k)=>zh(cx+a,cz+i,k),D=T.trim.clone().multiplyScalar(.9),ry=Math.atan2(f.nx,f.nz),st=T.st,put=(m,t0,t1,o,a,c,d=0)=>ebox(m,f,t0,t1,d,o,a[0],a[1],c,''),
  cage=(t0,t1,y,dp,k)=>{const q=EP(f,(t0+t1)/2,.02,0);ZCAGE.push([q[0],q[2],y+1.1+(FF-1.28)/2,ry,t1-t0,FF-1.28,dp,ZCAGEC[Math.floor(k*300)%6]])};
 const fr=[];/* offices have none */for(let w=T.of?n:0;w<n;){const m=h(w,17)<.6?Math.min(n-w,h(w,56)<.5?2:3):0;if(m)fr.push([w,w+m]);w+=m+1}// runs of bays with balconies
 put(wm==='ztile'?'zpaint':wm,0,L,.22,[y0-.25,y0+.12],T.trim);// moulding between the base and the shaft
 if(st==='band'){for(let fl=1;fl<lv;fl++){const y=y0+(fl-1)*FF;put('zpaint',0,L,.3,[y-.12,y+.82],T.trim)}for(const[a,c]of fr)for(let fl=1;fl<lv;fl++){const y=y0+(fl-1)*FF,k=h(a*7+fl,50);put('zpaint',a*bw+.1,c*bw-.1,1.15,[y-.12,y+.95],T.trim,.3);if(k<.2)cage(a*bw+.12,c*bw-.12,y,1.05,k)}}
 else if(st==='brick'){const bay=w=>fr.some(q=>w===q[0]);for(let w=0;w<=n;w++){const t=Math.min(L-.24,Math.max(.24,w*bw));put(wm,t-.24,t+.24,.42,[y0,H+.9],T.wall)}
  for(let w=0;w<n;w++)if(bay(w)){const a=w*bw+.4,c=(w+1)*bw-.4;for(let fl=1;fl<lv;fl++){const y=y0+(fl-1)*FF;put('zpaint',a,c,.85,[y-.1,y+.78],T.trim);put('zpaint',a,c,.85,[y+FF-.62,y+FF-.42],T.trim);zface('zwin',f,a,c,.72,y+.78,y+FF-.62,WHITE,0,[Math.floor(h(w*3+fl,57)*4)/4+.013,.25+.25*.3,Math.floor(h(w*3+fl,57)*4)/4+.237,.25+.25*.73]);for(const t of[a,c-.09])put('zpaint',t,t+.09,.78,[y+.78,y+FF-.62],D)}}
  else for(let fl=1;fl<lv;fl++)put(wm,w*bw+.24,(w+1)*bw-.24,.12,[y0+(fl-1)*FF+.62,y0+(fl-1)*FF+.8],D);
  for(let fl=5;fl<lv;fl+=5)put('zpaint',0,L,.62,[y0+fl*FF-FF-.16,y0+fl*FF-FF+.1],T.trim)}
 else if(st==='grid'){for(let w=0;w<=n;w++){const t=Math.min(L-.14,Math.max(.14,w*bw)),big=w%2===0||w===n;put('zpaint',t-(big?.2:.09),t+(big?.2:.09),big?.7:.4,[y0,H+.35],T.trim)}for(let fl=1;fl<=lv;fl++){const y=y0+(fl-1)*FF,big=(lv-fl)%2===0;put('zpaint',0,L,big?.7:.35,[y-(big?.3:.12),y+.06],big?T.trim:D)}
  for(const[a,c]of fr)for(let fl=1;fl<lv;fl++)if(h(a+fl*3,58)<.7)put('zpaint',a*bw+.2,c*bw-.2,.72,[y0+(fl-1)*FF+.06,y0+(fl-1)*FF+1.02],C(0x93a6ad),.64)}
 else{// glass
  for(const[a,c]of fr){const t0=a*bw+.08,t1=c*bw-.08;for(let fl=1;fl<lv;fl++){const y=y0+(fl-1)*FF,o=h(a*5+fl,59)<.3?1.5:1.25;put('zpaint',t0,t1,o,[y-.2,y+.06],T.trim);put('zpaint',t0,t1,o-.02,[y+.08,y+1.05],C(0x9fb2b8),o-.06);put('zpaint',t0,t1,o+.02,[y+1.05,y+1.11],C(0x5e6265),o-.08);const k=h(a*7+fl,60);if(k<.3){const q=EP(f,t0+.5+(t1-t0-1)*k*3,.2,0);ACU.push([q[0],q[2],y+.1,ry])}}
   for(const t of[t0,t1])put('zpaint',t-.12,t+.12,1.3,[y0,H+.2],T.trim)}
  for(let w=0;w<n;w++)if(!fr.some(q=>w>=q[0]&&w<q[1]))for(const t of[w*bw+.3,(w+1)*bw-.3])put('zpaint',t-.2,t+.2,.14,[y0+.12,H-.1],T.base.clone().lerp(T.wall,.35))}}
// what stands on top: an open frame (glass, grid), a stepped crown (brick) or a plain cornice
function zCrown(T,E,p0,H,wm,cx,cz){for(const e of E){if(!e||e.L<4)continue;const f=e.f;
  if(T.st==='glass'||T.st==='grid'){const n=Math.max(1,Math.round(e.L/5)),h=T.st==='glass'?4.2:2.6;ebox('zpaint',f,0,e.L,-.35,.12,H+h-.45,H+h,T.trim,'');for(let k=0;k<n;k++){const t=k?k*e.L/n:.2;ebox('zpaint',f,t-.2,t+.2,-.35,.05,H+.9,H+h-.45,T.trim,'')}}
  else if(T.st==='brick'){ebox('zpaint',f,0,e.L,0,.5,H-.2,H+.1,T.trim,'');ebox('zpaint',f,0,e.L,-.2,.2,H+1.05,H+1.25,T.trim,'');if(e.front)ebox(wm,f,e.L*.35,e.L*.65,-.3,.25,H+1,H+2.6,T.wall,'')}
  else ebox('zpaint',f,0,e.L,-.1,.3,H+.75,H+1.15,T.trim,'')}}
// what the survey says about a house (b.r, scripts/zone_real.py): u = use of the plot, k = kind of roof, c = its colour seen from the air
const zReal=b=>{const r=b.r;if(!r)return null;let c=null;if(r.length>4){c=C(parseInt(r[2]+r[2]+r[3]+r[3]+r[4]+r[4],16));
 // the haze of the photo tints grey roofs pink and violet: only red, blue and green ones keep their colour
 const k='rbn'.includes(r[1])?.9:.3,m=c.r*.3+c.g*.59+c.b*.11;c.setRGB(m*1.01+(c.r-m)*k,m+(c.g-m)*k,m*.97+(c.b-m)*k)}return{u:r[0],k:r[1]||'x',c}},zHOME={R:.96,M:.14,K:.4,J:.3,C:.03,S:.1};
// width of the street a front stands on (0 = none near)
function zStreetW(x,z,nx,nz,reach=7){let w=0;const mx=x+nx,mz=z+nz;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const s of RSEG.get((Math.floor(mx/30)+a)+','+(Math.floor(mz/30)+c))||[]){const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((mx-s.a[0])*ex+(mz-s.a[1])*ez)/(ex*ex+ez*ez||1))),qx=s.a[0]+ex*t-mx,qz=s.a[1]+ez*t-mz;if(Math.hypot(qx,qz)<s.w/2+reach&&qx*nx+qz*nz>0)w=Math.max(w,s.w)}return w}
// surveyed houses: arcades line the wider streets, homes in lanes have none. Those noted from the street (b.v) stand on one of the looked-at main streets, also where the map draws it as two narrow carriageways
const zShop2=b=>b.lv===2&&(!!b.v||zOld(b)&&!'RIW'.includes((b.r||'R')[0]));
const zArcade=(b,A,w)=>(b.lv>=3||zShop2(b)&&A<420)&&b.lv<=5&&A>=45&&w>=((b.r||'')[0]==="R"&&!b.v?12:6.5);
// does the arcade go on next door? (t just past the end of this front)
function zArcNext(f,t,self,w){const q=EP(f,t,-1,0);for(const p of ZBG.get(Math.floor(q[0]/30)+','+Math.floor(q[2]/30))||[])if(p!==self&&inPoly(q[0],q[2],p)){const n=ZBOF.get(p);return!!n&&n.x===4&&zArcade(n,Math.abs(pArea(p)),w)}return false}
// a front set back behind a paved forecourt (parked cars, plants), as along 自由路 and 工學路: a wide street up to 13 m away with nothing built in between
function zSetBack(e,b){return e.L>=3.5&&zStreetW(e.mx,e.mz,e.nx,e.nz,13)>=(b.v?6.5:9)&&[2,5,8].every(d=>{const x=e.mx+e.nx*d,z=e.mz+e.nz*d;return!(ZBG.get(Math.floor(x/30)+','+Math.floor(z/30))||[]).some(p=>p!==b.p&&inPoly(x,z,p))})}
function streetHouse(b,p0,A){b.fu=null;const RL=zReal(b);
 const[cx,cz]=cen(p0),east=inEast(cx,cz),tg0=b.tg||BTAG.get(b.f||b.p[0][0]+','+b.p[0][1])||b.tgs||'',known=tg0.endsWith('*')||!!b.h||!!b.x,tag=tg0.replace('*',''),R=k=>zh(cx,cz,k);let zs=60;const pick=a=>a[Math.floor(zh(cx,cz,zs++)*a.length)];// own random choices: never touches the shared rnd() sequence
 const LV=known||b.lvk?b.lv:zLevels(tag,A,R(1),R(2)),lv=b.u?1+Math.max(1,Math.round((b.h-b.u)/3.25)):LV;
 const E=[];for(let i=0;i<p0.length;i++){const e=edgeOut(p0,i);if(e.L<.2){E.push(null);continue}e.f=EFr(e);e.party=!b.u&&e.L>=2&&zParty(e,b.p);e.front=!e.party&&e.L>=3&&(b.u?e.L>5:roadFacing(e)||(!!b.x&&laneFacing(e))||b.x===4&&zSetBack(e,b));e.hid=e.party&&zHidden(e,b);E.push(e)}
 const nFront=E.filter(e=>e&&e.front).length;
 const SW=b.x===4&&nFront?Math.max(...E.map(e=>e&&e.front?zStreetW(e.mx,e.mz,e.nx,e.nz,13):0)):0;
 let ty;if(b.u)ty=LV>5?'tower':'apt';else if(A<45||lv<2||lv===2&&!(nFront&&b.x===4&&zShop2(b)&&zArcade(b,A,SW)))ty='low';else if(ZINST.has(tag))ty='inst';else if((tag==='office'&&lv>=5)||(ZOFF.has(tag)&&lv>=10&&R(3)<.4)||(lv>=16&&A>1500&&R(3)<.3))ty='office';
 else if(lv<=5)ty=nFront&&!(tag==='apartments'&&R(4)<.6)&&!(RL&&RL.u==='R'&&A>230)?'shop':'apt';else ty='tower';
 const FG=ty==='shop'||ty==='tower'||ty==='office'?3.6:3.3,FH0=b.u||(b.h&&lv>1?Math.max(2.6,Math.min(FG,b.h-(lv-1)*2.75)):FG),FF=b.h&&lv>1?(b.h-FH0)/(lv-1):ty==='office'||ty==='inst'?3.6:ty==='tower'?3.05:3.1,H=lv>1?FH0+(lv-1)*FF:Math.max(3.2,b.h||3.4);
 let wm=ty==='office'||ty==='low'?'zpaint':ty==='inst'?(R(5)<.4?'ztile':R(5)<.6?'zmos':'zpaint'):ty==='apt'?(R(5)<.55?'zmos':'ztile'):ty==='tower'?(R(5)<.75?'ztile':'zmos'):(R(5)<.5?'ztile':R(5)<.8?'zmos':'zpaint');
 const wc=ty==='office'?C(pick([0xcfd3d6,0xb8bec2,0xe4e2dc])):ty==='inst'?C(pick(wm==='ztile'?[0xc99a80,0xd8b496,0xdcc6a6,0xb98d78]:[0xf0ede4,0xe6e4de,0xe9dcc4,0xd6ddda])):zcol(wm,R(6)),sideC=zcol('zpaint',R(7)).multiplyScalar(.95);
 // shop houses and flats: one look for the whole front, down to the arcade columns
 const LK=ty==='shop'||ty==='apt'&&!b.u?zLook(b,cx,cz):null,LP=LK&&['clad','board'].includes(LK.st);if(LK){const P=ZLOOKC[zOld(b)?0:1];wc.copy(LP?zEye(P[Math.floor(R(6)*12)]):LK.st==='arch'&&!LK.seen?C(ZSTYC.arch[Math.floor(R(6)*4)]):LK.c);wm=LK.st==='arch'?'ztile':wm}
 const TS=ty==='tower'?zTower(R,lv,wc,b):ty==='office'&&R(52)<.6?zOffice(R):null,OG=ty==='office'&&!TS;/* how the tower is dressed */if(TS){wc.copy(TS.wall);wm=TS.m||wm}
 const GC=OG?C(ZGLASS[Math.floor(R(56)*4)]):WHITE;
 let arc=(ty==='shop'||(ty==='apt'&&R(8)<.6)||(ty==='tower'&&R(8)<.75))&&nFront>0&&A<5000&&!b.u,D=ty==='tower'?3:2.6;
 // the arcade must leave a real ground floor behind it
if(b.x===4&&ty!=='tower')arc=ty==='shop'&&zArcade(b,A,SW);
 let IV=p0;if(arc)for(const d of[D,1.9,0]){if(!d){arc=false;IV=p0;break}IV=zInset(p0,E,d);const a=pArea(IV);if(a*pArea(p0)>0&&Math.abs(a)>A*.35&&E.every((e,i)=>{if(!e||!e.front)return true;const q=IV[i],r=IV[(i+1)%p0.length];return(r[0]-q[0])*e.f.ux+(r[1]-q[1])*e.f.uz>.8})){D=d;break}}
 b.arc=arc;const HS=RL&&zHOME[RL.u]!==undefined?zHOME[RL.u]:.42,work=ty==='low'&&(A>220&&!(RL&&RL.u==='R')||A>90&&!!RL&&(RL.u==='I'||RL.u==='W')),wmC=C(pick([0xc9ccc9,0xb7bab7,0xd2cfc4,0xa3aaa8,0xafb3a2,0xd8d5cb,0x9fb0b4]));let cum=0;
 const winStyle=e=>ty==='office'?(TS?2:3):ty==='low'&&!work&&e.front?1:ty==='inst'?2:ty==='tower'?(e.front?2:0):ty==='shop'?(e.front?1:0):0;
 const cnr=(i,s)=>{const q=E[(i+s+E.length)%E.length];return!!q&&q.front};
 // street-level units without an arcade: doors, shutters and shop windows, a step, piers between units, a sheet-metal canopy over most of them
 const zUnits=(f,L,h,i,home)=>{const n=Math.max(1,Math.round(L/4.3)),w=L/n;for(let k=0;k<n;k++){const t0=k*w,t1=t0+w,hr=zh(cx+k,cz+i,9),hm=zh(cx+k,cz+i,8)<home,g=zh(cx+k,cz+i,26);
  zFront(b,f,t0,t1,h,hm?zHome(hr):zShop(hr),hm?wc.clone().lerp(WHITE,.55):WHITE,p0,(k===0&&cnr(i,-1))||(k===n-1&&cnr(i,1)));
  if(k>0)ebox(wm,f,t0-.13,t0+.13,0,.1,0,h,wc.clone().multiplyScalar(.93),'tb');
  if(g<.7)ebox('zmetal',f,t0+.15,t1-.15,0,.75+g*.6,h-.2,h-.13,C([0xb9bdbf,0x6f97ab,0x7d9a86,0xc9c6bb][Math.floor(g/.7*4)]),'');
  ebox('zpaint',f,t0,t1,0,.25,0,.12,C(0x9d9b95),'e')}};
 E.forEach((e,i)=>{if(!e)return;const f=e.f,L=e.L,u0=cum;cum+=L;if(e.hid)return;const wl=work?'zmetal':wm,wlc=work?wmC:wc;
  // ---------- ground floor ----------
  if(b.u);/* stands on a base */else if(arc&&e.front){const nu=Math.max(1,Math.round(L/4)),uw=L/nu,i0=IV[i],i1=IV[(i+1)%p0.length],iL=Math.hypot(i1[0]-i0[0],i1[1]-i0[1]),inF={...f,ax:i0[0],az:i0[1],ux:(i1[0]-i0[0])/iL,uz:(i1[1]-i0[1])/iL,L:iL},iu=iL/nu;
   quad('plain',EP(f,0,0,FH0-.01),EP(f,L,0,FH0-.01),EP(inF,iL,0,FH0-.01),EP(inF,0,0,FH0-.01),[0,0,1,1],C(0xe2ded6));
   for(let k=0;k<nu;k++){const t0=k*iu,t1=t0+iu,hr=zh(cx+k,cz,9),hm=zh(cx+k,cz,8)<HS;
    zFront(b,inF,t0,t1,FH0,hm?zHome(hr):zShop(hr),hm?wc.clone().lerp(WHITE,.55):WHITE,IV,(k===0&&cnr(i,-1))||(k===nu-1&&cnr(i,1)));ZFU[ZFU.length-1][12]=zh(cx+k,cz,21)<.75?-D:D;
    // shopfront depth: roller-shutter box over the opening, step at the threshold, divider piers between units
    {const g=zh(cx+k,cz,21);ebox('zpaint',inF,t0+.08,t1-.08,0,.3,FH0-.52,FH0-.02,C(g<.5?0xc9cbc8:0x8f9497),'et');
     ebox('zpaint',inF,t0,t1,0,.4,0,.24,C(0x9d9b95),'e');if(k>0)ebox(wm,inF,t0-.18,t0+.18,0,.24,0,FH0-.02,wc.clone().multiplyScalar(.9),'tb');
     // fluorescent tube on the arcade ceiling (lit material glows at night)
     const lc=EP(inF,(t0+t1)/2,D*.5,FH0-.04),ux=f.ux*.6,uz=f.uz*.6,nx2=f.nx*.06,nz2=f.nz*.06;quad('lit',[lc[0]-ux-nx2,lc[1],lc[2]-uz-nz2],[lc[0]+ux-nx2,lc[1],lc[2]+uz-nz2],[lc[0]+ux+nx2,lc[1],lc[2]+uz+nz2],[lc[0]-ux+nx2,lc[1],lc[2]-uz+nz2],[0,0,1,1],C(0xf4f6ff));
     // scooters parked nose-in under the arcade, as on every Taichung shop street
     if(g<.75){const n=1+Math.floor(zh(cx,cz+k,22)*3);for(let j=0;j<n;j++){const t=t0+iu*(j+.7)/(n+.4),q=EP(inF,t,D*.58,0);ZPARK.push([q[0],q[2],Math.atan2(f.nx,f.nz)+(zh(t,cz,23)-.5)*.35+(zh(t,cx,24)<.3?Math.PI:0),Math.floor(zh(cz,t,25)*9)])}}}}
   // arcade floor in 'side' pavers (as before), beam over the columns, columns on unit lines
   quadOut('side',[EP(f,0,0,.175),EP(f,L,0,.175),EP(inF,iL,0,.175),EP(inF,0,0,.175)],EP(f,L/2,-D/2,-5),[0,0,L/2,D/2],PAVE([0,4,4,5,3][Math.floor(zh(cx,cz,41)*5)],.9+zh(cz,cx,42)*.2));
   ebox(wm,f,0,L,-.32,.02,FH0-.5,FH0,wc,'et',!!b.x);zq(wm,EP(f,0,-.32,FH0-.5),EP(f,L,-.32,FH0-.5),EP(f,L,-.32,FH0),EP(f,0,-.32,FH0),[0,0,L/2.4,.2],wc.clone().multiplyScalar(.8),EP(f,L/2,0,FH0-.25));
   const pv=E[(i-1+E.length)%E.length],nx=E[(i+1)%E.length],cv=q=>q&&q.front&&Math.abs(q.nx*f.nx+q.nz*f.nz)<.8;// a corner column belongs to one of the two fronts
   for(let k=cv(pv)?1:0;k<=nu;k++){const t=Math.min(L-.3,Math.max(.3,k*uw)),q=EP(f,t,-.3,0),cc=wc.clone().multiplyScalar(.93);ebox(wm,f,t-.27,t+.27,-.57,-.03,0,FH0-.5,cc,'tb',!!b.x);ebox(wm,{...f,ax:f.ax-f.nx*.6,az:f.az-f.nz*.6,nx:-f.nx,nz:-f.nz},t-.27,t+.27,-.06,-.03,0,FH0-.5,cc,'tbe',!!b.x);col(q[0]-.29,q[0]+.29,q[2]-.29,q[2]+.29,0,FH0)}
   if(LK&&LK.st==='arch')for(let k=0;k<nu;k++){const pd=ZDET;ZDET=true;zArch(wm,f,k*uw+(k?.27:.57),(k+1)*uw-(k<nu-1?.27:.57),.02,Math.max(1.7,FH0-.45-uw*.42),FH0-.45,wc,.3);ZDET=pd}
   for(const[t,ti,s,nb]of[[0,0,1,pv],[L,iL,-1,nx]])if(!(nb&&nb.front)&&!(b.x===4&&nb&&nb.party&&zArcNext(f,s>0?-.6:L+.6,b.p,SW))){const a=EP(f,t,0,0),d=EP(inF,ti,0,0);zq('zpaint',a,d,[d[0],FH0,d[2]],[a[0],FH0,a[2]],[0,0,D/4,FH0/4],sideC,[(a[0]+d[0])/2-f.ux*s,FH0/2,(a[2]+d[2])/2-f.uz*s])}}
  else if(e.front&&ty!=='inst'&&ty!=='low'){const r=Math.floor(zh(cx,cz+i,9)*8)/8;
   if(ty==='office')zface('zwin',f,0,L,.02,0,FH0,GC,0,[0,0,L/3.6*.25,.25]);else zUnits(f,L,FH0,i,RL?HS:.35)}
  else if(e.front&&ty==='low'&&!work)zUnits(f,L,FH0,i,RL?Math.max(HS,RL.u==='M'?.3:HS):.88);
  else{const sd=ty==='low'||ty==='inst'?0:e.party||(ty==='shop'&&zh(cx+i*2.7,cz,47)<.24)?1:2;/* 1 = render under sheet cladding or against a neighbour */zface(sd===2?wm:sd?'zpaint':wl,f,0,L,0,0,FH0,sd===2?(TS?TS.base:wc):sd?sideC:wlc,u0);
   if(work&&e.front){const n=Math.max(1,Math.round(L/11));for(let k=0;k<n;k++){const tc=(k+.5)*L/n,w=Math.min(4,L/n-.6);zFront(b,{...f,ax:f.ax+f.nx*.03,az:f.az+f.nz*.03},tc-w/2,tc+w/2,FH0,22,WHITE,p0,true);ebox('zmetal',f,tc-w/2-.3,tc+w/2+.3,0,1.1,FH0,FH0+.07,wmC.clone().multiplyScalar(.9))}}
   if(!e.party&&L>3&&lv>=2&&(ty==='apt'||ty==='inst'||ty==='tower'||(ty==='low'&&!work))){const nb=Math.max(1,Math.round(L/3.4)),u=Math.floor(R(i+50)*4)/4,s2=ty==='inst'?2:0;zface('zwin',f,0,L,.02,0,FH0,WHITE,0,[u,.75-s2*.25,u+nb*.25,1-s2*.25])}}
  // ---------- upper storeys ----------
  if(lv<2){if(H>FH0+.05)zface(wl,f,0,L,0,FH0,H,wlc,u0);if(!e.party&&!e.front&&L>2.5&&!work){const nb=Math.max(1,Math.round(L/3.6));zface('zwin',f,0,L,.02,0,FH0,WHITE,0,[(R(i)*4|0)/4,.75,(R(i)*4|0)/4+nb*.25,1])}return}
  const lowU=ty==='low'&&!work&&e.front,shopUnits=lowU||ty==='shop'&&e.front,nu=shopUnits?Math.max(1,Math.round(L/4.2)):1,uw=L/nu;
  for(let k=0;k<nu;k++){const t0=k*uw,t1=t0+uw,ur=zh(cx+k*3.1,cz+i,11),fs=lowU?(r=>r<.34&&uw>2.6?'balc':r<.46&&uw>2.6?'pier':r<.54&&uw>2.6?'box':'wide')(zh(cx+k*5.3,cz-i,41)):shopUnits?(LK.seen||zh(cx+k*5.3,cz-i,41)<.72?LK.st:ZSTY(zh(cx+k*5.3,cz-i,40),lv,zOld(b))):'',same=!!LK&&fs===LK.st,clad=!work&&!shopUnits&&!e.front&&(ty==='shop'||ty==='low')&&zh(cx+i*2.7,cz,47)<.24,m=shopUnits?(fs==='arch'||same&&!ZSTYC[fs]?wm:ZSTYC[fs]?'zpaint':ur<.45?'ztile':ur<.8?'zmos':'zpaint'):clad?'zmetal':e.party?'zpaint':wm,
    c=work?wmC:shopUnits?(same&&(LK.seen||!ZSTYC[fs]||fs==='arch')?(fs===LK.st&&LP?LK.c:wc).clone().multiplyScalar(1+(zh(cx+k,cz+i,12)-.5)*(LK.seen?.06:.1)):ZSTYC[fs]?C(ZSTYC[fs][Math.floor(zh(cx+k,cz+i,12)*ZSTYC[fs].length)]):zEye(ZLOOKC[zOld(b)?0:1][Math.floor(zh(cx+k,cz+i,12)*16)])):clad?C([0x9fb3bb,0x8fa394,0xb9bfc0,0xa9a08c][Math.floor(zh(cx,cz+i,48)*4)]):e.party?sideC:wc;
   zface(work?'zmetal':m,f,t0,t1,0,FH0,H,c,u0);
   // bare side walls show the concrete frame: a beam at every floor, posts at the ends
   if(e.party&&!clad&&!work&&L>4&&lv>2&&zh(cx,cz+i,49)<.6){const bc=sideC.clone().multiplyScalar(.88);for(let fl=1;fl<lv;fl++)ebox('zpaint',f,0,L,0,.025,FH0+(fl-1)*FF-.32,FH0+(fl-1)*FF,bc,'');for(const t of[.2,L-.2])ebox('zpaint',f,t-.2,t+.2,0,.03,FH0,H,bc,'')}
   // tall walls that stand over lower neighbours: a column or two of small bathroom windows above the fifth storey
   if(e.party&&lv>=8&&L>7)for(const q of L>14?[.3,.7]:[.5]){const t=L*(q+(zh(cx+i,cz+q,62)-.5)*.2);for(let fl=5;fl<lv;fl++)zwinQ(f,t-.5,t+.5,FH0+(fl-1)*FF+1.2,FH0+(fl-1)*FF+2.3,Math.floor(zh(cx+fl,cz+q,63)*8),true)}
   if(e.party||(!e.front&&ty==='shop'&&L<3))continue;
   const sty=winStyle(e),bayW=sty===3?3.6:sty===1?uw:3.4,nb=Math.max(1,Math.round((t1-t0)/bayW)),bw=(t1-t0)/nb,back=!e.front&&ty==='shop';
   for(let fl=1;fl<lv;fl++){const y=FH0+(fl-1)*FF;
    if(back&&zh(cx+fl,cz+k,13)<.5)continue;
    if(fs&&fs!=='wide'&&(fs!=='balc'||fl>1||lowU)){zUpper(fs,f,t0,t1,y,FF,H,fl,lv,c,m,cx,cz);continue}
    zface('zwin',f,t0,t1,.02,y,y+FF,GC,0,[Math.floor(zh(cx+fl*7.3,cz+k+i,14)*4)/4,.75-sty*.25,Math.floor(zh(cx+fl*7.3,cz+k+i,14)*4)/4+nb*.25,1-sty*.25]);
    // ledge at the floor line (cast shadow + edge for the eye)
    if(sty!==3&&(e.front||ty==='apt'||ty==='inst'))ebox(m,f,t0,t1,0,sty===2?.12:.08,y-.1,y+.05,c.clone().multiplyScalar(.97),'eb');
    if(sty===3){ebox('zpaint',f,t0,t1,0,.06,y-.08,y+.04,C(0xa7adb2),'eb');continue}
    for(let w=0;w<nb;w++){const tc=t0+(w+.5)*bw,r=zh(tc+cx,y+cz,15),sc=FF/3.2,[ww,wy0,wy1]=sty===1?[bw*.72,.9*sc,2.55*sc]:sty===2?[bw*.92,.95,2.45]:[bw*.5,.95*sc,2.3*sc],q=EP(f,tc,0,0),ry=Math.atan2(e.nx,e.nz);
     if(sty===2){if(e.front&&ty==='tower')ZFR.push([q[0],q[2],y+wy0*sc,ry,ww,(wy1-wy0)*sc,c.clone().multiplyScalar(.96).getHex()]);continue}
     // window surround: jambs, head and a deep sill standing proud of the wall, so the glass reads as set into the facade
     if(e.front||ty==='apt'||ty==='tower'){const fc=c.clone().lerp(WHITE,.3),y0=y+wy0,y1=y+wy1;
      // instanced boxes (centre x,z, base y, rot, size along, size up, depth, colour): merged geometry here cost ~700 MB of heap city-wide
      // one instance per window (centre x,z, sill-line y, rot, width, height, colour); the frame mesh scales with the opening
      const q=EP(f,tc,0,0);if(ww>2.2&&r>.55&&r<.72)ebox('zmetal',f,tc-ww/2-.2,tc+ww/2+.2,0,.75,y1+.12,y1+.17,C(ZAWN[Math.floor(r*997)%4]),'');ZFR.push([q[0],q[2],y0,ry,ww,y1-y0,fc.getHex()])}
     if((ty==='shop'&&e.front&&r<.55)||(ty==='apt'&&r<.6)||(sty===0&&r<.35))ZCAGE.push([q[0],q[2],y+(wy0+wy1)/2,ry,ww+.12,wy1-wy0+.12,.32+(r*7%1)*.12,ZCAGEC[Math.floor(zh(cx,cz,16+k)*ZCAGEC.length)]]);
     else ZHOOD.push([q[0],q[2],y+wy1+.1,ry,ww+.35,c.getHex()]);
     if(r>.62&&(fl<8||ty!=='tower')){const tA=tc+(r>.8?1:-1)*(ww/2+.45);if(tA>t0+.3&&tA<t1-.3){const qa=EP(f,tA,.2,0);ACU.push([qa[0],qa[2],y+.35,ry])}}}}
   // pilasters between shop units + top cornice per unit
   if(shopUnits){if(k>0){ebox(m,f,t0-.14,t0+.14,0,.14,FH0,H+.6,c.clone().multiplyScalar(.95),'b');if(zh(cx+k,cz-i,42)<.55)ebox('zpaint',f,t0-.05,t0+.05,.14,.24,.4,H+.3,C(ur<.5?0x9aa0a2:0xc4bfb2),'')}if(!ZSTYC[fs])ebox(m,f,t0,t1,0,.2,H-.25,H,c.clone().multiplyScalar(.9),'eb')}
   // rain pipe down side and back walls
   else if(!e.front&&!work&&L>5){const t=L*(.2+.6*zh(cx,cz+i,28));ebox('zpaint',f,t-.05,t+.05,0,.11,.3,H,C(zh(cx,cz,29)<.5?0x8d9296:0xbfb9ab),'tb')}}
  // tower: stacked balconies on the street sides; inst: open corridor on the long sides
  if(TS&&TS.st!=='tile'&&!e.party&&L>5)zDress(TS,b,f,L,FH0,FF,H,lv,wm,cx,cz,i);
  if((ty==='tower'&&TS.st==='tile'&&!e.party&&(e.front?L>6:L>14))||(ty==='apt'&&e.front&&L>5)||(ty==='inst'&&L>12&&(e.front||L>25))){const nb=Math.max(1,Math.round(L/3.4)),bw=L/nb,dep=ty==='inst'?1.9:1.05;let s=-1;
   const on=w=>ty==='inst'||zh(cx+w,cz+i,17)<.6;
   for(let w=0;w<=nb;w++){if(w<nb&&on(w)){if(s<0)s=w;continue}if(s<0)continue;const s0=s,t0=s*bw+.05,t1=w*bw-.05;s=-1;
    for(let fl=1;fl<lv;fl++){const y=FH0+(fl-1)*FF;ebox(wm,f,t0,t1,0,dep,y-.16,y,wc.clone().multiplyScalar(.95),'e');ebox(wm,f,t0,t1,dep-.12,dep,y,y+1.05,wc,'eb');if(ty!=='inst'){ebox('zpaint',f,t0-.04,t1+.04,dep-.17,dep+.04,y+1.05,y+1.12,C(0xe0dcd0),'');const hc=zh(t0+cx,fl+cz,50),q=EP(f,(t0+t1)/2,.02,0);if(hc<.16)ZCAGE.push([q[0],q[2],y+1.1+(FF-1.28)/2,Math.atan2(f.nx,f.nz),t1-t0,FF-1.28,dep-.05,ZCAGEC[Math.floor(hc*300)%6]]);else if(hc<.5){const w=EP(f,t0+.6+(t1-t0-1.2)*hc*2,.2,0);ACU.push([w[0],w[2],y+.1,Math.atan2(f.nx,f.nz)])}for(let v=s0+1;v<w;v++)ebox(wm,f,v*bw-.06,v*bw+.06,0,dep-.12,y,y+FF-.16,wc.clone().multiplyScalar(.93),'')}for(const t of[t0,t1-.1])ebox(wm,f,t,t+.1,0,dep-.12,y,y+1.05,wc.clone().multiplyScalar(.9),'')}
    if(ty==='inst'){const ac=C([0xf2efe6,0xb5654a,0x7fa3a8,0xd8b26a,0xe9e3d3][Math.floor(zh(cx,cz,57)*5)]),n=Math.max(1,Math.round((t1-t0)/4));for(let k=0;k<=n;k++){const t=Math.min(t1-.2,Math.max(t0+.2,t0+k*(t1-t0)/n));ebox('zpaint',f,t-.2,t+.2,dep-.4,dep+.06,FH0-.16,H+.2,ac,'')}
     ebox('zpaint',f,t0,t1,0,dep+.35,H-.12,H+.12,ac,'');if(L>25){const a=zh(cx,cz+i,58)<.5?t0+.1:t1-3.7;ebox(wm,f,a,a+3.6,0,dep+.5,FH0,H+2.6,wc.clone().multiplyScalar(.9),'');ebox('zpaint',f,a+1.2,a+2.4,dep+.5,dep+.56,FH0+.6,H+1.6,C(0x4d5a62),'')}}
    if(ty==='inst')for(let t=t0;t<=t1+.01;t+=Math.max(3,(t1-t0)/Math.max(1,Math.round((t1-t0)/4)))){const q=EP(f,Math.min(t,t1-.2),dep-.2,0);box(q[0]-.2,q[0]+.2,0,FH0,q[2]-.2,q[2]+.2,wc,'plain')}}}
  if(ty==='tower'&&TS.st==='tile'&&e.front&&L>6){const n=Math.max(1,Math.round(L/3.4));for(let w=0;w<=n;w++){const t=Math.min(L-.16,Math.max(.16,w*L/n));if(w%2===0||w===n)ebox(wm,f,t-.16,t+.16,0,.16,FH0,H+.5,wc.clone().multiplyScalar(zh(cx,cz,51)<.5?.82:1.06),'')}}
  // office: vertical aluminium fins
  if(OG&&!e.party&&L>4)zGlassDress(f,L,FH0,FF,H,cx,cz);
  if(OG&&e.front){const n=Math.max(1,Math.round(L/7.2));for(let w=0;w<=n;w++){const t=Math.min(L-.1,Math.max(.1,w*L/n));ebox('zpaint',f,t-.1,t+.1,0,.4,FH0+FF,H,C(0xc9ced2),'b')}}
  // horizontal signs on the arcade beam, vertical blade signs on shop units
  if(e.front&&!b.u&&(ty==='shop'||ty==='apt'||(ty==='tower'&&arc))){const nu2=Math.max(1,Math.round(L/4.2)),uw2=L/nu2;for(let k=0;k<nu2;k++){const r=zh(cx+k*1.7,cz-i,18);if(r<.15||RL&&RL.u==='R')continue;const ii=Math.floor(r*997)%16,cc=ii%2,rr=Math.floor(ii/2),v1=1-(512+rr*64)/1024;
    if(!east)quadOut('sign',[EP(f,k*uw2+.15,.26,FH0+.12),EP(f,(k+1)*uw2-.15,.26,FH0+.12),EP(f,(k+1)*uw2-.15,.26,FH0+1.25),EP(f,k*uw2+.15,.26,FH0+1.25)],EP(f,k*uw2+uw2/2,-1,FH0),[cc*.5,v1-.0625,cc*.5+.5,v1],WHITE);
    if(!east&&lv>=2&&r>.25){const t=k*uw2+(r>.6?.35:uw2-.35),sx=EP(f,t,.2,0),kk=Math.floor(r*31)%16,top=Math.min(H-.5,FH0+FF*(r>.9?3:2)+.2),uv=[kk/16,.5,(kk+1)/16,1];if(top>FH0+3){const p0q=[sx[0],FH0+1.5,sx[2]],p1q=[sx[0]+e.nx*1.2,FH0+1.5,sx[2]+e.nz*1.2],p2q=[p1q[0],top,p1q[2]],p3q=[sx[0],top,sx[2]];quad('sign',p0q,p1q,p2q,p3q,uv,WHITE);quad('sign',p1q,p0q,p3q,p2q,uv,WHITE)}}}}
 });
 // ---------- roof: parapet with coping, roof slab, sheds, tanks, machine rooms ----------
 // workshops with a plain four-sided plan get a low gable roof of coloured sheet
 let gab=false;if(work&&lv<=2){const q=p0.filter((v,k)=>{const a=p0[(k-1+p0.length)%p0.length],c=p0[(k+1)%p0.length],l1=Math.hypot(v[0]-a[0],v[1]-a[1])||1,l2=Math.hypot(c[0]-v[0],c[1]-v[1])||1;return l1>.2&&Math.abs((v[0]-a[0])*(c[1]-v[1])-(v[1]-a[1])*(c[0]-v[0]))/(l1*l2)>.12});
  if(q.length===4&&Math.abs(Math.abs(pArea(q))-A)<A*.03){const ln=k=>Math.hypot(q[(k+1)%4][0]-q[k][0],q[(k+1)%4][1]-q[k][1]),o=ln(0)+ln(2)>=ln(1)+ln(3)?0:1,Q=[0,1,2,3].map(k=>q[(k+o)%4]),wd=(Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1])+Math.hypot(Q[0][0]-Q[3][0],Q[0][1]-Q[3][1]))/2,hR=H+Math.min(4,wd*.13),md=(a,c)=>[(a[0]+c[0])/2,hR,(a[1]+c[1])/2],P3=v=>[v[0],H,v[1]],r0=md(Q[0],Q[3]),r1=md(Q[1],Q[2]),lo=[cx,H-9,cz],rc=C(pick([0x7fa3bb,0x8fa99a,0xd5d8d6,0x9c6f5e,0x6f8fae])),l=Math.hypot(r1[0]-r0[0],r1[2]-r0[2]);
   if(wd<45){gab=true;zq('zmetal',P3(Q[0]),P3(Q[1]),r1,r0,[0,0,l/2,wd/4],rc,lo);zq('zmetal',P3(Q[2]),P3(Q[3]),r0,r1,[0,0,l/2,wd/4],rc.clone().multiplyScalar(.96),lo);
    for(const[a,c,r]of[[Q[1],Q[2],r1],[Q[3],Q[0],r0]]){const t=r;zq('zmetal',P3(a),P3(c),t,t,[0,0,wd/2,1],wmC,[cx,H,cz])}}}}
 const pm=work?'zmetal':ty==='office'?'zpaint':wm,pc=OG?C(0xb8bcbf):work?wmC.clone().multiplyScalar(.94):wc.clone().multiplyScalar(.93),ph=ty==='office'?1.3:work?.55:1.05;
 if(!gab)E.forEach(e=>{if(!e)return;zface(pm,e.f,0,e.L,0,H,H+ph,pc);ebox(work?'zpaint':pm,e.f,-.05,e.L+.05,-.18,.06,H+ph,H+ph+.08,pc.clone().multiplyScalar(1.04),'eb');
  // inner face of the parapet
  if(e.L>.6)zq('zpaint',EP(e.f,.1,-.17,H),EP(e.f,e.L-.1,-.17,H),EP(e.f,e.L-.1,-.17,H+ph),EP(e.f,.1,-.17,H+ph),[0,0,e.L/4,ph/4],pc.clone().multiplyScalar(.85),EP(e.f,e.L/2,0,H+ph/2))});
 if(TS)zCrown(TS,E,p0,H,wm,cx,cz);
 // surveyed roofs: sheet metal over everything (low houses, and some of the others), over a storey added on the roof, or a bare terrace
 const sheet=!!RL&&ty!=='tower'&&ty!=='office'&&!!RL.c&&'lrb'.includes(RL.k),flatS=sheet&&!work&&(lv<=2||R(64)<.4);
 ZDET=false;if(!gab){if(work||flatS)zRidges(p0,flatS?H+.35:H,RL&&RL.c||C(pick([0x7fa3bb,0x8fa99a,0xd5d8d6,0x9c6f5e,0xb9bfc0])));
  // waterproofing: green or grey PU paint, bare cement, tiles
  else fillPoly(p0,H,'roof',RL&&RL.c&&!sheet&&lv<6?RL.c:C(pick([0x86a892,0x7d9f8c,0xb4b3ad,0xa8a69f,0xc2bdb1,0xa98f80])))}
 const li=longest(p0),eL=E[li];
 if(eL&&!gab&&RL&&ty!=='tower'&&ty!=='office'&&ty!=='inst'){const e=E.filter(e=>e&&e.front).sort((a,b)=>b.L-a.L)[0]||eL,d=A/e.L;
  if(sheet&&!flatS&&!work)zShed(e.f,p0,.15,e.L-.15,.5+R(65)*1.6,Math.max(3,d-.4),H,2.5+R(66)*.4,RL.c);
  else if(!work&&!flatS&&lv>=3&&A>45&&R(67)<.55){const q=zBlock(wm,e.f,p0,.3,Math.min(e.L-.3,3.2),d*.4,d*.4+3.4,H,2.6,wc.clone().multiplyScalar(.95));if(q)ebox('zpaint',e.f,.15,Math.min(e.L-.15,3.35),-q[1]-.1,-q[0]+.35,H+2.6,H+2.72,C(0xb5b2aa),'',false)}}
 else if(eL&&!gab){const f=eL.f,dep=Math.min(14,Math.sqrt(A)*.9);
  if(ty==='shop'){const fe=E.filter(e=>e&&e.front);for(const e of(fe.length?fe:[eL])){const nu=Math.max(1,Math.round(e.L/4.2)),uw=e.L/nu;for(let k=0;k<nu;k++){const r=zh(cx+k*2.3,cz+e.L,19);if(r<.45){// stair head (樓梯間) with a little sheet roof on the other units
     if(r<.3&&lv>=3&&A>45){const d=Math.min(dep*.5,4),q=zBlock(wm,e.f,p0,k*uw+.3,k*uw+Math.min(uw-.3,3),d,d+3.4,H,2.6,wc.clone().multiplyScalar(.95));if(q)ebox('zpaint',e.f,k*uw+.15,k*uw+Math.min(uw-.15,3.15),-q[1]-.1,-q[0]+.35,H+2.6,H+2.72,C(0xb5b2aa),'',false)}continue}
    zShed(e.f,p0,k*uw+.12,(k+1)*uw-.12,.6+r*1.2,.6+r*1.2+Math.min(7,dep*.6),H,2.5+r*.4,C(pick([0xc9ced1,0x8fa6b6,0x5b84a8,0xd2d4cf,0xa8b0a0])))}}}
  else if(ty==='apt'||ty==='low'){if(A>60){const n=A>300?2:1;for(let k=0;k<n;k++){const r=zh(cx,cz,20+k);if(r<.35)continue;const t0=eL.L*(k/n)+.6,t1=eL.L*((k+1)/n)-.6;if(t1-t0>2.5)zShed(f,p0,t0,t1,.8,.8+Math.min(8,dep*.5),H,2.5,C(pick([0xc9ced1,0x8fa6b6,0x5b84a8,0xd2d4cf])))}}}
  else{// machine room / stair housing, set back from the longest edge
   const t0=eL.L*.3,t1=eL.L*.7;if(t1-t0>3)zBlock(ty==='office'?'zpaint':wm,f,p0,t0,t1,dep*.25,dep*.55,H,3.3,pc)}}
 if(A>150&&!gab&&!work&&eL&&ty!=='shop')zRoof(eL.f,eL.L,p0,H,A,ty,cx,cz);
 if(A>40&&!gab&&!sheet){const n=A>300?2:1;for(let k=0;k<n;k++){const x=cx+(zh(cx,cz,30+k)-.5)*Math.min(6,Math.sqrt(A)*.4),z=cz+(zh(cx,cz,40+k)-.5)*Math.min(6,Math.sqrt(A)*.4);if(inPoly(x,z,p0))WTANK.push([x,z,H,zh(x,z,1)<.3?1:0])}}
 const p=arc?IV:p0;
 return{p,H,ty,lv}}
